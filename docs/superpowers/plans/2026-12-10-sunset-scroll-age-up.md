# Sunset Scroll Age Up Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the Age Up page turn show one Indonesian day passing, on the page and faintly in the room.

**Architecture:** CSS keyframes on the existing `.turn` overlay in `PageTurn.tsx`. There are two new layers:
- a `.sky` colour layer inside `.leaf`;
- a `.turn-sky` full-screen wash behind the leaf.

The age `<b>` gets the existing `thump` stamp. Reduced motion renders only the wash, as a short fade, and ends after 120 ms.

**Tech Stack:** React 19, CSS, Vitest + Testing Library.

**Spec:** docs/superpowers/specs/2026-12-10-sunset-scroll-age-up-design.md

## Global Constraints
- `TURN_MS` = 900. Colours in this order: subuh `#5b6fa8`, midday `#f2c45a`, maghrib `#e8743b`, night `#2a2f6b`, then clear.
- The room wash never goes above 0.25 opacity. Its keyframes end at 0.
- Use transform and opacity only, plus `background-color` on the small sky layers. No layout properties.
- A tap or key press still skips. The confetti is unchanged.
- Pixel skin: `steps()` timing on the sky layers.
- Reduced motion: no leaf, a 120 ms wash fade, and `onDone` after `REDUCED_MS` = 120.

## Review Focus
- Rapid Age Up presses during the turn must still end it exactly once. The existing skip test covers this; keep it passing.
- The wash must not catch clicks after the turn (`pointer-events:none` on `.turn-sky`), and it is unmounted with the turn.
- Under reduced motion, `onDone` must not fire twice if a key is pressed during the 120 ms fade.

---

### Task 1: Sunset scroll

**Files:**
- Modify: `src/screens/year/PageTurn.tsx`
- Modify: `src/screens/year/PageTurn.test.tsx`
- Modify: `src/styles/base.css` (the `.turn` rules around line 182)
- Modify: `src/styles/pixel.css`

**Interfaces:**
- Produces: `TURN_MS = 900` and `REDUCED_MS = 120`, exported from PageTurn.tsx.

- [ ] **Step 1: Tests**
  - Change "calls onDone at once with reduced motion" to "fades the room wash, then ends, with reduced motion". It should check that:
    - `onDone` has not been called at 0 ms;
    - `onDone` has been called once at `REDUCED_MS`;
    - `.turn-sky` is rendered and `.leaf` is not.
  - Add a test that the full turn renders `.turn-sky` and a `.leaf .sky`.
- [ ] **Step 2: Run** `npx vitest run src/screens/year/PageTurn.test.tsx`. Expected: the new tests fail.
- [ ] **Step 3: Implement in PageTurn.tsx**
  - Use one timer of `reduced ? REDUCED_MS : TURN_MS`.
  - Keep the skip listeners in both modes.
  - Render `.turn-sky`, plus the leaf and confetti only when not reduced. In reduced mode, add the class `fade` and `pointer-events:none` on `.turn`.
- [ ] **Step 4: Add the CSS in base.css**
  - `@keyframes day` steps through the four colours.
  - `.turn-sky` uses `day` plus `washfade` (opacity 0, then .25, then 0).
  - `.leaf .sky` uses `day` with mix-blend `multiply` at about .45.
  - `.leaf::after` gets an opacity ramp that peaks past 50%.
  - `.leaf b` gets `thump`.
  - `turnpage` becomes .9s with the swing delayed until after the stamp.
  - Add a reduced-motion rule for `.turn-sky.fade`.
  - In pixel.css, sky layers use `steps(4,end)`.
- [ ] **Step 5: Run** the full `npx vitest run`, `npx oxlint` and `npm run build`. All should pass.
- [ ] **Step 6: Browser check** on port 5175 only, never 5174. Take a screenshot mid-turn in both skins, then clear IndexedDB.
- [ ] **Step 7: Commit** as Dave, with no co-author line, and push.
