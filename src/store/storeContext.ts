import { createContext, useContext } from 'react'
import type { AppState } from './storage'

export interface StoreValue {
  state: AppState
  setName: (name: string) => void
  togglePlanItem: (id: string) => void
  replaceState: (next: AppState) => void
  resetAll: () => void
}

export const StoreContext = createContext<StoreValue | null>(null)

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>')
  return ctx
}
