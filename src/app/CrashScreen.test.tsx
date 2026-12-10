import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { CrashScreen } from './CrashScreen'

const Boom = (): never => {
  throw new Error('boom')
}

it('shows a way out instead of a blank page when the game crashes', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {}) // React logs the caught error
  render(<CrashScreen><Boom /></CrashScreen>)
  expect(screen.getByRole('alert').textContent).toContain('Something went wrong')
  expect(screen.getByRole('button', { name: 'Set this save aside' })).toBeTruthy()
})
