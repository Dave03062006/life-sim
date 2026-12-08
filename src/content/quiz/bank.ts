import type { QuizQuestion, QuizSubject } from './types'

// The right answer is listed first; questionsFor shuffles the choices before they are shown.
const q = (id: string, subject: QuizSubject, level: QuizQuestion['level'], prompt: string, right: string, ...wrong: [string, string, string]): QuizQuestion => ({
  id, subject, level, prompt, choices: [right, ...wrong], answer: 0,
})

export const QUESTIONS: QuizQuestion[] = [
  q('maths-linear', 'maths', 'sma', 'If 2x + 3 = 11, what is x?', '4', '3', '5', '7'),
  q('maths-derivative', 'maths', 'sma', 'What is the derivative of x²?', '2x', 'x', 'x³', '2'),
  q('maths-log', 'maths', 'sma', 'What is log₁₀ 1000?', '3', '10', '100', '4'),
  q('maths-triangle', 'maths', 'sma', 'The angles of a triangle add up to?', '180°', '90°', '270°', '360°'),
  q('maths-sqrt', 'maths', 'sma', 'What is √144?', '12', '14', '11', '16'),
  q('maths-power', 'maths', 'sma', 'What is 2⁵?', '32', '16', '25', '64'),
  q('maths-sine', 'maths', 'sma', 'What is sin 90°?', '1', '0', '0.5', '−1'),
  q('maths-slope', 'maths', 'sma', 'What is the slope of y = 3x + 2?', '3', '2', '5', '1/3'),

  q('science-sodium', 'science', 'sma', 'What is the chemical symbol for sodium?', 'Na', 'So', 'S', 'Sd'),
  q('science-mitochondria', 'science', 'sma', 'Which part of a cell releases energy from food?', 'Mitochondria', 'Nucleus', 'Cell wall', 'Vacuole'),
  q('science-newton', 'science', 'sma', 'What is the SI unit of force?', 'Newton', 'Joule', 'Watt', 'Pascal'),
  q('science-ph', 'science', 'sma', 'What is the pH of pure water at 25 °C?', '7', '0', '1', '14'),
  q('science-photosynthesis', 'science', 'sma', 'Which gas do plants take in for photosynthesis?', 'Carbon dioxide', 'Oxygen', 'Nitrogen', 'Helium'),
  q('science-mercury', 'science', 'sma', 'Which planet is closest to the Sun?', 'Mercury', 'Venus', 'Mars', 'Earth'),
  q('science-carbon', 'science', 'sma', 'What is the atomic number of carbon?', '6', '4', '8', '12'),
  q('science-light', 'science', 'sma', 'About how fast does light travel?', 'About 300 thousand km/s', '3 thousand km/s', '30 thousand km/s', '30 km/s'),

  q('english-went', 'english', 'sma', 'What is the past tense of “go”?', 'went', 'goed', 'gone', 'going'),
  q('english-goes', 'english', 'sma', '“She ___ to school every day.”', 'goes', 'go', 'going', 'gone'),
  q('english-stingy', 'english', 'sma', 'What is the opposite of “generous”?', 'stingy', 'kind', 'wealthy', 'brave'),
  q('english-children', 'english', 'sma', 'What is the plural of “child”?', 'children', 'childs', 'childes', 'childen'),
  q('english-adverb', 'english', 'sma', 'Which word is an adverb?', 'happily', 'happy', 'happiness', 'unhappy'),
  q('english-since', 'english', 'sma', '“I have lived here ___ 2010.”', 'since', 'for', 'during', 'at'),
  q('english-enormous', 'english', 'sma', 'Which word means the same as “huge”?', 'enormous', 'tiny', 'narrow', 'quiet'),
  q('english-were', 'english', 'sma', '“If I ___ rich, I would travel.”', 'were', 'am', 'be', 'been'),

  q('indonesia-independence', 'indonesia', 'sma', 'When did Indonesia proclaim independence?', '17 August 1945', '17 August 1949', '1 June 1945', '28 October 1928'),
  q('indonesia-youth-pledge', 'indonesia', 'sma', 'In which year was the Youth Pledge made?', '1928', '1908', '1945', '1966'),
  q('indonesia-motto', 'indonesia', 'sma', 'What does “Bhinneka Tunggal Ika” mean?', 'Unity in diversity', 'Freedom or death', 'Work and pray', 'Land and water'),
  q('indonesia-pancasila', 'indonesia', 'sma', 'How many principles does Pancasila have?', '5', '4', '6', '7'),
  q('indonesia-borobudur', 'indonesia', 'sma', 'Borobudur temple is in which province?', 'Central Java', 'East Java', 'Bali', 'West Java'),
  q('indonesia-rupiah', 'indonesia', 'sma', 'What is Indonesia’s currency?', 'Rupiah', 'Ringgit', 'Baht', 'Peso'),
  q('indonesia-borneo', 'indonesia', 'sma', 'Which island do Indonesia, Malaysia and Brunei share?', 'Borneo', 'Sumatra', 'Sulawesi', 'Java'),
  q('indonesia-komodo', 'indonesia', 'sma', 'Wild Komodo dragons live in which province?', 'East Nusa Tenggara', 'Bali', 'West Java', 'Riau'),
  q('indonesia-bandung', 'indonesia', 'sma', 'Which city hosted the 1955 Asian–African Conference?', 'Bandung', 'Jakarta', 'Surabaya', 'Medan'),
  q('indonesia-puncak-jaya', 'indonesia', 'sma', 'What is Indonesia’s highest mountain?', 'Puncak Jaya', 'Rinjani', 'Semeru', 'Kerinci'),

  // Primary and junior-high basics. Sources: Indonesian national curriculum (Kurikulum Merdeka) SD/SMP maths, IPA, English and civics;
  // the flag and emblem per Law 24/2009; the anthem and 17 August per the 1945 proclamation.
  q('maths-seven-eight', 'maths', 'sd', 'What is 7 × 8?', '56', '54', '49', '63'),
  q('maths-take-away', 'maths', 'sd', 'What is 100 − 37?', '63', '67', '73', '53'),
  q('maths-minutes', 'maths', 'sd', 'How many minutes are in one hour?', '60', '30', '100', '120'),
  q('maths-percent', 'maths', 'smp', 'What is 10% of 250?', '25', '2.5', '50', '10'),
  q('maths-rectangle', 'maths', 'smp', 'A rectangle is 6 cm by 4 cm. What is its area?', '24 cm²', '10 cm²', '20 cm²', '48 cm²'),
  q('maths-square-perimeter', 'maths', 'smp', 'A square has sides of 5 cm. What is its perimeter?', '20 cm', '25 cm', '10 cm', '15 cm'),
  q('maths-prime', 'maths', 'smp', 'Which of these is a prime number?', '7', '9', '15', '21'),
  q('science-freezing', 'science', 'sd', 'At what temperature does water freeze?', '0 °C', '10 °C', '100 °C', '−10 °C'),
  q('science-roots', 'science', 'sd', 'Which part of a plant takes in water from the soil?', 'Roots', 'Leaves', 'Flowers', 'Fruit'),
  q('science-boiling', 'science', 'smp', 'At sea level, water boils at?', '100 °C', '50 °C', '90 °C', '212 °C'),
  q('science-heart', 'science', 'smp', 'Which organ pumps blood around the body?', 'Heart', 'Lungs', 'Liver', 'Stomach'),
  q('science-oxygen', 'science', 'smp', 'Which gas do we breathe in to stay alive?', 'Oxygen', 'Helium', 'Hydrogen', 'Neon'),
  q('english-cats', 'english', 'sd', 'What is the plural of “cat”?', 'cats', 'cates', 'cat’s', 'cati'),
  q('english-cold', 'english', 'sd', 'What is the opposite of “hot”?', 'cold', 'warm', 'wet', 'tall'),
  q('english-ate', 'english', 'smp', 'What is the past tense of “eat”?', 'ate', 'eated', 'eaten', 'eats'),
  q('english-mice', 'english', 'smp', 'What is the plural of “mouse” (the animal)?', 'mice', 'mouses', 'mices', 'mouse'),
  q('indonesia-flag', 'indonesia', 'sd', 'What are the two colours of the Indonesian flag?', 'Red and white', 'Red and blue', 'White and green', 'Red and yellow'),
  q('indonesia-garuda', 'indonesia', 'sd', 'Which mythical bird is on Indonesia’s national emblem?', 'Garuda', 'Phoenix', 'Cenderawasih', 'Eagle of Java'),
  q('indonesia-anthem', 'indonesia', 'smp', 'What is the name of Indonesia’s national anthem?', 'Indonesia Raya', 'Garuda Pancasila', 'Tanah Airku', 'Halo-Halo Bandung'),
  q('indonesia-august', 'indonesia', 'smp', 'Which day is Indonesia’s Independence Day?', '17 August', '28 October', '1 June', '2 May'),

  q('general-leap-year', 'general', 'smp', 'How many days are in a leap year?', '366', '365', '364', '367'),
  q('general-pacific', 'general', 'smp', 'Which is the largest ocean?', 'Pacific', 'Atlantic', 'Indian', 'Arctic'),
  q('general-blue-whale', 'general', 'smp', 'Which is the largest animal alive?', 'Blue whale', 'African elephant', 'Giraffe', 'Whale shark'),
  q('general-green', 'general', 'sd', 'Blue and yellow paint mix to make?', 'Green', 'Purple', 'Orange', 'Brown'),
  q('general-tokyo', 'general', 'smp', 'What is the capital of Japan?', 'Tokyo', 'Osaka', 'Kyoto', 'Seoul'),
  q('general-hexagon', 'general', 'sd', 'How many sides does a hexagon have?', '6', '5', '7', '8'),
  q('general-cheetah', 'general', 'smp', 'Which is the fastest land animal?', 'Cheetah', 'Lion', 'Horse', 'Elephant'),
  q('general-hours', 'general', 'sd', 'How many hours are in a day?', '24', '12', '20', '60'),

  q('chat-lunch', 'chat', 'smp', 'Someone new sits next to you at lunch. What do you say?', 'Hi! Glad you joined us. What’s your name?', 'That seat is for my bag.', 'Do you like staplers?', 'Eat quietly, please.'),
  q('chat-drawing', 'chat', 'smp', 'A classmate shows you a drawing. What do you say?', 'I love the colours! How long did it take?', 'Mine would be better.', 'Is it upside down?', 'I had rice for breakfast.'),
  q('chat-failed-test', 'chat', 'smp', 'A friend failed a test. What do you say?', 'That’s tough. Want to study together next time?', 'Ha, I passed.', 'Tests are for robots.', 'What time is it?'),
  q('chat-door', 'chat', 'smp', 'Someone holds the door for you. What do you say?', 'Thanks, that’s kind of you!', 'Took you long enough.', 'Doors are overrated.', 'I prefer windows.'),
  q('chat-bump', 'chat', 'smp', 'You bump into someone in the hallway. What do you say?', 'Oh, sorry! Are you okay?', 'Watch where you’re going.', 'Nice shoes. Bye.', 'Hallways are too narrow.'),
  q('chat-neighbour', 'chat', 'smp', 'A new neighbour says hello. What do you say?', 'Hello, welcome! I live next door.', 'Who are you?', 'Please keep the noise down.', 'I collect bottle caps.'),
  q('chat-club', 'chat', 'smp', 'A friend got into their favourite club. What do you say?', 'Congratulations! You worked hard for that.', 'I could have got in too.', 'Clubs are boring.', 'Have you seen my pen?'),
  q('chat-nervous', 'chat', 'smp', 'A friend is nervous before a show. What do you say?', 'You’ve practised a lot. You’ll do great!', 'Everyone will be watching you.', 'Just don’t mess up.', 'I’m hungry.'),
  q('chat-missed-goal', 'chat', 'smp', 'A teammate misses a shot in futsal. What do you say?', 'Unlucky! The next one’s yours.', 'You should have passed to me.', 'Is it lunch yet?', 'Goals are too small anyway.'),
  q('chat-book', 'chat', 'smp', 'A friend lends you a book. What do you say?', 'Thank you! I’ll take good care of it.', 'I’ll probably lose it.', 'Is that all you have?', 'Books smell funny.'),
  q('chat-directions', 'chat', 'smp', 'Someone asks you the way, but you don’t know. What do you say?', 'Sorry, I’m not sure. Let’s ask at the shop.', 'Figure it out yourself.', 'Just keep walking left.', 'I like turtles.'),
  q('chat-birthday', 'chat', 'smp', 'It’s a classmate’s birthday. What do you say?', 'Happy birthday! Hope you have a great day.', 'So you’re old now?', 'I forgot. Whatever.', 'Birthdays are just Tuesdays.'),
  q('chat-pen', 'chat', 'sd', 'You borrowed a friend’s pen. What do you do when you’re done?', 'Give it back and say thank you.', 'Keep it in your bag.', 'Pretend it was always yours.', 'Put it on the floor.'),
  q('chat-sad', 'chat', 'smp', 'A friend looks sad at break time. What do you say?', 'You seem down. Want to talk, or just sit together?', 'Cheer up, it’s nothing.', 'Don’t cry, it’s annoying.', 'Look, a pigeon.'),
  q('chat-shy', 'chat', 'smp', 'In a group project, one teammate hasn’t spoken yet. What do you say?', 'What do you think? I’d like to hear your idea.', 'We’ll just do it without you.', 'You can carry the bags.', 'Shh, I’m talking.'),
  q('chat-late', 'chat', 'smp', 'You arrive late to meet a friend. What do you say?', 'Sorry I’m late. Thanks for waiting!', 'Why are you early?', 'Time is fake.', 'You should have come later too.'),
  q('chat-gift', 'chat', 'smp', 'A friend gives you a gift you don’t really like. What do you say?', 'Thank you, it was kind of you to think of me.', 'I would never use this.', 'Do you have the receipt?', 'My cousin has a better one.'),
  q('chat-left-out', 'chat', 'sd', 'A classmate is standing alone while others play. What do you do?', 'Ask them to join the game.', 'Walk past quickly.', 'Laugh at them.', 'Take the ball and leave.'),
  q('chat-bags', 'chat', 'smp', 'An older neighbour is carrying heavy shopping bags. What do you say?', 'May I help you carry those?', 'Those look heavy.', 'You should have gone earlier.', 'Do you have a cat?'),
  q('chat-dont-know', 'chat', 'smp', 'The teacher asks something you don’t understand. What do you say?', 'Sorry, could you explain that once more?', 'That’s a silly question.', 'I wasn’t listening and I don’t care.', 'Can we have a snack instead?'),

  // Maths added in Task 6; each answer was worked out by hand and checked again.
  q('maths-six-nine', 'maths', 'sd', 'What is 9 × 6?', '54', '56', '45', '63'),
  q('maths-fifteen-plus', 'maths', 'sd', 'What is 15 + 27?', '42', '32', '41', '52'),
  q('maths-thousand', 'maths', 'sd', 'What is 1,000 − 250?', '750', '800', '650', '850'),
  q('maths-divide', 'maths', 'sd', 'What is 48 ÷ 6?', '8', '6', '7', '9'),
  q('maths-half', 'maths', 'sd', 'What is half of 90?', '45', '40', '50', '35'),
  q('maths-dozen', 'maths', 'sd', 'Three boxes hold 12 eggs each. How many eggs in all?', '36', '33', '39', '24'),
  q('maths-snacks', 'maths', 'sd', 'A banana costs Rp 5.000 and a pastry costs Rp 2.500. What do they cost together?', 'Rp 7.500', 'Rp 7.000', 'Rp 8.500', 'Rp 6.500'),
  q('maths-twelve-squared', 'maths', 'sd', 'What is 12 × 12?', '144', '124', '122', '132'),
  q('maths-three-quarters', 'maths', 'smp', 'What is 3/4 written as a percentage?', '75%', '34%', '25%', '60%'),
  q('maths-fifteen-percent', 'maths', 'smp', 'What is 15% of 200?', '30', '15', '3', '20'),
  q('maths-average', 'maths', 'smp', 'What is the average of 4, 8 and 12?', '8', '6', '12', '24'),
  q('maths-triangle-area', 'maths', 'smp', 'A triangle has a base of 10 cm and a height of 6 cm. What is its area?', '30 cm²', '60 cm²', '16 cm²', '36 cm²'),
  q('maths-fractions', 'maths', 'smp', 'What is 2/5 + 1/5?', '3/5', '3/10', '3/25', '2/5'),
  q('maths-negative', 'maths', 'smp', 'What is −5 + 12?', '7', '−7', '17', '5'),
  q('maths-three-x', 'maths', 'smp', 'If 3x = 21, what is x?', '7', '18', '63', '24'),
  q('maths-circle', 'maths', 'smp', 'A circle has radius 7 cm. Using π = 22/7, what is its circumference?', '44 cm', '22 cm', '154 cm', '49 cm'),
  q('maths-speed', 'maths', 'smp', 'A bus travels 60 km in 2 hours at a steady speed. What is its speed?', '30 km/h', '120 km/h', '58 km/h', '15 km/h'),
  q('maths-quadratic', 'maths', 'sma', 'What are the solutions of x² − 5x + 6 = 0?', '2 and 3', '−2 and −3', '1 and 6', '−1 and 6'),
  q('maths-log-two', 'maths', 'sma', 'What is log₂ 8?', '3', '2', '4', '8'),
  q('maths-hexagon-angles', 'maths', 'sma', 'What do the interior angles of a hexagon add up to?', '720°', '540°', '360°', '900°'),
  q('maths-cosine', 'maths', 'sma', 'What is cos 0°?', '1', '0', '−1', '0.5'),
  q('maths-integral', 'maths', 'sma', 'What is the integral of 2x?', 'x² + C', '2 + C', 'x + C', '2x² + C'),
  q('maths-factorial', 'maths', 'sma', 'What is 4! (four factorial)?', '24', '12', '16', '10'),
  q('maths-distance', 'maths', 'sma', 'What is the distance between the points (0, 0) and (3, 4)?', '5', '7', '12', '25'),
  q('maths-sum-ten', 'maths', 'sma', 'What is 1 + 2 + 3 + … + 10?', '55', '50', '45', '66'),
  q('maths-derivative-three', 'maths', 'sma', 'What is the derivative of 3x²?', '6x', '3x', '6x²', '3x²'),

  // Science added in Task 6. Each carries its source on the line above.
  // https://science.nasa.gov/solar-system/planets/
  q('science-eight-planets', 'science', 'sd', 'How many planets orbit our Sun?', '8', '9', '7', '10'),
  // https://en.wikipedia.org/wiki/Mammal
  q('science-mammal', 'science', 'sd', 'Which of these animals is a mammal?', 'Dolphin', 'Shark', 'Crocodile', 'Frog'),
  // https://science.nasa.gov/sun/
  q('science-sun-star', 'science', 'sd', 'What is the Sun?', 'A star', 'A planet', 'A moon', 'A comet'),
  // https://en.wikipedia.org/wiki/Water_vapor
  q('science-vapour', 'science', 'sd', 'What do we call water in its gas form?', 'Water vapour', 'Ice', 'Snow', 'Dew'),
  // https://en.wikipedia.org/wiki/Insect
  q('science-insect-legs', 'science', 'sd', 'How many legs does an insect have?', '6', '4', '8', '10'),
  // https://en.wikipedia.org/wiki/Magnet
  q('science-magnet', 'science', 'sd', 'A magnet attracts which of these?', 'An iron nail', 'A wooden spoon', 'A glass marble', 'A rubber band'),
  // https://science.nasa.gov/jupiter/
  q('science-jupiter', 'science', 'sd', 'Which is the biggest planet in our solar system?', 'Jupiter', 'Saturn', 'Earth', 'Neptune'),
  // https://en.wikipedia.org/wiki/Water
  q('science-water-formula', 'science', 'smp', 'What is the chemical formula of water?', 'H₂O', 'CO₂', 'O₂', 'NaCl'),
  // https://en.wikipedia.org/wiki/Atmosphere_of_Earth
  q('science-nitrogen', 'science', 'smp', 'Which gas makes up most of Earth’s air?', 'Nitrogen', 'Oxygen', 'Carbon dioxide', 'Hydrogen'),
  // https://en.wikipedia.org/wiki/Cell_wall
  q('science-cell-wall', 'science', 'smp', 'Which part do plant cells have that animal cells do not?', 'Cell wall', 'Nucleus', 'Cell membrane', 'Cytoplasm'),
  // https://en.wikipedia.org/wiki/Human_skeleton
  q('science-bones', 'science', 'smp', 'About how many bones does an adult human have?', '206', '106', '306', '256'),
  // https://en.wikipedia.org/wiki/Liquid
  q('science-liquid', 'science', 'smp', 'Which state of matter has a fixed volume but takes the shape of its container?', 'Liquid', 'Solid', 'Gas', 'Plasma'),
  // https://en.wikipedia.org/wiki/Earth%27s_rotation
  q('science-day-night', 'science', 'smp', 'What causes day and night on Earth?', 'Earth spinning on its axis', 'Earth orbiting the Sun', 'The Moon blocking the Sun', 'Clouds moving around'),
  // https://en.wikipedia.org/wiki/Red_blood_cell
  q('science-red-cells', 'science', 'smp', 'Which blood cells carry oxygen around the body?', 'Red blood cells', 'White blood cells', 'Platelets', 'Nerve cells'),
  // https://en.wikipedia.org/wiki/Photosynthesis
  q('science-release-oxygen', 'science', 'smp', 'Which gas do plants release during photosynthesis?', 'Oxygen', 'Carbon dioxide', 'Nitrogen', 'Methane'),
  // https://en.wikipedia.org/wiki/Gold
  q('science-gold', 'science', 'sma', 'What is the chemical symbol for gold?', 'Au', 'Ag', 'Go', 'Gd'),
  // https://en.wikipedia.org/wiki/DNA
  q('science-dna', 'science', 'sma', 'What does DNA stand for?', 'Deoxyribonucleic acid', 'Dioxygen nucleic acid', 'Dynamic nitrogen acid', 'Dextro-nuclear amino'),
  // https://en.wikipedia.org/wiki/Standard_gravity
  q('science-gravity', 'science', 'sma', 'What is the standard acceleration due to gravity on Earth?', 'About 9.8 m/s²', 'About 1.6 m/s²', 'About 98 m/s²', 'About 0.98 m/s²'),
  // https://en.wikipedia.org/wiki/Ohm%27s_law
  q('science-ohm', 'science', 'sma', 'According to Ohm’s law, voltage (V) equals?', 'Current × resistance', 'Current ÷ resistance', 'Current + resistance', 'Resistance ÷ current'),
  // https://en.wikipedia.org/wiki/Electron
  q('science-electron', 'science', 'sma', 'Which particle in an atom has a negative charge?', 'Electron', 'Proton', 'Neutron', 'Nucleus'),
  // https://en.wikipedia.org/wiki/Sodium_chloride
  q('science-salt', 'science', 'sma', 'What is the chemical formula of table salt?', 'NaCl', 'KCl', 'NaOH', 'CaCO₃'),
  // https://en.wikipedia.org/wiki/Chloroplast
  q('science-chloroplast', 'science', 'sma', 'In which part of a plant cell does photosynthesis happen?', 'Chloroplast', 'Mitochondrion', 'Ribosome', 'Vacuole'),
  // https://en.wikipedia.org/wiki/Hertz
  q('science-hertz', 'science', 'sma', 'What is the SI unit of frequency?', 'Hertz', 'Decibel', 'Ohm', 'Tesla'),

  // English added in Task 6. Grammar and vocabulary per https://dictionary.cambridge.org/grammar/british-grammar/ and https://dictionary.cambridge.org/
  q('english-boxes', 'english', 'sd', 'What is the plural of “box”?', 'boxes', 'boxs', 'boxen', 'boxies'),
  q('english-small', 'english', 'sd', 'What is the opposite of “big”?', 'small', 'tall', 'heavy', 'fast'),
  q('english-am', 'english', 'sd', '“I ___ a student.”', 'am', 'is', 'are', 'be'),
  q('english-babies', 'english', 'sd', 'What is the plural of “baby”?', 'babies', 'babys', 'babyes', 'babie'),
  q('english-theyre', 'english', 'smp', '“___ going to the market.”', 'They’re', 'Their', 'There', 'Them'),
  q('english-bought', 'english', 'smp', 'What is the past tense of “buy”?', 'bought', 'buyed', 'boughten', 'buyt'),
  q('english-start', 'english', 'smp', 'Which word means the same as “begin”?', 'start', 'end', 'stop', 'pause'),
  q('english-better', 'english', 'smp', 'What is the comparative form of “good”?', 'better', 'gooder', 'more good', 'best'),
  q('english-doesnt', 'english', 'smp', '“He doesn’t ___ coffee.”', 'like', 'likes', 'liking', 'liked'),
  q('english-modern', 'english', 'smp', 'What is the opposite of “ancient”?', 'modern', 'old', 'huge', 'quiet'),
  q('english-two-brothers', 'english', 'smp', 'Which sentence is correct?', 'She has two brothers.', 'She have two brothers.', 'She haves two brothers.', 'She having two brothers.'),
  q('english-which', 'english', 'sma', '“The book ___ I borrowed was great.”', 'that', 'who', 'whose', 'whom'),
  q('english-had-started', 'english', 'sma', '“By the time we arrived, the film ___.”', 'had started', 'has started', 'starts', 'was start'),
  q('english-reluctant', 'english', 'sma', 'What does “reluctant” mean?', 'Unwilling', 'Eager', 'Tired', 'Careless'),
  q('english-scarce', 'english', 'sma', 'Which word means the same as “scarce”?', 'rare', 'plentiful', 'bright', 'rough'),
  q('english-good-at', 'english', 'sma', '“She is good ___ drawing.”', 'at', 'in', 'on', 'with'),
  q('english-shrink', 'english', 'sma', 'What is the opposite of “expand”?', 'shrink', 'grow', 'stretch', 'widen'),
  q('english-written', 'english', 'sma', 'What is the past participle of “write”?', 'written', 'wrote', 'writed', 'writing'),
  q('english-simile', 'english', 'sma', 'Which of these is a simile?', 'as brave as a lion', 'Time is money', 'The wind whispered', 'I’m so hungry I could eat a horse'),

  // Indonesia added in Task 6. Each carries its source on the line above.
  // https://en.wikipedia.org/wiki/Lake_Toba
  q('indonesia-toba', 'indonesia', 'sd', 'Lake Toba, one of the largest lakes in Southeast Asia, is on which island?', 'Sumatra', 'Java', 'Bali', 'Sulawesi'),
  // https://en.wikipedia.org/wiki/Orangutan
  q('indonesia-orangutan', 'indonesia', 'sd', 'Wild orangutans live on Sumatra and which other Indonesian island?', 'Borneo', 'Java', 'Bali', 'Lombok'),
  // https://ich.unesco.org/en/RL/indonesian-batik-00170
  q('indonesia-batik', 'indonesia', 'sd', 'How is traditional batik cloth patterned?', 'With wax and dye', 'With paint sprayed from a can', 'With a printing press', 'With glitter glue'),
  // https://ich.unesco.org/en/RL/angklung-in-indonesia-00393
  q('indonesia-angklung', 'indonesia', 'sd', 'The angklung, a shaken musical instrument, is made mostly of?', 'Bamboo', 'Iron', 'Glass', 'Plastic'),
  // https://en.wikipedia.org/wiki/Gamelan
  q('indonesia-gamelan', 'indonesia', 'sd', 'What is a gamelan?', 'A traditional music ensemble', 'A kind of boat', 'A dance mask', 'A rice dish'),
  // https://ich.unesco.org/en/RL/wayang-puppet-theatre-00063
  q('indonesia-wayang', 'indonesia', 'sd', 'Wayang kulit is a traditional show that uses?', 'Leather shadow puppets', 'Live horses', 'Fireworks', 'Paper boats'),
  // https://en.wikipedia.org/wiki/Rendang
  q('indonesia-rendang', 'indonesia', 'sd', 'The dish rendang comes originally from which region?', 'West Sumatra', 'Bali', 'Papua', 'Maluku'),
  // https://kbbi.kemdikbud.go.id/
  q('indonesia-selamat-pagi', 'indonesia', 'sd', 'What does “Selamat pagi” mean?', 'Good morning', 'Good night', 'Goodbye', 'Thank you'),
  q('indonesia-terima-kasih', 'indonesia', 'sd', 'What does “Terima kasih” mean?', 'Thank you', 'Excuse me', 'You’re welcome', 'See you later'),
  q('indonesia-lima', 'indonesia', 'sd', 'In Bahasa Indonesia, what number is “lima”?', '5', '4', '6', '10'),
  q('indonesia-kucing', 'indonesia', 'sd', 'What animal is a “kucing”?', 'A cat', 'A dog', 'A bird', 'A fish'),
  // https://www.bmkg.go.id/iklim/
  q('indonesia-seasons', 'indonesia', 'sd', 'Which two seasons does most of Indonesia have?', 'Dry and rainy', 'Spring and autumn', 'Snowy and sunny', 'Windy and foggy'),
  // https://en.wikipedia.org/wiki/Sunda_Strait
  q('indonesia-sunda-strait', 'indonesia', 'smp', 'Which strait separates Java from Sumatra?', 'Sunda Strait', 'Malacca Strait', 'Lombok Strait', 'Makassar Strait'),
  // https://en.wikipedia.org/wiki/List_of_countries_and_territories_crossed_by_the_equator
  q('indonesia-equator', 'indonesia', 'smp', 'Which imaginary line crosses Indonesia, including Sumatra and Kalimantan?', 'The equator', 'The Tropic of Cancer', 'The Arctic Circle', 'The prime meridian'),
  // https://en.wikipedia.org/wiki/1815_eruption_of_Mount_Tambora
  q('indonesia-tambora', 'indonesia', 'smp', 'Which Indonesian volcano had the largest eruption in recorded history, in 1815?', 'Tambora', 'Merapi', 'Bromo', 'Sinabung'),
  // https://en.wikipedia.org/wiki/Dutch_East_Indies
  q('indonesia-dutch', 'indonesia', 'smp', 'Which European country ruled most of Indonesia before 1942?', 'The Netherlands', 'Portugal', 'Spain', 'Italy'),
  // https://en.wikipedia.org/wiki/Raja_Ampat_Islands
  q('indonesia-raja-ampat', 'indonesia', 'smp', 'Raja Ampat, famous for coral reefs, is in which part of Indonesia?', 'Papua', 'Sumatra', 'Java', 'Bali'),
  // https://kbbi.kemdikbud.go.id/
  q('indonesia-besok', 'indonesia', 'smp', 'What does “besok” mean?', 'Tomorrow', 'Yesterday', 'Today', 'Last week'),
  q('indonesia-sampai-jumpa', 'indonesia', 'smp', 'What does “Sampai jumpa” mean?', 'See you later', 'Thank you', 'Excuse me', 'Good morning'),
  // https://en.wikipedia.org/wiki/Youth_Pledge
  q('indonesia-youth-language', 'indonesia', 'sma', 'The 1928 Youth Pledge named which language as the language of unity?', 'Indonesian', 'Dutch', 'Javanese', 'English'),
  // https://en.wikipedia.org/wiki/Proclamation_of_Indonesian_Independence
  q('indonesia-proclaimed-by', 'indonesia', 'sma', 'Who read out the Proclamation of Independence in 1945, with Mohammad Hatta?', 'Sukarno', 'Sutan Sjahrir', 'Ki Hajar Dewantara', 'Diponegoro'),
  // https://en.wikipedia.org/wiki/Indonesian_National_Revolution
  q('indonesia-sovereignty', 'indonesia', 'sma', 'In which year did the Netherlands formally transfer sovereignty to Indonesia?', '1949', '1945', '1955', '1960'),
  // https://en.wikipedia.org/wiki/Wallace_Line
  q('indonesia-wallace', 'indonesia', 'sma', 'The Wallace Line separates the animals of Asia from those of which region?', 'Australasia', 'Africa', 'South America', 'Europe'),
  // https://en.wikipedia.org/wiki/Ring_of_Fire
  q('indonesia-ring-of-fire', 'indonesia', 'sma', 'Indonesia has many volcanoes because it lies on the Pacific?', 'Ring of Fire', 'Trade Winds', 'Great Barrier', 'Date Line'),
  // https://en.wikipedia.org/wiki/Majapahit
  q('indonesia-majapahit', 'indonesia', 'sma', 'The Majapahit empire was centred on which island?', 'Java', 'Borneo', 'Sulawesi', 'Timor'),
  // https://en.wikipedia.org/wiki/Srivijaya
  q('indonesia-srivijaya', 'indonesia', 'sma', 'The Srivijaya trading empire was centred on which island?', 'Sumatra', 'Java', 'Bali', 'Flores'),
  // https://en.wikipedia.org/wiki/Indonesia
  q('indonesia-archipelago', 'indonesia', 'sma', 'Indonesia is the world’s largest what?', 'Archipelagic country', 'Desert nation', 'Landlocked country', 'Peninsula'),
  // https://kbbi.kemdikbud.go.id/
  q('indonesia-perpustakaan', 'indonesia', 'sma', 'Which Indonesian word means “library”?', 'perpustakaan', 'toko', 'kantin', 'lapangan'),
  // https://kbbi.kemdikbud.go.id/entri/apotek
  q('indonesia-apotek', 'indonesia', 'sma', 'Which is the standard (baku) spelling according to the KBBI?', 'apotek', 'apotik', 'apotec', 'appotek'),
  // https://kbbi.kemdikbud.go.id/entri/anak-anak
  q('indonesia-anak-anak', 'indonesia', 'sma', 'How is the plural of “anak” (child) usually written in Indonesian?', 'anak-anak', 'anakan', 'anak anak anak', 'ber-anak'),

  // General knowledge added in Task 6. Each carries its source on the line above.
  // https://en.wikipedia.org/wiki/Triangle
  q('general-triangle', 'general', 'sd', 'How many sides does a triangle have?', '3', '4', '5', '2'),
  // https://en.wikipedia.org/wiki/Honey
  q('general-honey', 'general', 'sd', 'Which insect makes honey?', 'Bee', 'Ant', 'Mosquito', 'Beetle'),
  // https://en.wikipedia.org/wiki/Week
  q('general-week', 'general', 'sd', 'How many days are in a week?', '7', '5', '6', '10'),
  // https://en.wikipedia.org/wiki/Month
  q('general-months', 'general', 'sd', 'How many months are in a year?', '12', '10', '11', '13'),
  // https://en.wikipedia.org/wiki/Canberra
  q('general-canberra', 'general', 'smp', 'What is the capital of Australia?', 'Canberra', 'Sydney', 'Melbourne', 'Perth'),
  // https://en.wikipedia.org/wiki/Mount_Everest
  q('general-everest', 'general', 'smp', 'Which is the highest mountain above sea level?', 'Mount Everest', 'Mount Fuji', 'Mount Kilimanjaro', 'Mont Blanc'),
  // https://science.nasa.gov/mars/
  q('general-red-planet', 'general', 'smp', 'Which planet is called the Red Planet?', 'Mars', 'Venus', 'Jupiter', 'Mercury'),
  // https://en.wikipedia.org/wiki/Asia
  q('general-asia', 'general', 'smp', 'Which is the largest continent by area?', 'Asia', 'Africa', 'North America', 'Europe'),
  // https://en.wikipedia.org/wiki/Mona_Lisa
  q('general-mona-lisa', 'general', 'smp', 'Who painted the Mona Lisa?', 'Leonardo da Vinci', 'Vincent van Gogh', 'Pablo Picasso', 'Claude Monet'),
  // https://en.wikipedia.org/wiki/Association_football
  q('general-football', 'general', 'smp', 'How many players from one team are on the pitch in a football match?', '11', '9', '10', '12'),
  // https://olympics.com/ioc/olympic-rings
  q('general-olympic-rings', 'general', 'smp', 'How many rings are in the Olympic symbol?', '5', '4', '6', '7'),
  // https://en.wikipedia.org/wiki/Kuala_Lumpur
  q('general-kuala-lumpur', 'general', 'smp', 'What is the capital of Malaysia?', 'Kuala Lumpur', 'Bangkok', 'Manila', 'Hanoi'),
  // https://en.wikipedia.org/wiki/Japanese_yen
  q('general-yen', 'general', 'smp', 'What is the currency of Japan?', 'Yen', 'Won', 'Yuan', 'Baht'),
  // https://www.nasa.gov/mission/apollo-11/
  q('general-apollo', 'general', 'sma', 'In which year did humans first land on the Moon?', '1969', '1959', '1975', '1981'),
  // https://en.wikipedia.org/wiki/World_War_II
  q('general-ww2-end', 'general', 'sma', 'In which year did the Second World War end?', '1945', '1939', '1950', '1918'),
  // https://en.wikipedia.org/wiki/Romeo_and_Juliet
  q('general-romeo', 'general', 'sma', 'Who wrote the play “Romeo and Juliet”?', 'William Shakespeare', 'Charles Dickens', 'Jane Austen', 'Mark Twain'),
  // https://en.wikipedia.org/wiki/Mariana_Trench
  q('general-mariana', 'general', 'sma', 'Which is the deepest known part of the world’s oceans?', 'Mariana Trench', 'Java Trench', 'Puerto Rico Trench', 'Red Sea'),
  // https://en.wikipedia.org/wiki/Piano
  q('general-piano', 'general', 'sma', 'A standard piano has how many keys?', '88', '66', '76', '100'),
  // https://en.wikipedia.org/wiki/Gross_domestic_product
  q('general-gdp', 'general', 'sma', 'What does GDP stand for in economics?', 'Gross domestic product', 'General daily price', 'Grand domestic profit', 'Global demand percentage'),
  // https://home.cern/science/computing/birth-web
  q('general-www', 'general', 'sma', 'Who invented the World Wide Web?', 'Tim Berners-Lee', 'Bill Gates', 'Steve Jobs', 'Alan Turing'),
  // https://en.wikipedia.org/wiki/Brasília
  q('general-brasilia', 'general', 'sma', 'What is the capital of Brazil?', 'Brasília', 'Rio de Janeiro', 'São Paulo', 'Buenos Aires'),
]
