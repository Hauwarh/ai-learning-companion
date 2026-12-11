/**
 * Saved-data shape and localStorage helpers, shared by the store and backup/restore.
 *
 * Version 1 stored a name, ticked plan items, and sample module percentages.
 * Version 2 stores which lessons are complete. Percentages are counted from
 * those ids when the screen draws, so they are not saved.
 * Version 3 also stores the code session: one string per exercise, plus "scratch".
 * Version 4 stores video notes, code-along text, resource marks, revision flags,
 * and the dates a lesson was opened or completed.
 * Old saves are still read: see migrateState.
 */
export const STORAGE_KEY = 'ai-learning-companion:v1'

export type ThemePreference = 'system' | 'light' | 'dark'

export type ResourceMark = 'saved' | 'done'

/** Plain text kept under one video, plus when it was last changed. */
export interface VideoNote {
  text: string
  /** ISO time of the last edit. */
  editedAt: string
}

export interface AppState {
  /** Bumped when the saved shape changes. */
  version: 4
  name: string
  /** Plan item id -> done? Ids look like "py-refresh:read". */
  planDone: Record<string, boolean>
  /** Lesson id -> completed? */
  completedLessons: Record<string, boolean>
  /** Local calendar date (YYYY-MM-DD) of the last day the learner finished something. */
  lastActiveDate: string
  streak: number
  /** "system" follows the phone until the learner picks light or dark. */
  theme: ThemePreference
  /** A question typed for the tutor. V0.4 will answer it. */
  pendingQuestion: string
  /** Exercise id, or "scratch", to the code in the editor. */
  codeSessions: Record<string, string>
  /** Resource id -> note written under that video. */
  videoNotes: Record<string, VideoNote>
  /** Resource id -> code typed in that video's code-along panel. */
  videoCode: Record<string, string>
  /** Resource id -> saved or done. Absent means neither. */
  resourceMarks: Record<string, ResourceMark>
  /** Lesson id -> flagged "Revise this". */
  reviseLessons: Record<string, boolean>
  /** Local dates (YYYY-MM-DD) when a lesson was opened or completed. */
  studyDates: string[]
}

export const defaultState: AppState = {
  version: 4,
  name: '',
  planDone: {},
  completedLessons: {},
  lastActiveDate: '',
  streak: 0,
  theme: 'system',
  pendingQuestion: '',
  codeSessions: {},
  videoNotes: {},
  videoCode: {},
  resourceMarks: {},
  reviseLessons: {},
  studyDates: [],
}

const ID_RE = /^[a-z0-9_-]{1,64}$/

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function boolMap(value: unknown): Record<string, boolean> {
  if (!isRecord(value)) return {}
  const out: Record<string, boolean> = {}
  for (const [key, item] of Object.entries(value)) {
    if (typeof item === 'boolean') out[key] = item
  }
  return out
}

/** Editor text. Keys are exercise or resource ids. Values are capped so a backup stays a small file. */
function codeMap(value: unknown, maxKeys: number): Record<string, string> {
  if (!isRecord(value)) return {}
  const out: Record<string, string> = {}
  for (const [key, item] of Object.entries(value)) {
    if (typeof item !== 'string') continue
    if (!ID_RE.test(key)) continue
    out[key] = item.slice(0, 80_000)
    if (Object.keys(out).length >= maxKeys) break
  }
  return out
}

function noteMap(value: unknown): Record<string, VideoNote> {
  if (!isRecord(value)) return {}
  const out: Record<string, VideoNote> = {}
  for (const [key, item] of Object.entries(value)) {
    if (!ID_RE.test(key) || !isRecord(item) || typeof item.text !== 'string') continue
    const editedAt =
      typeof item.editedAt === 'string' && !Number.isNaN(Date.parse(item.editedAt)) ? item.editedAt : ''
    const text = item.text.slice(0, 20_000)
    if (!text.trim()) continue
    out[key] = { text, editedAt }
    if (Object.keys(out).length >= 80) break
  }
  return out
}

function markMap(value: unknown): Record<string, ResourceMark> {
  if (!isRecord(value)) return {}
  const out: Record<string, ResourceMark> = {}
  for (const [key, item] of Object.entries(value)) {
    if (!ID_RE.test(key)) continue
    if (item === 'saved' || item === 'done') out[key] = item
    if (Object.keys(out).length >= 200) break
  }
  return out
}

function dateList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  for (const item of value) {
    if (typeof item === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item)) seen.add(item)
    if (seen.size >= 2000) break
  }
  return [...seen].sort()
}

/**
 * Turn saved JSON (v1 through v3, or the current v4) into the current shape.
 * Returns null when the data is not a save from this app.
 * v1's moduleProgress percentages are dropped on purpose.
 */
export function migrateState(value: unknown): AppState | null {
  if (!isRecord(value)) return null
  if (value.version !== 1 && value.version !== 2 && value.version !== 3 && value.version !== 4) return null
  if (typeof value.name !== 'string') return null
  if (!isRecord(value.planDone)) return null
  // v1 always stored moduleProgress. Reject files that are missing it so a
  // random JSON object with a name cannot pass as a backup.
  if (value.version === 1 && !isRecord(value.moduleProgress)) return null

  const theme = value.theme
  const safeTheme: ThemePreference = theme === 'light' || theme === 'dark' || theme === 'system' ? theme : 'system'
  const streak =
    typeof value.streak === 'number' && Number.isFinite(value.streak) && value.streak > 0 ? Math.floor(value.streak) : 0
  const lastActiveDate =
    typeof value.lastActiveDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.lastActiveDate) ? value.lastActiveDate : ''

  let studyDates = dateList(value.studyDates)
  // v1–v3 remembered one active day, not the list. Keep that day so it is not lost.
  if (studyDates.length === 0 && lastActiveDate) studyDates = [lastActiveDate]

  return {
    version: 4,
    name: value.name,
    planDone: boolMap(value.planDone),
    completedLessons: boolMap(value.completedLessons),
    lastActiveDate,
    streak,
    theme: safeTheme,
    pendingQuestion: typeof value.pendingQuestion === 'string' ? value.pendingQuestion.slice(0, 500) : '',
    codeSessions: codeMap(value.codeSessions, 40),
    videoNotes: noteMap(value.videoNotes),
    videoCode: codeMap(value.videoCode, 80),
    resourceMarks: markMap(value.resourceMarks),
    reviseLessons: boolMap(value.reviseLessons),
    studyDates,
  }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState
    return migrateState(JSON.parse(raw)) ?? defaultState
  } catch {
    // Storage blocked or corrupted: start fresh rather than crash.
    return defaultState
  }
}

/** Local calendar date, not UTC, so a streak matches the learner's day. */
export function localDateISO(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function shiftISO(iso: string, days: number): string {
  const [year, month, day] = iso.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  date.setDate(date.getDate() + days)
  return localDateISO(date)
}

/** Count a day of learning. Calling this again on the same day does not add another. */
export function withActivity(state: AppState, today = localDateISO()): AppState {
  if (state.lastActiveDate === today) return state
  const yesterday = shiftISO(today, -1)
  const streak = state.lastActiveDate === yesterday ? state.streak + 1 : 1
  return { ...state, lastActiveDate: today, streak }
}

/**
 * Remember that a lesson was opened or completed today.
 * The streak updates with the same rules as finishing a plan item.
 */
export function withStudyDay(state: AppState, today = localDateISO()): AppState {
  const seen = state.studyDates.includes(today)
  const active = state.lastActiveDate === today
  if (seen && active) return state
  const withDates = seen ? state : { ...state, studyDates: [...state.studyDates, today].sort() }
  return withActivity(withDates, today)
}

/**
 * The streak to show. A saved streak only counts if the learner was active
 * today or yesterday. We do not rewrite storage just to display a zero.
 */
export function visibleStreak(state: AppState, today = localDateISO()): number {
  if (!state.lastActiveDate || state.streak <= 0) return 0
  if (state.lastActiveDate === today || state.lastActiveDate === shiftISO(today, -1)) return state.streak
  return 0
}

export function wordCount(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
}

/** First line of a note, for the collapsed preview under a video. */
export function notePreview(text: string): string {
  const line = text.trim().split('\n').find((item) => item.trim()) ?? ''
  return line.trim()
}
