import { renderHook } from '@testing-library/react'
import { expect, it } from 'vitest'
import { FADE_MS, panelMotion, useSticky } from './motion'

it('opens slower than it closes, from below and tilted', () => {
  const p = panelMotion(false)
  expect(p.initial).toMatchObject({ y: 24, rotate: -1.5, opacity: 0 })
  expect(p.exit).toMatchObject({ y: 24, opacity: 0 })
  expect(p.exit.transition.duration).toBe(0.2)
  expect(p.transition.type).toBe('spring')
})
it('only fades, briefly, when motion is reduced', () => {
  const p = panelMotion(true)
  expect(p.initial).toEqual({ opacity: 0 })
  expect(p.transition.duration).toBeLessThanOrEqual(FADE_MS / 1000)
})
it('keeps the last value once it goes null', () => {
  const { result, rerender } = renderHook(({ v }) => useSticky(v), { initialProps: { v: 'a' as string | null } })
  rerender({ v: null })
  expect(result.current).toBe('a')
})
