import { useState } from 'react'

export const FADE_MS = 120

const fade = { duration: FADE_MS / 1000 }

interface Preset {
  initial: Record<string, number>
  animate: Record<string, number>
  exit: { opacity: number; y?: number; pointerEvents?: 'none'; transition: { duration: number } }
  transition: { type?: 'spring'; duration?: number; stiffness?: number; damping?: number }
}

/** Props for a panel's card: rises tilted from below on a spring, drops back faster. */
export function panelMotion(reduced: boolean): Preset {
  if (reduced) return { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0, pointerEvents: 'none', transition: fade }, transition: fade }
  return {
    initial: { y: 24, rotate: -1.5, opacity: 0 },
    animate: { y: 0, rotate: 0, opacity: 1 },
    exit: { y: 24, opacity: 0, pointerEvents: 'none', transition: { duration: 0.2 } },
    transition: { type: 'spring', stiffness: 380, damping: 30 },
  }
}

/** Props for the veil behind a panel: opacity only. */
export function veilMotion(reduced: boolean): Preset {
  return { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0, pointerEvents: 'none', transition: { duration: reduced ? fade.duration : 0.2 } }, transition: fade }
}

/** The last non-null value, so a panel keeps its content while it exits. */
export function useSticky<T>(value: T | null): T | null {
  const [last, setLast] = useState(value)
  if (value !== null && value !== last) setLast(value)
  return value ?? last
}
