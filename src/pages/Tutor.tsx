import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Markdown } from '../components/Markdown'
import { VisualCard } from '../components/visuals/VisualCard'
import type { DiagramKind } from '../lib/api'
import { SendIcon, SparkIcon } from '../components/icons'
import { contextLesson } from '../lib/tutorContext'
import { useTutor } from '../lib/useTutor'
import { useStore } from '../store/storeContext'
import type { TutorLevel } from '../store/storage'

export const LEVELS: { level: TutorLevel; label: string; hint: string }[] = [
  { level: 1, label: 'Simple', hint: 'Everyday words and one analogy. Good if the topic is brand new.' },
  { level: 2, label: 'Beginner', hint: 'Plain language, with each technical term explained.' },
  { level: 3, label: 'Intermediate', hint: 'Normal machine learning words, plus the idea behind the formulas.' },
  { level: 4, label: 'Advanced', hint: 'The maths, the architecture and the details.' },
]

const STARTERS = [
  'What is machine learning, in one minute?',
  'Explain overfitting with an everyday example',
  'What does gradient descent do?',
  'Review my Python: what does a list comprehension do?',
]

function Dots() {
  return (
    <span className="inline-flex gap-1" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <i key={i} className="h-1.5 w-1.5 animate-pulse rounded-full bg-muted" style={{ animationDelay: `${i * 180}ms` }} />
      ))}
    </span>
  )
}

export function Tutor() {
  const { state, setPendingQuestion, setTutorLevel, clearChat, recordLessonVisit, saveVisual } = useStore()
  const [savedNote, setSavedNote] = useState<string | null>(null)
  const { send, retry, busy, waking, streaming, failure } = useTutor()
  const location = useLocation()
  const navigate = useNavigate()
  const navState = location.state as { draft?: string; ask?: string; mode?: 'simple'; lessonId?: string } | null
  const startDraft = navState?.draft ?? ''
  const startAsk = navState?.ask ?? ''
  const startMode = navState?.mode
  const [draft, setDraft] = useState(startDraft)
  const [confirmClear, setConfirmClear] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const sentPending = useRef(false)
  const lesson = contextLesson(state)
  const messages = state.tutorChats
  const lastTutorId = [...messages].reverse().find((m) => m.role === 'tutor')?.id
  const endsWithTutor = messages.at(-1)?.role === 'tutor'
  const levelInfo = LEVELS.find((item) => item.level === state.tutorLevel) ?? LEVELS[1]

  // A question typed on the dashboard arrives here and is asked straight away.
  useEffect(() => {
    if (sentPending.current || !state.pendingQuestion) return
    sentPending.current = true
    const question = state.pendingQuestion
    setPendingQuestion('')
    void send(question)
  }, [state.pendingQuestion, setPendingQuestion, send])

  // Opened from a lesson: make that lesson the tutor's context.
  useEffect(() => {
    if (navState?.lessonId) recordLessonVisit(navState.lessonId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // "Explain simply" on a lesson asks the tutor straight away.
  const sentAsk = useRef(false)
  useEffect(() => {
    if (!startAsk || sentAsk.current) return
    sentAsk.current = true
    void send(startAsk, { mode: startMode ?? 'chat', level: startMode === 'simple' ? 1 : undefined })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // The draft passed from a lesson was used once. Clear it so a refresh does not bring it back.
  useEffect(() => {
    if (startDraft || startAsk) navigate(location.pathname, { replace: true, state: null })
  }, [startDraft, startAsk, navigate, location.pathname])

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [messages.length, streaming, failure])

  const lastUser = [...messages].reverse().find((m) => m.role === 'user')?.text

  /** Ask for a diagram about the last question, or the current lesson if the chat is empty. */
  function draw(kind: DiagramKind, label: string) {
    if (busy) return
    // Words already typed in the box say what to draw. Otherwise use the last question or the lesson.
    const typed = draft.trim()
    const about = typed || lastUser || (lesson ? `the lesson "${lesson.lesson.title}"` : 'machine learning basics')
    if (typed) setDraft('')
    void send((typed ? `${label}: ${typed}` : `${label}: ${about}`).slice(0, 2000), { diagram: kind })
  }

  const DRAW_BUTTONS: { kind: DiagramKind; label: string }[] = [
    { kind: 'draw', label: 'Draw it' },
    { kind: 'visual', label: 'Show me visually' },
    { kind: 'flowchart', label: 'Make a flowchart' },
    { kind: 'summary', label: 'Turn this into a summary' },
  ]

  function submit(event?: FormEvent) {
    event?.preventDefault()
    const text = draft.trim()
    if (!text || busy) return
    setDraft('')
    void send(text)
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="page-title">AI Tutor</h1>
          <p className="mt-1 text-sm text-muted">Ask anything. Answers come from Gemini and can be wrong, so check what matters.</p>
        </div>
        {messages.length > 0 && !confirmClear && (
          <button type="button" onClick={() => setConfirmClear(true)} className="h-11 shrink-0 px-1 text-sm font-semibold text-brand-ink">
            Clear chat
          </button>
        )}
      </header>

      {confirmClear && (
        <div role="alertdialog" aria-label="Clear the chat" className="paper flex flex-wrap items-center gap-3 p-3 text-sm">
          <span className="min-w-0 flex-1">Clear this whole chat from your phone?</span>
          <button
            type="button"
            onClick={() => {
              clearChat()
              setConfirmClear(false)
            }}
            className="h-11 rounded-[10px] bg-brand px-4 font-[650] text-white"
          >
            Yes, clear it
          </button>
          <button type="button" onClick={() => setConfirmClear(false)} className="h-11 px-2 font-semibold text-brand-ink">
            Keep it
          </button>
        </div>
      )}

      <section aria-label="Explanation level">
        <div role="radiogroup" aria-label="How should the tutor explain?" className="grid grid-cols-4 gap-1 rounded-xl border border-line bg-surface p-1">
          {LEVELS.map((item) => {
            const on = item.level === state.tutorLevel
            return (
              <button
                key={item.level}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setTutorLevel(item.level)}
                className={`h-11 rounded-lg px-0.5 text-[12.5px] font-[650] ${
                  on ? 'bg-[#FFE27A] text-[#232C6B]' : 'text-muted hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>
        <p className="mt-1.5 px-1 text-[13px] text-muted">{levelInfo.hint}</p>
      </section>

      {lesson && (
        <p className="flex flex-wrap items-center gap-x-1.5 text-[13px] text-muted">
          <span>Tutor knows you are on:</span>
          <Link to={`/lesson/${lesson.lesson.id}`} className="font-semibold text-brand-ink underline-offset-2 hover:underline">
            {lesson.lesson.title}
          </Link>
        </p>
      )}

      <div className="space-y-4" aria-live="polite">
        {messages.length === 0 && !busy && (
          <div className="paper p-4">
            <p className="hand text-[24px] text-hand">ask me anything!</p>
            <p className="mt-2 text-[15px] text-muted">
              I explain at the level you pick, check you understood, and help with code. Try one of these:
            </p>
            <div className="mt-3 flex flex-col gap-2">
              {STARTERS.map((text) => (
                <button
                  key={text}
                  type="button"
                  onClick={() => void send(text)}
                  className="min-h-11 rounded-[10px] border border-line px-3 py-2 text-left text-[14.5px] font-medium text-ink hover:bg-brand-soft"
                >
                  {text}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message) =>
          message.role === 'user' ? (
            <div key={message.id} className="flex justify-end">
              <p className="max-w-[88%] rounded-2xl rounded-br-md border border-line bg-brand-soft px-3.5 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap">
                {message.text}
              </p>
            </div>
          ) : (
            <article key={message.id} className="paper p-3.5">
              <p className="kicker mb-2 flex items-center gap-1.5">
                <SparkIcon width={14} height={14} />
                Tutor
                {message.level && <span className="font-medium normal-case tracking-normal">· {LEVELS[message.level - 1].label}</span>}
              </p>
              <Markdown source={message.text} />
              {message.visual && (
                <div className="mt-3">
                  <VisualCard
                    visual={message.visual}
                    actions={
                      <>
                        <button
                          type="button"
                          disabled={!lesson}
                          onClick={() => {
                            if (!lesson || !message.visual) return
                            saveVisual(lesson.lesson.id, message.visual)
                            setSavedNote(`Saved to “${lesson.lesson.title}”.`)
                          }}
                          className="min-h-11 rounded-[10px] border border-line px-3 text-[14px] font-semibold text-brand-ink hover:bg-brand-soft disabled:opacity-50"
                        >
                          Save to lesson
                        </button>
                        <button
                          type="button"
                          onClick={() => void send('Explain the visual you just drew, step by step.', {})}
                          className="min-h-11 rounded-[10px] border border-line px-3 text-[14px] font-semibold text-brand-ink hover:bg-brand-soft"
                        >
                          Explain this visual
                        </button>
                      </>
                    }
                  />
                  {savedNote && message.id === lastTutorId && (
                    <p role="status" className="mt-1.5 text-[13px] text-muted">
                      {savedNote}
                    </p>
                  )}
                </div>
              )}
              {message.visualFailed && (
                <p role="note" className="mt-3 rounded-xl border border-dashed border-line bg-canvas p-3 text-[14px] text-muted">
                  The diagram could not be drawn this time. You can tap Draw it to try again.
                </p>
              )}
              {message.id === lastTutorId && endsWithTutor && !busy && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void send('Please explain that again, in a different way.', { mode: 'again' })}
                    className="min-h-11 rounded-[10px] border border-line px-3 text-[14px] font-semibold text-brand-ink hover:bg-brand-soft"
                  >
                    Explain it again, differently
                  </button>
                  <button
                    type="button"
                    onClick={() => void send('Quiz me on this.', { mode: 'quiz' })}
                    className="min-h-11 rounded-[10px] border border-line px-3 text-[14px] font-semibold text-brand-ink hover:bg-brand-soft"
                  >
                    Quiz me on this
                  </button>
                </div>
              )}
            </article>
          ),
        )}

        {busy && (
          <article className="paper p-3.5" aria-busy="true">
            <p className="kicker mb-2 flex items-center gap-1.5">
              <SparkIcon width={14} height={14} />
              Tutor
            </p>
            {streaming ? (
              <Markdown source={streaming} />
            ) : (
              <p className="flex items-center gap-2 text-[15px] text-muted">
                <Dots />
                {waking ? 'Waking the tutor up. This can take up to a minute the first time.' : 'Thinking…'}
              </p>
            )}
          </article>
        )}

        {failure && !busy && (
          <div role="alert" className="paper border-l-4 border-l-[#F5CE3E] p-3.5">
            <p className="text-[15px] font-[650] text-heading">
              {failure.kind === 'offline' ? 'The tutor is waking up' : failure.kind === 'busy' ? 'The tutor needs a short break' : 'The tutor ran into a problem'}
            </p>
            <p className="mt-1 text-[14.5px] leading-relaxed text-muted">{failure.message}</p>
            <button type="button" onClick={retry} className="mt-3 h-11 rounded-[10px] bg-brand px-5 text-[15px] font-[650] text-white hover:bg-brand-dark">
              Try again
            </button>
          </div>
        )}
        <div ref={endRef} className="scroll-mb-44" />
      </div>

      {!busy && (
        <div aria-label="Visual help" className="flex gap-2 overflow-x-auto pb-1">
          {DRAW_BUTTONS.map((item) => (
            <button
              key={item.kind}
              type="button"
              onClick={() => draw(item.kind, item.label)}
              className="min-h-11 shrink-0 rounded-full border border-line bg-surface px-3.5 text-[14px] font-semibold text-brand-ink hover:bg-brand-soft"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={submit}
        className="sticky bottom-[var(--app-tab)] z-10 -mx-2 flex items-end gap-2 rounded-2xl border border-line bg-surface p-2 shadow-[0_-6px_16px_-10px_rgba(30,34,60,0.25)]"
      >
        <label htmlFor="tutor-draft" className="sr-only">
          Your question
        </label>
        <textarea
          id="tutor-draft"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) submit()
          }}
          rows={2}
          maxLength={2000}
          placeholder="Ask the tutor…"
          className="field min-h-[52px] flex-1 resize-none border-0 bg-transparent px-2 py-2"
        />
        <button
          type="submit"
          disabled={busy || !draft.trim()}
          aria-label="Send"
          className="grid h-12 w-12 shrink-0 place-items-center rounded-[10px] bg-brand text-white hover:bg-brand-dark disabled:opacity-40"
        >
          <SendIcon width={20} height={20} strokeWidth={2.2} />
        </button>
      </form>
    </div>
  )
}
