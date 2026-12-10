import { create } from 'zustand'
import { packFor } from '../content'
import type { ActivityDef, EventDef, ResultTier } from '../content/types'
import { createRng, randomSeed } from '../engine/random'
import { createSaves, type SaveFile, type Saves } from '../engine/save/saves'
import { indexedDbStore, memoryStore } from '../engine/save/storage'
import { useSettings } from '../engine/settings'
import { finishActivity, GOOD_SCORE, offersFor } from '../life/activities'
import { drawEvents, dropStale, resolveEvent, type EventTier } from '../life/events'
import { modifiersFor } from '../life/modifiers'
import { lifestyleBlocked, sell as sellItem, sellBlocked, setLifestyle as applyLifestyle } from '../life/money'
import { findMove, takePath as takeMove } from '../life/path'
import { personById } from '../life/people'
import { treat, treatmentOffers } from '../life/treatment'
import { actionsFor, afterEvent, giveGift, queuePersonEvent, talk, timeActivity, type PersonActionId } from '../life/personActions'
import { cleanName, rollLife, type LifeRoll } from '../life/roll'
import type { CategoryId, Interest, JournalEntry, Life, Lifestyle, PendingEvent } from '../life/types'
import { ageUp, newLife } from '../life/year'
import type { Modifiers } from '../minigames/framework'

export type Screen = 'title' | 'new-life' | 'year' | 'summary' | 'past'

export interface AppState {
  ready: boolean
  screen: Screen
  past: Life[]
  roll: LifeRoll | null // only while screen is 'new-life'
  confirmAbandon: boolean
  summaryId: string | null // life id shown on the summary screen
  life: Life | null
  openCategory: CategoryId | null
  playing: { def: ActivityDef; mods: Modifiers; seed: number; personId?: string } | null
  lastResult: { def: ActivityDef; tier: ResultTier; entry: JournalEntry } | null
  birthday: number | null
  settingsOpen: boolean
  pendingEvent: PendingEvent | null // life.pendingEvents[0] once nothing else is showing
  askingInterest: boolean
  jobBoardOpen: boolean
  lastEvent: { def: EventDef; tier: EventTier; entry: JournalEntry } | null
  boot(saves?: Saves): Promise<void>
  goTitle(): void // ignored while a game, event or dialog shows
  newRoll(seed?: number): void
  editRoll(patch: Partial<Pick<LifeRoll, 'name' | 'gender'>>): void
  startLife(): void // with an unfinished active life, sets confirmAbandon and waits
  answerAbandon(yes: boolean): void
  continueLife(): void
  showPast(): void
  showSummary(lifeId: string): void
  replaceSaves(file: SaveFile): void // sets the life and past, persists, goes to the title
  open(category: CategoryId | null): void
  begin(activityId: string): void // a blocked activity is ignored; one with no mini-game finishes at once as Good
  finish(score: number): void // acts once per activity
  closeResult(): void
  ageUp(): void
  endBirthday(): void
  setSettingsOpen(open: boolean): void
  decide(actionId: string, mannerId: string): void
  closeEvent(): void
  setInterest(interest: Interest): void // answers the romance question, or changes the answer later
  personAction(personId: string, action: PersonActionId): void
  takePath(id: string): void // a blocked or unknown move is ignored; saves, and leaves the sheet open
  setLifestyle(lifestyle: Lifestyle): void // ignored before you live on your own
  sell(itemId: string): void // a blocked sale is ignored
  setJobBoardOpen(open: boolean): void
}

let saves: Saves | null = null
let booting: Promise<void> | null = null
let loading = false
const persist = (life: Life | null) => void saves?.store({ version: 5, active: life, past: useApp.getState().past }).catch(() => {}) // a failed save must not break the game
const localSaves = (): Saves => {
  try {
    return createSaves(indexedDbStore('life-sim', 'saves'))
  } catch {
    return createSaves(memoryStore()) // no browser storage: play on, unsaved
  }
}
/** After a crash: keep the save as save-damaged and start clean. */
export const setAsideSave = (): Promise<void> => localSaves().setAside()
/** A dialog is up or a turn is under way: nothing else may start. */
const busy = (s: AppState) =>
  !s.life || s.playing !== null || s.lastResult !== null || s.birthday !== null || s.pendingEvent !== null || s.lastEvent !== null || s.askingInterest
/** Runs once the romance question is answered; null means show the next event. */
let resume: (() => void) | null = null
/** Every per-life dialog closed: a new or imported life starts with none of the old one's. */
function cleanSlate(): Partial<AppState> {
  resume = null
  return { askingInterest: false, pendingEvent: null, lastEvent: null, lastResult: null, playing: null, birthday: null, openCategory: null, jobBoardOpen: false }
}
/** The first pending event that can show, or the romance question before one with a romance option; saves any dropped. */
function showNext(given: Life): Partial<AppState> {
  const pack = packFor(given.country)
  const life = dropStale(given, pack)
  if (life !== given) persist(life)
  const pending = life.pendingEvents[0] ?? null
  const ev = pending && pack.events.find((e) => e.id === pending.eventId)
  if (life.interest === null && ev?.actions?.some((a) => a.romance)) {
    resume = null
    return { life, pendingEvent: null, askingInterest: true }
  }
  return { life, pendingEvent: pending }
}

export const useApp = create<AppState>()((set, get) => {
  const play = (life: Life, def: ActivityDef, personId?: string) => {
    const rng = createRng(life.rng)
    const seed = rng.int(0, 2 ** 31)
    const advanced = { ...life, rng: rng.state }
    persist(advanced) // a reload mid-game must not replay the same seed
    set({ life: advanced, playing: { def, mods: modifiersFor(life, def, useSettings.getState().relaxed), seed, personId } })
  }
  const saveAndShow = (life: Life) => {
    persist(life)
    set({ life, ...showNext(life) })
  }
  /** Starts the rolled life, moving any active one to past lives; one save holds both. */
  const born = (roll: LifeRoll) => {
    const { life: old, past } = get()
    const pack = packFor('indonesia')
    const life = newLife({ ...roll, name: cleanName(roll.name), startAge: 0 })
    const birth = pack.milestones[0]
    const withBirth = birth ? { ...life, journal: [{ age: 0, kind: 'milestone' as const, text: birth, changes: [] }] } : life
    set({ ...cleanSlate(), past: old ? [...past, old] : past, screen: 'year', roll: null, confirmAbandon: false })
    saveAndShow(drawEvents(withBirth, pack))
  }
  return {
    ready: false,
    screen: 'title',
    past: [],
    roll: null,
    confirmAbandon: false,
    summaryId: null,
    life: null,
    openCategory: null,
    playing: null,
    lastResult: null,
    birthday: null,
    settingsOpen: false,
    pendingEvent: null,
    askingInterest: false,
    jobBoardOpen: false,
    lastEvent: null,
    boot(given) {
      // StrictMode runs the boot effect twice: share one load, never reload over newer play.
      if (booting && (loading || get().ready)) return booting
      loading = true
      saves = given ?? localSaves()
      booting = saves
        .load()
        .then((file) => {
          const { active, past } = file
          if (active?.death) {
            // a save from before death ended lives: it belongs in past lives
            set({ ready: true, past: [...past, active], life: null })
            return persist(null)
          }
          set({ ready: true, past, life: active, ...(active && showNext(active)) })
        })
        .finally(() => {
          loading = false
        })
      return booting
    },
    goTitle() {
      const s = get()
      if (s.screen === 'year' && busy(s)) return
      set({ screen: 'title', roll: null, confirmAbandon: false, openCategory: null, jobBoardOpen: false })
    },
    newRoll(seed) {
      let next = seed ?? randomSeed()
      while (seed === undefined && next === get().roll?.seed) next = randomSeed() // a re-roll always changes
      set({ screen: 'new-life', roll: rollLife(next), confirmAbandon: false })
    },
    editRoll(patch) {
      const { roll } = get()
      if (roll) set({ roll: { ...roll, ...patch } })
    },
    startLife() {
      const { roll, life } = get()
      if (!roll || !cleanName(roll.name)) return
      if (life && !life.death) return set({ confirmAbandon: true })
      born(roll)
    },
    answerAbandon(yes) {
      const { roll, confirmAbandon } = get()
      if (!confirmAbandon) return
      if (!yes || !roll) return set({ confirmAbandon: false })
      born(roll)
    },
    continueLife() {
      if (get().life) set({ screen: 'year' })
    },
    showPast: () => set({ screen: 'past' }),
    showSummary(lifeId) {
      if (get().past.some((l) => l.id === lifeId)) set({ screen: 'summary', summaryId: lifeId })
    },
    replaceSaves(file) {
      set({ ...cleanSlate(), life: file.active, past: file.past, screen: 'title', roll: null, confirmAbandon: false, summaryId: null, ...(file.active && showNext(file.active)) })
      persist(file.active)
    },
    open: (openCategory) => set({ openCategory }),
    begin(activityId) {
      const { life } = get()
      if (!life || busy(get())) return
      const pack = packFor(life.country)
      if (activityId.startsWith('treat:')) {
        const [, illnessId = '', treatmentId = ''] = activityId.split(':')
        const o = treatmentOffers(life, pack).find((x) => x.def.id === activityId)
        if (!o || o.blocked) return
        const { life: next, entry } = treat(life, illnessId, treatmentId, pack)
        set({ life: next, lastResult: { def: o.def, tier: 'good', entry } })
        return persist(next)
      }
      const def = pack.activities.find((a) => a.id === activityId)
      if (!def) return
      const offer = offersFor(life, def.category, pack).find((o) => o.def.id === activityId)
      if (!offer || offer.blocked) return
      if (def.makes === 'crush' && life.interest === null) {
        set({ askingInterest: true }) // the romance question comes first
        resume = () => get().begin(activityId)
        return
      }
      if (def.minigame) return play(life, def)
      const { life: next, tier, entry } = finishActivity(life, def, GOOD_SCORE)
      set({ life: next, lastResult: { def, tier, entry } })
      persist(next)
    },
    finish(score) {
      const { life, playing, lastResult } = get()
      if (!life || !playing || lastResult) return
      const { life: next, tier, entry } = finishActivity(life, playing.def, score, playing.personId)
      set({ life: next, lastResult: { def: playing.def, tier, entry } })
      persist(next)
    },
    closeResult: () => set({ playing: null, lastResult: null }),
    ageUp() {
      const { life } = get()
      if (!life || busy(get())) return
      const pack = packFor(life.country)
      const aged = ageUp(life, pack)
      if (aged.death) {
        set({ life: null, past: [...get().past, aged], screen: 'summary', summaryId: aged.id, openCategory: null })
        return persist(null)
      }
      const next = drawEvents(aged, pack)
      set({ life: next, birthday: next.age, openCategory: null })
      persist(next)
    },
    endBirthday() {
      const { life } = get()
      set({ birthday: null, ...(life && showNext(life)) })
    },
    setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
    decide(actionId, mannerId) {
      const { life, pendingEvent, lastEvent } = get()
      if (!life || !pendingEvent || lastEvent) return
      const pack = packFor(life.country)
      const def = pack.events.find((e) => e.id === pendingEvent.eventId)!
      const resolved = resolveEvent(life, pack, actionId, mannerId)
      const next = afterEvent(resolved.life, pendingEvent.eventId, pendingEvent.cast, resolved.tier)
      if (resolved.skipped) return saveAndShow(next) // skipped silently
      persist(next)
      set({ life: next, pendingEvent: null, lastEvent: { def, tier: resolved.tier, entry: resolved.entry } })
    },
    closeEvent() {
      const { life, lastEvent } = get()
      if (!life || !lastEvent) return
      set({ lastEvent: null, ...showNext(life) })
    },
    setInterest(interest) {
      const { life, askingInterest } = get()
      if (!life) return
      const next = { ...life, interest }
      persist(next)
      if (!askingInterest) return set({ life: next }) // changed later, from Settings
      set({ life: next, askingInterest: false })
      const then = resume
      resume = null
      if (then) then()
      else set(showNext(next))
    },
    personAction(personId, action) {
      const { life } = get()
      if (!life || busy(get())) return
      const person = personById(life, personId)
      const offer = actionsFor(life, personId).find((a) => a.id === action)
      if (!person || !offer || offer.blocked) return
      if (action === 'time') return play(life, timeActivity(person), personId)
      if (action === 'gift') {
        const { life: next } = giveGift(life, personId)
        persist(next)
        return set({ life: next })
      }
      if (action === 'ask-out' && life.interest === null) {
        set({ askingInterest: true })
        resume = () => get().personAction(personId, action)
        return
      }
      saveAndShow(action === 'talk' ? talk(life, personId) : queuePersonEvent(life, action, personId))
    },
    takePath(id) {
      const { life } = get()
      if (!life || busy(get())) return
      const pack = packFor(life.country)
      const move = findMove(life, id, pack)
      if (!move || move.blocked) return
      const next = takeMove(life, id, pack)
      persist(next)
      set({ life: next })
    },
    setLifestyle(lifestyle) {
      const { life } = get()
      if (!life || lifestyleBlocked(life, lifestyle) || busy(get())) return
      const next = applyLifestyle(life, lifestyle)
      persist(next)
      set({ life: next })
    },
    sell(itemId) {
      const { life } = get()
      if (!life || busy(get()) || sellBlocked(life, itemId, packFor(life.country))) return
      const next = sellItem(life, itemId, packFor(life.country))
      persist(next)
      set({ life: next })
    },
    setJobBoardOpen: (jobBoardOpen) => set({ jobBoardOpen }),
  }
})
