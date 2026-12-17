import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { moduleById } from '../data/curriculum'
import { projectById } from '../data/projects'
import { useStore } from '../store/storeContext'
import { ArrowLeftIcon, CheckIcon } from '../components/icons'

export function Project() {
  const { id = '' } = useParams()
  const project = projectById(id)
  const { state, setProject } = useStore()
  const saved = state.projects[id] ?? { checks: {}, link: '', done: false }
  const [link, setLink] = useState(saved.link)
  const [linkError, setLinkError] = useState('')

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="page-title">Project not found</h1>
        <Link to="/roadmap" className="mt-4 inline-flex h-12 items-center font-semibold text-brand-ink">Back to My Roadmap</Link>
      </div>
    )
  }
  const module = moduleById(project.moduleId)
  const checked = project.checklist.filter((_, i) => saved.checks[String(i)]).length

  function saveLink() {
    const value = link.trim()
    if (value && !/^https?:\/\//i.test(value)) {
      setLinkError('The link should start with https://')
      return
    }
    setLinkError('')
    setProject(project!.id, { link: value })
  }

  return (
    <article className="mx-auto max-w-3xl space-y-4">
      <header>
        <div className="flex items-center gap-2">
          <Link to="/roadmap" aria-label="Back to My Roadmap" className="-ml-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink">
            <ArrowLeftIcon width={22} height={22} strokeWidth={2} />
          </Link>
          <span className="kicker">Project · {module?.shortTitle}</span>
        </div>
        <h1 className="page-title mt-2">{project.title}</h1>
        <p className="mt-2 text-[15px] leading-relaxed">{project.goal}</p>
      </header>

      <section className="paper p-4 sm:p-5" aria-labelledby="steps">
        <h2 id="steps" className="kicker">Steps</h2>
        <ol className="mt-3 space-y-2.5">
          {project.steps.map((step, i) => (
            <li key={i} className="flex gap-3 text-[15px] leading-relaxed">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#FFF3C4] text-[12.5px] font-[700] text-[#5A4A0E]">{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        {project.codeLessonId && (
          <Link to={'/code/' + project.codeLessonId} className="mt-4 inline-flex h-12 items-center justify-center rounded-[10px] border border-line bg-surface px-4 text-[15px] font-[650] text-brand-ink">
            Open the Code tab to start
          </Link>
        )}
      </section>

      <section className="paper p-4 sm:p-5" aria-labelledby="checklist">
        <h2 id="checklist" className="kicker">Checklist · {checked} of {project.checklist.length}</h2>
        <ul className="mt-2">
          {project.checklist.map((item, i) => {
            const on = Boolean(saved.checks[String(i)])
            return (
              <li key={i}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => setProject(project.id, { checks: { ...saved.checks, [String(i)]: !on } })}
                  className="flex min-h-12 w-full items-center gap-3 text-left text-[15px]"
                >
                  <span className={'grid h-6 w-6 shrink-0 place-items-center rounded-md border ' + (on ? 'border-[#2f8a4c] bg-[#DDF3E3] text-[#1f6b38]' : 'border-line')}>
                    {on && <CheckIcon width={16} height={16} />}
                  </span>
                  <span className={on ? 'text-muted line-through' : ''}>{item}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="paper p-4 sm:p-5" aria-labelledby="my-work">
        <h2 id="my-work" className="kicker">Link to my work</h2>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <label htmlFor="project-link" className="sr-only">Link to your work</label>
          <input id="project-link" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://github.com/…" inputMode="url" className="field h-12 flex-1" />
          <button type="button" onClick={saveLink} className="h-12 rounded-[10px] border border-brand/40 bg-surface px-4 text-[15px] font-[650] text-brand-ink">Save link</button>
        </div>
        {linkError && <p role="alert" className="mt-2 text-sm text-danger">{linkError}</p>}
        {saved.link && !linkError && (
          <a href={saved.link} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-11 items-center break-all font-semibold text-brand-ink underline-offset-2 hover:underline">
            Open my saved work
          </a>
        )}
      </section>

      <button
        type="button"
        onClick={() => setProject(project.id, { done: !saved.done })}
        className={'inline-flex h-12 w-full items-center justify-center gap-2 rounded-[10px] px-5 text-[15px] font-[650] sm:w-auto ' + (saved.done ? 'border border-brand/40 bg-brand-soft text-brand-ink' : 'bg-brand text-white')}
      >
        {saved.done && <CheckIcon width={18} height={18} />}
        {saved.done ? 'Project done' : 'Mark project done'}
      </button>
    </article>
  )
}
