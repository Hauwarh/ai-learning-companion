/**
 * The learning path: modules, topics, lessons, and the lookups the screens use.
 *
 * Lessons for modules 1–4 live in src/data/modules/. Later modules are locked
 * "coming up" entries, with no lessons yet.
 */
import type { Lesson, Module, Resource, Topic } from './types'
import { classicalMl } from './modules/classicalMl'
import { dataAnalysis } from './modules/dataAnalysis'
import { mathematics } from './modules/mathematics'
import { programming } from './modules/programming'

export type { Difficulty, Lesson, Module, ModuleStatus, Resource, ResourceCategory, Topic } from './types'

function comingUp(
  id: string,
  number: number,
  title: string,
  shortTitle: string,
  description: string,
  prerequisiteIds: string[],
): Module {
  return { id, number, title, shortTitle, description, status: 'coming-up', prerequisiteIds, topics: [] }
}

export const modules: Module[] = [
  programming,
  mathematics,
  dataAnalysis,
  classicalMl,
  comingUp(
    'deep-learning',
    5,
    'Deep Learning',
    'Deep Learning',
    'Neural networks, from one neuron to training a model with PyTorch.',
    ['classical-ml'],
  ),
  comingUp(
    'nlp',
    6,
    'Natural Language Processing',
    'NLP',
    'Turning text into something a model can learn from.',
    ['deep-learning'],
  ),
  comingUp(
    'llms',
    7,
    'Large Language Models',
    'LLMs',
    'How chat-style models are trained, and how to use one carefully.',
    ['nlp'],
  ),
  comingUp(
    'generative-ai',
    8,
    'Generative AI',
    'Generative AI',
    'Models that create text, images, and other new content.',
    ['llms'],
  ),
  comingUp(
    'ai-engineering',
    9,
    'AI Engineering',
    'AI Engineering',
    'Shipping a small AI feature: data, evaluation, and an app.',
    ['generative-ai'],
  ),
  comingUp(
    'agentic-ai',
    10,
    'Agentic AI',
    'Agentic AI',
    'Systems that plan steps and use tools to finish a task.',
    ['ai-engineering'],
  ),
  comingUp(
    'research',
    11,
    'Research',
    'Research',
    'Reading papers and testing an idea carefully enough to trust it.',
    ['agentic-ai'],
  ),
]

/** Modules with lessons you can study now. */
export const coreModules = modules.filter((m) => m.status === 'available')

/** Modules shown as locked "coming up" entries. */
export const upcomingModules = modules.filter((m) => m.status === 'coming-up')

export interface LessonRef {
  module: Module
  topic: Topic
  lesson: Lesson
}

/** Every available lesson, in the order the roadmap teaches them. */
export const lessonPath: LessonRef[] = coreModules.flatMap((module) =>
  module.topics.flatMap((topic) => topic.lessons.map((lesson) => ({ module, topic, lesson }))),
)

const lessonIndex = new Map(lessonPath.map((ref) => [ref.lesson.id, ref]))
const moduleIndex = new Map(modules.map((module) => [module.id, module]))
const topicIndex = new Map(coreModules.flatMap((module) => module.topics.map((topic) => [topic.id, topic])))

export function lessonById(id: string): LessonRef | undefined {
  return lessonIndex.get(id)
}

export function moduleById(id: string): Module | undefined {
  return moduleIndex.get(id)
}

export function topicTitle(id: string): string {
  return topicIndex.get(id)?.title ?? id
}

export function moduleTitle(id: string): string {
  return moduleIndex.get(id)?.title ?? id
}

export function neighbors(id: string): { prev?: LessonRef; next?: LessonRef } {
  const index = lessonPath.findIndex((ref) => ref.lesson.id === id)
  if (index === -1) return {}
  return {
    prev: index > 0 ? lessonPath[index - 1] : undefined,
    next: index < lessonPath.length - 1 ? lessonPath[index + 1] : undefined,
  }
}

/** The first lesson in path order that is not complete. */
export function nextIncomplete(completed: Record<string, boolean>): LessonRef | undefined {
  return lessonPath.find((ref) => !completed[ref.lesson.id])
}

export function modulePercent(module: Module, completed: Record<string, boolean>): number {
  const lessons = module.topics.flatMap((topic) => topic.lessons)
  if (lessons.length === 0) return 0
  const done = lessons.filter((lesson) => completed[lesson.id]).length
  return Math.round((done / lessons.length) * 100)
}

export function overallProgress(completed: Record<string, boolean>): { done: number; total: number } {
  return {
    total: lessonPath.length,
    done: lessonPath.filter((ref) => Boolean(completed[ref.lesson.id])).length,
  }
}

/** A topic counts as studied when at least one of its lessons is complete. */
export function topicStudy(completed: Record<string, boolean>): { studied: number; total: number } {
  const topics = coreModules.flatMap((module) => module.topics)
  return {
    total: topics.length,
    studied: topics.filter((topic) => topic.lessons.some((lesson) => completed[lesson.id])).length,
  }
}

export function lessonProgress(module: Module, completed: Record<string, boolean>): { done: number; total: number } {
  const lessons = module.topics.flatMap((topic) => topic.lessons)
  return {
    total: lessons.length,
    done: lessons.filter((lesson) => Boolean(completed[lesson.id])).length,
  }
}

export interface PlanItem {
  id: string
  title: string
  minutes: number
}

/** Today's three steps, built from the lesson the learner should do next. */
export function planFor(ref: LessonRef | undefined): PlanItem[] {
  if (!ref) return []
  const { lesson } = ref
  const video = lesson.resources.find((item) => item.category === 'video')
  const readMinutes = Math.min(20, Math.max(8, Math.round(lesson.minutes * 0.4)))
  return [
    { id: `${lesson.id}:read`, title: 'Read the lesson', minutes: readMinutes },
    {
      id: `${lesson.id}:watch`,
      title: video ? 'Watch the main video' : 'Review another explanation',
      minutes: 15,
    },
    { id: `${lesson.id}:practice`, title: 'Do the practice', minutes: 15 },
  ]
}

export interface ResourceRef {
  resource: Resource
  module: Module
  topic: Topic
  lesson: Lesson
}

export const allResources: ResourceRef[] = lessonPath.flatMap((ref) =>
  ref.lesson.resources.map((item) => ({
    resource: item,
    module: ref.module,
    topic: ref.topic,
    lesson: ref.lesson,
  })),
)

export const categoryLabels = {
  video: 'Video',
  alternative: 'Another explanation',
  reading: 'Reading',
  practical: 'Practice',
} as const
