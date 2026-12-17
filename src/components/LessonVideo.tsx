import { useEffect, useRef, useState } from 'react'
import type { Resource } from '../data/curriculum'
import { youtubeEmbed, youtubeId, youtubePoster } from '../data/youtube'
import { notePreview, wordCount } from '../store/storage'
import { ApiError, OFFLINE_MESSAGE, summariseVideo } from '../lib/api'
import { useStore } from '../store/storeContext'
import { CodeAlong } from './CodeAlong'
import { CodeIcon, PenIcon, PlayIcon, SparkIcon } from './icons'
import { Markdown } from './Markdown'

export type Panel = 'notes' | 'code' | 'summary'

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


/** "Summarise this video": cached on this phone so the same video is not summarised twice. */
function VideoSummaryPanel({ resource, lessonTitle, lessonText }: { resource: Resource; lessonTitle: string; lessonText: string }) {
  const { state, setVideoSummary, setVideoNote } = useStore()
  const saved = state.videoSummaries[resource.id]
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const videoId = youtubeId(resource.url) ?? ''

  async function run() {
    if (busy) return
    setBusy(true)
    setError('')
    setCopied(false)
    try {
      const text = lessonText
        .split('```')
        .filter((_, i) => i % 2 === 0)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 3000)
      const result = await summariseVideo({
        video_id: videoId,
        title: resource.title.slice(0, 200),
        author: (resource.author ?? '').slice(0, 120),
        description: (resource.description ?? '').slice(0, 800),
        lesson_title: lessonTitle.slice(0, 200),
        lesson_text: text,
      })
      setVideoSummary(resource.id, { text: result.summary, source: result.source, at: new Date().toISOString() })
    } catch (e) {
      setError(e instanceof ApiError ? e.message : OFFLINE_MESSAGE)
    } finally {
      setBusy(false)
    }
  }

  function copyToNotes() {
    if (!saved) return
    const existing = state.videoNotes[resource.id]?.text ?? ''
    const label = saved.source === 'video' ? 'Video summary' : 'Summary from the lesson text (the video itself was not watched)'
    setVideoNote(resource.id, `${existing ? existing.trimEnd() + '\n\n' : ''}${label}:\n${saved.text}`)
    setCopied(true)
  }

  return (
    <div className="space-y-3">
      {!saved && (
        <button
          type="button"
          onClick={() => void run()}
          disabled={busy}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-brand px-4 text-[15px] font-[650] text-white hover:bg-brand-dark disabled:opacity-60 sm:w-auto"
        >
          <SparkIcon width={17} height={17} />
          {busy ? 'Summarising… this can take a minute' : 'Summarise this video'}
        </button>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-line border-l-4 border-l-[#F5CE3E] p-3 text-[14.5px]">
          <p>{error}</p>
          <button type="button" onClick={() => void run()} className="mt-2 h-11 font-semibold text-brand-ink">
            Try again
          </button>
        </div>
      )}
      {saved && (
        <div>
          <p
            className={`mb-2 inline-block rounded-md px-2 py-0.5 text-[12.5px] font-semibold ${
              saved.source === 'video'
                ? 'bg-brand-soft text-brand-ink'
                : 'bg-[#FFF4CC] text-[#5a4600] dark:bg-[#3a3316] dark:text-[#FFE27A]'
            }`}
          >
            {saved.source === 'video'
              ? 'Based on the video'
              : 'Based on the lesson text and the video title, not the video itself'}
          </p>
          <Markdown source={saved.text} />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={copyToNotes} className="min-h-11 rounded-[10px] border border-line px-3 text-[14px] font-semibold text-brand-ink hover:bg-brand-soft">
              {copied ? 'Copied to My notes' : 'Copy into My notes'}
            </button>
            <button type="button" onClick={() => void run()} disabled={busy} className="min-h-11 px-2 text-[14px] font-semibold text-muted">
              {busy ? 'Summarising…' : 'Summarise again'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * A YouTube lesson resource: a still thumbnail until it is tapped, then one
 * quiet row for notes and code. Only one of those panels is open at a time.
 */
export function LessonVideo({
  resource,
  lessonTitle,
  lessonText,
  panel,
  onToggle,
}: {
  resource: Resource
  lessonTitle: string
  lessonText: string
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
        <div className="my-2 w-px bg-[#EEF0F5] dark:bg-line" />
        <button type="button" aria-expanded={panel === 'summary'} onClick={() => onToggle('summary')} className={toolClass(panel === 'summary')}>
          <SparkIcon width={17} height={17} />
          Summary
        </button>
      </div>
      {panel === null && preview && <p className="truncate px-3.5 py-2 text-sm text-muted">{preview}</p>}
      {panel === 'notes' && (
        <div className="border-t border-line px-3.5 py-3">
          <NotesEditor resourceId={resource.id} />
        </div>
      )}
      {panel === 'summary' && (
        <div className="border-t border-line px-3.5 py-3">
          <VideoSummaryPanel resource={resource} lessonTitle={lessonTitle} lessonText={lessonText} />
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
