import { useCallback, useRef, useState, type ReactNode } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { PwaContext, usePwa, type UpdateStatus } from './context'

/**
 * Registers the service worker itself (vite-plugin-pwa is set not to inject
 * a second copy). autoUpdate still installs the new worker immediately.
 * onNeedReload stops the page from refreshing until she taps.
 */
export function PwaProvider({ children }: { children: ReactNode }) {
  const readyRef = useRef(false)
  const registrationRef = useRef<ServiceWorkerRegistration | undefined>(undefined)
  const [updateReady, setUpdateReady] = useState(false)
  const [status, setStatus] = useState<UpdateStatus>('idle')

  const markReady = useCallback(() => {
    readyRef.current = true
    setUpdateReady(true)
    setStatus('ready')
  }, [])

  useRegisterSW({
    onNeedReload() {
      markReady()
    },
    onRegisteredSW(_url, registration) {
      registrationRef.current = registration
    },
  })

  const reload = useCallback(() => {
    window.location.reload()
  }, [])

  const checkForUpdates = useCallback(async () => {
    if (readyRef.current) {
      setStatus('ready')
      return
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setStatus('offline')
      return
    }
    setStatus('checking')
    try {
      if (!('serviceWorker' in navigator)) {
        setStatus('current')
        return
      }
      const registration = registrationRef.current ?? (await navigator.serviceWorker.getRegistration())
      registrationRef.current = registration
      if (!registration) {
        setStatus('current')
        return
      }
      await registration.update()
      await new Promise((resolve) => window.setTimeout(resolve, 600))
      if (readyRef.current || registration.waiting) {
        markReady()
        return
      }
      setStatus('current')
    } catch {
      setStatus('offline')
    }
  }, [markReady])

  return (
    <PwaContext.Provider value={{ status, updateReady, checkForUpdates, reload }}>{children}</PwaContext.Provider>
  )
}

export function UpdateToast() {
  const { updateReady, reload } = usePwa()
  if (!updateReady) return null
  return (
    <div className="fixed inset-x-0 z-30 flex justify-center px-4" style={{ bottom: 'calc(var(--app-tab) + 0.75rem)' }}>
      <button
        type="button"
        onClick={reload}
        className="max-w-sm rounded-full bg-brand px-4 py-3 text-sm font-semibold text-white shadow"
      >
        New version ready – tap to reload
      </button>
    </div>
  )
}
