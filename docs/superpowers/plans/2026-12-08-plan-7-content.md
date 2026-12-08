# Plan 7: Content to the Design's Numbers — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every life stage has the activities, choice events and news events the design asks for (spec section 6). The quiz bank reaches 150 checked questions. A test fails the build if any stage falls short. Text bugs carried from earlier plans are fixed.

**Architecture:** Content only. Data goes in `src/content/countries/indonesia/` (`events.ts`, `activities.ts`, `milestones.ts`, and `src/content/quiz/bank.ts`), plus mini-game themes in `src/minigames/themes.ts`. The rules engine does not change, except to add an event condition kind or a cast filter if a task truly needs one, with a test. A new test in `content.test.ts` asserts the per-stage counts.

**Tech Stack:** As in Plans 1–6.

**Spec:** `docs/superpowers/specs/2026-11-16-life-sim-design.md` section 6 (counts and tone rules), 5.6 (activities), 5.7 (events: what plus how, "open to you" actions, memories that come back), 5.8 (people), 10.5 (content as data).

**Dave's decisions for this plan (8 December 2026):**
- Content and art are **two plans**. This is Plan 7 (content). Plan 7b (art) follows, using images Dave generates in ChatGPT from `design/art-prompts.md`.
- **The tone is approved on a sample first.** Task 1 writes six events and stops for Dave's approval before any bulk writing.

## Global Constraints

- Commits use Dave's git identity. **No `Co-Authored-By` line and no AI attribution.** Stage files explicitly.
- `npm test`, `npm run check` and `npm run build` pass. The 1,000-life simulation must still pass: median death 70–78, every activity reachable, and the per-life "always something to do" check.
- **Tone (spec 6):**
  - Clean, funny and grounded. Everyday mischief is fine (skipping class, a white lie, cheating on a test), with consequences.
  - No crime, drugs, sex or gore. Humour comes from recognisable life, never from cruelty.
  - No religion is assigned to the character. Holidays are written neutrally (Lebaran is "the holiday", mudik is the trip home).
  - Nothing is copied from BitLife.
- **Grounded in Indonesia.** Use real places and habits (angkot, warung, arisan, posyandu, ronda, kerja bakti, mudik, kos-kosan, ojek, pasar, UKS, OSIS, 17 Agustus lomba). Every fact in quiz questions is checked against a source, with the link in a comment.
- **Choice events follow spec 5.7:**
  - Two to five actions, at least one of them **open to you** (gated by a stat, a memory, money or a person), with a note saying why.
  - The default or custom manners (two or three).
  - Success, mixed and fail outcomes.
  - At least one memory per task that a later event recalls.
- Each event fits its stages and cast. A baby event never needs the baby to talk, and a senior event never assumes school.
- **No arbitrary locks.** Every gated action or activity shows its reason.

## Review Focus

1. **Stage-fit text.** No event or activity reads wrong at any age in its stages: a baby phoning a friend, a 70-year-old doing homework, an adult child being told a bedtime story. (Every task)
2. **Casts that cannot be filled.** An event needing a sibling, grandparent or spouse is simply not drawn when there is none. It must never crash or show "{them}". (Every task)
3. **Memories that come back** really are recalled by a later event, with the right person cast. (Tasks 2–5)
4. **Quiz answers are correct and unambiguous,** with exactly one right choice. (Task 6)
5. **Simulation balance holds** with roughly twice the events, including events that change money and stats. (Task 7)

---

### Task 1: Tone sample and the carried text fixes — stops for Dave

**Files:** `src/content/countries/indonesia/events.ts`, `src/content/countries/indonesia/activities.ts`, `src/content/content.test.ts`

- [ ] **Write six new choice events:**
  - Two for babies: one at a family gathering, one at a posyandu visit.
  - Two for children: one about a classmate's broken pencil case, one about the 17 Agustus lomba.
  - Two for seniors: one about a grandchild's visit, one about the neighbourhood arisan.

  Each follows the Global Constraints.
- [ ] **Fix the carried text bugs:**
  - `child-late-night` still reads wrong for an infant. Rewrite it so it works for a child of any age, or give the cast a minimum child age (a small `castAge` filter in `castFor` with a test, if that is the smallest clean change).
  - "Call Nenek" uses "Nenek" and "she" for a grandfather. Use the companion's gender-appropriate word (Nenek or Kakek) and pronoun.
- [ ] **Run tests,** then commit: "Add a six-event tone sample and fix two carried text bugs".
- [ ] **STOP.** The controller shows Dave the six events (title, situation, actions, outcomes) and waits for approval or changes. Later tasks follow the approved tone.

### Task 2: Baby and small child

**Files:** `events.ts`, `activities.ts`, `milestones.ts`, `src/minigames/themes.ts`, `content.test.ts`

- [ ] **Bring the counts to the spec table:**
  - Baby: 6 choice and 6 news events.
  - Small child: 8 choice and 6 news events.

  Events already counted toward a stage still count. Choices fit what a baby can do: be fed, cry, grab, be carried, smile, sleep. Parents and grandparents are the cast.
- [ ] **Add one memory that a later event recalls,** for example "the day you said your first word".
- [ ] **Tests:** the per-stage counts for these two stages. For any new `castAge` filter, a test that a cast never picks someone outside it.
- [ ] **Commit:** "Fill the baby and small-child years".

### Task 3: Child and early teen

- [ ] **Counts:**
  - Child: 12 choice and 8 news events.
  - Early teen: 14 choice and 8 news events.
- [ ] **Themes to cover:** SD and SMP school life, friends, siblings, pocket money, the first phone, the 17 Agustus lomba, a school trip, mild mischief with consequences, and kerja bakti.
- [ ] **Add two memories** that later events recall (in this task or later stages).
- [ ] **Commit:** "Fill the child and early-teen years".

### Task 4: Young adult and adult

- [ ] **Counts:**
  - Young adult: 16 choice and 10 news events.
  - Adult: 16 choice and 10 news events.
- [ ] **Themes to cover:** kos-kosan life, the first salary, mudik, a wedding invitation, arisan, colleagues, the boss, children's school, ageing parents, a motorbike breakdown, flooding season, and neighbours.
- [ ] **Use the existing conditions** (`job`, `partnered`, `children`, `money`, `memory`) so events fit the player's situation.
- [ ] **Commit:** "Fill the young-adult and adult years".

### Task 5: Senior, and activities to about 110

- [ ] **Senior counts:** 12 choice and 10 news events. Themes: retirement, grandchildren, health check habits, old friends, a reunion, and passing on family recipes.
- [ ] **New activities:** add about 27, bringing the distinct total to about 110. Fill thin spots first: Work, Money, Mind and Fun for adults and seniors, and Mind for small children.
- [ ] **For each new activity:**
  - An icon id `act-<id>`. Icons not yet drawn fall back to their category icon. Plan 7b adds the art.
  - A mini-game type and theme, or none.
  - Requirements with reasons.
- [ ] **Report** the list of new activity ids and titles. The controller turns it into the `icons-08` prompt sheet.
- [ ] **Commit:** "Fill the senior years and widen the activity list".

### Task 6: Quiz bank to 150

**Files:** `src/content/quiz/bank.ts`, `src/content/quiz/bank.test.ts`

- [ ] **Bring the bank to at least 150 questions.** Spread them across the existing subjects (maths, science, english, indonesia, general, chat) and levels (sd, smp, plus sma for the entrance test).
- [ ] **Facts:** every factual question carries a source comment with a link. Avoid facts that change often, such as current office holders or prices.
- [ ] **Tests:**
  - Every question has exactly four choices.
  - The answer index is valid.
  - There are no duplicate prompts.
  - Each subject has at least 15 questions.
- [ ] **Commit:** "Grow the quiz bank to 150 checked questions".

### Task 7: The content gate, the simulation, and the docs

- [ ] **Content test:** a test in `content.test.ts` asserts that each stage has at least the spec section 6 numbers for activities offered, choice events and news events. Use the table verbatim:

  | Stage | Activities | Choice | News |
  |---|---|---|---|
  | Baby | 8 | 6 | 6 |
  | Small child | 12 | 8 | 6 |
  | Child | 24 | 12 | 8 |
  | Early teen | 36 | 14 | 8 |
  | Late teen | 48 | 14 | 8 |
  | Young adult | 48 | 16 | 10 |
  | Adult | 44 | 16 | 10 |
  | Senior | 30 | 12 | 10 |

- [ ] **Simulation:** run `npm test`. If the median death age leaves 70–78, retune only the new content's effects, never the illness or old-age figures. Run `npm run simulate` and report its numbers.
- [ ] **Docs:**
  - README's roadmap marks Plan 7 done.
  - AGENTS.md's "how to add an event" covers the open-to-you note and the memory recall pattern.
  - Spec section 14 lists any new calls.
- [ ] **Commit:** "Gate content counts per stage and record Plan 7".

## Left out on purpose

- Art. Plan 7b covers it, from the images Dave makes with `design/art-prompts.md`.
- Unique mini-games per activity, the wide career catalogue, and the dark-humour setting (milestones 2 and 3).
- Translation. Text stays plain English (spec 10.5).
