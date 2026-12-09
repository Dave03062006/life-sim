import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { isBenefit, STAT_LABEL } from '../life/stats'
import { panelMotion } from './motion'
import { useReducedMotion } from './useReducedMotion'
import type { StatKey } from '../life/types'

const COLOUR: Record<StatKey, string> = {
  health: 'var(--health)',
  happiness: 'var(--happy)',
  smarts: 'var(--smarts)',
  looks: 'var(--looks)',
  stress: 'var(--minor)',
  reputation: 'var(--minor)',
}

const isLow = (stat: StatKey, value: number) => (stat === 'stress' ? value >= 70 : stat !== 'reputation' && value < 35)

export function StatBar({ stat, value, minor, causes, children }: { stat: StatKey; value: number; minor?: boolean; causes?: { text: string; delta: number }[]; children?: ReactNode }) {
  const label = STAT_LABEL[stat]
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const sticker = useRef<HTMLButtonElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false)
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation() // the sheet's own Escape (keys.ts) must not close too
      setOpen(false)
      sticker.current?.focus()
    }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', esc)
    }
  }, [open])
  const style = { '--c': COLOUR[stat], '--v': value } as CSSProperties
  return (
    <div className={['stat', minor && 'minor', isLow(stat, value) && 'low'].filter(Boolean).join(' ')} style={style}
      ref={root}
    >
      {causes ? (
        <button type="button" ref={sticker} className={`sticker${open ? ' open' : ''}`} aria-label={`${label}: what changed`} aria-expanded={open} onClick={() => setOpen(!open)}>
          {label}
        </button>
      ) : (
        <span>{label}</span>
      )}
      {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a native <meter> cannot hold the skins' fill and segment marks */}
      <div className="bar" role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
        <i />
      </div>
      <b>{value}</b>
      {children}
      <AnimatePresence>
        {causes && open && (
          <motion.div className="stat-note" {...panelMotion(reduced)}>
            {causes.length === 0 ? (
              <p>No changes yet this year</p>
            ) : (
              causes.map((c, i) => (
                <p key={i}>
                  {c.text} <span className={`chg ${isBenefit(stat, c.delta) ? 'up' : 'down'}`}>{c.delta > 0 ? '+' : '−'}{Math.abs(c.delta)}</span>
                </p>
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
