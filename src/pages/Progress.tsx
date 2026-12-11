import { useRef, useState, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store/storeContext'
import { migrateState, visibleStreak } from '../store/storage'
import { coreModules, lessonPath, modulePercent, overallProgress, topicStudy } from '../data/curriculum'
import { ProgressBar } from '../components/ProgressBar'
import { DownloadIcon, UploadIcon } from '../components/icons'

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
        <h1 className="text-[26px] font-semibold tracking-tight sm:text-3xl">My Progress</h1>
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

      <section aria-labelledby="overall" className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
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
            />
          ))}
        </div>
      </section>

      <section aria-labelledby="revise" className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <h2 id="revise" className="text-xs font-semibold uppercase tracking-wider text-muted">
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

      <section aria-labelledby="assessments" className="rounded-2xl border border-dashed border-line bg-surface p-4 text-center sm:p-5">
        <h2 id="assessments" className="text-xs font-semibold uppercase tracking-wider text-muted">
          Assessment results
        </h2>
        <span className="mt-3 inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
          Coming in V0.6
        </span>
        <p className="mx-auto mt-3 max-w-md text-[15px] text-muted">
          Quiz scores will show up here once assessments exist. Nothing is graded yet.
        </p>
      </section>

      <section aria-labelledby="learner" className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <h2 id="learner" className="text-xs font-semibold uppercase tracking-wider text-muted">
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
              className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-canvas px-4 text-base outline-none focus:border-brand"
            />
            <button type="submit" className={`${btn} bg-brand text-white hover:bg-brand-dark`}>
              Save
            </button>
          </form>
        )}
      </section>

      <section aria-labelledby="backup" className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <h2 id="backup" className="text-xs font-semibold uppercase tracking-wider text-muted">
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
            className={`mt-3 text-sm ${message.kind === 'ok' ? 'text-brand-ink' : 'text-red-700 dark:text-red-300'}`}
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
    <div className="rounded-2xl border border-line bg-surface px-3 py-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-1 text-lg font-semibold leading-tight">{value}</p>
    </div>
  )
}
