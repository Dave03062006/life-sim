import { motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { MEDICAL_NOTE } from '../app/name'
import { useApp } from '../app/store'
import { packFor } from '../content'
import { useSettings } from '../engine/settings'
import type { Interest } from '../life/types'
import { panelMotion, veilMotion } from '../ui/motion'
import { useReducedMotion } from '../ui/useReducedMotion'
import { INTEREST_LABEL } from './year/labels'

/** Settings that belong to this device, the current life's romantic interest, and the medical note. */
export function SettingsDialog({ onClose }: { onClose: () => void }) {
  const { relaxed, deskLife, sound, update } = useSettings()
  const reduced = useReducedMotion()
  const life = useApp((s) => s.life)
  const setInterest = useApp((s) => s.setInterest)
  const ref = useRef<HTMLDivElement>(null)

  const latest = useRef(onClose)
  useEffect(() => {
    latest.current = onClose
  })

  // Once per open: move focus in and listen for Escape.
  useEffect(() => {
    ref.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && latest.current()
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  return (
    <motion.div className="scrim" {...veilMotion(reduced)}>
      <motion.div
        ref={ref}
        className="card dialog"
        {...panelMotion(reduced)}
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a modal <dialog> needs showModal(), which jsdom lacks
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        tabIndex={-1}
      >
        <h2 id="settings-title">Settings</h2>
        <label>
          <input type="checkbox" checked={reduced} onChange={(e) => update({ reducedMotion: e.target.checked ? 'on' : window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'off' : 'system' })} /> Reduce motion
        </label>
        <label>
          <input type="checkbox" checked={relaxed} onChange={(e) => update({ relaxed: e.target.checked })} /> Relaxed mini-games
        </label>
        <label>
          <input type="checkbox" checked={sound} onChange={(e) => update({ sound: e.target.checked })} /> Sound
        </label>
        <label>
          <input type="checkbox" checked={deskLife} onChange={(e) => update({ deskLife: e.target.checked })} /> Desk life
        </label>
        {life && (
          <label className="field">
            Romantic interest
            <select value={life.interest ?? ''} onChange={(e) => setInterest(e.target.value as Interest)}>
              {life.interest === null && (
                <option value="" disabled>
                  Not asked yet
                </option>
              )}
              {INTEREST_LABEL.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        )}
        <p className="note">{MEDICAL_NOTE}</p>
        <details>
          <summary>Health sources</summary>
          <ul>
            {packFor(life?.country ?? 'indonesia').illnesses.map((d) => (
              <li key={d.id}>
                <b>{d.name}</b>{' '}
                {d.sources.map((s, n) => (
                  <span key={s.url}>
                    {n > 0 && ' · '}
                    <a href={s.url} target="_blank" rel="noreferrer">
                      {s.title}
                    </a>
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </details>
        <button className="primary" onClick={onClose}>
          Close
        </button>
      </motion.div>
    </motion.div>
  )
}
