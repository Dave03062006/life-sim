# Sunset scroll Age Up (short design)

**Why:** Dave wants the game to feel more alive and animated, and he wants one signature moment. The idea came from the senior designer in the third playtest (web-effects "Sunset scroll" combined with "Book flip"). Each Age Up should feel like one Indonesian day passing in the diary.

**Goals:** while the Age Up page turns, the light moves through one day: subuh (dawn) blue, midday gold, maghrib (sunset) orange, then night indigo. The page carries the colour, and the room gets a faint echo.

**Non-goals:** no new sounds, no change to how Age Up is triggered or skipped, no new art.

**Anti-goals:**
- Anything longer than about a second. It plays every year.
- A colour wash strong enough to make the stats hard to read.
- Work done in JavaScript on every frame.

**Constraints:**
- A tap or key press still skips the turn.
- The turn must work in both skins.
- Reduced motion must be honoured.

**Approaches:**
- **CSS keyframes on the existing `.turn` layers (picked):** the current turn is already pure CSS, so this stays off the main thread.
- **Drive it from motion/react:** rejected, because it adds per-frame JavaScript for no gain.
- **A canvas sky:** rejected as overkill for a one-second tint.

**Decided with Dave:**
- **Where the day shows:** on both the page and the room. The page carries the full colour. The room gets a wash at most 25% strength, which then fades out.
- **Length:** `TURN_MS` goes from 800 to 900 ms. Each phase takes about a quarter of the turn.
- **Colours:** subuh #5b6fa8, midday #f2c45a, maghrib #e8743b, night #2a2f6b, then clear.
- **Page shadow:** the turning page's curled shadow darkens as it passes halfway.
- **Age stamp:** the age on the page lands with the existing `thump` stamp (scale 1.4, −6° settling in) before the page swings.
- **Pixel skin:** colour steps instead of blends.
- **Reduced motion:** a 120 ms fade of the room wash instead of skipping everything.
- **Confetti:** the new-stage confetti is unchanged.

**Left to the builder:** blend mode and opacity of the page colour layer, exact keyframe percentages, and how the reduced-motion fade is mounted.
