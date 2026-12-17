/**
 * Talks to the tutor backend (see the backend/ folder).
 *
 * The backend address is not a secret, so it can live in the built app. It comes from
 * the VITE_API_URL setting when the app is built. Without it, a local run talks to
 * http://localhost:8000 and the live app uses the default Render address below.
 * The Gemini key is only ever on the server.
 */
import type { TutorLevel } from '../store/storage'
import { validateVisual, type Visual } from '../visual/spec'

const DEFAULT_LIVE_API = 'https://ai-learning-companion-api-ht06.onrender.com'

export const API_URL = (
  import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8000' : DEFAULT_LIVE_API)
).replace(/\/+$/, '')

/** offline: could not reach the server (asleep, no internet). busy: quota or too fast. server: any other problem. */
export type ApiErrorKind = 'offline' | 'busy' | 'server'

export class ApiError extends Error {
  kind: ApiErrorKind
  constructor(kind: ApiErrorKind, message: string) {
    super(message)
    this.kind = kind
  }
}

export const OFFLINE_MESSAGE =
  'The tutor is waking up or cannot be reached right now. Free servers sleep when nobody uses them, so the first try can take up to a minute. Everything else in the app still works.'

export interface TutorContext {
  name: string
  lesson?: { title: string; module: string; objectives: string[]; summary: string }
  completed_count: number
  total_lessons: number
  recent_completed: string[]
  revise: string[]
}

export interface TutorRequest {
  message: string
  level: TutorLevel
  mode: 'chat' | 'again' | 'quiz' | 'simple'
  history: { role: 'user' | 'tutor'; text: string }[]
  context: TutorContext
}

export interface VideoSummaryRequest {
  video_id: string
  title: string
  author: string
  description: string
  lesson_title: string
  lesson_text: string
}

export interface VideoSummaryResult {
  summary: string
  source: 'video' | 'lesson'
}

async function failure(response: Response): Promise<ApiError> {
  let detail = ''
  try {
    const data: unknown = await response.json()
    if (typeof data === 'object' && data !== null && 'detail' in data && typeof data.detail === 'string') detail = data.detail
  } catch {
    // Not JSON, for example a sleeping host's own error page.
  }
  if (response.status === 429) return new ApiError('busy', detail || 'Please wait a little and try again.')
  // A sleeping Render service answers 502, 503 or 504 with no message of ours.
  if (!detail) return new ApiError('offline', OFFLINE_MESSAGE)
  return new ApiError('server', detail)
}

async function post(path: string, body: unknown, signal: AbortSignal | undefined, waitMs: number): Promise<Response> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), waitMs)
  const onAbort = () => controller.abort()
  signal?.addEventListener('abort', onAbort)
  try {
    const response = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    })
    if (!response.ok) throw await failure(response)
    return response
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (signal?.aborted) throw error
    throw new ApiError('offline', OFFLINE_MESSAGE)
  } finally {
    window.clearTimeout(timer)
    signal?.removeEventListener('abort', onAbort)
  }
}

/** Sends a question and calls onText with the whole answer so far each time more arrives. */
export async function streamTutor(
  request: TutorRequest,
  onText: (textSoFar: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  // Waiting for the first byte can take a minute when a free server is waking up.
  const response = await post('/api/tutor', request, signal, 75_000)
  if (!response.body) {
    const text = await response.text()
    onText(text)
    return text
  }
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let text = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    text += decoder.decode(value, { stream: true })
    onText(text)
  }
  text += decoder.decode()
  onText(text)
  return text
}

export async function summariseVideo(request: VideoSummaryRequest, signal?: AbortSignal): Promise<VideoSummaryResult> {
  const response = await post('/api/video-summary', request, signal, 120_000)
  const data: unknown = await response.json()
  if (
    typeof data === 'object' &&
    data !== null &&
    'summary' in data &&
    typeof data.summary === 'string' &&
    'source' in data
  ) {
    return { summary: data.summary, source: data.source === 'video' ? 'video' : 'lesson' }
  }
  throw new ApiError('server', 'The summary came back in a shape the app did not expect.')
}

export type DiagramKind = 'draw' | 'visual' | 'flowchart' | 'summary'

export interface DiagramRequest {
  message: string
  kind: DiagramKind
  level: TutorLevel
  history: { role: 'user' | 'tutor'; text: string }[]
  context: TutorContext
  retry?: boolean
}

export interface DiagramResult {
  explanation: string
  /** Checked by validateVisual. Null when the tutor sent something that cannot be drawn. */
  visual: Visual | null
}

/** Asks the backend for a diagram spec (V0.5). */
export async function requestDiagram(request: DiagramRequest, signal?: AbortSignal): Promise<DiagramResult> {
  const response = await post('/api/diagram', request, signal, 90_000)
  const data: unknown = await response.json()
  if (typeof data !== 'object' || data === null) {
    throw new ApiError('server', 'The diagram came back in a shape the app did not expect.')
  }
  const explanation = 'explanation' in data && typeof data.explanation === 'string' ? data.explanation : ''
  const visual = 'visual' in data ? validateVisual(data.visual) : null
  return { explanation, visual }
}

export interface GradeRequest {
  question: string
  answer: string
  model_answer: string
  key_points: string[]
}

/** Asks the tutor to give feedback on an "explain in your own words" answer (V0.6). */
export async function gradeExplanation(request: GradeRequest, signal?: AbortSignal): Promise<string> {
  const response = await post('/api/grade', request, signal, 75_000)
  const data: unknown = await response.json()
  if (typeof data === 'object' && data !== null && 'feedback' in data && typeof data.feedback === 'string') return data.feedback
  throw new ApiError('server', 'The feedback came back in a shape the app did not expect.')
}
