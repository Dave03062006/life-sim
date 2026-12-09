import { describe, expect, it } from 'vitest'
import { testLife } from '../../life/testLife'
import type { JournalEntry, Person } from '../../life/types'
import { albumPages, clip, closenessStamp, familyOf, lastMoment, statCauses } from './album'
import { LINES, pickReaction } from './reactions'

const label = (p: ReturnType<typeof albumPages>[number]) => (p.kind === 'stage' ? `stage ${p.stage}` : p.kind)
const entry = (o: Partial<JournalEntry>): JournalEntry => ({ age: 0, kind: 'activity', text: 't', changes: [], ...o })

describe('album', () => {
  it('gives a baby only Today and Family', () => {
    expect(albumPages(testLife({ age: 1 })).map(label)).toEqual(['today', 'family'])
  })

  it('lists earlier stages newest first with memory captions', () => {
    const life = testLife({ age: 13, memories: [{ id: 'm', age: 7, text: 'Lost my first tooth', people: [] }] })
    const pages = albumPages(life)
    expect(pages.map(label)).toEqual(['today', 'stage child', 'stage small-child', 'stage baby', 'family'])
    expect(pages[1]).toMatchObject({ caption: 'Age 6–11 · ' + clip('Lost my first tooth') })
  })

  it('falls back to the first event, then to the age range', () => {
    const life = testLife({ age: 7, journal: [entry({ age: 4, kind: 'event', text: 'Fell off a bike' }), entry({ age: 4, kind: 'event', text: 'Later' })] })
    const [, small, baby] = albumPages(life)
    expect(small).toMatchObject({ caption: 'Age 3–5 · Fell off a bike' })
    expect(baby).toMatchObject({ caption: 'Age 0–2' })
  })

  it('clips long text to 40 with an ellipsis', () => {
    const c = clip('x'.repeat(50))
    expect(c).toHaveLength(40)
    expect(c.endsWith('…')).toBe(true)
    expect(clip('short')).toBe('short')
  })

  it('lists only this year causes for a stat', () => {
    const life = testLife({
      age: 10,
      journal: [
        entry({ age: 9, text: 'old', changes: [{ key: 'stress', delta: 5 }] }),
        entry({ age: 10, text: 'exam', changes: [{ key: 'stress', delta: 4 }, { key: 'smarts', delta: 1 }] }),
        entry({ age: 10, text: 'nap', changes: [{ key: 'health', delta: 1 }] }),
      ],
    })
    expect(statCauses(life, 'stress')).toEqual([{ text: 'exam', delta: 4 }])
  })

  it('stamps closeness at the band edges', () => {
    expect([34, 35, 69, 70].map(closenessStamp)).toEqual(['Jauh', 'Biasa', 'Biasa', 'Dekat'])
  })

  it('finds the family, and nobody when they are gone', () => {
    const crush: Person = { id: 'c', name: 'C', relation: 'crush', gender: 'female', age: 16, closeness: 50 }
    const life = testLife({ people: [...testLife().people, crush] })
    expect(familyOf(life).map((p) => p.relation)).toEqual(['mother', 'father'])
    expect(familyOf(testLife({ people: [] }))).toEqual([])
  })

  it('finds the last moment with a person', () => {
    const life = testLife({ journal: [entry({ text: 'first', people: [{ id: 'p-1', delta: 1 }] }), entry({ text: 'second', people: [{ id: 'p-1', delta: 1 }] }), entry({ text: 'other' })] })
    expect(lastMoment(life, 'p-1')).toBe('second')
    expect(lastMoment(life, 'zzz')).toBeNull()
  })

  it('picks reactions in order', () => {
    const calm = testLife({ stats: { ...testLife().stats, stress: 10, happiness: 30 } })
    const tired = { ...calm, energySpent: 99 }
    const stressed = { ...tired, energySpent: 0, stats: { ...calm.stats, stress: 60, happiness: 90 } }
    const happy = { ...calm, stats: { ...calm.stats, happiness: 70 } }
    expect(pickReaction({ ...tired, stats: stressed.stats }, true)).toBe('ill')
    expect(pickReaction({ ...tired, stats: stressed.stats }, false)).toBe('tired')
    expect(pickReaction(stressed, false)).toBe('stressed')
    expect(pickReaction(happy, false)).toBe('happy')
    expect(pickReaction(calm, false)).toBe('idle')
  })

  it('has two kind lines for every reaction and age group', () => {
    for (const cells of Object.values(LINES)) {
      expect(Object.keys(cells)).toHaveLength(5)
      for (const lines of Object.values(cells)) {
        expect(lines).toHaveLength(2)
        for (const l of lines) {
          expect(l.length).toBeLessThanOrEqual(40)
          expect(l).not.toMatch(/alhamdulillah|insya|astaga|masya|amin\b|\b(bu|ibu|pak|bapak|mama|papa|ayah)\b|ba-ba/i)
        }
      }
    }
  })
})
