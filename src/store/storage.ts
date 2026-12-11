/** Saved-data shape and localStorage helpers, shared by the store and the backup/restore buttons. */
import { sampleModuleProgress } from '../data/curriculum'

export const STORAGE_KEY = 'ai-learning-companion:v1'

export interface AppState {
  /** Bumped if the saved shape changes in a later version. */
  version: 1
  name: string
  /** Map of plan item id -> done? */
  planDone: Record<string, boolean>
  /** Map of module id -> progress percentage (0-100). */
  moduleProgress: Record<string, number>
}

export const defaultState: AppState = {
  version: 1,
  name: '',
  planDone: {},
  moduleProgress: { ...sampleModuleProgress },
}

/** Check that unknown data (from storage or an uploaded file) looks like AppState. */
export function isAppState(value: unknown): value is AppState {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  const isRecord = (x: unknown) => typeof x === 'object' && x !== null && !Array.isArray(x)
  return v.version === 1 && typeof v.name === 'string' && isRecord(v.planDone) && isRecord(v.moduleProgress)
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState
    const parsed: unknown = JSON.parse(raw)
    if (!isAppState(parsed)) return defaultState
    return { ...defaultState, ...parsed, moduleProgress: { ...sampleModuleProgress, ...parsed.moduleProgress } }
  } catch {
    // Storage blocked or corrupted: start fresh rather than crash.
    return defaultState
  }
}

