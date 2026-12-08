import type { EventAction, EventDef, Outcome } from '../../types'

// child (6-11) and early-teen (12-14) events; same shapes and tone as events.ts
type Tiers = [Outcome, Outcome, Outcome]
const o = (text: string, more: Partial<Outcome> = {}): Outcome => ({ text, ...more })
const act = (id: string, label: string, chance: number, [success, mixed, fail]: Tiers, more: Partial<EventAction> = {}): EventAction =>
  ({ id, label, chance, outcomes: { success, mixed, fail }, ...more })
const stat = (key: 'smarts' | 'health' | 'reputation', min: number) =>
  ({ condition: { kind: 'stat' as const, key, min }, note: `Open to you: ${key[0]!.toUpperCase()}${key.slice(1)} ${min}+` })
const CH: EventDef['stages'] = ['child']
const ET: EventDef['stages'] = ['early-teen']
const news = (stage: EventDef['stages'][number], id: string, title: string, text: string, n: Partial<Outcome> = {}): EventDef =>
  ({ id, kind: 'news', stages: [stage], weight: 2, title, text, news: { text, ...n } })

const child: EventDef[] = [
  {
    id: 'ch-remote', kind: 'choice', stages: CH, weight: 3, cast: { sibling: 'sibling' },
    title: 'The remote control',
    text: 'It is Sunday morning and your favourite cartoon starts in five minutes. {sibling} is holding the remote and wants a different channel.',
    actions: [
      act('grab', 'Grab the remote', 55, [
        o('You grabbed it first and hid it under your arm. {sibling} complained, then watched anyway.', { effects: { happiness: 3 }, closeness: { sibling: -2 } }),
        o('A tug of war began. It ended when the remote fell and the batteries rolled under the sofa.', { effects: { stress: 2 }, closeness: { sibling: -3 } }),
        o('Your mother heard the noise. The TV went off for everybody.', { effects: { happiness: -3, stress: 2 }, closeness: { sibling: -4 } }),
      ]),
      act('share', 'Offer half and half', 70, [
        o('You watched your cartoon first, then {sibling}\'s. You both ended up laughing at the same ad.', { effects: { happiness: 3 }, closeness: { sibling: 6 } }),
        o('You agreed, then argued about when "half" ends.', { effects: { stress: 1 }, closeness: { sibling: 1 } }),
        o('{sibling} said yes, then kept the remote when it was your turn.', { effects: { stress: 2 }, closeness: { sibling: -2 } }),
      ]),
      act('schedule', 'Draw up a schedule on paper', 65, [
        o('You drew a neat table with two columns. {sibling} was so impressed that they signed it.', { effects: { smarts: 2, happiness: 2 }, closeness: { sibling: 5 } }),
        o('The schedule worked for one whole Sunday.', { effects: { smarts: 1 }, closeness: { sibling: 2 } }),
        o('Nobody read the schedule. It is now stuck on the fridge as decoration.', { effects: { stress: 1 } }),
      ], { open: stat('smarts', 60) }),
    ],
  },
  {
    id: 'ch-pocket-money', kind: 'choice', stages: CH, weight: 3,
    title: 'Uang jajan',
    text: 'You get a little uang jajan every school day. The kantin has gorengan, es lilin and a toy stall with sticker packs, and the money never lasts until the bell.',
    actions: [
      act('jajan', 'Spend it all at the kantin', 80, [
        o('You tried everything on the counter. It was a very good break.', { effects: { happiness: 3 } }),
        o('You spent it in two minutes and watched your friends eat the rest of the break.', { effects: { happiness: 1, stress: 1 } }),
        o('You had too much sambal and a sore tummy. The UKS gave you a warm tea.', { effects: { health: -1, happiness: -1 } }),
      ]),
      act('save', 'Put half in the celengan', 70, [
        o('The little pig jingles when you shake it now. You are quietly very proud.', { effects: { happiness: 2, smarts: 1 }, memory: { id: 'saved-celengan', text: 'You saved your uang jajan in a celengan for months.' } }),
        o('You saved a little, until a stall had a rare sticker.', { effects: { happiness: 1 } }),
        o('You shook the celengan too hard and a coin fell down the drain.', { effects: { stress: 1 } }),
      ]),
      act('stickers', 'Trade stickers instead of buying', 60, [
        o('You swapped three doubles for the shiny one. It is the best thing in your pencil case.', { effects: { happiness: 4, reputation: 1 } }),
        o('You got a fair trade and a new friend to compare stickers with.', { effects: { happiness: 2 } }),
        o('You were talked into a bad trade. The shiny sticker is on someone else\'s notebook now.', { effects: { happiness: -2 } }),
      ], { open: stat('reputation', 60) }),
    ],
  },
  {
    id: 'ch-kerja-bakti', kind: 'choice', stages: CH, weight: 3,
    title: 'Kerja bakti',
    text: 'On Sunday morning the whole RT is out cleaning the gutter and cutting the grass along the road. Bapak-bapak have the cangkul, and Ibu-ibu have the snacks.',
    actions: [
      act('sweep', 'Help sweep the road', 75, [
        o('You swept the whole front of the lane. Pak RT gave you a big thumbs up and a cold drink.', { effects: { reputation: 3, health: 1 } }),
        o('You swept a lot of dust into your own face, but you kept going.', { effects: { reputation: 1 } }),
        o('You swept leaves straight back into the gutter. Pak RT very patiently showed you again.', { effects: { stress: 1 } }),
      ]),
      act('carry', 'Carry buckets of water', 60, [
        o('You carried bucket after bucket without spilling. The grown-ups clapped, and you did not want to show how tired you were.', { effects: { reputation: 4, health: -1 } }),
        o('You carried half a bucket at a time. Everybody was fine with that.', { effects: { reputation: 1 } }),
        o('You tripped, and the bucket went over your sandals.', { effects: { happiness: -1 } }),
      ], { open: stat('health', 60) }),
      act('snacks', 'Hand out the snacks with Ibu-ibu', 80, [
        o('You carried the tray around and everybody called you a good child. You ate three bakwan, which was the secret goal.', { effects: { happiness: 3, reputation: 2 } }),
        o('Somebody asked who ate the last pisang goreng. You pointed at nobody.', { effects: { happiness: 1 } }),
        o('You dropped the tray. The neighbourhood chickens were very happy.', { effects: { stress: 1, happiness: -1 } }),
      ]),
      act('hide', 'Hide at home with a comic', 80, [
        o('Nobody noticed, and the comic was great.', { effects: { happiness: 2 } }),
        o('Someone noticed and told your mother. You listened to a talk about community spirit.', { effects: { stress: 2, reputation: -1 } }),
        o('Pak RT knocked on the door and handed you a broom in front of everyone.', { effects: { reputation: -2, stress: 2 } }),
      ]),
    ],
  },
  {
    id: 'ch-copy-pr', kind: 'choice', stages: CH, weight: 3, cast: { friend: 'friend' }, when: [{ kind: 'age', min: 8 }, { kind: 'no-memory', id: 'copied-pr' }],
    title: 'The unfinished PR',
    text: 'The homework is due in ten minutes and your book is empty. {friend} is bent over a neat page of answers.',
    actions: [
      act('copy', 'Copy {friend}\'s answers', 60, [
        o('You copied it fast and handed it in. Nobody noticed, and the guilt only came at night.', { effects: { stress: 2 }, closeness: { friend: 1 }, memory: { id: 'copied-pr', text: 'You copied {friend}\'s homework instead of doing your own.' } }),
        o('You copied it, but the wrong answers got copied too. Bu Ani gave you both the same mark, and a look.', { effects: { reputation: -2, stress: 3 }, closeness: { friend: -3 }, memory: { id: 'copied-pr', text: 'You copied {friend}\'s homework and got caught with the same wrong answers.' } }),
        o('Bu Ani saw the same mistakes in two books. You both redid it at break.', { effects: { reputation: -3, stress: 4 }, closeness: { friend: -4 }, memory: { id: 'copied-pr', text: 'You were caught copying homework and had to redo it at break.' } }),
      ]),
      act('quick', 'Do it as fast as you can', 55, [
        o('Ten minutes was just enough. Your handwriting looked like a spider walked over it, but every answer was yours.', { effects: { smarts: 2, stress: 1 } }),
        o('You finished half of it and handed in what you had.', { effects: { smarts: 1, stress: 2 } }),
        o('You ran out of time with one page left and waited for Bu Ani like a prisoner.', { effects: { stress: 3 } }),
      ], { open: stat('smarts', 60) }),
      act('confess', 'Tell Bu Ani you forgot', 75, [
        o('Bu Ani said honesty counts, and gave you until tomorrow. You did not forget again.', { effects: { reputation: 2, smarts: 1 } }),
        o('Bu Ani sighed and marked it late.', { effects: { stress: 1 } }),
        o('Bu Ani wrote a note in your report book. You carried it home like a heavy bag.', { effects: { stress: 3, reputation: -1 } }),
      ]),
    ],
  },
  {
    id: 'ch-white-lie', kind: 'choice', stages: CH, weight: 3,
    title: 'The broken glass',
    text: 'You were playing ball in the front room when a glass slid off the shelf. It lies in three pieces on the floor, and footsteps are coming.',
    actions: [
      act('cat', 'Say the cat did it', 55, [
        o('Your mother looked at the cat, the cat looked at your mother, and the matter was over. You feel funny anyway.', { effects: { stress: 2 } }),
        o('Your mother believed you, but looked at the ball in the corner a little too long.', { effects: { stress: 2, reputation: -1 } }),
        o('The cat was at the neighbour\'s the whole morning. Everyone knew it, so you got a talk about honesty.', { effects: { stress: 4, reputation: -2 } }),
      ]),
      act('truth', 'Tell the truth at once', 75, [
        o('Your mother checked your feet first, then said thank you for telling her. You were very relieved.', { effects: { reputation: 2, stress: -1 } }),
        o('Your mother sighed, then handed you the broom and the dustpan.', { effects: { stress: 1, reputation: 1 } }),
        o('You told the truth and still got a long lecture about playing ball indoors.', { effects: { stress: 3 } }),
      ]),
      act('clean', 'Sweep it up and say nothing', 60, [
        o('You swept every piece and wrapped it in newspaper. Nobody ever asked about it.', { effects: { stress: 1 } }),
        o('You missed one piece, and your sandal found it.', { effects: { stress: 2 } }),
        o('Your mother found the newspaper bundle and asked, very calmly, what was in it.', { effects: { stress: 3, reputation: -1 } }),
      ]),
      act('trust', 'Tell her, and ask not to be scolded', 70, [
        o('Your mother knows you do not lie. She smiled, a little proud, and you only had to help wash the dishes.', { effects: { reputation: 3, stress: -2 } }),
        o('Your mother listened and said it was fine this time.', { effects: { stress: -1 } }),
        o('Your mother said asking for a deal was cheeky, and gave you the dishes for a week.', { effects: { stress: 2 } }),
      ], { open: stat('reputation', 60) }),
    ],
  },
  {
    id: 'ch-trip', kind: 'choice', stages: CH, weight: 3, when: [{ kind: 'age', min: 8 }],
    title: 'The school trip',
    text: 'The class is going on a trip to the kebun binatang. The bus leaves at seven, the rule is one bag each, and you may bring a bekal and a little money.',
    actions: [
      act('animals', 'Stay by the animals all day', 75, [
        o('You saw an orang utan peel a banana like an old uncle. You still talk about it.', { effects: { happiness: 4, smarts: 1 } }),
        o('The elephants were asleep, but the monkeys put on a good show.', { effects: { happiness: 3 } }),
        o('It was crowded, hot, and you saw mostly the backs of other children.', { effects: { happiness: 1, stress: 1 } }),
      ]),
      act('bus', 'Sing on the bus', 65, [
        o('You started a song and the whole bus joined. The driver turned the radio off to listen.', { effects: { happiness: 4, reputation: 2 } }),
        o('A few friends joined in, and Bu Ani covered her ears, smiling.', { effects: { happiness: 2 } }),
        o('You sang the wrong words and everyone corrected you at once.', { effects: { happiness: -1 } }),
      ]),
      act('leader', 'Volunteer as your group\'s leader', 60, [
        o('You counted heads at every stop and nobody got lost. Bu Ani gave your group a small prize.', { effects: { reputation: 4, smarts: 1 } }),
        o('You counted heads most of the time. One friend nearly got left at the toilet.', { effects: { reputation: 1, stress: 2 } }),
        o('You lost count at the elephants. A friend turned up at the souvenir stall, happy.', { effects: { stress: 3, reputation: -1 } }),
      ], { open: stat('reputation', 60) }),
    ],
  },
  {
    id: 'ch-skip', kind: 'choice', stages: CH, weight: 3, when: [{ kind: 'age', min: 9 }],
    title: 'The last lesson',
    text: 'The wind is perfect for flying a layangan, and the last lesson is just copying notes from the board. A friend whispers that nobody will notice if you leave through the back gate.',
    actions: [
      act('skip', 'Slip out and fly the kite', 55, [
        o('The kite went up higher than any other, and nobody noticed you missing. You came home dusty and happy.', { effects: { happiness: 4, stress: -2 } }),
        o('The kite got stuck in a tree. You climbed down with a scratch and a story.', { effects: { happiness: 2, health: -1 } }),
        o('Pak Satpam caught you at the gate, and Bu Ani got a very unpleasant phone call.', { effects: { reputation: -3, stress: 4 } }),
      ]),
      act('stay', 'Stay and copy the notes', 85, [
        o('You were tired, but your notes were neat, and Bu Ani noticed.', { effects: { smarts: 1, reputation: 1 } }),
        o('The lesson felt very long, and the kite flew all afternoon in your head.', { effects: { stress: 1 } }),
        o('You nodded off and your pencil made a long line down the page.', { effects: { happiness: -1 } }),
      ]),
      act('after', 'Promise yourself a kite after school', 80, [
        o('You hurried home, finished your notes, and the wind was still there at four o\'clock.', { effects: { happiness: 3, smarts: 1 } }),
        o('The wind had died by then, but you flew it anyway for a few minutes.', { effects: { happiness: 1 } }),
        o('It started to rain. The kite stayed in the corner.', { effects: { happiness: -1 } }),
      ], { open: stat('smarts', 60) }),
    ],
  },
  {
    id: 'ch-first-phone', kind: 'choice', stages: CH, weight: 3, when: [{ kind: 'age', min: 10 }],
    title: 'A phone of your own',
    text: 'Your parents have found an old phone in a drawer. It is slow, the screen has a scratch, and they say you can have it if you show you will look after it.',
    actions: [
      act('promise', 'Promise to keep it safe', 70, [
        o('You wrapped it in a cloth and kept it on the shelf. Your parents trust you, and it shows.', { effects: { happiness: 3, reputation: 1 } }),
        o('You kept it safe for two weeks. Then a game was more interesting than the shelf.', { effects: { happiness: 2, stress: 1 } }),
        o('It slipped from your hand on day one. Your parents took it back for a month.', { effects: { happiness: -3, stress: 2 } }),
      ]),
      act('case', 'Buy a case with your savings', 75, [
        o('The case was bright green and ugly, and it survived three falls in the first week.', { effects: { happiness: 3, smarts: 1 }, money: -20_000 }),
        o('The case was a little too big, but it works.', { effects: { happiness: 2 }, money: -20_000 }),
        o('The case cracked on the first fall. At least the phone did not.', { effects: { stress: 1 }, money: -20_000 }),
      ], { open: { condition: { kind: 'memory', id: 'saved-celengan' }, note: 'Open to you: you saved in your celengan' } }),
      act('limit', 'Agree to a time limit on screens', 65, [
        o('You wrote the limit on a piece of paper. Your parents were so pleased that they gave you more time at weekends.', { effects: { reputation: 2, health: 1 } }),
        o('You kept the limit most days.', { effects: { health: 1 } }),
        o('You kept the limit until the first level-up. Then it was just a piece of paper.', { effects: { stress: 2 } }),
      ]),
    ],
  },
  {
    id: 'ch-sibling-bekal', kind: 'choice', stages: CH, weight: 3, cast: { sibling: 'sibling' },
    title: 'The forgotten bekal',
    text: '{sibling} rushed out of the door this morning and left their bekal on the kitchen table, next to your own. There are twenty minutes before the bell.',
    actions: [
      act('bring', 'Run it over to {sibling}', 75, [
        o('{sibling} went quiet when you turned up with it. At home, they gave you the biggest piece of tempe.', { effects: { happiness: 3, reputation: 1 }, closeness: { sibling: 7 } }),
        o('You got it there with only a few dents. {sibling} said thanks, a little embarrassed.', { effects: { happiness: 1 }, closeness: { sibling: 3 } }),
        o('You were late for your own lesson, and {sibling} had already gone the other way.', { effects: { stress: 2 }, closeness: { sibling: 1 } }),
      ]),
      act('tease', 'Leave it and tease about it later', 70, [
        o('{sibling} laughed it off and bought a snack instead.', { effects: { happiness: 1 }, closeness: { sibling: 1 } }),
        o('{sibling} did not think it funny, and borrowed money from a friend.', { effects: { stress: 1 }, closeness: { sibling: -3 } }),
        o('Your mother heard about it. You gave {sibling} half your bekal next day.', { effects: { stress: 2 }, closeness: { sibling: -2 } }),
      ]),
      act('treat', 'Pay for {sibling}\'s snack at the kantin', 80, [
        o('{sibling} had soto and sat with you for the whole break. For once, nobody argued.', { effects: { happiness: 3 }, money: -10_000, closeness: { sibling: 8 } }),
        o('The kantin had only gorengan left. {sibling} ate four.', { effects: { happiness: 2 }, money: -10_000, closeness: { sibling: 4 } }),
        o('The kantin was out of everything but dry bread.', { effects: { happiness: 1 }, money: -10_000, closeness: { sibling: 2 } }),
      ], { open: { condition: { kind: 'money', min: 10_000 }, note: 'Open to you: Rp 10.000 to spare' } }),
    ],
  },
  {
    id: 'ch-ketua-kelas', kind: 'choice', stages: CH, weight: 3, when: [{ kind: 'age', min: 8 }],
    title: 'Ketua kelas',
    text: 'Bu Ani is holding a vote for ketua kelas. Names are going up on the board, and a few friends are looking at you.',
    actions: [
      act('stand', 'Put your own name up', 60, [
        o('You won by four votes. Writing the names of the noisy ones on the board is secretly your favourite part.', { effects: { reputation: 4, happiness: 3 } }),
        o('You came second and became the wakil. Less work, same badge.', { effects: { reputation: 2, happiness: 1 } }),
        o('You got only two votes. One was yours.', { effects: { happiness: -2, reputation: -1 } }),
      ], { open: stat('reputation', 60) }),
      act('friend', 'Nominate a friend instead', 75, [
        o('Your friend won, and you became the one who whispered answers to the new ketua.', { effects: { happiness: 2, reputation: 1 } }),
        o('Your friend lost, but thanked you for believing in them.', { effects: { happiness: 1 } }),
        o('Your friend wanted the job less than you thought, and took it out on you at break.', { effects: { stress: 2 } }),
      ]),
      act('quiet', 'Keep your head down', 85, [
        o('The vote came and went, and you hardly noticed.', { effects: { stress: -1 } }),
        o('You voted for the funniest name on the board.', { effects: { happiness: 1 } }),
        o('You were nominated anyway, as a joke, and turned red.', { effects: { stress: 2 } }),
      ]),
    ],
  },
]

const childNews: EventDef[] = [
  news('child', 'news-ch-kite', 'A kite to remember', 'You made a layangan from bamboo sticks and plastic bags. It flew above the sawah for a whole afternoon.', { effects: { happiness: 3, smarts: 1 } }),
  news('child', 'news-ch-raport', 'The raport', 'Bu Ani handed out the raport. Yours had a few good marks and one that needs work. You got an es cendol on the way home.', { effects: { smarts: 1, happiness: 2 } }),
  news('child', 'news-ch-tooth', 'A wobbly tooth', 'Your front tooth finally came out at the kantin. Everyone told you to throw it on the roof, so you did.', { effects: { happiness: 2 } }),
  news('child', 'news-ch-cousins', 'The cousins come to visit', 'Your cousins came to stay for the school holidays. The house was loud, the floor was a mattress, and it was perfect.', { effects: { happiness: 4, stress: -1 } }),
  news('child', 'news-ch-sun', 'Too much sun', 'You played football in the field all afternoon without a hat. Your nose was red for a few days.', { effects: { health: -1, happiness: 2 } }),
  news('child', 'news-ch-warung', 'Rain and a warung', 'A sudden rain trapped you at a warung for an hour. The owner let you wait inside and told you stories about the old days.', { effects: { happiness: 2, stress: -1 } }),
]

const earlyTeen: EventDef[] = [
  {
    id: 'et-mos', kind: 'choice', stages: ET, weight: 4, when: [{ kind: 'age', min: 12, max: 12 }],
    title: 'MOS week',
    text: 'It is your first week at SMP. The seniors from OSIS say you must wear a name tag on a string and a silly hat, and carry a list of things to find.',
    actions: [
      act('play', 'Play along with a straight face', 70, [
        o('You wore the hat like it was a crown. The seniors laughed, and everybody learned your name by Wednesday.', { effects: { reputation: 3, happiness: 3 } }),
        o('You wore the hat and felt very silly, but made it to Friday.', { effects: { happiness: 1, stress: 1 } }),
        o('The hat fell off in front of the whole field, and the string around your neck got tangled.', { effects: { happiness: -2, stress: 2 } }),
      ]),
      act('friends', 'Use the list to make friends', 75, [
        o('Finding the things on the list meant talking to half your year. You made three friends before lunch.', { effects: { happiness: 4, reputation: 2 } }),
        o('You found most of the things, and someone who also hates cabbage.', { effects: { happiness: 2 } }),
        o('You lost the list in the first hour and spent the rest of the day following the crowd.', { effects: { stress: 2 } }),
      ]),
      act('riddle', 'Answer the senior\'s riddle', 60, [
        o('The senior threw a riddle and you solved it before they finished. They shook your hand, to loud cheering.', { effects: { smarts: 2, reputation: 3 } }),
        o('You got it after two tries, and the senior let you off.', { effects: { smarts: 1, reputation: 1 } }),
        o('You gave the wrong answer with great confidence, and everybody learned your name for that.', { effects: { reputation: -1, happiness: -1 } }),
      ], { open: stat('smarts', 60) }),
    ],
  },
  {
    id: 'et-rafi-smp', kind: 'choice', stages: ET, weight: 4, when: [{ kind: 'age', min: 12, max: 13 }, { kind: 'memory', id: 'helped-rafi' }],
    title: 'A familiar face',
    text: 'The new class list is on the notice board. Next to yours is a name you know. Rafi, from SD, is in your kelas.',
    recall: { memory: 'helped-rafi', text: 'You remember the day his pencil case broke.' },
    actions: [
      act('sit', 'Save him the seat next to you', 80, [
        o('Rafi sat down, grinned and pulled out a pencil case with a very strong zip. You have never felt so understood.', { effects: { happiness: 4, reputation: 1 } }),
        o('He sat next to you. It felt like old times, minus the broken pencil case.', { effects: { happiness: 2 } }),
        o('Another friend got to the seat first. Rafi waved and sat at the back.', { effects: { happiness: -1 } }),
      ], { open: { condition: { kind: 'memory', id: 'helped-rafi' }, note: 'Open to you: you helped Rafi at SD' } }),
      act('intro', 'Introduce him to your new friends', 70, [
        o('Rafi turned out to be funny. Within a week he had half the class laughing.', { effects: { happiness: 3, reputation: 2 } }),
        o('He was shy at first, but opened up when somebody brought snacks.', { effects: { happiness: 2 } }),
        o('You introduced him by the wrong name for a whole day. He pretended not to mind.', { effects: { stress: 1 } }),
      ]),
      act('wave', 'Just wave from across the room', 85, [
        o('He waved back and the two of you grinned.', { effects: { happiness: 1 } }),
        o('He did not see you, and the moment passed.', { effects: { happiness: -1 } }),
        o('You waved at a different Rafi. Awkward.', { effects: { stress: 1 } }),
      ]),
    ],
  },
  {
    id: 'et-osis', kind: 'choice', stages: ET, weight: 3, when: [{ kind: 'age', min: 13 }],
    title: 'OSIS elections',
    text: 'OSIS is looking for new members, and a poster on the mading says that the candidates must give a short speech at upacara.',
    actions: [
      act('run', 'Run for the board', 55, [
        o('You gave a speech with a joke in the middle. People clapped, and you won a seat as the secretary.', { effects: { reputation: 5, happiness: 3, stress: 2 } }),
        o('You came a close second and were asked to help with events anyway.', { effects: { reputation: 2, stress: 1 } }),
        o('Your voice shook, your paper shook, and the microphone gave a loud whistle.', { effects: { reputation: -2, happiness: -2 } }),
      ], { open: stat('reputation', 60) }),
      act('campaign', 'Help a friend campaign', 75, [
        o('Your friend won, and you got a very warm thank you on the notice board.', { effects: { happiness: 3, reputation: 2 } }),
        o('Your friend lost, but you made posters together and had a good laugh.', { effects: { happiness: 2 } }),
        o('You spent three evenings on posters. The glue ruined your school bag.', { effects: { stress: 2, happiness: -1 } }),
      ]),
      act('vote', 'Just vote and go home', 85, [
        o('You voted for the funniest poster. It won.', { effects: { happiness: 2 } }),
        o('You voted and went to the kantin.', { effects: { stress: -1 } }),
        o('You forgot to vote and only remembered at home.', { effects: { happiness: -1 } }),
      ]),
    ],
  },
  {
    id: 'et-ekskul', kind: 'choice', stages: ET, weight: 3,
    title: 'Pick an ekskul',
    text: 'The ekskul stalls are set up in the school yard. Futsal, PMR, paduan suara, robotik, pramuka... Everyone is calling you.',
    actions: [
      act('futsal', 'Try out for futsal', 55, [
        o('You scored in the trial match and the coach wrote your name on the list. Training is on Wednesday and Friday.', { effects: { health: 3, happiness: 3, reputation: 2 } }),
        o('You made the reserves. Somebody has to carry the water.', { effects: { health: 2, happiness: 1 } }),
        o('You kicked the ball into the school gate and nowhere near the goal.', { effects: { happiness: -1, stress: 1 } }),
      ], { open: stat('health', 60) }),
      act('pmr', 'Join PMR and learn first aid', 75, [
        o('You learned to wrap a bandage that stays on. Everyone queued to be your patient.', { effects: { smarts: 2, reputation: 2 } }),
        o('You learned a lot, and can now find the pulse on a classmate\'s wrist.', { effects: { smarts: 1 } }),
        o('You bandaged your friend\'s arm so well that the teacher had to cut it off.', { effects: { happiness: 1, stress: 1 } }),
      ]),
      act('choir', 'Join the choir', 70, [
        o('The teacher put you in the first row. You hit the high note, and the audience was moved.', { effects: { happiness: 4, reputation: 2 } }),
        o('You sang in the middle row, quietly, and loved it.', { effects: { happiness: 2 } }),
        o('You sang a little flat, and the teacher moved you to the back.', { effects: { happiness: -1 } }),
      ]),
      act('none', 'Skip ekskul and go home', 85, [
        o('Free afternoons. You napped, ate and watched your show.', { effects: { stress: -3, happiness: 1 } }),
        o('You went home and wondered what you missed.', { effects: { happiness: -1 } }),
        o('You went home and your mother had a long list of chores ready.', { effects: { stress: 2 } }),
      ]),
    ],
  },
  {
    id: 'et-group-chat', kind: 'choice', stages: ET, weight: 3,
    title: 'The class group chat',
    text: 'The kelas has a group chat now. It started with homework reminders, and now it is 300 messages of memes and an argument about who ate the last bakso.',
    actions: [
      act('mute', 'Mute it and check once a day', 80, [
        o('You checked it at night and found a reminder of tomorrow\'s test. You were the only one prepared.', { effects: { smarts: 2, stress: -2 } }),
        o('You muted it and missed a joke everyone repeated all week.', { effects: { happiness: -1 } }),
        o('You muted it and missed the news that the test was moved. You found out at the door.', { effects: { stress: 3 } }),
      ]),
      act('peace', 'Calm the argument down', 60, [
        o('You said "guys, it was only one bakso" and 20 people sent laughing faces. Peace was restored.', { effects: { reputation: 3, happiness: 2 } }),
        o('A few people thanked you, and a few told you to mind your own business.', { effects: { stress: 2 } }),
        o('Your message was quoted back at you, in capital letters, for a week.', { effects: { reputation: -2, stress: 3 } }),
      ], { open: stat('reputation', 60) }),
      act('join', 'Join in with a meme', 70, [
        o('Your meme got 40 reactions. The kelas now calls you by its caption.', { effects: { happiness: 4, reputation: 2 } }),
        o('A few people liked it, and it was fine.', { effects: { happiness: 2 } }),
        o('Nobody reacted. You stared at your phone and put it down.', { effects: { happiness: -2 } }),
      ]),
    ],
  },
  {
    id: 'et-saving', kind: 'choice', stages: ET, weight: 3,
    title: 'Those new shoes',
    text: 'A pair of shoes in a shop window at the mall has been on your mind for weeks. You can afford them if you spend most of your savings.',
    recall: { memory: 'saved-celengan', text: 'You remember the celengan and how good it felt to save.' },
    actions: [
      act('buy', 'Buy the shoes', 70, [
        o('You wore them to school the next day. Three people noticed, and that was all you needed.', { effects: { happiness: 4, looks: 1, reputation: 1 }, money: -150_000 }),
        o('The shoes were a bit too tight, but looked great.', { effects: { happiness: 2, looks: 1 }, money: -150_000 }),
        o('A week later, the sole began to come off. You should have read the reviews.', { effects: { happiness: -2, stress: 2 }, money: -150_000 }),
      ], { open: { condition: { kind: 'money', min: 150_000 }, note: 'Open to you: Rp 150.000 saved' } }),
      act('wait', 'Keep saving a little longer', 80, [
        o('You waited for the sale and bought them for half the price. Patience feels great.', { effects: { happiness: 3, smarts: 1 }, money: -75_000 }),
        o('The shoes sold out. You bought another pair, and they were fine.', { effects: { happiness: 1 }, money: -75_000 }),
        o('The shop raised the price instead. You stopped looking.', { effects: { happiness: -2 } }),
      ], { open: { condition: { kind: 'memory', id: 'saved-celengan' }, note: 'Open to you: you saved in your celengan' } }),
      act('old', 'Keep wearing the old pair', 85, [
        o('You cleaned them with an old toothbrush. They looked almost new.', { effects: { stress: -1, happiness: 1 } }),
        o('They did their job, and nobody said anything.', { effects: { stress: -1 } }),
        o('The sole came off on the way to school. You walked into class like a pirate.', { effects: { happiness: -2, reputation: -1 } }),
      ]),
    ],
  },
  {
    id: 'et-remedial', kind: 'choice', stages: ET, weight: 3, when: [{ kind: 'memory', id: 'copied-pr' }],
    title: 'Remedial',
    text: 'Pak Hadi handed back the ulangan, and your mark is low. Copying other people\'s homework back at SD left some gaps, and this chapter fell right into one.',
    recall: { memory: 'copied-pr', text: 'You remember how little of it you actually learned.' },
    actions: [
      act('study', 'Study the chapter properly this time', 70, [
        o('You went through every page twice, and got a much better mark on the remedial. Pak Hadi called it "a recovery".', { effects: { smarts: 3, stress: 1 } }),
        o('You passed the remedial, just barely.', { effects: { smarts: 2, stress: 2 } }),
        o('You studied the wrong chapter and passed nothing.', { effects: { stress: 4, happiness: -2 } }),
      ]),
      act('ask', 'Ask Pak Hadi to explain it again', 75, [
        o('Pak Hadi was surprised, and stayed after class for twenty minutes. For the first time, the chapter made sense.', { effects: { smarts: 3, reputation: 2 } }),
        o('He explained it, a little sleepily, and you understood about half.', { effects: { smarts: 1 } }),
        o('He was busy, and told you to ask a friend.', { effects: { stress: 1 } }),
      ], { open: { condition: { kind: 'memory', id: 'copied-pr' }, note: 'Open to you: you know what copying cost you' } }),
      act('hope', 'Hope nobody sees your mark', 80, [
        o('Nobody did. Next time you may be luckier.', { effects: { stress: 1 } }),
        o('Your mother saw it on the table and said nothing, which was worse.', { effects: { stress: 3 } }),
        o('A friend read it over your shoulder, loudly.', { effects: { reputation: -2, stress: 3 } }),
      ]),
    ],
  },
  {
    id: 'et-sibling-room', kind: 'choice', stages: ET, weight: 3, cast: { sibling: 'sibling' },
    title: 'Whose side of the room?',
    text: '{sibling} has started leaving things on your side of the room: socks, a bag of chips, and a poster of a band you do not like.',
    actions: [
      act('line', 'Draw a line with masking tape', 65, [
        o('{sibling} saluted the line, and for a week both of you used a very polite door voice.', { effects: { happiness: 2, stress: -1 }, closeness: { sibling: 3 } }),
        o('The line lasted until the first sock crossed it.', { effects: { stress: 1 } }),
        o('{sibling} drew a second line on your side, too.', { effects: { stress: 2 }, closeness: { sibling: -2 } }),
      ]),
      act('talk', 'Talk it over calmly', 70, [
        o('{sibling} said sorry, then you both admitted you hate sharing. You split the shelf evenly.', { effects: { stress: -2 }, closeness: { sibling: 6 } }),
        o('You agreed on three rules and broke two by Sunday.', { effects: { stress: 1 }, closeness: { sibling: 2 } }),
        o('The talk became a fight about something from three years ago.', { effects: { stress: 3 }, closeness: { sibling: -3 } }),
      ]),
      act('treat', 'Buy snacks to make peace', 80, [
        o('{sibling} ate the snacks and the argument was forgotten. A great deal.', { effects: { happiness: 2 }, money: -20_000, closeness: { sibling: 5 } }),
        o('{sibling} ate the snacks, and left the poster up.', { effects: { happiness: 1 }, money: -20_000, closeness: { sibling: 2 } }),
        o('{sibling} ate the snacks and the socks stayed.', { effects: { stress: 1 }, money: -20_000 }),
      ], { open: { condition: { kind: 'money', min: 20_000 }, note: 'Open to you: Rp 20.000 to spare' } }),
    ],
  },
  {
    id: 'et-trip', kind: 'choice', stages: ET, weight: 3, when: [{ kind: 'age', min: 13 }],
    title: 'The study tour to Yogya',
    text: 'The school is organising a study tour to Yogyakarta. The bus leaves at night, the fee is Rp 450.000, and the list says one souvenir per person and no wandering off.',
    actions: [
      act('go', 'Join the tour', 70, [
        o('You saw the sunrise over Borobudur and ate gudeg at midnight. It was the best three days of your school life.', { effects: { happiness: 5, smarts: 1 }, money: -450_000 }),
        o('The bus was cold and the hotel was loud, but the memories were fine.', { effects: { happiness: 3, stress: 1 }, money: -450_000 }),
        o('You fell asleep on the bus and missed most of the temple.', { effects: { happiness: 1 }, money: -450_000 }),
      ], { open: { condition: { kind: 'money', min: 450_000 }, note: 'Open to you: Rp 450.000 for the fee' } }),
      act('ask', 'Ask your parents to help with the fee', 65, [
        o('Your parents gave you half and said you could pay the rest by doing chores. You did, and it felt great.', { effects: { happiness: 3, reputation: 1 } }),
        o('Your parents said maybe next year.', { effects: { happiness: -2 } }),
        o('Your parents said the money was needed for something else. You nodded and did not complain.', { effects: { happiness: -3, stress: 2 } }),
      ]),
      act('stay', 'Stay home and join the next trip', 85, [
        o('You stayed, helped at home and heard all the stories on Monday.', { effects: { happiness: 1, stress: -1 } }),
        o('The house was very quiet. You had a few days to yourself.', { effects: { stress: -1 } }),
        o('You saw the photos of everyone at Prambanan. You said you did not mind.', { effects: { happiness: -3 } }),
      ]),
    ],
  },
  {
    id: 'et-skip-uks', kind: 'choice', stages: ET, weight: 3,
    title: 'The test you did not study for',
    text: 'Matematika ulangan is in the next lesson, and you only opened the book once, upside down. The UKS has a bed and a kind nurse.',
    actions: [
      act('fake', 'Say you feel dizzy and go to the UKS', 55, [
        o('You lay down for half an hour, felt fine, and took the make-up test next week with notes.', { effects: { stress: -2, reputation: -1 } }),
        o('The nurse checked your temperature, found nothing, and let you rest anyway. She gave you a look.', { effects: { stress: 1, reputation: -1 } }),
        o('The nurse saw through it in thirty seconds and called Pak Hadi, who put you in the front row for the test.', { effects: { stress: 4, reputation: -3 } }),
      ]),
      act('try', 'Take the test and do your best', 75, [
        o('You remembered more than you thought. It was not a high mark, but it was yours.', { effects: { smarts: 2, stress: 1 } }),
        o('You answered half, and guessed the rest.', { effects: { smarts: 1, stress: 2 } }),
        o('You left half of the page empty and drew a small cat.', { effects: { stress: 3, happiness: -2 } }),
      ]),
      act('cram', 'Cram for ten minutes in the corridor', 60, [
        o('You memorised the formulas and they stayed in your head. Not cheating, just very well prepared.', { effects: { smarts: 2, stress: 1 } }),
        o('The formulas were right, but the test asked something different.', { effects: { stress: 2 } }),
        o('You were so nervous that the formulas fell out of your head again.', { effects: { stress: 3, happiness: -1 } }),
      ], { open: stat('smarts', 60) }),
    ],
  },
  {
    id: 'et-karnaval', kind: 'choice', stages: ET, weight: 3,
    title: 'The 17 Agustus carnival',
    text: 'The RW is holding a carnival for 17 Agustus. Children are making costumes, someone is renting a drum, and the teenagers are in charge of the parade.',
    recall: { memory: 'lomba-prize', text: 'The older kids remember you from the lomba when you were younger.' },
    actions: [
      act('lead', 'Lead the parade', 60, [
        o('You marched at the front with a flag taller than you. The whole street cheered, and you did not trip.', { effects: { reputation: 4, happiness: 4 } }),
        o('You led, and only marched the wrong way once.', { effects: { reputation: 2, happiness: 2 } }),
        o('Your flag got tangled in a power line. A very patient uncle untied it.', { effects: { reputation: -1, stress: 2 } }),
      ], { open: { condition: { kind: 'memory', id: 'lomba-prize' }, note: 'Open to you: you won at the lomba' } }),
      act('costume', 'Make a costume from old things', 70, [
        o('A cardboard robot with bottle caps. It won best costume, and the prize was a big bag of kerupuk.', { effects: { smarts: 2, happiness: 3, reputation: 2 } }),
        o('Your costume fell apart halfway, but people liked your attitude.', { effects: { happiness: 2 } }),
        o('The glue was not dry. You marched stuck to a very sticky friend.', { effects: { happiness: 1, stress: 1 } }),
      ]),
      act('drum', 'Beat the drum', 65, [
        o('The rhythm drew the entire neighbourhood to their doors. The old ladies clapped on the beat.', { effects: { happiness: 4, reputation: 2 } }),
        o('You kept a steady beat for ten minutes, then your arms gave out.', { effects: { happiness: 2, stress: 1 } }),
        o('You dropped a stick into the gutter and had to fish it out.', { effects: { stress: 1 } }),
      ]),
    ],
  },
  {
    id: 'et-nongkrong', kind: 'choice', stages: ET, weight: 3, cast: { friend: 'friend' }, when: [{ kind: 'age', min: 13 }],
    title: 'Hanging out at the warung',
    text: '{friend} suggests staying at the warung after school with a plastic cup of es teh. The sky is turning orange, and you promised to be home by dusk.',
    actions: [
      act('stay', 'Stay a bit longer', 55, [
        o('You talked about nothing for an hour, then ran home. You made it just as the lights came on, and nobody asked.', { effects: { happiness: 4, stress: -1 }, closeness: { friend: 5 } }),
        o('You stayed an hour and your mother was waiting at the gate.', { effects: { happiness: 2, stress: 3 }, closeness: { friend: 3 } }),
        o('You stayed too long. The street was dark, and you got a lecture and no phone for two days.', { effects: { happiness: -2, stress: 4 }, closeness: { friend: 1 } }),
      ]),
      act('early', 'Leave on time', 85, [
        o('You walked home at dusk and had dinner with everyone. It was warm and quiet.', { effects: { stress: -2, happiness: 1 } }),
        o('You left on time and heard about the funniest bit the next day.', { effects: { stress: -1 }, closeness: { friend: -1 } }),
        o('{friend} said you were no fun. It stung a bit.', { effects: { happiness: -2 }, closeness: { friend: -3 } }),
      ]),
      act('call', 'Call home and ask for another hour', 70, [
        o('Your mother said yes, as long as you sent a message at six. You felt very grown up.', { effects: { happiness: 3, reputation: 1 }, closeness: { friend: 4 } }),
        o('Your mother gave you half an hour.', { effects: { happiness: 1 }, closeness: { friend: 2 } }),
        o('Your mother said "come home now". You went.', { effects: { happiness: -1 } }),
      ], { open: stat('reputation', 60) }),
    ],
  },
]

const earlyTeenNews: EventDef[] = [
  news('early-teen', 'news-et-upacara', 'Standing at upacara', 'The Monday upacara ran long under a hot sun. You made it to the end with a headache and a very sweaty hat.', { effects: { health: -1, stress: 1 } }),
  news('early-teen', 'news-et-jerawat', 'The first jerawat', 'A pimple turned up on your forehead the night before photo day. The whole school had to see it.', { effects: { looks: -1, stress: 2 } }),
  news('early-teen', 'news-et-raise', 'More uang saku', 'Your parents raised your uang saku, since you are older now. You have not told your friends yet.', { effects: { happiness: 3 }, money: 20_000 }),
  news('early-teen', 'news-et-angkot', 'The wrong angkot', 'You got on the wrong angkot and rode to the end of the line. The driver found it very funny and drove you back for free.', { effects: { happiness: 1, stress: 1 } }),
  news('early-teen', 'news-et-bakso', 'The best bakso', 'You found a bakso cart near the school that sells the best meatballs in town. You now know the owner by name.', { effects: { happiness: 3 } }),
  news('early-teen', 'news-et-photo', 'Class photo day', 'The whole kelas lined up for the class photo. Someone made bunny ears behind you, and it is now framed in the hall.', { effects: { happiness: 2, reputation: 1 } }),
]

export const childhood: EventDef[] = [...child, ...childNews, ...earlyTeen, ...earlyTeenNews]
