import type { CategoryId, Interest, Life, Person, StageId } from '../../life/types'

export const CATEGORY: Record<CategoryId, { label: string; blurb: string }> = {
  school: { label: 'School', blurb: 'Classes, exams and clubs. This becomes Work once you leave school.' },
  mind: { label: 'Mind', blurb: 'Read, learn and think. Mostly Smarts.' },
  body: { label: 'Body', blurb: 'Sports and training. Health and Looks.' },
  health: { label: 'Health', blurb: 'Doctors, medicine and habits. Treat illness before it gets worse.' },
  people: { label: 'People', blurb: 'Family, friends and romance. Closeness grows when you show up.' },
  money: { label: 'Money', blurb: 'Earn it, save it, spend it.' },
  fun: { label: 'Fun', blurb: 'Play, music and going out. Happiness up, Stress down.' },
  rest: { label: 'Rest', blurb: 'Rest gives energy back. Each rest this year restores less than the one before.' },
}

const WORK = { label: 'Work', blurb: 'Jobs, promotions and side gigs. Where your days go now.' }
const shown = (life: Life, category: CategoryId) => (category === 'school' && life.school.at === null ? WORK : CATEGORY[category])

/** School becomes Work once you leave it. */
export const categoryLabel = (life: Life, category: CategoryId): string => shown(life, category).label
export const categoryBlurb = (life: Life, category: CategoryId): string => shown(life, category).blurb

// shortcut: Indonesian school names for every country; move into the content pack when a second country arrives.
export const STAGE_LABEL: Record<StageId, string> = {
  baby: 'Baby',
  'small-child': 'Toddler',
  child: 'SD',
  'early-teen': 'SMP',
  'late-teen': 'SMA',
  'young-adult': 'Young adult',
  adult: 'Adult',
  senior: 'Senior',
}

export function relationLabel({ relation, gender }: Person): string {
  const female = gender === 'female'
  switch (relation) {
    case 'sibling': return female ? 'Sister' : 'Brother'
    case 'grandparent': return female ? 'Grandmother' : 'Grandfather'
    case 'spouse': return female ? 'Wife' : 'Husband'
    case 'child': return female ? 'Daughter' : 'Son'
    default: return relation[0]!.toUpperCase() + relation.slice(1)
  }
}

export const INTEREST_LABEL: [Interest, string][] = [
  ['women', 'Women'],
  ['men', 'Men'],
  ['both', 'Both'],
  ['none', 'Nobody yet'],
]
