import type { CSSProperties } from 'react'

/** A short burst when today's plan is finished. CSS only, so it stays light on a phone. */
const pieces = Array.from({ length: 14 }, (_, index) => ({
  id: index,
  left: `${8 + ((index * 37) % 84)}%`,
  delay: `${(index % 7) * 0.04}s`,
  dx: `${((index % 5) - 2) * 28}px`,
  color: ['#2f6f68', '#c98a2b', '#e7f3f0', '#3f948b', '#245750'][index % 5],
}))

export function Confetti({ show }: { show: boolean }) {
  if (!show) return null
  return (
    <div aria-hidden="true">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className="confetti-piece"
          style={
            {
              left: piece.left,
              backgroundColor: piece.color,
              animationDelay: piece.delay,
              '--dx': piece.dx,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
