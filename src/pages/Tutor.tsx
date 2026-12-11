import { useState, type FormEvent } from 'react'
import { useStore } from '../store/storeContext'

/** V0.4 will answer. V0.2 only keeps the question the learner typed. */
export function Tutor() {
  const { state, setPendingQuestion } = useStore()
  const [draft, setDraft] = useState(state.pendingQuestion)
  const [error, setError] = useState('')

  function save(e: FormEvent) {
    e.preventDefault()
    const trimmed = draft.trim()
    if (!trimmed) {
      setError('Type a question first.')
      return
    }
    setPendingQuestion(trimmed)
    setError('')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="text-[26px] font-semibold tracking-tight sm:text-3xl">AI Tutor</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          The tutor that answers you arrives in V0.4. For now, a question you type is saved here so it is ready.
        </p>
      </header>

      <section aria-labelledby="pending" className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <h2 id="pending" className="text-xs font-semibold uppercase tracking-wider text-muted">
          Question waiting for your tutor
        </h2>
        {state.pendingQuestion ? (
          <>
            <p className="mt-3 text-[16px] leading-relaxed">{state.pendingQuestion}</p>
            <button
              type="button"
              onClick={() => {
                setPendingQuestion('')
                setDraft('')
              }}
              className="mt-3 text-sm font-medium text-brand-ink"
            >
              Clear question
            </button>
          </>
        ) : (
          <p className="mt-3 text-[15px] text-muted">No question yet. Ask one from the dashboard, or type it below.</p>
        )}
      </section>

      <form onSubmit={save} className="space-y-3" noValidate>
        <label htmlFor="tutor-draft" className="block text-sm font-medium">
          Your question
        </label>
        <textarea
          id="tutor-draft"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value)
            if (error) setError('')
          }}
          rows={4}
          placeholder="What is a gradient, in one sentence?"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'tutor-error' : undefined}
          className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-base outline-none focus:border-brand"
        />
        {error && (
          <p id="tutor-error" role="alert" className="text-sm text-red-700 dark:text-red-300">
            {error}
          </p>
        )}
        <button type="submit" className="h-12 rounded-xl bg-brand px-5 text-[15px] font-semibold text-white hover:bg-brand-dark">
          Save question
        </button>
      </form>
    </div>
  )
}
