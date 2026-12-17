/**
 * Visual specs: small, checked descriptions of a diagram.
 *
 * A visual is never code. It is data (Mermaid text, a chart spec, a neural
 * network description or summary cards). The app checks the data with
 * validateVisual before drawing, so a broken or odd answer from the tutor
 * cannot break the page. Only the source is saved, never a picture.
 */

export interface ChartSeries {
  name: string
  points: [number, number][]
}

export interface ChartSpec {
  type: 'line' | 'scatter' | 'bar'
  xLabel: string
  yLabel: string
  series: ChartSeries[]
  /** Optional markers, e.g. the steps of gradient descent. */
  markers?: [number, number][]
}

export interface NetworkSpec {
  layers: { name: string; size: number }[]
}

export interface CardsSpec {
  items: { title: string; text: string }[]
}

export type Visual =
  | { kind: 'mermaid'; title: string; source: string }
  | { kind: 'chart'; title: string; chart: ChartSpec }
  | { kind: 'network'; title: string; network: NetworkSpec }
  | { kind: 'cards'; title: string; cards: CardsSpec }

export type VisualKind = Visual['kind']

const MAX_SOURCE = 4000

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function text(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function num(value: unknown): number | null {
  const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : value
  return typeof n === 'number' && Number.isFinite(n) ? n : null
}

function point(value: unknown): [number, number] | null {
  if (Array.isArray(value) && value.length >= 2) {
    const x = num(value[0])
    const y = num(value[1])
    return x !== null && y !== null ? [x, y] : null
  }
  if (isRecord(value)) {
    const x = num(value.x)
    const y = num(value.y)
    return x !== null && y !== null ? [x, y] : null
  }
  return null
}

/** Only these Mermaid diagram types are drawn. */
const MERMAID_START = /^(flowchart|graph)\s+(TB|TD|BT|LR|RL)\b|^(flowchart|graph)$/i

export function checkMermaid(source: string): string | null {
  const body = source.trim()
  if (!body) return 'The diagram is empty.'
  if (body.length > MAX_SOURCE) return 'The diagram is too long to draw.'
  const first = body.split('\n').find((line) => line.trim() && !line.trim().startsWith('%%')) ?? ''
  if (!MERMAID_START.test(first.trim())) return 'Only flowcharts can be drawn here.'
  // Directives and links can change how Mermaid behaves or load outside content.
  if (/%%\{|<\s*script|javascript:|click\s+\w+\s+(href|call)|@\{/i.test(body)) return 'The diagram contains something that is not allowed.'
  return null
}

function chart(value: unknown): ChartSpec | null {
  if (!isRecord(value)) return null
  const type = value.type === 'scatter' || value.type === 'bar' ? value.type : 'line'
  const rawSeries = Array.isArray(value.series) ? value.series : []
  const series: ChartSeries[] = []
  for (const item of rawSeries.slice(0, 4)) {
    if (!isRecord(item)) continue
    const points = (Array.isArray(item.points) ? item.points : [])
      .map(point)
      .filter((p): p is [number, number] => p !== null)
      .slice(0, 200)
    if (points.length === 0) continue
    series.push({ name: text(item.name, 40) || `Series ${series.length + 1}`, points })
  }
  if (series.length === 0) return null
  const markers = (Array.isArray(value.markers) ? value.markers : [])
    .map(point)
    .filter((p): p is [number, number] => p !== null)
    .slice(0, 20)
  const spec: ChartSpec = { type, xLabel: text(value.xLabel, 40), yLabel: text(value.yLabel, 40), series }
  if (markers.length) spec.markers = markers
  return spec
}

function network(value: unknown): NetworkSpec | null {
  if (!isRecord(value) || !Array.isArray(value.layers)) return null
  const layers: NetworkSpec['layers'] = []
  for (const item of value.layers.slice(0, 6)) {
    if (!isRecord(item)) continue
    const size = num(item.size)
    if (size === null || size < 1) continue
    layers.push({ name: text(item.name, 24) || `Layer ${layers.length + 1}`, size: Math.round(size) })
  }
  return layers.length >= 2 ? { layers } : null
}

function cards(value: unknown): CardsSpec | null {
  const list = Array.isArray(value) ? value : isRecord(value) && Array.isArray(value.items) ? value.items : null
  if (!list) return null
  const items: CardsSpec['items'] = []
  for (const item of list.slice(0, 8)) {
    if (typeof item === 'string' && item.trim()) items.push({ title: '', text: item.trim().slice(0, 300) })
    else if (isRecord(item)) {
      const title = text(item.title, 80)
      const body = text(item.text ?? item.description, 300)
      if (title || body) items.push({ title, text: body })
    }
  }
  return items.length ? { items } : null
}

/**
 * Turn anything (a saved visual, or the tutor's JSON) into a Visual, or return null.
 * Accepts the flat shape the backend sends: { kind, title, mermaid | chart | network | cards }.
 */
export function validateVisual(value: unknown): Visual | null {
  if (!isRecord(value)) return null
  const title = text(value.title, 120)
  const kind = value.kind
  if (kind === 'mermaid') {
    const source = typeof value.source === 'string' ? value.source : typeof value.mermaid === 'string' ? value.mermaid : ''
    const clean = source.replace(/^\s*```(?:mermaid)?\s*|\s*```\s*$/g, '').trim()
    if (checkMermaid(clean)) return null
    return { kind, title, source: clean }
  }
  if (kind === 'chart') {
    const spec = chart(value.chart ?? value.spec ?? value)
    return spec ? { kind, title, chart: spec } : null
  }
  if (kind === 'network') {
    const spec = network(value.network ?? value)
    return spec ? { kind, title, network: spec } : null
  }
  if (kind === 'cards' || kind === 'summary') {
    const spec = cards(value.cards ?? value.items)
    return spec ? { kind: 'cards', title, cards: spec } : null
  }
  return null
}

/** Plain-text version of a visual, for saving into notes and for follow-up questions. */
export function visualAsText(visual: Visual): string {
  const head = visual.title ? `${visual.title}\n` : ''
  if (visual.kind === 'mermaid') return `${head}${visual.source}`
  if (visual.kind === 'chart') {
    return (
      head +
      visual.chart.series
        .map((s) => `${s.name}: ` + s.points.map(([x, y]) => `(${x}, ${y})`).join(' '))
        .join('\n')
    )
  }
  if (visual.kind === 'network') return head + visual.network.layers.map((l) => `${l.name}: ${l.size}`).join(' -> ')
  return head + visual.cards.items.map((c) => `- ${c.title ? `**${c.title}**: ` : ''}${c.text}`).join('\n')
}
