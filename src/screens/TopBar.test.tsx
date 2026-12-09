import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { App } from '../app/App'
import { useApp } from '../app/store'
import { gameClock } from '../engine/clock'
import { createSaves } from '../engine/save/saves'
import { memoryStore } from '../engine/save/storage'
import { useSettings } from '../engine/settings'
import { testLife } from '../life/testLife'

const start = async () => {
  useSettings.getState().reset()
  useApp.setState(useApp.getInitialState())
  await useApp.getState().boot(createSaves(memoryStore()))
  useApp.setState({ life: testLife(), screen: 'year' })
  render(<App />)
}

it('switches skin at once and remembers it', async () => {
  await start()
  await userEvent.click(screen.getByRole('button', { name: 'Pixel' }))
  expect(document.documentElement.dataset.style).toBe('pixel')
  expect(useSettings.getState().style).toBe('pixel')
  expect(screen.getByRole('button', { name: 'Pixel' }).getAttribute('aria-pressed')).toBe('true')
})

it('turns sound, motion and relaxed play on and off', async () => {
  await start()
  await userEvent.click(screen.getByRole('button', { name: 'Sound on' }))
  expect(useSettings.getState().sound).toBe(false)
  await userEvent.click(screen.getByRole('button', { name: 'Settings' }))
  await userEvent.click(screen.getByRole('checkbox', { name: 'Reduce motion' }))
  await userEvent.click(screen.getByRole('checkbox', { name: 'Relaxed mini-games' }))
  expect(useSettings.getState()).toMatchObject({ reducedMotion: 'on', relaxed: true })
  expect(document.documentElement.dataset.motion).toBe('reduce')
})

it('opens categories with 1 to 8 and closes with Escape', async () => {
  await start()
  await userEvent.keyboard('3')
  expect(useApp.getState().openCategory).toBe('body')
  await userEvent.keyboard('{Escape}')
  expect(useApp.getState().openCategory).toBeNull()
  act(() => useApp.getState().begin('futsal'))
  await userEvent.keyboard('5')
  expect(useApp.getState().openCategory).toBeNull()
})

it('runs a dialog that holds focus, names its note and gives focus back', async () => {
  await start()
  const button = screen.getByRole('button', { name: 'Settings' })
  await userEvent.click(button)
  const dialog = screen.getByRole('dialog', { name: 'Settings' })
  expect(dialog.getAttribute('aria-modal')).toBe('true')
  expect(dialog.contains(document.activeElement)).toBe(true)
  expect(screen.getByText('This is a game. Its health figures are simplified from the sources it lists, and it is not medical advice.')).toBeTruthy()
  await userEvent.keyboard('3')
  expect(useApp.getState().openCategory).toBeNull()
  await userEvent.keyboard('{Escape}')
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(document.activeElement).toBe(button)
})

afterEach(() => vi.unstubAllGlobals())

it('lets the player turn motion back on when the device asks for less', async () => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(prefers-reduced-motion: reduce)',
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
  await start()
  await userEvent.click(screen.getByRole('button', { name: 'Settings' }))
  const box = screen.getByRole('checkbox', { name: 'Reduce motion' }) as HTMLInputElement
  expect(box.checked).toBe(true)
  await userEvent.click(box)
  expect(useSettings.getState().reducedMotion).toBe('off')
  expect(document.documentElement.dataset.motion).not.toBe('reduce')
})

it('keeps focus on the checkbox you just toggled', async () => {
  await start()
  await userEvent.click(screen.getByRole('button', { name: 'Settings' }))
  const box = screen.getByRole('checkbox', { name: 'Reduce motion' })
  await userEvent.click(box)
  expect(document.activeElement).toBe(box)
})

it('switches the art style during a mini-game, and pauses it while settings are open', async () => {
  await start()
  act(() => useApp.getState().begin('futsal'))
  gameClock.stop() // the test drives the frames
  act(() => gameClock.tick(0))
  act(() => gameClock.tick(100))
  const before = screen.getByTestId('marker').style.left
  await userEvent.click(screen.getByRole('button', { name: 'Pixel' }))
  expect(document.documentElement.dataset.style).toBe('pixel')
  expect(screen.getByTestId('marker').style.left).toBe(before)
  expect(useApp.getState().lastResult).toBeNull()
  await userEvent.click(screen.getByRole('button', { name: 'Settings' }))
  expect(gameClock.paused).toBe(true)
  expect(document.querySelector('.top')!.hasAttribute('inert')).toBe(true)
  await userEvent.click(screen.getByRole('button', { name: 'Close' }))
  expect(gameClock.paused).toBe(false)
  expect(document.querySelector('.top')!.hasAttribute('inert')).toBe(false)
})

it('gives focus back to the game, not the Settings button, after closing Settings mid-game', async () => {
  await start()
  act(() => useApp.getState().begin('futsal'))
  gameClock.stop() // the test drives the frames
  act(() => gameClock.tick(0))
  await userEvent.click(screen.getByRole('button', { name: 'Settings' }))
  await userEvent.keyboard('{Escape}')
  const game = screen.getByRole('dialog', { name: 'Futsal practice' })
  expect(game.contains(document.activeElement)).toBe(true)
  for (const ms of [100, 200, 300, 400]) act(() => gameClock.tick(ms)) // past the grace after resuming
  await userEvent.keyboard(' ')
  act(() => gameClock.tick(410))
  expect(useApp.getState().lastResult).not.toBeNull()
})
