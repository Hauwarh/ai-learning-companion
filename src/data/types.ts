/**
 * The shape of the curriculum.
 *
 * Learning path → modules → topics → lessons.
 * Screens read these objects; they do not hard-code lesson text.
 * A prerequisite is the id of another module or topic, like a link
 * from one row of a table to another.
 */

export type ModuleStatus = 'available' | 'coming-up'

export type Difficulty = 'beginner' | 'intermediate'

/** The four kinds of resource a lesson tries to offer. */
export type ResourceCategory = 'video' | 'alternative' | 'reading' | 'practical'

export interface Resource {
  id: string
  title: string
  /** Person or organisation that made the resource. */
  author: string
  url: string
  description: string
  /** Shown only when the source states a length. */
  duration?: string
  difficulty: Difficulty
  category: ResourceCategory
}

export interface Lesson {
  id: string
  title: string
  /** Minutes for this page (the explanation and a short practice), not a whole external course. */
  minutes: number
  objectives: string[]
  /**
   * Plain paragraphs, blank-line separated.
   * A fenced ```python block becomes a coloured code sample.
   * A paragraph whose lines all start with "- " becomes a bullet list.
   */
  explanation: string
  resources: Resource[]
}

export interface Topic {
  id: string
  title: string
  summary: string
  /** Topic ids to study first. Module-level prerequisites are stored on the module. */
  prerequisiteIds: string[]
  lessons: Lesson[]
}

export interface Module {
  id: string
  number: number
  title: string
  /** Short label used in compact places such as progress bars. */
  shortTitle: string
  description: string
  status: ModuleStatus
  /** Module ids to study first. */
  prerequisiteIds: string[]
  topics: Topic[]
}
