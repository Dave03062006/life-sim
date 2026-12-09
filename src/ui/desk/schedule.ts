export type Happening = 'wind' | 'ladybug'

export const MIN_GAP_MS = 40_000
export const MAX_GAP_MS = 90_000

export const nextGap = (rand: () => number) => MIN_GAP_MS + rand() * (MAX_GAP_MS - MIN_GAP_MS)

export const pickHappening = (rand: () => number): Happening => (rand() < 0.5 ? 'wind' : 'ladybug')

export function canHappen(s: { running: Happening | null; panelOpen: boolean; hidden: boolean; reduced: boolean; enabled: boolean }): boolean {
  return s.running === null && !s.panelOpen && !s.hidden && !s.reduced && s.enabled
}
