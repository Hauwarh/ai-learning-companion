import { Fragment, type ReactNode } from 'react'
import { lazy, Suspense } from 'react'
import { CodeSample } from './LessonProse'

const MermaidView = lazy(() => import('./visuals/MermaidView').then((m) => ({ default: m.MermaidView })))

/**
 * Shows the small amount of Markdown the tutor writes: paragraphs, ### headings, bullet and
 * numbered lists, **bold**, *italic*, `inline code` and fenced code blocks.
 * Nothing here uses innerHTML, so text from the AI can never add HTML to the page.
 */

type Block =
  | { type: 'p'; text: string }
  | { type: 'h'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'code'; code: string; language: string }

const BULLET = /^\s*[-*•]\s+(.*)$/
const NUMBERED = /^\s*\d+[.)]\s+(.*)$/
const HEADING = /^\s{0,3}#{1,6}\s+(.*)$/

export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = []
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  let paragraph: string[] = []
  const flush = () => {
    if (paragraph.length) blocks.push({ type: 'p', text: paragraph.join(' ') })
    paragraph = []
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const fence = /^\s*```\s*([\w+-]*)\s*$/.exec(line)
    if (fence) {
      flush()
      const code: string[] = []
      i++
      // A fence that is still open (the answer is streaming) shows what has arrived so far.
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) code.push(lines[i++])
      const text = code.join('\n').replace(/\s+$/, '')
      if (text) blocks.push({ type: 'code', code: text, language: fence[1].toLowerCase() })
      continue
    }
    if (!line.trim()) {
      flush()
      continue
    }
    const heading = HEADING.exec(line)
    if (heading) {
      flush()
      blocks.push({ type: 'h', text: heading[1] })
      continue
    }
    const bullet = BULLET.exec(line)
    const numbered = NUMBERED.exec(line)
    if (bullet || numbered) {
      flush()
      const kind = bullet ? 'ul' : 'ol'
      const last = blocks.at(-1)
      const item = (bullet ?? numbered)![1]
      if (last && last.type === kind) last.items.push(item)
      else blocks.push({ type: kind, items: [item] })
      continue
    }
    // A wrapped line that belongs to the list item above it.
    const last = blocks.at(-1)
    if (paragraph.length === 0 && last && (last.type === 'ul' || last.type === 'ol') && /^\s{2,}\S/.test(line)) {
      last.items[last.items.length - 1] += ' ' + line.trim()
      continue
    }
    paragraph.push(line.trim())
  }
  flush()
  return blocks
}

const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/g

function inline(text: string): ReactNode {
  return text.split(INLINE).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={index} className="font-[650] text-heading">{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={index} className="rounded bg-brand-soft px-1 py-0.5 font-mono text-[0.88em] text-brand-ink">
          {part.slice(1, -1)}
        </code>
      )
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <em key={index}>{part.slice(1, -1)}</em>
    return <Fragment key={index}>{part}</Fragment>
  })
}

export function Markdown({ source }: { source: string }) {
  const blocks = parseMarkdown(source)
  return (
    <div className="space-y-3 text-[15px] leading-relaxed text-[#333852] dark:text-ink">
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'code':
            // V0.5: a mermaid block in a tutor answer is drawn as a flowchart.
            if (block.language === 'mermaid') {
              return (
                <Suspense key={index} fallback={<p className="text-[14px] text-muted">Drawing the diagram…</p>}>
                  <div className="rounded-[12px] border border-line bg-surface p-3">
                    <MermaidView source={block.code} />
                  </div>
                </Suspense>
              )
            }
            return <CodeSample key={index} code={block.code} language={block.language} />
          case 'h':
            return (
              <h4 key={index} className="kicker pt-1">
                {inline(block.text)}
              </h4>
            )
          case 'ul':
            return (
              <ul key={index} className="list-disc space-y-1.5 pl-5">
                {block.items.map((item, i) => (
                  <li key={i}>{inline(item)}</li>
                ))}
              </ul>
            )
          case 'ol':
            return (
              <ol key={index} className="list-decimal space-y-1.5 pl-5">
                {block.items.map((item, i) => (
                  <li key={i}>{inline(item)}</li>
                ))}
              </ol>
            )
          default:
            return <p key={index}>{inline(block.text)}</p>
        }
      })}
    </div>
  )
}
