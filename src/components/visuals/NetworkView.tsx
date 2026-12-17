import type { NetworkSpec } from '../../visual/spec'

const W = 340
const MAX_SHOWN = 6

/** Which nodes of a layer to draw: all of them, or the first few, a gap, and the last one. */
function shown(size: number): (number | 'gap')[] {
  if (size <= MAX_SHOWN) return Array.from({ length: size }, (_, i) => i)
  return [0, 1, 2, 'gap', size - 2, size - 1]
}

/** A feed-forward neural network: columns of neurons with lines between neighbouring layers. */
export function NetworkView({ network, label }: { network: NetworkSpec; label: string }) {
  const layers = network.layers
  const columns = layers.map((layer) => shown(layer.size))
  const rows = Math.max(...columns.map((c) => c.length))
  const gapY = 34
  const top = 34
  const H = top + (rows - 1) * gapY + 44
  const colX = (i: number) => (layers.length === 1 ? W / 2 : 36 + (i * (W - 72)) / (layers.length - 1))
  const pos = columns.map((col, li) =>
    col.map((node, ri) => ({
      node,
      x: colX(li),
      y: top + ((rows - col.length) / 2) * gapY + ri * gapY,
    })),
  )
  const r = layers.length > 4 ? 10 : 12

  return (
    <figure className="m-0">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block h-auto w-full">
        {pos.slice(0, -1).map((col, li) =>
          col.flatMap((a, ai) =>
            pos[li + 1].map((b, bi) =>
              a.node === 'gap' || b.node === 'gap' ? null : (
                <line key={`${li}-${ai}-${bi}`} x1={a.x + r} y1={a.y} x2={b.x - r} y2={b.y} stroke="var(--viz-edge)" strokeWidth={1} />
              ),
            ),
          ),
        )}
        {pos.map((col, li) =>
          col.map((n, ri) =>
            n.node === 'gap' ? (
              <text key={`${li}-${ri}`} x={n.x} y={n.y + 5} textAnchor="middle" fontSize={16} fill="var(--color-muted)">
                ⋮
              </text>
            ) : (
              <circle
                key={`${li}-${ri}`}
                cx={n.x}
                cy={n.y}
                r={r}
                fill={li === 0 ? 'var(--viz-in)' : li === pos.length - 1 ? 'var(--viz-out)' : 'var(--viz-hidden)'}
                stroke="var(--viz-1)"
                strokeWidth={1.6}
              />
            ),
          ),
        )}
        {layers.map((layer, li) => (
          <g key={li}>
            <text x={colX(li)} y={18} textAnchor="middle" fontSize={12} fontWeight={650} fill="var(--color-ink)">
              {layer.name}
            </text>
            <text x={colX(li)} y={H - 10} textAnchor="middle" fontSize={11.5} fill="var(--color-muted)">
              {layer.size} {layer.size === 1 ? 'unit' : 'units'}
            </text>
          </g>
        ))}
      </svg>
      {layers.some((l) => l.size > MAX_SHOWN) && (
        <figcaption className="mt-1 px-1 text-[13px] text-muted">Layers with more than {MAX_SHOWN} units are drawn shortened (⋮).</figcaption>
      )}
    </figure>
  )
}
