import { useEffect, useRef, useState } from 'react'
import type { Resource } from '../data/curriculum'
import { youtubeEmbed, youtubeId, youtubePoster } from '../data/youtube'
import { notePreview, wordCount } from '../store/storage'
import { useStore } from '../store/storeContext'
import { CodeAlong } from './CodeAlong'
import { CodeIcon, PenIcon, PlayIcon } from './icons'

type Panel = 'notes' | 'code'

const difficultyLabel = { beginner: 'Beginner', intermediate: 'Intermediate' } as const

function editedLabel(iso: string): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

function VideoPlayer({ videoId, title }: { videoId: string; title: string }) {
  const [mode, setMode] = useState<'poster' | 'player' | 'failed'>('poster')
  const [posterOk, setPosterOk] = useState(true)

  return (
    <div className="relative aspect-video overflow-hidden bg-[#1E2A52]">
      {mode === 'poster' && (
        <button type="button" onClick={() => setMode('player')} aria-label={`Play ${title}`} className="absolute inset-0">
          {posterOk && (
            <img
              src={youtubePoster(videoId)}
              alt=""
              className="h-full w-full object-cover"
              onError={() => setPosterOk(false)}
            />
          )}
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid h-[58px] w-[58px] place-items-center rounded-full bg-[#FFE27A] text-[#1C2033] shadow-[0_0_0_7px_rgba(255,226,122,0.22)]">
              <PlayIcon width={24} height={24} />
            </span>
          </span>
        </button>
      )}
      {mode === 'player' && (
        <iframe
          title={title}
          src={youtubeEmbed(videoId)}
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          onError={() => setMode('failed')}
        />
      )}
      {mode === 'failed' && (
        <p className="absolute inset-0 grid place-items-center px-4 text-center text-sm text-white">
          This video could not be played here. Use the YouTube link below.
        </p>
      )}
    </div>
  )
}

function NotesEditor({ resourceId }: { resourceId: string }) {
  const { state, setVideoNote } = useStore()
  const saved = state.videoNotes[resourceId]
  const [text, setText] = useState(saved?.text ?? '')
  const pending = useRef<string | null>(null)
  const timer = useRef<number | null>(null)

  function flush(value: string) {
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = null
    pending.current = null
    setVideoNote(resourceId, value)
  }

  function onChange(value: string) {
    setText(value)
    pending.current = value
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => flush(value), 400)
  }

  useEffect(() => {
    return () => {
      if (pending.current !== null) setVideoNote(resourceId, pending.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resourceId])

  const words = wordCount(text)
  const edited = editedLabel(saved?.editedAt ?? '')

  return (
    <div className="space-y-2">
      <label htmlFor={`notes-${resourceId}`} className="sr-only">
        My notes
      </label>
      <textarea
        id={`notes-${resourceId}`}
        value={text}
        onChange={(event) => onChange(event.target.value)}
        onBlur={() => {
          if (pending.current !== null) flush(text)
        }}
        rows={4}
        placeholder="Plain text. It saves on this phone."
        className="field h-auto py-2"
      />
      <p className="text-sm text-muted">
        {words} {words === 1 ? 'word' : 'words'}
        {edited ? ` · Last edited ${edited}` : ''}
      </p>
      <p className="rounded-xl border border-dashed border-line px-3 py-2 text-sm text-muted">
        AI summary arrives with the tutor (V0.4).
      </p>
    </div>
  )
}

/**
 * A YouTube lesson resource: a still thumbnail until it is tapped, then one
 * quiet row for notes and code. Only one of those panels is open at a time.
 */
export function LessonVideo({
  resource,
  panel,
  onToggle,
}: {
  resource: Resource
  panel: Panel | null
  onToggle: (which: Panel) => void
}) {
  const videoId = youtubeId(resource.url)
  const { state } = useStore()
  if (!videoId) return null
  const note = state.videoNotes[resource.id]
  const preview = note ? notePreview(note.text) : ''
  const toolClass = (open: boolean) =>
    `flex h-11 flex-1 items-center justify-center gap-1.5 text-[14px] font-[650] ${
      open ? 'bg-[#FFE27A] text-[#232C6B]' : 'text-brand dark:text-brand-ink'
    }`

  return (
    <section className="paper overflow-hidden" aria-label={resource.title}>
      <div className="relative">
        <VideoPlayer videoId={videoId} title={resource.title} />
        {resource.duration && (
          <span className="pointer-events-none absolute top-2.5 right-2.5 rounded-md bg-[rgba(10,16,36,0.75)] px-1.5 py-0.5 text-[11.5px] font-semibold text-white">
            {resource.duration}
          </span>
        )}
      </div>
      <div className="px-3.5 pt-3 pb-2">
        <h3 className="text-[16px] leading-snug font-[650] text-heading">{resource.title}</h3>
        <p className="mt-1 text-sm text-muted">
          {resource.author}
          {resource.duration ? ` · ${resource.duration}` : ''}
          {` · ${difficultyLabel[resource.difficulty]}`}
        </p>
        <p className="mt-2 text-[15px] leading-relaxed text-ink">{resource.description}</p>
        <p className="mt-2">
          <a
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-brand-ink"
          >
            Open on YouTube
          </a>
        </p>
      </div>
      <div className="flex items-stretch border-t border-[#EEF0F5] dark:border-line" role="group" aria-label={`${resource.title} tools`}>
        <button type="button" aria-expanded={panel === 'notes'} onClick={() => onToggle('notes')} className={toolClass(panel === 'notes')}>
          <PenIcon width={17} height={17} />
          My notes
        </button>
        <div className="my-2 w-px bg-[#EEF0F5] dark:bg-line" />
        <button type="button" aria-expanded={panel === 'code'} onClick={() => onToggle('code')} className={toolClass(panel === 'code')}>
          <CodeIcon width={17} height={17} />
          Code along
        </button>
      </div>
      {panel === null && preview && <p className="truncate px-3.5 py-2 text-sm text-muted">{preview}</p>}
      {panel === 'notes' && (
        <div className="border-t border-line px-3.5 py-3">
          <NotesEditor resourceId={resource.id} />
        </div>
      )}
      {panel === 'code' && (
        <div className="border-t border-line px-3 py-3">
          <CodeAlong resourceId={resource.id} />
        </div>
      )}
    </section>
  )
}
