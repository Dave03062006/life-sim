// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { packFor } from '../content'
import { CAUSE } from '../life/death'
import { simulateLife } from './simulate'

const LIVES = Number(process.env.SIMULATE_LIVES ?? 1000)

describe('simulateLife', () => {
  it('plays random lives to a believable end (1,000 here; npm run simulate plays 10,000)', () => {
    const pack = packFor('indonesia')
    const sims = Array.from({ length: LIVES }, (_, i) => simulateLife(i + 1, pack))
    const deaths = sims.map((s) => s.life.death)
    const ages = deaths.map((d) => d?.age ?? -1).sort((a, b) => a - b)
    const share = (cause: string) => deaths.filter((d) => d?.cause === cause).length / deaths.length
    const median = ages[Math.floor(LIVES / 2)]!
    expect(deaths.every((d) => d !== null)).toBe(true)
    expect(median).toBeGreaterThanOrEqual(70)
    expect(median).toBeLessThanOrEqual(78) // Dave: median death 70-78 (BPS 2024 life expectancy 74.15)
    const names = new Set(pack.illnesses.map((d) => d.name))
    const illnessShare = deaths.filter((d) => d && names.has(d.cause)).length / deaths.length
    expect(illnessShare).toBeGreaterThanOrEqual(0.2)
    expect(illnessShare).toBeLessThanOrEqual(0.7)
    const caught = new Set(sims.flatMap((s) => [...s.illnessIds]))
    expect(pack.illnesses.map((d) => d.id).filter((id) => !caught.has(id))).toEqual([]) // every condition can happen
    expect(share(CAUSE.accident)).toBeLessThan(0.05) // 0.05% a year over ~80 years: 1 - 0.9995^80 ≈ 3.9%
    expect(share(CAUSE.health)).toBeLessThan(0.3)
    const jobShare = sims.filter((s) => s.jobAt30).length / LIVES
    const money = sims.map((s) => s.moneyAt40).filter((m): m is number => m !== null).sort((a, b) => a - b)
    const medianMoney = money[Math.floor(money.length / 2)]!
    expect(jobShare).toBeGreaterThanOrEqual(0.5)
    expect(medianMoney).toBeGreaterThan(0)
    const offered = new Set(sims.flatMap((s) => [...s.offered]))
    const unreachable = pack.activities.map((a) => a.id).filter((id) => !offered.has(id))
    expect(unreachable).toEqual([]) // spec 10.6: no activity is unreachable
    const drawn = new Set(sims.flatMap((s) => s.life.seenEvents))
    // the random bot never romances, marries or has a child, so these cannot fire in the simulation (each is covered by its own test)
    const BOT_NEVER = ['note-from-crush', 'ad-school-meeting', 'ad-school-supplies', 'ad-homework-help', 'news-ad-report-card', 'se-kids-weekend', 'baby-talk', 'baby-talk-partner', 'spouse-bad-week', 'spouse-anniversary', 'child-late-night', 'child-funny']
    const silent = pack.events.filter((e) => e.weight > 0 && !drawn.has(e.id) && !BOT_NEVER.includes(e.id)).map((e) => e.id)
    expect(silent).toEqual([]) // every drawable event fires in at least one life
    expect(sims.flatMap((s) => s.stuck)).toEqual([]) // every year of every life has an open activity
    console.log(`lives ${LIVES}: median ${median}, oldest ${ages[LIVES - 1]}, accident ${share(CAUSE.accident)}, health ${share(CAUSE.health)}, illness ${illnessShare}, causes ${JSON.stringify(Object.fromEntries([...new Set(deaths.map((d) => d!.cause))].map((c) => [c, share(c)])))}, caught ${caught.size}/${pack.illnesses.length}, job at 30 ${jobShare}, median money at 40 ${medianMoney}`)
  }, 1_800_000) // npm run simulate (10,000 lives) takes 7 to 11 minutes
})
