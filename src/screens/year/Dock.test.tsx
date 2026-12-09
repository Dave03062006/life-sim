import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { energyBudget } from '../../life/energy'
import { testLife } from '../../life/testLife'
import { Dock } from './Dock'

it('marks the energy pip the last action spent', () => {
  const at = (left: number) => {
    const life = testLife()
    return <Dock life={{ ...life, energySpent: energyBudget(life) - left }} open={null} onToggle={() => {}} onAgeUp={() => {}} />
  }
  const { container, rerender } = render(at(4))
  expect(container.querySelectorAll('.pips i.spent')).toHaveLength(0)
  rerender(at(3))
  const pips = [...container.querySelectorAll('.pips i')]
  expect(container.querySelectorAll('.pips i.spent')).toHaveLength(1)
  expect(pips[3]!.className).toContain('spent')
})
