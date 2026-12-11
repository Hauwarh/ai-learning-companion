import { categoryLabels, type Resource } from '../data/curriculum'
import { ExternalIcon } from './icons'

const difficultyLabel = { beginner: 'Beginner', intermediate: 'Intermediate' } as const

/** A resource that opens in a new tab. Used on the lesson page and the resources list. */
export function ResourceCard({ resource, meta }: { resource: Resource; meta?: string }) {
  return (
    <a
      href={resource.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(16,40,36,0.04)] hover:border-brand/40"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand-ink">
            {categoryLabels[resource.category]}
          </span>
          <span className="rounded-full bg-canvas px-2.5 py-0.5 text-xs font-medium text-muted">
            {difficultyLabel[resource.difficulty]}
          </span>
        </div>
        <ExternalIcon width={18} height={18} className="mt-0.5 shrink-0 text-muted" />
      </div>
      <h3 className="mt-3 text-[16px] font-semibold leading-snug">{resource.title}</h3>
      <p className="mt-1 text-sm text-muted">{resource.author}</p>
      {meta && <p className="mt-2 text-sm font-medium text-brand-ink">{meta}</p>}
      <p className="mt-2 text-[15px] leading-relaxed text-ink/90">{resource.description}</p>
      {resource.duration && <p className="mt-2 text-sm text-muted">{resource.duration}</p>}
      <span className="sr-only">Opens in a new tab</span>
    </a>
  )
}
