import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { stageOf } from '../../life/stages'
import type { Life } from '../../life/types'
import { energyLeft } from '../../life/energy'
import { scenePath } from '../../styles/art'
import { FADE_MS, panelMotion } from '../../ui/motion'
import { useReducedMotion } from '../../ui/useReducedMotion'
import { albumPages, closenessStamp, familyOf, lastMoment } from './album'
import { relationLabel } from './labels'
import { lineFor, pickReaction, type Reaction } from './reactions'

const FRAMES = ['#e8c9a0', '#b7d3c4', '#c9b8e0', '#f0b8b0', '#a9c8e8']
const frameOf = (id: string) => FRAMES[[...id].reduce((h, c) => h + c.charCodeAt(0), 0) % FRAMES.length]
const MOVE: Record<Reaction, string> = { ill: 'plaster', tired: 'yawn', stressed: 'sigh', happy: 'hop', idle: 'wiggle' }

const Photo = ({ flat, pixel, alt }: { flat: string; pixel: string; alt: string }) => {
  const fadeIn = { duration: useReducedMotion() ? FADE_MS / 1000 : 0.4 }
  return (
  <>
    <AnimatePresence initial={false}>
      <motion.img key={flat} className="fl" src={flat} alt={alt} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fadeIn} />
    </AnimatePresence>
    <AnimatePresence initial={false}>
      <motion.img key={pixel} className="px" src={pixel} alt={alt} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fadeIn} />
    </AnimatePresence>
  </>
  )
}

/** The profile as a photo album: today, earlier stages, then the family. */
export function Album({ life, ill }: { life: Life; ill: boolean }) {
  const reduced = useReducedMotion()
  const pages = albumPages(life)
  const [index, setIndex] = useState(0)
  const [react, setReact] = useState<{ move: string; line: string; n: number } | null>(null)
  const lastPoke = useRef(0)
  const [openId, setOpenId] = useState<string | null>(null)
  const [age, setAge] = useState(life.age)
  if (age !== life.age) { setAge(life.age); setIndex(0); setOpenId(null); setReact(null) }
  const swipe = useRef<number | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const page = pages[Math.min(index, pages.length - 1)]!
  const go = (to: number) => {
    const t = Math.max(0, Math.min(pages.length - 1, to))
    if (t === index) return
    setOpenId(null)
    setIndex(t)
    // the page remounts, so keep focus in the album (flip buttons keep their own)
    if (!root.current?.querySelector('.flip')?.contains(document.activeElement)) root.current?.focus({ preventScroll: true })
  }

  useEffect(() => {
    if (!react) return
    const t = setTimeout(() => setReact(null), 2500)
    return () => clearTimeout(t)
  }, [react])

  useEffect(() => {
    if (!openId) return
    const esc = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation() // the sheet's own Escape (keys.ts) must not close too
      setOpenId(null)
    }
    const away = (e: PointerEvent) => !(e.target as Element).closest('.album-note, .polaroid') && setOpenId(null)
    document.addEventListener('keydown', esc)
    document.addEventListener('pointerdown', away)
    return () => { document.removeEventListener('keydown', esc); document.removeEventListener('pointerdown', away) }
  }, [openId])

  const poke = () => {
    const now = Date.now()
    if (now - lastPoke.current < 1000) return
    lastPoke.current = now
    const r = pickReaction(life, ill)
    setReact((p) => ({ move: MOVE[r], line: lineFor(r, life.age), n: (p?.n ?? 0) + 1 }))
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') go(index - 1)
    if (e.key === 'ArrowRight') go(index + 1)
  }
  const stage = stageOf(life.age).id
  const people = familyOf(life)
  const open = people.find((p) => p.id === openId)
  const flip = reduced ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: FADE_MS / 1000 } } : { initial: { rotateY: 90 }, animate: { rotateY: 0 }, transition: { duration: 0.45 } }

  let body
  if (page.kind === 'family') {
    body = (
      <div className="album-family">
        {people.length === 0 && <p>Just you now.</p>}
        {people.map((p) => (
          <button key={p.id} type="button" className="polaroid" aria-label={`${p.name}, ${relationLabel(p)}, ${closenessStamp(p.closeness)}`} onClick={() => setOpenId(p.id)}>
            <i style={{ background: frameOf(p.id) }}>{p.name[0]}</i>
            <b>{p.name}</b>
            <small>{relationLabel(p)}</small>
            <u className="album-stamp">{closenessStamp(p.closeness)}</u>
          </button>
        ))}
        <AnimatePresence>
          {open && (
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- non-modal note card; Escape and outside tap close it
            <motion.div key={open.id} className="album-note" role="dialog" aria-label={open.name} {...panelMotion(reduced)}>
              <b>{open.name}</b>
              <span>{relationLabel(open)} · {open.age}</span>
              <span>{lastMoment(life, open.id) ? `Last moment: ${lastMoment(life, open.id)}` : 'No moments yet'}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  } else {
    const st = page.kind === 'stage' ? page.stage : stage
    const alt = page.kind === 'today' ? `${life.name} at home` : ''
    body = (
      <figure className={page.kind === 'today' && ill ? 'scene ill' : 'scene'}>
        <span className="tape" aria-hidden="true" />
        <span className="tape" aria-hidden="true" />
        {page.kind === 'today' ? (
          <button type="button" className="poke" aria-label={`Poke ${life.name}`} onClick={poke}>
            <span key={react?.n} className={`album-pk ${react?.move ?? ''}`}>
              <Photo flat={scenePath(st, life.gender, 'flat')} pixel={scenePath(st, life.gender, 'pixel')} alt={alt} />
            </span>
          </button>
        ) : (
          <Photo flat={scenePath(st, life.gender, 'flat')} pixel={scenePath(st, life.gender, 'pixel')} alt={alt} />
        )}
        {page.kind === 'today' && react && <span className="album-bubble" aria-hidden="true">{react.line}</span>}
        {page.kind === 'stage' && <figcaption className="album-cap">{page.caption}</figcaption>}
        <div className="badges">{page.kind === 'today' && energyLeft(life) < 0 && <span className="badge">Overworked</span>}</div>
      </figure>
    )
  }
  const end = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (swipe.current === null) return
    const dx = e.clientX - swipe.current
    swipe.current = null
    if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1))
  }
  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- swipe and arrows only enhance the real Previous/Next buttons
    <div ref={root} tabIndex={-1} className="album" onKeyDown={onKey} onPointerDown={(e) => (swipe.current = e.clientX)} onPointerUp={end} onPointerCancel={() => (swipe.current = null)}>
      <motion.div key={index} className="album-pg" {...flip}>
        {body}
        {!reduced && <motion.i className="album-shade" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.45 }} />}
      </motion.div>
      <output className="album-sr">{react?.line ?? ''}</output>
      <div className="flip">
        <button type="button" aria-label="Previous page" title="Back toward today" aria-disabled={index === 0} onClick={() => go(index - 1)}>‹</button>
        <button type="button" className="today" onClick={() => go(0)}>Today</button>
        <button type="button" aria-label="Next page" title="Earlier years, then your family" aria-disabled={index === pages.length - 1} onClick={() => go(index + 1)}>›</button>
      </div>
    </div>
  )
}
