import { questionsForLesson } from '../data/quizzes'
import { lessonScores } from '../lib/assessment'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../store/storeContext'
import { lessonById, moduleTitle, neighbors, topicTitle } from '../data/curriculum'
import { youtubeId } from '../data/youtube'
import { exerciseByLessonId } from '../data/exercises'
import { LessonProse } from '../components/LessonProse'
import { LessonVideo } from '../components/LessonVideo'
import { ResourceCard } from '../components/ResourceCard'
import { VisualCard } from '../components/visuals/VisualCard'
import { lessonVisuals } from '../data/lessonVisuals'
import { ArrowLeftIcon, CheckIcon, FlagIcon, SparkIcon } from '../components/icons'

export function Lesson() {
  const { id } = useParams()
  const found = id ? lessonById(id) : undefined
  const { state, setLessonComplete, setReviseLesson, recordLessonVisit, removeSavedVisual } = useStore()
  const lessonId = found?.lesson.id
  const [panel, setPanel] = useState<{ id: string; which: 'notes' | 'code' | 'summary' } | null>(null)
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
        <h1 className="page-title">Lesson not found</h1>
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
  const bestScore = lessonScores(state).get(lesson.id)?.best ?? null
  const topicPrereqs = topic.prerequisiteIds.map((topicId) => topicTitle(topicId))
  const modulePrereqs = module.prerequisiteIds.map((moduleId) => moduleTitle(moduleId))

  function togglePanel(resourceId: string, which: 'notes' | 'code' | 'summary') {
    setPanel((current) => (current?.id === resourceId && current.which === which ? null : { id: resourceId, which }))
  }

  const step = topic.lessons.findIndex((item) => item.id === lesson.id) + 1

  return (
    <article className="mx-auto max-w-3xl space-y-4">
      <header>
        <div className="flex items-center gap-2">
          <Link
            to="/roadmap"
            aria-label={`Back to ${module.title}`}
            className="-ml-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink"
          >
            <ArrowLeftIcon width={22} height={22} strokeWidth={2} />
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F1E1A0] bg-[#FFF3C4] px-2.5 py-1 text-[13px] font-[650] text-[#5A4A0E]">
            {module.shortTitle}
          </span>
          <button
            type="button"
            aria-pressed={revise}
            aria-label="Revise this"
            title="Revise this"
            onClick={() => setReviseLesson(lesson.id, !revise)}
            className={`ml-auto grid h-11 w-11 shrink-0 place-items-center rounded-full ${
              revise ? 'bg-accent-soft text-accent' : 'text-[#3A4060] hover:bg-surface dark:text-ink'
            }`}
          >
            <FlagIcon width={18} height={18} filled={revise} />
          </button>
        </div>
        <div className="mt-3 flex items-center gap-2.5">
          <span className="kicker shrink-0">
            Lesson {step} of {topic.lessons.length}
          </span>
          <div className="flex min-w-0 flex-1 gap-1" aria-hidden="true">
            {topic.lessons.map((item, index) => (
              <i
                key={item.id}
                className={`h-[5px] flex-1 rounded-full ${index < step ? 'bg-[#F5CE3E]' : 'bg-[#E3E6EF] dark:bg-track'}`}
              />
            ))}
          </div>
        </div>
        <h1 className="page-title mt-2.5">{lesson.title}</h1>
        <p className="mt-1 text-sm text-muted">{topic.title}</p>
        <p className="mt-2 text-[15px] text-muted">
          About {lesson.minutes} min for this page. Linked courses can be longer.
        </p>
        <p className={`mt-2 text-sm font-medium ${done ? 'text-brand-ink' : 'text-muted'}`}>
          {done ? 'Completed' : 'Not completed'}
        </p>
      </header>

      {(modulePrereqs.length > 0 || topicPrereqs.length > 0) && (
        <p className="paper px-4 py-3 text-sm text-muted">
          Prerequisites:{' '}
          <span className="font-medium text-ink">{[...modulePrereqs, ...topicPrereqs].join(', ')}</span>
        </p>
      )}

      <section aria-labelledby="objectives" className="paper p-4 sm:p-5">
        <h2 id="objectives" className="kicker">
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
        <h2 id="explanation" className="kicker mb-3">
          Explanation
        </h2>
        <LessonProse source={lesson.explanation} />
        {exercise && (
          <Link
            to={`/code/${lesson.id}`}
            className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-[10px] bg-brand px-5 text-[15px] font-[650] text-white hover:bg-brand-dark sm:w-auto"
          >
            Try it in the code session
          </Link>
        )}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Link
            to="/tutor"
            state={{ ask: `Please explain this lesson simply: ${lesson.title}.`, mode: 'simple', lessonId: lesson.id }}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-[10px] border border-line bg-surface px-4 text-[15px] font-[650] text-brand-ink hover:bg-brand-soft"
          >
            <SparkIcon width={17} height={17} />
            Explain simply
          </Link>
          <Link
            to="/tutor"
            state={{ draft: `About this lesson, ${lesson.title}: `, lessonId: lesson.id }}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-[10px] border border-line bg-surface px-4 text-[15px] font-[650] text-brand-ink hover:bg-brand-soft"
          >
            <SparkIcon width={17} height={17} />
            Ask the tutor
          </Link>
        </div>
      </section>

      {(lessonVisuals[lesson.id]?.length ?? 0) > 0 && (
        <section aria-labelledby="see-it" className="space-y-3">
          <h2 id="see-it" className="kicker">
            See it visually
          </h2>
          {lessonVisuals[lesson.id].map((item, index) => (
            <div key={index} className="paper p-3.5">
              <VisualCard visual={item} framed={false} />
            </div>
          ))}
        </section>
      )}

      {state.savedVisuals.some((item) => item.lessonId === lesson.id) && (
        <section aria-labelledby="saved-visuals" className="space-y-3">
          <h2 id="saved-visuals" className="kicker">
            Saved from the tutor
          </h2>
          {state.savedVisuals
            .filter((item) => item.lessonId === lesson.id)
            .map((item) => (
              <div key={item.id} className="paper p-3.5">
                <VisualCard
                  visual={item.visual}
                  framed={false}
                  actions={
                    <button
                      type="button"
                      onClick={() => removeSavedVisual(item.id)}
                      className="min-h-11 px-2 text-[14px] font-semibold text-brand-ink"
                    >
                      Remove
                    </button>
                  }
                />
              </div>
            ))}
        </section>
      )}

      <section aria-labelledby="resources" className="space-y-3">
        <h2 id="resources" className="kicker">
          Resources
        </h2>
        {lesson.resources.map((resource) =>
          youtubeId(resource.url) ? (
            <LessonVideo
              key={resource.id}
              resource={resource}
              lessonTitle={lesson.title}
              lessonText={lesson.explanation}
              panel={panel?.id === resource.id ? panel.which : null}
              onToggle={(which) => togglePanel(resource.id, which)}
            />
          ) : (
            <ResourceCard key={resource.id} resource={resource} />
          ),
        )}
      </section>

      {questionsForLesson(lesson.id).length > 0 && (
        <section aria-labelledby="quiz" className="paper p-4">
          <h2 id="quiz" className="kicker">Check your understanding</h2>
          <p className="mt-2 text-[15px] text-muted">
            A short quiz with {questionsForLesson(lesson.id).length} questions. Every answer comes with an explanation.
            {bestScore !== null && <span className="font-semibold text-ink"> Best score: {bestScore}%.</span>}
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <Link to={'/quiz/lesson/' + lesson.id} className="inline-flex h-12 items-center justify-center rounded-[10px] bg-brand px-5 text-[15px] font-[650] text-white">
              {bestScore !== null ? 'Try the quiz again' : 'Take the quiz'}
            </Link>
            <Link to={'/reflect/' + lesson.id} className="inline-flex h-12 items-center justify-center rounded-[10px] border border-line bg-surface px-4 text-[15px] font-[650] text-brand-ink">
              Session reflection
            </Link>
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => setLessonComplete(lesson.id, !done)}
        className={`inline-flex h-12 w-full items-center justify-center gap-2 rounded-[10px] px-5 text-[15px] font-[650] sm:w-auto ${
          done ? 'border border-brand/40 bg-brand-soft text-brand-ink' : 'bg-brand text-white hover:bg-brand-dark'
        }`}
      >
        {done && <CheckIcon width={18} height={18} />}
        {done ? 'Mark as not complete' : 'Mark lesson complete'}
      </button>

      <nav aria-label="Lesson" className="grid gap-3 sm:grid-cols-2">
        {prev && (
          <Link to={`/lesson/${prev.lesson.id}`} className="paper p-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted">Previous</span>
            <span className="mt-1 block font-medium leading-snug">{prev.lesson.title}</span>
          </Link>
        )}
        {next && (
          <Link
            to={`/lesson/${next.lesson.id}`}
            className={`paper p-4 ${prev ? 'sm:text-right' : ''}`}
          >
            <span className="text-xs font-semibold uppercase tracking-wider text-muted">Next</span>
            <span className="mt-1 block font-medium leading-snug">{next.lesson.title}</span>
          </Link>
        )}
      </nav>
    </article>
  )
}
