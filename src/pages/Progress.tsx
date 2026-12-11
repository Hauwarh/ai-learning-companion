import { useRef, useState, type ChangeEvent } from 'react'
import { Placeholder } from './Placeholder'
import { useStore } from '../store/storeContext'
import { migrateState } from '../store/storage'
import { DownloadIcon, UploadIcon } from '../components/icons'

export function Progress() {
  const { state, setName, replaceState } = useStore()
  const fileInput = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const [editing, setEditing] = useState(false)
  const [draftName, setDraftName] = useState(state.name)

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

  async function restore(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = '' // allow picking the same file again later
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
    <Placeholder
      title="My Progress"
      version="V0.3"
      description="Detailed progress, streaks and quiz history will appear here."
    >
      {/* Learner */}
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
            onSubmit={(e) => {
              e.preventDefault()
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
              onChange={(e) => setDraftName(e.target.value)}
              className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-canvas px-4 text-base outline-none focus:border-brand"
            />
            <button type="submit" className={`${btn} bg-brand text-white hover:bg-brand-dark`}>
              Save
            </button>
          </form>
        )}
      </section>

      {/* Backup and restore */}
      <section aria-labelledby="backup" className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <h2 id="backup" className="text-xs font-semibold uppercase tracking-wider text-muted">
          Backup &amp; restore
        </h2>
        <p className="mt-2 text-[15px] text-muted">
          Your progress and the Python you write in the code session are saved in this browser on this device. If you
          clear your browser data they would be lost, so download a backup now and then. You can restore it here later.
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
    </Placeholder>
  )
}
