import { createContext, useContext } from 'react'

export type UpdateStatus = 'idle' | 'checking' | 'ready' | 'current' | 'offline'

export interface PwaValue {
  status: UpdateStatus
  updateReady: boolean
  checkForUpdates: () => Promise<void>
  reload: () => void
}

export const PwaContext = createContext<PwaValue | null>(null)

export function usePwa(): PwaValue {
  const ctx = useContext(PwaContext)
  if (!ctx) throw new Error('usePwa must be used inside <PwaProvider>')
  return ctx
}
