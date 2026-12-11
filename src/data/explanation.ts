/** Turns a lesson's explanation string into blocks the page can render. No markdown library. */

export type ExplanationBlock =
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'code'; code: string; language: string }

export function parseExplanation(source: string): ExplanationBlock[] {
  const normalised = source.replace(/\r\n/g, '\n').trim()
  if (!normalised) return []

  const blocks: ExplanationBlock[] = []
  const chunks = normalised.split('```')

  chunks.forEach((chunk, index) => {
    if (index % 2 === 1) {
      const fenced = stripLanguageLine(chunk)
      const code = fenced.code.trim()
      if (code) blocks.push({ type: 'code', code, language: fenced.language })
      return
    }
    for (const paragraph of chunk.split(/\n\s*\n/)) {
      const lines = paragraph
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
      if (lines.length === 0) continue
      if (lines.every((line) => line.startsWith('- '))) {
        blocks.push({ type: 'list', items: lines.map((line) => line.slice(2)) })
      } else {
        blocks.push({ type: 'p', text: lines.join(' ') })
      }
    }
  })

  return blocks
}

function stripLanguageLine(chunk: string): { language: string; code: string } {
  const nl = chunk.indexOf('\n')
  if (nl === -1) return { language: '', code: chunk }
  const first = chunk.slice(0, nl).trim()
  if (/^[a-zA-Z0-9_+-]+$/.test(first)) return { language: first.toLowerCase(), code: chunk.slice(nl + 1) }
  return { language: '', code: chunk }
}
