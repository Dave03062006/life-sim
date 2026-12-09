import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { App } from '../app/App'
import { GAME_NAME, MEDICAL_NOTE } from '../app/name'
import { exportText } from '../app/backup'
import { useApp } from '../app/store'
import { useSettings } from '../engine/settings'
import { createSaves } from '../engine/save/saves'
import { memoryStore } from '../engine/save/storage'
import { testLife } from '../life/testLife'

const download = vi.hoisted(() => vi.fn<(name: string, text: string) => void>())
vi.mock('../app/backup', async (orig) => ({ ...(await orig<typeof import('../app/backup')>()), downloadText: download }))

const boot = async (active = testLife()) => {
  const saves = createSaves(memoryStore())
  await saves.store({ version: 5, active, past: [] })
  useApp.setState(useApp.getInitialState())
  await useApp.getState().boot(saves)
  render(<App />)
}

it('offers Continue for an active life, and goes back to it', async () => {
  await boot()
  expect(screen.getByRole('heading', { name: GAME_NAME })).toBeTruthy()
  await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
  expect(useApp.getState().screen).toBe('year')
  await userEvent.click(screen.getByRole('button', { name: 'Menu' }))
  expect(useApp.getState().screen).toBe('title')
  expect(useApp.getState().life!.id).toBe('life-test')
})

it('has no Continue without an active life, and opens the roll', async () => {
  useApp.setState(useApp.getInitialState())
  await useApp.getState().boot(createSaves(memoryStore()))
  render(<App />)
  expect(screen.queryByRole('button', { name: 'Continue' })).toBeNull()
  await userEvent.click(screen.getByRole('button', { name: 'Start a life' }))
  await waitFor(() => expect(useApp.getState().screen).toBe('new-life'), { timeout: 2000 })
})

const upload = (text: string) =>
  userEvent.upload(screen.getByLabelText('Import file'), new File([text], 'saves.json', { type: 'application/json' }))

it('exports the current saves', async () => {
  await boot()
  await userEvent.click(screen.getByRole('button', { name: 'Export' }))
  expect(download).toHaveBeenCalledWith('life-sim-saves.json', exportText({ version: 5, active: useApp.getState().life, past: [] }))
})

it('replaces saves with a valid file only on yes', async () => {
  await boot()
  const file = { version: 5 as const, active: null, past: [testLife({ id: 'old' })] }
  await upload(exportText(file))
  expect(screen.getByText('Replace your current life and past lives with this file?')).toBeTruthy()
  await userEvent.click(screen.getByRole('button', { name: 'Keep mine' }))
  expect(useApp.getState().life!.id).toBe('life-test')
  await upload(exportText(file))
  await userEvent.click(screen.getByRole('button', { name: 'Replace' }))
  expect(useApp.getState().life).toBeNull()
  expect(useApp.getState().past.map((l) => l.id)).toEqual(['old'])
})

it('refuses a file that is not a save', async () => {
  await boot()
  await upload('nope')
  expect((await screen.findByRole('alert')).textContent).toBe("That file isn't a life-sim save, or it's damaged.")
  expect(useApp.getState().life!.id).toBe('life-test')
})

it('has Import as a button reachable by Tab, and survives an unreadable file', async () => {
  await boot()
  const button = screen.getByRole('button', { name: 'Import' })
  button.focus()
  await userEvent.tab({ shift: true })
  await userEvent.tab()
  expect(document.activeElement).toBe(button)
  const broken = new File(['x'], 'saves.json', { type: 'application/json' })
  broken.text = () => Promise.reject(new Error('unreadable'))
  await userEvent.upload(screen.getByLabelText('Import file'), broken)
  expect((await screen.findByRole('alert')).textContent).toContain("isn't a life-sim save")
})

it('makes the page and the top bar inert while the import question shows', async () => {
  await boot()
  await upload(exportText({ version: 5, active: null, past: [] }))
  await screen.findByRole('dialog', { name: 'Import saves' })
  for (const name of ['Continue', 'Start a life', 'Export', 'Import', 'Settings']) expect(screen.getByRole('button', { name }).closest('[inert]')).not.toBeNull()
  expect(screen.getByRole('button', { name: 'Keep mine' }).closest('[inert]')).toBeNull()
  await userEvent.click(screen.getByRole('button', { name: 'Keep mine' }))
  expect(screen.getByRole('button', { name: 'Settings' }).closest('[inert]')).toBeNull()
})

it('shows the medical note', async () => {
  await boot()
  expect(screen.getByText(MEDICAL_NOTE)).toBeTruthy()
})

it('opens the cover, then starts a new life', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: false })
  try {
    useApp.setState(useApp.getInitialState())
    await useApp.getState().boot(createSaves(memoryStore()))
    const newRoll = vi.spyOn(useApp.getState(), 'newRoll')
    useApp.setState({ newRoll })
    render(<App />)
    const btn = screen.getByRole('button', { name: 'Start a life' })
    fireEvent.click(btn)
    fireEvent.click(btn)
    vi.advanceTimersByTime(699)
    expect(newRoll).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(newRoll).toHaveBeenCalledTimes(1)
  } finally {
    vi.useRealTimers()
  }
})

it('starts at once with reduced motion', async () => {
  useSettings.getState().update({ reducedMotion: 'on' })
  useApp.setState(useApp.getInitialState())
  await useApp.getState().boot(createSaves(memoryStore()))
  const newRoll = vi.spyOn(useApp.getState(), 'newRoll')
  useApp.setState({ newRoll })
  render(<App />)
  try {
    fireEvent.click(screen.getByRole('button', { name: 'Start a life' }))
    expect(newRoll).toHaveBeenCalledTimes(1)
  } finally {
    useSettings.getState().update({ reducedMotion: 'system' })
  }
})

it('never starts a life if the title unmounts during the opening', async () => {
  vi.useFakeTimers()
  try {
    useApp.setState(useApp.getInitialState())
    await useApp.getState().boot(createSaves(memoryStore()))
    const newRoll = vi.spyOn(useApp.getState(), 'newRoll')
    useApp.setState({ newRoll })
    const { unmount } = render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Start a life' }))
    unmount()
    vi.advanceTimersByTime(2000)
    expect(newRoll).not.toHaveBeenCalled()
  } finally {
    vi.useRealTimers()
  }
})

it('keeps the medical note out of the album note card', async () => {
  await boot()
  expect(screen.getByText(MEDICAL_NOTE).className).toBe('note')
  expect(document.querySelector('.album-note')).toBeNull()
})
