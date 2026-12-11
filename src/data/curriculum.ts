/**
 * Curriculum and sample data for AI Learning Companion.
 *
 * Keeping this data separate from the screens means V0.2 (roadmap and lessons)
 * can extend it without rewriting the UI. Later, lessons, resources and quizzes
 * can be added to each module here.
 */

export type ModuleStatus = 'available' | 'coming-up'

export interface Module {
  id: string
  number: number
  title: string
  /** Short label used in compact places such as progress bars */
  shortTitle: string
  description: string
  status: ModuleStatus
  topics: string[]
}

export const modules: Module[] = [
  {
    id: 'programming',
    number: 1,
    title: 'Programming Foundations',
    shortTitle: 'Programming',
    description: 'Python essentials, then NumPy and pandas for working with data.',
    status: 'available',
    topics: ['Python basics', 'Functions and modules', 'NumPy arrays', 'pandas DataFrames'],
  },
  {
    id: 'mathematics',
    number: 2,
    title: 'Mathematics for Machine Learning',
    shortTitle: 'Mathematics',
    description: 'The maths behind ML, explained in plain words: vectors, probability and gradients.',
    status: 'available',
    topics: ['Linear Algebra', 'Calculus and gradients', 'Probability and statistics'],
  },
  {
    id: 'data-analysis',
    number: 3,
    title: 'Data Science & Analysis',
    shortTitle: 'Data Analysis',
    description: 'Cleaning, exploring and visualising data before modelling.',
    status: 'available',
    topics: ['Data cleaning', 'Exploratory data analysis', 'Data visualisation'],
  },
  {
    id: 'classical-ml',
    number: 4,
    title: 'Classical Machine Learning',
    shortTitle: 'Classical ML',
    description: 'Regression, classification and how to judge a model, with scikit-learn.',
    status: 'available',
    topics: ['Regression', 'Classification', 'Model evaluation'],
  },
  {
    id: 'deep-learning',
    number: 5,
    title: 'Neural Networks & Deep Learning',
    shortTitle: 'Deep Learning',
    description: 'Neural networks from scratch, then PyTorch.',
    status: 'coming-up',
    topics: [],
  },
  {
    id: 'llms',
    number: 6,
    title: 'Language Models & Generative AI',
    shortTitle: 'LLMs',
    description: 'How large language models work and how to use AI APIs.',
    status: 'coming-up',
    topics: [],
  },
  {
    id: 'ai-engineering',
    number: 7,
    title: 'AI Engineering & Capstone Project',
    shortTitle: 'AI Engineering',
    description: 'Building real AI applications, ending with a project of your own.',
    status: 'coming-up',
    topics: [],
  },
]

/** Modules that appear first on the roadmap (full lessons come in later versions). */
export const coreModules = modules.filter((m) => m.status === 'available')

/** Modules shown as "coming up". */
export const upcomingModules = modules.filter((m) => m.status === 'coming-up')

/** The lesson the learner is currently on (sample data for V0.1). */
export const currentLesson = {
  moduleId: 'mathematics',
  moduleTitle: 'Mathematics for Machine Learning',
  topic: 'Linear Algebra',
}

export interface PlanItem {
  id: string
  title: string
  minutes: number
}

/** Today's learning plan (sample data for V0.1). */
export const todaysPlan: PlanItem[] = [
  { id: 'study-lesson', title: 'Study lesson', minutes: 30 },
  { id: 'watch-video', title: 'Watch video', minutes: 20 },
  { id: 'practice', title: 'Practice exercise', minutes: 15 },
]

/** Sample progress per module, as a percentage (0-100). Replaced by real progress later. */
export const sampleModuleProgress: Record<string, number> = {
  programming: 60,
  mathematics: 25,
  'data-analysis': 0,
  'classical-ml': 0,
}
