import { lessonById, lessonPath, nextIncomplete } from '../data/curriculum'
import type { TutorContext } from './api'
import type { AppState } from '../store/storage'

/** Lesson text with code samples removed, cut short, so each request stays small. */
function lessonExcerpt(explanation: string): string {
  const withoutCode = explanation
    .split('```')
    .filter((_, index) => index % 2 === 0)
    .join(' ')
  return withoutCode.replace(/\s+/g, ' ').trim().slice(0, 1200)
}

/** The lesson the tutor should talk about: the last one opened, else the next one to study. */
export function contextLesson(state: AppState) {
  return (state.tutorLessonId ? lessonById(state.tutorLessonId) : undefined) ?? nextIncomplete(state.completedLessons)
}

/** A short summary of where the learner is. The server does not keep it. */
export function buildContext(state: AppState): TutorContext {
  const current = contextLesson(state)
  const done = lessonPath.filter((ref) => state.completedLessons[ref.lesson.id])
  const revise = lessonPath.filter((ref) => state.reviseLessons[ref.lesson.id])
  return {
    name: state.name,
    lesson: current && {
      title: current.lesson.title,
      module: current.module.title,
      objectives: current.lesson.objectives.slice(0, 6),
      summary: lessonExcerpt(current.lesson.explanation),
    },
    completed_count: done.length,
    total_lessons: lessonPath.length,
    recent_completed: done.slice(-8).map((ref) => ref.lesson.title),
    revise: revise.slice(0, 8).map((ref) => ref.lesson.title),
  }
}
