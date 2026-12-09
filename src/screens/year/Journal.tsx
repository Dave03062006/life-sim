import { Fragment, type CSSProperties, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import type { JournalEntry, Life } from '../../life/types'
import { Changes, Closeness } from '../../ui/Changes'
import { FADE_MS } from '../../ui/motion'
import { useReducedMotion } from '../../ui/useReducedMotion'
import { Lifeline } from './Lifeline'

const TAG: Partial<Record<JournalEntry['kind'], string>> = { event: 'Event', memory: 'Remembered' }

function byAge(journal: readonly JournalEntry[], age: number): [number, JournalEntry[]][] {
  const groups = new Map<number, JournalEntry[]>()
  for (const e of journal) groups.set(e.age, [...(groups.get(e.age) ?? []), e])
  if (!groups.has(age)) groups.set(age, [])
  return [...groups].sort(([a], [b]) => a - b)
}

/** The story so far, a heading per year, newest at the bottom. `cover` is how much of its foot the activity sheet hides. */
export function Journal({ life, cover }: { life: Life; cover: number }) {
  const entries = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const newest = life.journal.at(-1)
  // the lines present when the age changed are written in; later ones just appear
  const [fresh, setFresh] = useState({ age: life.age, n: 0 })
  if (fresh.age !== life.age) setFresh({ age: life.age, n: life.journal.length })

  useEffect(() => {
    const el = entries.current
    if (el) el.scrollTop = el.scrollHeight
  }, [life.journal.length, cover])

  return (
    <article className="card journal">
      <span className="tape" aria-hidden="true" />
      <header className="jh">
        <div className="agebig">
          <span className="label">Age</span>
          <motion.b key={life.age} initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.3 }} animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1 }} transition={{ duration: reduced ? FADE_MS / 1000 : 0.3 }}>
            {life.age}
          </motion.b>
        </div>
        <Lifeline life={life} />
      </header>
      <div className="entries" ref={entries} aria-live="polite" style={cover ? { paddingBottom: cover + 12 } : undefined}>
        {byAge(life.journal, life.age).map(([age, list]) => (
          <Fragment key={age}>
            <h3 className="yr">Age {age}</h3>
            {list.map((e, i) => {
              const write = age === life.age && life.journal.indexOf(e) < fresh.n
              return (
              <p key={i} className={['e', e.kind === 'activity' && 'did', e.kind === 'memory' && 'mem', age < life.age && 'old', e === newest && 'new', write && 'write'].filter(Boolean).join(' ')} style={write ? ({ '--i': i } as CSSProperties) : undefined}>
                {TAG[e.kind] && <span className="tagm">{TAG[e.kind]}</span>}
                {e.text}
                <Changes changes={e.changes} />
                <Closeness moved={e.people} people={life.people} />
              </p>
              )
            })}
            {age === life.age && !list.some((e) => e.kind === 'activity') && <p className="e">The year is yours. Pick something to do below.</p>}
          </Fragment>
        ))}
      </div>
    </article>
  )
}
