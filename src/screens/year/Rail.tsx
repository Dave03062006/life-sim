import { useState } from 'react'
import { useApp } from '../../app/store'
import { packFor } from '../../content'
import { formatRupiah } from '../../life/format'
import { schoolLabel } from '../../life/school'
import { knownIllnesses } from '../../life/illness'
import { isBenefit } from '../../life/stats'
import { jobLabel } from '../../life/work'
import type { Change, Life, StatKey } from '../../life/types'
import { StatBar } from '../../ui/StatBar'
import { statCauses } from './album'
import { Album } from './AlbumView'

const deltaText = ({ key, delta }: Change) => (key === 'money' ? `${delta > 0 ? '+' : ''}${formatRupiah(delta)}` : `${delta > 0 ? '+' : '−'}${Math.abs(delta)}`)

/** The newest result's changes, numbered so each new result floats its numbers again. */
function useLastChanges() {
  const entry = useApp((s) => s.lastResult?.entry ?? null)
  const [last, setLast] = useState({ entry, n: 0 })
  if (entry && entry !== last.entry) setLast({ entry, n: last.n + 1 })
  return last
}

/** The character: their room, who they are, their stats and money. */
export function Rail({ life }: { life: Life }) {
  const { stats } = life
  const last = useLastChanges()
  const status = schoolLabel(life) ?? jobLabel(life)
  const pack = packFor(life.country)
  const ill = knownIllnesses(life).filter((i) => pack.illnesses.some((d) => d.id === i.id))
  // a floating number beside each changed stat, rising and fading (the .delta rise animation)
  const delta = (key: StatKey | 'money') => {
    const change = last.n ? last.entry?.changes.find((c) => c.key === key) : undefined
    return (
      change && (
        <span key={last.n} className={`delta ${isBenefit(change.key, change.delta) ? 'up' : 'down'}`}>
          {deltaText(change)}
        </span>
      )
    )
  }
  const bar = (stat: StatKey, minor?: boolean) => (
    <StatBar stat={stat} value={stats[stat]} minor={minor} causes={statCauses(life, stat)}>
      {delta(stat)}
    </StatBar>
  )
  return (
    <aside className="rail">
      <Album life={life} ill={ill.some((i) => i.treated === null)} />
      <div className="who">
        <h1>{life.name}</h1>
        <p>
          {life.age} years old · {life.city}
        </p>
        {status && <p>{status}</p>}
        {ill.length > 0 && (
          <p className="badges-row">
            {ill.map((i) => (
              <span key={i.id} className="chip">
                {pack.illnesses.find((d) => d.id === i.id)?.name}
                {i.treated && ` · ${i.treated}`}
              </span>
            ))}
          </p>
        )}
      </div>
      <section className="card stats" aria-label="Stats">
        {bar('health')}
        {bar('happiness')}
        {bar('smarts')}
        {bar('looks')}
        <div className="rule" />
        <div className="money">
          <span>{life.ownWay || life.job ? 'Money' : 'Pocket money'}</span>
          <b>{formatRupiah(life.money)}</b>
          {delta('money')}
        </div>
        <div className="rule" />
        {bar('stress', true)}
        {bar('reputation', true)}
      </section>
    </aside>
  )
}
