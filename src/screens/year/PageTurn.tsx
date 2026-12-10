import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../../ui/useReducedMotion'

export const TURN_MS = 900
export const REDUCED_MS = 120 // reduced motion: only the room wash fades

/** The click or key release that follows a skipping tap or key must not reach the Age up button underneath. */
function swallowFollowUp() {
  const stop = (e: Event) => {
    e.preventDefault()
    e.stopPropagation()
    off()
  }
  const types = ['click', 'keyup'] as const
  const off = () => {
    clearTimeout(timer)
    for (const t of types) window.removeEventListener(t, stop, true)
  }
  const timer = setTimeout(off, 500)
  for (const t of types) window.addEventListener(t, stop, true)
}

const SCRAPS = Array.from({ length: 24 }, (_, i) => i)

/** A diary page curls over the journal showing the new age while the light runs through one day (the Sunset scroll). A tap or key skips it. Reduced motion shows only a short fade. */
export function PageTurn({ age, newStage, onDone }: { age: number; newStage: boolean; onDone(): void }) {
  const reduced = useReducedMotion()
  const done = useRef(false)
  const finish = useRef(onDone)
  useEffect(() => {
    finish.current = () => {
      if (done.current) return
      done.current = true
      onDone()
    }
  })
  useEffect(() => {
    const timer = setTimeout(() => finish.current(), reduced ? REDUCED_MS : TURN_MS)
    const skip = (e: Event) => {
      if (done.current) return
      e.preventDefault()
      e.stopPropagation()
      swallowFollowUp()
      finish.current()
    }
    window.addEventListener('pointerdown', skip, true)
    window.addEventListener('keydown', skip, true)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('pointerdown', skip, true)
      window.removeEventListener('keydown', skip, true)
    }
  }, [reduced])
  if (reduced) {
    return (
      <div className="turn calm" aria-hidden="true">
        <div className="turn-sky fade" />
      </div>
    )
  }
  return (
    <div className="turn" aria-hidden="true">
      <div className="turn-sky" />
      <div className="leaf">
        <div className="sky" />
        <b>{age}</b>
      </div>
      {newStage && (
        <div className="turn-confetti">
          {SCRAPS.map((i) => (
            <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 6) * 40}ms`, background: `var(--c${i % 4})` }} />
          ))}
        </div>
      )}
    </div>
  )
}
