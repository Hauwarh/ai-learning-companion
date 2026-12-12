import { useState } from 'react'
import { localDateISO } from '../store/storage'
import { CheckIcon } from './icons'

const LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

/**
 * Seven day markers for the current week.
 * Studied days are soft green with a check. Today has a navy outline.
 * A missed day stays empty. It is never red.
 */
export function WeekStreak({
  studyDates,
  streak,
  showCaption = true,
}: {
  studyDates: string[]
  streak: number
  showCaption?: boolean
}) {
  const [today] = useState(() => localDateISO())
  const [week] = useState(() => {
    const now = new Date()
    const weekday = now.getDay()
    const mondayOffset = weekday === 0 ? -6 : 1 - weekday
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + mondayOffset + index)
      return { iso: localDateISO(date), label: LABELS[index] }
    })
  })
  const days = week.map((day) => ({
    ...day,
    studied: studyDates.includes(day.iso),
    isToday: day.iso === today,
  }))

  const caption =
    streak === 1 ? '1 day in a row' : streak > 1 ? `${streak} days in a row` : ''

  return (
    <section className="paper px-4 py-3.5" aria-label="Streak">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[16px] font-[650] tracking-tight text-heading">Streak</h2>
        {showCaption && caption ? (
          <p className="hand streak-note">{caption}</p>
        ) : (
          <p className="text-sm text-muted">Start a streak today</p>
        )}
      </div>
      <div className="mt-3 flex justify-between">
        {days.map((day) => {
          const done = day.studied && !day.isToday
          const todayDone = day.isToday && day.studied
          return (
            <div key={day.iso} className="flex flex-col items-center gap-1.5">
              <div
                className={[
                  'grid h-[34px] w-[34px] place-items-center rounded-[9px]',
                  done || todayDone ? 'bg-[#DDF3DF] text-[#1B6533]' : '',
                  day.isToday ? 'border-2 border-[#232C6B] dark:border-[#D5DEFB]' : '',
                  !day.studied && !day.isToday ? 'border border-[#D9DDE8] bg-[#FAFBFD] dark:border-line dark:bg-canvas' : '',
                  day.isToday && !day.studied ? 'bg-surface' : '',
                ].join(' ')}
              >
                {done || todayDone ? (
                  <CheckIcon width={18} height={18} strokeWidth={3} />
                ) : day.isToday ? (
                  <span className="block h-2 w-2 rounded-full bg-[#232C6B] dark:bg-[#D5DEFB]" />
                ) : null}
              </div>
              <span className={`text-[11.5px] font-semibold ${day.isToday ? 'font-bold text-brand dark:text-ink' : 'text-muted'}`}>
                {day.label}
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
