import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { parseExplanation } from '../data/explanation'
import { highlightPython } from '../highlight/python'
import { SCRATCH_ID } from '../data/exercises'
import { useDark } from '../hooks/useDark'
import { useStore } from '../store/storeContext'
import { CheckIcon, CodeIcon, CopyIcon } from './icons'

function isPython(language: string): boolean {
  return language === '' || language === 'python' || language === 'py'
}

function CodeSample({ code, language }: { code: string; language: string }) {
  const navigate = useNavigate()
  const { state, setCodeSession } = useStore()
  const dark = useDark(state.theme)
  const python = isPython(language)
  const spans = useMemo(() => highlightPython(code, dark), [code, dark])
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      const area = document.createElement('textarea')
      area.value = code
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.left = '-9999px'
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  function openInSession() {
    const snippet = code.endsWith('\n') ? code : `${code}\n`
    setCodeSession(SCRATCH_ID, snippet)
    navigate('/code')
  }

  return (
    <div className="relative">
      <div className="absolute top-1.5 right-1.5 flex gap-1">
        <button
          type="button"
          aria-label={copied ? 'Copied' : 'Copy code'}
          onClick={() => void copy()}
          className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-canvas/90 text-muted"
        >
          {copied ? <CheckIcon width={16} height={16} /> : <CopyIcon width={16} height={16} />}
        </button>
        {python && (
          <button
            type="button"
            aria-label="Open in code session"
            onClick={openInSession}
            className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-canvas/90 text-muted"
          >
            <CodeIcon width={16} height={16} />
          </button>
        )}
      </div>
      <pre className="lesson-code overflow-x-auto rounded-xl border border-line bg-surface p-3 pr-20 font-mono text-[13px] leading-relaxed text-ink dark:border-[#21252b] dark:bg-[#282c34] dark:text-[#abb2bf]">
        <code>
          {spans.map((span, index) =>
            span.className ? (
              <span key={index} className={span.className}>
                {span.text}
              </span>
            ) : (
              span.text
            ),
          )}
        </code>
      </pre>
      <p className="sr-only" role="status">
        {copied ? 'Copied' : ''}
      </p>
    </div>
  )
}

/** Renders a lesson explanation: paragraphs, a bullet list, and Python samples. */
export function LessonProse({ source }: { source: string }) {
  const blocks = parseExplanation(source)
  return (
    <div className="space-y-4 text-[16px] leading-relaxed">
      {blocks.map((block, index) => {
        if (block.type === 'code') {
          return <CodeSample key={index} code={block.code} language={block.language} />
        }
        if (block.type === 'list') {
          return (
            <ul key={index} className="list-disc space-y-1.5 pl-5">
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )
        }
        return <p key={index}>{block.text}</p>
      })}
    </div>
  )
}
