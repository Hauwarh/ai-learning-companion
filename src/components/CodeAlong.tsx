import { useEffect, useRef } from 'react'
import { CodeEditor, type CodeEditorApi } from './CodeEditor'
import { CodeFrame } from './CodeFrame'
import { SymbolKeys } from './SymbolKeys'
import { PlayIcon } from './icons'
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
    <div className="space-y-2">
      <CodeFrame filename="code-along.py">
        <div className="h-36">
          <CodeEditor initialCode={saved} dark={dark} apiRef={editorApi} onChange={saveSoon} />
        </div>
      </CodeFrame>
      <SymbolKeys onInsert={(text, cursorBack) => editorApi.current?.insert(text, cursorBack ?? 0)} />
      <button
        type="button"
        onClick={onRun}
        disabled={!running && !canRun && python.phase !== 'failed'}
        className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-[11px] text-[15px] font-[650] disabled:opacity-60 ${
          running ? 'border border-line bg-surface text-ink' : 'bg-brand text-white'
        }`}
      >
        {!running && python.phase !== 'failed' && python.phase !== 'loading' && python.phase !== 'restarting' && (
          <PlayIcon width={16} height={16} />
        )}
        {runLabel(python.phase, running)}
      </button>
      <section aria-live="polite" aria-label="Program output" className="paper max-h-36 overflow-auto px-3 py-2 text-[14px]">
        {python.phase === 'loading' && (
          <p className="text-sm text-muted">Loading Python on this phone. The video stays where it is.</p>
        )}
        {python.phase === 'failed' && (
          <p className="text-sm text-danger" role="alert">
            {python.loadError ?? 'Python could not be downloaded. Check your connection and press Retry.'}
          </p>
        )}
        {output.notice && <p className="text-sm font-medium">{output.notice}</p>}
        {output.error && (
          <pre className="font-mono text-[13px] break-words whitespace-pre-wrap text-danger">{output.error}</pre>
        )}
        {output.stderr && !output.error && (
          <pre className="font-mono text-[13px] break-words whitespace-pre-wrap">{output.stderr}</pre>
        )}
        {output.stdout && <pre className="font-mono text-[13px] break-words whitespace-pre-wrap">{output.stdout}</pre>}
        {showResult && <pre className="font-mono text-[13px] break-words whitespace-pre-wrap">{output.result}</pre>}
      </section>
    </div>
  )
}
