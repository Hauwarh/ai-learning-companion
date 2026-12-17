/**
 * Marking and learning analytics (V0.6). Pure functions, so they are easy to test.
 */
import { lessonById, lessonPath, nextIncomplete } from '../data/curriculum'
import { questionsForLesson, type Question } from '../data/quizzes'
import type { AppState } from '../store/storage'

export interface Mark {
  correct: boolean
  /** 0 to 1. "Explain" answers can be partly right. */
  score: number
}

function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9./-]+/g, ' ')
    .trim()
}

/** Pulls the first number out of an answer like "about 51.5 marks" or "1/6". */
export function parseNumber(text: string): number | null {
  const fraction = /(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)/.exec(text)
  if (fraction) {
    const d = Number(fraction[2])
    return d === 0 ? null : Number(fraction[1]) / d
  }
  const m = /-?\d+(?:\.\d+)?/.exec(text.replace(/,/g, ''))
  return m ? Number(m[0]) : null
}

export function markAnswer(question: Question, given: string): Mark {
  const text = given.trim()
  if (!text) return { correct: false, score: 0 }
  if (question.type === 'mcq' || question.type === 'scenario') {
    const correct = Number(text) === question.answer
    return { correct, score: correct ? 1 : 0 }
  }
  if (question.type === 'math') {
    const got = parseNumber(text)
    const want = parseNumber(question.answer)
    if (got !== null && want !== null && Math.abs(got - want) <= Math.max(0.011, Math.abs(want) * 0.01)) {
      return { correct: true, score: 1 }
    }
    const accepted = (question.accept ?? []).some((a) => normalise(a) === normalise(text))
    return { correct: accepted, score: accepted ? 1 : 0 }
  }
  if (question.type === 'short') {
    const wanted = [question.answer, ...(question.accept ?? [])].map(normalise)
    const got = normalise(text)
    const correct = wanted.some((w) => got === w || (w.length >= 4 && got.split(' ').includes(w)))
    return { correct, score: correct ? 1 : 0 }
  }
  if (question.type !== 'explain') return { correct: false, score: 0 }
  const got = normalise(text)
  const hits = question.keyPoints.filter((alts) => alts.some((alt) => got.includes(normalise(alt)))).length
  const score = question.keyPoints.length ? hits / question.keyPoints.length : 0
  return { correct: score >= 0.5 && got.split(' ').length >= 4, score }
}

// ------------------------------------------------------------------ analytics

export interface LessonScore {
  lessonId: string
  best: number
  latest: number
  attempts: number
  lastAt: string
}

/** Best and latest lesson-quiz scores (percent) per lesson. */
export function lessonScores(state: AppState): Map<string, LessonScore> {
  const out = new Map<string, LessonScore>()
  for (const a of state.attempts) {
    if (!a.quizId.startsWith('lesson:')) continue
    const lessonId = a.quizId.slice(7)
    const pct = a.total ? Math.round((a.score / a.total) * 100) : 0
    const prev = out.get(lessonId)
    if (!prev) out.set(lessonId, { lessonId, best: pct, latest: pct, attempts: 1, lastAt: a.at })
    else out.set(lessonId, { ...prev, best: Math.max(prev.best, pct), latest: pct, attempts: prev.attempts + 1, lastAt: a.at })
  }
  return out
}

export interface TopicStat {
  lessonId: string
  title: string
  moduleTitle: string
  asked: number
  correct: number
  wrong: number
  pct: number
}

/** Per-lesson results across all quizzes, from the answers stored in each attempt. */
export function topicStats(state: AppState): TopicStat[] {
  const tally = new Map<string, { asked: number; correct: number }>()
  for (const a of state.attempts) {
    for (const r of a.results) {
      const t = tally.get(r.lessonId) ?? { asked: 0, correct: 0 }
      t.asked += 1
      if (r.correct) t.correct += 1
      tally.set(r.lessonId, t)
    }
  }
  const out: TopicStat[] = []
  for (const [lessonId, t] of tally) {
    const ref = lessonById(lessonId)
    if (!ref) continue
    out.push({
      lessonId,
      title: ref.lesson.title,
      moduleTitle: ref.module.shortTitle,
      asked: t.asked,
      correct: t.correct,
      wrong: t.asked - t.correct,
      pct: Math.round((t.correct / t.asked) * 100),
    })
  }
  return out
}

export function weakTopics(state: AppState): TopicStat[] {
  return topicStats(state)
    .filter((t) => t.pct < 70)
    .sort((a, b) => a.pct - b.pct || b.wrong - a.wrong)
}

export function strongTopics(state: AppState): TopicStat[] {
  return topicStats(state)
    .filter((t) => t.pct >= 80 && t.asked >= 2)
    .sort((a, b) => b.pct - a.pct)
}

/** Lessons missed more than once: a repeated mistake. */
export function repeatedMistakes(state: AppState): TopicStat[] {
  return topicStats(state)
    .filter((t) => t.wrong >= 2)
    .sort((a, b) => b.wrong - a.wrong)
}

export function overallQuizScore(state: AppState): { score: number; total: number; pct: number } | null {
  let score = 0
  let total = 0
  for (const a of state.attempts) {
    score += a.results.filter((r) => r.correct).length
    total += a.results.length
  }
  return total ? { score, total, pct: Math.round((score / total) * 100) } : null
}

function daysBetween(fromISO: string, toISO: string): number {
  const [y1, m1, d1] = fromISO.split('-').map(Number)
  const [y2, m2, d2] = toISO.split('-').map(Number)
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000)
}

function localDay(isoTime: string): string {
  const d = new Date(isoTime)
  if (Number.isNaN(d.getTime())) return ''
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}

export interface RevisionItem {
  lessonId: string
  title: string
  reason: string
  priority: number
}

/**
 * Simple revision suggestions: low quiz scores first, then lessons flagged
 * "Revise this", then completed lessons not quizzed for a week or never quizzed.
 */
export function revisionRecommendations(state: AppState, today: string, limit = 4): RevisionItem[] {
  const items = new Map<string, RevisionItem>()
  const add = (lessonId: string, reason: string, priority: number) => {
    const ref = lessonById(lessonId)
    if (!ref) return
    const prev = items.get(lessonId)
    if (!prev || prev.priority < priority) items.set(lessonId, { lessonId, title: ref.lesson.title, reason, priority })
  }
  for (const t of weakTopics(state)) add(t.lessonId, 'Quiz score ' + t.pct + '%', 100 - t.pct)
  for (const [lessonId, flagged] of Object.entries(state.reviseLessons)) if (flagged) add(lessonId, 'You flagged it Revise this', 40)
  const scores = lessonScores(state)
  for (const ref of lessonPath) {
    const id = ref.lesson.id
    if (!state.completedLessons[id]) continue
    const last = scores.get(id)?.lastAt
    const day = last ? localDay(last) : ''
    if (day && daysBetween(day, today) >= 7) add(id, 'Last quizzed ' + daysBetween(day, today) + ' days ago', 20)
    else if (!day && questionsForLesson(id).length) add(id, 'Completed, but no quiz taken yet', 10)
  }
  return [...items.values()].sort((a, b) => b.priority - a.priority).slice(0, limit)
}

export interface Reflection {
  covered: { id: string; title: string }[]
  understood: { id: string; title: string }[]
  needsWork: { id: string; title: string }[]
  exercisesDone: number
  revision: RevisionItem[]
  next?: { id: string; title: string }
}

/** End-of-session reflection (PRD 3.7). */
export function sessionReflection(state: AppState, today: string): Reflection {
  const scores = lessonScores(state)
  const title = (id: string) => lessonById(id)?.lesson.title ?? id
  const coveredIds = new Set<string>()
  for (const ref of lessonPath) if (state.completedLessons[ref.lesson.id]) coveredIds.add(ref.lesson.id)
  for (const id of scores.keys()) coveredIds.add(id)
  const understood: Reflection['understood'] = []
  const needsWork: Reflection['needsWork'] = []
  for (const [id, s] of scores) (s.best >= 70 ? understood : needsWork).push({ id, title: title(id) })
  for (const t of weakTopics(state)) {
    if (!needsWork.some((n) => n.id === t.lessonId)) needsWork.push({ id: t.lessonId, title: t.title })
  }
  const understoodClean = understood.filter((u) => !needsWork.some((n) => n.id === u.id))
  const next = nextIncomplete(state.completedLessons)
  return {
    covered: [...coveredIds].map((id) => ({ id, title: title(id) })),
    understood: understoodClean,
    needsWork,
    exercisesDone: Object.keys(state.exercisesDone).length,
    revision: revisionRecommendations(state, today, 3),
    next: next ? { id: next.lesson.id, title: next.lesson.title } : undefined,
  }
}
