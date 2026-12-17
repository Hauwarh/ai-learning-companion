import type { ChartSpec } from '../../visual/spec'

const W = 340
const H = 240
const PAD = { left: 42, right: 12, top: 12, bottom: 40 }

/** Series colours: navy, pink, green, sky. Readable on white and on dark cards. */
const COLOURS = ['var(--viz-1)', 'var(--viz-2)', 'var(--viz-3)', 'var(--viz-4)']

function niceTicks(min: number, max: number, count = 4): number[] {
  if (min === max) {
    min -= 1
    max += 1
  }
  const raw = (max - min) / count
  const power = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? power * 10
  const start = Math.floor(min / step) * step
  const ticks: number[] = []
  for (let v = start; v <= max + step * 0.001; v += step) ticks.push(Number(v.toFixed(10)))
  return ticks
}

function fmt(v: number): string {
  if (Math.abs(v) >= 1000) return `${Number((v / 1000).toFixed(1))}k`
  return String(Number(v.toFixed(2)))
}

/** A small line, scatter or bar chart drawn as SVG. No chart library, so it stays light on a phone. */
export function ChartView({ chart, label }: { chart: ChartSpec; label: string }) {
  const all = chart.series.flatMap((s) => s.points).concat(chart.markers ?? [])
  const xs = all.map((p) => p[0])
  const ys = all.map((p) => p[1])
  const xTicks = niceTicks(Math.min(...xs), Math.max(...xs))
  const yMinData = chart.type === 'bar' ? Math.min(0, ...ys) : Math.min(...ys)
  const yTicks = niceTicks(yMinData, Math.max(...ys))
  const x0 = Math.min(...xTicks, ...xs)
  const x1 = Math.max(...xTicks, ...xs)
  const y0 = Math.min(...yTicks)
  const y1 = Math.max(...yTicks)
  const plotW = W - PAD.left - PAD.right
  const plotH = H - PAD.top - PAD.bottom
  const sx = (x: number) => PAD.left + (x1 === x0 ? plotW / 2 : ((x - x0) / (x1 - x0)) * plotW)
  const sy = (y: number) => PAD.top + plotH - (y1 === y0 ? plotH / 2 : ((y - y0) / (y1 - y0)) * plotH)
  const baseline = sy(Math.max(y0, Math.min(0, y1)))

  const barGroups = chart.type === 'bar' ? chart.series[0].points.length : 0
  const barSlot = barGroups ? plotW / Math.max(barGroups, 1) : 0

  return (
    <figure className="m-0">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block h-auto w-full">
        {yTicks.map((t) => (
          <g key={`y${t}`}>
            <line x1={PAD.left} x2={W - PAD.right} y1={sy(t)} y2={sy(t)} stroke="var(--color-line)" strokeWidth={1} />
            <text x={PAD.left - 6} y={sy(t) + 4} textAnchor="end" fontSize={11} fill="var(--color-muted)">
              {fmt(t)}
            </text>
          </g>
        ))}
        {chart.type !== 'bar' &&
          xTicks.map((t) => (
            <text key={`x${t}`} x={sx(t)} y={H - PAD.bottom + 16} textAnchor="middle" fontSize={11} fill="var(--color-muted)">
              {fmt(t)}
            </text>
          ))}
        <line x1={PAD.left} x2={PAD.left} y1={PAD.top} y2={PAD.top + plotH} stroke="var(--color-muted)" strokeWidth={1} />
        <line x1={PAD.left} x2={W - PAD.right} y1={baseline} y2={baseline} stroke="var(--color-muted)" strokeWidth={1} />

        {chart.type === 'bar'
          ? chart.series.map((s, si) =>
              s.points.map((p, pi) => {
                const bw = (barSlot * 0.7) / chart.series.length
                const cx = PAD.left + barSlot * pi + barSlot / 2 + (si - (chart.series.length - 1) / 2) * bw
                const top = Math.min(sy(p[1]), baseline)
                return (
                  <g key={`${si}-${pi}`}>
                    <rect x={cx - bw / 2} y={top} width={bw} height={Math.abs(sy(p[1]) - baseline)} rx={2} fill={COLOURS[si % 4]} />
                    {si === 0 && (
                      <text x={PAD.left + barSlot * pi + barSlot / 2} y={H - PAD.bottom + 16} textAnchor="middle" fontSize={11} fill="var(--color-muted)">
                        {fmt(p[0])}
                      </text>
                    )}
                  </g>
                )
              }),
            )
          : chart.series.map((s, si) => (
              <g key={si}>
                {chart.type === 'line' && s.points.length > 1 && (
                  <polyline
                    points={s.points.map((p) => `${sx(p[0])},${sy(p[1])}`).join(' ')}
                    fill="none"
                    stroke={COLOURS[si % 4]}
                    strokeWidth={2.4}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                )}
                {(chart.type === 'scatter' || s.points.length <= 12) &&
                  s.points.map((p, pi) => <circle key={pi} cx={sx(p[0])} cy={sy(p[1])} r={3.6} fill={COLOURS[si % 4]} />)}
              </g>
            ))}

        {chart.markers && chart.markers.length > 1 && (
          <polyline
            points={chart.markers.map((p) => `${sx(p[0])},${sy(p[1])}`).join(' ')}
            fill="none"
            stroke="var(--viz-2)"
            strokeWidth={1.4}
            strokeDasharray="3 3"
          />
        )}
        {chart.markers?.map((p, i) => (
          <g key={`m${i}`}>
            <circle cx={sx(p[0])} cy={sy(p[1])} r={5} fill="var(--viz-marker)" stroke="var(--viz-2)" strokeWidth={2} />
            <text x={sx(p[0])} y={sy(p[1]) - 9} textAnchor="middle" fontSize={10.5} fontWeight={650} fill="var(--viz-2)">
              {i + 1}
            </text>
          </g>
        ))}

        {chart.xLabel && (
          <text x={PAD.left + plotW / 2} y={H - 6} textAnchor="middle" fontSize={12} fill="var(--color-ink)">
            {chart.xLabel}
          </text>
        )}
        {chart.yLabel && (
          <text
            transform={`translate(12 ${PAD.top + plotH / 2}) rotate(-90)`}
            textAnchor="middle"
            fontSize={12}
            fill="var(--color-ink)"
          >
            {chart.yLabel}
          </text>
        )}
      </svg>
      {chart.series.length > 1 && (
        <figcaption className="mt-1 flex flex-wrap gap-x-4 gap-y-1 px-1 text-[13px] text-muted">
          {chart.series.map((s, si) => (
            <span key={si} className="inline-flex items-center gap-1.5">
              <i className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: COLOURS[si % 4] }} />
              {s.name}
            </span>
          ))}
        </figcaption>
      )}
    </figure>
  )
}
