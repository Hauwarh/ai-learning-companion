import { useState, type FormEvent } from 'react'
import { useStore } from '../store/storeContext'

/** First-open screen: asks for the learner's name. No sign-in needed. */
export function Welcome() {
  const { setName } = useStore()
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!draft.trim()) {
      setError('Please enter your name.')
      return
    }
    setName(draft)
  }

  return (
    <main className="flex min-h-dvh items-center justify-center px-5 py-10">
      <div className="w-full max-w-sm rounded-3xl border border-line bg-surface p-6 shadow-sm sm:p-8">
        <img src={import.meta.env.BASE_URL + "pwa-192x192.png"} alt="" className="mb-5 h-16 w-16 rounded-2xl" />
        <h1 className="text-2xl font-semibold tracking-tight">Welcome to AI Learning Companion</h1>
        <p className="mt-2 text-[15px] text-muted">
          Your personal space to learn AI and machine learning, one day at a time. What should we call you?
        </p>
        <form onSubmit={onSubmit} className="mt-6" noValidate>
          <label htmlFor="learner-name" className="mb-1.5 block text-sm font-medium">
            Your name
          </label>
          <input
            id="learner-name"
            name="name"
            type="text"
            autoComplete="given-name"
            autoFocus
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value)
              if (error) setError('')
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'name-error' : undefined}
            placeholder="e.g. Hauwa"
            className="h-12 w-full rounded-xl border border-line bg-canvas px-4 text-base outline-none focus:border-brand"
          />
          {error && (
            <p id="name-error" role="alert" className="mt-1.5 text-sm text-red-700 dark:text-red-300">
              {error}
            </p>
          )}
          <button
            type="submit"
            className="mt-5 h-12 w-full rounded-xl bg-brand text-base font-semibold text-white hover:bg-brand-dark"
          >
            Start learning
          </button>
        </form>
        <p className="mt-4 text-xs leading-relaxed text-muted">
          No account needed. Your name and progress are saved on this device only.
        </p>
      </div>
    </main>
  )
}
