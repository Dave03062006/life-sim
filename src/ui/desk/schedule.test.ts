import { expect, it } from 'vitest'
import { canHappen, nextGap, pickHappening } from './schedule'

it('waits 40 to 90 seconds', () => {
  expect(nextGap(() => 0)).toBe(40000)
  expect(nextGap(() => 0.999999)).toBeLessThan(90000)
})

it('picks both kinds', () => {
  expect(pickHappening(() => 0)).toBe('wind')
  expect(pickHappening(() => 0.99)).toBe('ladybug')
})

it('never runs two at once or over a panel', () => {
  const ok = { running: null, panelOpen: false, hidden: false, reduced: false, enabled: true } as const
  expect(canHappen(ok)).toBe(true)
  expect(canHappen({ ...ok, running: 'wind' })).toBe(false)
  expect(canHappen({ ...ok, panelOpen: true })).toBe(false)
  expect(canHappen({ ...ok, hidden: true })).toBe(false)
  expect(canHappen({ ...ok, reduced: true })).toBe(false)
  expect(canHappen({ ...ok, enabled: false })).toBe(false)
})
