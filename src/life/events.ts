import type { Condition, ContentPack, EventAction, EventDef, MannerKind, Outcome } from '../content/types'
import { createRng, type Rng } from '../engine/random'
import { NAMES } from '../content/countries/indonesia/names'
import { children, spouse } from './family'
import { findMove, takePath } from './path'
import { addPerson, nudgeCloseness, personById } from './people'
import { stageOf } from './stages'
import { applyChanges, roundAway } from './stats'
import { currentStep, nextStepOf } from './work'
import type { Change, Gender, JournalEntry, Life, Person, Relation, StatKey } from './types'

export const DEFAULT_MANNERS: { id: string; label: string; kind: MannerKind }[] = [
  { id: 'calm', label: 'Calmly', kind: 'calm' },
  { id: 'blunt', label: 'Bluntly', kind: 'blunt' },
  { id: 'joke', label: 'With a joke', kind: 'joke' },
]
export type EventTier = 'success' | 'mixed' | 'fail'
export const MOMENT_PASSED = 'The moment passed.' // a cast person has gone; nothing happens

function holds(life: Life, c: Condition): boolean {
  switch (c.kind) {
    case 'stat': return life.stats[c.key] >= (c.min ?? 0) && life.stats[c.key] <= (c.max ?? 100)
    case 'memory': return life.memories.some((m) => m.id === c.id)
    case 'no-memory': return !life.memories.some((m) => m.id === c.id)
    case 'money': return (c.min === undefined || life.money >= c.min) && (c.max === undefined || life.money <= c.max)
    case 'job': return life.job !== null
    case 'partnered': return !!spouse(life) || life.people.some((q) => q.relation === 'partner' && q.since !== undefined && life.age - q.since >= c.years)
    case 'children': return children(life).length <= c.max
    case 'age': return life.age >= (c.min ?? 0) && life.age <= (c.max ?? Infinity)
  }
}

export const CRUSH_GENDER = { women: ['female'], men: ['male'], both: ['female', 'male'], none: [] } as const

function fits(life: Life, p: Person, role: NonNullable<EventDef['cast']>[string]): boolean {
  const { relation, minAge, maxAge } = typeof role === 'string' ? { relation: role, minAge: 0, maxAge: Infinity } : { maxAge: Infinity, ...role }
  if (p.relation !== relation || p.age < minAge || p.age > maxAge) return false
  return relation !== 'crush' || (CRUSH_GENDER[life.interest ?? 'none'] as readonly string[]).includes(p.gender)
}

/** A held memory with people: all gone blocks casting; someone alive of the role's relation limits the role to them; otherwise it leaves the role free. */
function allows(life: Life, people: string[], p: Person): boolean {
  if (people.length === 0) return true
  const alive = people.map((id) => personById(life, id)).filter((q) => q !== undefined)
  if (alive.length === 0) return false
  return !alive.some((q) => q.relation === p.relation) || alive.some((q) => q.id === p.id)
}

/** Each role picks uniformly among fitting people not already cast; null if any role cannot be filled. */
function castFor(life: Life, ev: EventDef, rng: Rng | null): Record<string, string> | null {
  const cast: Record<string, string> = {}
  // memories this event leans on: the people cast must be the ones in them
  // a held memory restricts a role only when it holds someone of that role's relation
  const ids = [...(ev.when ?? []), ...(ev.actions ?? []).flatMap((a) => (a.open ? [a.open.condition] : []))]
    .flatMap((c) => (c.kind === 'memory' ? [c.id] : []))
  if (ev.recall) ids.push(ev.recall.memory)
  const held = life.memories.filter((m) => ids.includes(m.id))
  for (const [role, relation] of Object.entries(ev.cast ?? {})) {
    const pool = life.people.filter((p) => fits(life, p, relation) && !Object.values(cast).includes(p.id) &&
      held.every((m) => allows(life, m.people, p)))
    if (pool.length === 0) return null
    // without an rng (the eligibility check) take the first: pools are per relation, so any pick fills the same
    cast[role] = (rng ? rng.pick(pool) : pool[0]!).id
  }
  return cast
}

export function fill(text: string, life: Life, cast: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (whole, key: string) => {
    if (key === 'name') return life.name
    if (key === 'job' || key === 'next') return (key === 'job' ? currentStep(life)?.step.title : nextStepOf(life)?.title) ?? whole
    const id = cast[key]
    return (id && personById(life, id)?.name) || whole
  })
}

/** Applies an outcome scaled by `scale`, plus `stress`; returns the life with its journal entry added. */
function applyOutcome(life: Life, outcome: Outcome, cast: Record<string, string>, scale: number, stress: number, rng: Rng): { life: Life; entry: JournalEntry } {
  const deltas = new Map<StatKey, number>()
  for (const [key, delta] of Object.entries(outcome.effects ?? {}) as [StatKey, number][]) deltas.set(key, roundAway(delta * scale))
  if (stress) deltas.set('stress', (deltas.get('stress') ?? 0) + stress)
  const money = (outcome.money ?? 0) + (outcome.raise ? Math.round(((nextStepOf(life)?.salary ?? 0) * 0.1) / 1000) * 1000 : 0)
  let next = applyChanges(life, [...[...deltas].map(([key, delta]): Change => ({ key, delta })), { key: 'money', delta: money }])
  const changes: Change[] = [...deltas.keys()].map((key) => ({ key, delta: next.stats[key] - life.stats[key] })).filter((c) => c.delta !== 0)
  if (money !== 0) changes.push({ key: 'money', delta: money })
  const people: JournalEntry['people'] = []
  for (const [role, delta] of Object.entries(outcome.closeness ?? {})) {
    const id = cast[role]
    if (!id || !delta) continue
    const nudged = nudgeCloseness(next, id, roundAway(delta * scale))
    next = nudged.life
    people.push(...nudged.moved)
  }
  const genders = CRUSH_GENDER[life.interest ?? 'none']
  let roles = cast
  const taken = new Set([...life.name.split(' '), ...next.people.map((p) => p.name)])
  if (outcome.addPerson?.relation === 'child') {
    const gender = rng.pick<Gender>(['female', 'male'])
    const name = rng.pick(NAMES[gender].filter((n) => !taken.has(n)))
    next = addPerson(next, { id: '', name, relation: 'child', gender, age: 0, closeness: 80 })
    roles = { ...cast, child: next.people.at(-1)!.id }
  } else if (outcome.addPerson && genders.length > 0) {
    const gender = rng.pick([...genders])
    const name = rng.pick(NAMES[gender].filter((n) => !taken.has(n)))
    next = addPerson(next, { id: '', name, relation: 'crush', gender, age: life.age + rng.int(-1, 2), closeness: 40 })
  }
  const memory = outcome.memory
  if (memory && !next.memories.some((m) => m.id === memory.id)) {
    next = { ...next, memories: [...next.memories, { id: memory.id, age: life.age, text: fill(memory.text, next, roles), people: Object.values(roles) }] }
  }
  const entry: JournalEntry = { age: life.age, kind: 'event', text: fill(outcome.text, next, roles), changes, people }
  return { life: { ...next, journal: [...next.journal, entry] }, entry }
}

export function drawEvents(life: Life, pack: ContentPack): Life {
  const rng = createRng(life.rng)
  const roll = rng.next()
  const count = roll < 0.5 ? 1 : roll < 0.85 ? 2 : 3
  let next = life
  let bigDrawn = false
  const drawn: string[] = [] // a repeat event comes back in a later year, never twice in one
  for (let i = 0; i < count; i++) {
    const stage = stageOf(next.age).id
    const eligible = pack.events.filter((ev) =>
      ev.weight > 0 && ev.stages.includes(stage) && !drawn.includes(ev.id) && (ev.repeat || !next.seenEvents.includes(ev.id)) && !(bigDrawn && ev.big) &&
      (ev.when ?? []).every((c) => holds(next, c)) && castFor(next, ev, null) !== null)
    if (eligible.length === 0) break
    const ev = rng.weighted(eligible, (e) => e.weight)
    const cast = castFor(next, ev, rng)!
    bigDrawn ||= !!ev.big
    drawn.push(ev.id)
    if (!next.seenEvents.includes(ev.id)) next = { ...next, seenEvents: [...next.seenEvents, ev.id] }
    if (ev.kind === 'news') next = applyOutcome(next, ev.news ?? { text: ev.text }, cast, 1, 0, rng).life
    else next = { ...next, pendingEvents: [...next.pendingEvents, { eventId: ev.id, cast }] }
  }
  return { ...next, rng: rng.state }
}

export function availableActions(life: Life, ev: EventDef, cast: Record<string, string>): { action: EventAction; openNote: string | null }[] {
  return (ev.actions ?? [])
    .filter((a) => (!a.romance || (life.interest !== null && life.interest !== 'none')) && (!a.open || holds(life, a.open.condition)))
    .map((a) => ({ action: { ...a, label: fill(a.label, life, cast) }, openNote: a.open ? fill(a.open.note, life, cast) : null }))
}

export function rollTier(life: Life, chance: number, manner: MannerKind, rng: Rng): EventTier {
  const shift = manner === 'joke' ? roundAway((life.stats.happiness - 50) / 2 + (life.stats.reputation - 50) / 4) : 0
  const roll = chance + shift + rng.int(-20, 21)
  return roll >= 60 ? 'success' : roll >= 35 ? 'mixed' : 'fail'
}

const MANNER_SCALE: Record<MannerKind, (tier: EventTier) => number> = {
  calm: () => 0.75,
  blunt: () => 1.5,
  joke: (tier) => (tier === 'fail' ? 1.25 : 1),
}

/** Drops leading pending events that cannot show: gone from the pack, or a cast person has left. */
/** The person events have no cast in content; who they may be about. */
const PERSON_EVENT_ROLE: Record<string, Relation> = { 'ask-out': 'crush', propose: 'partner', wedding: 'spouse' }

/** Drops leading pending events that can no longer happen, or whose cast does not fit (a forged save). */
export function dropStale(life: Life, pack: ContentPack): Life {
  const first = life.pendingEvents.findIndex((p) => {
    const ev = pack.events.find((e) => e.id === p.eventId)
    return ev !== undefined && Object.entries(p.cast).every(([role, id]) => {
      const person = personById(life, id)
      const want = ev.cast?.[role] ?? PERSON_EVENT_ROLE[p.eventId]
      return person !== undefined && (want === undefined || person.relation === (typeof want === 'string' ? want : want.relation))
    })
  })
  if (first === 0 || life.pendingEvents.length === 0) return life // unchanged: no needless save
  return { ...life, pendingEvents: first < 0 ? [] : life.pendingEvents.slice(first) }
}

export function resolveEvent(life: Life, pack: ContentPack, actionId: string, mannerId: string): { life: Life; tier: EventTier; entry: JournalEntry; skipped: boolean } {
  const [pending, ...rest] = life.pendingEvents
  if (!pending) throw new Error('Nothing pending to resolve')
  const ev = pack.events.find((e) => e.id === pending.eventId)
  if (!ev) throw new Error(`Unknown event ${pending.eventId}`)
  if (Object.values(pending.cast).some((id) => !personById(life, id))) {
    return { life: { ...life, pendingEvents: rest }, tier: 'mixed', entry: { age: life.age, kind: 'event', text: MOMENT_PASSED, changes: [] }, skipped: true }
  }
  const action = availableActions(life, ev, pending.cast).find((o) => o.action.id === actionId)?.action
  if (!action) throw new Error(`Action ${actionId} is not available in ${ev.id}`)
  const manner = (ev.manners ?? DEFAULT_MANNERS).find((m) => m.id === mannerId)
  if (!manner) throw new Error(`Unknown manner ${mannerId} in ${ev.id}`)

  const rng = createRng(life.rng)
  const tier = rollTier(life, action.chance, manner.kind, rng)
  let next: Life = { ...life, rng: rng.state, pendingEvents: rest }
  const recall = ev.recall
  if (recall && life.memories.some((m) => m.id === recall.memory)) {
    next = { ...next, journal: [...next.journal, { age: life.age, kind: 'memory', text: fill(recall.text, life, pending.cast), changes: [] }] }
  }
  const outcome = action.outcomes[tier]
  const done = applyOutcome(next, outcome, pending.cast, MANNER_SCALE[manner.kind](tier), manner.kind === 'calm' ? -2 : 0, rng)
  const move = outcome.path
  const moved = move && findMove(done.life, move, pack)?.blocked === null ? takePath(done.life, move, pack) : done.life // a blocked move is skipped
  return { life: moved, tier, entry: done.entry, skipped: false }
}
