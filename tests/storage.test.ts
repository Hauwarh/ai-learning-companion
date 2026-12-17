import { describe, expect, it } from 'vitest'
import { defaultState, migrateState, visibleStreak, withStudyDay } from '../src/store/storage'

const v1 = { version: 1, name: 'Hauwa', planDone: { 'a:read': true }, moduleProgress: { programming: 10 }, lastActiveDate: '2026-12-01', streak: 2 }
const v2 = { ...v1, version: 2, completedLessons: { 'py-refresh': true } }
const v3 = { ...v2, version: 3, codeSessions: { 'py-refresh': 'print(1)', scratch: 'x = 2' } }
const v4 = { ...v3, version: 4, videoNotes: { r1: { text: 'my note', editedAt: '2026-12-02T10:00:00Z' } }, reviseLessons: { numpy: true }, studyDates: ['2026-12-01'] }
const v5 = {
  ...v4,
  version: 5,
  tutorChats: [{ id: 'm1', role: 'user', text: 'hi', at: '2026-12-03T10:00:00Z' }],
  tutorLevel: 3,
  tutorLessonId: 'numpy',
}
const v6 = {
  ...v5,
  version: 6,
  savedVisuals: [{ id: 'v1', lessonId: 'numpy', at: '2026-12-04T10:00:00Z', visual: { kind: 'mermaid', title: 'Flow', source: 'flowchart TD\n  A --> B' } }],
}
const v7 = {
  ...v6,
  version: 7,
  attempts: [
    {
      id: 'a1',
      quizId: 'lesson:numpy',
      score: 2,
      total: 3,
      at: '2026-12-05T10:00:00Z',
      results: [
        { questionId: 'numpy-1', lessonId: 'numpy', correct: true },
        { questionId: 'numpy-2', lessonId: 'numpy', correct: true },
        { questionId: 'numpy-3', lessonId: 'numpy', correct: false },
      ],
    },
  ],
  exercisesDone: { numpy: true },
  projects: { 'project-programming': { checks: { '0': true }, link: 'https://github.com/Hauwarh/x', done: true } },
}

describe('save format migration', () => {
  it.each([
    [1, v1],
    [2, v2],
    [3, v3],
    [4, v4],
    [5, v5],
    [6, v6],
    [7, v7],
  ])('restores a version %i save into the current shape', (_v, save) => {
    const state = migrateState(JSON.parse(JSON.stringify(save)))
    expect(state).not.toBeNull()
    expect(state!.version).toBe(defaultState.version)
    expect(state!.name).toBe('Hauwa')
  })

  it('keeps data from older versions',
    () => {
      expect(migrateState(v2)!.completedLessons['py-refresh']).toBe(true)
      expect(migrateState(v3)!.codeSessions.scratch).toBe('x = 2')
      expect(migrateState(v4)!.videoNotes.r1.text).toBe('my note')
      expect(migrateState(v4)!.reviseLessons.numpy).toBe(true)
      expect(migrateState(v5)!.tutorChats).toHaveLength(1)
      expect(migrateState(v5)!.tutorLevel).toBe(3)
      expect(migrateState(v6)!.savedVisuals).toHaveLength(1)
    },
  )

  it('starts new fields empty for old saves', () => {
    const s = migrateState(v4)!
    expect(s.tutorChats).toEqual([])
    expect(s.savedVisuals).toEqual([])
    expect(s.attempts).toEqual([])
    expect(s.exercisesDone).toEqual({})
    expect(s.projects).toEqual({})
  })

  it('keeps version 7 records', () => {
    const s = migrateState(v7)!
    expect(s.attempts[0].score).toBe(2)
    expect(s.attempts[0].results).toHaveLength(3)
    expect(s.exercisesDone.numpy).toBe(true)
    expect(s.projects['project-programming'].link).toBe('https://github.com/Hauwarh/x')
  })

  it('round-trips the current state through JSON', () => {
    const s = migrateState(v7)!
    expect(migrateState(JSON.parse(JSON.stringify(s)))).toEqual(s)
  })

  it('rejects things that are not saves', () => {
    expect(migrateState(null)).toBeNull()
    expect(migrateState({ hello: 'world' })).toBeNull()
    expect(migrateState({ version: 1, name: 'x', planDone: {} })).toBeNull()
    expect(migrateState({ version: 99, name: 'x', planDone: {} })).toBeNull()
  })

  it('drops broken records instead of crashing', () => {
    const s = migrateState({
      ...v7,
      attempts: [{ quizId: 'bad id', total: 3 }, 'nope', ...v7.attempts],
      savedVisuals: [{ id: 'x', lessonId: 'numpy', visual: { kind: 'mermaid', source: 'not a flowchart' } }],
      projects: { p: { link: 'javascript:alert(1)', checks: {} } },
    })!
    expect(s.attempts).toHaveLength(1)
    expect(s.savedVisuals).toHaveLength(0)
    expect(s.projects.p.link).toBe('')
  })
})

describe('streak', () => {
  it('counts consecutive days and resets after a gap', () => {
    let s = { ...defaultState, name: 'H' }
    s = withStudyDay(s, '2026-12-01')
    s = withStudyDay(s, '2026-12-02')
    expect(s.streak).toBe(2)
    expect(visibleStreak(s, '2026-12-03')).toBe(2)
    expect(visibleStreak(s, '2026-12-05')).toBe(0)
    s = withStudyDay(s, '2026-12-05')
    expect(s.streak).toBe(1)
  })
})
