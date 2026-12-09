import { motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { RESULT_SOUND, play } from '../../app/sound'
import { useApp } from '../../app/store'
import type { ActivityDef, ResultTier } from '../../content/types'
import type { JournalEntry } from '../../life/types'
import { Changes, Closeness } from '../../ui/Changes'
import { panelMotion, veilMotion } from '../../ui/motion'
import { useReducedMotion } from '../../ui/useReducedMotion'

/** What an activity with no mini-game did: its journal line and changes. */
export function Result({ def, tier, entry, onClose }: { def: ActivityDef; tier: ResultTier; entry: JournalEntry; onClose(): void }) {
  const back = useRef<HTMLButtonElement>(null)
  const settingsOpen = useApp((s) => s.settingsOpen)
  const life = useApp((s) => s.life)
  const reduced = useReducedMotion()
  useEffect(() => back.current?.focus(), [])
  useEffect(() => play(RESULT_SOUND[tier]), [tier])
  return (
    <motion.div className="veil" inert={settingsOpen} {...veilMotion(reduced)}>
      {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- the mockup's veil and card, not the browser's dialog styling */}
      <motion.div className="card modal" {...panelMotion(reduced)} role="dialog" aria-modal="true" aria-labelledby="result-title">
        <span className="label">Done</span>
        <h2 id="result-title">{def.title}</h2>
        <div className="mf">
          <div className="res">
            {entry.text}
            <Changes changes={entry.changes} />
            <Closeness moved={entry.people} people={life?.people ?? []} />
          </div>
          <button className="primary" ref={back} onClick={onClose}>
            Back to your year
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
