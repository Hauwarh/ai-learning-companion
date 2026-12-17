import { projectForModule } from '../data/projects'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store/storeContext'
import {
  lessonProgress,
  modulePercent,
  moduleTitle,
  modules,
  nextIncomplete,
  topicTitle,
} from '../data/curriculum'
import { ProgressBar } from '../components/ProgressBar'
import { ArrowRightIcon, CheckIcon, ChevronIcon, LockIcon } from '../components/icons'
import { moduleAccent } from '../components/moduleAccent'

export function Roadmap() {
  const { state } = useStore()
  const next = nextIncomplete(state.completedLessons)
  const [openModules, setOpenModules] = useState<Record<string, boolean>>(() =>
    next ? { [next.module.id]: true } : {},
  )
  const [openTopics, setOpenTopics] = useState<Record<string, boolean>>(() =>
    next ? { [next.topic.id]: true } : {},
  )

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header>
        <h1 className="page-title">My Roadmap</h1>
        <p className="mt-1 text-[15px] text-muted">
          Modules, then topics, then lessons. Finish them in order if you can. You can still open any lesson that is
          unlocked.
        </p>
      </header>

      {next ? (
        <section aria-labelledby="recommended" className="paper border-t-[5px] border-t-[#FFE27A] p-4">
          <h2 id="recommended" className="kicker text-gold">
            Recommended next lesson
          </h2>
          <p className="mt-2 text-sm text-muted">
            Module {next.module.number} · {next.topic.title}
          </p>
          <p className="text-lg font-[650] leading-snug text-heading">{next.lesson.title}</p>
          <Link
            to={`/lesson/${next.lesson.id}`}
            className="mt-4 inline-flex h-12 items-center gap-2 rounded-[10px] bg-brand px-5 text-[15px] font-[650] text-white hover:bg-brand-dark"
          >
            Start lesson
            <ArrowRightIcon width={18} height={18} />
          </Link>
        </section>
      ) : (
        <section className="paper border-t-[5px] border-t-[#8FD99A] p-4">
          <h2 className="text-lg font-[650] text-heading">Every open lesson is complete.</h2>
          <p className="mt-1 text-sm text-muted">The locked modules below are still to come.</p>
        </section>
      )}

      <ol className="space-y-3">
        {modules.map((module) => {
          const coming = module.status === 'coming-up'
          const open = Boolean(openModules[module.id])
          const progress = lessonProgress(module, state.completedLessons)
          const prereqs = module.prerequisiteIds.map((id) => moduleTitle(id))

          if (coming) {
            return (
              <li key={module.id}>
                <article className="rounded-[14px] border border-dashed border-line bg-surface/70 p-4">
                  <div className="flex items-start gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-surface text-muted">
                      <LockIcon />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Module {module.number} · Coming up
                      </p>
                      <h2 className="text-[17px] font-semibold leading-snug">{module.title}</h2>
                      <p className="mt-1 text-[15px] text-muted">{module.description}</p>
                      {prereqs.length > 0 && (
                        <p className="mt-2 text-sm text-muted">After {prereqs.join(' and ')}</p>
                      )}
                    </div>
                  </div>
                </article>
              </li>
            )
          }

          return (
            <li key={module.id}>
              <article className="paper p-4">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenModules((current) => ({ ...current, [module.id]: !current[module.id] }))}
                  className="flex w-full items-start gap-3 text-left"
                >
                  <span
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-[10px] text-[15px] font-[650] text-[#1C2033]"
                    style={{ background: moduleAccent(module.id).wash }}
                  >
                    {module.number}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold uppercase tracking-wider text-muted">
                      Module {module.number} · {progress.done} of {progress.total} lessons
                    </span>
                    <span className="block text-[17px] font-semibold leading-snug">{module.title}</span>
                  </span>
                  <ChevronIcon className={`mt-2 shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
                <p className="mt-3 text-[15px] text-muted">{module.description}</p>
                {prereqs.length > 0 && (
                  <p className="mt-2 text-sm text-muted">
                    Prerequisites: <span className="font-medium text-ink">{prereqs.join(', ')}</span>
                  </p>
                )}
                <div className="mt-4">
                  <ProgressBar
                    label="Progress"
                    value={modulePercent(module, state.completedLessons)}
                    barColor={moduleAccent(module.id).bar}
                  />
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <Link
                    to={'/quiz/module/' + module.id}
                    className="inline-flex min-h-11 items-center rounded-[10px] border border-line px-3 text-[14px] font-semibold text-brand-ink hover:bg-brand-soft"
                  >
                    Module quiz
                  </Link>
                  {projectForModule(module.id) && (
                    <Link
                      to={'/project/' + projectForModule(module.id)!.id}
                      className="inline-flex min-h-11 items-center rounded-[10px] border border-line px-3 text-[14px] font-semibold text-brand-ink hover:bg-brand-soft"
                    >
                      Project{state.projects[projectForModule(module.id)!.id]?.done ? ' · done' : ''}
                    </Link>
                  )}
                </div>

                {open && (
                  <div className="mt-4 space-y-2 border-t border-line pt-4">
                    {module.topics.map((topic) => {
                      const topicOpen = Boolean(openTopics[topic.id])
                      const topicPrereqs = topic.prerequisiteIds.map((id) => topicTitle(id))
                      const topicDone = topic.lessons.filter((lesson) => state.completedLessons[lesson.id]).length
                      return (
                        <div key={topic.id} className="rounded-xl bg-canvas">
                          <button
                            type="button"
                            aria-expanded={topicOpen}
                            onClick={() =>
                              setOpenTopics((current) => ({ ...current, [topic.id]: !current[topic.id] }))
                            }
                            className="flex min-h-12 w-full items-center gap-3 px-3 py-2 text-left"
                          >
                            <span className="min-w-0 flex-1">
                              <span className="block font-medium leading-snug">{topic.title}</span>
                              <span className="block text-sm text-muted">
                                {topicDone} of {topic.lessons.length} done
                              </span>
                            </span>
                            <ChevronIcon
                              width={18}
                              height={18}
                              className={`shrink-0 text-muted transition-transform ${topicOpen ? 'rotate-180' : ''}`}
                            />
                          </button>
                          {topicOpen && (
                            <div className="space-y-2 px-3 pb-3">
                              <p className="text-sm text-muted">{topic.summary}</p>
                              {topicPrereqs.length > 0 && (
                                <p className="text-sm text-muted">
                                  After <span className="font-medium text-ink">{topicPrereqs.join(', ')}</span>
                                </p>
                              )}
                              <ul className="space-y-2">
                                {topic.lessons.map((lesson) => {
                                  const done = Boolean(state.completedLessons[lesson.id])
                                  return (
                                    <li key={lesson.id}>
                                      <Link
                                        to={`/lesson/${lesson.id}`}
                                        className="flex min-h-12 items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2"
                                      >
                                        <span
                                          aria-hidden="true"
                                          className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 ${
                                            done
                                              ? 'border-[#1F7A3A] bg-[#DDF3DF] text-[#1B6533]'
                                              : 'border-line text-transparent'
                                          }`}
                                        >
                                          <CheckIcon width={16} height={16} strokeWidth={2.6} />
                                        </span>
                                        <span className="min-w-0 flex-1">
                                          <span className="block font-medium leading-snug">{lesson.title}</span>
                                          <span className="block text-sm text-muted">
                                            {lesson.minutes} min · {done ? 'Completed' : 'Not completed'}
                                          </span>
                                        </span>
                                      </Link>
                                    </li>
                                  )
                                })}
                              </ul>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </article>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
