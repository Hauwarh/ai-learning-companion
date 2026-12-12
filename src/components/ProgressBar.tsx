interface ProgressBarProps {
  label: string
  value: number
  /** Highlighter colour for this bar. Defaults to the yellow mark. */
  barColor?: string
}

export function ProgressBar({ label, value, barColor = '#F5CE3E' }: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, Math.round(value)))
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[15px]">
        <span className="font-medium">{label}</span>
        <span className="font-[650] text-ink tabular-nums">{pct}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={`${label} progress`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="h-2 w-full overflow-hidden rounded-[2px] bg-track"
      >
        <div className="h-full rounded-[2px]" style={{ width: `${pct}%`, background: barColor }} />
      </div>
    </div>
  )
}
