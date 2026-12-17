import { describe, expect, it } from 'vitest'
import { markAnswer, overallQuizScore, revisionRecommendations, weakTopics } from '../src/lib/assessment'
import { questionById } from '../src/data/quizzes'
import { defaultState, type AppState, type Attempt } from '../src/store/storage'

describe('marking', () => {
  it('marks multiple choice', () => {
    const q = questionById('optimisation-1')!
    expect(markAnswer(q, '1').correct).toBe(true)
    expect(markAnswer(q, '0').correct).toBe(false)
  })
  it('marks maths answers, including fractions and small rounding', () => {
    expect(markAnswer(questionById('vectors-1')!, '11').correct).toBe(true)
    expect(markAnswer(questionById('vectors-1')!, '12').correct).toBe(false)
    expect(markAnswer(questionById('probability-1')!, '1/6').correct).toBe(true)
    expect(markAnswer(questionById('linear-regression-2')!, '51.5').correct).toBe(true)
  })
  it('accepts alternative spellings for short answers', () => {
    expect(markAnswer(questionById('numpy-2')!, 'Vectorized').correct).toBe(true)
    expect(markAnswer(questionById('oop-2')!, '__init__').correct).toBe(true)
    expect(markAnswer(questionById('oop-2')!, 'banana').correct).toBe(false)
  })
  it('checks key ideas in explanations', () => {
    const q = questionById('optimisation-2')!
    expect(markAnswer(q, 'It finds the gradient and steps the opposite way, downhill, and repeats.').correct).toBe(true)
    expect(markAnswer(q, 'I do not know').correct).toBe(false)
  })
})

function attempt(id: string, quizId: string, results: [string, string, boolean][]): Attempt {
  return {
    id,
    quizId,
    score: results.filter((r) => r[2]).length,
    total: results.length,
    at: '2026-12-10T10:00:00Z',
    results: results.map(([questionId, lessonId, correct]) => ({ questionId, lessonId, correct })),
  }
}

describe('analytics', () => {
  const state: AppState = {
    ...defaultState,
    attempts: [
      attempt('a1', 'lesson:vectors', [['vectors-1', 'vectors', false], ['vectors-2', 'vectors', false], ['vectors-3', 'vectors', true]]),
      attempt('a2', 'lesson:numpy', [['numpy-1', 'numpy', true], ['numpy-2', 'numpy', true]]),
    ],
  }
  it('finds weak topics', () => {
    expect(weakTopics(state).map((t) => t.lessonId)).toEqual(['vectors'])
  })
  it('computes the overall score', () => {
    expect(overallQuizScore(state)).toEqual({ score: 3, total: 5, pct: 60 })
  })
  it('recommends revising weak topics first', () => {
    const recs = revisionRecommendations({ ...state, reviseLessons: { git: true } }, '2026-12-12')
    expect(recs[0].lessonId).toBe('vectors')
    expect(recs.some((r) => r.lessonId === 'git')).toBe(true)
  })
})
