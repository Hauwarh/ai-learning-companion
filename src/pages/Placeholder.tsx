import type { ReactNode } from 'react'

interface PlaceholderProps {
  title: string
  version: string
  description: string
  children?: ReactNode
}

/** A tidy "coming soon" page for sections built in later versions. */
export function Placeholder({ title, version, description, children }: PlaceholderProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-[26px] font-semibold tracking-tight sm:text-3xl">{title}</h1>
      <div className="rounded-2xl border border-dashed border-line bg-surface p-6 text-center sm:p-10">
        <span className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
          Coming in {version}
        </span>
        <p className="mx-auto mt-3 max-w-md text-[15px] text-muted">{description}</p>
      </div>
      {children}
    </div>
  )
}
