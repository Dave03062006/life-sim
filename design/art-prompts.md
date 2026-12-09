# Life-sim art prompts (for ChatGPT image generation)

Every picture the game needs, including remakes of the 14 existing images. Each prompt is complete on its own: copy the **style block** for its skin, then the **image prompt**, into ChatGPT as one message.

## How to use this sheet

1. **One image per message.** Paste the style block, then the image prompt. The one exception is the Pixel character scenes, which come as three 2×2 grids (section A9).
2. **Size.** Ask for the size given under each image: **1024×1024** (square) or **1536×1024** (landscape).
3. **Character consistency.** Make the boy's images in one ChatGPT chat, and the girl's in another. After the first image in a chat, start each new prompt with: *"Same character as the previous image, same face and skin tone, now older:"*. For the Pixel versions, upload the matching Flat image and say *"Redraw this exact scene in the Pixel style below."* That keeps both skins of a scene identical.
4. **Save** each result as a PNG with the exact file name given (for example `scene-child-female-flat.png`). Send them to me in batches. Plan 7b converts them and wires them into the game.
5. **Fixing a bad image.** If a result has text, a watermark, extra people, religious symbols, or a different face, ask ChatGPT to redo it, naming the problem.
6. **Sending order.** Section A first (character scenes), then B, C, D. The game works at every step, because any missing image falls back to another.

---

## Style blocks

### FLAT style block (paste before every Flat prompt)

> Flat vector-style illustration for a cosy life-simulation game set in present-day Indonesia (a mid-size Javanese city). Warm, soft, slightly muted palette: cream walls, terracotta, teal, mustard yellow, deep navy, warm wood browns. Clean shapes with gentle gradients and soft shadows, no outlines or very thin ones, no texture noise. Friendly, grounded, everyday mood, gently funny, never cartoonish or exaggerated. Natural proportions, simple friendly faces with small dot eyes and a soft smile. Even, warm afternoon light. **No text, letters, numbers, logos, watermarks, signatures or UI anywhere in the image.** No religious symbols or religious clothing. Nothing scary, violent or sad.

### PIXEL style block (paste before every Pixel prompt)

> Detailed 16-bit pixel art for a cosy life-simulation game set in present-day Indonesia (a mid-size Javanese city), in the style of modern indie pixel-art games. Crisp, square pixels with no anti-aliasing, blur or smoothing, and clear dark outlines on characters and objects. A limited but rich palette: cream, terracotta orange, royal blue, teal, mustard yellow, warm wood browns, and deep navy shadows. Friendly, grounded, everyday mood. Natural proportions (not chibi), simple friendly faces. **No text, letters, numbers, logos, watermarks, signatures or UI anywhere in the image.** No religious symbols or religious clothing. Nothing scary, violent or sad.

---

## The characters (keep these the same in every image)

- **The boy:** Indonesian, warm light-brown skin, round friendly face, short straight black hair with a soft side fringe, dark brown eyes, slim build.
- **The girl:** Indonesian, warm light-brown skin, round friendly face, straight black hair (length depends on age, given in each prompt; often tied back in a low ponytail), dark brown eyes, slim build. **No headscarf** (the game gives the character no religion).
- **The home:** a modest, tidy Indonesian house. Cream walls, terracotta roof tiles visible through louvred glass windows, a mango tree outside, ceramic tile floor, a standing electric fan, simple wooden furniture, and batik fabric somewhere in the room.

The character stands or sits in the **centre**, full body visible, facing the viewer, with clear floor space around them. The background fills the whole square.

---

## A. Character scenes (19 images, 1024×1024)

Each stage below has the same content in **Flat and Pixel**. Make the 14 Flat scenes one per message: paste the FLAT style block, then the description. The Pixel scenes come as 3 grids plus the 2 seniors (section A9).

### A1. Baby (shared by boy and girl)
Files: `scene-baby-flat.png`, `scene-baby-pixel.png`

> A baby about 1 year old, gender-neutral, in a pale yellow onesie, sitting on a soft woven mat (tikar) on the tiled floor of a cosy living-room corner. Next to the baby: a wooden baby cot with a batik blanket, a colourful rattle, a stacking-cup toy and a small stuffed cat. A standing fan in the corner, a louvred window with a mango tree outside, warm afternoon light. The baby looks up, happy and curious.

### A2. Small child, age 4 (shared by boy and girl)
Files: `scene-small-child-flat.png`, `scene-small-child-pixel.png`

> A 4-year-old child, gender-neutral, with a short black bob haircut, in a mustard-yellow t-shirt and teal shorts, standing barefoot and grinning on the tiled floor of a bright children's corner in the family home. Around them: a small plastic table with crayons and paper, building blocks on the floor, a picture book, and a small backpack with a cartoon cat face (no letters). Cream walls, a louvred window with a mango tree, a standing fan.

### A3. Child, age 8 (SD primary school)
Files: `scene-child-male-flat.png`, `scene-child-male-pixel.png`, `scene-child-female-flat.png`, `scene-child-female-pixel.png`

> **Boy:** an 8-year-old Indonesian primary-school boy (the boy described above, younger) in the SD uniform: a short-sleeved white shirt with a red-and-white badge shape on the pocket (no letters), red shorts, a red belt, white socks and black shoes. He stands smiling with a red backpack on.
>
> **Girl:** an 8-year-old Indonesian primary-school girl (the girl described above, younger) with shoulder-length hair in two low pigtails, in the SD uniform: a short-sleeved white blouse with a badge shape on the pocket (no letters), a knee-length red pleated skirt, white socks and black shoes. She stands smiling with a red backpack on.
>
> **Room (both):** a child's bedroom: a small wooden bed with a batik cover, a low desk with a pencil case and exercise books, a globe, a kite hanging on the wall, a louvred window with a mango tree outside, a standing fan, tiled floor.

### A4. Early teen, age 13 (SMP junior high)
Files: `scene-early-teen-male-flat.png`, `scene-early-teen-male-pixel.png`, `scene-early-teen-female-flat.png`, `scene-early-teen-female-pixel.png`

> **Boy:** a 13-year-old Indonesian junior-high boy (same boy, older) in the SMP uniform: a short-sleeved white shirt with a badge shape on the pocket (no letters), knee-length navy-blue shorts, a navy belt and black shoes. He stands relaxed with one hand in his pocket.
>
> **Girl:** a 13-year-old Indonesian junior-high girl (same girl, older) with hair in a low ponytail, in the SMP uniform: a short-sleeved white blouse with a badge shape on the pocket (no letters), a knee-length navy-blue pleated skirt, white socks and black shoes. She stands relaxed, smiling.
>
> **Room (both):** a young teen's bedroom: a single bed with a batik cover, a study desk with a small laptop and textbooks, a badminton racket leaning on the wall, posters of plain shapes (no text), a louvred window with a mango tree outside, a standing fan, tiled floor.

### A5. Late teen, age 16 (SMA senior high) — remake of the existing image
Files: `scene-late-teen-male-flat.png`, `scene-late-teen-male-pixel.png`, `scene-late-teen-female-flat.png`, `scene-late-teen-female-pixel.png`

> **Boy:** a 16-year-old Indonesian senior-high boy (same boy, older) in the SMA uniform: a short-sleeved white shirt with a badge shape on the pocket (no letters), a grey tie, long grey trousers, a black belt and black shoes. He stands with hands in his pockets, smiling.
>
> **Girl:** a 16-year-old Indonesian senior-high girl (same girl, older) with long hair in a low ponytail, in the SMA uniform: a short-sleeved white blouse with a badge shape on the pocket (no letters), a grey tie, a long grey skirt to below the knee, and black shoes. She stands relaxed, smiling.
>
> **Room (both):** a teenager's bedroom: a single bed with an orange-and-navy batik cover, a wooden desk with a stack of textbooks, a desk lamp and a pencil cup, an acoustic guitar leaning on the wall, a football on the floor, a blank paper poster taped to the wall, a louvred window with terracotta roofs and a mango tree outside, a teal standing fan, cream tiled floor.

### A6. Young adult, age 25
Files: `scene-young-adult-male-flat.png`, `scene-young-adult-male-pixel.png`, `scene-young-adult-female-flat.png`, `scene-young-adult-female-pixel.png`

> **Boy:** a 25-year-old Indonesian man (same boy, grown up) in a navy short-sleeved collared shirt, beige chinos and canvas sneakers, with a lanyard ID card (blank, no text) and a laptop bag over one shoulder.
>
> **Girl:** a 25-year-old Indonesian woman (same girl, grown up) with shoulder-length hair, in a mustard blouse, navy trousers and flat shoes, with a lanyard ID card (blank, no text) and a tote bag.
>
> **Room (both):** a small rented room (kos-kosan) of a young worker: a single bed with a plain teal cover, a small desk with a laptop and an instant-coffee mug, a clothes rack, a rice cooker on a shelf, a motorbike helmet on a hook, a louvred window with a city view of rooftops, a standing fan, tiled floor.

### A7. Adult, age 45
Files: `scene-adult-male-flat.png`, `scene-adult-male-pixel.png`, `scene-adult-female-flat.png`, `scene-adult-female-pixel.png`

> **Boy:** a 45-year-old Indonesian man (same person, middle-aged): slightly fuller face, a few grey hairs at the temples, in a short-sleeved batik shirt (brown and navy pattern), dark trousers and leather sandals.
>
> **Girl:** a 45-year-old Indonesian woman (same person, middle-aged): a few grey strands, hair in a neat low bun, in a batik blouse (terracotta and teal pattern), a long dark skirt and sandals.
>
> **Room (both):** a family living room: a wooden sofa with batik cushions, a low coffee table with a glass of iced tea and a plate of fried snacks, a TV cabinet with family photo frames (faces not detailed), a potted plant, a louvred window with the mango tree outside, a wall clock without numbers, tiled floor.

### A8. Senior, age 70
Files: `scene-senior-male-flat.png`, `scene-senior-male-pixel.png`, `scene-senior-female-flat.png`, `scene-senior-female-pixel.png`

> **Boy:** a 70-year-old Indonesian man (same person, elderly): white hair, thin moustache, glasses, in a loose batik shirt and sarong-style trousers with sandals, standing beside a cane but upright and cheerful.
>
> **Girl:** a 70-year-old Indonesian woman (same person, elderly): silver hair in a small bun, glasses, in a soft batik kebaya-style blouse and a long batik skirt, with a woven fan in her hand, cheerful.
>
> **Room (both):** the front terrace of the family home in the late afternoon: a wooden bench, potted plants and orchids, a birdcage (with a bird), a small table with a teapot and two cups, the mango tree in the garden, a terracotta-tiled floor, warm golden light.

### A9. Pixel scenes as 2×2 grids (saves 9 images)

Make every **Flat** scene first, one per message, as above. Then, instead of 14 separate Pixel scenes, make **3 grid images** of four scenes each, plus the 2 senior Pixel scenes on their own (A8, one per message).

Pixel art keeps its look at a quarter of the size, so each grid cell (512×512) is enlarged in the game without going blurry. Flat scenes stay one per image, because their soft gradients would blur.

**How to make each grid:** upload the four Flat images named below in one message, in the order listed, and paste the **PIXEL style block**, then this prompt:

> Redraw these four uploaded images as **one 1024×1024 image split into a 2×2 grid of four equal square panels**, in the Pixel style above. Each panel is one uploaded image, redrawn as the exact same scene: same character, clothes, pose, room and objects. Put them in upload order: first image top-left, second top-right, third bottom-left, fourth bottom-right. Separate the panels with a thin straight line of plain deep navy (#0f1a3c). Each panel is a complete scene that fills its square, with the character in the centre. No text or numbers anywhere, and no labels on the panels.

| Grid file | Top-left | Top-right | Bottom-left | Bottom-right |
|---|---|---|---|---|
| `scenes-pixel-1.png` | baby (A1) | small child (A2) | child, boy (A3) | child, girl (A3) |
| `scenes-pixel-2.png` | early teen, boy (A4) | late teen, boy (A5) | young adult, man (A6) | adult, man (A7) |
| `scenes-pixel-3.png` | early teen, girl (A4) | late teen, girl (A5) | young adult, woman (A6) | adult, woman (A7) |

Make grid 2 in the boy's chat and grid 3 in the girl's chat. If one panel comes out wrong (a different face, a missing panel, text), ask ChatGPT to redo only that panel and keep the other three. Plan 7b cuts each grid into the 12 separate `scene-…-pixel` files, so you don't need to cut anything.

---

## B. Icon sheets (14 images, 1024×1024)

Each sheet is **a 4×4 grid of 16 separate icons**, evenly spaced, each centred in its own cell with clear empty space between icons, all at the same size and in the same style. Icons are simple objects only, with no hands, people or text.

- **Flat sheets:** each icon is a flat vector icon with rounded shapes, using the Flat palette (cream, terracotta, teal, mustard, navy), on a **plain pure-white background**.
- **Pixel sheets:** each icon is a 32×32-style pixel-art icon with a dark outline, using the Pixel palette, on a **plain solid deep-navy background (#0f1a3c)**.

Paste the skin's style block, then: *"A 4×4 grid of 16 game icons, left to right, top to bottom:"*, then the list.

Files: `icons-01-flat.png` … `icons-07-flat.png` and `icons-01-pixel.png` … `icons-07-pixel.png`. Sheets 01–04 remake the existing ones, and 05–07 are new. **Keep the order exactly**: the game finds each icon by its position.

**Sheet 01**
1. A school backpack.
2. A brain with a small spark.
3. A dumbbell.
4. A first-aid box with a plus sign shape.
5. Two smiling faces side by side.
6. A wallet with a coin.
7. A game controller.
8. A crescent-moon pillow.
9. A stopwatch with a target.
10. A tapping finger above a drum.
11. Two playing cards.
12. A speech bubble with a question mark shape.
13. A basket catching a falling star.
14. A keyboard key.
15. A lightning bolt.
16. An hourglass.

**Sheet 02**
1. An exam paper and pencil.
2. An open notebook and pen.
3. A megaphone with a rosette.
4. Four jigsaw pieces.
5. A whiteboard on an easel.
6. A paper plane.
7. A stack of books.
8. Headphones on a book.
9. An open laptop.
10. A chess knight.
11. A diary with a padlock.
12. A twisty puzzle cube.
13. A football in a goal net.
14. Running shoes.
15. A kettlebell.
16. A badminton racket and shuttlecock.

**Sheet 03**
1. Swimming goggles and a wave.
2. A pencak silat belt (folded cloth belt).
3. A stethoscope.
4. A medicine bottle and pills.
5. A clipboard with a heart.
6. A tooth with a sparkle.
7. A bowl of vegetables.
8. Two armchairs facing each other.
9. Two glasses of iced tea.
10. A wok with a spatula.
11. A dining table with dishes.
12. An old-style phone with a heart.
13. A handshake shape made of two mittens.
14. A heart with a small arrow.
15. A food-stall counter with a pot.
16. A tray of traditional cakes (kue).

**Sheet 04**
1. A chalk slate with sums.
2. A piggy bank.
3. A folded shirt.
4. A scooter motorbike.
5. An electric guitar.
6. A computer monitor with a headset.
7. A film clapperboard.
8. A microphone.
9. A city bus.
10. A comic book.
11. A bed with a sun.
12. A hammock.
13. A meditation cushion.
14. A massage oil bottle and towel.
15. A suitcase with a palm tree sticker.
16. A sofa with a remote control.

**Sheet 05 (new)**
1. An entrance-exam answer sheet with a star.
2. A small family car.
3. A small house with a key.
4. A health insurance card (blank, no text) with a plus sign shape.
5. A baby smiling up at a smiling mother's face.
6. A speech bubble with a heart.
7. A baby bottle.
8. A baby rattle.
9. A rubber duck in water.
10. A baby crawling-knees mat with toy blocks.
11. A baby scale.
12. A syringe with a small plaster.
13. A crescent moon with musical notes.
14. Alphabet blocks without letters, using shapes instead.
15. A picture book with a sun on the cover.
16. Two toys being passed between mittens.

**Sheet 06 (new)**
1. A box of crayons.
2. A paper crown and a toy sword.
3. A ball and a skipping rope.
4. A toothbrush and toothpaste.
5. A test paper with a tick shape.
6. A book with a bookmark and an arrow.
7. A school health-room bed with a pillow.
8. An evening classroom desk with a lamp.
9. A certificate with a ribbon (no text).
10. A batik cloth with a canting pen.
11. A watering can and a chilli plant.
12. Walking shoes on a path.
13. A cassette player with music notes (exercise to music).
14. A garden fence with a teacup.
15. A mobile phone with a heart.
16. A delivery bag on a scooter seat.

**Sheet 07 (new)**
1. A basket of chillies and spinach.
2. An office clock with a moon (extra hours).
3. Two coffee cups clinking.
4. A light bulb on a presentation board.
5. An email envelope with a tick.
6. A lunch box with chopsticks and a spoon.
7. A hammock under a desk.
8. A house with a plus sign shape (home care).
9. A small clinic building (puskesmas).
10. A hospital building with a plus sign shape.
11. A briefcase.
12. A notice board with pinned job cards (no text).
13. A balance scale with coins and a heart.
14. A price tag with an arrow (sell).
15. A thermometer.
16. An open book with a link chain (sources).

---

## C. Mini-game scenes (16 images, 1536×1024 landscape)

These scenes sit behind a mini-game, so **keep the centre and lower half calm and uncluttered**: the game draws its controls there. Put details at the sides and top. There are no people in the foreground. A single background figure is allowed only where stated.

Files: `game-<category>-flat.png` and `game-<category>-pixel.png`.

1. **school:** an Indonesian classroom seen from the back row. Rows of wooden desks, a green chalkboard at the front (blank, no writing), louvred windows on the left with sunlight, a ceiling fan, a red-and-white flag shape on a pole in the corner (plain, no emblem), a teacher's desk.
2. **mind:** a quiet public library corner. Tall wooden shelves of colourful books, a reading table with a desk lamp and an open book, a potted plant, warm lamplight, a window with rain outside.
3. **body:** an indoor futsal court. A goal with a net in the centre back, with one goalkeeper in a teal kit crouching ready. Benches on both sides, hanging stadium lamps, a blank scoreboard, a green court floor with white lines. (Remake of the existing image.)
4. **health:** a puskesmas (community health clinic) consultation room. An examination bed with a paper sheet, a blood-pressure monitor on the wall, a desk with a stethoscope, a white cabinet with medicine boxes (no labels), pale green walls, clean and bright.
5. **people:** a family living room at dinner time. A low dining table set with rice, vegetables, fried tempeh and a teapot, cushions around it, a TV cabinet, warm evening light. Seen from slightly above.
6. **money:** a busy warung (small food stall) counter from the server's side. Jars of crackers, hanging snack packets (no text), a glass display of rice dishes, a cash tin, plastic stools, the street outside.
7. **fun:** a night market (pasar malam). Strings of warm lights, food carts with steam, a small Ferris wheel in the distance, a dark blue evening sky, colourful stall awnings (no text).
8. **rest:** a back-garden porch at dusk. A hammock between two posts, potted plants, the mango tree, a glass of iced tea on a stool, a pink-and-orange sky, fireflies, very calm.

---

## D. Event and milestone pictures (10 images, 1536×1024 landscape)

These are banners at the top of event dialogs. They are wide scenes with a clear focal point.

Files: `event-<id>-flat.png` and `event-<id>-pixel.png`.

1. **class-trip** (remake): a group of SMA students in white-and-grey uniforms seen from behind, boarding a big tour bus parked under trees, with backpacks, a teacher holding a clipboard (no text), and a sunny morning.
2. **birth:** a hospital maternity room with soft light. A parent holds a newborn wrapped in a batik cloth, while another family member smiles beside them. A window shows morning sun. Gentle, joyful and calm.
3. **graduation:** a university graduation in an outdoor courtyard. Graduates in black gowns and caps (no logos) throw their caps in the air, families clap in the background, under a bright blue sky.
4. **wedding:** a joyful Indonesian wedding reception in a decorated community hall. The couple stand side by side in elegant traditional Javanese wedding clothing (no religious symbols), with flower arrangements, guests at round tables and warm lights. The couple can be two women, two men, or a woman and a man. Draw the couple from behind or at a distance so the image works for any couple.
5. **farewell:** a peaceful hilltop at sunset overlooking rice terraces. An empty wooden bench under a frangipani tree, with a few petals drifting. Quiet, warm and gentle, with no people and no graves.

---

## E. Diary redesign art (8 images)

For Plan 8, the diary look. Save them in `assets/` as `E_Start_Flat.png`, `E_Start_Pixel.png`, `E_StartTall_Flat.png`, `E_StartTall_Pixel.png`, `E_Desk_Flat.png`, `E_Desk_Pixel.png`, `E_Kit_Flat.png`, `E_Kit_Pixel.png`.

Use one chat per skin, starting with that skin's style block. For the Pixel versions of E1 and E2, upload the Flat image and say *"Redraw this exact scene in the Pixel style."*

### E1. Start screen room (1536×1024 landscape)

> The front room of the family home from the character scenes, in warm late-afternoon light, seen from a low angle across a wooden table. **In the foreground, on the table, lies a closed cloth-bound diary**: deep teal fabric cover with a small batik-pattern band across it, a red ribbon bookmark hanging out of the bottom, and slightly worn corners. Beside it: a glass of iced tea and a pencil. In the background, softly out of focus: the louvred window with the mango tree, a standing fan, a wooden cabinet with family photo frames (faces not detailed), batik fabric over a chair. **Keep the middle of the diary cover plain and uncluttered** (the game places its menu there). No people. No text anywhere, including on the diary.

### E2. Start screen room, phone version (1024×1536 portrait)

> The same room and the same diary as the previous image, recomposed as a tall portrait picture: the diary lies in the lower half of the picture, larger, and the window with the mango tree fills the top. Same light, same objects, the diary cover's middle plain. No people. No text.

### E3. Wooden desk texture (1024×1024)

> A seamless, tileable texture of a warm wooden desk top seen straight from above: medium-brown teak planks running left to right, soft natural grain, a few gentle knots, a soft even light with no shadows of objects. Flat, even and **perfectly tileable on all four edges**, with no objects, no vignette, no text.

(Pixel version: the same as a pixel-art wood texture with visible pixel grain, tileable, in the Pixel palette's wood browns.)

### E4. Craft kit sheet (1024×1024)

A 4×4 grid of 16 separate pieces, the same rules as the icon sheets in section B: evenly spaced, each centred in its own cell, Flat on plain pure white and Pixel on plain deep navy (#0f1a3c). **Keep the order exactly.**

1. A strip of washi tape, mustard yellow with small white dots, torn ends, laid horizontally.
2. A strip of washi tape, teal with a thin batik pattern, torn ends, laid horizontally.
3. A strip of washi tape, terracotta with thin cream stripes, torn ends, laid horizontally.
4. A single cream paper photo corner (a small triangle pocket).
5. An empty white polaroid frame, straight on, with a thicker bottom border.
6. An empty round rubber-stamp ring, in deep red ink, slightly uneven like a real stamp print.
7. An empty rectangular rubber-stamp frame, in deep green ink, slightly uneven.
8. A red satin ribbon bookmark hanging straight down, with a V-cut end.
9. A single green mango leaf, slightly curled.
10. A single dry golden-brown leaf, slightly curled.
11. A small ladybug seen from above, walking, wings closed.
12. The same ladybug seen from above, wings open, flying.
13. A torn scrap of cream paper.
14. A torn scrap of pale teal paper.
15. A small paper star cut-out, mustard yellow.
16. A small paper heart cut-out, terracotta.

---

## Totals

| Group | Images |
|---|---|
| A. Character scenes (14 Flat, 3 Pixel grids, 2 Pixel seniors) | 19 |
| B. Icon sheets (incl. B2) | 18 |
| C. Mini-game scenes | 16 |
| D. Event and milestone pictures | 10 |
| E. Diary redesign art | 8 |
| **Total** | **71** |

### B2. Icon sheets for Plan 7's new activities (4 more images, 1024×1024)

Same rules as section B (4×4 grid, same style, Flat on white, Pixel on deep navy #0f1a3c, the order matters). Files: `icons-08-flat.png`, `icons-08-pixel.png`, `icons-09-flat.png`, `icons-09-pixel.png`. These four are already counted in the totals above.

**Sheet 08**
1. Two mugs on an office desk with a small star (mentoring).
2. A lanyard badge (blank) and a notepad (training day).
3. A report folder with a bar chart (no numbers).
4. An envelope with an upward arrow and a coin.
5. A headset with a calm wave line.
6. A neat desk tray with paper clips.
7. A notebook with coins and a pencil (budget).
8. A tray of homemade kue under a cloth.
9. A motorbike helmet with a small passenger seat.
10. A cardboard box of old things with a price tag (no text).
11. A stack of paid bills with a tick.
12. A small co-op building with a coin roof.
13. A row of pebbles.
14. Three musical notes with a smile.
15. Stacked shape blocks (circle, square, triangle).
16. A crossword grid (blank squares only).

**Sheet 09**
1. An open notebook with a fountain pen and a photo.
2. A museum building with columns.
3. A smartphone with a sparkle.
4. Dominoes (gaple tiles).
5. A fishing rod and a small fish.
6. Night-market lights over a food cart.
7. A birdcage with a songbird.
8. A bicycle.
9. A teapot with two cups.
10. An envelope with a heart stamp (no text).
11. An elderly-care health post: a scale and a blood-pressure cuff.
12. A photo frame (memories).
13. A folded newspaper (no readable text).
14. A wooden signpost with two arrows (choices).
15. A padlock.
16. A key.
