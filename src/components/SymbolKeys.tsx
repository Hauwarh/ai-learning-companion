const SYMBOLS: { label: string; text: string; cursorBack?: number; aria: string }[] = [
  { label: 'Tab', text: '    ', aria: 'Insert indent' },
  { label: ':', text: ':', aria: 'Insert colon' },
  { label: '( )', text: '()', cursorBack: 1, aria: 'Insert parentheses' },
  { label: '[ ]', text: '[]', cursorBack: 1, aria: 'Insert brackets' },
  { label: '{ }', text: '{}', cursorBack: 1, aria: 'Insert braces' },
  { label: '"', text: '"', aria: 'Insert double quote' },
  { label: "'", text: "'", aria: 'Insert quote' },
  { label: '=', text: '=', aria: 'Insert equals' },
  { label: '#', text: '#', aria: 'Insert comment mark' },
]

/** The symbol row from the Code screen, for a phone keyboard. */
export function SymbolKeys({ onInsert }: { onInsert: (text: string, cursorBack?: number) => void }) {
  return (
    <div className="flex gap-1.5 overflow-x-auto pb-1" role="toolbar" aria-label="Symbol keys">
      {SYMBOLS.map((key) => (
        <button
          key={key.label}
          type="button"
          aria-label={key.aria}
          onPointerDown={(event) => event.preventDefault()}
          onClick={() => onInsert(key.text, key.cursorBack ?? 0)}
          className="h-11 min-w-11 shrink-0 rounded-lg border border-line bg-canvas px-2.5 font-mono text-base text-ink"
        >
          {key.label}
        </button>
      ))}
    </div>
  )
}
