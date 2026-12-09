import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useSettings } from '../../engine/settings'
import { DeskLife } from './DeskLife'

beforeEach(() => {
  vi.useFakeTimers()
  useSettings.setState({ deskLife: true, reducedMotion: 'off' })
  vi.spyOn(Math, 'random').mockReturnValue(0) // wind, shortest gap
})
afterEach(() => vi.useRealTimers())

const start = () => act(() => void vi.advanceTimersByTime(40001))

it('removes the wind flag when unmounted mid-wind', () => {
  const r = render(<DeskLife panelOpen={false} />)
  start()
  expect(document.documentElement.dataset.wind).toBe('1')
  r.unmount()
  expect(document.documentElement.dataset.wind).toBeUndefined()
})

it('disappears when a panel opens', () => {
  const r = render(<DeskLife panelOpen={false} />)
  start()
  expect(r.container.querySelector('.desk-life')).not.toBeNull()
  r.rerender(<DeskLife panelOpen />)
  expect(r.container.querySelector('.desk-life')).toBeNull()
  expect(document.documentElement.dataset.wind).toBeUndefined()
})
