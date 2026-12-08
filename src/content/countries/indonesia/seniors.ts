import type { EventAction, EventDef, Outcome } from '../../types'

// senior events (60+); same shapes and tone as adulthood.ts. Retirement is optional, so nothing says "since you retired".
type Tiers = [Outcome, Outcome, Outcome]
const o = (text: string, more: Partial<Outcome> = {}): Outcome => ({ text, ...more })
const act = (id: string, label: string, chance: number, [success, mixed, fail]: Tiers, more: Partial<EventAction> = {}): EventAction =>
  ({ id, label, chance, outcomes: { success, mixed, fail }, ...more })
const stat = (key: 'smarts' | 'health' | 'reputation', min: number) =>
  ({ open: { condition: { kind: 'stat' as const, key, min }, note: `Open to you: ${key[0]!.toUpperCase()}${key.slice(1)} ${min}+` } })
const rp = (n: number) => n.toLocaleString('de-DE')
const cash = (min: number, why = 'saved') => ({ open: { condition: { kind: 'money' as const, min }, note: `Open to you: Rp ${rp(min)} ${why}` } })
const mem = (id: string, note: string) => ({ open: { condition: { kind: 'memory' as const, id }, note: `Open to you: ${note}` } })
const SE: EventDef['stages'] = ['senior']
const KID = { child: { relation: 'child' as const, minAge: 20 } }
const news = (id: string, title: string, text: string, n: Partial<Outcome> = {}, more: Partial<EventDef> = {}): EventDef =>
  ({ id, kind: 'news', stages: SE, weight: 2, title, text, news: { text, ...n }, ...more })

const choices: EventDef[] = [
  {
    id: 'se-last-day', kind: 'choice', stages: SE, weight: 4, when: [{ kind: 'job' }],
    recall: { memory: 'first-salary', text: 'You remember your first salary, and how big the number looked.' },
    title: 'The last stretch at work',
    text: 'The new people at work call you "Pak" or "Bu" with great care, as if you might break. A younger colleague asks, kindly, what you plan to do next.',
    actions: [
      act('talk', 'Give a short talk at the office', 65, [
        o('You told the story of the first desk and the broken fan. The room laughed in all the right places and a cake appeared.', { effects: { happiness: 4, reputation: 3 } }),
        o('You lost your place twice, but everyone clapped at the end.', { effects: { happiness: 2, reputation: 1 } }),
        o('The microphone gave out halfway. You finished by shouting, which also worked.', { effects: { happiness: 1, stress: 1 } }),
      ], stat('reputation', 60)),
      act('lunch', 'Treat the team to lunch', 80, [
        o('Nasi padang for twelve. Somebody told a story about you that you do not remember, and you let it stand.', { effects: { happiness: 4, reputation: 2 }, money: -150_000 }),
        o('The lunch was lovely, though the bill made you blink.', { effects: { happiness: 3 }, money: -150_000 }),
        o('Three people forgot to come, so you took home a lot of leftovers.', { effects: { happiness: 1 }, money: -150_000 }),
      ], cash(150_000, 'to spare')),
      act('hand', 'Write a handover note for whoever follows you', 75, [
        o('Four neat pages with the little tricks nobody writes down. Your successor said they will frame it.', { effects: { smarts: 1, reputation: 2, stress: -2 } }),
        o('You wrote it, and added a page about the good coffee shop.', { effects: { reputation: 1 } }),
        o('The note was longer than the manual. Nobody read past page three.', { effects: { stress: 1 } }),
      ]),
      act('quiet', 'Carry on, quietly', 85, [
        o('One more normal day at work, and it felt oddly good.', { effects: { stress: -1 } }),
        o('You worked as usual. Nobody mentioned anything and you did not either.', {}),
        o('Somebody asked again about your plans, and you changed the subject to the weather.', { effects: { stress: 1 } }),
      ]),
    ],
  },
  {
    id: 'se-budget', kind: 'choice', stages: SE, weight: 4,
    recall: { memory: 'first-salary', text: 'You remember how the first salary felt, and how fast it went.' },
    title: 'No pension, no panic',
    text: 'Nobody sends you a pension on the first of the month. The rice, the electricity and the neighbours\' envelopes all keep coming, so you sit with a pencil and a notebook.',
    actions: [
      act('jars', 'Sort the money into jars', 70, [
        o('Food, bills, envelopes, and one jar marked "just in case". The notebook says you will be fine, for now.', { effects: { smarts: 1, stress: -3 } }),
        o('You sorted it and found one jar already empty. You moved some money around.', { effects: { stress: -1 } }),
        o('You added the figures three times and got three answers. You made tea.', { effects: { stress: 2 } }),
      ], stat('smarts', 55)),
      act('bulk', 'Buy rice and oil in bulk', 75, [
        o('The price per kilo is lower, and the shelf looks reassuring.', { effects: { stress: -2 }, money: -300_000 }),
        o('You bought it. The rats bought some too.', { effects: { stress: 1 }, money: -300_000 }),
        o('The sack split on the way home, and the street sparrows had a feast.', { effects: { stress: 2, happiness: -1 }, money: -300_000 }),
      ], cash(300_000, 'saved')),
      act('garden', 'Plant more vegetables in the yard', 75, [
        o('Spinach, chillies and long beans. The market sees you every other morning with a basket.', { effects: { health: 0, stress: -2 }, money: 40_000 }),
        o('The beans did well and the chillies did not.', { effects: { happiness: 1 } }),
        o('A goat from next door ate everything. You and the neighbour had a long talk.', { effects: { stress: 2 } }),
      ]),
      act('tighten', 'Cut a few things you do not need', 85, [
        o('The streaming plan went, then the extra phone credit. You never missed either.', { effects: { stress: -2 } }),
        o('It helped a little, and you missed the biscuits.', { effects: { stress: -1, happiness: -1 } }),
        o('You cut the wrong thing and spent a week arguing with the phone company to turn it back on.', { effects: { stress: 2 } }),
      ]),
    ],
  },
  {
    id: 'se-kids-weekend', kind: 'choice', stages: SE, weight: 4, cast: KID,
    recall: { memory: 'taught-gasing', text: 'You remember teaching the neighbour\'s grandson to spin a gasing.' },
    title: 'The little ones come to stay',
    text: '{child} visits with the family for the weekend. The house will be loud, and you are not sure whether you are more worried or more happy.',
    actions: [
      act('gasing', 'Show them how to spin a gasing', 65, [
        o('Three spinning tops, six hands, and a lot of shouting. You were declared the best at it by a very small judge.', { effects: { happiness: 5, stress: -2 }, closeness: { child: 3 } }),
        o('They got the hang of it on Sunday. On Saturday the cat suffered.', { effects: { happiness: 3 }, closeness: { child: 2 } }),
        o('You threw the string wrong and it flew into the neighbour\'s yard. The children called it an adventure.', { effects: { happiness: 2, stress: 1 }, closeness: { child: 1 } }),
      ], mem('taught-gasing', 'you taught the neighbour\'s grandson a gasing')),
      act('cook', 'Cook their favourite dish together', 80, [
        o('Little hands rolled the dough, large hands fried it, and the kitchen smelled of home. {child} took a photo of the mess.', { effects: { happiness: 5 }, closeness: { child: 4 } }),
        o('You burned the first batch. The second was perfect and gone in a minute.', { effects: { happiness: 3 }, closeness: { child: 2 } }),
        o('The oil spat and a small person cried. A cold drink repaired everything.', { effects: { happiness: 1, stress: 2 }, closeness: { child: 1 } }),
      ]),
      act('market', 'Take them to the pasar', 70, [
        o('You held two small hands through the crowd and bought a bag of cassava crackers for the way home. They want to go again.', { effects: { happiness: 4, health: 0 }, money: -50_000, closeness: { child: 3 } }),
        o('One child lost a sandal, one found a toy. It was a draw.', { effects: { happiness: 2 }, money: -50_000, closeness: { child: 1 } }),
        o('The crowd was loud and the heat was heavy. You came home exhausted.', { effects: { stress: 3, happiness: 1 }, money: -50_000 }),
      ], cash(50_000, 'to spare')),
      act('story', 'Tell them the old stories', 80, [
        o('They sat in a row on the mat and asked "and then?" until bedtime. The tale of the flooded river got better each time.', { effects: { happiness: 4, stress: -2 }, closeness: { child: 3 } }),
        o('Two of them fell asleep halfway, which was the idea.', { effects: { happiness: 2 }, closeness: { child: 1 } }),
        o('You forgot the ending. The youngest invented a better one.', { effects: { happiness: 2, stress: 1 } }),
      ]),
    ],
  },
  {
    id: 'se-recipe', kind: 'choice', stages: SE, weight: 4,
    recall: { memory: 'hosted-arisan', text: 'You remember cooking for the whole street at the arisan.' },
    title: 'The recipe nobody wrote down',
    text: 'A young neighbour, Mbak Dini, tastes your sambal and asks how you make it. You realise the recipe has always lived in your hands and nowhere else.',
    actions: [
      act('cook', 'Cook it together, step by step', 60, [
        o('You said "a handful" and "until it looks right" and Mbak Dini wrote down every word. The sambal came out just like yours.', { effects: { happiness: 4, reputation: 2 } }),
        o('It was close. She said it needs a little more shrimp paste, and she may be right.', { effects: { happiness: 2, reputation: 1 } }),
        o('Too much chilli. Both of you cried and laughed in the kitchen.', { effects: { happiness: 2, stress: 1 } }),
      ], stat('reputation', 55)),
      act('notebook', 'Write the recipe down properly', 75, [
        o('One page, in your own handwriting, with a note about the secret. She said she will keep it with her best bowl.', { effects: { smarts: 1, happiness: 3, reputation: 1 } }),
        o('You wrote it down and realised the measurements are mostly guesses.', { effects: { happiness: 1 } }),
        o('You could not find your glasses, and the page came out slanted.', { effects: { stress: 1 } }),
      ]),
      act('taste', 'Let her taste and guess', 80, [
        o('She got three of the five ingredients. You did not tell her about the other two.', { effects: { happiness: 3, reputation: 1 } }),
        o('She guessed wrong, and you let her.', { effects: { happiness: 2 } }),
        o('She guessed right, in one try. You were a little offended.', { effects: { happiness: 1 } }),
      ]),
      act('secret', 'Keep it a secret', 85, [
        o('Some things are better kept. She laughed and left with a small jar.', { effects: { stress: -1 } }),
        o('She seemed disappointed, but sent a fruit basket anyway.', { effects: { reputation: -1 } }),
        o('You said no. Later, you regretted it.', { effects: { happiness: -2 } }),
      ]),
    ],
  },
  {
    id: 'se-reunion', kind: 'choice', stages: SE, weight: 3, cast: { friend: 'friend' },
    recall: { memory: 'helped-rafi', text: 'You remember Rafi, and the half bekal he gave you.' },
    title: 'The old class gets together',
    text: 'A message lands in the school-class group chat. It is a real reunion this time, with a date. {friend} writes, "You are coming, right? We are all old and slow, so nobody will mind."',
    actions: [
      act('go', 'Take the long trip and go', 70, [
        o('Forty years fell away at the door. Somebody still had your old nickname, and used it loudly. You went home with a full heart and a bag of snacks.', { effects: { happiness: 6, stress: -3 }, money: -300_000, closeness: { friend: 5 } }),
        o('The room smelled of old perfume and fried tofu. You laughed for hours, then slept for twelve.', { effects: { happiness: 4, health: -1 }, money: -300_000, closeness: { friend: 3 } }),
        o('You arrived late and half the class had left. {friend} stayed, and the two of you made your own reunion.', { effects: { happiness: 3 }, money: -300_000, closeness: { friend: 4 } }),
      ], cash(300_000, 'for the trip')),
      act('host', 'Host it at your house', 65, [
        o('Twenty guests, one mat, and a pot of soup that went round three times. The yard was full of laughter until dark.', { effects: { happiness: 6, reputation: 3 }, money: -250_000, closeness: { friend: 5 } }),
        o('The house was crowded and loud. Somebody cleaned the kitchen afterwards without being asked.', { effects: { happiness: 3, stress: 2 }, money: -250_000, closeness: { friend: 3 } }),
        o('Only six turned up, so you ate leftovers for a week. The six were a good six.', { effects: { happiness: 2 }, money: -250_000, closeness: { friend: 3 } }),
      ], cash(250_000, 'saved')),
      act('call', 'Join by video call', 85, [
        o('A grid of old faces, each one grinning and holding a cup of tea. You promised, twice, to come in person next time.', { effects: { happiness: 3 }, closeness: { friend: 3 } }),
        o('The picture froze on your face for a whole minute. Everybody agreed it was a good photo.', { effects: { happiness: 2 }, closeness: { friend: 1 } }),
        o('Somebody forgot to mute, and the call mostly consisted of a rice cooker.', { effects: { stress: 1 } }),
      ]),
      act('write', 'Send a long message and a photo', 85, [
        o('Your note was read aloud at the party, and everybody cheered. {friend} sent a photo of the whole group with your name held up.', { effects: { happiness: 3 }, closeness: { friend: 4 } }),
        o('Your message got a few thumbs-up. It was nice to be remembered.', { effects: { happiness: 1 }, closeness: { friend: 1 } }),
        o('You sent it to the wrong chat. A stranger replied with a flower emoji.', { effects: { stress: 1 } }),
      ]),
    ],
  },
  {
    id: 'se-old-friend-tea', kind: 'choice', stages: SE, weight: 4, cast: { friend: 'friend' },
    title: 'An empty chair at the warung',
    text: 'You and {friend} used to sit at the warung every morning and argue about football. Lately, the chair has been empty.',
    actions: [
      act('walk', 'Walk over and knock on the door', 70, [
        o('{friend} opened the door in a sarong and said "finally". The two of you argued about football for an hour.', { effects: { happiness: 5, health: 0 }, closeness: { friend: 6 } }),
        o('{friend} was napping. You left a banana and a note.', { effects: { happiness: 1 }, closeness: { friend: 2 } }),
        o('The walk was longer than you remembered and {friend} was not in. You sat on a bench and watched the road.', { effects: { happiness: 1, stress: 1 } }),
      ], stat('health', 55)),
      act('kue', 'Send a box of kue with a neighbour\'s child', 80, [
        o('{friend} sent back the empty box with a note: "Come Thursday." You went on Thursday.', { effects: { happiness: 3 }, money: -30_000, closeness: { friend: 4 } }),
        o('The box came back full of mangoes. A fair trade.', { effects: { happiness: 2 }, money: -30_000, closeness: { friend: 2 } }),
        o('The child ate half the kue on the way. {friend} still sent thanks.', { effects: { happiness: 1 }, money: -30_000, closeness: { friend: 1 } }),
      ], cash(30_000, 'to spare')),
      act('call', 'Phone and say you were thinking of them', 85, [
        o('You talked for an hour. At the end, {friend} said they will see you tomorrow, at the warung.', { effects: { happiness: 4, stress: -2 }, closeness: { friend: 5 } }),
        o('The call was short, but warm.', { effects: { happiness: 2 }, closeness: { friend: 2 } }),
        o('Nobody picked up, so you left a message. You felt silly, then you felt better.', { effects: { stress: 1 } }),
      ]),
    ],
  },
  {
    id: 'se-checkup-habit', kind: 'choice', stages: SE, weight: 4,
    title: 'The date on the calendar',
    text: 'At the pasar, a neighbour shows off a small calendar. She marks her check-up days in red, "so I never have a good excuse." You think about the last time you went.',
    actions: [
      act('mark', 'Mark a check-up day on your own calendar', 80, [
        o('A red circle, and a little tick when you went. The nurse said your numbers were "exactly what we like to see".', { effects: { health: 1, stress: -2 } }),
        o('You marked it, and went a week late. It counts.', { effects: { health: 0 } }),
        o('You put the calendar behind the fridge, where it stays.', { effects: { stress: 1 } }),
      ]),
      act('together', 'Go together with the neighbour', 70, [
        o('You went together and complained about the queue together. The puskesmas gave you each a sticker.', { effects: { health: 1, happiness: 3 } }),
        o('She forgot her ID card, so the two of you had a long walk home.', { effects: { happiness: 1 } }),
        o('She changed her mind, and you went alone.', { effects: { happiness: -1 } }),
      ], mem('joined-arisan', 'the arisan ladies check on each other')),
      act('book', 'Buy a small notebook for your numbers', 75, [
        o('Blood pressure, weight, the date. The nurse flipped through it and nodded with respect.', { effects: { health: 1, smarts: 1 }, money: -15_000 }),
        o('You wrote down a few numbers and forgot the rest.', { effects: { health: 0 }, money: -15_000 }),
        o('The notebook disappeared into the bag of pasar vegetables.', { effects: { stress: 1 }, money: -15_000 }),
      ], cash(15_000, 'to spare')),
      act('later', 'Say you will go next month', 85, [
        o('You said it, and, for once, you meant it.', { effects: { stress: -1 } }),
        o('Next month came and went, as always.', { effects: { stress: 1 } }),
        o('The nurse at the puskesmas remembered you had said that last year.', { effects: { reputation: -1, stress: 1 } }),
      ]),
    ],
  },
  {
    id: 'se-kerja-bakti', kind: 'choice', stages: SE, weight: 4,
    title: 'Kerja bakti on Sunday',
    text: 'The lane is full of brooms, buckets and shovels. The ketua RT calls the neighbours to clear the drain before the rains. He looks at you and says, with great politeness, "Pak, Bu, only if you feel like it."',
    actions: [
      act('shovel', 'Take a shovel and join in', 65, [
        o('You cleared three metres of drain and told the story of the other time it flooded. The young ones listened, mostly.', { effects: { happiness: 3, reputation: 3, health: 0 } }),
        o('You worked for half an hour and were then gently pointed to a chair.', { effects: { happiness: 2, reputation: 1 } }),
        o('Your back complained loudly. You sat in the shade and supervised.', { effects: { health: -2, reputation: 1 } }),
      ], stat('health', 60)),
      act('tea', 'Bring a big pot of tea and fried snacks', 85, [
        o('You became, by acclamation, the most important person in the lane. Everybody wants to be near the tea.', { effects: { happiness: 4, reputation: 3 }, money: -40_000 }),
        o('The tea was gone by ten. Everybody thanked you anyway.', { effects: { happiness: 3, reputation: 1 }, money: -40_000 }),
        o('The snacks went to the children first. The workers saw only crumbs.', { effects: { happiness: 1 }, money: -40_000 }),
      ], cash(40_000, 'to spare')),
      act('watch', 'Sit on the porch and cheer them on', 85, [
        o('You gave brilliant directions from a chair and got a cold drink for it.', { effects: { happiness: 2, stress: -2 } }),
        o('You enjoyed the show.', { effects: { happiness: 1 } }),
        o('The ketua RT put you on the schedule for next time anyway.', { effects: { stress: 1 } }),
      ]),
    ],
  },
  {
    id: 'se-agustus', kind: 'choice', stages: SE, weight: 3,
    title: 'August in the lane',
    text: 'The 17 Agustus committee is short of a judge. The sack race needs a referee, and everybody agrees the position needs "somebody wise and a bit old".',
    actions: [
      act('judge', 'Be the judge, with a whistle', 65, [
        o('You declared a winner with great ceremony, and all the children booed and then cheered. You went home with the whistle as a keepsake.', { effects: { happiness: 4, reputation: 4 } }),
        o('Two finishers arrived at the same time. You called it a draw and everybody accepted it.', { effects: { happiness: 2, reputation: 2 } }),
        o('You called the wrong winner. A very small child gave you a very long look.', { effects: { reputation: -1, happiness: 1 } }),
      ], stat('reputation', 60)),
      act('snacks', 'Bring the snacks for the prize table', 80, [
        o('A big tray of kue and a crate of tea. The committee thanked you three times.', { effects: { happiness: 3, reputation: 2 }, money: -80_000 }),
        o('You bought too little. A neighbour fixed it with biscuits.', { effects: { happiness: 1, reputation: 1 }, money: -80_000 }),
        o('The rain came and the tray sat under a tarp all afternoon.', { effects: { stress: 1 }, money: -80_000 }),
      ], cash(80_000, 'to spare')),
      act('cheer', 'Sit under the tree and cheer', 85, [
        o('You clapped for every team from the shade, and a child brought you a flag.', { effects: { happiness: 3, stress: -2 } }),
        o('You enjoyed the show from the shade.', { effects: { happiness: 2 } }),
        o('The sun got you. You went home early.', { effects: { happiness: 1, stress: 1 } }),
      ]),
    ],
  },
  {
    id: 'se-old-radio', kind: 'choice', stages: SE, weight: 5, when: [{ kind: 'memory', id: 'shed-radio' }],
    recall: { memory: 'shed-radio', text: 'You remember the old radio in the shed, and the grandson who stared at it.' },
    title: 'The radio gets a visitor',
    text: 'Bu Tini\'s grandson is back for the holidays, taller and louder. He remembers the radio, and he has brought a new battery.',
    actions: [
      act('fix', 'Fix it together on the porch', 60, [
        o('Screwdriver, tape and a lot of "no, the other wire". A crackle, a song, and the two of you singing along in different keys.', { effects: { happiness: 5, smarts: 1 } }),
        o('It crackled for a minute and then went silent. He said it was the best minute of the holidays.', { effects: { happiness: 3 } }),
        o('It made a worrying noise and then the smell of warm plastic. You both stepped back.', { effects: { happiness: 1, stress: 1 } }),
      ], stat('smarts', 55)),
      act('songs', 'Tell him which songs were on it', 80, [
        o('You hummed three old songs, badly. He found them on his phone and played them, so the radio had a rival.', { effects: { happiness: 4, stress: -2 } }),
        o('He listened for a while, then asked if you also had a game on it.', { effects: { happiness: 1 } }),
        o('You forgot the names. He waited, politely.', { effects: { stress: 1 } }),
      ]),
      act('gift', 'Let him keep it for his own room', 80, [
        o('He carried it home like a crown. His grandmother sent a bowl of soup as thanks.', { effects: { happiness: 3, reputation: 2 } }),
        o('He thanked you and then asked what a battery was for.', { effects: { happiness: 1 } }),
        o('You changed your mind and took it back. He was brave about it.', { effects: { happiness: -1 } }),
      ]),
    ],
  },
]

const newsList: EventDef[] = [
  news('news-se-pasar-discount', 'The morning pasar', 'The sayur seller put an extra handful of spinach in your bag and said "for the regulars". You came home feeling quite rich.', { effects: { happiness: 2 } }),
  news('news-se-old-song', 'A song you know', 'A song from your youth came on the radio at the warung. You hummed along, and then so did the cook.', { effects: { happiness: 3, stress: -2 } }),
  news('news-se-rain-porch', 'Rain on the roof', 'The afternoon rain came down hard. You sat on the porch with a cup of tea and watched the street fill and empty.', { effects: { stress: -3, happiness: 1 } }),
  news('news-se-rice-price', 'Rice costs more', 'The price of rice went up at the pasar. You stared at the sign, and then bought a smaller bag.', { effects: { stress: 2 }, money: -30_000 }),
  news('news-se-child-drawing', 'A drawing for the fridge', 'A neighbour\'s little girl drew you with enormous glasses and a cane, standing next to a very big tree. It is now on your fridge.', { effects: { happiness: 3 } }),
  news('news-se-mudik-tv', 'The trip home on television', 'The evening news showed the traffic on the way home for the holiday: long lines of motorbikes, laden with bags. You remembered your own journey.', { effects: { happiness: 2 } }, { when: [{ kind: 'memory', id: 'mudik-home' }] }),
  news('news-se-arisan-lunch', 'The arisan lunch', 'The arisan ladies set the next gathering at your corner of the lane. You were handed a plate before you had finished saying hello.', { effects: { happiness: 3, reputation: 1 } }, { when: [{ kind: 'memory', id: 'joined-arisan' }] }),
  news('news-se-warung-corner', 'Your corner at the warung', 'The warung keeps a spot open for you, with a cup of kopi that appears without ordering. It is nice to be a fixture.', { effects: { happiness: 2, reputation: 1 } }),
  news('news-se-new-sandals', 'New sandals', 'You bought a pair of rubber sandals at the pasar. They are blue, comfortable, and the best money you have spent this year.', { effects: { happiness: 2 }, money: -35_000 }),
]

export const seniors: EventDef[] = [...choices, ...newsList]
