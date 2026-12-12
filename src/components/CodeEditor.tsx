import { useEffect, useRef } from 'react'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { indentUnit, syntaxHighlighting } from '@codemirror/language'
import { python } from '@codemirror/lang-python'
import { Compartment, EditorState, type Extension } from '@codemirror/state'
import { EditorView, drawSelection, highlightActiveLine, keymap, lineNumbers } from '@codemirror/view'
import { builtinHighlight, notebookHighlightStyle } from '../highlight/python'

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

function editorChrome(): Extension {
  return EditorView.theme(
    {
      '&': {
        height: '100%',
        fontSize: '13px',
        backgroundColor: '#14213D',
        color: '#E6EAF2',
      },
      '.cm-scroller': {
        fontFamily: '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace',
        lineHeight: '22px',
      },
      '.cm-content': { padding: '12px 0 14px' },
      '.cm-gutters': {
        backgroundColor: '#14213D',
        color: '#7C8DB3',
        border: 'none',
      },
      '.cm-lineNumbers .cm-gutterElement': { padding: '0 12px 0 4px', minWidth: '2.4em' },
      '.cm-activeLine': { backgroundColor: 'rgba(255,255,255,0.04)' },
      '.cm-activeLineGutter': { backgroundColor: 'transparent', color: '#E6EAF2' },
      '.cm-line': { padding: '0 12px 0 0' },
      '.cm-cursor, .cm-dropCursor': { borderLeftColor: '#FFE27A' },
      '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground': { backgroundColor: '#345080' },
      '.cm-selectionBackground': { backgroundColor: '#2E4470' },
      '&.cm-focused': { outline: 'none' },
    },
    { dark: true },
  )
}

function highlighting(): Extension {
  return [syntaxHighlighting(notebookHighlightStyle, { fallback: true }), editorChrome()]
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
          themeRef.current.of(highlighting()),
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
    view.dispatch({ effects: themeRef.current.reconfigure(highlighting()) })
  }, [dark])

  return <div ref={parentRef} className="h-full overflow-hidden" data-page-theme={dark ? 'dark' : 'light'} />
}
