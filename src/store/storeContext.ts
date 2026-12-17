import { createContext, useContext } from 'react'
import type { AppState, ChatMessage, ResourceMark, ThemePreference, TutorLevel, VideoSummary, SavedVisual, Attempt, ProjectProgress } from './storage'

export interface StoreValue {
  state: AppState
  setName: (name: string) => void
  togglePlanItem: (id: string) => void
  setLessonComplete: (id: string, complete: boolean) => void
  setPendingQuestion: (question: string) => void
  setTheme: (theme: ThemePreference) => void
  setCodeSession: (id: string, code: string) => void
  setVideoNote: (id: string, text: string) => void
  setVideoCode: (id: string, code: string) => void
  setResourceMark: (id: string, mark: ResourceMark | null) => void
  setReviseLesson: (id: string, revise: boolean) => void
  recordLessonVisit: (id: string) => void
  addChatMessages: (messages: ChatMessage[]) => void
  clearChat: () => void
  setTutorLevel: (level: TutorLevel) => void
  setVideoSummary: (id: string, summary: VideoSummary | null) => void
  saveVisual: (lessonId: string, visual: SavedVisual['visual']) => void
  removeSavedVisual: (id: string) => void
  addAttempt: (attempt: Attempt) => void
  markExerciseDone: (lessonId: string) => void
  setProject: (id: string, change: Partial<ProjectProgress>) => void
  replaceState: (next: AppState) => void
  resetAll: () => void
}

export const StoreContext = createContext<StoreValue | null>(null)

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>')
  return ctx
}
