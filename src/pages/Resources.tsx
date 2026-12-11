import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { allResources, coreModules, type Difficulty } from '../data/curriculum'
import { formatLabels, formatOrder, resourceFormat, type ResourceFormat } from '../data/formats'
import { ResourceCard } from '../components/ResourceCard'

type FormatFilter = 'all' | ResourceFormat
type DifficultyFilter = 'all' | Difficulty

export function Resources() {
  const [moduleId, setModuleId] = useState('all')
  const [format, setFormat] = useState<FormatFilter>('all')
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('all')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return allResources.filter((item) => {
      if (moduleId !== 'all' && item.module.id !== moduleId) return false
      const kind = resourceFormat(item.resource.url)
      if (format !== 'all' && kind !== format) return false
      if (difficulty !== 'all' && item.resource.difficulty !== difficulty) return false
      if (!needle) return true
      const hay = [
        item.resource.title,
        item.resource.author,
        item.resource.description,
        item.module.title,
        item.lesson.title,
        formatLabels[kind],
      ]
        .join(' ')
        .toLowerCase()
      return hay.includes(needle)
    })
  }, [moduleId, format, difficulty, query])

  const filteredAway = moduleId !== 'all' || format !== 'all' || difficulty !== 'all' || query.trim() !== ''

  function clear() {
    setModuleId('all')
    setFormat('all')
    setDifficulty('all')
    setQuery('')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header>
        <h1 className="text-[26px] font-semibold tracking-tight sm:text-3xl">Resources</h1>
        <p className="mt-1 text-[15px] text-muted">
          Every link from the lessons in modules 1 to 4. Mark one Saved to come back to it, or Done when you finish.
        </p>
      </header>

      <div className="space-y-3">
        <label htmlFor="resource-search" className="block text-sm font-medium">
          Search
        </label>
        <input
          id="resource-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Title, author, or lesson"
          className="h-12 w-full rounded-xl border border-line bg-surface px-3 text-base outline-none focus:border-brand"
        />

        <label htmlFor="module-filter" className="block text-sm font-medium">
          Module
        </label>
        <select
          id="module-filter"
          value={moduleId}
          onChange={(event) => setModuleId(event.target.value)}
          className="h-12 w-full rounded-xl border border-line bg-surface px-3 text-base outline-none focus:border-brand"
        >
          <option value="all">All modules</option>
          {coreModules.map((module) => (
            <option key={module.id} value={module.id}>
              {module.number}. {module.title}
            </option>
          ))}
        </select>

        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Category">
          <FilterChip selected={format === 'all'} onClick={() => setFormat('all')}>
            All
          </FilterChip>
          {formatOrder.map((item) => (
            <FilterChip key={item} selected={format === item} onClick={() => setFormat(item)}>
              {formatLabels[item]}
            </FilterChip>
          ))}
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Difficulty">
          {(
            [
              ['all', 'All levels'],
              ['beginner', 'Beginner'],
              ['intermediate', 'Intermediate'],
            ] as const
          ).map(([id, label]) => (
            <FilterChip key={id} selected={difficulty === id} onClick={() => setDifficulty(id)}>
              {label}
            </FilterChip>
          ))}
        </div>
      </div>

      <p className="text-sm text-muted">
        {filtered.length} {filtered.length === 1 ? 'resource' : 'resources'}
        {filteredAway && (
          <>
            {' '}
            <button type="button" onClick={clear} className="font-medium text-brand-ink underline">
              Clear filters
            </button>
          </>
        )}
      </p>

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-surface p-6 text-center text-[15px] text-muted">
          No resources match those filters.
        </p>
      ) : (
        <ul className="space-y-3">
          {filtered.map((item) => (
            <li key={item.resource.id}>
              <ResourceCard
                resource={item.resource}
                badge={formatLabels[resourceFormat(item.resource.url)]}
                meta={`${item.module.shortTitle} · ${item.lesson.title}`}
                showMarks
              />
              <Link
                to={`/lesson/${item.lesson.id}`}
                className="mt-1 inline-flex px-1 py-1 text-sm font-medium text-brand-ink"
              >
                Open lesson
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function FilterChip({
  selected,
  onClick,
  children,
}: {
  selected: boolean
  onClick: () => void
  children: string
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`h-10 shrink-0 rounded-full px-3 text-sm font-semibold ${
        selected ? 'bg-brand text-white' : 'border border-line bg-surface text-ink'
      }`}
    >
      {children}
    </button>
  )
}
