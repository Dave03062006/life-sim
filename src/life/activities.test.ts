import { describe, expect, it } from 'vitest'
import { packFor } from '../content'
import { finishActivity, GOOD_SCORE, offersFor, tierOf } from './activities'
import { testLife } from './testLife'
import { ageUp } from './year'
import type { Life } from './types'

const pack = packFor('indonesia')
const act = (id: string) => pack.activities.find((a) => a.id === id)!
const offer = (life: Life, id: string) => offersFor(life, act(id).category, pack).find((o) => o.def.id === id)!

describe('activities', () => {
  it('turns a score into a result', () => {
    expect([0, 0.24, 0.25, 0.49, 0.5, 0.84, 0.85, 1].map(tierOf)).toEqual(['fail', 'fail', 'weak', 'weak', 'good', 'good', 'great', 'great'])
    expect(tierOf(NaN)).toBe('fail')
  })
  it('scales benefits by the result and leaves costs alone', () => {
    const stats = (score: number) => finishActivity(testLife(), act('jog'), score).life.stats
    expect([stats(0.9).health, stats(0.9).stress]).toEqual([63, 32])
    expect([stats(0.6).health, stats(0.6).stress]).toEqual([61, 33])
    expect([stats(0.3).health, stats(0.3).stress]).toEqual([60, 34])
    const studied = finishActivity(testLife(), act('study-exam'), 0.3).life.stats
    expect([studied.smarts, studied.stress]).toEqual([67, 38])
  })
  it('applies the penalty and no benefit on a fail', () => {
    const { life, tier, entry } = finishActivity(testLife(), act('futsal'), 0.1)
    expect(tier).toBe('fail')
    expect([life.stats.health, life.stats.happiness, life.stats.looks, life.stats.stress]).toEqual([55, 69, 49, 35])
    expect(entry.text).toContain('pulled a muscle')
  })
  it('shrinks a repeat', () => {
    const once = testLife({ doneThisYear: { jog: 1 } })
    const s = finishActivity(once, act('jog'), 0.6).life
    expect([s.stats.health, s.stats.stress, s.doneThisYear.jog]).toEqual([60, 34, 2])
  })
  it('finds a crush who fits the romance answer, and only while single', () => {
    const single = testLife({ age: 17, interest: 'men', people: testLife().people.filter((p) => !['crush', 'partner', 'spouse'].includes(p.relation)) })
    const found = finishActivity(single, act('look-for-love'), GOOD_SCORE)
    const crush = found.life.people.find((p) => p.relation === 'crush')!
    expect(crush.gender).toBe('male')
    expect(found.entry.text).toContain(crush.name)
    expect(offer(found.life, 'look-for-love').blocked).toBe('You already have someone.')
    const alone = finishActivity({ ...single, interest: 'none' }, act('look-for-love'), GOOD_SCORE)
    expect(alone.life.people.some((p) => p.relation === 'crush')).toBe(false)
  })
  it('lets a free activity fade to nothing when repeated', () => {
    let life = testLife({ age: 40, stats: { ...testLife().stats, happiness: 10 } })
    for (let i = 0; i < 30; i++) life = finishActivity(life, act('call-relative'), 1).life
    expect(life.stats.happiness).toBeLessThan(20)
    const before = life.stats.happiness
    expect(finishActivity(life, act('call-relative'), 1).life.stats.happiness).toBe(before)
  })
  it('gives a purchase its lift only once a year', () => {
    const rich = testLife({ age: 40, money: 1e9, doneThisYear: { 'buy-house': 1 } })
    expect(finishActivity(rich, act('buy-house'), 1).life.stats).toEqual(rich.stats)
  })
  it('charges overwork for points below zero, however far below', () => {
    const tired = finishActivity(testLife({ energySpent: 9 }), act('gym'), 0.6)
    expect([tired.life.stats.health, tired.life.stats.looks, tired.life.stats.stress, tired.life.money, tired.life.energySpent]).toEqual([60, 52, 39, 185000, 11])
    expect(tired.entry.text).toMatch(/already worn out\.$/)
    const spent = finishActivity(testLife({ energySpent: 30 }), act('jog'), 0.6).life
    expect([spent.stats.stress, spent.energySpent]).toEqual([35 - 2 + 4, 31])
  })
  it('restores less with each rest', () => {
    const first = finishActivity(testLife({ energySpent: 5 }), act('sleep-in'), GOOD_SCORE)
    expect([first.life.energySpent, first.life.restsThisYear, first.life.stats.stress]).toEqual([2, 1, 32])
    expect(first.entry.changes).toContainEqual({ key: 'energy', delta: 3 })
    const second = finishActivity(first.life, act('sleep-in'), GOOD_SCORE)
    expect([second.life.energySpent, second.life.stats.stress]).toEqual([0, 30])
    expect(finishActivity(testLife(), act('sleep-in'), GOOD_SCORE).entry.text).toMatch(/already rested\.$/)
  })
  it('scales earnings and keeps prices fixed', () => {
    const pay = (score: number) => finishActivity(testLife(), act('warung-shift'), score).life.money - 215000
    expect([pay(0.9), pay(0.6), pay(0.3), pay(0.1)]).toEqual([90000, 60000, 30000, 0])
  })
  it('says why an activity is closed, and why one is open', () => {
    expect(offer(testLife(), 'bimbel').blocked).toBe('You need Rp 250.000. You have Rp 215.000.')
    expect(offer(testLife(), 'motorbike').blocked).toBe('From age 17, with a SIM C licence')
    expect(offer(testLife({ age: 17 }), 'motorbike').blocked).toBe('You need Rp 8.000.000. You have Rp 215.000.')
    expect(offer(testLife(), 'osis')).toMatchObject({ blocked: null, openNote: 'Open to you: Reputation 60+' })
    expect(offer(testLife({ stats: { ...testLife().stats, reputation: 40 } }), 'osis').blocked).toContain('Reputation 60')
    expect(offer(testLife({ energySpent: 9 }), 'gym').overwork).toBe(true)
    expect(offer(testLife({ energySpent: 5, restsThisYear: 1 }), 'sleep-in').energyGain).toBe(2)
    expect(() => finishActivity(testLife(), act('bimbel'), 0.9)).toThrow(/You need/)
  })
  it('records only the changes that really happened', () => {
    const at = (stats: Partial<Life['stats']>) => finishActivity(testLife({ stats: { ...testLife().stats, ...stats } }), act('jog'), 0.6).entry.changes.map((c) => c.key)
    expect(at({ stress: 0 })).not.toContain('stress')
    expect(at({ health: 100 })).not.toContain('health')
    expect(at({})).toEqual(['health', 'stress'])
  })
  it('never words a fail as a success', () => {
    expect(finishActivity(testLife(), act('study-exam'), 0.1).entry.text).toBe('Study for the exam: it did not go well this time.')
  })

  it('makes a new friend on a good result, named in the journal', () => {
    const made = finishActivity(testLife(), act('new-friend'), 0.9)
    const friend = made.life.people.at(-1)!
    expect(friend).toMatchObject({ id: 'p-4', relation: 'friend', gender: 'male', age: 16, closeness: 40 })
    expect(testLife().people.some((p) => p.name === friend.name)).toBe(false)
    expect(made.entry.text).toBe(`You made a new friend: ${friend.name}.`)
    expect(made.life.rng).not.toBe(testLife().rng)
    for (const score of [0.1, 0.3]) expect(finishActivity(testLife(), act('new-friend'), score).life.people).toHaveLength(3)
  })
  it('cooks with your mother and calls a grandmother first', () => {
    const cooked = finishActivity(testLife(), act('cook'), 0.6)
    expect(cooked.life.people[0]!.closeness).toBe(74)
    expect(cooked.life.spentWith).toEqual(['p-1'])
    expect(cooked.entry.people).toEqual([{ id: 'p-1', delta: 4 }])
    expect(finishActivity(testLife(), act('cook'), 0.1).life.people[0]!.closeness).toBe(68)
    expect(offer(testLife({ people: testLife().people.slice(1) }), 'cook').blocked).toBe('You have no mother.')
    expect(offer(testLife(), 'call-nenek').blocked).toBe('You have no grandparents.')
    const grand = (id: string, gender: 'female' | 'male') => ({ id, name: id, relation: 'grandparent' as const, gender, age: 70, closeness: 50 })
    const called = finishActivity(testLife({ people: [grand('p-8', 'male'), grand('p-9', 'female')] }), act('call-nenek'), GOOD_SCORE)
    expect(called.entry.people).toEqual([{ id: 'p-9', delta: 4 }])
    expect(called.life.spentWith).toEqual(['p-9'])
    expect(offer(testLife({ people: [grand('p-9', 'female')] }), 'call-nenek').def.title).toBe('Call Nenek')
  })
  it('calls Kakek, and says he, when the only grandparent is a grandfather', () => {
    const kakek = { id: 'p-8', name: 'p-8', relation: 'grandparent' as const, gender: 'male' as const, age: 70, closeness: 50 }
    const life = testLife({ people: [kakek] })
    expect([offer(life, 'call-nenek').def.title, offer(life, 'call-nenek').def.description]).toEqual(['Call Kakek', 'Your grandfather loves hearing from you.'])
    expect(finishActivity(life, act('call-nenek'), GOOD_SCORE).entry.text).toBe('You called Kakek. He talked for an hour.')
  })
  it('brings the family to dinner', () => {
    const sis = { id: 'p-4', name: 'Rina', relation: 'sibling' as const, gender: 'female' as const, age: 12, closeness: 50 }
    const ate = finishActivity(testLife({ people: [...testLife().people, sis] }), act('family-dinner'), GOOD_SCORE)
    expect(ate.entry.people).toEqual([{ id: 'p-1', delta: 2 }, { id: 'p-2', delta: 2 }, { id: 'p-4', delta: 2 }])
    expect(ate.life.spentWith).toEqual(['p-1', 'p-2', 'p-4'])
    expect(ate.life.people[2]!.closeness).toBe(60) // a friend is not family
  })
  it('adds study effort by result, only for enrolled activities, and sets a flag on a good result', () => {
    expect(finishActivity(testLife(), act('homework'), GOOD_SCORE).life.school.effort).toBe(1)
    expect(finishActivity(testLife(), act('homework'), 0.3).life.school.effort).toBe(0.5)
    expect(finishActivity(testLife(), act('homework'), 0.1).life.school.effort).toBe(0)
    expect(finishActivity(testLife(), act('jog'), GOOD_SCORE).life.school.effort).toBe(0)
    expect(finishActivity(testLife({ age: 17 }), act('entrance-test'), GOOD_SCORE).life.flags).toEqual(['passed-entrance'])
    expect(finishActivity(testLife({ age: 17 }), act('entrance-test'), 0.3).life.flags).toEqual([])
  })
  it('shows study activities only while enrolled', () => {
    const out = testLife({ school: { ...testLife().school, at: null } })
    expect(offersFor(testLife(), 'school', pack).some((o) => o.def.id === 'homework')).toBe(true)
    expect(offersFor(out, 'school', pack).some((o) => o.def.id === 'homework')).toBe(false)
  })
  it('opens the entrance test from 17, with SMA, SMK or Paket C', () => {
    expect(offer(testLife({ age: 17 }), 'entrance-test').blocked).toBeNull()
    expect(offer(testLife({ age: 16 }), 'entrance-test').blocked).toBe('From age 17.')
    expect(offer(testLife({ age: 19, school: { ...testLife().school, at: null, done: ['tk', 'sd', 'smp'] } }), 'entrance-test').blocked).toBe('Needs SMA, SMK or Paket C.')
  })
  it('never blocks a free or earning activity for debt, and keeps them open through years of debt', () => {
    const debt = testLife({ money: -5_000_000 })
    for (const id of ['sleep-in', 'warung-shift', 'save-bank', 'join-bpjs']) expect(offer({ ...debt, age: 30 }, id).blocked).toBeNull()
    expect(offer(debt, 'bimbel').blocked).toBe('You need Rp 250.000. You have −Rp 5.000.000.')
    let life: Life = { ...debt, age: 30 }
    for (let i = 0; i < 2; i++) {
      life = ageUp({ ...life, money: Math.min(life.money, -1000) }, pack)
      expect(life.money).toBeLessThan(0)
      expect(offer(life, 'sleep-in').blocked).toBeNull()
      expect(offer(life, 'warung-shift').blocked).toBeNull()
    }
    const free = offersFor({ ...debt, age: 30 }, 'money', pack).filter((o) => (o.def.money ?? 0) >= 0)
    expect(free.every((o) => !o.blocked?.startsWith('You need'))).toBe(true)
  })
  it('shows work activities to a student who holds a job, and closed to a school-leaver without one', () => {
    const uni = testLife({ age: 19, school: { ...testLife().school, at: 'uni', year: 0, field: 'business', funding: 'self' }, job: { careerId: 'shop', step: 0, performance: 50, years: 0 } })
    expect(offer(uni, 'extra-hours').blocked).toBeNull()
    const jobless = testLife({ age: 22, school: { ...testLife().school, at: null } })
    expect(offer(jobless, 'extra-hours').blocked).toBeTruthy()
    expect(offersFor({ ...uni, job: null }, 'school', pack).some((o) => o.def.id === 'extra-hours')).toBe(false)
  })
})
