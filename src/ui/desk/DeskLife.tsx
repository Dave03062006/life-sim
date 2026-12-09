import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useSettings } from '../../engine/settings'
import { kitIndex, kitSheet, type KitId } from '../../styles/art'
import { useReducedMotion } from '../useReducedMotion'
import { canHappen, nextGap, pickHappening, type Happening } from './schedule'

/** One kit piece: the sprite when the sheet exists, a CSS stand-in otherwise. */
function Piece({ id }: { id: KitId }) {
  const sheet = kitSheet(useSettings((s) => s.style))
  if (!sheet) return <span className={`desk-piece desk-${id}`} />
  const i = kitIndex(id)
  return <span className="desk-piece" style={{ backgroundImage: `url(${sheet})`, backgroundSize: '400% 400%', backgroundPosition: `${((i % 4) * 100) / 3}% ${(Math.floor(i / 4) * 100) / 3}%` }} />
}

const WIND_MS = 6000
const FLAP_MS = 1200

/** Ambient life around the diary: a leaf on the wind, or a ladybug on the page edge. Decorative only. */
export function DeskLife({ panelOpen, ladybug = true }: { panelOpen: boolean; ladybug?: boolean }) {
  const enabled = useSettings((s) => s.deskLife)
  const reduced = useReducedMotion()
  const [running, setRunning] = useState<Happening | null>(null)
  const [flying, setFlying] = useState(false)
  const [edge, setEdge] = useState({ left: 80, top: 600, right: 0, topEdge: 0 })
  const allowed = enabled && !reduced && !panelOpen

  useEffect(() => {
    if (!allowed) return
    const timers = new Set<number>()
    let live: Happening | null = null
    const later = (fn: () => void, ms: number) => {
      const t = window.setTimeout(() => {
        timers.delete(t)
        fn()
      }, ms)
      timers.add(t)
    }
    const stop = () => {
      timers.forEach(clearTimeout)
      timers.clear()
      delete document.documentElement.dataset.wind
      live = null
      setFlying(false)
      setRunning(null)
      later(tick, nextGap(Math.random))
    }
    function tick() {
      if (canHappen({ running: live, panelOpen: false, hidden: document.hidden, reduced: false, enabled: true })) {
        const h = ladybug ? pickHappening(Math.random) : 'wind'
        const r = document.querySelector('.journal')?.getBoundingClientRect()
        setEdge({ left: (r?.left ?? 40) + 40, top: Math.min((r?.bottom ?? innerHeight * 0.8) - 22, innerHeight - 30), right: r?.right ?? 0, topEdge: r?.top ?? 0 })
        setFlying(false)
        live = h
        setRunning(h)
        if (h === 'wind') {
          document.documentElement.dataset.wind = '1'
          later(() => delete document.documentElement.dataset.wind, FLAP_MS)
          later(stop, WIND_MS)
        } else {
          later(() => setFlying(true), 6000)
          later(stop, 8000)
        }
        return
      }
      later(tick, nextGap(Math.random))
    }
    const halt = () => live && stop()
    const onVis = () => document.hidden && halt()
    document.addEventListener('visibilitychange', onVis)
    addEventListener('resize', halt)
    later(tick, nextGap(Math.random))
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      removeEventListener('resize', halt)
      timers.forEach(clearTimeout)
      delete document.documentElement.dataset.wind
      setFlying(false)
      setRunning(null)
    }
  }, [allowed, ladybug])

  if (!running || !allowed) return null
  const w = innerWidth
  const h = innerHeight
  return (
    <div className="desk-life" aria-hidden="true">
      {running === 'wind' ? (
        <>
          {edge.right > 0 && <div className="desk-corner" style={{ left: edge.right - 44, top: edge.topEdge }} />}
          <motion.div className="desk-mover" initial={{ x: -60, y: h * 0.3, rotate: 0 }} animate={{ x: [-60, w * 0.3, w * 0.65, w + 60], y: [h * 0.3, h * 0.2, h * 0.45, h * 0.3], rotate: [0, 160, 320, 540] }} transition={{ duration: WIND_MS / 1000, ease: 'easeInOut' }}>
            <Piece id="leaf-green" />
          </motion.div>
        </>
      ) : (
        <motion.div key={String(flying)} className="desk-mover" initial={{ x: flying ? edge.left + 300 : edge.left, y: edge.top }} animate={flying ? { x: edge.left + 300, y: -60 } : { x: edge.left + 300 }} transition={{ duration: flying ? 2 : 5, ease: flying ? 'easeIn' : 'linear' }}>
          <Piece id={flying ? 'ladybug-fly' : 'ladybug-walk'} />
        </motion.div>
      )}
    </div>
  )
}
