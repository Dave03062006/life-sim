import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { packFor } from '../content'
import { SettingsDialog } from './SettingsDialog'
import { useSettings } from '../engine/settings'

it('lists each condition with at least one source link opening in a new tab', () => {
  render(<SettingsDialog onClose={() => {}} />)
  for (const def of packFor('indonesia').illnesses) {
    const links = within(screen.getByText(def.name, { selector: 'li > b' }).parentElement!).getAllByRole('link', { hidden: true })
    expect(links.length).toBeGreaterThan(0)
    expect(links[0]!.getAttribute('rel')).toBe('noreferrer')
    expect(links[0]!.getAttribute('target')).toBe('_blank')
  }
})

it('turns desk life off and keeps it off', async () => {
  useSettings.getState().reset()
  render(<SettingsDialog onClose={() => {}} />)
  const box = screen.getByRole('checkbox', { name: /desk life/i }) as HTMLInputElement
  expect(box.checked).toBe(true)
  fireEvent.click(box)
  expect(useSettings.getState().deskLife).toBe(false)
  expect(JSON.parse(localStorage.getItem('life-sim-settings')!).state.deskLife).toBe(false)
  localStorage.setItem('life-sim-settings', JSON.stringify({ state: { style: 'flat', sound: true, reducedMotion: 'system', relaxed: false }, version: 1 }))
  useSettings.setState({ deskLife: true }) // a fresh page starts from the default
  await useSettings.persist.rehydrate()
  expect(useSettings.getState().deskLife).toBe(true) // an old save without the key falls back to on
})
