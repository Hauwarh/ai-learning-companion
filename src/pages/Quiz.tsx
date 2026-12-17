import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { coreModules, lessonById, moduleById } from '../data/curriculum'
import { TYPE_LABEL, questionsForLesson, type Question } from '../data/quizzes'
import { markAnswer } from '../lib/assessment'
import { ApiError, gradeExplanation } from '../lib/api'
import { useStore } from '../store/storeContext'
import type { AnswerResult } from '../store/storage'
import { ArrowLeftIcon } from '../components/icons'

/** Module quiz: up to two questions from each lesson in the module. */
function moduleQuestions(moduleId: string): Question[] {
  const module = moduleById(moduleId)
  if (!module) return []
  const perLesson = module.topics.flatMap((t) => t.lessons.map((l) => questionsForLesson(l.id).slice(0, 2)))
  return perLesson.flat()
}

interface Feedback {
  correct: boolean
  given: string
  tutor?: string
}

export function Quiz() {
  const { kind, id = '' } = useParams()
  const { addAttempt } = useStore()
  const isModule = kind === 'module'
  const lessonRef = !isModule ? lessonById(id) : undefined
  const module = isModule ? coreModules.find((m) => m.id === id) : lessonRef?.module
  const questions = useMemo(() => (isModule ? moduleQuestions(id) : questionsForLesson(id)), [isModule, id])
  const quizId = (isModule ? 'module:' : 'lesson:') + id

  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [text, setText] = useState('')
  const [showHint, setShowHint] = useState(false)
  const [hintUsed, setHintUsed] = useState(false)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [results, setResults] = useState<AnswerResult[]>([])
  const [finished, setFinished] = useState(false)
  const [checking, setChecking] = useState(false)

  if (!module || questions.length === 0) {
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="page-title">Quiz not found</h1>
        <Link to="/roadmap" className="mt-4 inline-flex h-12 items-center font-semibold text-brand-ink">
          Back to My Roadmap
        </Link>
      </div>
    )
  }

  const title = isModule ? module.shortTitle + ' module quiz' : 'Quiz: ' + lessonRef!.lesson.title
  const backTo = isModule ? '/roadmap' : '/lesson/' + id
  const q = questions[index]
  const isChoice = q.type === 'mcq' || q.type === 'scenario'

  function submit() {
    const given = isChoice ? (choice === null ? '' : String(choice)) : text
    if (!given.trim() || feedback) return
    const mark = markAnswer(q, given)
    setFeedback({ correct: mark.correct, given })
  }

  async function askTutor() {
    if (q.type !== 'explain' || !feedback) return
    setChecking(true)
    try {
      const reply = await gradeExplanation({ question: q.prompt, answer: feedback.given, model_answer: q.answer, key_points: q.keyPoints.map((k) => k[0]) })
      setFeedback((f) => (f ? { ...f, tutor: reply } : f))
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'The tutor could not be reached.'
      setFeedback((f) => (f ? { ...f, tutor: message + ' Your answer was checked against the key ideas instead.' } : f))
    } finally {
      setChecking(false)
    }
  }

  function next() {
    if (!feedback) return
    const updated = [...results, { questionId: q.id, lessonId: q.lessonId, correct: feedback.correct }]
    setResults(updated)
    if (index + 1 >= questions.length) {
      addAttempt({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        quizId,
        score: updated.filter((r) => r.correct).length,
        total: updated.length,
        at: new Date().toISOString(),
        results: updated,
      })
      setFinished(true)
      window.scrollTo(0, 0)
      return
    }
    setIndex(index + 1)
    setChoice(null)
    setText('')
    setShowHint(false)
    setHintUsed(false)
    setFeedback(null)
  }

  function restart() {
    setIndex(0)
    setChoice(null)
    setText('')
    setShowHint(false)
    setFeedback(null)
    setResults([])
    setFinished(false)
  }

  if (finished) {
    const score = results.filter((r) => r.correct).length
    const pct = Math.round((score / results.length) * 100)
    const missed = [...new Set(results.filter((r) => !r.correct).map((r) => r.lessonId))]
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <h1 className="page-title">Quiz finished</h1>
        <section className="paper p-5 text-center" aria-live="polite">
          <p className="text-[15px] text-muted">{title}</p>
          <p className="mt-2 text-4xl font-[700] text-heading">
            {score} / {results.length}
          </p>
          <p className="mt-1 text-[15px]">{pct}%</p>
          <p className="hand mt-2 text-[24px] text-hand">{pct >= 80 ? 'great work!' : pct >= 50 ? 'good effort!' : 'worth another look'}</p>
        </section>
        {missed.length > 0 && (
          <section className="paper p-4">
            <h2 className="kicker">Worth revising</h2>
            <ul className="mt-2 space-y-2">
              {missed.map((lessonId) => (
                <li key={lessonId}>
                  <Link to={'/lesson/' + lessonId} className="flex min-h-11 items-center rounded-xl bg-canvas px-3 font-medium">
                    {lessonById(lessonId)?.lesson.title ?? lessonId}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <div className="flex flex-col gap-2 sm:flex-row">
          <button type="button" onClick={restart} className="h-12 rounded-[10px] border border-line bg-surface px-5 text-[15px] font-[650] text-brand-ink">
            Try again
          </button>
          <Link to="/progress" className="inline-flex h-12 items-center justify-center rounded-[10px] border border-line bg-surface px-5 text-[15px] font-[650] text-brand-ink">
            See my progress
          </Link>
          <Link to={backTo} className="inline-flex h-12 items-center justify-center rounded-[10px] bg-brand px-5 text-[15px] font-[650] text-white">
            {isModule ? 'Back to roadmap' : 'Back to lesson'}
          </Link>
        </div>
        {!isModule && (
          <Link to={'/reflect/' + id} className="inline-flex h-12 items-center font-semibold text-brand-ink underline-offset-2 hover:underline">
            See my session reflection
          </Link>
        )}
      </div>
    )
  }

  const correctText =
    q.type === 'mcq' || q.type === 'scenario' ? q.options[q.answer] : q.type === 'explain' ? q.answer : q.answer

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <header>
        <div className="flex items-center gap-2">
          <Link to={backTo} aria-label="Back" className="-ml-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink">
            <ArrowLeftIcon width={22} height={22} strokeWidth={2} />
          </Link>
          <span className="kicker">
            Question {index + 1} of {questions.length}
          </span>
        </div>
        <div className="mt-2 flex gap-1" aria-hidden="true">
          {questions.map((item, i) => (
            <i key={item.id} className={'h-[5px] flex-1 rounded-full ' + (i <= index ? 'bg-[#F5CE3E]' : 'bg-[#E3E6EF] dark:bg-track')} />
          ))}
        </div>
        <h1 className="mt-3 text-[22px] font-[650] leading-tight text-heading">{title}</h1>
      </header>

      <section className="paper p-4 sm:p-5" aria-labelledby="question">
        <p className="kicker">{TYPE_LABEL[q.type]}</p>
        <h2 id="question" className="mt-2 text-[17px] font-[600] leading-snug">
          {q.prompt}
        </h2>

        {isChoice ? (
          <div role="radiogroup" aria-labelledby="question" className="mt-4 space-y-2">
            {(q as Extract<Question, { options: string[] }>).options.map((option, i) => {
              const picked = choice === i
              const reveal = feedback !== null
              const isAnswer = (q as { answer: number }).answer === i
              const tone = reveal && isAnswer
                ? 'border-[#2f8a4c] bg-[#E3F5E8] dark:bg-[#1f3a2a]'
                : reveal && picked
                  ? 'border-accent bg-accent-soft'
                  : picked
                    ? 'border-brand bg-brand-soft'
                    : 'border-line bg-surface'
              return (
                <button
                  key={i}
                  type="button"
                  role="radio"
                  aria-checked={picked}
                  disabled={reveal}
                  onClick={() => setChoice(i)}
                  className={'flex min-h-12 w-full items-center gap-3 rounded-[10px] border px-3 py-2 text-left text-[15px] ' + tone}
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line text-[13px] font-[650]">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="min-w-0 flex-1">{option}</span>
                  {reveal && isAnswer && <span className="text-[13px] font-[650] text-[#1f6b38] dark:text-[#8fd9a3]">Correct</span>}
                  {reveal && picked && !isAnswer && <span className="text-[13px] font-[650] text-accent">Your pick</span>}
                </button>
              )
            })}
          </div>
        ) : (
          <div className="mt-4">
            <label htmlFor="answer" className="sr-only">
              Your answer
            </label>
            {q.type === 'explain' ? (
              <textarea
                id="answer"
                value={text}
                onChange={(e) => setText(e.target.value)}
                disabled={feedback !== null}
                rows={4}
                maxLength={1500}
                placeholder="Explain it in your own words…"
                className="field w-full"
              />
            ) : (
              <input
                id="answer"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submit()
                }}
                disabled={feedback !== null}
                inputMode={q.type === 'math' ? 'decimal' : 'text'}
                autoComplete="off"
                placeholder={q.type === 'math' ? 'Type a number' : 'Type a short answer'}
                className="field h-12 w-full"
              />
            )}
          </div>
        )}

        {!feedback && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={submit}
              disabled={isChoice ? choice === null : !text.trim()}
              className="h-12 rounded-[10px] bg-brand px-5 text-[15px] font-[650] text-white hover:bg-brand-dark disabled:opacity-40"
            >
              Check answer
            </button>
            {!showHint && (
              <button
                type="button"
                onClick={() => {
                  setShowHint(true)
                  setHintUsed(true)
                }}
                className="h-12 px-3 text-[15px] font-semibold text-brand-ink"
              >
                Give me a hint
              </button>
            )}
          </div>
        )}
        {showHint && !feedback && (
          <p role="note" className="mt-3 rounded-xl bg-[#FFF3C4] px-3 py-2.5 text-[14.5px] text-[#5A4A0E] dark:bg-[#3a3320] dark:text-[#f3d98a]">
            Hint: {q.hint}
          </p>
        )}
      </section>

      {feedback && (
        <section
          aria-live="polite"
          className={'paper border-l-4 p-4 ' + (feedback.correct ? 'border-l-[#2f8a4c]' : 'border-l-[#F5CE3E]')}
        >
          <p className="text-[16px] font-[650] text-heading">
            {feedback.correct ? 'Correct!' : q.type === 'explain' ? 'Partly there' : 'Not quite'}
            {feedback.correct && hintUsed && <span className="ml-2 text-[13px] font-medium text-muted">(with a hint)</span>}
          </p>
          {!feedback.correct && !isChoice && (
            <p className="mt-1 text-[14.5px] text-muted">
              {q.type === 'explain' ? 'Your answer missed some key ideas.' : 'The answer is: '}
              {q.type !== 'explain' && <span className="font-semibold text-ink">{correctText}</span>}
            </p>
          )}
          <p className="mt-2 text-[15px] leading-relaxed">{q.explanation}</p>
          {q.type === 'explain' && (
            <div className="mt-3 rounded-xl bg-canvas p-3">
              <p className="kicker">Example answer</p>
              <p className="mt-1 text-[14.5px] leading-relaxed">{q.answer}</p>
              {!feedback.tutor && (
                <button
                  type="button"
                  onClick={() => void askTutor()}
                  disabled={checking}
                  className="mt-2 min-h-11 rounded-[10px] border border-line bg-surface px-3 text-[14px] font-semibold text-brand-ink disabled:opacity-50"
                >
                  {checking ? 'Asking the tutor…' : 'Ask the tutor to check my answer'}
                </button>
              )}
              {feedback.tutor && <p className="mt-2 whitespace-pre-wrap text-[14.5px] leading-relaxed">{feedback.tutor}</p>}
            </div>
          )}
          <button type="button" onClick={next} className="mt-4 h-12 w-full rounded-[10px] bg-brand px-5 text-[15px] font-[650] text-white sm:w-auto">
            {index + 1 >= questions.length ? 'See my score' : 'Next question'}
          </button>
        </section>
      )}
    </div>
  )
}
