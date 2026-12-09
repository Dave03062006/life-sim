import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { testLife } from '../../life/testLife'
import { Album } from './AlbumView'

const toFamily = () => { for (let i = 0; i < 5; i++) fireEvent.click(screen.getByRole('button', { name: 'Next page' })) }

afterEach(() => vi.useRealTimers())

it('flips with the buttons and the arrow keys and returns with Today', () => {
  const { container } = render(<Album life={testLife()} ill={false} />)
  fireEvent.click(screen.getByRole('button', { name: 'Next page' }))
  expect(screen.getByText(/^Age 12–14/)).toBeTruthy()
  fireEvent.click(screen.getByRole("button", { name: 'Next page' }))
  expect(screen.getByText(/^Age 6–11/)).toBeTruthy()
  fireEvent.keyDown(container.querySelector('.album')!, { key: 'ArrowLeft' })
  expect(screen.getByText(/^Age 12–14/)).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Today' }))
  expect(screen.getByRole('button', { name: 'Poke Raka Pratama' })).toBeTruthy()
})

it('returns to Today when the year changes', async () => {
  const { rerender } = render(<Album life={testLife()} ill={false} />)
  fireEvent.click(screen.getByRole('button', { name: 'Next page' }))
  expect(screen.queryByRole('button', { name: 'Poke Raka Pratama' })).toBeNull()
  rerender(<Album life={testLife({ age: 17 })} ill={false} />)
  expect(await screen.findByRole('button', { name: 'Poke Raka Pratama' })).toBeTruthy()
})

it('pokes the character and announces a line', () => {
  render(<Album life={testLife()} ill={false} />)
  fireEvent.click(screen.getByRole('button', { name: 'Poke Raka Pratama' }))
  expect(screen.getByRole('status').textContent).not.toBe('')
})

it('ignores a second poke within a second', () => {
  vi.useFakeTimers()
  vi.spyOn(Math, 'random').mockReturnValueOnce(0).mockReturnValueOnce(0.99)
  render(<Album life={testLife()} ill={false} />)
  const poke = screen.getByRole('button', { name: 'Poke Raka Pratama' })
  fireEvent.click(poke)
  const first = screen.getByRole('status').textContent
  act(() => void vi.advanceTimersByTime(500))
  fireEvent.click(poke)
  expect(screen.getByRole('status').textContent).toBe(first)
  vi.restoreAllMocks()
})

it('shows the family with stamps and a note card', async () => {
  render(<Album life={testLife()} ill={false} />)
  toFamily()
  const mother = await screen.findByRole('button', { name: /Siti/ })
  expect(mother.parentElement!.className).toBe("album-family")
  expect(mother.textContent).toContain('Dekat')
  fireEvent.click(mother)
  expect(screen.getByText('Mother · 42')).toBeTruthy()
  expect(screen.getByRole('dialog', { name: /Siti/ }).className).toBe('album-note')
  expect(document.querySelector('.note')).toBeNull()
  expect(screen.getByText(/No moments yet/)).toBeTruthy()
  fireEvent.keyDown(document, { key: 'Escape' })
  await waitFor(() => expect(screen.queryByText('Mother · 42')).toBeNull())
})

it('says "Just you now." when nobody is left', async () => {
  render(<Album life={testLife({ people: [] })} ill={false} />)
  toFamily()
  expect(await screen.findByText('Just you now.')).toBeTruthy()
})

it('keeps focus in the album after a flip and on the poke button after a poke', () => {
  const { container } = render(<Album life={testLife()} ill={false} />)
  const album = container.querySelector<HTMLElement>('.album')!
  const poke = screen.getByRole('button', { name: 'Poke Raka Pratama' })
  poke.focus()
  fireEvent.click(poke)
  expect(document.activeElement).toBe(poke)
  fireEvent.keyDown(poke, { key: 'ArrowRight' })
  expect(album.contains(document.activeElement)).toBe(true)
  fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' })
  expect(screen.getByText(/^Age 6–11/)).toBeTruthy()
})
