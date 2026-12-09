# Plan 8: Diary Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle life-sim as a family diary on a wooden desk, with panel, action and Age Up motion, an interactive photo-album profile, desk life, and a diary start screen.

**Architecture:**
- **Look:** CSS in the existing skin files (`base.css`, `flat.css`, `pixel.css`).
- **Motion:** the `motion` library behind one preset module (`src/ui/motion.ts`). Every panel uses those presets, and reduced motion swaps them for short fades.
- **New behaviour:** small pure helpers with unit tests (album pages, stat causes, reactions, closeness stamps, the desk-life scheduler), which thin React components render.
- **New art:** read through the existing art manifest, with CSS stand-ins until it arrives.

**Tech Stack:** Vite, React 19, TypeScript strict, Zustand, Vitest + Testing Library, Oxlint, `motion` (new), `@fontsource/patrick-hand` (new), Python Pillow/NumPy for `tools/art`.

**Spec:** `docs/superpowers/specs/2026-12-09-diary-redesign-design.md`

## Global Constraints

- **No rule changes:** no changes to game rules, content, balance or the save format (`src/life/`, `src/content/`, `src/engine/save/`). `npm run simulate` must print the same numbers as before Plan 8: median 77, oldest 112.
- **New dependencies:** only `motion` and `@fontsource/patrick-hand`.
- **Accessibility:**
  - Every interactive element keeps an accessible name and a visible focus ring.
  - Text contrast is at least 4.5:1 on the paper.
  - Touch targets are at least 44×44 px.
- **Reduced motion:** under `prefers-reduced-motion` or the reduced-motion setting (`useReducedMotion()`), every movement becomes a fade of 120 ms or less, and desk life does not run.
- **Panel timing:**
  - **Open:** from y 24 px, rotate −1.5°, opacity 0, to rest, with a spring settling in about 0.3 s.
  - **Close:** 0.2 s, back to y 24 px and opacity 0.
  - Closing is always faster than opening.
- **Ink and fonts:**
  - **Body ink:** #3b2a20 on the cream paper.
  - **Flat headings, the age number and the year lines:** *Patrick Hand*.
  - **Pixel skin:** keeps *Pixelify Sans* everywhere.
- **UI randomness** (reaction lines, desk-life timing) uses `Math.random`, never the life's RNG.
- **Commits:** every commit is authored by the repo's configured git user, Dave Tristian Nurcahyo, with **no Co-Authored-By line and no AI attribution**. Push to `origin main` after each task.
- **Ruling, year line:** the spec's "Umur 8 · 2034" has no calendar year to show, because `Life` has no birth year. Each year's line reads **"Age 8"** in the handwriting font.
- **Ruling, family page:** people who die are already removed from `life.people` (`Closeness` in `src/ui/Changes.tsx` relies on this), so there is no sepia state for them.
- **Ruling, confetti:** the spec's "a birthday year adds confetti" applies when Age Up enters a **new life stage**. Every Age Up is a birthday, so confetti on every one would lose its meaning.

## Review Focus

1. **A panel closing after its store value is already cleared** (Result, EventDialog, JobBoard, InterestDialog) must keep showing its last content during the exit animation, not crash or go blank. Tested in Task 2.
2. **Focus after a panel closes** still goes to the activity card, the job-board button or the Age Up button as today, even with exit animations. Tested in Task 2.
3. **Tapping or pressing keys during the Age Up page-turn** ends it once (one `onDone`) and never starts a second Age Up. Tested in Task 4.
4. **A life in its first stage** (a baby: only Today and Family pages), and **a family page with nobody left** (shows "Just you now."). Tested in Task 5.
5. **Long text** in stat-cause cards and polaroid notes is cut to 40 characters with "…", and the note card stays inside a 375 px wide screen. The cut is tested in Task 5; the fit is checked in the Task 7 browser step.

---

### Task 1: The diary look

**Files:**
- Modify: `package.json` (add `@fontsource/patrick-hand`)
- Modify: `src/main.tsx` (import `@fontsource/patrick-hand/400.css`)
- Modify: `src/styles/base.css`, `src/styles/flat.css`, `src/styles/pixel.css`
- Modify: `src/screens/year/Journal.tsx` (year line text)
- Test: `src/screens/year/Journal.test.tsx`

**Interfaces:**
- Produces these CSS custom properties, used by later tasks:
  - `--desk`: the desk background. A stand-in wood gradient now; Task 8 swaps in the art.
  - `--paper`: the paper colour.
  - `--ink`: #3b2a20 in Flat.
  - `--hand`: the heading font. Patrick Hand in Flat, Pixelify Sans in Pixel.
  - `--tape`: the washi-tape colour.
  - `--stamp-up` / `--stamp-down`: the stamp ink colours, green and red-brown.
- Produces these classes:
  - `.paper`: a paper page, with grain, a deckled edge and a drop shadow. Applied to `.card`.
  - `.tape`: a washi-tape strip, absolutely positioned.
  - `.chg` restyled as an inked stamp, rotated −2°.
  - `.act` and `.cat` restyled as stickers with a white die-cut border and `:active { transform: scale(.94) }`.
  - `.dock .age` restyled as a red ribbon bookmark.

- [ ] **Step 1: Write the failing test.** In `Journal.test.tsx`, add `it('heads each year with a handwritten "Age N" line')`. Render a life aged 2 with entries at ages 0 and 2, and expect `screen.getAllByRole('heading', { level: 3 }).map(h => h.textContent)` to equal `['Age 0', 'Age 2']`. If the test already passes, keep it as a guard and note that in the report.
- [ ] **Step 2: Run it:** `npx vitest run src/screens/year/Journal.test.tsx`. Expected: PASS or FAIL, as noted.
- [ ] **Step 3: Install the font and add the diary styles.**
  - **Install:** `npm i @fontsource/patrick-hand`, and import `@fontsource/patrick-hand/400.css` in `src/main.tsx` next to the existing font imports.
  - **CSS, both skins:**
    - The body background becomes `var(--desk)`.
    - Every `.card` gets the paper look.
    - Two `.tape` strips go on the rail's scene figure (its top corners) and one on the journal (top centre). Add them as `<span className="tape" aria-hidden="true" />` in `Rail.tsx` and `Journal.tsx`.
    - `.yr`, `.agebig b` and `h1`/`h2` use `font-family: var(--hand)`.
    - `.chg` becomes a stamp: a 1.5 px border in the stamp ink, a slight rotation and uppercase small text. Its text is unchanged.
    - Activity buttons and categories become stickers.
    - The Age Up button becomes a ribbon bookmark: a red band with a V-notched bottom (`clip-path`), keeping its two text lines.
  - **Pixel skin:** stepped shadows (no blur), 2 px tape, and pixel stamps, in the existing Pixel palette.
- [ ] **Step 4: Run all tests, lint and build:** `npx vitest run && npm run lint && npm run build`. Expected: all pass.
- [ ] **Step 5: Check it in the browser.** Run `preview_start` with `life-sim`, start a life, and take screenshots in both skins at 1280×800 and 375×812. Check the contrast of body text on the paper with `javascript_tool` (computed colours). It must be at least 4.5:1.
- [ ] **Step 6: Commit and push:** `git commit -m "Restyle the game as a family diary on a wooden desk"` and `git push`.

### Task 2: Motion presets and panel open/close

**Files:**
- Modify: `package.json` (add `motion`)
- Create: `src/ui/motion.ts`
- Create: `src/ui/motion.test.ts`
- Modify: `src/test/setup.ts` (`MotionGlobalConfig.skipAnimations = true`)
- Modify: `src/screens/year/YearScreen.tsx`, `ActivitySheet.tsx`, `Result.tsx`, `EventDialog.tsx`, `InterestDialog.tsx`, `JobBoard.tsx`, `src/screens/SettingsDialog.tsx`, `src/screens/ConfirmDialog.tsx`
- Test: `src/screens/year/YearScreen.test.tsx`

**Interfaces:**
- Produces, in `src/ui/motion.ts`:
  - `panelMotion(reduced: boolean): { initial; animate; exit; transition }`: props to spread on a `motion.div`.
  - `veilMotion(reduced: boolean)`: the same shape, opacity only.
  - `useSticky<T>(value: T | null): T | null`: returns the last non-null value. Panels use it to keep rendering their last content while they exit.
  - `FADE_MS = 120`.

- [ ] **Step 1: Write the failing tests** in `src/ui/motion.test.ts`:

```ts
it('opens slower than it closes, from below and tilted', () => {
  const p = panelMotion(false)
  expect(p.initial).toMatchObject({ y: 24, rotate: -1.5, opacity: 0 })
  expect(p.exit).toMatchObject({ y: 24, opacity: 0 })
  expect(p.exit.transition.duration).toBe(0.2)
  expect(p.transition.type).toBe('spring')
})
it('only fades, briefly, when motion is reduced', () => {
  const p = panelMotion(true)
  expect(p.initial).toEqual({ opacity: 0 })
  expect(p.transition.duration).toBeLessThanOrEqual(FADE_MS / 1000)
})
it('keeps the last value once it goes null', () => {
  const { result, rerender } = renderHook(({ v }) => useSticky(v), { initialProps: { v: 'a' as string | null } })
  rerender({ v: null })
  expect(result.current).toBe('a')
})
```

  In `YearScreen.test.tsx`, add `it('keeps the result text while it closes and then returns focus to the card')`. Do an activity, close the result, and expect no crash. Then `await waitFor` until the dialog is gone, and check that the focus is on that activity's card.
- [ ] **Step 2: Run them:** `npx vitest run src/ui/motion.test.ts src/screens/year/YearScreen.test.tsx`. Expected: FAIL, because `panelMotion` is not defined.
- [ ] **Step 3: Wire in the presets.**
  - **Install** with `npm i motion`, and implement `motion.ts` with the Global Constraints values. Use a spring with `stiffness: 380, damping: 30` (it settles in about 0.3 s).
  - **In `YearScreen.tsx`,** wrap the conditional panels (Result, EventDialog, InterestDialog, JobBoard, ActivitySheet) in `<AnimatePresence>`.
  - **In each panel,** the outer `.veil`/`.scrim` becomes a `motion.div` with `veilMotion`, and the inner `.card` a `motion.div` with `panelMotion`.
  - **Panels that read store state** use `useSticky` on it, so their exit frame keeps the content: EventDialog for `pendingEvent`/`lastEvent`, Result for its props from YearScreen, and JobBoard.
  - **Settings and Confirm dialogs** get the same treatment where they are rendered.
  - **Existing tests** that expect a panel to disappear at once switch to `await waitFor(...)`. Assertions are not weakened.
- [ ] **Step 4: Run all tests, lint and build.** Expected: all pass.
- [ ] **Step 5: Check it in the browser.** Open and close an activity sheet, an event and Settings, with motion on and with reduced motion on (Settings). Take screenshots during the opening.
- [ ] **Step 6: Commit and push:** `git commit -m "Slide panels up like cards and drop them back down"`.

### Task 3: Action feedback

**Files:**
- Modify: `src/styles/base.css`, `src/styles/pixel.css`
- Modify: `src/screens/year/Dock.tsx` (mark the pip that was just spent)
- Modify: `src/screens/year/Journal.tsx` (mark the newest entry's stamps)
- Test: `src/screens/year/Dock.test.tsx` (create if missing)

**Interfaces:**
- Consumes: `.chg` and the sticker classes from Task 1.
- Produces these classes:
  - `.pips i.spent`: the pip that went off in the last action. Animation `pop`: scale 1 → 1.5 → 0.8 with fade, 0.35 s.
  - `.e.new .chg`: the stamps on the newest entry. Animation `thump`: scale 1.4, rotate −6°, to 1 and −2°, 0.25 s.
  - `.bar i`: `transition: width .4s`.
  - The existing `.delta` rise is kept.

- [ ] **Step 1: Write the failing test** `it('marks the energy pip the last action spent')`. Render the Dock with `budget 5`, `left 4`, rerender with `left 3`, and expect exactly one `.pips i.spent`, at index 3.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement it.** Remember the previous `left` with a ref; the pip at index `left` (newly off) gets `spent`. Add the keyframes. Under `[data-motion=reduce]` these animations become `animation: none`.
- [ ] **Step 4: Run all tests, lint and build.** Expected: all pass.
- [ ] **Step 5: Check it in the browser:** do an activity and take a screenshot right after it.
- [ ] **Step 6: Commit and push:** `git commit -m "Stamp, pop and ease when you do something"`.

### Task 4: The Age Up page-turn

**Files:**
- Rename: `src/screens/year/Birthday.tsx` → `src/screens/year/PageTurn.tsx`
- Create: `src/screens/year/PageTurn.test.tsx`
- Modify: `src/screens/year/YearScreen.tsx`, `src/screens/year/Journal.tsx`, `src/screens/year/Rail.tsx`, `src/styles/base.css`, `src/styles/pixel.css`

**Interfaces:**
- Consumes: the store's existing `birthday: number | null` and `endBirthday()`, unchanged.
- Produces:
  - `PageTurn({ age, newStage, onDone }: { age: number; newStage: boolean; onDone(): void })`.
  - `TURN_MS = 800`, replacing `BIRTHDAY_MS`. Update its importers.

- [ ] **Step 1: Write the failing tests** in `PageTurn.test.tsx`:
  - `it('ends after TURN_MS')`: with fake timers, `onDone` is called once after 800 ms.
  - `it('skips to the end on a tap or a key, once')`: a click and then a keydown call `onDone` exactly once.
  - `it('shows confetti only when a new stage starts')`: `.confetti` is present with `newStage` and absent without it.
  - `it('calls onDone at once with reduced motion')`: keep the existing Birthday test's behaviour.
- [ ] **Step 2: Run them.** Expected: FAIL, because `PageTurn` does not exist.
- [ ] **Step 3: Build the page-turn.**
  - **The ribbon tug:** pressing Age Up first gives the ribbon bookmark a tug (a CSS `tug` animation on `.dock .age:active`: translateY 6 px and back, 0.15 s).
  - **The turn:** `PageTurn` renders a fixed paper page over the journal that curls away (rotateY 0 → −160° around its left edge, with a shading gradient, 0.8 s). It shows the new age in the handwriting font while it turns.
  - **Confetti:** with `newStage`, about 24 absolutely placed paper scraps fall in the same 0.8 s.
  - **Skipping:** pointerdown and keydown on window call `onDone`, guarded so it runs once.
  - **In YearScreen:** pass `newStage = stageOf(birthday).from === birthday`.
  - **In Journal:** the age number is a `motion.b` keyed by `life.age` (fade and scale 1.3 → 1). The current year's entries get a `--i` index style for a 60 ms stagger on a CSS `write` animation (opacity and x −6 px → 0).
  - **In Rail:** the scene images sit in `AnimatePresence` keyed by `src`, with a 0.4 s cross-fade.
  - **The old `.turn` styles** and their keyframes are removed.
- [ ] **Step 4: Run all tests, lint and build.** Expected: all pass.
- [ ] **Step 5: Check it in the browser:** Age Up from 5 to 6 (a new stage, so confetti) and from 6 to 7. Take screenshots mid-turn, and confirm that a tap ends the turn.
- [ ] **Step 6: Commit and push:** `git commit -m "Turn the diary page on Age Up"`.

### Task 5: Album, stat-cause and reaction helpers

**Files:**
- Create: `src/screens/year/album.ts`
- Create: `src/screens/year/album.test.ts`
- Create: `src/screens/year/reactions.ts`

**Interfaces:**
- Produces, in `album.ts`:
  - `type AlbumPage = { kind: 'today' } | { kind: 'stage'; stage: StageId; caption: string } | { kind: 'family' }`
  - `albumPages(life: Life): AlbumPage[]`: Today, then each earlier stage newest first, then Family.
    - **Caption:** `Age ${from}–${to} · ${text}`. `text` is the latest Memory whose `age` falls within the stage; if there is none, the first `event` journal entry in that stage; if there is none of those either, the caption is only `Age ${from}–${to}`.
    - **Cutting:** `text` is cut with `clip` to 40 characters.
  - `clip(text: string, max = 40): string`: cuts at `max - 1` characters and adds "…" when the text is longer than `max`.
  - `statCauses(life: Life, stat: StatKey): { text: string; delta: number }[]`: this year's (`age === life.age`) journal entries with a change for `stat`, in order, `text` clipped.
  - `FAMILY: readonly Relation[] = ['mother','father','sibling','grandparent','partner','spouse','child']`
  - `familyOf(life: Life): Person[]`: the people whose relation is in `FAMILY`, in that order.
  - `closenessStamp(n: number): 'Dekat' | 'Biasa' | 'Jauh'`: 70 or more is Dekat, 35–69 is Biasa, below 35 is Jauh.
  - `lastMoment(life: Life, id: string): string | null`: the clipped text of the latest journal entry whose `people` includes `id`.
- Produces, in `reactions.ts`:
  - `type Reaction = 'ill' | 'tired' | 'stressed' | 'happy' | 'idle'`
  - `pickReaction(life: Life, ill: boolean): Reaction`, checked in this order: `ill`, then `energyLeft(life) <= 0` → tired, then `stats.stress >= 60` → stressed, then `stats.happiness >= 70` → happy, otherwise idle.
  - `ageGroup(age: number): 'baby' | 'child' | 'teen' | 'adult' | 'senior'`: 0–2, 3–11, 12–17, 18–59, 60 and over.
  - `LINES: Record<Reaction, Record<AgeGroup, readonly string[]>>`: **two lines per cell**, in the game's tone, for example happy/baby "Hehe!" and happy/senior "Eh, ada apa, Nak?". Short (at most 40 characters), and kind.
  - `lineFor(r: Reaction, age: number, rand = Math.random): string`

- [ ] **Step 1: Write the failing tests** in `album.test.ts`, building lives with the existing test helpers (see `src/life/*.test.ts` for how lives are made):
  - `it('gives a baby only Today and Family')`.
  - `it('lists earlier stages newest first with memory captions')`: a life aged 13 with a memory at age 7 gives `['today', 'stage child', 'stage small-child', 'stage baby', 'family']`, and the child caption is `'Age 6–11 · ' + clipped memory text`.
  - `it('falls back to the first event, then to the age range')`.
  - `it('clips long text to 40 with an ellipsis')`: `clip('x'.repeat(50))` has length 40 and ends with '…', and `clip('short')` is `'short'`.
  - `it('lists only this year causes for a stat')`.
  - `it('stamps closeness at the band edges')`: 34 → Jauh, 35 → Biasa, 69 → Biasa, 70 → Dekat.
  - `it('finds the family, and nobody when they are gone')`: friends and crushes are excluded, and an empty `people` gives `[]`.
  - `it('picks reactions in order')`: ill beats tired beats stressed beats happy, and otherwise idle.
  - `it('has two kind lines for every reaction and age group')`: every cell has length 2, and every line is at most 40 characters.
- [ ] **Step 2: Run them:** `npx vitest run src/screens/year/album.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement both modules** with the signatures above.
- [ ] **Step 4: Run all tests and lint.** Expected: all pass.
- [ ] **Step 5: Commit and push:** `git commit -m "Add the album, stat-cause and reaction helpers"`.

### Task 6: The photo album and pet/poke

**Files:**
- Create: `src/screens/year/Album.tsx`
- Create: `src/screens/year/Album.test.tsx`
- Modify: `src/screens/year/Rail.tsx` (the `<figure className="scene">` becomes `<Album life={life} />`, keeping the `ill` class, the badges and the cross-fade from Task 4)
- Modify: `src/styles/base.css`, `src/styles/pixel.css`

**Interfaces:**
- Consumes: `albumPages`, `familyOf`, `closenessStamp`, `lastMoment`, `pickReaction` and `lineFor` from Task 5; `panelMotion` from Task 2; `scenePath` from `src/styles/art.ts`.
- Produces: `Album({ life }: { life: Life })`.

- [ ] **Step 1: Write the failing tests** in `Album.test.tsx`:
  - `it('flips with the buttons and the arrow keys and returns with Today')`: "Next page" shows the child-stage caption, ArrowLeft goes back, and "Today" returns to page 1.
  - `it('returns to Today when the year changes')`.
  - `it('pokes the character and announces a line')`: clicking the "Poke {name}" button puts a non-empty line in the `role="status"` region.
  - `it('ignores a second poke within a second')`: with fake timers, two clicks 500 ms apart give one line change.
  - `it('shows the family with stamps and a note card')`: the mother's polaroid shows "Dekat", and clicking it shows her name, relation, age and "Last moment".
  - `it('says "Just you now." when nobody is left')`.
- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Build the album.**
  - **Pages:** a page index in state, reset when `life.age` changes. Each page is drawn in a `.album` paper frame with photo corners (CSS stand-ins).
  - **Controls:** "Previous page" and "Next page" are real buttons; "Today" is a fabric tab. Arrow keys work while focus is inside `.album`, and a swipe uses pointerdown/pointerup with dx over 40 px.
  - **The flip:** `motion` rotateY from 90° to 0 with a shading overlay, 0.45 s. It's a fade under reduced motion.
  - **Today page:** the photo is a `<button aria-label="Poke {name}">`. It plays the reaction class (`hop`, `yawn`, `sigh`, `plaster`, `wiggle`) and shows a speech bubble. The line goes to a visually hidden `role="status"` region. The cooldown is 1000 ms.
  - **Family page:** polaroids as buttons, with initials on a frame colour picked from the person's id. A note card (a `motion.div` with `panelMotion`) shows `name`, the relation, `age` and `Last moment: …` or "No moments yet". It closes on Escape or a tap outside. With no family, the page says "Just you now."
- [ ] **Step 4: Run all tests, lint and build.** Expected: all pass.
- [ ] **Step 5: Check it in the browser:** flip through a teen's album, poke them in two moods, and open a polaroid, in both skins. Take screenshots.
- [ ] **Step 6: Commit and push:** `git commit -m "Make the profile a photo album you can flip and poke"`.

### Task 7: Stat stickers

**Files:**
- Modify: `src/ui/StatBar.tsx`
- Modify: `src/screens/year/Rail.tsx` (pass the causes)
- Create: `src/ui/StatBar.test.tsx`
- Modify: `src/styles/base.css`, `src/styles/pixel.css`

**Interfaces:**
- Consumes: `statCauses` from Task 5 and `panelMotion` from Task 2.
- Produces: `StatBar` gains `causes?: { text: string; delta: number }[]`. With causes given, the label becomes `<button className="sticker" aria-expanded>`, which toggles a note card.

- [ ] **Step 1: Write the failing tests** in `StatBar.test.tsx`:
  - `it('opens a note card listing this year's causes')`: it shows "Futsal… +3".
  - `it('says "No changes yet this year" with no causes')`.
  - `it('closes on Escape, an outside tap, or the same sticker')`.
  - `it('keeps the meter's accessible name')`: `getByRole('meter', { name: 'Health' })` still works.
- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Implement the stickers.** Tapping a sticker tilts it (rotate −4°, lift 2 px). The card sits under the bar, uses `max-width: min(260px, calc(100vw - 32px))` and is placed inside the rail. Deltas use the existing `+3` / `−2` format, coloured by `isBenefit`.
- [ ] **Step 4: Run all tests, lint and build.** Expected: all pass.
- [ ] **Step 5: Check it in the browser** at 375×812 and 1280×800: open the Health card and confirm it stays on screen. Take screenshots.
- [ ] **Step 6: Commit and push:** `git commit -m "Let each stat sticker show what changed it this year"`.

### Task 8: Art pipeline for section E

**Files:**
- Modify: `tools/art/import_assets.py`, `tools/art/build.py`, `tools/art/README.md`
- Modify: `src/styles/art.ts`, `src/styles/art.test.ts`
- Modify: `src/styles/art-manifest.json` (regenerated)

**Interfaces:**
- Produces, in `art.ts`:
  - `uiArt(name: 'start' | 'start-tall' | 'desk', skin: Skin): string | null`
  - `KIT = ['tape-yellow','tape-teal','tape-terracotta','corner','polaroid','stamp-round','stamp-rect','ribbon','leaf-green','leaf-dry','ladybug-walk','ladybug-fly','scrap-cream','scrap-teal','star','heart'] as const`
  - `kitSheet(skin: Skin): string | null`
  - `kitIndex(id: KitId): number`
- Produces, in the manifest:
  - `"ui": { "<name>": { "flat", "pixel" } }`: only for images that exist.
  - `"kit": { "flat", "pixel" }` or `null`.

- [ ] **Step 1: Write the failing tests** in `art.test.ts`:
  - `it('gives no UI art or kit until the images exist')`: with the current manifest, `uiArt('start', 'flat')` and `kitSheet('flat')` are `null`.
  - `it('numbers the kit in sheet order')`: `kitIndex('ladybug-fly')` is `11`.
- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Implement the pipeline.**
  - **Imports:** `import_assets.py` maps `E_Start_*`, `E_StartTall_*`, `E_Desk_*` and `E_Kit_*` to `ui-start-*`, `ui-start-tall-*`, `ui-desk-*` and `kit-*` in `design/art-source/`.
  - **Conversion in `build.py`, for each one present in both skins:**
    - **Start images:** Flat resized to 1440 wide; Pixel snapped to a 384-wide grid and upscaled ×4.
    - **Desk:** Flat resized to 512; Pixel snapped to 128 and upscaled ×4.
    - **Kit:** cut with the existing `find_icons` + `crop_square` into a 4×4 sprite of 128 px tiles, Pixel with `flood_alpha`.
  - **Missing files** are skipped, and the manifest gets `ui: {}` and `kit: null`.
  - **Docs:** the README gets a line about the `E_` names.
- [ ] **Step 4: Run `python tools/art/build.py`,** then all tests, lint and build. Expected: all pass, and the manifest is unchanged apart from `ui: {}` and `kit: null`.
- [ ] **Step 5: Commit and push:** `git commit -m "Teach the art tools the diary images"`.

### Task 9: Desk life

**Files:**
- Modify: `src/engine/settings.ts` (`deskLife: boolean`, default `true`)
- Modify: `src/screens/SettingsDialog.tsx` (a "Desk life" switch), `src/screens/SettingsDialog.test.tsx`
- Create: `src/ui/desk/schedule.ts`, `src/ui/desk/schedule.test.ts`
- Create: `src/ui/desk/DeskLife.tsx`
- Modify: `src/screens/year/YearScreen.tsx`, `src/screens/Title.tsx` (render `<DeskLife />`), `src/styles/base.css`, `src/styles/pixel.css`

**Interfaces:**
- Consumes: `kitSheet` and `kitIndex` from Task 8 (sprites when present, CSS stand-ins otherwise); `useReducedMotion`.
- Produces, in `schedule.ts`:
  - `type Happening = 'wind' | 'ladybug'`
  - `MIN_GAP_MS = 40_000`, `MAX_GAP_MS = 90_000`
  - `nextGap(rand: () => number): number`: from 40,000 to 90,000.
  - `pickHappening(rand: () => number): Happening`
  - `canHappen(s: { running: Happening | null; panelOpen: boolean; hidden: boolean; reduced: boolean; enabled: boolean }): boolean`: true only when nothing is running, no panel is open, the tab is visible, motion is not reduced, and the setting is on.
- Produces: `DeskLife({ panelOpen }: { panelOpen: boolean })`, decorative, with `aria-hidden` and `pointer-events: none`.
  - **Wind:** sets `document.documentElement.dataset.wind = '1'` for 1.2 s while the leaf passes. CSS uses it to lift the journal's top-right corner (rotate 6° from the corner, then back) and sway the ribbon.

- [ ] **Step 1: Write the failing tests:**
  - **In `schedule.test.ts`:**
    - `it('waits 40 to 90 seconds')`: `nextGap(() => 0) === 40000` and `nextGap(() => 0.999999) < 90000`.
    - `it('never runs two at once or over a panel')`: `canHappen` is false with `running: 'wind'`, with `panelOpen`, with `hidden`, with `reduced`, and with `enabled: false`; and true only with all of them clear.
  - **In `SettingsDialog.test.tsx`:** `it('turns desk life off and keeps it off')`.
- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Build desk life.**
  - **Scheduler:** implement it. `DeskLife` uses a `setTimeout` loop that checks `canHappen` (with `document.hidden` and the `visibilitychange` event) before starting each happening.
  - **Wind:** a leaf sprite (`leaf-green` or `leaf-dry`) flies a curved path across the viewport in 6 s, using `motion` keyframes on x, y and rotate.
  - **Ladybug:** `ladybug-walk` walks along the journal's bottom edge for 5 s, pauses 1 s, then switches to `ladybug-fly` and leaves off the top of the screen in 2 s.
  - **Placement:** YearScreen passes `panelOpen` (any panel or the activity sheet open). Title passes `false`.
- [ ] **Step 4: Run all tests, lint and build.** Expected: all pass.
- [ ] **Step 5: Check it in the browser.** For the check only, temporarily set `MIN_GAP_MS` and `MAX_GAP_MS` to 2,000 in `schedule.ts`, and restore them before the commit. Take screenshots of the leaf, the corner flap and the ladybug. Then confirm that reduced motion and the switch stop it.
- [ ] **Step 6: Commit and push:** `git commit -m "Add desk life: wind, a flapping page corner and a ladybug"`.

### Task 10: The diary start screen

**Files:**
- Modify: `src/screens/Title.tsx`, `src/screens/Title.test.tsx`, `src/screens/NewLife.tsx`
- Modify: `src/styles/base.css`, `src/styles/flat.css`, `src/styles/pixel.css`

**Interfaces:**
- Consumes: `uiArt` from Task 8 (the room picture, or a blurred current scene as the stand-in) and `useReducedMotion`.
- Produces: `COVER_MS = 700`.

- [ ] **Step 1: Write the failing test** in `Title.test.tsx`: `it('opens the cover, then starts a new life')`. With fake timers, clicking "Start a life" does not call `newRoll` before 700 ms, and calls it once after 700 ms. With reduced motion it is called at once. The existing Title tests must still pass.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Build the start screen.**
  - **Background:** the room, `uiArt('start')` on wide screens and `uiArt('start-tall')` under 768 px wide. Without art, it falls back to the current scene with `filter: blur(6px) brightness(.8)`.
  - **The diary:** a CSS-drawn cloth book centred on the table. The cover is teal with a batik band and a paper label holding the game name and the "Continue" / "Start a life" buttons. "Past lives", "Import" and "Export" are fabric tabs on the cover's right edge, still real buttons.
  - **Opening:** "Start a life" rotates the cover to −160° around its left edge (perspective 1200 px) over `COVER_MS`, then calls `newRoll()`.
  - **The new-life form** sits on a paper page in the same frame, so it reads as the diary's first page.
- [ ] **Step 4: Run all tests, lint and build.** Expected: all pass.
- [ ] **Step 5: Check it in the browser:** the start screen in both skins at 1280×800 and 375×812, and the cover opening (a mid-animation screenshot). Take screenshots.
- [ ] **Step 6: Commit and push:** `git commit -m "Open the diary on the table to start a life"`.

### Task 11: Docs and final checks

**Files:**
- Modify: `README.md`, `AGENTS.md` (the diary look, motion presets, desk life, the album, and the `E_` art names)

- [ ] **Step 1: Run `npm run simulate`.** Expected: median 77 and oldest 112, the same as before Plan 8.
- [ ] **Step 2: Run the full suite, lint and build.** Expected: all pass.
- [ ] **Step 3: Do a final browser pass** in both skins at 375×812 and 1280×800: start screen, new life, a year with an activity, an event, Age Up, the album, a stat card, Settings. Send the screenshots to Dave.
- [ ] **Step 4: Update the README and AGENTS.md,** then commit and push: `git commit -m "Document the diary redesign"`.
