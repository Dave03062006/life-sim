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
    baby: ['Huhu... hangat.', 'Mau dipeluk, Bu...'],
    child: ['Aduh, badanku lemas.', 'Aku mau tidur dulu ya.'],
    teen: ['Lagi nggak enak badan.', 'Istirahat dulu, deh.'],
    adult: ['Badan lagi tidak enak.', 'Minum obat dulu, ya.'],
    senior: ['Wah, badan pegal, Nak.', 'Sebentar, Nak, duduk dulu.'],
  },
  tired: {
    baby: ['Hoaam...', 'Ngantuk, mau bobo.'],
    child: ['Capek, mau rebahan.', 'Hoaam, ngantuk.'],
    teen: ['Capek banget hari ini.', 'Butuh tidur, nih.'],
    adult: ['Hari ini panjang sekali.', 'Teh hangat dulu, yuk.'],
    senior: ['Hmm, mau istirahat dulu.', 'Mata sudah berat, Nak.'],
  },
  stressed: {
    baby: ['Ngeeek!', 'Uuu... uuu...'],
    child: ['Duh, banyak banget.', 'Aku pusing, nih.'],
    teen: ['Kepala penuh, nih.', 'Tarik napas dulu, ya.'],
    adult: ['Banyak yang dipikirkan.', 'Pelan-pelan saja, ya.'],
    senior: ['Jangan dipikirkan, Nak.', 'Hmm, pelan-pelan saja.'],
  },
  happy: {
    baby: ['Hehe!', 'Ayaaa!'],
    child: ['Yeay, seru!', 'Hehe, senang!'],
    teen: ['Hari ini asyik, deh!', 'Hehe, lagi senang.'],
    adult: ['Hidup lagi baik, nih.', 'Alhamdulillah, senang.'],
    senior: ['Eh, ada apa, Nak?', 'Hehe, hari yang indah.'],
  },
  idle: {
    baby: ['Ba-ba?', 'Hmm?'],
    child: ['Ada apa?', 'Main yuk!'],
    teen: ['Hm? Kenapa?', 'Santai dulu, yuk.'],
    adult: ['Ya? Ada apa?', 'Santai saja hari ini.'],
    senior: ['Ya, Nak?', 'Duduk sini, Nak.'],
  },
}

export function lineFor(r: Reaction, age: number, rand: () => number = Math.random): string {
  const lines = LINES[r][ageGroup(age)]
  return lines[Math.min(lines.length - 1, Math.floor(rand() * lines.length))]!
}
