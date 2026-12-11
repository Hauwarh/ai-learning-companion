import { useEffect, useRef } from 'react'
import { CodeEditor, type CodeEditorApi } from './CodeEditor'
import { SymbolKeys } from './SymbolKeys'
import { useDark } from '../hooks/useDark'
import { usePythonSession, type PythonPhase } from '../py/usePythonSession'
import { useStore } from '../store/storeContext'

const STARTER = '# Write Python while you watch.\n'

function runLabel(phase: PythonPhase, running: boolean): string {
  if (running) return 'Stop'
  if (phase === 'loading' || phase === 'restarting') return 'Starting Python…'
  if (phase === 'failed') return 'Retry'
  return 'Run'
}

/**
 * The Code tab's editor and Python worker, kept under one video.
 * It mounts only while the panel is open, so a collapsed lesson does not download Python.
 */
export function CodeAlong({ resourceId }: { resourceId: string }) {
  const { state, setVideoCode } = useStore()
  const dark = useDark(state.theme)
  const python = usePythonSession()
  const editorApi = useRef<CodeEditorApi | null>(null)
  const saved = state.videoCode[resourceId] ?? STARTER
  const pending = useRef<string | null>(null)
  const timer = useRef<number | null>(null)

  function flush(id: string, code: string) {
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = null
    pending.current = null
    setVideoCode(id, code)
  }

  function saveSoon(code: string) {
    pending.current = code
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      timer.current = null
      const latest = pending.current
      pending.current = null
      if (latest !== null) setVideoCode(resourceId, latest)
    }, 300)
  }

  useEffect(() => {
    return () => {
      if (pending.current !== null) setVideoCode(resourceId, pending.current)
    }
    // Save whatever was typed if the panel closes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resourceId])

  const running = python.phase === 'running'
  const canRun = python.phase === 'ready'
  const output = python.output
  const showResult = !output.error && !output.stdout.trim() && output.result

  function onRun() {
    if (python.phase === 'failed') {
      python.retry()
      return
    }
    if (running) {
      python.stop()
      return
    }
    if (!canRun) return
    const code = editorApi.current?.getCode() ?? saved
    flush(resourceId, code)
    python.run(code)
  }

  return (
    <div className="space-y-2 rounded-xl border border-line bg-canvas p-2">
      <div className="h-36 overflow-hidden rounded-lg border border-line bg-surface">
        <CodeEditor initialCode={saved} dark={dark} apiRef={editorApi} onChange={saveSoon} />
      </div>
      <SymbolKeys onInsert={(text, cursorBack) => editorApi.current?.insert(text, cursorBack ?? 0)} />
      <button
        type="button"
        onClick={onRun}
        disabled={!running && !canRun && python.phase !== 'failed'}
        className={`h-11 w-full rounded-xl text-[15px] font-semibold text-white disabled:opacity-60 ${
          running ? 'bg-red-800' : 'bg-brand'
        }`}
      >
        {runLabel(python.phase, running)}
      </button>
      <section aria-live="polite" aria-label="Program output" className="max-h-28 overflow-auto text-[14px]">
        {python.phase === 'loading' && (
          <p className="text-sm text-muted">Loading Python on this phone. The video stays where it is.</p>
        )}
        {python.phase === 'failed' && (
          <p className="text-sm text-red-700 dark:text-red-300" role="alert">
            {python.loadError ?? 'Python could not be downloaded. Check your connection and press Retry.'}
          </p>
        )}
        {output.notice && <p className="text-sm font-medium">{output.notice}</p>}
        {output.error && (
          <pre className="whitespace-pre-wrap break-words font-mono text-[13px] text-red-800 dark:text-red-200">
            {output.error}
          </pre>
        )}
        {output.stderr && !output.error && (
          <pre className="whitespace-pre-wrap break-words font-mono text-[13px]">{output.stderr}</pre>
        )}
        {output.stdout && <pre className="whitespace-pre-wrap break-words font-mono text-[13px]">{output.stdout}</pre>}
        {showResult && <pre className="whitespace-pre-wrap break-words font-mono text-[13px]">{output.result}</pre>}
      </section>
    </div>
  )
}
