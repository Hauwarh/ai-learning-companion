import { useEffect, useRef } from 'react'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { indentUnit, syntaxHighlighting } from '@codemirror/language'
import { python } from '@codemirror/lang-python'
import { Compartment, EditorState, type Extension } from '@codemirror/state'
import { oneDark } from '@codemirror/theme-one-dark'
import { EditorView, drawSelection, highlightActiveLine, keymap, lineNumbers } from '@codemirror/view'
import { builtinHighlight, lightHighlightStyle } from '../highlight/python'

export interface CodeEditorApi {
  insert: (text: string, cursorBack?: number) => void
  getCode: () => string
}

interface CodeEditorProps {
  initialCode: string
  dark: boolean
  onChange: (code: string) => void
  apiRef: { current: CodeEditorApi | null }
}

function editorChrome(dark: boolean): Extension {
  return EditorView.theme(
    {
      '&': {
        height: '100%',
        fontSize: '16px',
        backgroundColor: dark ? '#282c34' : 'var(--color-surface)',
        color: dark ? '#e6ebf2' : 'var(--color-ink)',
      },
      '.cm-scroller': {
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace',
        lineHeight: '1.5',
      },
      '.cm-content': { padding: '8px 0 16px' },
      '.cm-gutters': {
        backgroundColor: dark ? '#21252b' : 'var(--color-canvas)',
        color: dark ? '#c5cedb' : 'var(--color-muted)',
        borderRight: '1px solid var(--color-line)',
      },
      '.cm-lineNumbers .cm-gutterElement': { padding: '0 8px 0 4px', minWidth: '2.2em' },
      '.cm-activeLine': { backgroundColor: dark ? 'rgba(255,255,255,0.05)' : 'rgba(47,111,104,0.07)' },
      '.cm-activeLineGutter': { backgroundColor: 'transparent', color: dark ? '#ffffff' : 'var(--color-ink)' },
      '.cm-line': { padding: '0 10px' },
      '&.cm-focused': { outline: 'none' },
    },
    { dark },
  )
}

function highlighting(dark: boolean): Extension {
  // oneDark includes its own highlight colours. Light mode uses the same style as lesson samples.
  if (dark) return [oneDark, editorChrome(true)]
  return [syntaxHighlighting(lightHighlightStyle, { fallback: true }), editorChrome(false)]
}

/**
 * Phone-sized CodeMirror editor.
 * Indent is a button, not the Tab key, so a keyboard can still move to Run.
 */
export function CodeEditor({ initialCode, dark, onChange, apiRef }: CodeEditorProps) {
  const parentRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const themeRef = useRef(new Compartment())
  const onChangeRef = useRef(onChange)
  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useEffect(() => {
    const parent = parentRef.current
    if (!parent) return

    const view = new EditorView({
      parent,
      state: EditorState.create({
        doc: initialCode,
        extensions: [
          lineNumbers(),
          highlightActiveLine(),
          drawSelection(),
          history(),
          indentUnit.of('    '),
          EditorState.tabSize.of(4),
          EditorView.lineWrapping,
          keymap.of([...defaultKeymap, ...historyKeymap]),
          python(),
          builtinHighlight,
          themeRef.current.of(highlighting(dark)),
          EditorView.contentAttributes.of({
            'aria-label': 'Python code',
            'aria-multiline': 'true',
          }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) onChangeRef.current(update.state.doc.toString())
          }),
        ],
      }),
    })
    viewRef.current = view
    apiRef.current = {
      getCode() {
        return viewRef.current?.state.doc.toString() ?? initialCode
      },
      insert(text, cursorBack = 0) {
        const current = viewRef.current
        if (!current) return
        const range = current.state.selection.main
        const selected = current.state.sliceDoc(range.from, range.to)
        const insert =
          cursorBack > 0 && selected.length > 0
            ? `${text.slice(0, text.length - cursorBack)}${selected}${text.slice(text.length - cursorBack)}`
            : text
        current.dispatch({
          changes: { from: range.from, to: range.to, insert },
          selection: { anchor: range.from + insert.length - cursorBack },
        })
        current.focus()
      },
    }

    return () => {
      apiRef.current = null
      view.destroy()
      if (viewRef.current === view) viewRef.current = null
    }
    // The parent remounts this component when the exercise changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    view.dispatch({ effects: themeRef.current.reconfigure(highlighting(dark)) })
  }, [dark])

  return <div ref={parentRef} className="h-full overflow-hidden" />
}
