import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CodeEditor, type CodeEditorApi } from '../components/CodeEditor'
import { exerciseByLessonId, exercises, SCRATCH_ID, SCRATCH_STARTER } from '../data/exercises'
import { lessonById } from '../data/curriculum'
import { usePythonSession, type PythonPhase } from '../py/usePythonSession'
import { useStore } from '../store/storeContext'
import type { ThemePreference } from '../store/storage'

const SYMBOLS: { label: string; text: string; cursorBack?: number; aria: string }[] = [
  { label: 'Tab', text: '    ', aria: 'Insert indent' },
  { label: ':', text: ':', aria: 'Insert colon' },
  { label: '( )', text: '()', cursorBack: 1, aria: 'Insert parentheses' },
  { label: '[ ]', text: '[]', cursorBack: 1, aria: 'Insert brackets' },
  { label: '{ }', text: '{}', cursorBack: 1, aria: 'Insert braces' },
  { label: '"', text: '"', aria: 'Insert double quote' },
  { label: "'", text: "'", aria: 'Insert quote' },
  { label: '=', text: '=', aria: 'Insert equals' },
  { label: '#', text: '#', aria: 'Insert comment mark' },
]

function useDark(theme: ThemePreference): boolean {
  const [systemDark, setSystemDark] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => setSystemDark(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  if (theme === 'dark') return true
  if (theme === 'light') return false
  return systemDark
}

function runLabel(phase: PythonPhase, running: boolean): string {
  if (running) return 'Stop'
  if (phase === 'loading' || phase === 'restarting') return 'Starting Python…'
  if (phase === 'failed') return 'Retry'
  return 'Run'
}

export function CodeSession() {
  const { exerciseId } = useParams()
  const navigate = useNavigate()
  const { state, setCodeSession } = useStore()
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

  return (
    <div className="code-screen mx-auto flex h-[calc(100dvh-var(--app-header)-1.25rem-var(--app-tab)-0.75rem)] w-full max-w-3xl min-h-0 -mb-[calc(var(--app-tab)+2.5rem)] flex-col gap-2 overflow-hidden md:mb-0 md:h-[calc(100dvh-var(--app-header)-1.25rem-2.5rem)]">
      <div className="flex shrink-0 items-center justify-between gap-3">
        <h1 className="text-xl font-semibold tracking-tight">Code</h1>
        {exercise && (
          <button type="button" onClick={resetStarter} className="text-sm font-semibold text-brand-ink">
            Reset starter
          </button>
        )}
      </div>

      <label htmlFor="exercise-picker" className="sr-only">
        Exercise
      </label>
      <select
        id="exercise-picker"
        value={sessionId}
        onChange={(event) => choose(event.target.value)}
        className="h-12 w-full shrink-0 rounded-xl border border-line bg-surface px-3 text-base"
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

      {missing && (
        <p className="shrink-0 text-sm text-muted">That exercise is not on the list. This is the scratchpad.</p>
      )}

      {exercise && showingPlot ? (
        <Link to={`/lesson/${exercise.lessonId}`} className="shrink-0 text-sm font-semibold text-brand-ink">
          Back to the lesson
        </Link>
      ) : exercise ? (
        <div className="max-h-28 shrink-0 overflow-y-auto rounded-2xl bg-brand-soft px-3 py-2 text-sm leading-snug">
          <p>{exercise.task}</p>
          <Link to={`/lesson/${exercise.lessonId}`} className="mt-1 inline-flex font-semibold text-brand-ink">
            Back to the lesson
          </Link>
        </div>
      ) : (
        <p className="shrink-0 text-sm leading-snug text-muted">
          Free space. Nothing here is checked. Pick a lesson exercise above when you want a task.
        </p>
      )}

      <div
        className={`relative overflow-hidden rounded-2xl border border-line bg-surface focus-within:border-brand ${
          showingPlot ? 'h-16 shrink-0' : 'min-h-0 flex-1'
        }`}
      >
        <div className="absolute inset-0">
          <CodeEditor
            key={`${sessionId}:${resetTick}`}
            initialCode={initialCode}
            dark={dark}
            apiRef={editorApi}
            onChange={(code) => saveSoon(sessionId, code)}
          />
        </div>
      </div>

      <section
        aria-live="polite"
        aria-label="Program output"
        className={`overflow-auto rounded-2xl border border-line bg-surface p-3 text-[15px] leading-relaxed ${
          showingPlot ? 'min-h-0 flex-1' : 'h-24 shrink-0'
        }`}
      >
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">Output</h2>
        {python.phase === 'loading' && !output.notice && (
          <p className="mt-2 text-sm text-muted">
            Loading Python on this phone. The first download is large. The editor stays usable, and Run switches on
            when it is ready. The rest of the app works without this download.
          </p>
        )}
        {python.phase === 'failed' && (
          <p className="mt-2 text-sm text-red-700 dark:text-red-300" role="alert">
            {python.loadError ?? 'Python could not be downloaded. Check your connection and press Retry.'}
          </p>
        )}
        {output.notice && <p className="mt-2 text-sm font-medium text-ink">{output.notice}</p>}
        {output.check && (
          <p
            className={`mt-2 rounded-xl px-3 py-2 text-sm font-medium ${
              output.check.ok ? 'bg-brand-soft text-brand-ink' : 'bg-accent-soft text-ink'
            }`}
          >
            {output.check.ok ? output.check.message : `Not quite. ${output.check.message}`}
          </p>
        )}
        {output.error && (
          <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-[14px] leading-relaxed text-red-800 dark:text-red-200">
            {output.error}
          </pre>
        )}
        {output.stderr && !output.error && (
          <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-[14px] leading-relaxed text-amber-900 dark:text-amber-100">
            {output.stderr}
          </pre>
        )}
        {output.stdout && (
          <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-[14px] leading-relaxed">{output.stdout}</pre>
        )}
        {showResult && (
          <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-[14px] leading-relaxed">{output.result}</pre>
        )}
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
            <p className="mt-2 text-sm text-muted">Press Run. Printed text and charts show up here.</p>
          )}
      </section>

      <div className="shrink-0">
        <div className="flex flex-wrap gap-1.5 pb-1" role="toolbar" aria-label="Symbol keys">
          {SYMBOLS.map((key) => (
            <button
              key={key.label}
              type="button"
              aria-label={key.aria}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => editorApi.current?.insert(key.text, key.cursorBack ?? 0)}
              className="h-11 min-w-11 rounded-lg border border-line bg-canvas px-2.5 font-mono text-base text-ink"
            >
              {key.label}
            </button>
          ))}
        </div>
        <p className="min-h-5 truncate text-center text-sm text-muted" role="status">
          {python.statusText}
          {running && python.statusText === 'Running…' ? ' · stops after 15 seconds' : ''}
        </p>
        <button
          type="button"
          onClick={onRunClick}
          disabled={!running && !canRun && python.phase !== 'failed'}
          className={`mt-1 h-12 w-full rounded-xl text-base font-semibold text-white disabled:opacity-60 ${
            running ? 'bg-red-800' : 'bg-brand hover:bg-brand-dark'
          }`}
        >
          {runLabel(python.phase, running)}
        </button>
      </div>
    </div>
  )
}
