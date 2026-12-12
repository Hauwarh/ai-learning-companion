/**
 * Colour Python the same way the Code tab does.
 *
 * Lezer splits the text into tokens. HighlightStyle, the same one the editor
 * mounts, turns those tokens into CSS classes. Lesson samples use highlightTree
 * so they are not a second editor. Built-in names get one extra class, because
 * the Python grammar tags len() like any other call.
 */
import { pythonLanguage } from '@codemirror/lang-python'
import { HighlightStyle, syntaxTree } from '@codemirror/language'
import { highlightTree, tags } from '@lezer/highlight'
import { RangeSetBuilder, type Extension } from '@codemirror/state'
import { Decoration, EditorView, ViewPlugin, type DecorationSet, type ViewUpdate } from '@codemirror/view'
import { StyleModule } from 'style-mod'

/** Names Python itself provides. print is included; it is an ordinary call in this grammar. */
export const PYTHON_BUILTINS = new Set([
  'abs',
  'all',
  'any',
  'ascii',
  'bin',
  'bool',
  'breakpoint',
  'bytearray',
  'bytes',
  'callable',
  'chr',
  'classmethod',
  'compile',
  'complex',
  'delattr',
  'dict',
  'dir',
  'divmod',
  'enumerate',
  'eval',
  'exec',
  'filter',
  'float',
  'format',
  'frozenset',
  'getattr',
  'globals',
  'hasattr',
  'hash',
  'help',
  'hex',
  'id',
  'input',
  'int',
  'isinstance',
  'issubclass',
  'iter',
  'len',
  'list',
  'locals',
  'map',
  'max',
  'memoryview',
  'min',
  'next',
  'object',
  'oct',
  'open',
  'ord',
  'pow',
  'print',
  'property',
  'range',
  'repr',
  'reversed',
  'round',
  'set',
  'setattr',
  'slice',
  'sorted',
  'staticmethod',
  'str',
  'sum',
  'super',
  'tuple',
  'type',
  'vars',
  'zip',
])

/**
 * One notebook palette for lesson samples and the editor, in light and dark.
 * The sheet behind the code stays navy, so these colours do not change with the page theme.
 */
export const notebookHighlightStyle = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.definitionKeyword, tags.moduleKeyword, tags.self], color: '#FFA8CF' },
  {
    tag: [
      tags.function(tags.variableName),
      tags.function(tags.propertyName),
      tags.definition(tags.function(tags.variableName)),
      tags.className,
      tags.typeName,
    ],
    color: '#FFD866',
  },
  { tag: [tags.string, tags.special(tags.string), tags.regexp], color: '#9BE3A6' },
  { tag: [tags.number, tags.bool, tags.null, tags.atom], color: '#86CEFB' },
  { tag: [tags.comment, tags.lineComment, tags.blockComment, tags.docComment], color: '#93A3C6', fontStyle: 'italic' },
  { tag: [tags.operator, tags.arithmeticOperator, tags.compareOperator, tags.logicOperator], color: '#C5CEE3' },
  { tag: [tags.punctuation, tags.bracket, tags.separator, tags.paren, tags.squareBracket, tags.brace], color: '#AEB9D3' },
  { tag: [tags.variableName, tags.propertyName, tags.attributeName], color: '#E6EAF2' },
])

export interface PythonSpan {
  text: string
  className: string
}

let stylesMounted = false

function mountHighlightStyles() {
  if (stylesMounted || typeof document === 'undefined') return
  const modules = [notebookHighlightStyle.module].filter((item) => item != null)
  if (modules.length > 0) StyleModule.mount(document, modules)
  stylesMounted = true
}

function builtinRanges(code: string): Array<[number, number]> {
  const tree = pythonLanguage.parser.parse(code)
  const ranges: Array<[number, number]> = []
  tree.iterate({
    enter(node) {
      if (node.name !== 'VariableName') return
      const parent = node.node.parent
      if (!parent || parent.name !== 'CallExpression' || parent.from !== node.from) return
      const text = code.slice(node.from, node.to)
      if (PYTHON_BUILTINS.has(text)) ranges.push([node.from, node.to])
    },
  })
  return ranges
}

/** Static colours for a lesson sample. The palette matches the Code tab. */
export function highlightPython(code: string): PythonSpan[] {
  mountHighlightStyles()
  const highlighter = notebookHighlightStyle
  const tree = pythonLanguage.parser.parse(code)
  const ranges = builtinRanges(code)
  const spans: PythonSpan[] = []
  let pos = 0
  highlightTree(tree, highlighter, (from, to, classes) => {
    if (from > pos) spans.push({ text: code.slice(pos, from), className: '' })
    const builtin = ranges.some(([start, end]) => start === from && end === to)
    spans.push({ text: code.slice(from, to), className: builtin ? 'py-builtin' : classes })
    pos = to
  })
  if (pos < code.length) spans.push({ text: code.slice(pos), className: '' })
  return spans
}

const builtinMark = Decoration.mark({ class: 'py-builtin' })

function builtinDecorations(view: EditorView): DecorationSet {
  const builder = new RangeSetBuilder<Decoration>()
  syntaxTree(view.state).iterate({
    enter(node) {
      if (node.name !== 'VariableName') return
      const parent = node.node.parent
      if (!parent || parent.name !== 'CallExpression' || parent.from !== node.from) return
      const text = view.state.sliceDoc(node.from, node.to)
      if (!PYTHON_BUILTINS.has(text)) return
      builder.add(node.from, node.to, builtinMark)
    },
  })
  return builder.finish()
}

/** Marks built-in calls in the editor, using the same names as lesson samples. */
export const builtinHighlight: Extension = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet
    constructor(view: EditorView) {
      this.decorations = builtinDecorations(view)
    }
    update(update: ViewUpdate) {
      if (update.docChanged || update.viewportChanged) this.decorations = builtinDecorations(update.view)
    }
  },
  { decorations: (plugin) => plugin.decorations },
)
