import { act, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useSettings } from '../../engine/settings'
import { PageTurn, REDUCED_MS, TURN_MS } from './PageTurn'

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  vi.useRealTimers()
  useSettings.getState().update({ reducedMotion: 'off' })
})

it('ends after TURN_MS', () => {
  const onDone = vi.fn<() => void>()
  render(<PageTurn age={7} newStage={false} onDone={onDone} />)
  act(() => void vi.advanceTimersByTime(TURN_MS - 1))
  expect(onDone).not.toHaveBeenCalled()
  act(() => void vi.advanceTimersByTime(1))
  expect(onDone).toHaveBeenCalledTimes(1)
})

it('skips to the end on a tap or a key, once', () => {
  const onDone = vi.fn<() => void>()
  render(<PageTurn age={7} newStage={false} onDone={onDone} />)
  fireEvent.pointerDown(window)
  fireEvent.keyDown(window, { key: 'Enter' })
  act(() => void vi.advanceTimersByTime(TURN_MS * 2))
  expect(onDone).toHaveBeenCalledTimes(1)
})

it('shows confetti only when a new stage starts', () => {
  const { container, rerender } = render(<PageTurn age={6} newStage onDone={() => {}} />)
  expect(container.querySelector('.turn-confetti')).not.toBeNull()
  rerender(<PageTurn age={7} newStage={false} onDone={() => {}} />)
  expect(container.querySelector('.turn-confetti')).toBeNull()
})

it('fades the room wash, then ends, with reduced motion', () => {
  useSettings.getState().update({ reducedMotion: 'on' })
  const onDone = vi.fn<() => void>()
  const { container } = render(<PageTurn age={7} newStage onDone={onDone} />)
  expect(onDone).not.toHaveBeenCalled()
  expect(container.querySelector('.turn-sky')).not.toBeNull()
  expect(container.querySelector('.leaf')).toBeNull()
  act(() => void vi.advanceTimersByTime(REDUCED_MS))
  expect(onDone).toHaveBeenCalledTimes(1)
})
it('lights the page and the room through one day', () => {
  const { container } = render(<PageTurn age={7} newStage={false} onDone={() => {}} />)
  expect(container.querySelector('.turn-sky')).not.toBeNull()
  expect(container.querySelector('.leaf .sky')).not.toBeNull()
})
