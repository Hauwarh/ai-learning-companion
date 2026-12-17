import { Component, lazy, Suspense, type ReactNode } from 'react'
import type { Visual } from '../../visual/spec'
import { ChartView } from './ChartView'
import { NetworkView } from './NetworkView'

const MermaidView = lazy(() => import('./MermaidView').then((m) => ({ default: m.MermaidView })))

/** Catches any drawing error so one bad visual never blanks the page. */
class VisualBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

const KIND_LABEL: Record<Visual['kind'], string> = {
  mermaid: 'Flowchart',
  chart: 'Graph',
  network: 'Neural network',
  cards: 'Summary',
}

function Body({ visual }: { visual: Visual }) {
  const label = visual.title || KIND_LABEL[visual.kind]
  switch (visual.kind) {
    case 'mermaid':
      return (
        <Suspense fallback={<p className="py-4 text-center text-[14px] text-muted">Drawing the diagram…</p>}>
          <MermaidView source={visual.source} />
        </Suspense>
      )
    case 'chart':
      return <ChartView chart={visual.chart} label={label} />
    case 'network':
      return <NetworkView network={visual.network} label={label} />
    case 'cards':
      return (
        <ol className="grid gap-2">
          {visual.cards.items.map((item, i) => (
            <li key={i} className="rounded-xl border border-line bg-canvas px-3 py-2.5">
              <div className="flex gap-2.5">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#FFF3C4] text-[12.5px] font-[700] text-[#5A4A0E]">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  {item.title && <p className="text-[15px] font-[650] text-heading">{item.title}</p>}
                  {item.text && <p className="text-[14.5px] leading-relaxed">{item.text}</p>}
                </div>
              </div>
            </li>
          ))}
        </ol>
      )
  }
}

/** A visual on a paper card: small label, title, the drawing, and optional buttons under it. */
export function VisualCard({ visual, actions, framed = true }: { visual: Visual; actions?: ReactNode; framed?: boolean }) {
  const fallback = (
    <p role="note" className="rounded-xl border border-dashed border-line p-3 text-[14px] text-muted">
      This visual could not be drawn. The explanation above still stands.
    </p>
  )
  return (
    <figure className={`m-0 ${framed ? 'rounded-[12px] border border-line bg-surface p-3' : ''}`}>
      <figcaption className="mb-2 flex flex-wrap items-baseline gap-x-2">
        <span className="kicker">{KIND_LABEL[visual.kind]}</span>
        {visual.title && <span className="text-[15px] font-[650] text-heading">{visual.title}</span>}
      </figcaption>
      <VisualBoundary fallback={fallback}>
        <Body visual={visual} />
      </VisualBoundary>
      {actions && <div className="mt-3 flex flex-wrap gap-2">{actions}</div>}
    </figure>
  )
}
