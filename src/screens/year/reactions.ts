import { energyLeft } from '../../life/energy'
import type { Life } from '../../life/types'

export type Reaction = 'ill' | 'tired' | 'stressed' | 'happy' | 'idle'
export type AgeGroup = 'baby' | 'child' | 'teen' | 'adult' | 'senior'

export function pickReaction(life: Life, ill: boolean): Reaction {
  if (ill) return 'ill'
  if (energyLeft(life) <= 0) return 'tired'
  if (life.stats.stress >= 60) return 'stressed'
  if (life.stats.happiness >= 70) return 'happy'
  return 'idle'
}

export const ageGroup = (age: number): AgeGroup =>
  age <= 2 ? 'baby' : age <= 11 ? 'child' : age <= 17 ? 'teen' : age <= 59 ? 'adult' : 'senior'

export const LINES: Record<Reaction, Record<AgeGroup, readonly string[]>> = {
  ill: {
    baby: ['Waaah... I feel warm.', 'Sniff... tummy hurts.'],
    child: ['Aduh, I feel so weak.', 'I need a little nap.'],
    teen: ['Not feeling great today.', 'Rest first, okay?'],
    adult: ['Feeling under the weather.', 'Some tea and rest, maybe.'],
    senior: ['Aduh, my bones ache, Nak.', 'Let me sit a while.'],
  },
  tired: {
    baby: ['Hoaam...', 'So sleepy... nap time.'],
    child: ['Aduh, so tired.', 'Hoaam, sleepy.'],
    teen: ['So tired today.', 'Need a nap, honestly.'],
    adult: ['What a long day.', 'A warm teh would be nice.'],
    senior: ['Time for a little rest.', 'My eyes feel heavy, Nak.'],
  },
  stressed: {
    baby: ['Waaah!', 'Uuu... uuu...'],
    child: ['Aduh, too much stuff.', 'My head feels all fuzzy.'],
    teen: ['My head is so full.', 'Breathe in, breathe out.'],
    adult: ['So much on my mind.', 'Pelan-pelan, take it easy.'],
    senior: ['Do not worry, Nak.', 'One thing at a time.'],
  },
  happy: {
    baby: ['Hehe!', 'Giggle giggle!'],
    child: ['Yay, this is fun!', 'Hehe, so happy!'],
    teen: ['Today feels good!', 'Hehe, I am in a good mood.'],
    adult: ['Life is good right now.', 'Feeling pretty great, hehe.'],
    senior: ['Eh, ada apa, Nak?', 'Hehe, what a lovely day.'],
  },
  idle: {
    baby: ['Hmm?', 'Goo?'],
    child: ['What is it?', 'Wanna play?'],
    teen: ['Hm? What is up?', 'Just chilling.'],
    adult: ['Yes? What is it?', 'Taking it easy today.'],
    senior: ['Yes, Nak?', 'Come sit with me, Nak.'],
  },
}

export function lineFor(r: Reaction, age: number, rand: () => number = Math.random): string {
  const lines = LINES[r][ageGroup(age)]
  return lines[Math.min(lines.length - 1, Math.floor(rand() * lines.length))]!
}
