import { Link, useParams } from 'react-router-dom'
import { lessonById } from '../data/curriculum'
import { sessionReflection } from '../lib/assessment'
import { localDateISO } from '../store/storage'
import { useStore } from '../store/storeContext'

function List({ title, items, empty }: { title: string; items: { id: string; title: string }[]; empty: string }) {
  return (
    <section className="paper p-4">
      <h2 className="kicker">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-2 text-[15px] text-muted">{empty}</p>
      ) : (
        <ul className="mt-2 space-y-1.5">
          {items.map((item) => (
            <li key={item.id}>
              <Link to={'/lesson/' + item.id} className="flex min-h-11 items-center font-medium text-brand-ink">{item.title}</Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

/** End-of-session reflection (PRD 3.7). */
export function Reflection() {
  const { lessonId = '' } = useParams()
  const { state } = useStore()
  const r = sessionReflection(state, localDateISO())
  const lesson = lessonById(lessonId)

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <header>
        <p className="hand text-[24px] text-hand">nice work today!</p>
        <h1 className="page-title mt-1">Session reflection</h1>
        <p className="mt-1 text-[15px] text-muted">
          {lesson ? 'After ' + lesson.lesson.title + '. ' : ''}A quick look at what you covered and what to do next.
        </p>
      </header>
      <List title="Topics covered" items={r.covered} empty="No lessons completed or quizzed yet." />
      <List title="Concepts understood" items={r.understood} empty="Score 70% or more on a lesson quiz to see it here." />
      <List title="What needs work" items={r.needsWork} empty="Nothing stands out yet." />
      <section className="paper p-4">
        <h2 className="kicker">Exercises done</h2>
        <p className="mt-2 text-[15px]">{r.exercisesDone} Python {r.exercisesDone === 1 ? 'exercise' : 'exercises'} passed.</p>
      </section>
      <section className="paper p-4">
        <h2 className="kicker">Recommended revision</h2>
        {r.revision.length === 0 ? (
          <p className="mt-2 text-[15px] text-muted">Nothing to revise right now.</p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {r.revision.map((item) => (
              <li key={item.lessonId}>
                <Link to={'/lesson/' + item.lessonId} className="flex min-h-11 items-center justify-between gap-3">
                  <span className="font-medium text-brand-ink">{item.title}</span>
                  <span className="shrink-0 text-[13px] text-muted">{item.reason}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      {r.next && (
        <Link to={'/lesson/' + r.next.id} className="paper block p-4">
          <span className="kicker">Suggested next lesson</span>
          <span className="mt-1 block font-medium leading-snug">{r.next.title}</span>
        </Link>
      )}
      <Link to="/progress" className="inline-flex h-12 items-center font-semibold text-brand-ink">See My Progress</Link>
    </div>
  )
}
