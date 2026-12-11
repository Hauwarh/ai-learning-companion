import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store/storeContext'
import { visibleStreak } from '../store/storage'
import { coreModules, modulePercent, nextIncomplete, planFor } from '../data/curriculum'
import { ProgressBar } from '../components/ProgressBar'
import { Confetti } from '../components/Confetti'
import { ArrowRightIcon, CheckIcon, StreakIcon } from '../components/icons'

function greetingFor(hour: number): string {
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function SectionTitle({ children, id }: { children: string; id: string }) {
  return (
    <h2 id={id} className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
      {children}
    </h2>
  )
}

const card = 'rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(16,40,36,0.04)] sm:p-5'

export function Dashboard() {
  const { state, togglePlanItem, setPendingQuestion } = useStore()
  const navigate = useNavigate()
  const [question, setQuestion] = useState('')
  const [askError, setAskError] = useState('')
  const [celebrate, setCelebrate] = useState(false)
  // Read the clock once when the page opens (reading it during render is impure).
  const [hour] = useState(() => new Date().getHours())
  const greeting = greetingFor(hour)

  const next = nextIncomplete(state.completedLessons)
  const plan = planFor(next)
  const doneCount = plan.filter((item) => state.planDone[item.id]).length
  const streak = visibleStreak(state)
  const planDone = plan.length > 0 && doneCount === plan.length

  const prevDone = useRef(doneCount)
  useEffect(() => {
    if (plan.length > 0 && doneCount === plan.length && prevDone.current < plan.length) {
      setCelebrate(true)
    }
    prevDone.current = doneCount
  }, [doneCount, plan.length])

  useEffect(() => {
    if (!celebrate) return
    const timer = window.setTimeout(() => setCelebrate(false), 2800)
    return () => window.clearTimeout(timer)
  }, [celebrate])

  function askQuestion(e: FormEvent) {
    e.preventDefault()
    const trimmed = question.trim()
    if (!trimmed) {
      setAskError('Type a question first.')
      return
    }
    setPendingQuestion(trimmed)
    navigate('/tutor')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Confetti show={celebrate} />
      {celebrate && (
        <div className="pointer-events-none fixed inset-x-0 top-16 z-30 flex justify-center px-4">
          <p role="status" className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white shadow">
            Today&apos;s plan is done. Nice work.
          </p>
        </div>
      )}

      {/* Greeting */}
      <section aria-labelledby="greeting">
        <h1 id="greeting" className="text-[26px] font-semibold leading-tight tracking-tight sm:text-3xl">
          {greeting}, {state.name}!
        </h1>
        <p className="mt-1 text-base text-muted">Ready to continue learning?</p>
        <p
          className={`mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ${
            streak > 0 ? 'bg-accent-soft text-accent' : 'bg-surface text-muted'
          }`}
        >
          <StreakIcon width={16} height={16} />
          {streak === 1 ? '1 day streak' : streak > 1 ? `${streak} day streak` : 'Start a streak today'}
        </p>
      </section>

      {/* Continue learning */}
      <section aria-labelledby="continue-learning" className="rounded-2xl bg-brand p-5 text-white sm:p-6">
        <h2 id="continue-learning" className="text-xs font-semibold uppercase tracking-wider text-white/80">
          Continue learning
        </h2>
        {next ? (
          <>
            <p className="mt-3 text-sm text-white/85">Module</p>
            <p className="text-lg font-semibold leading-snug">{next.module.title}</p>
            <p className="mt-2 text-sm text-white/85">Next lesson</p>
            <p className="text-lg font-semibold leading-snug">{next.lesson.title}</p>
            <p className="mt-1 text-sm text-white/80">{next.topic.title}</p>
            <Link
              to={`/lesson/${next.lesson.id}`}
              className="mt-5 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-5 text-[15px] font-semibold text-brand-dark hover:bg-brand-soft"
            >
              Continue Lesson
              <ArrowRightIcon width={18} height={18} />
            </Link>
          </>
        ) : (
          <>
            <p className="mt-3 text-lg font-semibold leading-snug">You have finished every lesson that is open.</p>
            <p className="mt-2 text-sm text-white/85">Later modules are still locked. Review anything from the roadmap.</p>
            <Link
              to="/roadmap"
              className="mt-5 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-5 text-[15px] font-semibold text-brand-dark hover:bg-brand-soft"
            >
              View roadmap
              <ArrowRightIcon width={18} height={18} />
            </Link>
          </>
        )}
      </section>

      {/* Today's learning plan */}
      <section aria-labelledby="todays-plan">
        <div className="flex items-baseline justify-between">
          <SectionTitle id="todays-plan">Today&apos;s learning plan</SectionTitle>
          {plan.length > 0 && (
            <span className="text-xs text-muted">
              {doneCount} of {plan.length} done
            </span>
          )}
        </div>
        {plan.length === 0 ? (
          <p className={card}>No lesson is waiting. Enjoy the day, or revisit one you already finished.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-3">
            {plan.map((item) => {
              const done = Boolean(state.planDone[item.id])
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={done}
                    onClick={() => togglePlanItem(item.id)}
                    className={`flex min-h-16 w-full items-center gap-3 rounded-2xl border p-4 text-left transition-colors ${
                      done ? 'border-brand/40 bg-brand-soft' : 'border-line bg-surface hover:border-brand/40'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 ${
                        done ? 'border-brand bg-brand text-white' : 'border-line bg-surface text-transparent'
                      }`}
                    >
                      <CheckIcon width={16} height={16} strokeWidth={2.6} />
                    </span>
                    <span className="min-w-0">
                      <span
                        className={`block text-[15px] font-medium ${done ? 'text-brand-ink line-through decoration-brand/50' : ''}`}
                      >
                        {item.title}
                      </span>
                      <span className="block text-sm text-muted">{item.minutes} minutes</span>
                    </span>
                    <span className="sr-only">{done ? 'Done' : 'Not done'}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        {planDone && !celebrate && (
          <p className="mt-3 text-sm font-medium text-brand-ink" role="status">
            Today&apos;s plan is done.
          </p>
        )}
      </section>

      {/* Learning roadmap */}
      <section aria-labelledby="roadmap-overview" className={card}>
        <SectionTitle id="roadmap-overview">Your learning roadmap</SectionTitle>
        <div className="space-y-4">
          {coreModules.map((m) => (
            <ProgressBar key={m.id} label={m.shortTitle} value={modulePercent(m, state.completedLessons)} />
          ))}
        </div>
        <Link to="/roadmap" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-ink hover:underline">
          View full roadmap <ArrowRightIcon width={16} height={16} />
        </Link>
      </section>

      {/* Need help */}
      <section aria-labelledby="need-help" className={card}>
        <SectionTitle id="need-help">Need help?</SectionTitle>
        <form onSubmit={askQuestion} className="flex flex-col gap-3 sm:flex-row" noValidate>
          <div className="min-w-0 flex-1">
            <label htmlFor="tutor-question" className="sr-only">
              Ask your AI tutor anything
            </label>
            <input
              id="tutor-question"
              type="text"
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value)
                if (askError) setAskError('')
              }}
              placeholder="Ask your AI tutor anything..."
              aria-invalid={askError ? true : undefined}
              aria-describedby={askError ? 'ask-error' : undefined}
              className="h-12 w-full rounded-xl border border-line bg-canvas px-4 text-base outline-none focus:border-brand"
            />
            {askError && (
              <p id="ask-error" role="alert" className="mt-1.5 text-sm text-red-700 dark:text-red-300">
                {askError}
              </p>
            )}
          </div>
          <button
            type="submit"
            className="h-12 rounded-xl bg-brand px-5 text-[15px] font-semibold text-white hover:bg-brand-dark"
          >
            Ask a question
          </button>
        </form>
      </section>
    </div>
  )
}
