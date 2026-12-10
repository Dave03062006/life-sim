import { packFor } from '../content'
import { netWorth } from './money'
import type { Life, Memory, Person, Stats } from './types'

export interface LifeSummary {
  name: string
  age: number
  ended: 'died' | 'unfinished'
  cause: string | null
  memories: Memory[]
  stats: Stats
  netWorth: number // money plus the resale value of belongings
  leftBehind: Person[] // living people, closest first
  closing: string
}

export const CLOSING_LINES: Record<'young' | 'middle' | 'old' | 'debt' | 'unfinished', string[]> = {
  young: ['It was too short, and it still mattered.', 'A short life, and the people in it will carry it.'],
  middle: ['A life in full swing, with much done and more hoped for.', 'You left your mark on the years you had.'],
  debt: ['A life cut short under a weight of debt.', 'The bills outlived you, and so did the people who loved you.'],
  old: ['A long life, lived all the way through.', 'So many years, and so many people who knew you.'],
  unfinished: ['This story was left for another time.', 'The rest of this life is still unwritten.'],
}

export function summaryOf(life: Life): LifeSummary {
  const worth = netWorth(life, packFor(life.country))
  const band = !life.death ? 'unfinished' : life.age < 70 && worth < 0 ? 'debt' : life.age < 30 ? 'young' : life.age >= 70 ? 'old' : 'middle'
  const lines = CLOSING_LINES[band]
  return {
    name: life.name,
    age: life.age,
    ended: life.death ? 'died' : 'unfinished',
    cause: life.death?.cause ?? null,
    memories: life.memories.toSorted((a, b) => a.age - b.age),
    stats: life.stats,
    netWorth: worth,
    leftBehind: life.people.toSorted((a, b) => b.closeness - a.closeness),
    closing: lines[Math.abs(life.rng) % lines.length]!, // stable for a given life
  }
}
