import { NAMES } from '../../content/countries/indonesia/names'
import { startingPeople } from '../../life/people'
import { schoolForAge } from '../../life/requirements'
import { MONEY_LIMIT, STAT_KEYS } from '../../life/stats'
import { packFor } from '../../content'
import type { Gender, Life, Person } from '../../life/types'
import { createRng } from '../random'
import { checksumOf } from './checksum'
import type { KeyValueStore } from './storage'

export const SAVE_VERSION = 5
export interface SaveFile { version: 5; active: Life | null; past: Life[] }
export const EMPTY_SAVE: SaveFile = { version: 5, active: null, past: [] }
export interface Saves { load(): Promise<SaveFile>; store(file: SaveFile): Promise<void>; setAside(): Promise<void> }

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null

const isLife = (v: unknown) => isObject(v) && (v.version === 1 || v.version === 2 || v.version === 3 || v.version === 4 || v.version === 5)

function isValid(raw: unknown): raw is { checksum: string; file: Record<string, unknown> } {
  if (!isObject(raw) || typeof raw.checksum !== 'string' || !isObject(raw.file)) return false
  const file = raw.file
  if (raw.checksum !== checksumOf(file)) return false
  if (typeof file.version !== 'number' || file.version > SAVE_VERSION) return false
  return (file.active === null || isLife(file.active)) && (file.past === undefined || (Array.isArray(file.past) && file.past.every(isLife)))
}

/** Version 1 lives gain a family (from their own generator) and the empty Plan 3 fields; version 2 lives gain wealth and no death. */
function upgradeLife(old: Record<string, unknown>): Life {
  if (old.version === 5) return old as unknown as Life
  if (old.version === 4) return { ...old, version: 5, illnesses: [] } as unknown as Life
  let life = old
  if (life.version === 1) {
    const rng = createRng(life.rng as number)
    const people = startingPeople(rng, life.age as number, life.gender as Gender, life.name as string, NAMES)
    life = { ...life, version: 2, rng: rng.state, people, memories: [], interest: null, pendingEvents: [], seenEvents: [], spentWith: [] }
  }
  if (life.version === 2) life = { ...life, version: 3, wealth: 'getting-by', death: null }
  const age = life.age as number
  const people = (life.people as Person[]).map((p) => (p.relation === 'partner' ? { ...p, since: age } : p))
  return { ...life, version: 5, illnesses: [], people, school: schoolForAge(age), job: null, lifestyle: 'normal', ownWay: age >= 25, flags: [], belongings: [] } as unknown as Life
}

function upgrade(file: Record<string, unknown>): SaveFile {
  const past = (file.past ?? []) as Record<string, unknown>[]
  return { version: 5, active: file.active ? upgradeLife(file.active as Record<string, unknown>) : null, past: past.map(upgradeLife) }
}

// The checksum only spots damage (anyone can recompute it), so every life must also have a shape the game can run.
// Each check below matches a crash or a corrupt state found by the playtest team; a failing save is set aside.
type Check = (v: unknown) => boolean
const num = (min: number, max: number, whole = false): Check => (v) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max && (!whole || Number.isInteger(v))
const str: Check = (v) => typeof v === 'string'
const bool: Check = (v) => typeof v === 'boolean'
const oneOf = (...values: unknown[]): Check => (v) => values.includes(v)
const orNull = (check: Check): Check => (v) => v === null || check(v)
const listOf = (check: Check): Check => (v) => Array.isArray(v) && v.every(check)
const shape = (fields: Record<string, Check>): Check => (v) => isObject(v) && Object.entries(fields).every(([k, check]) => check(v[k]))

const LEVELS = ['tk', 'sd', 'smp', 'sma', 'smk', 'paket-c', 'uni']
const FIELDS = ['engineering', 'health', 'education', 'business', 'arts']
const RELATIONS = ['mother', 'father', 'sibling', 'grandparent', 'friend', 'crush', 'partner', 'spouse', 'child']
const stat = num(0, 100)
const isPerson = shape({ id: str, name: str, relation: oneOf(...RELATIONS), gender: oneOf('female', 'male'), age: num(0, 200), closeness: stat })
const isEntry = shape({
  age: num(0, 130), kind: oneOf('milestone', 'activity', 'event', 'memory'), text: str, changes: listOf(shape({ key: str, delta: num(-1e15, 1e15) })),
  people: (v) => v === undefined || listOf(shape({ id: str, delta: num(-100, 100) }))(v),
})
const isMemory = shape({ id: str, age: num(0, 130), text: str, people: listOf(str) })
const isSchooling = shape({
  at: orNull(oneOf(...LEVELS)), year: num(0, 20, true), effort: num(0, 1000), grade: orNull(stat), done: listOf(oneOf(...LEVELS)),
  field: orNull(oneOf(...FIELDS)), degrees: listOf(oneOf(...FIELDS)), funding: orNull(oneOf('scholarship', 'family', 'self')),
})
const isIllness = shape({ id: str, since: num(0, 130), stage: num(0, 20, true), known: bool, treated: orNull(oneOf('cured', 'controlled', 'eased')) })
const isLifeShape = shape({
  id: str, name: str, city: str, country: (v) => v === 'indonesia', gender: oneOf('female', 'male'),
  rng: num(0, 2 ** 32, true), age: num(0, 130, true), money: num(-MONEY_LIMIT, MONEY_LIMIT), energySpent: num(0, 1000), restsThisYear: num(0, 1000, true),
  stats: shape(Object.fromEntries(STAT_KEYS.map((k) => [k, stat]))), doneThisYear: (v) => isObject(v) && Object.values(v).every(num(0, 1000, true)),
  journal: listOf(isEntry), people: listOf(isPerson), memories: listOf(isMemory),
  interest: orNull(oneOf('women', 'men', 'both', 'none')), pendingEvents: listOf(shape({ eventId: str, cast: isObject })),
  seenEvents: listOf(str), spentWith: listOf(str), flags: listOf(str), belongings: listOf(str), illnesses: listOf(isIllness),
  wealth: oneOf('struggling', 'getting-by', 'comfortable', 'well-off'), death: orNull(shape({ age: num(0, 130), cause: str })),
  school: isSchooling, lifestyle: oneOf('frugal', 'normal', 'comfortable'), ownWay: bool,
  job: orNull(shape({ careerId: str, step: num(0, 50, true), performance: stat, years: num(0, 130, true) })),
})

const unique = (ids: string[]) => new Set(ids).size === ids.length

function isSound(life: Life): boolean {
  if (!isLifeShape(life)) return false
  const pack = packFor(life.country)
  return (
    (life.job === null || pack.careers.find((c) => c.id === life.job!.careerId)?.steps[life.job.step] !== undefined) &&
    unique(life.people.map((p) => p.id)) &&
    life.people.filter((p) => p.relation === 'spouse').length <= 1 &&
    unique(life.belongings) && life.belongings.every((id) => pack.belongings.some((b) => b.id === id)) &&
    life.illnesses.every((i) => pack.illnesses.some((d) => d.id === i.id))
  )
}

/** Checks the checksum and version, then upgrades; null when the data is not a usable save. */
export function parseSave(raw: unknown): SaveFile | null {
  if (!isValid(raw)) return null
  try {
    const file = upgrade(raw.file)
    return [file.active, ...file.past].every((l) => l === null || isSound(l)) ? file : null
  } catch {
    return null // a malformed old life can make the upgrade itself throw
  }
}

export function createSaves(store: KeyValueStore): Saves {
  return {
    async load() {
      try {
        const raw = await store.get<unknown>('save')
        if (raw === undefined) return EMPTY_SAVE
        const parsed = parseSave(raw) // always upgrades: a version 3 file may still hold older lives
        if (parsed) return parsed
        await store.set('save-damaged', raw)
      } catch {
        // An unreadable store means starting fresh.
      }
      return EMPTY_SAVE
    },
    async store(file) {
      await store.set('save', { checksum: checksumOf(file), file })
    },
    async setAside() {
      const raw = await store.get<unknown>('save')
      if (raw !== undefined) await store.set('save-damaged', raw)
      await store.del('save')
    },
  }
}
