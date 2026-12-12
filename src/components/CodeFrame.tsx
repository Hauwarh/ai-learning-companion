import type { ReactNode } from 'react'

export function CodeDots() {
  return (
    <span className="nb-dots" aria-hidden="true">
      <i className="bg-[#FFD866]" />
      <i className="bg-[#FFA8CF]" />
      <i className="bg-[#9BE3A6]" />
    </span>
  )
}

/** The navy code sheet: a top bar, then the sample or the editor. */
export function CodeFrame({
  filename,
  actions,
  children,
  className = '',
}: {
  filename: string
  actions?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`nb-code ${className}`}>
      <div className="nb-code-bar">
        <div className="nb-code-fn">
          <CodeDots />
          <span className="truncate">{filename}</span>
        </div>
        {actions ? <div className="nb-code-acts">{actions}</div> : null}
      </div>
      {children}
    </div>
  )
}
