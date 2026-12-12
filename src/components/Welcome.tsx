import { useState, type FormEvent } from 'react'
import { useStore } from '../store/storeContext'
import { BookIcon } from './icons'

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
    <main className="flex min-h-dvh items-center justify-center px-5 py-10 pl-9">
      <div className="nb-margin" aria-hidden="true" />
      <div className="paper w-full max-w-sm border-t-[5px] border-t-[#FFE27A] p-6 sm:p-8">
        <span className="mb-5 grid h-12 w-12 place-items-center rounded-[10px] bg-brand text-white">
          <BookIcon width={24} height={24} strokeWidth={2} />
        </span>
        <h1 className="text-[26px] leading-tight font-[650] tracking-tight text-heading">Welcome to Learn Companion</h1>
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
            className="field h-12"
          />
          {error && (
            <p id="name-error" role="alert" className="mt-1.5 text-sm text-danger">
              {error}
            </p>
          )}
          <button
            type="submit"
            className="mt-5 h-12 w-full rounded-[10px] bg-brand text-base font-[650] text-white hover:bg-brand-dark"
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
