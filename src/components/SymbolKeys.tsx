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
          className="h-9 min-w-9 shrink-0 rounded-[9px] border border-[#E1E4EE] bg-surface px-2 font-mono text-[14px] text-brand shadow-[0_1px_0_#E1E4EE] dark:border-line dark:text-brand-ink dark:shadow-none"
        >
          {key.label}
        </button>
      ))}
    </div>
  )
}
