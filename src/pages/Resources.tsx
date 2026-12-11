import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { allResources, categoryLabels, coreModules, type ResourceCategory } from '../data/curriculum'
import { ResourceCard } from '../components/ResourceCard'

const categories: Array<{ id: 'all' | ResourceCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'video', label: categoryLabels.video },
  { id: 'alternative', label: categoryLabels.alternative },
  { id: 'reading', label: categoryLabels.reading },
  { id: 'practical', label: categoryLabels.practical },
]

export function Resources() {
  const [moduleId, setModuleId] = useState('all')
  const [category, setCategory] = useState<(typeof categories)[number]['id']>('all')

  const filtered = useMemo(
    () =>
      allResources.filter((item) => {
        if (moduleId !== 'all' && item.module.id !== moduleId) return false
        if (category !== 'all' && item.resource.category !== category) return false
        return true
      }),
    [moduleId, category],
  )

  const filteredAway = moduleId !== 'all' || category !== 'all'

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header>
        <h1 className="text-[26px] font-semibold tracking-tight sm:text-3xl">Resources</h1>
        <p className="mt-1 text-[15px] text-muted">
          Free videos, explanations, reading, and practice from the lessons in modules 1 to 4. Each one opens in a new
          tab.
        </p>
      </header>

      <div className="space-y-3">
        <label htmlFor="module-filter" className="block text-sm font-medium">
          Module
        </label>
        <select
          id="module-filter"
          value={moduleId}
          onChange={(e) => setModuleId(e.target.value)}
          className="h-12 w-full rounded-xl border border-line bg-surface px-3 text-base outline-none focus:border-brand"
        >
          <option value="all">All modules</option>
          {coreModules.map((module) => (
            <option key={module.id} value={module.id}>
              {module.number}. {module.title}
            </option>
          ))}
        </select>

        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Resource type">
          {categories.map((item) => {
            const selected = category === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setCategory(item.id)}
                className={`h-10 shrink-0 rounded-full px-3 text-sm font-semibold ${
                  selected ? 'bg-brand text-white' : 'border border-line bg-surface text-ink'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </div>

      <p className="text-sm text-muted">
        {filtered.length} {filtered.length === 1 ? 'resource' : 'resources'}
        {filteredAway && (
          <>
            {' '}
            <button type="button" onClick={() => { setModuleId('all'); setCategory('all') }} className="font-medium text-brand-ink underline">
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
                meta={`${item.module.shortTitle} · ${item.lesson.title}`}
              />
              <Link to={`/lesson/${item.lesson.id}`} className="mt-1 inline-flex px-1 py-1 text-sm font-medium text-brand-ink">
                Open lesson
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
