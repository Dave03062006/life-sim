import { NAMES } from '../content/countries/indonesia/names'
import type { ActivityDef, ContentPack, ResultTier } from '../content/types'
import { createRng } from '../engine/random'
import { packFor } from '../content'
import { OVERWORK_HEALTH, OVERWORK_STRESS, overworkPoints, repeatScale, restGain } from './energy'
import { reveal } from './illness'
import { formatRupiah } from './format'
import { blockedBy } from './requirements'
import { addPerson, nudgeCloseness } from './people'
import { stageOf } from './stages'
import { CRUSH_GENDER } from './events'
import { treatmentOffers } from './treatment'
import { applyChanges, isBenefit, roundAway } from './stats'
import type { CategoryId, Change, JournalEntry, Life, Person, Relation, StatKey } from './types'

export const GOOD_SCORE = 0.6
export const SKIP_SCORE = 0.3
export const TIER_SCALE: Record<ResultTier, number> = { fail: 0, weak: 0.5, good: 1, great: 1.5 }

export function tierOf(score: number): ResultTier {
  return !(score >= 0.25) ? 'fail' : // NaN or junk scores fail, never 'great'
     score < 0.5 ? 'weak' : score < 0.85 ? 'good' : 'great'
}

export interface ActivityOffer {
  def: ActivityDef
  timesDone: number
  blocked: string | null
  openNote: string | null
  energyGain: number
  overwork: boolean
}

/** Who joins a `with` activity: a woman first, so a grandmother before a grandfather. */
function companion(life: Life, relation: Relation): Person | undefined {
  const fit = life.people.filter((p) => p.relation === relation)
  return fit.find((p) => p.gender === 'female') ?? fit[0]
}

/** A grandfather is "Kakek" and "he": the grandparent activity is written for a nenek. */
function worded(life: Life, def: ActivityDef): ActivityDef {
  if (def.with !== 'grandparent' || companion(life, 'grandparent')?.gender !== 'male') return def
  const swap = (t: string) => t.replace(/Nenek/g, 'Kakek').replace(/grandmother/g, 'grandfather').replace(/\bShe\b/g, 'He').replace(/\bshe\b/g, 'he').replace(/\bher\b/g, 'his')
  return { ...def, title: swap(def.title), description: swap(def.description), lines: typeof def.lines === 'string' ? swap(def.lines) : def.lines }
}

function check(life: Life, def: ActivityDef): { blocked: string | null; openNote: string | null } {
  const reqs = def.requires ?? []
  const early = blockedBy(life, reqs)
  if (early) return { blocked: early, openNote: null }
  if (def.with && !companion(life, def.with)) return { blocked: `You have no ${def.with === 'grandparent' ? 'grandparents' : def.with}.`, openNote: null }
  let openNote: string | null = null
  for (const r of reqs) {
    if (r.kind !== 'stat') continue
    if (life.stats[r.key] < r.min) return { blocked: r.reason, openNote: null }
    openNote ??= r.openNote
  }
  if (def.buys && life.belongings.includes(def.buys)) return { blocked: 'You already have one.', openNote: null }
  const price = -(def.money ?? 0)
  if (price > 0 && price > life.money) return { blocked: `You need ${formatRupiah(price)}. You have ${formatRupiah(life.money)}.`, openNote: null }
  return { blocked: null, openNote }
}

const gainOf = (life: Life, def: ActivityDef): number =>
  def.rest !== undefined ? restGain(life, def.rest) : Math.min(def.energyBack ?? 0, life.energySpent)

/** Study activities show only while enrolled; work activities to anyone with a job, and (closed, with the job reason) to anyone 15+ not enrolled. */
const onTrack = (life: Life, def: ActivityDef): boolean =>
  def.track === 'enrolled' ? life.school.at !== null : def.track === 'work' ? life.job !== null || (life.school.at === null && life.age >= 15) : true

export function offersFor(life: Life, category: CategoryId, pack: ContentPack): ActivityOffer[] {
  const stage = stageOf(life.age).id
  return [...(category === 'health' ? treatmentOffers(life, pack) : []), ...pack.activities
    .filter((d) => d.category === category && d.stages.includes(stage) && onTrack(life, d))
    .map((def) => ({
      def: worded(life, def),
      timesDone: life.doneThisYear[def.id] ?? 0,
      ...check(life, def),
      energyGain: gainOf(life, def),
      overwork: overworkPoints(life, def.energy) > 0,
    }))]
}

export interface ActivityOutcome { life: Life; tier: ResultTier; entry: JournalEntry }

export const TIME_CLOSENESS = 8
export const TIME_FAIL_CLOSENESS = -3
export const WITH_CLOSENESS = 4
export const WITH_FAIL_CLOSENESS = -2
export const TOGETHER_CLOSENESS = 2
export const NEW_FRIEND_CLOSENESS = 40

export function finishActivity(life: Life, plain: ActivityDef, score: number, personId?: string): ActivityOutcome {
  const def = worded(life, plain)
  const { blocked } = check(life, def)
  if (blocked) throw new Error(`${def.id} is blocked: ${blocked}`)
  const tier = tierOf(score)
  const timesDone = life.doneThisYear[def.id] ?? 0
  // a repeat of a purchase (buy, sell, buy again) gives nothing new, and other repeats may fade to nothing
  const scale = def.buys && timesDone > 0 ? 0 : TIER_SCALE[tier] * repeatScale(timesDone)
  const floor = timesDone === 0 ? 1 : 0

  const over = overworkPoints(life, def.energy)
  const gain = gainOf(life, def)
  const energySpent = Math.max(0, life.energySpent + def.energy - gain)

  const merged = new Map<StatKey, number>()
  const add = (key: StatKey, delta: number) => merged.set(key, (merged.get(key) ?? 0) + delta)
  for (const [key, delta] of Object.entries(def.effects) as [StatKey, number][]) {
    if (!isBenefit(key, delta)) add(key, delta)
    else if (tier !== 'fail') add(key, Math.sign(delta) * Math.max(floor, Math.abs(roundAway(delta * scale))))
  }
  const perf = def.performance ?? 0
  const perfDelta = perf < 0 ? perf : tier === 'fail' ? 0 : Math.max(floor, Math.round(perf * scale))
  if (tier === 'fail') for (const [key, delta] of Object.entries(def.failPenalty ?? {}) as [StatKey, number][]) add(key, delta)
  if (over > 0) {
    add('stress', OVERWORK_STRESS * over)
    add('health', OVERWORK_HEALTH * over)
  }

  const m = def.money ?? 0
  const moneyDelta = m > 0 ? Math.round((m * scale) / 1000) * 1000 : m
  const next = applyChanges(life, [...[...merged].map(([key, delta]): Change => ({ key, delta })), { key: 'money', delta: moneyDelta }])
  // only what really moved: a stat already at 0 or 100 shows no change
  const changes: Change[] = [...merged.keys()].map((key) => ({ key, delta: next.stats[key] - life.stats[key] })).filter((c) => c.delta !== 0)
  if (moneyDelta !== 0) changes.push({ key: 'money', delta: moneyDelta })
  if (gain > 0) changes.push({ key: 'energy', delta: gain })

  let text = typeof def.lines !== 'string' ? def.lines[tier] : tier === 'fail' ? `${def.title}: it did not go well this time.` : def.lines
  if (over > 0) text += ' You were already worn out.'
  if (def.rest !== undefined && gain === 0) text += life.energySpent === 0 ? ' You were already rested.' : ' Rest is not helping any more this year.'

  // time with people: closeness scales like a benefit, and they count as seen this year
  const nudge = (base: number, fail: number) => (tier === 'fail' ? fail : Math.max(1, roundAway(base * scale)))
  const withId = def.with && companion(life, def.with)?.id
  const company: [string, number][] = personId
    ? [[personId, nudge(TIME_CLOSENESS, TIME_FAIL_CLOSENESS)]]
    : [
        ...(withId ? [[withId, nudge(WITH_CLOSENESS, WITH_FAIL_CLOSENESS)] as [string, number]] : []),
        ...life.people.filter((p) => def.together?.includes(p.relation)).map((p): [string, number] => [p.id, nudge(TOGETHER_CLOSENESS, 0)]),
      ]
  let after = next
  if (perfDelta !== 0 && after.job) after = { ...after, job: { ...after.job, performance: Math.min(100, Math.max(0, after.job.performance + perfDelta)) } }
  if (def.sets && (tier === 'good' || tier === 'great') && !after.flags.includes(def.sets)) after = { ...after, flags: [...after.flags, def.sets] }
  if (def.buys && !after.belongings.includes(def.buys)) after = { ...after, belongings: [...after.belongings, def.buys] }
  if (def.track === 'enrolled' && life.school.at !== null) after = { ...after, school: { ...after.school, effort: after.school.effort + TIER_SCALE[tier] } }
  const moved: { id: string; delta: number }[] = []
  for (const [id, delta] of company) {
    const nudged = nudgeCloseness(after, id, delta)
    after = nudged.life
    moved.push(...nudged.moved)
  }
  if (def.id === 'checkup' && (tier === 'good' || tier === 'great')) {
    const found = reveal(after, packFor(life.country), 'check-up')
    if (found.texts.length > 0) {
      after = found.life
      text = found.texts.join(' ')
    }
  }
  const ids = company.map(([id]) => id)

  let rng = life.rng
  if (def.makes === 'friend' && (tier === 'good' || tier === 'great')) {
    const r = createRng(life.rng)
    const taken = new Set([...life.name.split(' '), ...life.people.map((p) => p.name)])
    const name = r.pick(NAMES[life.gender].filter((n) => !taken.has(n)))
    after = addPerson(after, { id: '', name, relation: 'friend', gender: life.gender, age: life.age, closeness: NEW_FRIEND_CLOSENESS })
    text = text.replace('{name}', name)
    rng = r.state
  }
  if (def.makes === 'crush' && (tier === 'good' || tier === 'great')) {
    const genders = CRUSH_GENDER[life.interest ?? 'none']
    if (genders.length === 0) text = 'You looked around, then decided you are happy on your own for now.'
    else {
      const r = createRng(rng)
      const gender = r.pick([...genders])
      const taken = new Set([...life.name.split(' '), ...after.people.map((p) => p.name)])
      const name = r.pick(NAMES[gender].filter((n) => !taken.has(n)))
      after = addPerson(after, { id: '', name, relation: 'crush', gender, age: life.age + r.int(-1, 2), closeness: 40 })
      text = text.replace('{name}', name)
      rng = r.state
    }
  }

  const entry: JournalEntry = { age: life.age, kind: 'activity', text, changes, ...(company.length > 0 && { people: moved }) }
  return {
    tier,
    entry,
    life: {
      ...after,
      rng,
      spentWith: [...life.spentWith, ...ids.filter((id) => !life.spentWith.includes(id))],
      energySpent,
      restsThisYear: life.restsThisYear + (def.rest !== undefined ? 1 : 0),
      doneThisYear: { ...life.doneThisYear, [def.id]: timesDone + 1 },
      journal: [...life.journal, entry],
    },
  }
}
