import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { StatBar } from './StatBar'

const causes = [{ text: 'Futsal with the team', delta: 3 }]

describe('StatBar stickers', () => {
  it("opens a note card listing this year's causes", async () => {
    render(<StatBar stat="health" value={60} causes={causes} />)
    await userEvent.click(screen.getByRole('button', { name: 'Health: what changed' }))
    expect(screen.getByText('Futsal with the team')).toBeTruthy()
    expect(screen.getByText('+3').className).toContain('up')
  })

  it('says "No changes yet this year" with no causes', async () => {
    render(<StatBar stat="health" value={60} causes={[]} />)
    await userEvent.click(screen.getByRole('button', { name: 'Health: what changed' }))
    expect(screen.getByText('No changes yet this year')).toBeTruthy()
  })

  it('closes on Escape, an outside tap, or the same sticker', async () => {
    render(<StatBar stat="health" value={60} causes={causes} />)
    const sticker = screen.getByRole('button', { name: 'Health: what changed' })
    const open = async () => {
      await userEvent.click(sticker)
      expect(screen.queryByText('Futsal with the team')).toBeTruthy()
    }
    const closed = () => expect(screen.queryByText('Futsal with the team')).toBeNull()
    await open()
    await userEvent.keyboard('{Escape}')
    await vi_waitGone()
    closed()
    expect(document.activeElement).toBe(sticker)
    await open()
    fireEvent.pointerDown(document.body)
    await vi_waitGone()
    closed()
    await open()
    await userEvent.click(sticker)
    await vi_waitGone()
    closed()
  })

  it("keeps the meter's accessible name", () => {
    render(<StatBar stat="health" value={60} causes={causes} />)
    expect(screen.getByRole('meter', { name: 'Health' })).toBeTruthy()
  })

  it('renders a plain label without causes', () => {
    render(<StatBar stat="health" value={60} />)
    expect(screen.queryByRole('button')).toBeNull()
  })
})

const vi_waitGone = () => new Promise((r) => setTimeout(r, 400))
