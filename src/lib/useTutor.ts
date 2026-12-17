import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, OFFLINE_MESSAGE, streamTutor, type TutorRequest } from './api'
import { buildContext } from './tutorContext'
import { useStore } from '../store/storeContext'
import type { ChatMessage, TutorLevel } from '../store/storage'

function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
}

export interface SendOptions {
  mode?: TutorRequest['mode']
  level?: TutorLevel
  /** Retry: the question is already in the chat, so do not add it again. */
  alreadyInChat?: boolean
}

export interface TutorFailure {
  kind: 'offline' | 'busy' | 'server'
  message: string
}

/**
 * Sends a question to the tutor and streams the answer.
 * The question is saved in the chat straight away. The answer is saved when it is complete.
 */
export function useTutor() {
  const { state, addChatMessages } = useStore()
  const latest = useRef(state)
  useEffect(() => {
    latest.current = state
  }, [state])

  const [busy, setBusy] = useState(false)
  const [waking, setWaking] = useState(false)
  const [streaming, setStreaming] = useState('')
  const [failure, setFailure] = useState<TutorFailure | null>(null)
  const controller = useRef<AbortController | null>(null)
  const lastAsk = useRef<{ message: string; options: SendOptions } | null>(null)

  useEffect(() => () => controller.current?.abort(), [])

  /** Returns the finished answer, or null if it failed. */
  const send = useCallback(
    async (message: string, options: SendOptions = {}): Promise<string | null> => {
      const text = message.trim().slice(0, 2000)
      if (!text) return null
      const current = latest.current
      const level = options.level ?? current.tutorLevel
      const mode = options.mode ?? 'chat'
      lastAsk.current = { message: text, options: { ...options, level } }

      // Chat so far, not counting the question being asked now.
      let before = current.tutorChats
      if (options.alreadyInChat && before.at(-1)?.role === 'user' && before.at(-1)?.text === text) before = before.slice(0, -1)
      const history = before.slice(-10).map((item) => ({ role: item.role, text: item.text.slice(0, 4000) }))

      if (!options.alreadyInChat) {
        addChatMessages([{ id: newId(), role: 'user', text, at: new Date().toISOString() }])
      }
      setFailure(null)
      setStreaming('')
      setBusy(true)
      setWaking(false)
      const sleepy = window.setTimeout(() => setWaking(true), 6000)
      controller.current?.abort()
      const abort = new AbortController()
      controller.current = abort
      try {
        const answer = (
          await streamTutor(
            { message: text, level, mode, history, context: buildContext(current) },
            (soFar) => {
              setWaking(false)
              setStreaming(soFar)
            },
            abort.signal,
          )
        ).trim()
        if (!answer) throw new ApiError('server', 'The tutor sent an empty answer. Please try again.')
        const reply: ChatMessage = { id: newId(), role: 'tutor', text: answer, at: new Date().toISOString(), level }
        addChatMessages([reply])
        return answer
      } catch (error) {
        if (abort.signal.aborted) return null
        if (error instanceof ApiError) setFailure({ kind: error.kind, message: error.message })
        else setFailure({ kind: 'offline', message: OFFLINE_MESSAGE })
        return null
      } finally {
        window.clearTimeout(sleepy)
        if (controller.current === abort) {
          setBusy(false)
          setWaking(false)
          setStreaming('')
        }
      }
    },
    [addChatMessages],
  )

  const retry = useCallback(() => {
    const ask = lastAsk.current
    if (ask) void send(ask.message, { ...ask.options, alreadyInChat: true })
  }, [send])

  const dismissFailure = useCallback(() => setFailure(null), [])

  return { send, retry, busy, waking, streaming, failure, dismissFailure }
}
