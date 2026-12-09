import { STAGES, stageOf } from '../../life/stages'
import type { Life, Person, Relation, StageId, StatKey } from '../../life/types'

export type AlbumPage = { kind: 'today' } | { kind: 'stage'; stage: StageId; caption: string } | { kind: 'family' }

export const clip = (text: string, max = 40): string => (text.length > max ? text.slice(0, max - 1) + '…' : text)

export function albumPages(life: Life): AlbumPage[] {
  const current = STAGES.findIndex((s) => s.id === stageOf(life.age).id)
  const stages: AlbumPage[] = STAGES.slice(0, current)
    .reverse()
    .map((s) => {
      const inStage = (age: number) => age >= s.from && age <= s.to
      const memory = life.memories.filter((m) => inStage(m.age)).at(-1)
      const event = life.journal.find((e) => e.kind === 'event' && inStage(e.age))
      const text = memory?.text ?? event?.text
      const range = `Age ${s.from}–${s.to}`
      return { kind: 'stage', stage: s.id, caption: text ? `${range} · ${clip(text)}` : range }
    })
  return [{ kind: 'today' }, ...stages, { kind: 'family' }]
}

export function statCauses(life: Life, stat: StatKey): { text: string; delta: number }[] {
  return life.journal.flatMap((e) => {
    const change = e.age === life.age ? e.changes.find((c) => c.key === stat) : undefined
    return change ? [{ text: clip(e.text), delta: change.delta }] : []
  })
}

export const FAMILY: readonly Relation[] = ['mother', 'father', 'sibling', 'grandparent', 'partner', 'spouse', 'child']

export const familyOf = (life: Life): Person[] => FAMILY.flatMap((r) => life.people.filter((p) => p.relation === r))

export const closenessStamp = (n: number): 'Dekat' | 'Biasa' | 'Jauh' => (n >= 70 ? 'Dekat' : n >= 35 ? 'Biasa' : 'Jauh')

export function lastMoment(life: Life, id: string): string | null {
  const e = life.journal.findLast((j) => j.people?.some((p) => p.id === id))
  return e ? clip(e.text) : null
}
