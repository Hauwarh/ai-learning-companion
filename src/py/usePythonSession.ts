/**
 * One Pyodide worker for the Code screen.
 *
 * The worker is created when this hook mounts and closed when the screen
 * unmounts, so a low-memory phone does not keep Python alive on other pages.
 * Stop terminates the worker. That is what halts a stuck loop: GitHub Pages
 * cannot send the headers SharedArrayBuffer would need for an in-process
 * interrupt, so a fresh worker is the stop button.
 */
import { useCallback, useEffect, useRef, useState } from 'react'

export const RUN_LIMIT_MS = 15_000

export type PythonPhase = 'loading' | 'ready' | 'running' | 'restarting' | 'failed'

export interface CheckResult {
  ok: boolean
  message: string
}

export interface PythonOutput {
  stdout: string
  stderr: string
  result: string | null
  figures: string[]
  error: string | null
  check: CheckResult | null
  notice: string | null
}

interface WorkerMessage {
  type: string
  runId?: number
  text?: string
  error?: string | null
  resultText?: string | null
  figures?: string[]
  check?: CheckResult | null
}

const EMPTY_OUTPUT: PythonOutput = {
  stdout: '',
  stderr: '',
  result: null,
  figures: [],
  error: null,
  check: null,
  notice: null,
}

function createWorker(): Worker {
  return new Worker(`${import.meta.env.BASE_URL}pyodide-worker.js`, { type: 'module', name: 'pyodide' })
}

interface SharedWorker {
  worker: Worker
  listeners: number
  killTimer: number | null
}

let shared: SharedWorker | null = null

function acquireWorker(): Worker {
  if (shared?.killTimer != null) {
    window.clearTimeout(shared.killTimer)
    shared.killTimer = null
  }
  if (!shared) {
    shared = { worker: createWorker(), listeners: 0, killTimer: null }
  }
  shared.listeners += 1
  return shared.worker
}

function releaseWorker() {
  if (!shared) return
  shared.listeners -= 1
  if (shared.listeners > 0) return
  const current = shared
  current.killTimer = window.setTimeout(() => {
    if (shared === current && shared.listeners <= 0) {
      shared.worker.terminate()
      shared = null
    }
  }, 0)
}

function replaceWorker(): Worker {
  const listeners = shared?.listeners ?? 1
  shared?.worker.terminate()
  shared = { worker: createWorker(), listeners, killTimer: null }
  return shared.worker
}

export function usePythonSession() {
  const [phase, setPhase] = useState<PythonPhase>('loading')
  const [statusText, setStatusText] = useState('Downloading Python…')
  const [loadError, setLoadError] = useState<string | null>(null)
  const [output, setOutput] = useState<PythonOutput>(EMPTY_OUTPUT)

  const generation = useRef(0)
  const runSeq = useRef(0)
  const activeRun = useRef(0)
  const timeoutRef = useRef<number | null>(null)
  const phaseRef = useRef<PythonPhase>('loading')
  const haltRef = useRef<(notice: string) => void>(() => {})

  useEffect(() => {
    phaseRef.current = phase
  }, [phase])

  const clearTimer = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }, [])

  const bind = useCallback(
    (worker: Worker) => {
      const gen = ++generation.current
      worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
        if (generation.current !== gen) return
        const message = event.data
        if (!message || typeof message !== 'object') return

        if (message.type === 'status') {
          if (message.runId !== undefined && message.runId !== activeRun.current) return
          const text = message.text ?? ''
          setStatusText(text)
          if (text === 'Running…') {
            clearTimer()
            const runId = activeRun.current
            timeoutRef.current = window.setTimeout(() => {
              if (activeRun.current !== runId) return
              haltRef.current(
                'Stopped after 15 seconds. A loop that never finishes was halted so this page stays usable. Python is restarting.',
              )
            }, RUN_LIMIT_MS)
          }
          return
        }

        if (message.type === 'ready') {
          setLoadError(null)
          setStatusText('')
          setPhase((current) => (current === 'running' ? current : 'ready'))
          return
        }

        if (message.type === 'fatal') {
          clearTimer()
          setLoadError(message.text || 'Python could not be downloaded.')
          setPhase('failed')
          return
        }

        if (message.runId !== activeRun.current) return

        if (message.type === 'stdout') {
          setOutput((current) => ({
            ...current,
            stdout: (current.stdout + (message.text ?? '')).slice(0, 50000),
          }))
          return
        }
        if (message.type === 'stderr') {
          setOutput((current) => ({
            ...current,
            stderr: (current.stderr + (message.text ?? '')).slice(0, 50000),
          }))
          return
        }
        if (message.type === 'done') {
          clearTimer()
          activeRun.current = 0
          setOutput((current) => ({
            ...current,
            result: message.resultText ?? null,
            figures: message.figures ?? [],
            error: message.error ?? null,
            check: message.check ?? null,
          }))
          setStatusText('')
          setPhase('ready')
        }
      }
      worker.onerror = () => {
        if (generation.current !== gen) return
        clearTimer()
        setLoadError('Python could not be downloaded. Check your connection and try again.')
        setPhase('failed')
      }
      worker.postMessage({ type: 'hello' })
    },
    [clearTimer],
  )

  const halt = useCallback(
    (notice: string) => {
      clearTimer()
      activeRun.current = 0
      const next = replaceWorker()
      setOutput({ ...EMPTY_OUTPUT, notice })
      setStatusText('Restarting Python…')
      setPhase('restarting')
      bind(next)
    },
    [bind, clearTimer],
  )

  useEffect(() => {
    haltRef.current = halt
  }, [halt])

  useEffect(() => {
    const worker = acquireWorker()
    bind(worker)
    return () => {
      clearTimer()
      releaseWorker()
    }
  }, [bind, clearTimer])

  const stop = useCallback(() => {
    halt('Stopped. If the code was stuck, that run has been halted. Python is restarting.')
  }, [halt])

  const retry = useCallback(() => {
    halt('Trying to download Python again.')
  }, [halt])

  const run = useCallback(
    (code: string, check?: string) => {
      if (!shared || phaseRef.current !== 'ready') return
      clearTimer()
      const runId = ++runSeq.current
      activeRun.current = runId
      setOutput(EMPTY_OUTPUT)
      setStatusText('Loading packages…')
      setPhase('running')
      shared.worker.postMessage({ type: 'run', runId, code, check: check ?? '' })
    },
    [clearTimer],
  )

  return { phase, statusText, loadError, output, run, stop, retry }
}
