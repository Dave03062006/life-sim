import { expect, it } from 'vitest'
import { QUESTIONS } from './bank'
import type { QuizQuestion } from './types'

const SUBJECTS = ['maths', 'science', 'english', 'indonesia', 'general', 'chat'] as const

/** Ids and prompts that appear more than once. */
const repeated = (qs: QuizQuestion[], key: 'id' | 'prompt') => qs.map((q) => q[key]).filter((v, i, all) => all.indexOf(v) !== i)

it('has a sound bank', () => {
  expect(QUESTIONS.length).toBeGreaterThanOrEqual(150)
  for (const s of SUBJECTS) expect(QUESTIONS.filter((q) => q.subject === s).length).toBeGreaterThanOrEqual(15)
  for (const l of ['sd', 'smp', 'sma'] as const) expect(QUESTIONS.filter((q) => q.level === l).length).toBeGreaterThanOrEqual(30)
  for (const q of QUESTIONS) expect({ id: q.id, choices: q.choices.length, distinct: new Set(q.choices).size, answer: [0, 1, 2, 3].includes(q.answer) }).toEqual({ id: q.id, choices: 4, distinct: 4, answer: true })
})

it('has no repeated ids or prompts', () => {
  expect(repeated(QUESTIONS, 'id')).toEqual([])
  expect(repeated(QUESTIONS, 'prompt')).toEqual([])
})

it('the repeat check can fail', () => {
  const first = QUESTIONS[0]!
  expect(repeated([first, { ...first, id: 'other' }], 'prompt')).toEqual([first.prompt])
  expect(repeated([first, { ...first, prompt: 'other' }], 'id')).toEqual([first.id])
})
