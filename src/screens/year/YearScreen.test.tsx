import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { MotionGlobalConfig } from 'motion/react'
import { App } from '../../app/App'
import { useApp } from '../../app/store'
import { createSaves } from '../../engine/save/saves'
import { memoryStore } from '../../engine/save/storage'
import { useSettings } from '../../engine/settings'
import { testLife } from '../../life/testLife'
import { TURN_MS } from './PageTurn'

const start = async () => {
  useSettings.getState().update({ reducedMotion: 'on' })
  useApp.setState(useApp.getInitialState())
  await useApp.getState().boot(createSaves(memoryStore()))
  useApp.setState({ life: testLife({ age: 16 }), screen: 'year' })
  render(<App />)
}

it('shows who you are and what you can do', async () => {
  await start()
  expect(screen.getByRole('heading', { name: 'Raka Pratama' })).toBeTruthy()
  expect(screen.getByRole('meter', { name: 'Health' }).getAttribute('aria-valuenow')).toBe('58')
  expect(screen.getAllByRole('meter')).toHaveLength(6)
  expect(screen.getByText('Rp 215.000')).toBeTruthy()
  expect(screen.getByText('10 of 10 left')).toBeTruthy()
  for (const name of ['School', 'Mind', 'Body', 'Health', 'People', 'Money', 'Fun', 'Rest']) expect(screen.getByRole('button', { name })).toBeTruthy()
  expect(screen.getByRole('button', { name: /Turn 17/ })).toBeTruthy()
})

it('opens a category and explains what is closed', async () => {
  await start()
  await userEvent.click(screen.getByRole('button', { name: 'Money' }))
  expect(screen.getAllByRole('button', { name: /energy|Rp|No energy|From age/ }).length).toBeGreaterThanOrEqual(6)
  const bike = screen.getByRole('button', { name: /Buy a motorbike/ }) as HTMLButtonElement
  expect(bike.disabled).toBe(true)
  expect(bike.textContent).toContain('From age 17, with a SIM C licence')
})

it('rests, and shows the change in the journal', async () => {
  await start()
  act(() => useApp.setState({ life: testLife({ energySpent: 5 }) }))
  await userEvent.click(screen.getByRole('button', { name: 'Rest' }))
  await userEvent.click(screen.getByRole('button', { name: /Sleep in/ }))
  await userEvent.click(screen.getByRole('button', { name: 'Back to your year' }))
  expect(screen.getByText('8 of 10 left')).toBeTruthy()
  await waitFor(() => expect(screen.getByText('Energy +3')).toBeTruthy()) // the result's own copy leaves as it closes
})

it('ages up', async () => {
  await start()
  await userEvent.click(screen.getByRole('button', { name: /Turn 17/ }))
  expect(screen.getByRole('button', { name: /Turn 18/ })).toBeTruthy()
  expect(screen.getByText(/became a KTP/)).toBeTruthy()
})

it('turns the page for a moment, then the new year', async () => {
  await start()
  useSettings.getState().update({ reducedMotion: 'off' })
  vi.useFakeTimers()
  try {
    act(() => useApp.getState().ageUp())
    expect(document.querySelector('.turn')).not.toBeNull()
    act(() => vi.advanceTimersByTime(TURN_MS))
    expect(document.querySelector('.turn')).toBeNull()
  } finally {
    vi.useRealTimers()
  }
})

it('locks the page behind a mini-game', async () => {
  await start()
  act(() => useApp.setState({ life: testLife() }))
  expect(document.querySelector('.app')!.hasAttribute('inert')).toBe(false)
  act(() => useApp.getState().begin('futsal'))
  expect(document.querySelector('.app')!.hasAttribute('inert')).toBe(true)
})

it('gives focus back to the card that was pressed, and Escape closes a result', async () => {
  await start()
  act(() => useApp.setState({ life: testLife({ energySpent: 5 }) }))
  await userEvent.click(screen.getByRole('button', { name: 'Rest' }))
  const card = screen.getByRole('button', { name: /Sleep in/ })
  await userEvent.click(card)
  await userEvent.click(screen.getByRole('button', { name: 'Back to your year' }))
  expect(document.activeElement).toBe(card)
  await userEvent.click(card)
  await userEvent.keyboard('{Escape}')
  expect(useApp.getState().lastResult).toBeNull()
  expect(document.activeElement).toBe(card)
})

it('keeps the result text while it closes and then returns focus to the card', async () => {
  await start()
  act(() => useApp.setState({ life: testLife({ energySpent: 5 }) }))
  await userEvent.click(screen.getByRole('button', { name: 'Rest' }))
  const card = screen.getByRole('button', { name: /Sleep in/ })
  await userEvent.click(card)
  expect(screen.getByRole('dialog', { name: /Sleep in/ })).toBeTruthy()
  await userEvent.click(screen.getByRole('button', { name: 'Back to your year' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(document.activeElement).toBe(card)
})

it('opens Health with your illness and its treatment, and hides unknown ones', async () => {
  await start()
  const ill = (id: string, known: boolean) => ({ id, since: 7, stage: 0, known, treated: null })
  act(() => useApp.setState({ life: testLife({ age: 8, illnesses: [ill('dengue', true), ill('typhoid', false)] }) }))
  await userEvent.click(screen.getByRole('button', { name: 'Health' }))
  expect(screen.getByRole('heading', { name: 'Your health' })).toBeTruthy()
  expect(screen.getAllByText(/Your family pays\./).length).toBeGreaterThan(0)
  expect(screen.queryByText(/Typhoid/)).toBeNull()
})

it('returns focus to the job board button after the board has left', async () => {
  await start()
  act(() => useApp.setState({ life: testLife({ age: 20, school: { ...testLife().school, at: null, done: ['tk', 'sd', 'smp', 'sma'] } }) }))
  await userEvent.click(screen.getByRole('button', { name: 'Work' }))
  const btn = screen.getByRole('button', { name: /^Job board/ })
  MotionGlobalConfig.skipAnimations = false
  try {
    await userEvent.click(btn)
    await userEvent.click(within(screen.getByRole('dialog', { name: /^Job board/ })).getByRole('button', { name: /Close/ }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(document.activeElement).toBe(btn)
  } finally {
    MotionGlobalConfig.skipAnimations = true
  }
})

it('a key or tap that skips the page-turn cannot also press Age up', async () => {
  await start()
  act(() => useApp.setState({ life: testLife({ age: 8 }) }))
  useSettings.getState().update({ reducedMotion: 'off' })
  const calls = vi.fn<() => void>(useApp.getState().ageUp)
  act(() => useApp.setState({ ageUp: calls }))
  const button = screen.getByRole('button', { name: /Turn 9/ })
  await userEvent.click(button)
  expect(calls).toHaveBeenCalledTimes(1)
  // the key's default action (a click on the focused button) is cancelled
  expect(fireEvent.keyDown(button, { key: 'Enter' })).toBe(false)
  await waitFor(() => expect(document.querySelector('.turn')).toBeNull())
  // and so is a click that follows a tap which skipped the turn
  fireEvent.click(button)
  expect(calls).toHaveBeenCalledTimes(1)
})

it('writes in only the new year, and later entries appear at once', async () => {
  await start()
  await userEvent.click(screen.getByRole('button', { name: /Turn 17/ }))
  await waitFor(() => expect(useApp.getState().birthday).toBeNull())
  const write = () => document.querySelectorAll('.e.write').length
  expect(write()).toBeGreaterThan(0)
  const before = write()
  act(() => {
    const life = useApp.getState().life!
    useApp.setState({ life: { ...life, journal: [...life.journal, { age: life.age, kind: 'activity', text: 'Slept in.', changes: [] }] } })
  })
  const added = [...document.querySelectorAll('.e')].find((n) => n.textContent?.includes('Slept in.'))
  expect(added?.classList.contains('write')).toBe(false)
  expect(write()).toBe(before)
})

it('ignores a held key on Age up', async () => {
  await start()
  const button = screen.getByRole('button', { name: /Turn 17/ })
  expect(fireEvent.keyDown(button, { key: 'Enter' })).toBe(true)
  expect(fireEvent.keyDown(button, { key: 'Enter', repeat: true })).toBe(false)
})

it('closes only the stat card on Escape, leaving the activity sheet open', async () => {
  await start()
  await userEvent.click(screen.getByRole('button', { name: 'Rest' }))
  expect(useApp.getState().openCategory).toBe('rest')
  await userEvent.click(screen.getByRole('button', { name: 'Health: what changed' }))
  expect(screen.getByText('No changes yet this year')).toBeTruthy()
  await userEvent.keyboard('{Escape}')
  expect(useApp.getState().openCategory).toBe('rest')
  await userEvent.keyboard('{Escape}')
  expect(useApp.getState().openCategory).toBeNull()
})
