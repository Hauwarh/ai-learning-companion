import { describe, expect, it } from 'vitest'
import { checkMermaid, validateVisual } from '../src/visual/spec'

describe('visual specs', () => {
  it('accepts a flowchart and strips a code fence', () => {
    const v = validateVisual({ kind: 'mermaid', title: 'T', mermaid: '```mermaid\nflowchart TD\n  A --> B\n```' })
    expect(v?.kind).toBe('mermaid')
  })
  it('rejects unsafe or non-flowchart mermaid', () => {
    expect(checkMermaid('sequenceDiagram\n A->>B: hi')).not.toBeNull()
    expect(checkMermaid('flowchart TD\n %%{init: {}}%%\n A-->B')).not.toBeNull()
  })
  it('accepts chart specs from the backend and drops bad points', () => {
    const v = validateVisual({ kind: 'chart', chart: { type: 'line', series: [{ name: 'loss', points: [[0, 1], ['x', 2], [1, 0.5]] }] } })
    expect(v && v.kind === 'chart' && v.chart.series[0].points).toHaveLength(2)
    expect(validateVisual({ kind: 'chart', chart: { series: [] } })).toBeNull()
  })
  it('accepts a network with at least two layers', () => {
    expect(validateVisual({ kind: 'network', layers: [{ name: 'In', size: 3 }, { name: 'Out', size: 1 }] })?.kind).toBe('network')
    expect(validateVisual({ kind: 'network', layers: [{ name: 'In', size: 3 }] })).toBeNull()
  })
  it('rejects unknown kinds', () => {
    expect(validateVisual({ kind: 'image', url: 'x' })).toBeNull()
  })
})
