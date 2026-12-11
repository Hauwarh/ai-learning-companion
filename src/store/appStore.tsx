/**
 * One small store for everything the app remembers:
 * the learner's name, which plan items are ticked, and module progress.
 *
 * It is kept in React state and saved to localStorage whenever it changes,
 * so progress is still there after closing and reopening the app.
 * There is no sign-in: the data lives only in this browser, on this device.
 */
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { sampleModuleProgress } from '../data/curriculum'
import { STORAGE_KEY, defaultState, loadState, type AppState } from './storage'
import { StoreContext } from './storeContext'

export type { AppState } from './storage'

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore: e.g. private mode with storage disabled.
    }
  }, [state])

  const setName = useCallback((name: string) => setState((s) => ({ ...s, name: name.trim() })), [])

  const togglePlanItem = useCallback(
    (id: string) => setState((s) => ({ ...s, planDone: { ...s.planDone, [id]: !s.planDone[id] } })),
    [],
  )

  const replaceState = useCallback((next: AppState) => {
    setState({ ...defaultState, ...next, moduleProgress: { ...sampleModuleProgress, ...next.moduleProgress } })
  }, [])

  const resetAll = useCallback(() => setState(defaultState), [])

  const value = useMemo(
    () => ({ state, setName, togglePlanItem, replaceState, resetAll }),
    [state, setName, togglePlanItem, replaceState, resetAll],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
