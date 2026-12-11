import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store/storeContext'
import { coreModules, currentLesson, todaysPlan } from '../data/curriculum'
import { ProgressBar } from '../components/ProgressBar'
import { ArrowRightIcon, CheckIcon } from '../components/icons'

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
  const { state, togglePlanItem } = useStore()
  const navigate = useNavigate()
  const [question, setQuestion] = useState('')
  // Read the clock once when the page opens (reading it during render is impure).
  const [hour] = useState(() => new Date().getHours())
  const greeting = greetingFor(hour)
  const doneCount = todaysPlan.filter((item) => state.planDone[item.id]).length

  function askQuestion(e: FormEvent) {
    e.preventDefault()
    navigate('/tutor')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Greeting */}
      <section aria-labelledby="greeting">
        <h1 id="greeting" className="text-[26px] font-semibold leading-tight tracking-tight sm:text-3xl">
          {greeting}, {state.name}!
        </h1>
        <p className="mt-1 text-base text-muted">Ready to continue learning?</p>
      </section>

      {/* Continue learning */}
      <section aria-labelledby="continue-learning" className="rounded-2xl bg-brand p-5 text-white sm:p-6">
        <h2 id="continue-learning" className="text-xs font-semibold uppercase tracking-wider text-white/80">
          Continue learning
        </h2>
        <p className="mt-3 text-sm text-white/85">Module</p>
        <p className="text-lg font-semibold leading-snug">{currentLesson.moduleTitle}</p>
        <p className="mt-2 text-sm text-white/85">Topic</p>
        <p className="text-lg font-semibold leading-snug">{currentLesson.topic}</p>
        <Link
          to="/roadmap"
          className="mt-5 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-5 text-[15px] font-semibold text-brand-dark hover:bg-brand-soft"
        >
          Continue Lesson
          <ArrowRightIcon width={18} height={18} />
        </Link>
      </section>

      {/* Today's learning plan */}
      <section aria-labelledby="todays-plan">
        <div className="flex items-baseline justify-between">
          <SectionTitle id="todays-plan">Today's learning plan</SectionTitle>
          <span className="text-xs text-muted">
            {doneCount} of {todaysPlan.length} done
          </span>
        </div>
        <ul className="grid gap-3 sm:grid-cols-3">
          {todaysPlan.map((item) => {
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
                    <span className={`block text-[15px] font-medium ${done ? 'text-brand-dark line-through decoration-brand/50' : ''}`}>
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
      </section>

      {/* Learning roadmap */}
      <section aria-labelledby="roadmap-overview" className={card}>
        <SectionTitle id="roadmap-overview">Your learning roadmap</SectionTitle>
        <div className="space-y-4">
          {coreModules.map((m) => (
            <ProgressBar key={m.id} label={m.shortTitle} value={state.moduleProgress[m.id] ?? 0} />
          ))}
        </div>
        <Link to="/roadmap" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-dark hover:underline">
          View full roadmap <ArrowRightIcon width={16} height={16} />
        </Link>
      </section>

      {/* Need help */}
      <section aria-labelledby="need-help" className={card}>
        <SectionTitle id="need-help">Need help?</SectionTitle>
        <form onSubmit={askQuestion} className="flex flex-col gap-3 sm:flex-row">
          <label htmlFor="tutor-question" className="sr-only">
            Ask your AI tutor anything
          </label>
          <input
            id="tutor-question"
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask your AI tutor anything..."
            className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-canvas px-4 text-base outline-none focus:border-brand"
          />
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
