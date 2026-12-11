import type { Difficulty, Resource, ResourceCategory } from './types'

/** Small helper so each lesson lists resources without repeating field names. */
export function resource(
  id: string,
  category: ResourceCategory,
  title: string,
  author: string,
  url: string,
  description: string,
  difficulty: Difficulty,
  duration?: string,
): Resource {
  return duration
    ? { id, category, title, author, url, description, difficulty, duration }
    : { id, category, title, author, url, description, difficulty }
}
