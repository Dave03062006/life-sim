import type { EventAction, EventDef, Outcome } from '../../types'

// young-adult (18-34) and adult (35-59) events; same shapes and tone as childhood.ts
type Tiers = [Outcome, Outcome, Outcome]
const o = (text: string, more: Partial<Outcome> = {}): Outcome => ({ text, ...more })
const act = (id: string, label: string, chance: number, [success, mixed, fail]: Tiers, more: Partial<EventAction> = {}): EventAction =>
  ({ id, label, chance, outcomes: { success, mixed, fail }, ...more })
const stat = (key: 'smarts' | 'health' | 'reputation', min: number) =>
  ({ open: { condition: { kind: 'stat' as const, key, min }, note: `Open to you: ${key[0]!.toUpperCase()}${key.slice(1)} ${min}+` } })
const rp = (n: number) => n.toLocaleString('de-DE')
const cash = (min: number, why = 'saved') => ({ open: { condition: { kind: 'money' as const, min }, note: `Open to you: Rp ${rp(min)} ${why}` } })
const job = { open: { condition: { kind: 'job' as const }, note: 'Open to you: you have a job' } }
const YA: EventDef['stages'] = ['young-adult']
const AD: EventDef['stages'] = ['adult']
const SOLO: EventDef['when'] = [{ kind: 'children', max: 0 }]
const JOB: EventDef['when'] = [{ kind: 'job' }]
const news = (stages: EventDef['stages'], id: string, title: string, text: string, n: Partial<Outcome> = {}, more: Partial<EventDef> = {}): EventDef =>
  ({ id, kind: 'news', stages, weight: 2, title, text, news: { text, ...n }, ...more })
const ARISAN = { id: 'joined-arisan', text: 'You joined the neighbourhood arisan.' }
const HOME = { id: 'mudik-home', text: 'You made the long trip home for the holiday.' }
const SALARY = (text: string) => ({ id: 'first-salary', text })

const young: EventDef[] = [
  {
    id: 'ya-kos-fridge', kind: 'choice', stages: YA, weight: 3, when: SOLO,
    title: 'Whose yoghurt?',
    text: 'The shared fridge at your kos has a rule: label your food. Your last three snacks vanished anyway, labels and all.',
    actions: [
      act('note', 'Leave a funny note', 70, [
        o('The note said "I know who you are, and so does the yoghurt." Your snacks have been safe ever since.', { effects: { happiness: 3, reputation: 1 } }),
        o('Somebody wrote a joke under yours. The snacks still go missing, but now everyone is laughing.', { effects: { happiness: 1 } }),
        o('The note was taken down and nobody said a word. Your noodles are gone again.', { effects: { stress: 2 } }),
      ]),
      act('box', 'Buy a small box with a padlock', 85, [
        o('A padlock does wonders. The fridge is quiet and so is your mind.', { effects: { stress: -2 }, money: -50_000 }),
        o('The box works, though you keep forgetting the key.', { effects: { stress: 1 }, money: -50_000 }),
        o('The box fits one egg and half a tomato. You have started eating out.', { effects: { happiness: -1 }, money: -50_000 }),
      ], cash(50_000, 'to spare')),
      act('ibu', 'Mention it to Ibu Kos', 65, [
        o('Ibu Kos put up a strict notice and cooked a big pot of soto for everyone. Problem solved, bowl in hand.', { effects: { happiness: 3, stress: -2 } }),
        o('Ibu Kos promised to "keep an eye on it". She did, mostly while watching TV.', { effects: { stress: 1 } }),
        o('Ibu Kos said everyone should share. You said nothing and ate your rice alone.', { effects: { happiness: -2 } }),
      ]),
    ],
  },
  {
    id: 'ya-first-salary', kind: 'choice', stages: YA, weight: 6, when: [{ kind: 'job' }, { kind: 'no-memory', id: 'first-salary' }],
    title: 'Salary day',
    text: 'Your salary lands in your account and you stare at the number twice. It is yours, every rupiah of it, and everybody seems to have a plan for it.',
    actions: [
      act('family', 'Treat your family to a proper dinner', 80, [
        o('You ordered too much and nobody complained. Somebody took a photo of the bill "for the memory".', { effects: { happiness: 5, reputation: 1 }, money: -400_000, memory: SALARY('You spent your salary on a dinner for your family.') }),
        o('The dinner was lovely, though the wallet looks thin now.', { effects: { happiness: 3 }, money: -400_000, memory: SALARY('You spent your salary on a dinner for your family.') }),
        o('The restaurant was packed and the food came an hour late, but the stories were worth it.', { effects: { happiness: 2, stress: 1 }, money: -400_000, memory: SALARY('You spent your salary on a dinner for your family.') }),
      ], cash(500_000)),
      act('save', 'Put most of it away', 75, [
        o('You moved it to savings before you could change your mind. Future you sent a thank-you.', { effects: { smarts: 2, stress: -2 }, memory: SALARY('You saved most of your salary.') }),
        o('You saved most of it, then looked at one very nice pair of shoes for a week and walked away.', { effects: { happiness: 2 }, memory: SALARY('You saved most of your salary.') }),
        o('You saved it, and then a friend got engaged and the envelope took half of it.', { effects: { stress: 1 }, memory: SALARY('You saved most of your salary.') }),
      ], stat('smarts', 55)),
      act('self', 'Treat yourself to something nice', 80, [
        o('A new phone case, a haircut and a plate of sate. You deserved all three.', { effects: { happiness: 5 }, money: -250_000, memory: SALARY('You treated yourself with your salary.') }),
        o('The thing you bought was nice, and a little smaller than you pictured.', { effects: { happiness: 2 }, money: -250_000, memory: SALARY('You treated yourself with your salary.') }),
        o('You bought it, then saw the same thing cheaper two stalls down.', { effects: { happiness: -1 }, money: -250_000, memory: SALARY('You treated yourself with your salary.') }),
      ], cash(300_000)),
      act('think', 'Leave it in the account for a week and think', 80, [
        o('A week of window-shopping in your head saved you from three bad ideas. You chose well.', { effects: { smarts: 1, stress: -1 }, memory: SALARY('You took your time deciding what to do with your salary.') }),
        o('You thought about it, and the money mostly stayed where it was.', { effects: { stress: -1 }, memory: SALARY('You took your time deciding what to do with your salary.') }),
        o('By Friday a friend had borrowed half of it, and the rest vanished into small things.', { effects: { stress: 2 }, memory: SALARY('You took your time deciding what to do with your salary.') }),
      ]),
    ],
  },
  {
    id: 'ya-mudik', kind: 'choice', stages: YA, weight: 4,
    title: 'The trip home',
    text: 'The holiday is two weeks away. Half the city seems to be packing a bag, and your family keeps asking, "Are you coming home?"',
    actions: [
      act('bus', 'Take the bus home', 70, [
        o('The bus was crowded and the road was long, but there was fried tofu at the first rest stop and your family at the end.', { effects: { happiness: 5, stress: -2 }, money: -300_000, memory: HOME }),
        o('Ten hours of traffic. You arrived tired, and a plate of home cooking fixed most of it.', { effects: { happiness: 3, stress: 2 }, money: -300_000, memory: HOME }),
        o('The bus broke down halfway. You arrived after midnight, and everyone was still awake waiting.', { effects: { happiness: 2, stress: 4 }, money: -300_000, memory: HOME }),
      ], cash(300_000, 'for the fare')),
      act('train', 'Book a train seat early', 65, [
        o('You booked the minute the tickets opened. A window seat, a pillow and almost no traffic.', { effects: { happiness: 5, stress: -3 }, money: -500_000, memory: HOME }),
        o('You got a ticket, though it was the seat facing backwards.', { effects: { happiness: 3 }, money: -500_000, memory: HOME }),
        o('The seat was fine. The neighbour with a rooster in a box was not.', { effects: { happiness: 2, stress: 2 }, money: -500_000, memory: HOME }),
      ], cash(500_000, 'for the ticket')),
      act('stay', 'Stay and take the extra shifts', 75, [
        o('The office was quiet, the pay was good and your family video-called twice a day.', { effects: { stress: -1, reputation: 2 }, money: 400_000 }),
        o('You worked, you called home, you ate instant noodles. It was fine.', { effects: { happiness: -1 }, money: 300_000 }),
        o('The shifts were slow, the city was empty, and you missed the cooking at home.', { effects: { happiness: -4 }, money: 200_000 }),
      ], job),
      act('call', 'Video-call home this year', 85, [
        o('Everyone squeezed on to the screen and waved. A quiet, cosy holiday, with a plate of leftovers.', { effects: { happiness: 2, stress: -2 } }),
        o('The call went well enough, but the phone died just as the cake came out.', { effects: { stress: 1 } }),
        o('Your mother cried a little, your father pretended not to, and you ate dinner alone afterwards.', { effects: { happiness: -2 } }),
      ]),
    ],
  },
  {
    id: 'ya-wedding-invite', kind: 'choice', stages: YA, weight: 3, cast: { friend: 'friend' },
    title: 'You are invited',
    text: '{friend} hands you a cream-coloured card with gold letters. A wedding, and your name is on the envelope.',
    actions: [
      act('go', 'Go, with an envelope', 75, [
        o('You ate three plates, found the couple under a mountain of flowers and left with a box of snacks.', { effects: { happiness: 4, reputation: 2 }, money: -200_000, closeness: { friend: 4 } }),
        o('The queue for the buffet was an hour long, but the music made up for it.', { effects: { happiness: 2 }, money: -200_000, closeness: { friend: 2 } }),
        o('You wore the wrong colour and stood out in every photo.', { effects: { happiness: 1, stress: 1 }, money: -200_000, closeness: { friend: 1 } }),
      ], cash(200_000, 'for the envelope')),
      act('wish', 'Send warm wishes and a small gift', 80, [
        o('{friend} sent back a photo with a big thank-you.', { effects: { happiness: 2 }, money: -80_000, closeness: { friend: 3 } }),
        o('The gift arrived late, but it arrived.', { effects: { stress: 1 }, money: -80_000, closeness: { friend: 1 } }),
        o('{friend} said they understood, though you could tell they were a little sad.', { effects: { stress: 1 }, money: -80_000, closeness: { friend: -1 } }),
      ], cash(80_000, 'to spare')),
      act('skip', 'Say you are busy', 70, [
        o('{friend} said, "Next time, then." You both meant it.', { effects: { stress: -1 } }),
        o('You said sorry. It was not entirely true, and your sofa knew it.', { effects: { stress: 1 }, closeness: { friend: -2 } }),
        o('You were seen online that same evening. {friend} noticed.', { effects: { reputation: -1 }, closeness: { friend: -4 } }),
      ]),
    ],
  },
  {
    id: 'ya-arisan', kind: 'choice', stages: YA, weight: 3,
    title: 'Join the arisan?',
    text: 'The neighbours run an arisan, with a monthly pot and a lot of gossip. Somebody asks if you want a spot on the list.',
    actions: [
      act('join', 'Join with a monthly share', 70, [
        o('Your name was drawn in the second round. The pot arrived just before the rent was due, and you felt rich for a week.', { effects: { happiness: 4, reputation: 1 }, money: 500_000, memory: ARISAN }),
        o('Your turn is still months away, but the monthly lunches are worth it.', { effects: { happiness: 2 }, money: -100_000, memory: ARISAN }),
        o('Your turn came last. You kept saving, and the coffee at the meetings was very good.', { effects: { stress: 1 }, money: -100_000, memory: ARISAN }),
      ], cash(200_000, 'for the first share')),
      act('thanks', 'Say thanks, maybe next year', 80, [
        o('They nodded, and you kept your wallet and your weekends.', { effects: { stress: -1 } }),
        o('They said you would miss out, and you did, a little.', { effects: { stress: 1 } }),
        o('They stopped inviting you to the lunches, too.', { effects: { reputation: -1 } }),
      ]),
      act('keeper', 'Offer to keep the list and the notebook', 65, [
        o('You wrote everything in a neat table. Everyone trusted you, and the pot came out right to the rupiah.', { effects: { reputation: 3, smarts: 1 } }),
        o('The list was a little messy, but nobody lost money.', { effects: { reputation: 1, stress: 1 } }),
        o('You swapped two names by mistake. It took a week of apologies.', { effects: { reputation: -2, stress: 3 } }),
      ], stat('smarts', 55)),
    ],
  },
  {
    id: 'ya-cover-shift', kind: 'choice', stages: YA, weight: 3, when: JOB,
    title: 'Can you cover for me?',
    text: 'A colleague asks if you can take their shift on Saturday. They have a good reason, but you also have plans.',
    actions: [
      act('yes', 'Say yes, kindly', 75, [
        o('Your colleague owes you one, and they brought you a boxed lunch as interest.', { effects: { reputation: 3, happiness: 1 } }),
        o('You covered it, though your Saturday plans moved to Sunday.', { effects: { reputation: 2, stress: 2 } }),
        o('The shift was longer than promised, and nobody said thank you.', { effects: { stress: 4 } }),
      ]),
      act('no', 'Say no, with a smile', 70, [
        o('They said fine, and found someone else. Everyone stayed friends.', { effects: { stress: -1 } }),
        o('They sighed, then grinned. "Fair enough."', {}),
        o('They looked disappointed, and the break room felt colder for a few days.', { effects: { reputation: -1, stress: 2 } }),
      ]),
      act('swap', 'Ask for a swap in return', 65, [
        o('Fair deal. You swapped for a long weekend next month.', { effects: { happiness: 3, reputation: 1 } }),
        o('They agreed, then forgot, then remembered. It evened out.', { effects: { stress: 1 } }),
        o('They agreed, and then the boss said no. Everyone ended up annoyed.', { effects: { stress: 3, reputation: -1 } }),
      ], stat('reputation', 55)),
    ],
  },
  {
    id: 'ya-boss-report', kind: 'choice', stages: YA, weight: 3, when: JOB,
    title: 'The red pen',
    text: 'Your boss hands back your report with red marks on every page. "Good start," they say, in a voice that suggests otherwise.',
    actions: [
      act('ask', 'Ask what to improve', 75, [
        o('Your boss spent twenty minutes explaining. You took notes, and the next report was a clear improvement.', { effects: { smarts: 2, reputation: 2 } }),
        o('It was helpful, though you were scribbling for an hour.', { effects: { smarts: 1, stress: 1 } }),
        o('Your boss was in a hurry, and you got three words of advice.', { effects: { stress: 2 } }),
      ]),
      act('quiet', 'Fix it quietly tonight', 80, [
        o('By morning it was spotless. Your boss said, "This is what I meant."', { effects: { reputation: 2, stress: 1 } }),
        o('You fixed the big things and left a few small ones. Nobody noticed.', { effects: { stress: 1 } }),
        o('You stayed up fixing the wrong parts.', { effects: { stress: 4, health: -1 } }),
      ]),
      act('argue', 'Defend your version', 45, [
        o('You showed your numbers. Your boss read them, nodded, and said, "You are right, I was wrong."', { effects: { reputation: 3, happiness: 2 } }),
        o('You each gave a little. The report ended up somewhere in the middle.', { effects: { stress: 1 } }),
        o('The meeting went long and the temperature in the room went up.', { effects: { reputation: -3, stress: 4 } }),
      ], stat('smarts', 60)),
    ],
  },
  {
    id: 'ya-motorbike', kind: 'choice', stages: YA, weight: 3,
    title: 'It stopped halfway',
    text: 'The motorbike you borrowed from a cousin coughs, sputters and dies in the middle of the road. You are late, and the sun is high.',
    actions: [
      act('push', 'Push it to the nearest bengkel', 65, [
        o('Two kilometres later, a mechanic fixed it in ten minutes and told you off for not changing the oil.', { effects: { health: 0, smarts: 1 } }),
        o('You pushed the whole way. The bengkel was closed, and you pushed back home.', { effects: { stress: 3, health: -1 } }),
        o('You arrived, drenched in sweat, at the same moment the mechanic went to lunch.', { effects: { stress: 3 } }),
      ], stat('health', 50)),
      act('ojek', 'Leave it and take an ojek', 85, [
        o('The ojek driver knew every shortcut and you arrived with five minutes to spare.', { effects: { stress: -1 }, money: -30_000 }),
        o('You arrived on time but windblown. Your hair has a new style.', { effects: { stress: 1 }, money: -30_000 }),
        o('The ojek took the traffic route, and it cost more than you expected.', { effects: { stress: 3 }, money: -40_000 }),
      ], cash(40_000, 'to spare')),
      act('call', 'Call your cousin for help', 70, [
        o('Your cousin arrived with a spare plug, a grin and a lecture. The engine started on the first try.', { effects: { happiness: 2 } }),
        o('Your cousin was far away, but stayed on the phone while you waited.', { effects: { stress: 2 } }),
        o('Your cousin did not pick up. You waited in the shade with an iced tea.', { effects: { stress: 2 } }),
      ]),
    ],
  },
  {
    id: 'ya-flood-kos', kind: 'choice', stages: YA, weight: 3, when: SOLO,
    title: 'Flood season',
    text: 'The rains have been heavy for days, and the water is creeping up the lane toward your place. Everyone on the ground floor is looking nervous.',
    actions: [
      act('lift', 'Move everything to the top shelf', 80, [
        o('You stacked your books, laptop and noodles high. The water came and went, and it all stayed dry.', { effects: { smarts: 1, stress: -1 } }),
        o('Most things stayed dry. One shoe went sailing.', { effects: { stress: 2 } }),
        o('The water came higher than anyone expected. The mattress will never be the same.', { effects: { stress: 4, happiness: -2 } }),
      ]),
      act('help', 'Help the neighbours move their things', 70, [
        o('You carried boxes up for an hour. By the end, half the lane had brought you tea and gorengan.', { effects: { reputation: 4, happiness: 3, health: -1 } }),
        o('You helped, got soaked, and made two new friends.', { effects: { reputation: 2, health: -1 } }),
        o('You helped, and then realised your own room had not been prepared.', { effects: { reputation: 1, stress: 3 } }),
      ], stat('health', 50)),
      act('out', 'Stay with a friend for the night', 85, [
        o('You slept on a friend\'s floor, ate mie rebus and woke up to a lane full of mud and a great story.', { effects: { happiness: 2, stress: -1 } }),
        o('The friend had a small room, but you made it work.', { effects: { stress: 1 } }),
        o('The friend\'s place was also leaking, in three spots. You both held buckets.', { effects: { stress: 3 } }),
      ]),
    ],
  },
  {
    id: 'ya-neighbour-gas', kind: 'choice', stages: YA, weight: 3, when: SOLO,
    title: 'A knock at the door',
    text: 'The neighbour from the next room knocks. Their gas canister has run out, they have guests coming, and could they borrow your stove?',
    actions: [
      act('lend', 'Lend the stove', 80, [
        o('They cooked a huge pot of curry and left a bowl on your doorstep. Worth it.', { effects: { happiness: 3, reputation: 2 } }),
        o('They used it for an hour and returned it clean. You are almost impressed.', { effects: { reputation: 1 } }),
        o('Your gas ran out halfway through their cooking. You ate bread for dinner.', { effects: { stress: 2, happiness: -1 } }),
      ]),
      act('cook', 'Offer to cook together', 70, [
        o('You cooked side by side and traded stories about the landlord. A friendship began.', { effects: { happiness: 4, reputation: 2 } }),
        o('You did half of the work, and they did half of the talking.', { effects: { happiness: 2 } }),
        o('The two of you burned the first pan, then laughed so hard the neighbours knocked.', { effects: { happiness: 2, stress: 1 } }),
      ]),
      act('shop', 'Walk to the warung and chip in for a canister', 75, [
        o('The warung owner knew them by name and gave you both a discount.', { effects: { happiness: 2 }, money: -25_000 }),
        o('You carried the canister up three flights while they carried the conversation.', { effects: { stress: 1, health: 0 }, money: -25_000 }),
        o('The warung was out of canisters. You went to the next, and the next.', { effects: { stress: 3 }, money: -25_000 }),
      ], cash(25_000, 'to chip in')),
    ],
  },
  {
    id: 'ya-reunion', kind: 'choice', stages: YA, weight: 5, when: [{ kind: 'memory', id: 'helped-rafi' }, { kind: 'age', min: 20 }],
    title: 'Look who is back',
    text: 'Somebody posts a photo from your old school, and the face in the corner is Rafi. A message pops up: "Remember me? Coffee?"',
    recall: { memory: 'helped-rafi', text: 'You remember the broken pencil case and the half a bekal.' },
    actions: [
      act('coffee', 'Meet for coffee', 80, [
        o('You talked for three hours. Rafi still remembers every pencil you ever lent.', { effects: { happiness: 5 }, money: -50_000 }),
        o('The coffee was pretty bad and the catching up was great.', { effects: { happiness: 3 }, money: -50_000 }),
        o('You both arrived at the wrong cafe, and then found each other anyway.', { effects: { happiness: 2, stress: 1 }, money: -50_000 }),
      ], cash(50_000, 'for coffee')),
      act('call', 'Call and chat on the phone', 85, [
        o('You talked for an hour. It felt like no time had passed.', { effects: { happiness: 3 } }),
        o('You swapped news, then promised to meet "soon".', { effects: { happiness: 1 } }),
        o('The call dropped twice. Both times, you called back.', { effects: { stress: 1 } }),
      ]),
      act('like', 'Send a smiley and move on', 65, [
        o('Rafi sent back three smileys. A small thing, but warm.', { effects: { happiness: 1 } }),
        o('The message sat unanswered for a week.', {}),
        o('You forgot about it, and so, it seems, did Rafi.', { effects: { happiness: -1 } }),
      ]),
    ],
  },
  {
    id: 'ya-savings', kind: 'choice', stages: YA, weight: 4, when: [{ kind: 'job' }, { kind: 'memory', id: 'saved-celengan' }],
    title: 'A bank leaflet',
    text: 'A colleague passes you a leaflet about a regular savings plan. You think of the little pig on your shelf as a child.',
    recall: { memory: 'saved-celengan', text: 'You remember the celengan and the clink of each coin.' },
    actions: [
      act('start', 'Open the plan with a deposit', 80, [
        o('The teller smiled, and the little number in your app went up and up. It is much more satisfying than a pig.', { effects: { smarts: 2, happiness: 3 }, money: -300_000 }),
        o('The forms were long, but you are in.', { effects: { smarts: 1 }, money: -300_000 }),
        o('The queue took half the morning, but the deposit went through.', { effects: { stress: 3 }, money: -300_000 }),
      ], cash(500_000, 'to put aside')),
      act('small', 'Set up a small auto-transfer', 85, [
        o('Every payday, a little moves away before you can spend it. You barely feel it.', { effects: { smarts: 2, stress: -1 } }),
        o('It worked for three months, and then you turned it off to pay for a trip.', { effects: { smarts: 1 } }),
        o('The app took forever to load, and you gave up.', { effects: { stress: 1 } }),
      ]),
      act('later', 'Keep it for next year', 70, [
        o('You put the leaflet in your drawer. Surprisingly, you remember it a year later.', {}),
        o('The leaflet got used as a coaster.', {}),
        o('Next year turned into the year after. The pig has gone quiet.', { effects: { stress: 1 } }),
      ]),
    ],
  },
  {
    id: 'ya-exam-peek', kind: 'choice', stages: YA, weight: 3, when: JOB,
    title: 'The certificate test',
    text: 'The company is sending you to a certification test. Nobody is watching the back row, and the person next to you has a very visible answer sheet.',
    recall: { memory: 'copied-pr', text: 'You remember the guilt that came after copying a friend\'s PR.' },
    actions: [
      act('own', 'Do your own work', 70, [
        o('You wrote every answer yourself. You passed, and nobody can take that away.', { effects: { smarts: 3, reputation: 2 } }),
        o('You passed with a modest score. Honest and a little humble.', { effects: { smarts: 2 } }),
        o('You missed it by a few marks. You will retake it, the proper way.', { effects: { smarts: 1, stress: 3 } }),
      ], stat('smarts', 60)),
      act('peek', 'Take a quick peek', 40, [
        o('You got away with it, and your conscience knocked all week.', { effects: { stress: 3 } }),
        o('You took a look, and the answer was wrong. So was yours.', { effects: { stress: 3, reputation: -1 } }),
        o('The invigilator saw you. The test was cancelled, and so was your good name for a bit.', { effects: { reputation: -4, stress: 5 } }),
      ]),
      act('study', 'Ask for another date and study properly', 75, [
        o('A date was found, and you studied with real focus. A pass at last.', { effects: { smarts: 3, reputation: 1 } }),
        o('You got a new date, but the content was dense. Passed, barely.', { effects: { smarts: 2, stress: 2 } }),
        o('No new date was offered. You took the test unprepared.', { effects: { stress: 4 } }),
      ]),
    ],
  },
]

const youngNews: EventDef[] = [
  news(YA, 'news-ya-power', 'Lights out in the kos', 'The power went out at 8 p.m. The whole kos came out onto the balcony with their phones and shared a bag of keripik.', { effects: { happiness: 2 } }, { when: SOLO }),
  news(YA, 'news-ya-payday', 'The payday glow', 'Your salary arrived, and for exactly four hours you felt wealthy. Then the electricity bill arrived too.', { effects: { happiness: 2, stress: 1 } }, { when: JOB }),
  news(YA, 'news-ya-tickets', 'Tickets for the holiday', 'Tickets for the trip home went on sale. The booking page crashed for everyone, and the group chat lit up with complaints.', { effects: { stress: 2 } }),
  news(YA, 'news-ya-pasar', 'A pasar bargain', 'You haggled for ten minutes at the pasar and walked away with a bag of mangoes and a new friend.', { effects: { happiness: 3 }, money: -30_000 }),
  news(YA, 'news-ya-jemuran', 'Rain on the laundry', 'You left the washing on the line and it rained. The kos neighbour rescued yours, and mentioned it only twice.', { effects: { stress: 1, happiness: 1 } }, { when: SOLO }),
  news(YA, 'news-ya-farewell', 'A farewell lunch', 'A colleague is moving on, and the whole floor chipped in for a lunch with too much fried chicken.', { effects: { happiness: 3, reputation: 1 } }, { when: JOB }),
  news(YA, 'news-ya-guitar', 'The kos has a guitarist', 'A new kos-mate plays guitar at night. The playing is not good yet, but the enthusiasm is enormous.', { effects: { happiness: 1, stress: 1 } }, { when: SOLO }),
  news(YA, 'news-ya-ojek', 'A very chatty ojek', 'Your ojek driver told you his whole life story in twelve minutes. You got off a little wiser and slightly late.', { effects: { happiness: 2 }, money: -25_000 }),
  news(YA, 'news-ya-warung', 'A new warung', 'A new warung opened at the end of your lane, with a nasi campur so good you have been three times this week.', { effects: { happiness: 3 }, money: -40_000 }),
  news(YA, 'news-ya-promo', 'A promo you did not need', 'A flash sale lasted exactly one hour. You bought a thing, then wondered what it was for.', { effects: { happiness: 1, stress: 1 }, money: -60_000 }),
]

const adult: EventDef[] = [
  {
    id: 'ad-school-meeting', kind: 'choice', stages: AD, weight: 3, cast: { child: { relation: 'child', minAge: 6, maxAge: 18 } },
    title: 'The wali murid meeting',
    text: 'The school has called a meeting for parents. {child}\'s teacher wants to talk about the term, and the room smells of floor polish and nervous snacks.',
    actions: [
      act('quiet', 'Sit at the back and listen', 80, [
        o('You learned that {child} is a good listener and an even better doodler.', { effects: { happiness: 2 }, closeness: { child: 3 } }),
        o('The talk was long, but you came away with a few useful ideas.', { effects: { stress: 1 }, closeness: { child: 1 } }),
        o('You dozed off during the budget slide. Another parent nudged you.', { effects: { stress: 1, reputation: -1 } }),
      ]),
      act('speak', 'Raise your hand with a suggestion', 60, [
        o('The suggestion was welcomed, and the headmaster said he would "look into it". He did.', { effects: { reputation: 3, happiness: 2 }, closeness: { child: 3 } }),
        o('People nodded politely, and the meeting went on.', { effects: { reputation: 1 } }),
        o('Your suggestion was a bit long. The teacher gave you a very patient smile.', { effects: { reputation: -1, stress: 2 } }),
      ], stat('reputation', 55)),
      act('teacher', 'Wait and talk to the teacher afterwards', 75, [
        o('The teacher told you all about {child}\'s strengths. You walked out standing a little taller.', { effects: { happiness: 3 }, closeness: { child: 4 } }),
        o('You got five minutes with the teacher and a list of homework tips.', { effects: { smarts: 1 }, closeness: { child: 2 } }),
        o('The teacher was swamped, and you left with a handshake and a pamphlet.', { effects: { stress: 1 } }),
      ]),
    ],
  },
  {
    id: 'ad-school-supplies', kind: 'choice', stages: AD, weight: 3, cast: { child: { relation: 'child', minAge: 6, maxAge: 17 } },
    title: 'A new term begins',
    text: 'The new school term starts on Monday, and {child}\'s list of things to buy is longer than your shopping list for the whole month.',
    actions: [
      act('all', 'Buy everything on the list', 80, [
        o('Everything fits in the bag, and {child} is thrilled with the pencil case. You get a very serious hug.', { effects: { happiness: 3 }, money: -400_000, closeness: { child: 5 } }),
        o('You bought most things, and one pencil case turned out to be the wrong colour.', { effects: { stress: 1 }, money: -400_000, closeness: { child: 3 } }),
        o('Prices at the stationery shop had gone up. You paid anyway, through gritted teeth.', { effects: { stress: 3 }, money: -450_000, closeness: { child: 2 } }),
      ], cash(450_000, 'saved')),
      act('used', 'Ask around for used books and uniforms', 75, [
        o('A neighbour had a box of nearly new books. They only had a little pen doodle in the margin.', { effects: { reputation: 2, happiness: 2 }, closeness: { child: 3 } }),
        o('You found most things, and {child} declared them "vintage".', { effects: { happiness: 1 }, closeness: { child: 2 } }),
        o('The neighbour\'s books were out of date, and {child} had to share for a few weeks.', { effects: { stress: 2 } }),
      ]),
      act('plan', 'Spread it over a few weeks', 70, [
        o('You bought the essentials first and the rest as payday allowed. Nobody noticed.', { effects: { smarts: 1, stress: -1 }, closeness: { child: 2 } }),
        o('{child} had to borrow a ruler for two weeks, and survived.', { effects: { stress: 1 }, closeness: { child: 1 } }),
        o('The teacher sent a gentle note about missing items.', { effects: { stress: 2, reputation: -1 } }),
      ], stat('smarts', 50)),
    ],
  },
  {
    id: 'ad-homework-help', kind: 'choice', stages: AD, weight: 4, cast: { child: { relation: 'child', minAge: 7, maxAge: 17 } }, when: [{ kind: 'memory', id: 'copied-pr' }],
    title: 'Can you check my homework?',
    text: '{child} slides a worksheet across the table. "Can I just copy from my friend? Everybody does."',
    recall: { memory: 'copied-pr', text: 'You remember the night you copied a friend\'s PR, and how it felt.' },
    actions: [
      act('story', 'Tell them what happened to you', 70, [
        o('You told the story of the matching mistakes. {child} laughed, then did the worksheet alone.', { effects: { happiness: 3, smarts: 1 }, closeness: { child: 6 } }),
        o('{child} listened, rolled their eyes, then picked up the pencil.', { effects: { happiness: 1 }, closeness: { child: 3 } }),
        o('"That was a long time ago," said {child}. The worksheet stayed blank.', { effects: { stress: 2 }, closeness: { child: 1 } }),
      ], stat('smarts', 50)),
      act('sit', 'Sit with them and work it out together', 80, [
        o('You solved it together, and it took longer than copying. {child} said it felt good.', { effects: { happiness: 3, smarts: 1 }, closeness: { child: 5 } }),
        o('You ended up doing half of it yourself, and the other half was a team effort.', { effects: { stress: 1 }, closeness: { child: 3 } }),
        o('Neither of you remembered how fractions work. You both looked it up.', { effects: { smarts: 1, stress: 2 }, closeness: { child: 2 } }),
      ]),
      act('treat', 'Offer a small treat for finishing alone', 75, [
        o('A bowl of es krim, a finished worksheet and a very smug child.', { effects: { happiness: 2 }, money: -15_000, closeness: { child: 3 } }),
        o('The worksheet got done, and the treat got eaten before the second page.', { effects: { stress: 1 }, money: -15_000, closeness: { child: 1 } }),
        o('You paid up, and the work was suspiciously neat.', { effects: { stress: 1 }, money: -15_000 }),
      ], cash(15_000, 'to spare')),
    ],
  },
  {
    id: 'ad-mother-stairs', kind: 'choice', stages: AD, weight: 3, cast: { mother: 'mother' },
    title: '{mother} on the phone',
    text: '{mother} calls and says she is "perfectly fine", in the tone people use when they are not. The stairs at home are steeper than they used to be.',
    actions: [
      act('visit', 'Go home for the weekend', 70, [
        o('You fixed the stairs rail, cooked together and listened to every story twice. She cried when you left.', { effects: { happiness: 4 }, money: -150_000, closeness: { mother: 8 } }),
        o('The weekend was short, but the hugs were long.', { effects: { happiness: 2, stress: 1 }, money: -150_000, closeness: { mother: 5 } }),
        o('The bus was delayed, and you had only a few hours. She said it was enough.', { effects: { stress: 3 }, money: -150_000, closeness: { mother: 3 } }),
      ], cash(150_000, 'for the trip')),
      act('call', 'Call every evening for a week', 85, [
        o('The calls became a little ritual, with the TV in the background and tea in hand.', { effects: { happiness: 3 }, closeness: { mother: 5 } }),
        o('She told you the same story three evenings in a row. You loved it all the same.', { effects: { stress: 1 }, closeness: { mother: 3 } }),
        o('She did not pick up twice, and you spent the evening worrying.', { effects: { stress: 3 }, closeness: { mother: 1 } }),
      ]),
      act('help', 'Pay for a helper to come in weekly', 75, [
        o('The helper is kind, tidy and chatty. {mother} complains about her, then gives her half the food.', { effects: { stress: -2, happiness: 2 }, money: -500_000, closeness: { mother: 4 } }),
        o('The helper helps, and {mother} says she could do it herself. She could not.', { effects: { stress: -1 }, money: -500_000, closeness: { mother: 2 } }),
        o('{mother} sent the helper home after a week. "I can do my own laundry."', { effects: { stress: 2 }, money: -500_000, closeness: { mother: -1 } }),
      ], cash(500_000, 'saved')),
    ],
  },
  {
    id: 'ad-father-roof', kind: 'choice', stages: AD, weight: 3, cast: { father: { relation: 'father', minAge: 0, maxAge: 80 } },
    title: '{father} and the ladder',
    text: '{father} is on the roof again, fixing a loose tile himself. He has been told not to. He is not listening.',
    actions: [
      act('ladder', 'Hold the ladder and chat', 75, [
        o('You held the ladder, passed up the tools and learned how to fix a tile. He was very proud.', { effects: { happiness: 3, smarts: 1 }, closeness: { father: 6 } }),
        o('You held it, and he talked about his old bicycle the whole time.', { effects: { happiness: 2 }, closeness: { father: 4 } }),
        o('You held the ladder, and the tile fell on your foot. Nothing hurt but your pride.', { effects: { stress: 2 }, closeness: { father: 3 } }),
      ]),
      act('hire', 'Hire a handyman for the weekend', 80, [
        o('The handyman did in an hour what {father} would have taken a day to do. He approved, mostly.', { effects: { stress: -2 }, money: -200_000, closeness: { father: 2 } }),
        o('The work was fine, and {father} supervised from a chair, giving advice nobody asked for.', { effects: { happiness: 1 }, money: -200_000, closeness: { father: 1 } }),
        o('{father} went up anyway, just to check. You did not breathe until he came down.', { effects: { stress: 4 }, money: -200_000 }),
      ], cash(200_000, 'saved')),
      act('tea', 'Ask him to come down for tea', 65, [
        o('He came down, grumbling, and stayed to tell you it was "his roof, after all".', { effects: { happiness: 2, stress: -1 }, closeness: { father: 5 } }),
        o('He promised to be careful and went right back up.', { effects: { stress: 2 }, closeness: { father: 1 } }),
        o('He did not hear you. The ladder wobbled, and your heart wobbled too.', { effects: { stress: 4 }, closeness: { father: 1 } }),
      ], stat('reputation', 45)),
    ],
  },
  {
    id: 'ad-ronda', kind: 'choice', stages: AD, weight: 3,
    title: 'Your turn for ronda',
    text: 'Pak RT\'s list is on the wall at the pos kamling. This week, your name is next to a night shift, and the thermos is already waiting.',
    actions: [
      act('go', 'Take the shift', 75, [
        o('You walked the lane at midnight, drank sweet tea and heard the neighbourhood\'s best stories from the older men.', { effects: { reputation: 3, happiness: 2 } }),
        o('A quiet night with a little chat and a lot of yawning.', { effects: { reputation: 2, stress: 1 } }),
        o('A cat knocked over a bucket and you almost shouted. The old men laughed for ten minutes.', { effects: { reputation: 1, stress: 2 } }),
      ], stat('health', 50)),
      act('pay', 'Pay a neighbour to cover for you', 80, [
        o('Pak Dani took the shift happily. Everyone was happy.', { effects: { stress: -1 }, money: -100_000 }),
        o('He took the shift, but the neighbours noticed. A few eyebrows rose.', { effects: { reputation: -1 }, money: -100_000 }),
        o('Pak Dani had already agreed to another shift, and you had to go after all.', { effects: { stress: 3 }, money: -100_000 }),
      ], cash(100_000, 'to spare')),
      act('swap', 'Ask to swap to a weekend', 65, [
        o('The list was rearranged without any fuss.', { effects: { stress: -1 } }),
        o('Pak RT sighed, then wrote a new name beside yours.', { effects: { stress: 1 } }),
        o('Nobody wanted the weekend, and you were back on the same night.', { effects: { stress: 2 } }),
      ]),
    ],
  },
  {
    id: 'ad-kerja-bakti', kind: 'choice', stages: AD, weight: 3,
    title: 'Kerja bakti',
    text: 'It is Sunday morning, and the gutter along your lane is blocked with leaves and plastic. Pak RT beats the kentongan and everyone is expected to come.',
    actions: [
      act('dig', 'Pick up a shovel', 70, [
        o('You cleared the worst part. Bu RT handed out sweet tea, and you were the neighbourhood hero for a day.', { effects: { reputation: 4, health: 0 } }),
        o('You shovelled for an hour and now your back is making a speech.', { effects: { reputation: 2, health: -1 } }),
        o('You slipped in the mud in front of the whole street. Someone filmed it.', { effects: { reputation: 1, stress: 2 } }),
      ], stat('health', 55)),
      act('snacks', 'Bring snacks and tea for the crew', 80, [
        o('The fried bananas vanished in minutes, and you were the neighbourhood hero for a different reason.', { effects: { reputation: 3, happiness: 2 }, money: -50_000 }),
        o('The snacks went down well. People sat on the kerb eating and watching the others work.', { effects: { reputation: 2 }, money: -50_000 }),
        o('There were more people than snacks. You kept a very straight face.', { effects: { stress: 2 }, money: -50_000 }),
      ], cash(50_000, 'to spare')),
      act('hide', 'Say you have a deadline', 55, [
        o('Nobody said anything. The gutter, you note, is spotless.', { effects: { stress: -1 } }),
        o('Pak RT remembered, quietly.', { effects: { reputation: -1 } }),
        o('A neighbour waved at you from the lane, and you were not working.', { effects: { reputation: -3, stress: 2 } }),
      ]),
    ],
  },
  {
    id: 'ad-arisan-host', kind: 'choice', stages: AD, weight: 3, when: [{ kind: 'memory', id: 'joined-arisan' }],
    title: 'Your turn to host',
    text: 'The neighbourhood arisan meets at your house this month. Twenty guests, one living room and a fridge that is not ready for any of this.',
    actions: [
      act('feast', 'Cook a proper spread', 70, [
        o('The rice, rendang and kerupuk got a standing ovation. You are the host people will quote for years.', { effects: { reputation: 4, happiness: 3 }, money: -300_000 }),
        o('The food was good, and someone took the leftovers home in a plastic bag.', { effects: { reputation: 2, happiness: 2 }, money: -300_000 }),
        o('The rice ran out, and you sent for martabak. Nobody minded.', { effects: { reputation: 1, stress: 3 }, money: -350_000 }),
      ], cash(350_000, 'saved')),
      act('simple', 'Serve tea and simple snacks', 85, [
        o('Tea and kue are easy, and nobody expected more. A cosy evening.', { effects: { happiness: 2, reputation: 1 }, money: -80_000 }),
        o('A calm, quiet meeting. Everyone went home early.', { effects: { stress: -1 }, money: -80_000 }),
        o('The tea ran out before the gossip did.', { effects: { stress: 2 }, money: -80_000 }),
      ], cash(80_000, 'to spare')),
      act('swap', 'Ask to swap hosts with someone', 60, [
        o('Bu Lastri from next door said she would be happy to host. The living room was spared.', { effects: { stress: -2 } }),
        o('A swap was found, though the group chat had a lot to say.', { effects: { stress: 1 } }),
        o('Everyone had already planned their month. You hosted with a tray of plain biscuits.', { effects: { stress: 3 } }),
      ]),
    ],
  },
  {
    id: 'ad-team-lead', kind: 'choice', stages: AD, weight: 3, when: JOB,
    title: 'The new recruit',
    text: 'Your boss introduces a nervous young recruit. "Could you show them the ropes?" They are keen, a little lost and holding three folders upside down.',
    actions: [
      act('teach', 'Take them under your wing', 75, [
        o('In a month they could do half your job. Your boss noticed who taught them.', { effects: { reputation: 4, happiness: 3 } }),
        o('You taught them most things, and they taught you a new app.', { effects: { reputation: 2, smarts: 1 } }),
        o('It took more time than expected, and your own work slipped.', { effects: { stress: 4 } }),
      ], stat('smarts', 55)),
      act('buddy', 'Pair them with someone friendly', 80, [
        o('They settled in fast. You got a thank-you card with a drawing of a cat.', { effects: { reputation: 1, happiness: 1 } }),
        o('A good match. You kept an eye from a distance.', { effects: { stress: -1 } }),
        o('The buddy was on leave. The recruit sat alone with the folders.', { effects: { stress: 2 } }),
      ]),
      act('busy', 'Say you are too busy right now', 65, [
        o('Your boss understood and asked someone else.', { effects: { stress: -1 } }),
        o('Your boss nodded slowly. "Of course."', { effects: { reputation: -1 } }),
        o('Your boss remembered it at the next review.', { effects: { reputation: -3, stress: 2 } }),
      ]),
    ],
  },
  {
    id: 'ad-office-gossip', kind: 'choice', stages: AD, weight: 3, when: JOB,
    title: 'Did you hear?',
    text: 'At the pantry, a colleague leans close. "Did you hear who is getting the promotion?" Three more heads turn toward you, hopeful.',
    actions: [
      act('listen', 'Listen and say nothing', 75, [
        o('You nodded, sipped your coffee and left. By the afternoon, the rumour had changed three times.', { effects: { stress: -1, reputation: 1 } }),
        o('You heard it all, and spent the afternoon trying to forget.', { effects: { stress: 2 } }),
        o('Somebody told your boss "you were listening". You were.', { effects: { reputation: -2, stress: 2 } }),
      ]),
      act('change', 'Change the subject to lunch', 80, [
        o('Within a minute, everyone was arguing about soto versus bakso. Peace restored.', { effects: { happiness: 3, reputation: 1 } }),
        o('They took the hint, mostly.', { effects: { stress: -1 } }),
        o('Nobody took the hint. Lunch became a three-hour discussion.', { effects: { stress: 2 } }),
      ]),
      act('ask', 'Ask your boss directly instead', 55, [
        o('Your boss was impressed by the honesty, and the answer was reassuring.', { effects: { reputation: 3, stress: -2 } }),
        o('Your boss was vague, but at least you asked.', { effects: { stress: 1 } }),
        o('Your boss was not pleased to be asked about it in the corridor.', { effects: { reputation: -2, stress: 3 } }),
      ], stat('reputation', 60)),
    ],
  },
  {
    id: 'ad-flood-house', kind: 'choice', stages: AD, weight: 3,
    title: 'The water is coming',
    text: 'It rained all night, and the canal behind your street is almost over the edge. The neighbours are already stacking sandbags by their doors.',
    actions: [
      act('bags', 'Join the sandbag line', 70, [
        o('You passed bags down the line until dawn. The water stopped at your doorstep, and breakfast was a shared pot of bubur.', { effects: { reputation: 4, happiness: 2, health: -1 } }),
        o('You helped for an hour. The water got into one corner, but the rest stayed dry.', { effects: { reputation: 2, stress: 3 } }),
        o('The bags broke at the corner, and everyone got wet.', { effects: { stress: 4, health: -1 } }),
      ], stat('health', 55)),
      act('lift', 'Raise your things on bricks and mop up', 80, [
        o('You moved furniture on to bricks and had everything dry within the hour.', { effects: { stress: -1, smarts: 1 }, money: -100_000 }),
        o('Most things were saved, and the carpet became a lesson.', { effects: { stress: 2 }, money: -100_000 }),
        o('You were halfway through when the water arrived. A few things floated away.', { effects: { stress: 4 }, money: -100_000 }),
      ], cash(100_000, 'to spare')),
      act('check', 'Check on elderly neighbours first', 75, [
        o('You helped Nenek next door carry her things upstairs. She sent her granddaughter over with a tin of kue.', { effects: { reputation: 4, happiness: 3 } }),
        o('You helped one neighbour and then ran to your own house.', { effects: { reputation: 2, stress: 2 } }),
        o('Nobody needed help. You stood in the rain, feeling a little silly.', { effects: { stress: 1 } }),
      ]),
    ],
  },
  {
    id: 'ad-motorbike-bengkel', kind: 'choice', stages: AD, weight: 3,
    title: 'The bengkel',
    text: 'The motorbike your family shares makes a noise like a very small, very angry goat. Everybody has been ignoring it for weeks, and today it is your turn to ride it.',
    actions: [
      act('service', 'Take it in for a full service', 75, [
        o('The mechanic found a loose part and a lot of dust. It purrs now, and the morning ride is a pleasure.', { effects: { stress: -2, happiness: 2 }, money: -200_000 }),
        o('The bill was higher than expected, but the goat is gone.', { effects: { stress: 1 }, money: -250_000 }),
        o('The noise was still there, and the mechanic said, "Come back next week."', { effects: { stress: 3 }, money: -250_000 }),
      ], cash(250_000, 'saved')),
      act('cheap', 'Try the cheaper bengkel down the road', 60, [
        o('Pak Rudi fixed it in half an hour with a wrench, a grin and a story about his cousin. It cost almost nothing.', { effects: { happiness: 2 }, money: -50_000 }),
        o('The fix worked, though the goat sound came back a month later.', { effects: { stress: 1 }, money: -50_000 }),
        o('They fixed the wrong thing. You were back the next day.', { effects: { stress: 3 }, money: -80_000 }),
      ], cash(80_000, 'to spare')),
      act('ignore', 'Keep riding and hope', 50, [
        o('The goat went quiet. You have no idea why, and you are not asking.', { effects: { stress: -1 } }),
        o('You rode a little more slowly, and nothing fell off.', { effects: { stress: 1 } }),
        o('The goat finally won. The bike stopped at the traffic light, and a long line of horns joined in.', { effects: { stress: 4, reputation: -1 } }),
      ]),
    ],
  },
  {
    id: 'ad-lomba', kind: 'choice', stages: AD, weight: 4, when: [{ kind: 'memory', id: 'lomba-prize' }],
    title: 'Run the lomba',
    text: 'The 17 Agustus committee is short of people. Somebody says, "Don\'t you remember winning at the lomba as a kid? You should organise this year."',
    recall: { memory: 'lomba-prize', text: 'You remember the day you won at the lomba.' },
    actions: [
      act('run', 'Take charge of the games', 70, [
        o('You ran the whole afternoon: sack race, krupuk eating, panjat pinang. The kids will talk about it for years.', { effects: { reputation: 5, happiness: 4 } }),
        o('The games went well, though the prizes were mixed up between the age groups.', { effects: { reputation: 3, stress: 2 } }),
        o('It rained, and the whole thing moved under the awning. It was still a hit.', { effects: { reputation: 2, stress: 3 } }),
      ], stat('reputation', 50)),
      act('prizes', 'Chip in for the prizes', 85, [
        o('A box of small prizes made the children happy and the parents grateful.', { effects: { reputation: 3, happiness: 2 }, money: -150_000 }),
        o('The prizes arrived in time, with only a few tears about who got which one.', { effects: { reputation: 2 }, money: -150_000 }),
        o('The prizes were all the same, and the children traded them all afternoon.', { effects: { stress: 1 }, money: -150_000 }),
      ], cash(150_000, 'to spare')),
      act('cheer', 'Cheer from the side', 80, [
        o('You shouted so loud that your voice has not recovered. The team won.', { effects: { happiness: 3 } }),
        o('You clapped for every team, equally, and everyone loved you.', { effects: { happiness: 2, reputation: 1 } }),
        o('You were too busy cheering to notice your own shoes in the mud.', { effects: { stress: 1 } }),
      ]),
    ],
  },
  {
    id: 'ad-wedding-neighbour', kind: 'choice', stages: AD, weight: 3,
    title: 'The invitation on the gate',
    text: 'A card is tied to your gate. The family down the lane is marrying off their eldest, and the whole neighbourhood is invited.',
    actions: [
      act('go', 'Go, with an envelope', 80, [
        o('You joined the queue for the buffet and ended up chatting with every aunty in the area. You went home with a box of kue.', { effects: { happiness: 3, reputation: 3 }, money: -150_000 }),
        o('A long evening, an enormous queue and a very loud MC.', { effects: { happiness: 1, reputation: 2 }, money: -150_000 }),
        o('The seat you found had a very good view of the speaker. You could not hear a word, but you clapped.', { effects: { stress: 1, reputation: 1 }, money: -150_000 }),
      ], cash(150_000, 'for the envelope')),
      act('help', 'Offer a hand in the kitchen', 70, [
        o('You peeled onions for two hours and went home with a full stomach and a new friend.', { effects: { reputation: 4, happiness: 3 } }),
        o('You helped for a little while, then got put on parking duty.', { effects: { reputation: 2, stress: 1 } }),
        o('You got in the way of the real cooks. They smiled, kindly, and handed you a drink.', { effects: { reputation: 1 } }),
      ], stat('reputation', 50)),
      act('wish', 'Send your good wishes with a neighbour', 80, [
        o('The family appreciated your thoughtfulness and sent back a plate of rice.', { effects: { reputation: 1 } }),
        o('The message got there, and no one seemed to mind.', {}),
        o('The neighbour forgot to pass it on. You felt guilty for a week.', { effects: { reputation: -1, stress: 1 } }),
      ]),
    ],
  },
  {
    id: 'ad-mudik', kind: 'choice', stages: AD, weight: 4,
    title: 'Going home for the holiday',
    text: 'The holiday is near, and the roads are filling up with cars, motorbikes and mattresses tied to roofs. Your family back home is expecting you.',
    actions: [
      act('early', 'Set out early before the traffic', 70, [
        o('You left at 3 a.m. and sailed past the long queues. A big breakfast was waiting when you arrived.', { effects: { happiness: 5, stress: -1 }, money: -400_000, memory: HOME }),
        o('The road was packed, but the rest stops were festive, and the sambal at the warung was worth it.', { effects: { happiness: 3, stress: 2 }, money: -400_000, memory: HOME }),
        o('Twelve hours in traffic. You played every song you know and arrived just in time to eat the last plate.', { effects: { happiness: 2, stress: 5 }, money: -400_000, memory: HOME }),
      ], cash(400_000, 'for the trip')),
      act('call', 'Video-call from home this year', 85, [
        o('Everyone squeezed on to the screen and waved. You had a quiet, cosy holiday.', { effects: { happiness: 2, stress: -2 } }),
        o('The signal kept breaking, and you spent half the call saying "Hello?"', { effects: { stress: 1 } }),
        o('Your family said they understood, but the relatives asked you again, twice.', { effects: { happiness: -2 } }),
      ]),
      act('after', 'Go home after the rush', 75, [
        o('The roads were calm, the house was quiet and your family had all the time in the world for you.', { effects: { happiness: 4, stress: -2 }, money: -250_000, memory: HOME }),
        o('You missed the big gathering but got a private feast.', { effects: { happiness: 3 }, money: -250_000, memory: HOME }),
        o('You arrived after the relatives had left. The house felt a little empty.', { effects: { happiness: 1 }, money: -250_000, memory: HOME }),
      ], cash(250_000, 'for the trip')),
    ],
  },
]

const adultNews: EventDef[] = [
  news(AD, 'news-ad-report-card', 'Report card day', '{child} came home with a report card folded into a very small square. It turned out to be quite good.', { effects: { happiness: 3 }, closeness: { child: 3 } }, { cast: { child: { relation: 'child', minAge: 6, maxAge: 17 } } }),
  news(AD, 'news-ad-arisan-win', 'Your name is drawn', 'At the arisan, your name was the one read out. You went home with a pot of money and a promise to be sensible.', { effects: { happiness: 4 }, money: 500_000 }, { when: [{ kind: 'memory', id: 'joined-arisan' }] }),
  news(AD, 'news-ad-ronda-coffee', 'Coffee at the pos kamling', 'On your ronda night, somebody brought a flask of coffee and a bag of fried cassava. It was the nicest shift in months.', { effects: { happiness: 2, reputation: 1 } }),
  news(AD, 'news-ad-flood-over', 'The water goes down', 'The canal fell back to its usual brown trickle. The lane smells of mud, but everyone is out sweeping and chatting.', { effects: { stress: -2, reputation: 1 } }),
  news(AD, 'news-ad-mother-call', '{mother} sends a message', '{mother} sent a photo of her new plants with the caption "Look how big!" You looked at it five times.', { effects: { happiness: 2 }, closeness: { mother: 3 } }, { cast: { mother: 'mother' } }),
  news(AD, 'news-ad-father-call', '{father} sends a recipe', '{father} sent you a long voice note explaining his sambal secret. It ran for four minutes and ended with, "Do not tell the neighbours."', { effects: { happiness: 2 }, closeness: { father: 3 } }, { cast: { father: 'father' } }),
  news(AD, 'news-ad-agustus', 'Flags on every gate', 'August arrived, and the lane is hung with red and white flags and paper garlands. The children have been practising for the lomba.', { effects: { happiness: 3 } }),
  news(AD, 'news-ad-neighbour-food', 'A bowl at the gate', 'Someone left a covered bowl of opor at your gate with no note. You ate it standing in the doorway.', { effects: { happiness: 3 } }),
  news(AD, 'news-ad-colleague-up', 'A colleague is promoted', 'A friend at work got the step up you also wanted. You clapped, congratulated them, and then ate a whole packet of biscuits alone.', { effects: { happiness: -1, stress: 2 } }, { when: JOB }),
  news(AD, 'news-ad-gutter', 'The gutter holds', 'You finally fixed the leaking gutter, and the next rainstorm passed without a drip. You stood in the doorway enjoying the sound.', { effects: { stress: -2, happiness: 2 }, money: -50_000 }),
]

// Deep debt (more than a year of normal living costs, DEEP_DEBT in life/money.ts) brings a collector to the door once a life.
// Its money is sized against that debt, so content.test.ts exempts it from the modest-money rule.
const collector: EventDef = {
  id: 'debt-collector', kind: 'choice', stages: ['young-adult', 'adult', 'senior'], weight: 8, when: [{ kind: 'money', max: -42_000_001 }], // past DEEP_DEBT, as in money.ts
  title: 'A knock about the debt',
  text: 'A man in a leather jacket is at the gate with a clipboard and your name on it. He says he will wait, and he looks like he means it.',
  actions: [
    act('pawn', 'Pawn your phone and watch at Pegadaian', 80, [
      o('The pawnshop gave a fair price for both. The man ticked a box, nodded once and left.', { effects: { stress: -3, happiness: -2 }, money: 2_000_000 }),
      o('The pawnshop offered less than you hoped. It covered part of it, and he said he would be back.', { effects: { stress: -1, happiness: -2 }, money: 1_000_000 }),
      o('They only took the watch. He looked at the amount, then at you, and wrote something down.', { effects: { stress: 2, happiness: -2 }, money: 400_000 }),
    ]),
    act('pinjol', 'Borrow from a loan app to pay him', 60, [
      o('The loan app paid him in minutes and the man left happy. You owe the app instead, and it sends a reminder every morning.', { effects: { stress: -2 } }),
      o('The app paid him, then added a "service fee" you do not remember agreeing to.', { effects: { stress: 1 }, money: -1_000_000 }),
      o('The app turned you down, then texted everyone in your contacts. Even your old teacher.', { effects: { stress: 5, reputation: -4 } }),
    ]),
    act('plan', 'Talk him into a payment plan', 55, [
      o('He agreed to a monthly plan. You shook hands, and the clipboard went away for now.', { effects: { stress: -4 } }),
      o('He agreed to a plan with interest that made your eyes water.', { effects: { stress: 1 }, money: -1_000_000 }),
      o('He did not want a plan. He wanted the money, and he said so loudly enough for the neighbours.', { effects: { stress: 4, reputation: -3 } }),
    ], job),
    act('hide', 'Hide and pretend nobody is home', 45, [
      o('You held your breath behind the curtain. After an hour he left. He will be back, but not today.', { effects: { stress: 2 } }),
      o('He left, but not before telling the neighbour why he came.', { effects: { stress: 3, reputation: -3 } }),
      o('He waited until you had to come out for lunch. The whole street watched.', { effects: { stress: 6, reputation: -5, happiness: -3 } }),
    ]),
  ],
}

export const adulthood: EventDef[] = [...young, ...youngNews, ...adult, ...adultNews, collector]
