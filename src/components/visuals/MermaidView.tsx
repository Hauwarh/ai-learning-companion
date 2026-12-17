import { useEffect, useId, useState } from 'react'
import { checkMermaid } from '../../visual/spec'

let counter = 0

/** Follows the dark class on <html>, which the store sets from the theme choice. */
function useIsDark(): boolean {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  useEffect(() => {
    const observer = new MutationObserver(() => setDark(document.documentElement.classList.contains('dark')))
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])
  return dark
}

function themeVars(dark: boolean) {
  return dark
    ? {
        background: '#1c2436',
        primaryColor: '#2a3352',
        primaryTextColor: '#e8ecf6',
        primaryBorderColor: '#a9b8ff',
        secondaryColor: '#4a4222',
        tertiaryColor: '#4a2c3c',
        lineColor: '#b7c0d8',
        textColor: '#e8ecf6',
        edgeLabelBackground: '#1c2436',
        clusterBkg: '#232c40',
        clusterBorder: '#343e58',
        fontFamily: 'Instrument Sans Variable, Instrument Sans, sans-serif',
      }
    : {
        background: '#ffffff',
        primaryColor: '#eef0f8',
        primaryTextColor: '#1c2033',
        primaryBorderColor: '#232c6b',
        secondaryColor: '#fff3c4',
        tertiaryColor: '#fde0ea',
        lineColor: '#5b6180',
        textColor: '#1c2033',
        edgeLabelBackground: '#ffffff',
        clusterBkg: '#fcfcfa',
        clusterBorder: '#e6e9f0',
        fontFamily: 'Instrument Sans Variable, Instrument Sans, sans-serif',
      }
}

/**
 * Draws a Mermaid flowchart. Mermaid is a big library, so it is only downloaded
 * when a diagram is actually shown (a dynamic import).
 */
export function MermaidView({ source }: { source: string }) {
  const dark = useIsDark()
  const reactId = useId().replace(/[^a-zA-Z0-9]/g, '')
  const [svg, setSvg] = useState('')
  const [error, setError] = useState<string | null>(() => checkMermaid(source))

  useEffect(() => {
    const problem = checkMermaid(source)
    if (problem) {
      setError(problem)
      setSvg('')
      return
    }
    let cancelled = false
    setError(null)
    ;(async () => {
      try {
        const mermaid = (await import('mermaid')).default
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',

          theme: 'base',
          themeVariables: { ...themeVars(dark), fontSize: '15px' },
          flowchart: { useMaxWidth: true, curve: 'basis', padding: 8 },
          suppressErrorRendering: true,
        })
        const ok = await mermaid.parse(source, { suppressErrors: true })
        if (!ok) throw new Error('parse')
        const result = await mermaid.render(`mmd${reactId}${counter++}`, source)
        if (!cancelled) setSvg(result.svg)
      } catch {
        if (!cancelled) {
          setSvg('')
          setError('This diagram could not be drawn. Its text is shown below instead.')
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [source, dark, reactId])

  if (error) {
    return (
      <div role="note" className="rounded-xl border border-dashed border-line bg-canvas p-3">
        <p className="text-[14px] font-semibold text-heading">{error}</p>
        <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-[12.5px] text-muted">{source}</pre>
      </div>
    )
  }
  if (!svg) return <p className="py-4 text-center text-[14px] text-muted">Drawing the diagram…</p>
  // The SVG comes from Mermaid with securityLevel 'strict', which strips scripts and links.
  return <div className="mermaid-box overflow-x-auto" dangerouslySetInnerHTML={{ __html: svg }} />
}
