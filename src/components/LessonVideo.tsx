import { useEffect, useRef, useState } from 'react'
import type { Resource } from '../data/curriculum'
import { youtubeEmbed, youtubeId, youtubePoster } from '../data/youtube'
import { notePreview, wordCount } from '../store/storage'
import { useStore } from '../store/storeContext'
import { CodeAlong } from './CodeAlong'
import { PlayIcon } from './icons'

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
    <div className="relative aspect-video overflow-hidden rounded-xl bg-[#1d2b29]">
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
            <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-[#1d2b29] shadow">
              <PlayIcon width={22} height={22} />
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
        className="w-full resize-y rounded-xl border border-line bg-surface px-3 py-2 text-base leading-relaxed outline-none focus:border-brand"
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
  const buttonClass = (open: boolean) =>
    `h-9 rounded-full px-3 text-sm font-semibold ${open ? 'bg-brand text-white' : 'border border-line bg-surface text-ink'}`

  return (
    <section className="space-y-2" aria-label={resource.title}>
      <VideoPlayer videoId={videoId} title={resource.title} />
      <h3 className="text-[16px] font-semibold leading-snug">{resource.title}</h3>
      <p className="text-sm text-muted">
        {resource.author}
        {resource.duration ? ` · ${resource.duration}` : ''}
        {` · ${difficultyLabel[resource.difficulty]}`}
      </p>
      <p className="text-[15px] leading-relaxed">{resource.description}</p>
      <p>
        <a href={resource.url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-brand-ink">
          Open on YouTube
        </a>
      </p>
      <div className="flex flex-wrap gap-2" role="group" aria-label={`${resource.title} tools`}>
        <button
          type="button"
          aria-expanded={panel === 'notes'}
          onClick={() => onToggle('notes')}
          className={buttonClass(panel === 'notes')}
        >
          My notes
        </button>
        <button
          type="button"
          aria-expanded={panel === 'code'}
          onClick={() => onToggle('code')}
          className={buttonClass(panel === 'code')}
        >
          Code along
        </button>
      </div>
      {panel === null && preview && <p className="truncate text-sm text-muted">{preview}</p>}
      {panel === 'notes' && <NotesEditor resourceId={resource.id} />}
      {panel === 'code' && <CodeAlong resourceId={resource.id} />}
    </section>
  )
}
