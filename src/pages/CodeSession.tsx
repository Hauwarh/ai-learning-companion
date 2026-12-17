import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CodeEditor, type CodeEditorApi } from '../components/CodeEditor'
import { CodeFrame } from '../components/CodeFrame'
import { SymbolKeys } from '../components/SymbolKeys'
import { CopyIcon, PlayIcon } from '../components/icons'
import { exerciseByLessonId, exercises, SCRATCH_ID, SCRATCH_STARTER } from '../data/exercises'
import { lessonById } from '../data/curriculum'
import { useDark } from '../hooks/useDark'
import { usePythonSession, type PythonPhase } from '../py/usePythonSession'
import { useStore } from '../store/storeContext'

function runLabel(phase: PythonPhase, running: boolean): string {
  if (running) return 'Stop'
  if (phase === 'loading' || phase === 'restarting') return 'Starting Python…'
  if (phase === 'failed') return 'Retry'
  return 'Run'
}

export function CodeSession() {
  const { exerciseId } = useParams()
  const navigate = useNavigate()
  const { state, setCodeSession, markExerciseDone } = useStore()
  const dark = useDark(state.theme)
  const python = usePythonSession()

  const exercise = exerciseId ? exerciseByLessonId(exerciseId) : undefined
  const missing = Boolean(exerciseId && !exercise)
  const sessionId = exercise ? exercise.lessonId : SCRATCH_ID
  const fallback = exercise?.starter ?? SCRATCH_STARTER

  const [resetTick, setResetTick] = useState(0)
  const editorApi = useRef<CodeEditorApi | null>(null)
  const initialCode = state.codeSessions[sessionId] ?? fallback

  const pending = useRef<{ id: string; code: string } | null>(null)
  const saveTimer = useRef<number | null>(null)

  function flush() {
    if (saveTimer.current !== null) window.clearTimeout(saveTimer.current)
    saveTimer.current = null
    const item = pending.current
    pending.current = null
    if (item) setCodeSession(item.id, item.code)
  }

  function saveSoon(id: string, code: string) {
    pending.current = { id, code }
    if (saveTimer.current !== null) window.clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => {
      saveTimer.current = null
      const item = pending.current
      pending.current = null
      if (item) setCodeSession(item.id, item.code)
    }, 300)
  }

  useEffect(() => {
    const onHide = () => flush()
    window.addEventListener('pagehide', onHide)
    return () => {
      window.removeEventListener('pagehide', onHide)
      flush()
    }
    // Flush the latest editor text when leaving the screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const running = python.phase === 'running'
  const canRun = python.phase === 'ready'

  function choose(nextId: string) {
    flush()
    navigate(nextId === SCRATCH_ID ? '/code' : `/code/${nextId}`)
  }

  function resetStarter() {
    if (!exercise) return
    if (!window.confirm('Replace your code with the starter for this exercise?')) return
    pending.current = null
    if (saveTimer.current !== null) window.clearTimeout(saveTimer.current)
    saveTimer.current = null
    setCodeSession(sessionId, exercise.starter)
    setResetTick((tick) => tick + 1)
  }

  function onRunClick() {
    if (python.phase === 'failed') {
      python.retry()
      return
    }
    if (running) {
      python.stop()
      return
    }
    if (!canRun) return
    const code = editorApi.current?.getCode() ?? initialCode
    setCodeSession(sessionId, code)
    python.run(code, exercise?.check)
  }

  const output = python.output
  const showResult = !output.error && !output.stdout.trim() && output.result
  const showingPlot = output.figures.length > 0
  useEffect(() => {
    if (exercise && output.check?.ok) markExerciseDone(exercise.lessonId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [output.check?.ok, exercise?.lessonId])

  const ranClean = Boolean(output.stdout.trim()) && !output.error && output.check?.ok !== false && python.phase === 'ready'
  const filename = exercise ? `${exercise.lessonId}.py` : 'scratchpad.py'

  async function copyCode() {
    const code = editorApi.current?.getCode() ?? initialCode
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      const area = document.createElement('textarea')
      area.value = code
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.left = '-9999px'
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }
  }

  const statusLabel =
    python.phase === 'ready'
      ? 'Python ready'
      : python.phase === 'running'
        ? 'Running'
        : python.phase === 'failed'
          ? 'Not connected'
          : 'Starting'

  return (
    <div className="code-screen mx-auto flex h-[calc(100dvh-var(--app-header)-1.25rem-var(--app-tab)-0.75rem)] w-full max-w-3xl min-h-0 -mb-[calc(var(--app-tab)+2.5rem)] flex-col gap-2 overflow-hidden md:mb-0 md:h-[calc(100dvh-var(--app-header)-1.25rem-2.5rem)]">
      <div className="flex shrink-0 items-center justify-between gap-3">
        <h1 className="page-title">Code</h1>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12.5px] font-[650] ${
            python.phase === 'ready'
              ? 'border-[#BFE6C6] bg-[#DDF3DF] text-[#1B6533]'
              : 'border-line bg-surface text-ink'
          }`}
        >
          <i className={`block h-1.5 w-1.5 rounded-full ${python.phase === 'ready' ? 'bg-[#2E9B4F]' : 'bg-muted'}`} />
          {statusLabel}
        </span>
      </div>

      {missing && (
        <p className="shrink-0 text-sm text-muted">That exercise is not on the list. This is the scratchpad.</p>
      )}

      {exercise && showingPlot ? (
        <Link to={`/lesson/${exercise.lessonId}`} className="shrink-0 text-sm font-semibold text-brand-ink">
          Back to the lesson
        </Link>
      ) : exercise ? (
        <div className="max-h-20 shrink-0 overflow-y-auto text-[13.5px] leading-snug text-muted">
          <p className="text-ink">{exercise.task}</p>
          <p className="mt-1 flex gap-3">
            <Link to={`/lesson/${exercise.lessonId}`} className="font-semibold text-brand-ink">
              Back to the lesson
            </Link>
            <button type="button" onClick={resetStarter} className="font-semibold text-brand-ink">
              Reset starter
            </button>
          </p>
        </div>
      ) : (
        <p className="shrink-0 text-[13.5px] leading-snug text-muted">
          Your scratchpad. Try things out, nothing breaks.
        </p>
      )}

      <CodeFrame
        filename={filename}
        className={showingPlot ? 'flex shrink-0 flex-col' : 'flex min-h-0 flex-1 flex-col'}
        actions={
          <button type="button" onClick={() => void copyCode()} className="nb-ib" aria-label="Copy code">
            <CopyIcon width={15} height={15} />
            Copy
          </button>
        }
      >
        <div className={showingPlot ? 'h-16' : 'min-h-0 flex-1'}>
          <CodeEditor
            key={`${sessionId}:${resetTick}`}
            initialCode={initialCode}
            dark={dark}
            apiRef={editorApi}
            onChange={(code) => saveSoon(sessionId, code)}
          />
        </div>
      </CodeFrame>

      <div className="flex shrink-0 items-center justify-between gap-2">
        <label htmlFor="exercise-picker" className="sr-only">
          Exercise
        </label>
        <select
          id="exercise-picker"
          value={sessionId}
          onChange={(event) => choose(event.target.value)}
          className="h-10 max-w-[58%] min-w-0 truncate rounded-lg border border-[#E1E4EE] bg-surface px-2 font-mono text-[12.5px] font-semibold text-brand dark:border-line dark:text-brand-ink"
        >
          <option value={SCRATCH_ID}>Scratchpad</option>
          {exercises.map((item) => {
            const ref = lessonById(item.lessonId)
            const prefix = ref ? `${ref.module.number} · ` : ''
            return (
              <option key={item.lessonId} value={item.lessonId}>
                {prefix}
                {item.title}
              </option>
            )
          })}
        </select>
        <button
          type="button"
          onClick={onRunClick}
          disabled={!running && !canRun && python.phase !== 'failed'}
          className={`inline-flex h-11 shrink-0 items-center gap-1.5 rounded-[11px] px-4 text-[15px] font-[650] disabled:opacity-60 ${
            running ? 'border border-line bg-surface text-ink' : 'bg-brand text-white hover:bg-brand-dark'
          }`}
        >
          {!running && canRun && <PlayIcon width={16} height={16} />}
          {runLabel(python.phase, running)}
        </button>
      </div>

      <section
        aria-live="polite"
        aria-label="Program output"
        className={`paper relative overflow-auto ${showingPlot ? 'min-h-0 flex-1' : 'max-h-36 shrink-0'}`}
      >
        <div className="flex items-center justify-between border-b border-dashed border-line px-3.5 py-2">
          <h2 className="kicker">Output</h2>
          {ranClean && (
            <span className="rounded-full bg-[#DDF3DF] px-2 py-0.5 text-[12px] font-[650] text-[#1B6533]">Done</span>
          )}
        </div>
        <div className="nb-output">
          {python.phase === 'loading' && !output.notice && (
            <p className="font-sans text-sm leading-snug text-muted">
              Loading Python on this phone. The first download is large. The editor stays usable, and Run switches on
              when it is ready. The rest of the app works without this download.
            </p>
          )}
          {python.phase === 'failed' && (
            <p className="font-sans text-sm text-danger" role="alert">
              {python.loadError ?? 'Python could not be downloaded. Check your connection and press Retry.'}
            </p>
          )}
          {output.notice && <p className="font-sans text-sm font-medium text-ink">{output.notice}</p>}
          {output.check && (
            <p
              className={`mb-1 rounded-xl px-3 py-2 font-sans text-sm font-medium ${
                output.check.ok ? 'bg-brand-soft text-brand-ink' : 'bg-accent-soft text-ink'
              }`}
            >
              {output.check.ok ? output.check.message : `Not quite. ${output.check.message}`}
            </p>
          )}
          {output.error && <pre className="font-sans text-[13px] leading-relaxed break-words whitespace-pre-wrap text-danger">{output.error}</pre>}
          {output.stderr && !output.error && (
            <pre className="text-[13.5px] break-words whitespace-pre-wrap text-gold">{output.stderr}</pre>
          )}
          {output.stdout && (
            <pre className="text-[13.5px] break-words whitespace-pre-wrap">
              <span className="mr-2 text-muted">&gt;&gt;&gt;</span>
              {output.stdout}
            </pre>
          )}
          {showResult && <pre className="text-[13.5px] break-words whitespace-pre-wrap">{output.result}</pre>}
          {output.figures.map((png, index) => (
            <img
              key={`${png.slice(0, 32)}-${index}`}
              src={`data:image/png;base64,${png}`}
              alt="Plot from your Python code"
              className="mt-2 w-full rounded-lg bg-white"
            />
          ))}
          {python.phase === 'ready' &&
            !output.stdout &&
            !output.stderr &&
            !output.error &&
            !output.notice &&
            !output.result &&
            output.figures.length === 0 &&
            !output.check && (
              <p className="font-sans text-sm text-muted">Press Run. Printed text and charts show up here.</p>
            )}
          {ranClean && <span className="hand absolute right-3.5 bottom-2 -rotate-3 text-[20px] text-hand">nice!</span>}
        </div>
      </section>

      <div className="shrink-0">
        <SymbolKeys onInsert={(text, cursorBack) => editorApi.current?.insert(text, cursorBack ?? 0)} />
        <p className="min-h-5 truncate text-center text-sm text-muted" role="status">
          {python.statusText}
          {running && python.statusText === 'Running…' ? ' · stops after 15 seconds' : ''}
        </p>
      </div>
    </div>
  )
}
