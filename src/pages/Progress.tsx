import { useRef, useState, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store/storeContext'
import { migrateState, visibleStreak } from '../store/storage'
import { coreModules, lessonPath, modulePercent, overallProgress, topicStudy } from '../data/curriculum'
import { ProgressBar } from '../components/ProgressBar'
import { DownloadIcon, UploadIcon } from '../components/icons'
import { moduleAccent } from '../components/moduleAccent'
import { WeekStreak } from '../components/WeekStreak'
import { lessonById, moduleById } from '../data/curriculum'
import { exercises } from '../data/exercises'
import { projects } from '../data/projects'
import { localDateISO } from '../store/storage'
import {
  overallQuizScore,
  repeatedMistakes,
  revisionRecommendations,
  strongTopics,
  weakTopics,
} from '../lib/assessment'

export function Progress() {
  const { state, setName, replaceState } = useStore()
  const fileInput = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const [editing, setEditing] = useState(false)
  const [draftName, setDraftName] = useState(state.name)

  const overall = overallProgress(state.completedLessons)
  const topics = topicStudy(state.completedLessons)
  const streak = visibleStreak(state)
  const overallPct = overall.total === 0 ? 0 : Math.round((overall.done / overall.total) * 100)
  const notesWritten = Object.values(state.videoNotes).filter((note) => note.text.trim()).length
  const resourcesDone = Object.values(state.resourceMarks).filter((mark) => mark === 'done').length
  const quizOverall = overallQuizScore(state)
  const recent = state.attempts.slice(-10)
  const weak = weakTopics(state).slice(0, 5)
  const strong = strongTopics(state).slice(0, 5)
  const repeated = repeatedMistakes(state).slice(0, 3)
  const recs = revisionRecommendations(state, localDateISO())
  const exercisesDone = Object.keys(state.exercisesDone).length
  const projectsDone = projects.filter((p) => state.projects[p.id]?.done).length

  const revision = lessonPath.filter((ref) => state.reviseLessons[ref.lesson.id])

  function backup() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const date = new Date().toISOString().slice(0, 10)
    a.href = url
    a.download = `ai-learning-companion-backup-${date}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    setMessage({ kind: 'ok', text: 'Backup downloaded. Keep the file somewhere safe.' })
  }

  async function restore(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const parsed: unknown = JSON.parse(await file.text())
      const migrated = migrateState(parsed)
      if (!migrated) throw new Error('bad shape')
      replaceState(migrated)
      setMessage({ kind: 'ok', text: 'Progress restored from your backup.' })
    } catch {
      setMessage({ kind: 'error', text: "That file doesn't look like an AI Learning Companion backup." })
    }
  }

  const btn =
    'inline-flex h-12 items-center justify-center gap-2 rounded-xl px-4 text-[15px] font-semibold transition-colors'

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="page-title">My Progress</h1>
        <p className="mt-1 text-[15px] text-muted">Counted from the lessons and resources you mark on this phone.</p>
      </header>

      <section aria-label="Summary" className="grid grid-cols-2 gap-3">
        <Stat label="Lessons completed" value={`${overall.done} of ${overall.total}`} />
        <Stat label="Topics studied" value={`${topics.studied} of ${topics.total}`} />
        <Stat label="Days studied" value={String(state.studyDates.length)} />
        <Stat label="Current streak" value={streak === 1 ? '1 day' : `${streak} days`} />
        <Stat label="Resources done" value={String(resourcesDone)} />
        <Stat label="Notes written" value={String(notesWritten)} />
      </section>

      <WeekStreak studyDates={state.studyDates} streak={streak} />

      <section aria-labelledby="overall" className="paper p-4 sm:p-5">
        <h2 id="overall" className="sr-only">
          Overall progress
        </h2>
        <ProgressBar label="Overall" value={overallPct} />
        <div className="mt-4 space-y-3">
          {coreModules.map((module) => (
            <ProgressBar
              key={module.id}
              label={`${module.number}. ${module.shortTitle}`}
              value={modulePercent(module, state.completedLessons)}
              barColor={moduleAccent(module.id).bar}
            />
          ))}
        </div>
      </section>

      <section aria-labelledby="revise" className="paper p-4 sm:p-5">
        <h2 id="revise" className="kicker">
          Needs revision
        </h2>
        {revision.length === 0 ? (
          <p className="mt-2 text-[15px] text-muted">
            Nothing flagged. On a lesson, tap the flag beside the title to mark it Revise this.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {revision.map((ref) => (
              <li key={ref.lesson.id}>
                <Link to={`/lesson/${ref.lesson.id}`} className="block rounded-xl bg-canvas px-3 py-3">
                  <span className="block font-medium leading-snug">{ref.lesson.title}</span>
                  <span className="mt-0.5 block text-sm text-muted">
                    {ref.module.shortTitle} · {ref.topic.title}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="assessments" className="paper p-4 sm:p-5">
        <h2 id="assessments" className="kicker">
          Assessment results
        </h2>
        {state.attempts.length === 0 ? (
          <p className="mt-2 text-[15px] text-muted">
            No quizzes taken yet. Open a lesson and tap <span className="font-semibold text-ink">Take the quiz</span>, or try a module quiz on the roadmap.
          </p>
        ) : (
          <>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <Stat label="Quizzes" value={String(state.attempts.length)} />
              <Stat label="Average" value={quizOverall ? quizOverall.pct + '%' : '–'} />
              <Stat label="Exercises" value={exercisesDone + ' of ' + exercises.length} />
            </div>
            <h3 className="mt-4 text-[14px] font-[650] text-heading">Scores over time</h3>
            <ol className="mt-2 flex h-28 items-end gap-1.5" aria-label="Quiz scores over time, oldest first">
              {recent.map((a) => {
                const pct = a.total ? Math.round((a.score / a.total) * 100) : 0
                return (
                  <li key={a.id} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1" title={quizName(a.quizId) + ': ' + pct + '%'}>
                    <span className="text-[11px] text-muted">{pct}</span>
                    <span
                      className="w-full max-w-8 rounded-t-md"
                      style={{ height: Math.max(4, pct * 0.8) + 'px', background: pct >= 70 ? 'var(--viz-3)' : 'var(--viz-2)' }}
                    />
                  </li>
                )
              })}
            </ol>
            <p className="mt-1 text-[12.5px] text-muted">
              Last {recent.length} {recent.length === 1 ? 'quiz' : 'quizzes'}, oldest first. Green means 70% or more.
            </p>
            <ul className="mt-3 space-y-1.5">
              {[...state.attempts].reverse().slice(0, 5).map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 text-[14.5px]">
                  <span className="min-w-0 truncate">{quizName(a.quizId)}</span>
                  <span className="shrink-0 text-muted">
                    {a.score}/{a.total} · {new Date(a.at).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
        <p className="mt-3 text-[14px] text-muted">
          Python exercises passed: {exercisesDone} of {exercises.length}. Projects done: {projectsDone} of {projects.length}.
        </p>
      </section>

      <section aria-labelledby="topics" className="paper p-4 sm:p-5">
        <h2 id="topics" className="kicker">
          Strong and weak topics
        </h2>
        {weak.length === 0 && strong.length === 0 ? (
          <p className="mt-2 text-[15px] text-muted">Take a few quizzes and your strong and weak topics will show here.</p>
        ) : (
          <div className="mt-3 space-y-3">
            {weak.length > 0 && (
              <div>
                <h3 className="text-[14px] font-[650] text-heading">Needs practice</h3>
                <ul className="mt-1.5 space-y-1.5">
                  {weak.map((t) => (
                    <li key={t.lessonId}>
                      <Link to={'/quiz/lesson/' + t.lessonId} className="flex min-h-11 items-center justify-between gap-3 rounded-xl bg-accent-soft px-3">
                        <span className="min-w-0 font-medium">{t.title}</span>
                        <span className="shrink-0 text-[13px] text-muted">{t.pct}%</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {strong.length > 0 && (
              <div>
                <h3 className="text-[14px] font-[650] text-heading">Strong</h3>
                <ul className="mt-1.5 space-y-1.5">
                  {strong.map((t) => (
                    <li key={t.lessonId} className="flex min-h-11 items-center justify-between gap-3 rounded-xl bg-[#E3F5E8] px-3 dark:bg-[#1f3a2a]">
                      <span className="min-w-0 font-medium">{t.title}</span>
                      <span className="shrink-0 text-[13px] text-muted">{t.pct}%</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
        {repeated.length > 0 && (
          <p className="mt-3 text-[14px] text-muted">
            Repeated mistakes in: {repeated.map((t) => t.title).join(', ')}. Extra practice on these will help most.
          </p>
        )}
      </section>

      <section aria-labelledby="recommended" className="paper p-4 sm:p-5">
        <h2 id="recommended" className="kicker">
          Recommended revision
        </h2>
        {recs.length === 0 ? (
          <p className="mt-2 text-[15px] text-muted">Nothing to revise right now. Keep going with the next lesson.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {recs.map((item) => (
              <li key={item.lessonId}>
                <Link to={'/lesson/' + item.lessonId} className="flex min-h-12 items-center justify-between gap-3 rounded-xl bg-canvas px-3 py-2">
                  <span className="min-w-0 font-medium leading-snug">{item.title}</span>
                  <span className="shrink-0 text-[13px] text-muted">{item.reason}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Link to="/reflect" className="mt-3 inline-flex min-h-11 items-center font-semibold text-brand-ink underline-offset-2 hover:underline">
          Open session reflection
        </Link>
      </section>

      <section aria-labelledby="learner" className="paper p-4 sm:p-5">
        <h2 id="learner" className="kicker">
          Learner
        </h2>
        {!editing ? (
          <div className="mt-2 flex items-center justify-between gap-3">
            <p className="text-lg font-medium">{state.name}</p>
            <button
              type="button"
              onClick={() => {
                setDraftName(state.name)
                setEditing(true)
              }}
              className="rounded-lg px-3 py-2 text-sm font-medium text-brand-ink hover:bg-brand-soft"
            >
              Change name
            </button>
          </div>
        ) : (
          <form
            className="mt-2 flex flex-col gap-2 sm:flex-row"
            onSubmit={(event) => {
              event.preventDefault()
              if (draftName.trim()) {
                setName(draftName)
                setEditing(false)
              }
            }}
          >
            <label htmlFor="edit-name" className="sr-only">
              Your name
            </label>
            <input
              id="edit-name"
              value={draftName}
              onChange={(event) => setDraftName(event.target.value)}
              className="field h-12"
            />
            <button type="submit" className={`${btn} bg-brand text-white hover:bg-brand-dark`}>
              Save
            </button>
          </form>
        )}
      </section>

      <section aria-labelledby="backup" className="paper p-4 sm:p-5">
        <h2 id="backup" className="kicker">
          Backup &amp; restore
        </h2>
        <p className="mt-2 text-[15px] text-muted">
          Your lessons, video notes, code-along text, and the Python you write are saved in this browser. Download a
          backup so a cleared phone does not wipe them. An older backup still restores.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={backup} className={`${btn} bg-brand text-white hover:bg-brand-dark`}>
            <DownloadIcon width={18} height={18} />
            Back up my progress
          </button>
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className={`${btn} border border-brand/40 bg-surface text-brand-ink hover:bg-brand-soft`}
          >
            <UploadIcon width={18} height={18} />
            Restore progress
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            onChange={restore}
            className="hidden"
            aria-hidden="true"
            tabIndex={-1}
          />
        </div>
        {message && (
          <p
            role="status"
            className={`mt-3 text-sm ${message.kind === 'ok' ? 'text-brand-ink' : 'text-danger'}`}
          >
            {message.text}
          </p>
        )}
      </section>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="paper px-3 py-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-1 text-lg font-semibold leading-tight">{value}</p>
    </div>
  )
}

function quizName(quizId: string): string {
  const [kind, id] = quizId.split(':')
  if (kind === 'module') return (moduleById(id)?.shortTitle ?? id) + ' module quiz'
  return lessonById(id)?.lesson.title ?? id
}
