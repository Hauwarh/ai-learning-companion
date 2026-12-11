import { Link, useParams } from 'react-router-dom'
import { useStore } from '../store/storeContext'
import { lessonById, moduleTitle, neighbors, topicTitle } from '../data/curriculum'
import { exerciseByLessonId } from '../data/exercises'
import { LessonProse } from '../components/LessonProse'
import { ResourceCard } from '../components/ResourceCard'
import { CheckIcon } from '../components/icons'

export function Lesson() {
  const { id } = useParams()
  const found = id ? lessonById(id) : undefined
  const { state, setLessonComplete } = useStore()

  if (!found) {
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="text-[26px] font-semibold tracking-tight">Lesson not found</h1>
        <p className="mt-2 text-[15px] text-muted">That lesson is not on the roadmap.</p>
        <Link to="/roadmap" className="mt-4 inline-flex h-12 items-center font-semibold text-brand-ink">
          Back to My Roadmap
        </Link>
      </div>
    )
  }

  const { module, topic, lesson } = found
  const { prev, next } = neighbors(lesson.id)
  const done = Boolean(state.completedLessons[lesson.id])
  const exercise = exerciseByLessonId(lesson.id)
  const topicPrereqs = topic.prerequisiteIds.map((topicId) => topicTitle(topicId))
  const modulePrereqs = module.prerequisiteIds.map((moduleId) => moduleTitle(moduleId))

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <header>
        <p className="text-sm text-muted">
          <Link to="/roadmap" className="font-medium text-brand-ink">
            {module.title}
          </Link>
          <span> · {topic.title}</span>
        </p>
        <h1 className="mt-2 text-[26px] font-semibold leading-tight tracking-tight sm:text-3xl">{lesson.title}</h1>
        <p className="mt-2 text-[15px] text-muted">
          About {lesson.minutes} min for this page. Linked courses can be longer.
        </p>
        <p className={`mt-2 text-sm font-medium ${done ? 'text-brand-ink' : 'text-muted'}`}>
          {done ? 'Completed' : 'Not completed'}
        </p>
      </header>

      {(modulePrereqs.length > 0 || topicPrereqs.length > 0) && (
        <p className="rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-muted">
          Prerequisites:{' '}
          <span className="font-medium text-ink">{[...modulePrereqs, ...topicPrereqs].join(', ')}</span>
        </p>
      )}

      <section aria-labelledby="objectives" className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <h2 id="objectives" className="text-xs font-semibold uppercase tracking-wider text-muted">
          Learning objectives
        </h2>
        <ul className="mt-3 space-y-2">
          {lesson.objectives.map((objective) => (
            <li key={objective} className="flex gap-2 text-[15px] leading-relaxed">
              <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
              <span>{objective}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="explanation">
        <h2 id="explanation" className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
          Explanation
        </h2>
        <LessonProse source={lesson.explanation} />
        {exercise && (
          <Link
            to={`/code/${lesson.id}`}
            className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-xl bg-brand px-5 text-[15px] font-semibold text-white hover:bg-brand-dark sm:w-auto"
          >
            Try it in the code session
          </Link>
        )}
      </section>

      <section aria-labelledby="resources" className="space-y-3">
        <h2 id="resources" className="text-xs font-semibold uppercase tracking-wider text-muted">
          Resources
        </h2>
        {lesson.resources.map((resource) => (
          <ResourceCard key={resource.id} resource={resource} />
        ))}
      </section>

      <button
        type="button"
        onClick={() => setLessonComplete(lesson.id, !done)}
        className={`inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl px-5 text-[15px] font-semibold sm:w-auto ${
          done ? 'border border-brand/40 bg-brand-soft text-brand-ink' : 'bg-brand text-white hover:bg-brand-dark'
        }`}
      >
        {done && <CheckIcon width={18} height={18} />}
        {done ? 'Mark as not complete' : 'Mark lesson complete'}
      </button>

      <nav aria-label="Lesson" className="grid gap-3 sm:grid-cols-2">
        {prev && (
          <Link to={`/lesson/${prev.lesson.id}`} className="rounded-2xl border border-line bg-surface p-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted">Previous</span>
            <span className="mt-1 block font-medium leading-snug">{prev.lesson.title}</span>
          </Link>
        )}
        {next && (
          <Link
            to={`/lesson/${next.lesson.id}`}
            className={`rounded-2xl border border-line bg-surface p-4 ${prev ? 'sm:text-right' : ''}`}
          >
            <span className="text-xs font-semibold uppercase tracking-wider text-muted">Next</span>
            <span className="mt-1 block font-medium leading-snug">{next.lesson.title}</span>
          </Link>
        )}
      </nav>
    </article>
  )
}
