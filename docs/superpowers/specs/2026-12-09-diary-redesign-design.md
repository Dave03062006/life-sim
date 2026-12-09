# Diary redesign: design

Plan 8. Approved with Dave on 2026-12-09. Publishing moves to Plan 9. Plan 7b (the rest of the art for sections B, C and D) carries on alongside, and both share `tools/art/`.

## Why

Play-testing feedback: the start screen is too plain, and the HUD looks like a generic AI-made app (soft cards, gradient pills, grey text). The game needs its own look, transitions when panels open and close and when you act, a smoother Age Up, and a profile you can play with.

## Out of scope

- Game rules, content, balance and save format. The 10,000-life simulation numbers must not change.
- New per-person character art.
- Sound changes beyond reusing the existing sounds.

## 1. The look: a family diary

The screen is an Indonesian family's diary lying on a wooden desk. The layout stays as it is: profile on the left, the year log on the right, the dock at the bottom.

- **Desk:** the page background becomes a tiling wood texture (`desk-flat` / `desk-pixel`). Until the art arrives, a CSS wood-grain gradient stands in.
- **Paper:** panels become paper pages, cream with a faint grain, a slightly uneven (deckled) edge and a small drop shadow. No glass, blur cards or gradient pills.
- **Tape and corners:** washi-tape strips hold the profile album and the log page. Photo corners hold the portrait.
- **Stamps:** stat changes in the log ("Happiness +3") become small inked rubber stamps, slightly rotated, green for gains and red-brown for losses. They keep their text, so they are not colour alone.
- **Type:**
  - **Headings, the age number and year date lines:** *Patrick Hand* (self-hosted with @fontsource, like the current fonts).
  - **Body:** stays *Plus Jakarta Sans*, in dark ink brown (#3b2a20 or near it, at least 4.5:1 on the paper).
  - **Pixel skin:** keeps *Pixelify Sans*, because the handwriting font would clash with it.
- **Year date line:** each year in the log starts with a handwritten line: "Umur 8 · 2034".
- **Activity buttons:** stickers with a white die-cut border and a soft shadow. Pressing one squishes it down (scale 0.94) and it springs back.
- **Age Up:** a red ribbon bookmark sticking out of the bottom of the log page, with the "Age up · Turn N" label on it.
- **Pixel skin:** the same structure as a pixel notebook, with a pixel paper texture, 2-pixel tape, pixel stamps and stepped (not smooth) shadows, in its existing palette.
- **Accessibility kept:** every interactive element keeps its label and focus ring, contrast stays at 4.5:1 or better, and touch targets are at least 44×44 px.

## 2. The start screen

- **Background:** the painted front room (`start-flat` / `start-pixel`, plus tall phone versions `start-tall-*`) with a closed diary on the wooden table, in afternoon light.
- **Menu:** "Start a life", "Past lives", "Import" and "Export" sit on the diary's cover as a paper label and fabric tabs along the cover's edge.
- **Starting a life:** "Start a life" swings the cover open (a 3D rotate on the Y axis, about 0.7 s). The new-life form is written on the first page.
- **Before the art arrives:** the existing scene art, blurred and dimmed, stands in for the room, and a CSS-drawn book stands in for the diary.

## 3. Motion

Built with the **Motion** library (`motion`, its React entry point). Every animation goes through one small set of shared presets (`src/ui/motion.ts`), so the timing stays consistent. Under `prefers-reduced-motion`, or the existing reduced-motion setting, every movement becomes a fade of 120 ms or less, and desk life is off.

- **Panels** (activity sheets, event dialog, result, settings, job board, menu, interest dialog):
  - **Open:** rises from the dock, starting 24 px lower and tilted −1.5°, and settles with a spring in about 0.3 s.
  - **Close:** drops back down and fades in about 0.2 s, so closing is faster than opening.
  - **Behind the panel:** the page dims a little.
- **Doing an action:**
  1. The sticker squishes.
  2. One energy dot pops (scales up, then fades).
  3. The new log line's stamp thumps in (scale 1.4 → 1 with a small rotation).
  4. Stat bars ease to their new width over 0.4 s.
  5. A floating "+3" / "−2" rises from the stat's label and fades.
- **Age Up:**
  1. The ribbon tugs down.
  2. The log page curls over to a fresh page (about 0.8 s).
  3. The age number is re-inked: the old number fades, and the new one is drawn in with a short scale.
  4. The new year's first lines write in one after another (60 ms apart).
  5. If the life stage changed, the portrait cross-fades to the new stage's photo.

  A birthday year adds a burst of paper-scrap confetti. Any tap or key during the sequence jumps to its end state. The age-up itself still happens at once in the store: the animation only presents it.
- **Desk life** (ambient, decorative, `aria-hidden`, `pointer-events: none`):
  - **Wind:** a leaf drifts across the screen on a curved path over about 6 s. As it passes, the log page's top corner lifts and flaps back, and the ribbon bookmark sways.
  - **Ladybug:** a ladybug walks along the edge of the diary on the desk, pauses, opens its wings and flies off the screen (about 8 s).
  - **When:** one happening at a time, at a random interval of 40–90 s, chosen with `Math.random` (this is UI, not game state, so it does not use the life's RNG).
  - **When not:** none while a panel is open, the tab is hidden, or reduced motion or the setting is on.
  - **Setting:** a "Desk life" on/off switch in Settings, on by default, saved with the other settings.

## 4. The interactive profile

The profile card becomes a small photo album taped to the page. None of this changes game state.

- **Album pages:**
  - **First:** today, with the current scene photo.
  - **Then:** one page for each earlier life stage the player has lived, newest first, showing that stage's scene art for the player's gender.
  - **Last:** the family page.
- **Captions:** each stage page has a handwritten caption: the stage's age range, then the text of the latest Memory whose age falls in that stage. If there is none, the first `event` journal entry in that stage is used. If there is none of those either, the age range alone.
- **Flipping:** the page bends over like paper (rotate on Y with a shading gradient, about 0.45 s). Ways to flip:
  - previous and next arrow buttons;
  - a horizontal swipe on touch screens;
  - Left and Right arrow keys while the album has focus.

  A "Today" tab jumps back to the first page, and the album returns there when the year ends.
- **Family page:**
  - **Who:** a polaroid for each family member, partner and child in `life.people`. Friends and crushes are left out, to keep the page small.
  - **Polaroid:** a coloured frame, the person's initials, their relation and a closeness stamp. "Dekat" is closeness 70 or more, "Biasa" 35–69, "Jauh" below 35.
  - **Tapping a polaroid** opens a note card with their name, relation and age, and "Last moment": the text of the latest journal entry whose `people` includes them, or "No moments yet".
  - **People who have died,** if the game keeps them in `people`, show in sepia.
- **Pet or poke:** tapping the photo on the Today page plays a reaction picked from the player's state, checked in this order:
  1. Ill with a symptom: a small plaster appears.
  2. Energy is 0: a yawn and "zzz".
  3. Stress is 60 or more: a sigh cloud.
  4. Happiness is 70 or more: a hop and a heart.
  5. Otherwise: a small wiggle.

  A speech bubble shows one line from a small set for each mood and age group (baby, child, teen, adult, senior), in the game's existing tone. The line is also announced through an `aria-live="polite"` region. A 1 s cooldown applies, and the photo is a real `<button>` labelled "Poke {name}".
- **Stat stickers:**
  - **The sticker:** each stat's label is a button.
  - **Tapping it** tilts it up and opens a note card listing this year's journal entries that changed that stat: the entry's text, shortened to about 40 characters, plus the delta, for example "Futsal… +3".
  - **Empty card:** "No changes yet this year".
  - **Closing:** Escape, a tap outside, or the same sticker again.

## 5. Art (ChatGPT, added to `design/art-prompts.md` as section E)

| File | Size | What |
|---|---|---|
| `start-flat`, `start-pixel` | 1536×1024 | The front room with a closed diary on the table, for the start screen |
| `start-tall-flat`, `start-tall-pixel` | 1024×1536 | The same room for phones |
| `desk-flat`, `desk-pixel` | 1024×1024 | A seamless wooden desk texture |
| `kit-flat`, `kit-pixel` | 1024×1024 | A 4×4 craft-kit sheet: tape, photo corners, polaroid frame, stamp ring, ribbon bookmark, leaf, ladybug walking and flying, paper scraps and so on |

`tools/art/import_assets.py` learns Dave's names for these (`E_Start_Flat.png` and so on), and `build.py` converts them: the start and desk images to WebP, and the kit sheet cut into named sprites with the existing icon-sheet cutter. Every piece has a CSS stand-in, so each build step is playable before the art arrives.

## 6. Build order

Each step is playable and committed on its own:

1. **Look:** desk, paper, tape, stamps, fonts, stickers, the ribbon Age Up, both skins.
2. **Motion:** the presets, panels, actions, the Age Up sequence, reduced-motion fallbacks.
3. **Profile:** album pages and captions, the family page, pet reactions, stat stickers.
4. **Start screen and desk life,** then wiring in the section E art once it arrives.

## 7. Testing

- **Pure helpers, with unit tests:**
  - `albumPages(life)`: pages, order and captions, including the fallbacks.
  - `statCauses(life, stat)`: this year's entries for a stat.
  - `pickReaction(life)`: the order of the mood rules.
  - `closenessStamp(n)`: the band edges at 34, 35, 69 and 70.
  - The desk-life scheduler: never two at once; nothing when a panel is open, the tab is hidden, reduced motion is on or the setting is off.
- **Component tests:** flipping with buttons and arrow keys, a poke announcing its line, stat sticker cards opening and closing with Escape, and the Age Up sequence skipping on tap.
- **Browser check:** both skins at 375 px and 1280 px widths, with screenshots for Dave.
- **Unchanged checks:** the full test suite, lint and build stay green, and `npm run simulate` gives the same numbers as before, since no rules change.
