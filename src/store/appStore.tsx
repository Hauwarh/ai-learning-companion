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
  type AppState,
  type ThemePreference,
} from './storage'

export type { AppState } from './storage'

function applyTheme(theme: ThemePreference) {
  const root = document.documentElement
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const dark = theme === 'dark' || (theme === 'system' && systemDark)
  root.classList.toggle('dark', dark)
  root.style.colorScheme = dark ? 'dark' : 'light'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#101716' : '#2f6f68')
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
      return complete ? withActivity(next) : next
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
      replaceState,
      resetAll,
    }),
    [state, setName, togglePlanItem, setLessonComplete, setPendingQuestion, setTheme, setCodeSession, replaceState, resetAll],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
