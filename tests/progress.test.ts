import { describe, expect, it } from 'vitest'
import { coreModules, lessonPath, modulePercent, nextIncomplete, overallProgress } from '../src/data/curriculum'
import { questions, questionsForLesson } from '../src/data/quizzes'
import { projects } from '../src/data/projects'
import { lessonVisuals } from '../src/data/lessonVisuals'
import { validateVisual } from '../src/visual/spec'

describe('progress counting', () => {
  it('counts completed lessons', () => {
    expect(overallProgress({})).toEqual({ done: 0, total: lessonPath.length })
    const done = { [lessonPath[0].lesson.id]: true, [lessonPath[1].lesson.id]: true }
    expect(overallProgress(done).done).toBe(2)
  })

  it('finds the next unfinished lesson in path order', () => {
    expect(nextIncomplete({})!.lesson.id).toBe(lessonPath[0].lesson.id)
    expect(nextIncomplete({ [lessonPath[0].lesson.id]: true })!.lesson.id).toBe(lessonPath[1].lesson.id)
  })

  it('gives module percentages', () => {
    const m = coreModules[0]
    const all = Object.fromEntries(m.topics.flatMap((t) => t.lessons.map((l) => [l.id, true])))
    expect(modulePercent(m, all)).toBe(100)
    expect(modulePercent(m, {})).toBe(0)
  })
})

describe('content checks', () => {
  it('every lesson in modules 1 to 4 has at least one quiz question', () => {
    for (const ref of lessonPath) expect(questionsForLesson(ref.lesson.id).length, ref.lesson.id).toBeGreaterThan(0)
  })

  it('every question has an explanation and a valid answer', () => {
    const ids = new Set<string>()
    for (const q of questions) {
      expect(ids.has(q.id)).toBe(false)
      ids.add(q.id)
      expect(q.explanation.trim().length).toBeGreaterThan(0)
      if (q.type === 'mcq' || q.type === 'scenario') {
        expect(q.answer).toBeGreaterThanOrEqual(0)
        expect(q.answer).toBeLessThan(q.options.length)
      }
    }
  })

  it('has one project per open module', () => {
    for (const m of coreModules) expect(projects.some((p) => p.moduleId === m.id)).toBe(true)
  })

  it('every built-in lesson visual is valid', () => {
    for (const [lesson, visuals] of Object.entries(lessonVisuals)) {
      for (const v of visuals) expect(validateVisual(v), lesson + ' ' + v.title).not.toBeNull()
    }
  })
})
