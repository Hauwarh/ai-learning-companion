import { categoryLabels, type Resource } from '../data/curriculum'
import { useStore } from '../store/storeContext'
import { ExternalIcon } from './icons'

const difficultyLabel = { beginner: 'Beginner', intermediate: 'Intermediate' } as const

/**
 * A resource link. Saved and Done are optional so a lesson page can stay quiet
 * while the Resources screen offers both.
 */
export function ResourceCard({
  resource,
  meta,
  badge,
  showMarks = false,
}: {
  resource: Resource
  meta?: string
  badge?: string
  showMarks?: boolean
}) {
  const { state, setResourceMark } = useStore()
  const mark = state.resourceMarks[resource.id] ?? null

  function choose(next: 'saved' | 'done') {
    setResourceMark(resource.id, mark === next ? null : next)
  }

  return (
    <article className="rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(16,40,36,0.04)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand-ink">
            {badge ?? categoryLabels[resource.category]}
          </span>
          <span className="rounded-full bg-canvas px-2.5 py-0.5 text-xs font-medium text-muted">
            {difficultyLabel[resource.difficulty]}
          </span>
        </div>
        <a
          href={resource.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${resource.title}`}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted"
        >
          <ExternalIcon width={18} height={18} />
        </a>
      </div>
      <h3 className="mt-3 text-[16px] font-semibold leading-snug">
        <a href={resource.url} target="_blank" rel="noopener noreferrer" className="hover:text-brand-ink">
          {resource.title}
        </a>
      </h3>
      <p className="mt-1 text-sm text-muted">{resource.author}</p>
      {meta && <p className="mt-2 text-sm font-medium text-brand-ink">{meta}</p>}
      <p className="mt-2 text-[15px] leading-relaxed text-ink/90">{resource.description}</p>
      {resource.duration && <p className="mt-2 text-sm text-muted">{resource.duration}</p>}
      {showMarks && (
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            aria-pressed={mark === 'saved'}
            onClick={() => choose('saved')}
            className={`h-9 rounded-full px-3 text-sm font-semibold ${
              mark === 'saved' ? 'bg-brand text-white' : 'border border-line bg-canvas text-ink'
            }`}
          >
            Saved
          </button>
          <button
            type="button"
            aria-pressed={mark === 'done'}
            onClick={() => choose('done')}
            className={`h-9 rounded-full px-3 text-sm font-semibold ${
              mark === 'done' ? 'bg-brand text-white' : 'border border-line bg-canvas text-ink'
            }`}
          >
            Done
          </button>
        </div>
      )}
    </article>
  )
}
