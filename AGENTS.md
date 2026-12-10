# Guide for AI helpers

Life Sim is a browser life simulator (Vite, React 19, TypeScript, Zustand, Vitest). Read the spec and plans before changing anything:

- Design: `docs/superpowers/specs/2026-11-16-life-sim-design.md`
- Plans: `docs/superpowers/plans/` (Plans 1 to 4 are done)

## Folder map

Folders marked (later) are in the spec but do not exist yet.

```
src/
  app/        the store, which screen is showing, backup.ts (export and import), sound, address options
  engine/     clock, randomness, saves, settings (input and motion come later)
  life/       the rules of a life, as plain TypeScript with no React; events.ts (drawing and resolving events),
              people.ts (family, friends, closeness), personActions.ts (Spend time, Talk, Give a gift, Ask out),
              roll.ts (the new-life roll), death.ts (the odds of dying each year), summary.ts (the life summary)
  content/    typed data: countries/indonesia/ (diseases/ and quiz/ come later)
  minigames/  framework.ts, then one folder per type (timing, tapping, memory, quiz, catch, typing)
  styles/     the two skins' tokens, the art manifest, sprite helpers
  screens/    TopBar, SettingsDialog, Title (with export and import), NewLife, ConfirmDialog, Summary, PastLives,
              year/ (EventDialog, InterestDialog, PeopleList and the rest of the year screen)
  ui/         shared parts: bar, icon, changes list, reduced-motion hook, `motion.ts` (panel presets), `desk/` (desk life)
  dev/        simulate.ts, the life simulator used by tests (a frame meter comes later)
tools/art/    the Python conversion scripts
scripts/      (later) browser checks: play-through, accessibility, keyboard, screenshots
public/art/   converted WebP art and its manifest
design/       source art, prompts and mockups; not part of the build
docs/         the design, build plans, (later) a code tour
```

## The diary look (Plan 8)

Spec: `docs/superpowers/specs/2026-12-09-diary-redesign-design.md`.

- Look: a desk, cream paper pages, tape, and *Patrick Hand* for headings, the age number and year lines. The Pixel skin keeps *Pixelify Sans* everywhere and has its own notebook styling. Colours live in the skin files, except the diary's paper and ink constants in `base.css`; the start screen cloth is the `--cloth` token.
- Motion (`src/ui/motion.ts`): `panelMotion(reduced)` and `veilMotion(reduced)` return the presets for panels and their veils; `useSticky(value)` keeps the last non-null value so a closing panel keeps its content; `FADE_MS` (120) is the reduced-motion fade. Under `prefers-reduced-motion` or the Settings option (`useReducedMotion()`) every movement is a fade of at most `FADE_MS`. Tests run with `MotionGlobalConfig.skipAnimations = true`.
- Age Up page-turn (the Sunset scroll): `src/screens/year/PageTurn.tsx`, lasting `TURN_MS` (900 ms). The light runs through one day (subuh, midday, maghrib, night) on the page and as a wash of at most 0.25 over the room (`@keyframes day` and `wash` in base.css). Pixel jumps between colours with `steps(1)`. Reduced motion shows only a 120 ms wash (`REDUCED_MS`). It can be skipped, and a held key (`repeat`) counts once, so a life never ages twice.
- Album profile: `AlbumView.tsx`, with the pure helpers in `album.ts` and `reactions.ts` (UI randomness uses `Math.random`, never the life's RNG). `StatBar` takes `causes` to show what changed a stat this year.
- Desk life: `src/ui/desk/`. `schedule.ts` picks a gap of 40 to 90 s and a happening (wind or ladybug); `canHappen` blocks it while one is running, a panel is open, the tab is hidden, motion is reduced, or the "Desk life" setting (`deskLife`, default on) is off.
- Start screen: `Title.tsx`, the cover opens over `COVER_MS`.
- Art: Dave's files are named `E_Start`, `E_StartTall`, `E_Desk` and `E_Kit` (a 4x4 sheet, order in `KIT` in `src/styles/art.ts`). `uiArt(name, skin)` and `kitSheet(skin)` return null until they are in the manifest, and the UI falls back to CSS stand-ins. Only the start images, the desk and the leaf and ladybug sprites are wired; the tape, corners, polaroids, stamps and ribbon stay CSS for now. `applySkin` sets `--desk` from `uiArt('desk', skin)`. `ambientPath` and the manifest `ambient` section are currently unused but kept.
- CSS lesson: component classes in `base.css` are global. Scope them under their screen or give them a prefix. A bare `.note` and a bare `.leaf` both leaked across screens during Plan 8.

## Commands

Node 22.12 or newer.

```bash
npm install
npm run dev       # dev server
npm run check     # type check and lint
npm test          # Vitest, one run
npm run build     # type check and production build
```

Run `npm run check`, `npm test` and `npm run build` before committing.

## Rules

- TypeScript strict, with `noUncheckedIndexedAccess`.
- `src/life/` is pure: no React, no DOM, no `Date`, no `Math.random`. All randomness comes from `src/engine/random.ts`.
- Components never hold raw colour values; colours come from the skin token files (`base.css` keeps the diary's paper/ink constants).
- Text is plain English inside the data. The game's name appears only as `GAME_NAME` (`src/app/name.ts`).
- Every unavailable activity states its reason. There are no once-a-year caps.
- Pixel art is displayed at exactly twice its logical size.
- Nothing is copied from BitLife.
- Scaled effects round half away from zero: `Math.sign(x) * Math.round(Math.abs(x))`.
- Spec numbers in use: result thresholds 0.25, 0.5, 0.85; result scales 0, 0.5, 1, 1.5; overwork +4 Stress and -2 Health per point; energy budgets 3, 5, 7, 9, 10, 12, 12, 8; minimum budget 2.
- Saves: IndexedDB database `life-sim`. Settings: localStorage `life-sim-settings`. The checksum only spots damage (anyone can recompute it), so `parseSave` also checks every field of each life (types, ranges, known values such as country, lifestyle and career; list entries one by one); a save that fails either check is kept aside as `save-damaged`. It also needs unique person ids, at most one spouse, known and unique belongings, known illnesses, and whole repeat counts of 0 or more. Money is held within ±1e13 (`MONEY_LIMIT` in stats.ts). If a render crashes anyway, `CrashScreen` (src/app) offers to set the save aside instead of leaving a blank page.
- Repeats: each repeat of an activity in a year scales its gains by 1/(1+times done). Only the first time is floored at +1, so free activities fade to nothing. A purchase repeated in the same year (buy, sell, buy again) gives no stat lift.
- Yearly calm (`openYear`): Stress −10, or −5 with a full-time job or after a failing report card (under 40), and none while in debt. The summary's closing line uses a debt band for a death before 70 with negative net worth.
- Debt (`money.ts`): past `DEEP_DEBT` (a year of normal living, Rp 42 juta) a life loses Happiness and Health each year, more the deeper it goes (capped), and is moved to a frugal lifestyle once it pays its own way; it stays locked to frugal (`lifestyleBlocked`) until the debt is back under that line. Any debt also skips the yearly Stress relief in `openYear`. The `debt-collector` event comes once a life at that depth.

## How to add an activity

1. Add an entry in `src/content/countries/indonesia/activities.ts` through the `a(...)` helper. The fields are defined in `src/content/types.ts`.
2. The helper sets the icon id to `act-<id>` (for example `act-futsal`). That id needs an entry in `tools/art/names.json` and a drawn icon. For a new icon, update the source sheet and rerun `python tools/art/build.py` (see `tools/art/README.md`). The display falls back to the category icon only when art is missing at runtime; that does not make the content test pass.
3. People activities can involve real people. `with: 'mother'` (or another relation) needs one such person, or the activity says "You have no mother."; a woman is picked first, so `with: 'grandparent'` calls a grandmother before a grandfather. It nudges their closeness +4 (scaled like a benefit, -2 on a fail) and counts as time together. `together: ['mother', 'father', 'sibling']` nudges everyone of those relations +2. `makes: 'friend'` adds a new same-age friend of the player's gender, closeness 40, on a Good or Great result; use `{name}` in its Good and Great lines.
4. Run `npm test`. The content test in `src/content/content.test.ts` checks the entry, including that its icon exists.

## How to add a stage's content

Every stage needs at least two activities in each open category. Add them with the `a(...)` helper as above, and use the `wider` table in `activities.ts` to widen which stages an existing activity covers. Stage events go in `events.ts`. `npm test` plays 1,000 lives that also go to school, take jobs and retire, and fails on bad content, so run it after every addition.

## Balance guard

`src/dev/simulate.ts` plays whole lives. `npm test` plays 1,000 and `npm run simulate` plays 10,000. The median age at death must stay between 70 and 78 (Dave), illness causes must be 20% to 70% of deaths, and every condition must be caught in at least one life; at least half of the lives must hold a job at 30, the median money at 40 must be above zero, and every activity must be offered unblocked in at least one life (spec 10.6). Fix an unreachable activity in content; do not add an allow-list. Change the odds in `death.ts` only with this test in view. `death.ts` follows the spec's odds, plus a 0.6 tier from age 100 and certain death at 115, which extends the spec.

## How to add a condition

1. Add an `IllnessDef` in `src/content/countries/indonesia/illnesses.ts` (fields in `src/content/types.ts`): onset by age, stages, untreated and treated outcomes, treatments.
2. It needs at least one source with a link, and its death and recovery figures come from that source. A test fails without one.
3. Tune only the onset chances, never the sourced figures, and keep each onset within a factor of two of its first value. Run `npm run simulate` to check the lifespan range.

## How to add a career

Add one `CareerDef` to `src/content/countries/indonesia/careers.ts` with the `ladder([...])` helper: one row per step as `[title, yearly salary in Rp, 'part'?]`. The entry requirements go in the second argument; the top step needs Reputation 60 unless you pass `top = false`. Put a source comment above the entry in the same style as the others: the monthly figure, where it was checked, and which rungs are game steps up. A figure with no source says so. Promotions and the job board come from the ladder, so nothing else needs wiring. `npm test` checks the ladder and plays lives that take it.

## How to add a belonging

1. Add a `BelongingDef` in `belongings.ts`: `price`, `resale`, and optionally `energy` (extra energy each year) or `livingCut` (a yearly cut in living costs). Put the source for the price in a comment.
2. Add an activity with `buys: '<belonging id>'` through the `a(...)` helper, so the player can reach it. The balance guard fails if that activity is never offered.
3. A career or event can ask for it with `{ kind: 'owns', item: '<id>', reason }`.

## How to add a path move

School and work moves live in `src/life/path.ts` (school) and `src/life/work.ts` (jobs, quit, retire, promote). A move is a `PathAction` with an `id`, a label, a detail and `blocked`: `null` when open, otherwise the reason in plain words. Never hide a closed move; say why it is closed. `pathActions` lists the moves, `findMove(life, id, pack)` finds any move by id, and `takePath(life, id, pack)` takes an open one and writes the journal line (it throws on a blocked or unknown id). Add the move to `pathActions` or `workMoves`, handle its id in `takePath` or `takeWorkMove`, and write tests that check both the open and the closed state.

## How to add an event

Add an `EventDef` to `src/content/countries/indonesia/events.ts` (type in `src/content/types.ts`). The content test checks it.

- `id`, `kind` (`choice` or `news`), `stages`, `weight` (0 turns it off), `big` (at most one big event per age-up), `title`, `text`.
- `cast`: roles to fill, such as `{ friend: 'friend' }`. Use `{friend}` in any text. A role picks among fitting people not already cast; if one cannot be filled the event does not fire.
- `when`: conditions that must all hold. Kinds: `stat` (min/max), `memory`, `no-memory`, `money` (min/max; max catches deep debt), `age` (min/max).
- Choice events have 2-5 `actions`, each with `label`, `chance` (0-100) and outcomes `success`, `mixed`, `fail`. An outcome has text, `effects`, `money`, `closeness` (role to change), `memory` (id and text, saved with the cast's people) and `addPerson` (a new crush, skipped when the romance question is unanswered or says none).
- `open`: `{ condition, note }` shows an action only when the condition holds. The note says why, for example "Open to you: your choice at 15".
- `romance: true` on an action needs the romance question answered first. Every choice event keeps at least two actions that are not romance, so nobody is boxed in.
- `recall`: `{ memory, text }` adds a "Remembered" line when you hold that memory.
- `art`: banner key in the art manifest; defaults to the event id.
- `manners`: override the default Calmly / Bluntly / With a joke.
- Memory casting: a held memory restricts a cast role to the memory's people only when the memory holds someone of that role's relation; a memory with nobody in it, or only people of another relation, leaves the role free (so write a person-less memory's person, like Rafi, by name).
- Open to you: every choice event needs at least one action with an `open` gate, whose note says why, and the lock must be able to show for the stage (a memory, a stat, money or a person that exists by then). Keep one action with no gate and no romance, so nobody is boxed in.
- Money-gated choices: a choice that costs money is gated on money (`open` with a `money` condition) as well as on any memory, so nobody picks what they cannot pay for.
- Situation fit: use `when` conditions (job, kids, a held belonging, age) so the event only fires for lives it suits. No arbitrary locks.
- Cast `{ relation, minAge }`: set `minAge` on a role so a sibling or cousin is old enough for the scene.
- No unmodelled family change: never write a new sibling, a death or a marriage unless the game models it.
- News is not illness: news events never read like an illness, because the illness system owns sickness.
- Memory recall: record a memory in one event's outcome, then recall it later with `recall`, a `memory` `when` or an `open` memory gate. Most Plan 7 memories are used by a later event; a few only record the moment.
- Per-stage gate: `content.test.ts` checks the spec section 6 counts of activities, choice events and news events for every stage; a new event or activity must keep it passing.
- Tone: follow the tone rules below. Events are recognisable life, written plainly and with humour that is not cruel.

## How people work

`src/life/people.ts`. A `Person` has a relation (mother, father, sibling, grandparent, friend, crush, partner), age, gender and closeness from 0 to 100. Each age-up everyone ages one year and loses 3 closeness (not below 0), unless you spent time with them that year (`spentWith`, cleared at age-up). You can keep eight friends; when a ninth arrives the least close of the existing eight drifts away (never the newcomer). Spending time, talking (1 energy) and giving a gift all count as time together. You can have one partner at a time. Memories keep the ids of the people in them. `life.interest` is null until the romance question is answered, then women, men, both or none; new crushes match it, and none means no romance actions and no crushes. It can be changed in Settings. The `look-for-love` activity (`makes: 'crush'`, needs `single`) asks the romance question first when it is unanswered. Queued person events must fit their cast (`ask-out` a crush, `propose` a partner, `wedding` a spouse), or `dropStale` drops them.
- Typing mini-games put a transparent input (`.typebox`) over the words so phone keyboards open; it sends each character through its input event, and Backspace through a kept space.

## How to add a mini-game type

1. Add the id to `MinigameType` in `src/content/types.ts`.
2. Write the rules in `src/minigames/<type>/rules.ts` against `GameRules` in `framework.ts`, with tests beside them.
3. Write the view in `src/minigames/<type>/View.tsx`.
4. Add an entry to `GAMES` in `src/minigames/registry.ts`: rules, view, an instruction and, if the game has a play button, its verb. `rulesFor` reads from there. `src/minigames/index.test.ts` checks every type has its own entry.
5. Add any new per-activity fields to `Theme` in `src/minigames/themes.ts` (existing ones: words, verb, instruction, pads, quiz, catchItems, typingWords) and give activities their theme under their id.
6. Clickable controls inside a game must not steal focus from the game: call `preventDefault` on `pointerdown` and set `tabIndex={-1}`.
7. Typing needs a physical keyboard today; there is no on-screen keyboard.

A new type is a step toward the long-term goal below: a unique mini-game for every activity.

## Tone rules for writers

Clean, funny, grounded. Everyday mischief is in (skipping class, a white lie, cheating on a test) with consequences. Crime, drugs, sex and gore are out until a dark-humour setting exists. Humour comes from recognisable life, not cruelty. No religion is assigned to the character; holidays are written neutrally.

## Anti-goals

These make the game a failure even if it works:

- Constricting: canned two-option choices; locks and once-a-year caps with no reason; one fixed school-job-retire path.
- Dice instead of play: a result that ignores what the player did.
- Silent results: a stat changing with nothing seen, heard or felt.
- A wall with no reason: anything unavailable must say why and what would open it.
- A BitLife copy: no names, text, art, sounds or layout taken from it.
- Medical advice: disease content is based on real sources, and the game says plainly it is a game and not advice.

## Long-term goals

- Every activity gets its own unique mini-game. Milestone 1 uses six reusable types as a first step.
- A broad catalogue of real conditions, each with cited sources. Milestone 1 ships about 14.

## Commits

Commits are made under Dave's account, with no AI co-author line.

## Plan numbering

1. Foundation and the playable year. 2. More mini-games. 3. Events, memories and people. 4. A whole life (done). 5. School, work, money and family (marriage, children; done). 6. Health and disease (done). 7. Content and art. 8. Checks and publishing.
