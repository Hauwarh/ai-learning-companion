/**
 * One small store for everything the app remembers.
 *
 * It is kept in React state and saved to localStorage whenever it changes.
 * There is no sign-in: the data lives only in this browser, on this device.
 */
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { StoreContext } from './storeContext'
import {
  STORAGE_KEY,
  defaultState,
  loadState,
  migrateState,
  withActivity,
  withStudyDay,
  MAX_CHAT_MESSAGES,
  MAX_SAVED_VISUALS,
  type AppState,
  type ChatMessage,
  type ResourceMark,
  type TutorLevel,
  type VideoSummary,
  type SavedVisual,
  type Attempt,
  type ProjectProgress,
  MAX_ATTEMPTS,
  type ThemePreference,
} from './storage'

export type { AppState } from './storage'

function applyTheme(theme: ThemePreference) {
  const root = document.documentElement
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const dark = theme === 'dark' || (theme === 'system' && systemDark)
  root.classList.toggle('dark', dark)
  root.style.colorScheme = dark ? 'dark' : 'light'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#121622' : '#fcfcfa')
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore: e.g. private mode with storage disabled.
    }
  }, [state])

  useEffect(() => {
    applyTheme(state.theme)
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => applyTheme(state.theme)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [state.theme])

  const setName = useCallback((name: string) => setState((s) => ({ ...s, name: name.trim() })), [])

  const togglePlanItem = useCallback((id: string) => {
    setState((s) => {
      const turningOn = !s.planDone[id]
      const next = { ...s, planDone: { ...s.planDone, [id]: turningOn } }
      return turningOn ? withActivity(next) : next
    })
  }, [])

  const setLessonComplete = useCallback((id: string, complete: boolean) => {
    setState((s) => {
      const next = { ...s, completedLessons: { ...s.completedLessons, [id]: complete } }
      return complete ? withStudyDay(next) : next
    })
  }, [])

  const setPendingQuestion = useCallback(
    (question: string) => setState((s) => ({ ...s, pendingQuestion: question.trim().slice(0, 500) })),
    [],
  )

  const setTheme = useCallback((theme: ThemePreference) => setState((s) => ({ ...s, theme })), [])

  const setCodeSession = useCallback((id: string, code: string) => {
    if (!/^[a-z0-9_-]{1,64}$/.test(id)) return
    const clipped = code.slice(0, 80_000)
    setState((current) => {
      if (current.codeSessions[id] === clipped) return current
      return { ...current, codeSessions: { ...current.codeSessions, [id]: clipped } }
    })
  }, [])

  const setVideoNote = useCallback((id: string, text: string) => {
    if (!/^[a-z0-9_-]{1,64}$/.test(id)) return
    const clipped = text.slice(0, 20_000)
    setState((current) => {
      const prev = current.videoNotes[id]
      if (!clipped.trim()) {
        if (!prev) return current
        const videoNotes = { ...current.videoNotes }
        delete videoNotes[id]
        return { ...current, videoNotes }
      }
      if (prev?.text === clipped) return current
      return {
        ...current,
        videoNotes: { ...current.videoNotes, [id]: { text: clipped, editedAt: new Date().toISOString() } },
      }
    })
  }, [])

  const setVideoCode = useCallback((id: string, code: string) => {
    if (!/^[a-z0-9_-]{1,64}$/.test(id)) return
    const clipped = code.slice(0, 80_000)
    setState((current) => {
      if (current.videoCode[id] === clipped) return current
      return { ...current, videoCode: { ...current.videoCode, [id]: clipped } }
    })
  }, [])

  const setResourceMark = useCallback((id: string, mark: ResourceMark | null) => {
    if (!/^[a-z0-9_-]{1,64}$/.test(id)) return
    setState((current) => {
      if ((current.resourceMarks[id] ?? null) === mark) return current
      const resourceMarks = { ...current.resourceMarks }
      if (mark) resourceMarks[id] = mark
      else delete resourceMarks[id]
      return { ...current, resourceMarks }
    })
  }, [])

  const setReviseLesson = useCallback((id: string, revise: boolean) => {
    if (!/^[a-z0-9_-]{1,64}$/.test(id)) return
    setState((current) => {
      if (Boolean(current.reviseLessons[id]) === revise) return current
      const reviseLessons = { ...current.reviseLessons }
      if (revise) reviseLessons[id] = true
      else delete reviseLessons[id]
      return { ...current, reviseLessons }
    })
  }, [])

  const recordLessonVisit = useCallback((id: string) => {
    if (!/^[a-z0-9_-]{1,64}$/.test(id)) return
    // The tutor uses the lesson you opened last as its context.
    setState((current) => withStudyDay(current.tutorLessonId === id ? current : { ...current, tutorLessonId: id }))
  }, [])

  const addChatMessages = useCallback((messages: ChatMessage[]) => {
    if (messages.length === 0) return
    setState((current) => ({
      ...current,
      tutorChats: [...current.tutorChats, ...messages].slice(-MAX_CHAT_MESSAGES),
    }))
  }, [])

  const clearChat = useCallback(() => setState((current) => ({ ...current, tutorChats: [] })), [])

  const setTutorLevel = useCallback((tutorLevel: TutorLevel) => setState((current) => ({ ...current, tutorLevel })), [])

  const setVideoSummary = useCallback((id: string, summary: VideoSummary | null) => {
    if (!/^[a-z0-9_-]{1,64}$/.test(id)) return
    setState((current) => {
      const videoSummaries = { ...current.videoSummaries }
      if (summary) videoSummaries[id] = summary
      else delete videoSummaries[id]
      return { ...current, videoSummaries }
    })
  }, [])

  const saveVisual = useCallback((lessonId: string, visual: SavedVisual['visual']) => {
    if (!/^[a-z0-9_-]{1,64}$/.test(lessonId)) return
    setState((current) => {
      const entry: SavedVisual = {
        id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
        lessonId,
        visual,
        at: new Date().toISOString(),
      }
      return { ...current, savedVisuals: [...current.savedVisuals, entry].slice(-MAX_SAVED_VISUALS) }
    })
  }, [])

  const removeSavedVisual = useCallback((id: string) => {
    setState((current) => ({ ...current, savedVisuals: current.savedVisuals.filter((item) => item.id !== id) }))
  }, [])

  const addAttempt = useCallback((attempt: Attempt) => {
    setState((current) => withStudyDay({ ...current, attempts: [...current.attempts, attempt].slice(-MAX_ATTEMPTS) }))
  }, [])

  const markExerciseDone = useCallback((lessonId: string) => {
    if (!/^[a-z0-9_-]{1,64}$/.test(lessonId)) return
    setState((current) =>
      current.exercisesDone[lessonId] ? current : { ...current, exercisesDone: { ...current.exercisesDone, [lessonId]: true } },
    )
  }, [])

  const setProject = useCallback((id: string, change: Partial<ProjectProgress>) => {
    if (!/^[a-z0-9_-]{1,64}$/.test(id)) return
    setState((current) => {
      const prev = current.projects[id] ?? { checks: {}, link: '', done: false }
      const next: ProjectProgress = { ...prev, ...change }
      if (change.link !== undefined) next.link = change.link.trim().slice(0, 500)
      return { ...current, projects: { ...current.projects, [id]: next } }
    })
  }, [])

  const replaceState = useCallback((next: AppState) => {
    const migrated = migrateState(next)
    if (migrated) setState(migrated)
  }, [])

  const resetAll = useCallback(() => setState(defaultState), [])

  const value = useMemo(
    () => ({
      state,
      setName,
      togglePlanItem,
      setLessonComplete,
      setPendingQuestion,
      setTheme,
      setCodeSession,
      setVideoNote,
      setVideoCode,
      setResourceMark,
      setReviseLesson,
      recordLessonVisit,
      addChatMessages,
      clearChat,
      setTutorLevel,
      setVideoSummary,
      saveVisual,
      removeSavedVisual,
      addAttempt,
      markExerciseDone,
      setProject,
      replaceState,
      resetAll,
    }),
    [
      state,
      setName,
      togglePlanItem,
      setLessonComplete,
      setPendingQuestion,
      setTheme,
      setCodeSession,
      setVideoNote,
      setVideoCode,
      setResourceMark,
      setReviseLesson,
      recordLessonVisit,
      addChatMessages,
      clearChat,
      setTutorLevel,
      setVideoSummary,
      saveVisual,
      removeSavedVisual,
      addAttempt,
      markExerciseDone,
      setProject,
      replaceState,
      resetAll,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
