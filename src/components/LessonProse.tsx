import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { parseExplanation } from '../data/explanation'
import { highlightPython, type PythonSpan } from '../highlight/python'
import { SCRATCH_ID } from '../data/exercises'
import { useStore } from '../store/storeContext'
import { CodeFrame } from './CodeFrame'
import { CheckIcon, CodeIcon, CopyIcon } from './icons'

function isPython(language: string): boolean {
  return language === '' || language === 'python' || language === 'py'
}

function toLines(code: string, spans: PythonSpan[]): PythonSpan[][] {
  const lines: PythonSpan[][] = [[]]
  const push = (text: string, className: string) => {
    const parts = text.split('\n')
    parts.forEach((part, index) => {
      if (index > 0) lines.push([])
      if (part.length > 0) lines[lines.length - 1].push({ text: part, className })
    })
  }
  if (spans.length === 0) push(code, '')
  else for (const span of spans) push(span.text, span.className)
  return lines
}

export function CodeSample({ code, language }: { code: string; language: string }) {
  const navigate = useNavigate()
  const { setCodeSession } = useStore()
  const python = isPython(language)
  const spans = useMemo(() => highlightPython(code), [code])
  const lines = useMemo(() => toLines(code, spans), [code, spans])
  const [copied, setCopied] = useState(false)
  const filename = `${python ? 'python' : language || 'snippet'}.py`.replace(/\.py\.py$/, '.py')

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
    <CodeFrame
      filename={filename}
      actions={
        <>
          <button type="button" onClick={() => void copy()} className="nb-ib" aria-label={copied ? 'Copied' : 'Copy code'}>
            {copied ? <CheckIcon width={15} height={15} /> : <CopyIcon width={15} height={15} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          {python && (
            <button type="button" onClick={openInSession} className="nb-ib" aria-label="Open in code session">
              <CodeIcon width={15} height={15} />
              Open in Code
            </button>
          )}
        </>
      }
    >
      <pre className="lesson-code nb-code-lines">
        {lines.map((line, index) => (
          <div className="ln" key={index}>
            <span className="n">{index + 1}</span>
            <span className="c">
              {line.length === 0
                ? ' '
                : line.map((span, spanIndex) =>
                    span.className ? (
                      <span key={spanIndex} className={span.className}>
                        {span.text}
                      </span>
                    ) : (
                      <span key={spanIndex}>{span.text}</span>
                    ),
                  )}
            </span>
          </div>
        ))}
      </pre>
      <p className="sr-only" role="status">
        {copied ? 'Copied' : ''}
      </p>
    </CodeFrame>
  )
}

/** Renders a lesson explanation: paragraphs, a bullet list, and Python samples. */
export function LessonProse({ source }: { source: string }) {
  const blocks = parseExplanation(source)
  return (
    <div className="space-y-4 text-[15px] leading-relaxed text-[#333852] dark:text-ink">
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
