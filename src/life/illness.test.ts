import { afterEach, describe, expect, it } from 'vitest'
import { packFor } from '../content'
import type { ContentPack, IllnessDef } from '../content/types'
import { createRng } from '../engine/random'
import { finishActivity } from './activities'
import { applySymptoms, catchIllnesses, closeIllnessYear, discover, illnessDeath, illnessEffects, illnessEnergy, onsetChance } from './illness'
import { testLife } from './testLife'
import type { Illness, Life } from './types'
import { openYear } from './year'

const base: IllnessDef = {
  id: 'test-flu', name: 'Flu', kind: 'short', onset: [[40, 0.2], [0, 0.1]], symptoms: '', stages: [{ death: 0, symptoms: { health: -5, happiness: -3 } }],
  treated: { die: 0 }, treatments: [], sources: [],
}
const quiet: IllnessDef = { ...base, id: 'test-sugar', name: 'Type 2 diabetes', kind: 'long', stages: [{ death: 0, silent: true }, { death: 0, symptoms: { health: -2 } }] }
const packOf = (illnesses: IllnessDef[]): ContentPack => ({ id: 'indonesia', activities: [], milestones: {}, events: [], careers: [], belongings: [], illnesses })
const ill = (id: string, more: Partial<Illness> = {}): Illness => ({ id, since: 10, stage: 0, known: true, treated: null, ...more })
const real = packFor('indonesia')
const saved = [...real.illnesses]

describe('onsetChance', () => {
  it('uses the age band and respects gender and an existing illness', () => {
    expect(onsetChance(testLife({ age: 16 }), base)).toBe(0.1)
    expect(onsetChance(testLife({ age: 50 }), base)).toBe(0.2)
    expect(onsetChance(testLife({ age: 50 }), { ...base, gender: 'female' })).toBe(0)
    expect(onsetChance(testLife({ age: 50, gender: 'female' }), { ...base, gender: 'female' })).toBe(0.2)
    expect(onsetChance(testLife({ age: 50, illnesses: [ill('test-flu')] }), base)).toBe(0)
  })
  it('multiplies for low Health and high Stress, halves with the vaccine, and caps at 1', () => {
    const risky = { ...base, risk: { lowHealth: 2, highStress: 1.5, untreated: { 'test-sugar': 3 } } }
    const sick = testLife({ age: 50, stats: { ...testLife().stats, health: 20, stress: 80 } })
    expect(onsetChance(sick, risky)).toBeCloseTo(0.6)
    expect(onsetChance(testLife({ age: 50, illnesses: [ill('test-sugar')] }), risky)).toBeCloseTo(0.6)
    expect(onsetChance(testLife({ age: 50, flags: ['vaccinated'] }), { ...base, vaccine: 'vaccinated' })).toBeCloseTo(0.1)
    expect(onsetChance(testLife({ age: 50 }), { ...base, onset: [[0, 5]] })).toBe(1)
  })
})

describe('catching and finding', () => {
  it('starts a plain illness at stage 0 with a journal line', () => {
    const life = catchIllnesses(testLife(), packOf([{ ...base, onset: [[0, 1]] }]), createRng(1))
    expect(life.illnesses).toEqual([{ id: 'test-flu', since: 16, stage: 0, known: true, treated: null }])
    expect(life.journal.map((e) => e.text)).toEqual(['You came down with flu.'])
  })
  it('keeps a silent illness hidden and quiet, until a check-up or its symptoms reveal it', () => {
    const pack = packOf([{ ...quiet, onset: [[0, 1]] }])
    const caught = catchIllnesses(testLife(), pack, createRng(1))
    expect(caught.illnesses[0]?.known).toBe(false)
    expect(caught.journal).toEqual([])
    expect(discover(caught, pack, 'symptoms')).toBe(caught)
    expect(discover(caught, pack, 'check-up').journal.map((e) => e.text)).toEqual(['Your check-up found type 2 diabetes. It had been there quietly.'])
    const later = { ...caught, illnesses: [{ ...caught.illnesses[0]!, stage: 1 }] }
    const found = discover(later, pack, 'symptoms')
    expect(found.illnesses[0]?.known).toBe(true)
    expect(found.journal.map((e) => e.text)).toEqual(['You had been feeling unwell for a while. A doctor said it was type 2 diabetes.'])
  })
  it('applies symptoms once, as one journal entry, only for untreated illnesses', () => {
    const pack = packOf([base, quiet])
    const life = applySymptoms(testLife({ illnesses: [ill('test-flu'), ill('test-sugar', { known: false })] }), pack)
    expect(life.stats.health).toBe(53)
    expect(life.stats.happiness).toBe(68)
    expect(life.journal).toHaveLength(1)
    expect(life.journal[0]?.changes).toEqual([{ key: 'health', delta: -5 }, { key: 'happiness', delta: -3 }])
    expect(applySymptoms(testLife({ illnesses: [ill('test-flu', { treated: 'eased' })] }), pack).journal).toEqual([])
  })
  it('lists effect labels only for known, untreated illnesses, and totals energy', () => {
    const shaky = { ...base, minigame: { label: 'Shaky hands', mods: { wobble: 1 } } }
    expect(illnessEffects(testLife({ illnesses: [ill('test-flu')] }), packOf([shaky]))).toEqual(['Shaky hands'])
    expect(illnessEffects(testLife({ illnesses: [ill('test-flu', { treated: 'controlled' })] }), packOf([shaky]))).toEqual([])
    const tired = packOf([{ ...base, stages: [{ death: 0, energy: 2 }] }])
    expect(illnessEnergy(testLife({ illnesses: [ill('test-flu')] }), tired)).toBe(2)
    expect(illnessEnergy(testLife({ illnesses: [ill('test-flu', { treated: 'eased' })] }), tired)).toBe(0)
  })
})

describe('determinism', () => {
  it('catches the same illnesses for the same seed and advances the rng the same for any chance', () => {
    const run = (chance: number, seed: number) => {
      const rng = createRng(seed)
      const life = catchIllnesses(testLife(), packOf([{ ...base, onset: [[0, chance]] }, { ...quiet, onset: [[0, chance]] }]), rng)
      return { ids: life.illnesses.map((i) => i.id), state: rng.state }
    }
    expect(run(0.5, 7)).toEqual(run(0.5, 7))
    expect(run(0, 7).state).toBe(run(1, 7).state)
  })
})

describe('with the year and the check-up', () => {
  afterEach(() => { real.illnesses.splice(0, real.illnesses.length, ...saved) })
  it('resets treatment, catches, applies symptoms and reveals by symptoms when a year opens', () => {
    real.illnesses.push({ ...base, onset: [[0, 0]] }, { ...quiet, onset: [[0, 0]], stages: [{ death: 0, silent: true }, { death: 0 }] })
    const life = testLife({ age: 30, illnesses: [ill('test-flu', { treated: 'cured' }), ill('test-sugar', { known: false, stage: 1 })] })
    const next: Life = openYear(life, real)
    expect(next.illnesses.map((i) => [i.id, i.treated, i.known])).toEqual([['test-flu', null, true], ['test-sugar', null, true]])
    expect(next.journal.map((e) => e.text)).toEqual([
      'Being unwell took its toll this year.',
      'You had been feeling unwell for a while. A doctor said it was type 2 diabetes.',
    ])
  })
  it('keeps a controlled illness quiet at the opening (Ruling 8), but not an eased one', () => {
    real.illnesses.push({ ...base, onset: [[0, 0]] })
    const open = (treated: Illness['treated']) => openYear(testLife({ age: 30, illnesses: [ill('test-flu', { treated })] }), real)
    const calm = open('controlled')
    expect(calm.journal.map((e) => e.text)).not.toContain('Being unwell took its toll this year.')
    expect(open('eased').journal.map((e) => e.text)).toContain('Being unwell took its toll this year.')
    expect(calm.illnesses[0]?.treated).toBeNull()
  })
  it('lets a Good check-up find a hidden illness in place of the nothing-new line', () => {
    real.illnesses.push(quiet)
    const checkup = real.activities.find((a) => a.id === 'checkup')!
    const life = testLife({ money: 100000, illnesses: [ill('test-sugar', { known: false })] })
    const out = finishActivity(life, checkup, 0.7)
    expect(out.entry.text).toBe('Your check-up found type 2 diabetes. It had been there quietly.')
    expect(out.life.illnesses[0]?.known).toBe(true)
    expect(finishActivity(testLife({ money: 100000 }), checkup, 0.7).entry.text).toBe('Your check-up found nothing new.')
    expect(finishActivity(life, checkup, 0.1).life.illnesses[0]?.known).toBe(false)
  })
  it('sets the vaccinated flag from a Good immunisation', () => {
    const shots = real.activities.find((a) => a.id === 'immunisation')!
    expect(finishActivity(testLife({ age: 3 }), shots, 0.7).life.flags).toContain('vaccinated')
  })
})

describe('ending and dying', () => {
  const rng = () => createRng(1)
  const dies = (die: number): IllnessDef => ({ ...base, untreated: { die: [[0, die]], weaker: 0 } })
  const tb: IllnessDef = { ...base, id: 'test-tb', name: 'Tuberculosis', kind: 'long', stages: [{ death: 0, recover: 0 }, { death: 1 }], treated: { die: 0 } }
  const lifeWith = (...illnesses: Illness[]) => testLife({ illnesses })
  it('kills an untreated short illness by name, even hidden; cured and survived ones do not', () => {
    expect(illnessDeath(lifeWith(ill('test-flu')), packOf([dies(1)]), rng())).toBe('Flu')
    expect(illnessDeath(lifeWith(ill('test-flu', { known: false, treated: 'eased' })), packOf([dies(1)]), rng())).toBe('Flu')
    expect(illnessDeath(lifeWith(ill('test-flu', { treated: 'cured' })), packOf([dies(1)]), rng())).toBeNull()
    expect(illnessDeath(lifeWith(ill('test-flu', { treated: 'controlled' })), packOf([dies(1)]), rng())).toBeNull()
  })
  it('rolls treated.die for a cured illness (Ruling 7), short or long, and removes it at the year end', () => {
    const risky = { ...dies(0), treated: { die: 1 } }
    expect(illnessDeath(lifeWith(ill('test-flu', { treated: 'cured' })), packOf([risky]), rng())).toBe('Flu')
    expect(illnessDeath(lifeWith(ill('test-tb', { treated: 'cured' })), packOf([{ ...tb, treated: { die: 1 } }]), rng())).toBe('Tuberculosis')
    expect(illnessDeath(lifeWith(ill('test-flu', { treated: 'cured' })), packOf([dies(1)]), rng())).toBeNull()
    const closed = closeIllnessYear(lifeWith(ill('test-flu', { treated: 'cured' })), packOf([dies(1)]), rng())
    expect(closed.illnesses).toEqual([])
    expect(closed.journal).toEqual([])
  })
  it('rolls a long illness at its stage, or at treated.die once controlled', () => {
    expect(illnessDeath(lifeWith(ill('test-tb', { stage: 1 })), packOf([tb]), rng())).toBe('Tuberculosis')
    expect(illnessDeath(lifeWith(ill('test-tb', { stage: 1, treated: 'controlled' })), packOf([tb]), rng())).toBeNull()
  })
  it('recovers weaker with the effects and line, or plainly, and removes the short illness', () => {
    const weak = { ...base, untreated: { die: [[0, 0]] as [number, number][], weaker: 1, weakerEffects: { health: -10 } } }
    const hit = closeIllnessYear(lifeWith(ill('test-flu')), packOf([weak]), rng())
    expect(hit.illnesses).toEqual([])
    expect(hit.stats.health).toBe(48)
    expect(hit.journal.map((e) => e.text)).toEqual(['You got over flu, but it took a lot out of you.'])
    expect(closeIllnessYear(lifeWith(ill('test-flu')), packOf([dies(0)]), rng()).journal.map((e) => e.text)).toEqual(['You got over flu.'])
  })
  it('moves an untreated long illness on, holds it when controlled, and clears it on recover', () => {
    expect(closeIllnessYear(lifeWith(ill('test-tb')), packOf([tb]), rng()).illnesses[0]?.stage).toBe(1)
    expect(closeIllnessYear(lifeWith(ill('test-tb', { stage: 1 })), packOf([tb]), rng()).illnesses[0]?.stage).toBe(1)
    expect(closeIllnessYear(lifeWith(ill('test-tb', { treated: 'controlled' })), packOf([tb]), rng()).illnesses[0]?.stage).toBe(0)
    const clears = { ...tb, stages: [{ death: 0, recover: 1 }, { death: 1 }] }
    const done = closeIllnessYear(lifeWith(ill('test-tb')), packOf([clears]), rng())
    expect(done.illnesses).toEqual([])
    expect(done.journal.map((e) => e.text)).toEqual(['You got over tuberculosis.'])
  })
  it('lets an eased high blood pressure raise onset, but not a controlled one', () => {
    const risky = { ...base, risk: { untreated: { 'test-sugar': 2 } } }
    expect(onsetChance(testLife({ age: 50, illnesses: [ill('test-sugar', { treated: 'eased' })] }), risky)).toBeCloseTo(0.4)
    expect(onsetChance(testLife({ age: 50, illnesses: [ill('test-sugar', { treated: 'controlled' })] }), risky)).toBeCloseTo(0.2)
  })
  it('writes no line for an illness the player never knew, and keeps acronyms', () => {
    const hidden = closeIllnessYear(lifeWith(ill('test-flu', { known: false })), packOf([dies(0)]), rng())
    expect(hidden.illnesses).toEqual([])
    expect(hidden.journal).toEqual([])
    const clears = { ...tb, stages: [{ death: 0, recover: 1 }] }
    expect(closeIllnessYear(lifeWith(ill('test-tb', { known: false })), packOf([clears]), rng()).journal).toEqual([])
    const covid = { ...dies(0), name: 'COVID' }
    expect(closeIllnessYear(lifeWith(ill('test-flu')), packOf([covid]), rng()).journal.map((e) => e.text)).toEqual(['You got over COVID.'])
  })
})

describe('real conditions', () => {
  const real = packFor('indonesia').illnesses
  const get = (id: string): IllnessDef => real.find((d) => d.id === id)!
  it("tuberculosis's yearly rates put 60-75% in the grave within ten years", () => {
    const st = get('tb').stages[0]!
    const stay = (1 - st.death) * (1 - (st.recover ?? 0))
    const dead = (st.death * (1 - stay ** 10)) / (1 - stay)
    expect(dead).toBeGreaterThan(0.6)
    expect(dead).toBeLessThan(0.75)
  })
  it("breast cancer's later yearly rate leaves 15-25% alive after five years", () => {
    const alive = (1 - get('breast-cancer').stages[1]!.death) ** 5
    expect(alive).toBeGreaterThan(0.15)
    expect(alive).toBeLessThan(0.25)
  })
})
