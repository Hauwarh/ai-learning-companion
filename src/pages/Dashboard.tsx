import { revisionRecommendations } from '../lib/assessment'
import { localDateISO } from '../store/storage'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store/storeContext'
import { visibleStreak } from '../store/storage'
import { coreModules, modulePercent, neighbors, nextIncomplete, planFor } from '../data/curriculum'
import { ArrowRightIcon, CheckIcon } from '../components/icons'
import { moduleAccent } from '../components/moduleAccent'
import { WeekStreak } from '../components/WeekStreak'

function ModuleGlyph({ id, size }: { id: string; size: number }) {
  const { wash, Icon } = moduleAccent(id)
  return (
    <span
      className="grid shrink-0 place-items-center rounded-[10px] text-[#1C2033]"
      style={{ background: wash, width: size + 18, height: size + 18 }}
    >
      <Icon width={size} height={size} strokeWidth={2} />
    </span>
  )
}

function greetingFor(hour: number): string {
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function Dashboard() {
  const { state, togglePlanItem, setPendingQuestion } = useStore()
  const navigate = useNavigate()
  const [question, setQuestion] = useState('')
  const [askError, setAskError] = useState('')
  const [now] = useState(() => new Date())
  const greeting = greetingFor(now.getHours())
  const dateLabel = now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })

  const next = nextIncomplete(state.completedLessons)
  const reviseFirst = revisionRecommendations(state, localDateISO(), 1)[0]
  const after = next ? neighbors(next.lesson.id).next : undefined
  const plan = planFor(next)
  const doneCount = plan.filter((item) => state.planDone[item.id]).length
  const streak = visibleStreak(state)
  const planDone = plan.length > 0 && doneCount === plan.length
  const partial = doneCount > 0 && !planDone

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
    <div className="mx-auto max-w-3xl space-y-4">
      <section aria-labelledby="greeting">
        <p className="text-[12px] font-semibold tracking-[1.2px] text-muted uppercase">{dateLabel}</p>
        <h1 id="greeting" className="mt-1 text-[27px] leading-tight font-[650] tracking-tight text-heading">
          {greeting}, <span className="nb-hl">{state.name}</span>
        </h1>
      </section>

      <section
        aria-labelledby="todays-plan"
        className="paper relative border-t-[5px] border-t-[#FFE27A] px-4 pt-3.5 pb-4"
      >
        <div className="flex items-start justify-between gap-3">
          <p id="todays-plan" className="kicker text-gold">
            Today&apos;s plan
          </p>
          {partial && <p className="hand -rotate-3 text-[20px] text-hand">almost there!</p>}
        </div>
        {next ? (
          <>
            <h2 className="mt-1 pr-2 text-[18px] leading-snug font-[650] tracking-tight text-heading">
              Continue: {next.lesson.title}
            </h2>
            <div className="mt-3.5 flex items-center justify-between gap-3">
              <div>
                <div className="mb-1.5 flex gap-1.5" aria-hidden="true">
                  {plan.map((item) => (
                    <i
                      key={item.id}
                      className={`block h-[7px] w-9 rounded-[2px] ${state.planDone[item.id] ? 'bg-[#8FD99A]' : 'bg-track'}`}
                    />
                  ))}
                </div>
                <p className="text-[13px] font-semibold text-[#3D4260] dark:text-muted">
                  {doneCount} of {plan.length} tasks done
                </p>
              </div>
              <Link
                to={`/lesson/${next.lesson.id}`}
                className="inline-flex items-center gap-1.5 rounded-[10px] bg-brand px-4 py-2.5 text-[14.5px] font-[650] text-white shadow-[0_1px_0_rgba(0,0,0,0.08)] hover:bg-brand-dark"
              >
                Continue
                <ArrowRightIcon width={17} height={17} strokeWidth={2.4} />
              </Link>
            </div>
            <ul className="mt-3 space-y-1.5 border-t border-dashed border-line pt-3">
              {plan.map((item) => {
                const done = Boolean(state.planDone[item.id])
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={done}
                      onClick={() => togglePlanItem(item.id)}
                      className="flex min-h-11 w-full items-center gap-3 rounded-lg px-1 text-left"
                    >
                      <span
                        aria-hidden="true"
                        className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 ${
                          done ? 'border-[#1F7A3A] bg-[#DDF3DF] text-[#1B6533]' : 'border-line bg-surface text-transparent'
                        }`}
                      >
                        <CheckIcon width={14} height={14} strokeWidth={2.6} />
                      </span>
                      <span className="min-w-0">
                        <span className={`block text-[15px] font-medium ${done ? 'text-muted line-through' : 'text-ink'}`}>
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
            {planDone && (
              <p className="mt-2 text-sm font-medium text-brand-ink" role="status">
                Today&apos;s plan is done.
              </p>
            )}
          </>
        ) : (
          <>
            <h2 className="mt-1 text-[18px] leading-snug font-[650] text-heading">You have finished every lesson that is open.</h2>
            <p className="mt-1 text-sm text-muted">Later modules are still locked. Review anything from the roadmap.</p>
            <Link
              to="/roadmap"
              className="mt-3 inline-flex items-center gap-1.5 rounded-[10px] bg-brand px-4 py-2.5 text-[14.5px] font-[650] text-white"
            >
              View roadmap
              <ArrowRightIcon width={17} height={17} strokeWidth={2.4} />
            </Link>
          </>
        )}
      </section>

      <WeekStreak studyDates={state.studyDates} streak={streak} />

      <section aria-labelledby="quick-links" className="paper p-4">
        <h2 id="quick-links" className="kicker">
          Practise and review
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link to="/tutor" className="flex min-h-12 items-center rounded-[10px] border border-line px-3 text-[14.5px] font-semibold text-brand-ink hover:bg-brand-soft">
            AI Tutor
          </Link>
          {next && (
            <Link
              to={'/quiz/lesson/' + next.lesson.id}
              className="flex min-h-12 items-center rounded-[10px] border border-line px-3 text-[14.5px] font-semibold text-brand-ink hover:bg-brand-soft"
            >
              Quiz: next lesson
            </Link>
          )}
          <Link to="/progress" className="flex min-h-12 items-center rounded-[10px] border border-line px-3 text-[14.5px] font-semibold text-brand-ink hover:bg-brand-soft">
            My Progress
          </Link>
          <Link to="/reflect" className="flex min-h-12 items-center rounded-[10px] border border-line px-3 text-[14.5px] font-semibold text-brand-ink hover:bg-brand-soft">
            Session reflection
          </Link>
        </div>
        {reviseFirst && (
          <Link to={'/lesson/' + reviseFirst.lessonId} className="mt-3 flex min-h-11 items-center justify-between gap-3 rounded-xl bg-canvas px-3 py-2">
            <span className="min-w-0">
              <span className="block text-[12px] font-[650] uppercase tracking-wider text-muted">Revise next</span>
              <span className="block truncate font-medium">{reviseFirst.title}</span>
            </span>
            <span className="shrink-0 text-[13px] text-muted">{reviseFirst.reason}</span>
          </Link>
        )}
      </section>

      <section aria-labelledby="modules">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 id="modules" className="text-[16px] font-[650] tracking-tight text-heading">
            Your modules
          </h2>
          <Link to="/roadmap" className="text-[13px] font-[650] text-brand dark:text-brand-ink">
            See all
          </Link>
        </div>
        <div className="paper px-4 py-1">
          {coreModules.map((module) => {
            const accent = moduleAccent(module.id)
            const pct = modulePercent(module, state.completedLessons)
            return (
              <div key={module.id} className="flex items-center gap-3 border-b border-[#EEF0F5] py-2.5 last:border-b-0 dark:border-line">
                <ModuleGlyph id={module.id} size={20} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-[15px] font-semibold text-ink">{module.shortTitle}</p>
                    <p className="text-[13px] font-[650] text-ink tabular-nums">{pct}%</p>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`${module.shortTitle} progress`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={pct}
                    className="mt-1.5 h-2 overflow-hidden rounded-[2px] bg-track"
                  >
                    <div className="h-full rounded-[2px]" style={{ width: `${pct}%`, background: accent.bar }} />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {after && (
        <Link
          to={`/lesson/${after.lesson.id}`}
          className="flex items-center gap-3 rounded-[14px] border border-dashed border-[#CFD5E3] bg-surface/55 px-3.5 py-3 dark:border-line dark:bg-surface/40"
        >
          <ModuleGlyph id={after.module.id} size={18} />
          <span className="min-w-0 flex-1">
            <span className="block text-[11.5px] font-[650] tracking-[1px] text-muted uppercase">Next up</span>
            <span className="mt-0.5 block truncate text-[14.5px] font-semibold text-ink">
              {after.module.shortTitle} · {after.lesson.title}
            </span>
          </span>
          <ArrowRightIcon width={18} height={18} className="shrink-0 text-brand dark:text-brand-ink" />
        </Link>
      )}

      <section aria-labelledby="need-help" className="paper p-4">
        <h2 id="need-help" className="kicker">
          Need help?
        </h2>
        <form onSubmit={askQuestion} className="mt-3 flex flex-col gap-3 sm:flex-row" noValidate>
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
              className="field h-12"
            />
            {askError && (
              <p id="ask-error" role="alert" className="mt-1.5 text-sm text-danger">
                {askError}
              </p>
            )}
          </div>
          <button
            type="submit"
            className="h-12 rounded-[10px] bg-brand px-5 text-[15px] font-[650] text-white hover:bg-brand-dark"
          >
            Ask a question
          </button>
        </form>
      </section>
    </div>
  )
}
