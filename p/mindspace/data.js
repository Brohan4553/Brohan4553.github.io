// Sample workspace for Ridgeway, a made-up e-bike subscription company. Every person, number and quote is invented.
// Answers are written in advance. Each sentence lists the passages that back it ([text, cites, needs]);
// a sentence is shown only when all of them are in the sources you picked, so switching scope really changes the answer.
const ME = { name: 'Sam Okafor', short: 'SO', role: 'Product manager' };
const KIND = { int: 'Interview', doc: 'Document', sheet: 'Spreadsheet', note: 'Meeting notes', visit: 'Site visit' };
const SOURCES = [
  { id: 's1', name: 'Interview: Maya, commuter', kind: 'int', date: '14 Nov', by: 'Sam Okafor', words: 2140, p: { a: 'I paid for the plan because the battery swap sounded easy.', b: 'The app told me the station had batteries. When I got there, it had none.', c: 'That happened three times in my second month. After the third time I cancelled.' } },
  { id: 's2', name: 'Interview: Daniel, delivery rider', kind: 'int', date: '18 Nov', by: 'Iris Chen', words: 1860, p: { a: 'On a full shift I swap twice. If a swap takes more than five minutes I lose a delivery.', b: 'I’d pay more for a reserved battery. Waiting is what costs me.' } },
  { id: 's3', name: 'Interview: Priya, weekend rider', kind: 'int', date: '21 Nov', by: 'Sam Okafor', words: 1530, p: { a: 'I don’t ride in winter, so paying every month felt silly. I cancelled in February.', b: 'If I could pause the plan, I would have stayed.' } },
  { id: 's4', name: 'Support tickets, November', kind: 'sheet', date: '2 Dec', by: 'Tomás Reyes', words: 9800, p: { a: '412 tickets in November. The most common topic, in 131 of them: a station showing batteries that were not there.', b: 'Pause or skip a month was asked for 58 times. There is no way to do it today.' } },
  { id: 's5', name: 'Pricing sync, 12 Dec', kind: 'note', date: '12 Dec', by: 'Iris Chen', words: 940, p: { a: 'Agreed to test a pause option for up to two months, priced at €3 a month to keep the bike reserved.', b: 'Finance wants the test limited to one city first. Lisbon was proposed.', c: 'Open question: do paused riders keep their swap history?' } },
  { id: 's6', name: 'Roadmap, Q1 2027', kind: 'doc', date: '5 Dec', by: 'Sam Okafor', words: 1210, p: { a: 'Battery reservation: hold a charged battery for 15 minutes from the app. Target: end of February.', b: 'Station stock accuracy: live counts from station sensors instead of the hourly sync. Target: January.' } },
  { id: 's7', name: 'Spec: Battery swap v2', kind: 'doc', date: '9 Dec', by: 'Leo Brandt', words: 3320, p: { a: 'A reservation starts when the rider taps Reserve and ends after 15 minutes or at the swap.', b: 'If no battery is free, the app suggests the next station and shows the riding time to it.' } },
  { id: 's8', name: 'Rider survey comments, Q4', kind: 'sheet', date: '16 Dec', by: 'Tomás Reyes', words: 5120, p: { a: 'In comments with a low score, the word riders use most is “empty”.', b: 'Riders who use three or more stations give scores 18 points higher than riders who use one.' } },
  { id: 's9', name: 'Station visit: Alameda, 10 Dec', kind: 'visit', date: '10 Dec', by: 'Leo Brandt', words: 620, p: { a: 'The app showed four charged batteries at Alameda. Two docks held batteries under 20 percent and two were empty.', b: 'Between six and seven in the evening, six riders came to swap. Four of them waited more than five minutes.' } },
];
const SPACES = [
  { id: 'product', name: 'Product team', src: ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9'], ask: ['cancel', 'swap', 'pricing', 'live'] },
  { id: 'support', name: 'Support', src: ['s4', 's8'], ask: ['complain', 'cancel', 'live'] },
  { id: 'research', name: 'Research', src: ['s1', 's2', 's3', 's9'], ask: ['cancel', 'swap'] },
];
const TEAM = [['Sam Okafor', 'Owner', ['product', 'support', 'research']], ['Iris Chen', 'Editor', ['product', 'research']], ['Leo Brandt', 'Editor', ['product']], ['Tomás Reyes', 'Viewer', ['product', 'support']]];
const ANSWERS = [
  { id: 'cancel', q: 'Why do riders cancel in month two?', keys: ['cancel', 'churn', 'leave', 'quit', 'month two', 'second month'],
    parts: [['Two reasons come up most.', [], ['s1', 's3']], ['Riders get to a station the app says is stocked and find it empty. Maya cancelled after that happened three times in her second month.', ['s1b', 's1c']], ['Empty stations are the most common topic in support tickets: 131 of 412 in November.', ['s4a']], ['Riders who only ride part of the year cancel too, because there is no way to pause the plan in winter.', ['s3a', 's3b']], ['Pausing the plan was asked for 58 times in November tickets.', ['s4b']], ['A two-month pause is already planned as a test in one city.', ['s5a', 's5b']]],
    alt: [['In short: empty stations and no way to pause.', [], ['s1', 's3']], ['The app shows batteries that aren’t there, and riders give up after a few wasted trips.', ['s1b', 's1c']], ['That is the top ticket topic, 131 of 412 in November.', ['s4a']], ['Seasonal riders would rather pause than cancel.', ['s3b']], ['58 tickets asked for a pause.', ['s4b']]],
    follow: ['cost', 'live', 'brief'] },
  { id: 'pricing', q: 'Summarise the pricing sync', keys: ['pricing', 'sync', 'meeting', 'summar'],
    parts: [['The team agreed to test a pause option for up to two months, at €3 a month.', ['s5a']], ['Finance wants it in one city first, and Lisbon was proposed.', ['s5b']], ['One question is still open: whether paused riders keep their swap history.', ['s5c']]],
    alt: [['A two-month pause at €3 a month will be tested in one city, probably Lisbon.', ['s5a', 's5b']], ['Still open: swap history during a pause.', ['s5c']]],
    follow: ['brief', 'cancel'] },
  { id: 'swap', q: 'What did riders say about the battery swap?', keys: ['battery', 'swap', 'reserve', 'wait', 'delivery'],
    parts: [['Delivery riders care most about time: a swap over five minutes costs them a delivery.', ['s2a']], ['They would pay more to reserve a battery.', ['s2b']], ['Reservation is planned for the end of February and holds a battery for 15 minutes.', ['s6a', 's7a']], ['Commuters mostly talked about stations that showed batteries that weren’t there.', ['s1b']]],
    alt: [['Speed matters more than price for delivery riders, and they would pay to reserve.', ['s2a', 's2b']], ['Reservation lands at the end of February.', ['s6a']], ['Commuters found empty stations.', ['s1b']]],
    follow: ['live', 'cancel'] },
  { id: 'live', q: 'When will station counts be live?', keys: ['live', 'count', 'stock', 'accura', 'sensor', 'january', 'empty'],
    parts: [['The sources here don’t give a date. The roadmap that has one isn’t in this space.', [], [], ['s6']], ['Live station counts are planned for January, using station sensors instead of the hourly sync.', ['s6b']], ['Wrong counts are the most common ticket topic.', ['s4a']], ['In low-score survey comments, “empty” is the word riders use most.', ['s8a']]],
    alt: [['No date in these sources.', [], [], ['s6']], ['January, from station sensors.', ['s6b']], ['Wrong counts are the top ticket topic.', ['s4a']]],
    follow: ['swap'] },
  { id: 'cost', q: 'What would a pause option cost us?', keys: ['cost', 'revenue', 'pause', '€', 'price'],
    parts: [['The sources don’t give a revenue estimate.', [], ['s5']], ['What they do say: the pause would cost riders €3 a month for up to two months, to keep the bike reserved.', ['s5a']], ['Pausing was asked for 58 times in November tickets.', ['s4b']], ['To estimate the cost you would need the number of seasonal riders, which isn’t in these sources.', [], ['s5']]],
    alt: [['No estimate in the sources. Riders would pay €3 a month while paused.', ['s5a']], ['58 tickets asked for it.', ['s4b']]],
    follow: ['brief'] },
  { id: 'complain', q: 'What do riders complain about most?', keys: ['complain', 'ticket', 'support', 'survey', 'score', 'most common'],
    parts: [['Stations that show batteries they don’t have.', ['s4a']], ['It was the most common topic in November tickets, 131 of 412.', ['s4a']], ['In low-score survey comments, the word riders use most is “empty”.', ['s8a']], ['The next most asked-for change is a way to pause the plan, 58 tickets.', ['s4b']]],
    alt: [['Empty stations, by a wide margin.', ['s4a', 's8a']], ['Then pausing the plan.', ['s4b']]],
    follow: ['live', 'cancel'] },
];
const TEMPLATES = {
  brief: { name: 'Project brief', line: 'Problem, who it affects, what you will test, how you will know' },
  notes: { name: 'Release notes', line: 'What changed for riders, in plain words' },
  summary: { name: 'Research summary', line: 'What people said, grouped by theme, with quotes' },
};
// chat requests that start a document: release notes, research summary, then any other brief or draft
const pickTemplate = q => /release|what.?s new/i.test(q) ? 'notes' : /research summary|interview summary|summar.*interview/i.test(q) ? 'summary' : /brief|draft|write up/i.test(q) ? 'brief' : null;
// generated sections: [heading, sentences, one-line version]
const GEN = {
  brief: { title: 'Pause option test', sections: [
    ['Problem', [['Riders who only ride part of the year cancel instead of paying through the winter.', ['s3a']], ['Pausing was asked for 58 times in November, and there is no way to do it today.', ['s4b']]], 'Seasonal riders cancel because they can’t pause.'],
    ['Who it affects', [['Weekend and summer riders. Delivery riders ride every day and care about swap time instead.', ['s3a', 's2a']]], 'Weekend and summer riders.'],
    ['What we will test', [['A pause of up to two months, at €3 a month to keep the bike reserved.', ['s5a']], ['In one city first. Lisbon was proposed.', ['s5b']]], 'Two-month pause at €3 a month, in Lisbon.'],
    ['How we will know', [['Fewer cancellations in February and March in the test city than in a similar city without the pause.', []], ['Riders who pause come back when the pause ends.', []]], 'Fewer winter cancellations, and paused riders return.'],
    ['Open questions', [['Do paused riders keep their swap history?', ['s5c']]], 'Swap history during a pause.'],
  ] },
  notes: { title: 'Battery reservation, February', sections: [
    ['What’s new', [['You can now reserve a charged battery from the app. It is held for 15 minutes.', ['s6a', 's7a']]], 'Reserve a battery for 15 minutes.'],
    ['If a station is empty', [['The app suggests the next station and shows how long the ride there takes.', ['s7b']]], 'The app points you to the next station.'],
    ['Why we built it', [['Riders told us waiting at a station costs them time and, for delivery riders, money.', ['s2a', 's2b']]], 'Waiting costs riders time.'],
  ] },
  summary: { title: 'Rider interviews, November', sections: [
    ['Stations that look stocked but aren’t', [['Riders trust the count in the app, then find no batteries.', ['s1b']], ['Maya cancelled after it happened three times.', ['s1c']]], 'Station counts are wrong.'],
    ['Time matters more than price', [['Delivery riders lose income when a swap is slow, and would pay to reserve.', ['s2a', 's2b']]], 'Speed beats price for delivery riders.'],
    ['Paying for months you don’t ride', [['Seasonal riders cancel in winter and would have stayed with a pause.', ['s3a', 's3b']]], 'Seasonal riders want a pause.'],
  ] },
};
const THREADS = [
  { id: 't1', space: 'product', title: 'Why riders cancel in month two', when: 'Today, 09:12', pin: true, msgs: [{ who: 'me', text: 'Why do riders cancel in month two?' }, { who: 'ai', a: 'cancel', v: 0, src: ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9'] }] },
  { id: 't2', space: 'product', title: 'Pricing sync summary', when: 'Yesterday', msgs: [{ who: 'me', text: 'Summarise the pricing sync' }, { who: 'ai', a: 'pricing', v: 0, src: ['s5'] }] },
  { id: 't3', space: 'research', title: 'Battery swap feedback', when: 'Mon', msgs: [{ who: 'me', text: 'What did riders say about the battery swap?' }, { who: 'ai', a: 'swap', v: 0, src: ['s1', 's2', 's3', 's9'] }] },
  { id: 't4', space: 'support', title: 'Top complaints', when: '18 Dec', msgs: [{ who: 'me', text: 'What do riders complain about most?' }, { who: 'ai', a: 'complain', v: 0, src: ['s4', 's8'] }] },
];
const DOCS = [
  { id: 'd1', space: 'research', tpl: 'summary', by: 'Iris Chen', when: '2 days ago' },
  { id: 'd2', space: 'product', tpl: 'notes', by: 'Leo Brandt', when: 'Yesterday' },
];

/* ---------- grown 31 Dec: people, excerpts, themes, open questions ---------- */
// faces for the sources that have one (photos from Unsplash, logos removed)
const PEOPLE = {
  s1: { img: 'ms-maya', name: 'Maya', line: 'Commuter, on the plan since May', say: 'b' },
  s2: { img: 'ms-daniel', name: 'Daniel', line: 'Delivery rider, swaps twice a shift', say: 'b' },
  s3: { img: 'ms-priya', name: 'Priya', line: 'Rides at weekends, April to October', say: 'b' },
  s9: { img: 'ms-station', name: 'Alameda station', line: 'Leo’s evening visit, 10 Dec', say: 'a' },
};
// part of each source, as the reader shows it. {p} lines use the passage text from SOURCES, so they always match the answers
const EXCERPT = {
  s1: [{ t: '00:40', who: 'Sam', text: 'What made you sign up in the first place?' }, { t: '00:52', who: 'Maya', p: 'a' }, { t: '01:10', who: 'Maya', text: 'My office is up the hill from the river, and I didn’t want to arrive soaked. The swap meant I never had to think about charging at home.' }, { t: '04:31', who: 'Sam', text: 'Tell me about the first time a swap didn’t go to plan.' }, { t: '04:45', who: 'Maya', p: 'b' }, { t: '05:02', who: 'Maya', text: 'I rode on to the next one with the battery blinking. I made it, but I was twenty minutes late for work.' }, { t: '07:18', who: 'Sam', text: 'And after that?' }, { t: '07:26', who: 'Maya', p: 'c' }, { t: '07:50', who: 'Maya', text: 'If the app had just told me it was empty, I think I’d still be on the plan.' }],
  s2: [{ t: '02:05', who: 'Iris', text: 'How does the battery fit into a working day?' }, { t: '02:14', who: 'Daniel', p: 'a' }, { t: '02:40', who: 'Daniel', text: 'Evenings are the worst. Everyone finishes at the same time and the station by the market runs out.' }, { t: '06:12', who: 'Iris', text: 'What would make that better?' }, { t: '06:20', who: 'Daniel', p: 'b' }, { t: '06:41', who: 'Daniel', text: 'Even a few euros a month. I lose more than that in one bad evening.' }],
  s3: [{ t: '01:30', who: 'Sam', text: 'When did you start thinking about cancelling?' }, { t: '01:41', who: 'Priya', text: 'Around November. The bike was in the hallway and I hadn’t touched it in weeks.' }, { t: '02:03', who: 'Priya', p: 'a' }, { t: '05:55', who: 'Sam', text: 'Was there anything that would have kept you?' }, { t: '06:02', who: 'Priya', p: 'b' }, { t: '06:20', who: 'Priya', text: 'I’d have paid something small to keep the same bike for spring. I liked that one.' }],
  s4: [{ text: 'Summary at the top of the sheet, written by Tomás Reyes.' }, { p: 'a' }, { p: 'b' }, { head: ['Topic', 'Tickets'] }, { row: ['Station shows batteries that are not there', '131'] }, { row: ['Pause or skip a month', '58'] }, { row: ['Billing date', '44'] }, { row: ['Bike needs a repair', '39'] }, { row: ['Everything else', '140'] }],
  s5: [{ text: 'Sam, Iris, Leo and someone from finance. 30 minutes.' }, { p: 'a' }, { p: 'b' }, { text: 'Leo will check whether a paused bike can still be reserved.' }, { p: 'c' }],
  s6: [{ text: 'Rider app, January to March.' }, { p: 'b' }, { p: 'a' }, { text: 'Not this quarter: family plans and a second bike model.' }],
  s7: [{ text: 'Goal: nobody rides to an empty station without being told first.' }, { p: 'a' }, { text: 'One reservation per rider at a time. It can be cancelled from the same screen.' }, { p: 'b' }],
  s8: [{ text: 'Comments from the quarterly rider survey, sorted by score.' }, { p: 'a' }, { row: ['“Empty again when I got there.”', 'Score 2'] }, { row: ['“The count in the app is a guess.”', 'Score 3'] }, { row: ['“Love having three stations near work.”', 'Score 9'] }, { p: 'b' }],
  s9: [{ text: 'Leo spent an hour at the Alameda station on a weekday evening.' }, { p: 'a' }, { p: 'b' }, { text: 'The display on the dock and the app disagreed for the whole hour.' }],
};
// words hidden by "Hide personal details"
const PRIVATE = [['Maya', '[name]'], ['Daniel', '[name]'], ['Priya', '[name]'], ['Lisbon', '[city]'], ['Alameda', '[place]'], ['the market', '[place]']];
// starting groups; the Themes screen lets you move passages between them
const THEMES = [
  { id: 'th1', name: 'Stations look stocked when they aren’t', ps: ['s1b', 's1c', 's4a', 's8a', 's9a'], q: 'What do riders complain about most?' },
  { id: 'th2', name: 'Waiting costs delivery riders money', ps: ['s2a', 's2b', 's9b'], q: 'What did riders say about the battery swap?' },
  { id: 'th3', name: 'Seasonal riders want to pause, not cancel', ps: ['s3a', 's3b', 's4b', 's5a'], q: 'Why do riders cancel in month two?' },
  { id: 'th4', name: 'More stations, happier riders', ps: ['s8b'] },
];
// questions the sources raise but can't answer
const OPEN = [
  { id: 'o1', q: 'Do paused riders keep their swap history?', from: 's5c', why: 'Raised at the pricing sync. No source answers it yet.' },
  { id: 'o2', q: 'Would riders pay to reserve a battery, and how much?', from: 's2b', why: 'Daniel says he would. Nobody has asked about a price.' },
  { id: 'o3', q: 'Is the station count wrong outside Lisbon too?', from: 's4a', why: 'The tickets and the visit are from Lisbon only.' },
];
