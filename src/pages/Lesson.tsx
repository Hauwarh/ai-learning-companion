import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../store/storeContext'
import { lessonById, moduleTitle, neighbors, topicTitle } from '../data/curriculum'
import { youtubeId } from '../data/youtube'
import { exerciseByLessonId } from '../data/exercises'
import { LessonProse } from '../components/LessonProse'
import { LessonVideo } from '../components/LessonVideo'
import { ResourceCard } from '../components/ResourceCard'
import { CheckIcon, FlagIcon } from '../components/icons'

export function Lesson() {
  const { id } = useParams()
  const found = id ? lessonById(id) : undefined
  const { state, setLessonComplete, setReviseLesson, recordLessonVisit } = useStore()
  const lessonId = found?.lesson.id
  const [panel, setPanel] = useState<{ id: string; which: 'notes' | 'code' } | null>(null)
  const [panelLesson, setPanelLesson] = useState(lessonId)
  if (panelLesson !== lessonId) {
    setPanelLesson(lessonId)
    setPanel(null)
  }

  useEffect(() => {
    if (lessonId) recordLessonVisit(lessonId)
  }, [lessonId, recordLessonVisit])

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
  const revise = Boolean(state.reviseLessons[lesson.id])
  const exercise = exerciseByLessonId(lesson.id)
  const topicPrereqs = topic.prerequisiteIds.map((topicId) => topicTitle(topicId))
  const modulePrereqs = module.prerequisiteIds.map((moduleId) => moduleTitle(moduleId))

  function togglePanel(resourceId: string, which: 'notes' | 'code') {
    setPanel((current) => (current?.id === resourceId && current.which === which ? null : { id: resourceId, which }))
  }

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <header>
        <p className="text-sm text-muted">
          <Link to="/roadmap" className="font-medium text-brand-ink">
            {module.title}
          </Link>
          <span> · {topic.title}</span>
        </p>
        <div className="mt-2 flex items-start gap-2">
          <h1 className="min-w-0 flex-1 text-[26px] font-semibold leading-tight tracking-tight sm:text-3xl">
            {lesson.title}
          </h1>
          <button
            type="button"
            aria-pressed={revise}
            aria-label="Revise this"
            title="Revise this"
            onClick={() => setReviseLesson(lesson.id, !revise)}
            className={`mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full ${
              revise ? 'bg-accent-soft text-accent' : 'text-muted hover:bg-canvas'
            }`}
          >
            <FlagIcon width={18} height={18} filled={revise} />
          </button>
        </div>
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
        {lesson.resources.map((resource) =>
          youtubeId(resource.url) ? (
            <LessonVideo
              key={resource.id}
              resource={resource}
              panel={panel?.id === resource.id ? panel.which : null}
              onToggle={(which) => togglePanel(resource.id, which)}
            />
          ) : (
            <ResourceCard key={resource.id} resource={resource} />
          ),
        )}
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
