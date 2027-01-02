/* 1 Jan 2027: Voltride (the user's own EV charging app, screens from the working app in voltride-app, facts from its README and docs)
   and Kerb (a small street parking concept). Loaded after work9.js. */
{
  const tags = ['Product design', 'UX and UI', 'Build'];
  const voltride = {
    id: 'voltride', real: true, name: 'Voltride', kind: 'EV charging: drivers, station partners and admin', open: 'Open the full app', path: 'voltride-app/', tags, c: '#0B1428',
    line: 'One working app for drivers who charge, station partners who list their chargers, and the admin team that runs it all.',
    hook: 'Voltride is an electric vehicle charging app I designed and built in React Native with Expo. Drivers find a station that fits their car, reserve a bay and pay a flat Rs 50. Station owners apply, get checked and run their bays from a partner dashboard. An admin console reviews partners and keeps stations, bookings and support chats moving. The version here is the whole app, all three sides.',
    problem: 'EV drivers in Pakistan drive to a charger without knowing if it fits their car or if a bay is free when they arrive. Payment is another step, often in cash. Station owners have no simple way to be found, and someone has to check that a new station is real before drivers are sent there.',
    who: 'Drivers of electric cars like the BYD Atto 3 who charge away from home, and the stations that want to be found and booked.',
    basis: 'A real app, tried on my own phone. Before building, I wrote a UX plan that walks through each scenario against the navigation and compares patterns with mature apps such as Uber, Careem, PlugShare and Google Maps. Notes from trying it on a phone are collected and fixed in one go. ',
    strip: ['vt-m-home', 'vt-m-station', 'vt-m-book', 'vt-m-pay', 'vt-m-booked', 'vt-m-trip', 'vt-m-p-dash', 'vt-m-a-dash'],
    dec: [
      ['Will it fit, first', 'Home starts with the active car: its connector, fast-charge speed and range. Nearby stations and filters follow that car, and each station page says “Works with your car” before anything else.', 'Leave drivers to match connector names themselves.', 'vt-m-home', 'Home for a BYD Atto 3: connector, speed and range, then stations that fit'],
      ['Bay status in words', 'Each bay says Available or Charging, with the minutes left, and each station says how many bays are free, or Full. Colour backs up the word, so it still reads for colour-blind drivers and in sunlight.', 'Colour dots only.', 'vt-m-station', 'HUBCO Green Ocean Mall: works with your car, each bay in words'],
      ['Arrive, then charge', 'Drivers pick when they will arrive and how long they will charge. The bay is held for 15 minutes after that time, and the summary shows the one fee, Rs 50, before the button.', 'A list of time slots per bay.', 'vt-m-book', 'Reserve a bay: arrival, length and the Rs 50 fee'],
      ['A pinned action above the home bar', 'Reserve, Continue and Pay sit in a bar pinned above the phone’s own navigation, padded by the real safe area, so they never hide behind the Android buttons. That was a bug I found on a real phone. Payment opens with the amount, and the button repeats it.', 'A button at the end of the content.', 'vt-m-pay', 'Pay Rs 50: the amount first, the pinned button repeats it'],
      ['Partners run their own bays', 'Each bay has Free, In use and Offline. Setting a bay to Offline when a charger is faulty stops drivers booking it. The dashboard also lists who is coming in, with the reference drivers show on arrival.', 'Ask support to change a bay.', 'vt-m-p-bays', 'Al-Falah Fuel Station: bay control, the last 7 days and payouts'],
      ['Admin opens on what needs attention', 'The console starts with a short list: partner applications to review, support chats waiting, stations offline and payouts due. A partner is approved only after a checklist: the CNIC, site photos, the address on the map and the chargers.', 'A page of charts first.', 'vt-m-a-dash', 'Admin: what needs attention, then the last 7 days']
    ],
    next: [['Do drivers find a compatible charger faster?', 'Time from opening the app to a reservation'], ['Does holding a bay for 15 minutes cut no-shows?', 'Reservations that end in a charge'], ['How long does it take to approve a partner?', 'Days from application to a live station']]
  };
  const kerb = {
    id: 'kerb', year: 2027, name: 'Kerb', kind: 'Street parking, paid by the minute', open: 'Open Kerb', path: 'kerb/index.html', tags, c: '#14171B',
    line: 'Find a street with space, read the rules in plain words, and pay only for the minutes you stay.',
    hook: 'Kerb is a parking app for streets with sensors. The map shows which streets have space now. Each street says its rules in plain words, you pick how long you need, and you pay by the minute. Ten minutes before the end a reminder lets you add time, up to the street’s limit.',
    problem: 'Parking signs stack several rules on one pole, and people get fined for the one they missed. Paying up front means guessing how long you will stay, so people pay for time they never use, or they run back to the car.',
    who: 'Drivers parking in a busy town centre for a short visit, often in a hurry and reading on a phone.',
    basis: 'Parking apps commonly ask for the time first and show the rules last. Kerb puts the rules first. ',
    strip: ['kr-1', 'kr-m1', 'kr-2', 'kr-m2', 'kr-3', 'kr-m3', 'kr-m4', 'kr-m5'],
    dec: [
      ['Rules before the price', 'Each street lists its rules in plain sentences, with street cleaning in amber, before you choose a time.', 'Rules hidden behind an info icon.', 'kr-m2', 'Mill Lane: pay times, the longest stay and street cleaning'],
      ['Pay for the minutes used', 'The button says the most you can pay. Stopping early charges only the time you stayed, and receipts show minutes, not the booked time.', 'Pay up front for a fixed time.', 'kr-m5', 'Past parking, charged by the minutes stayed'],
      ['A reminder you can act on', 'Ten minutes before the end a banner offers Add 15 min. The ring turns amber, and extending stops at the street’s limit.', 'A notification that opens the app.', 'kr-m4', 'Ten minutes left, with Add 15 min in the banner'],
      ['Space counts on the map', 'Streets are green when free, blue when paid with space, and grey when full. The list under the map is sorted by walk.', 'Pins for every bay.', 'kr-1', 'The map and the nearest streets with space']
    ],
    next: [['Do fewer people overstay?', 'Sessions that end after the limit'], ['Do people read the rules?', 'Fines reported by users in the first month'], ['Is paying by the minute trusted?', 'People who stop early instead of letting time run out']]
  };
  const i = WORK.findIndex(x => x.id === 'elsewhere');
  WORK.splice(i > -1 ? i + 1 : 2, 0, voltride); WORK.push(kerb);
  const facts = (t, p, s) => [['Role', 'Product design, UX, UI and the build'], ['Type', t], ['Platform', p], ['Status', s]];
  CASE.voltride = { lay: 'b', facts: facts('My own product, 2026', 'iPhone and Android, built with Expo', 'A working app, tested on a phone'),
    users: [['An EV driver away from home', 'Drives a BYD Atto 3 and charges at malls and fuel stations.', ['A charger that fits the car', 'A bay that is free on arrival', 'Paying with JazzCash or Easypaisa']], ['A station partner', 'Runs chargers at a mall or fuel station.', ['To be found and booked', 'To manage bays and see bookings']], ['Someone on the Voltride team', 'Reviews new partners and answers support chats.', ['To approve only real stations', 'To see what needs a reply first']]],
    pains: [['Will it fit?', 'Connector types differ: CCS2, Type 2.'], ['Is a bay free?', 'You only find out when you arrive.'], ['Is this station real?', 'A new station has to be checked before drivers go there.'], ['Buttons under the nav bar', 'Actions hidden behind Android keys.']],
    uflow: [['Opens Voltride'], ['Sees nearby stations for the active car'], ['Opens a station and checks it fits'], ['Picks an arrival time and how long to charge'], ['Payment goes through?', 'd'], ['Booking appears in Bookings', 'y'], ['Sees what went wrong and tries again', 'n']],
    ia: ['Voltride', [['Home', ['Active vehicle', 'Nearest charger', 'Plan a trip', 'Nearby stations']], ['Stations', ['List', 'Station detail', 'Reserve a bay']], ['Bookings', ['Upcoming', 'Completed', 'Cancelled']], ['Profile', ['Vehicles', 'Payment']], ['Ask', ['Assistant']], ['Partners', ['Apply', 'Status', 'Dashboard']], ['Admin', ['Needs attention', 'Applications', 'Stations', 'Support chats']]]],
    iaPic: ['vt-m-home', 'Home: the active car, quick actions, filters and nearby stations.'],
    sys: { colors: [['#0A1020', 'Midnight navy'], ['#151D31', 'Card'], ['#4C82FF', 'Electric blue, for selection and actions'], ['#3DDC97', 'Available'], ['#FFB547', 'Charging'], ['#FF6B63', 'Offline or full']], fonts: [], parts: ['Vehicle switcher', 'Filter chips', 'Station row with free bays', 'Bay status row', 'Arrival and length chips', 'Radio payment rows', 'Pinned action bar', 'Bay control: Free, In use, Offline'] }, tx: '#4C82FF' };
  CASE.kerb = { lay: 'b', facts: facts('Self-started concept, 2027', 'Phone first, works on desktop', 'A working build you can open'),
    users: [['A driver on a short visit', 'Parks in town for an errand or a meal, in a hurry.', ['To know if they may park here, and until when', 'Not to pay for time they do not use']]],
    pains: [['Stacked signs', 'Several rules on one pole.'], ['Guessing the time', 'Paying up front for an unknown stay.'], ['Running back', 'No warning before the time runs out.']],
    uflow: [['Opens Kerb'], ['Sees streets with space on the map'], ['Opens a street and reads its rules'], ['Picks a time and starts parking'], ['Ten minutes left: need more time?', 'd'], ['Adds 15 minutes from the banner', 'y'], ['Stops and pays for the minutes used', 'n']],
    ia: ['Kerb', [['Near you', ['Map', 'Streets with space']], ['A street', ['Rules', 'Time and price']], ['Parked', ['Time left', 'Add time', 'Stop']], ['Past parking', ['Receipts']]]],
    iaPic: ['kr-2', 'A street: its rules first, then how long you need and the most it can cost.'],
    sys: { colors: [['#14171B', 'Asphalt'], ['#262B33', 'Kerb grey'], ['#2F7BF6', 'Sign blue'], ['#34C47C', 'Free'], ['#F5A524', 'Ten minutes left']], fonts: [['Atkinson Hyperlegible Next', 'Atkinson+Hyperlegible+Next:wght@400;700;800', 'Everything, built for reading at a glance']], parts: ['Street map with space counts', 'Street row', 'Rule row', 'Time stepper', 'Countdown ring', 'Reminder banner'] }, tx: '#34C47C' };
  const D = [2000, 1250], M = [780, 1688], C = { d: [2400, 1500], m: [1100, 1955], fd: [1600, 1000], fm: [800, 1422], p: [600, 1298] };
  for (const id of ['voltride', 'kerb']) Object.assign(SIZE, { [`c-${id}-d`]: C.d, [`c-${id}-m`]: C.m, [`f-${id}-d`]: C.fd, [`f-${id}-m`]: C.fm, [`p-${id}`]: C.p });
  for (const n of ['kr-1', 'kr-2', 'kr-3']) SIZE[n] = D;
  for (const n of ['vt-m-welcome', 'vt-m-signup', 'vt-m-home', 'vt-m-station', 'vt-m-book', 'vt-m-pay', 'vt-m-booked', 'vt-m-stations', 'vt-m-trip', 'vt-m-ask', 'vt-m-profile', 'vt-m-p-intro', 'vt-m-p-apply', 'vt-m-p-status', 'vt-m-p-dash', 'vt-m-p-bays', 'vt-m-a-dash', 'vt-m-a-apps', 'vt-m-a-review', 'vt-m-a-support', 'vt-m-a-stations', 'kr-m1', 'kr-m2', 'kr-m3', 'kr-m4', 'kr-m5']) SIZE[n] = M;
  Object.assign(MORE.gal, { voltride: [['Driver', ['vt-m-welcome', 'vt-m-signup', 'vt-m-home', 'vt-m-station', 'vt-m-book', 'vt-m-pay', 'vt-m-booked', 'vt-m-stations', 'vt-m-trip', 'vt-m-ask', 'vt-m-profile']], ['Partner', ['vt-m-p-intro', 'vt-m-p-apply', 'vt-m-p-status', 'vt-m-p-dash', 'vt-m-p-bays']], ['Admin', ['vt-m-a-dash', 'vt-m-a-apps', 'vt-m-a-review', 'vt-m-a-support', 'vt-m-a-stations']]], kerb: [['Desktop', ['kr-1', 'kr-2', 'kr-3']], ['Phone', ['kr-m1', 'kr-m2', 'kr-m3', 'kr-m4', 'kr-m5']]] });
  Object.assign(MORE.cap, {
    'vt-m-welcome': 'Welcome: drivers and station owners start on different paths', 'vt-m-signup': 'Create your account, with Sign up and Log in tabs', 'vt-m-home': 'Home for the active car', 'vt-m-station': 'Station detail: it fits your car, each bay in words', 'vt-m-book': 'Reserve a bay: arrival, length and the Rs 50 fee', 'vt-m-pay': 'Pay Rs 50 with JazzCash, Easypaisa or card', 'vt-m-booked': 'Booked, at the top of Bookings', 'vt-m-stations': 'Stations by nearest, most free or fastest', 'vt-m-trip': 'A trip from Lahore to Islamabad with one charging stop', 'vt-m-ask': 'The assistant, which knows the active car', 'vt-m-profile': 'Profile: sessions, energy charged and the car', 'vt-m-p-intro': 'Become a partner: the four steps to going live', 'vt-m-p-apply': 'The partner application', 'vt-m-p-status': 'Application status, step by step', 'vt-m-p-dash': 'Partner dashboard: this month, coming in and bays', 'vt-m-p-bays': 'Bay control and the last 7 days', 'vt-m-a-dash': 'Admin: what needs attention', 'vt-m-a-apps': 'Partner applications to review', 'vt-m-a-review': 'Reviewing an application against a checklist', 'vt-m-a-support': 'Support chats from drivers and partners', 'vt-m-a-stations': 'Every station, with live, offline and suspended',
    'kr-1': 'The map with streets that have space, and the list by walk', 'kr-2': 'A street: rules, time and the most it can cost', 'kr-3': 'Parked, with ten minutes left and the reminder',
    'kr-m1': 'Streets with space near you', 'kr-m2': 'Mill Lane and its rules', 'kr-m3': 'Parked, with the time left and the cost so far', 'kr-m4': 'Ten minutes left', 'kr-m5': 'Past parking'
  });
  Object.assign(MORE.journ, {
    voltride: [['Finding a charger, to a booked bay', 'From the active car to a paid reservation.', [['vt-m-home', 'Stations for your car', 'The active car, then nearby stations that fit it.'], ['vt-m-station', 'Will it fit?', 'Works with your car, and each bay in words.'], ['vt-m-book', 'Arrive, then charge', 'When you will arrive and how long, with the Rs 50 fee.'], ['vt-m-pay', 'Pay', 'The amount first, then JazzCash, Easypaisa or card.'], ['vt-m-booked', 'Booked', 'The booking at the top of Bookings, with directions.']]], ['A station owner, to a live dashboard', 'From applying to running bays.', [['vt-m-p-intro', 'Become a partner', 'Four steps, from applying to getting a login.'], ['vt-m-p-apply', 'Apply', 'Site photos, the account and the station details.'], ['vt-m-p-status', 'Wait for review', 'Where the application is, step by step.'], ['vt-m-p-dash', 'Run the station', 'This month, who is coming in and each bay.']]], ['A new partner, to an approved station', 'What the Voltride team sees.', [['vt-m-a-dash', 'Needs attention', 'Applications, support chats, offline stations and payouts.'], ['vt-m-a-apps', 'Applications', 'To review, approved and rejected.'], ['vt-m-a-review', 'Check, then approve', 'The CNIC, site photos, address and chargers.'], ['vt-m-a-stations', 'Stations', 'Every station, with live, offline and suspended.']]]],
    kerb: [['Parked, to paid', 'From a street with space to paying for the minutes used.', [
      ['kr-m1', 'Streets with space', 'Sorted by walk, with sensor counts.'],
      ['kr-m2', 'Read the rules', 'Plain words, then a time and the most it can cost.'],
      ['kr-m3', 'Parked', 'Time left and the cost so far.'],
      ['kr-m4', 'Ten minutes left', 'Add 15 minutes from the banner.'],
      ['kr-m5', 'Receipts', 'Charged for the minutes you stayed.']]]]
  });
}

// Best work first (2 Jan): the real working app, then the KYC desk, the most finished store,
// the two largest products, then the rest from deepest to smallest.
{
  const BEST = ['voltride', 'verity', 'orvane', 'elsewhere', 'drop', 'habitat', 'ebb', 'halfsun', 'ellwork', 'flowstate', 'mindspace', 'averin', 'noor', 'tendwell', 'ostrey', 'offcut', 'rally', 'kerb'];
  const rank = id => { const i = BEST.indexOf(id); return i < 0 ? 999 : i };
  WORK.sort((a, b) => rank(a.id) - rank(b.id));
}

// Step-by-step phone journeys for the five case studies that had none (2 Jan).
Object.assign(SIZE, Object.fromEntries(['vr-m-flag', 'vr-m-sig', 'vr-m-dec', 'vr-m-aud', 'fs-m-set', 'fs-m-person', 'fs-m-fix', 'ms-m-themes', 'ms-m-hist', 'ms-m-docs', 'eb-m-earnok', 'or-m-scent', 'or-m-track'].map(n => [n, [780, 1688]])));
Object.assign(MORE.journ, {
  verity: [['Flagged, to decided', 'One risky application, from the top of the queue to a decision that is written down.', [
    ['vr-m-over', 'What needs a person first', 'The overview opens on the riskiest waiting case and the reason it was flagged.'],
    ['vr-m-queue', 'The queue, highest risk first', 'Each row shows the score, how long the person has waited and which checks failed.'],
    ['vr-m-flag', 'The field that does not match', 'Tapping the date of birth puts the printed date next to the typed one, with the reason in one sentence.'],
    ['vr-m-sig', 'Where the score came from', 'Every signal adds points, biggest first, so the reviewer can tell a typo from a pattern.'],
    ['vr-m-compare', 'Typed, read and the back of the card', 'Three sources side by side. The back of the card settles what the front could not.'],
    ['vr-m-dec', 'A reason before rejecting', 'Reject asks for the reason the applicant will see, and an optional note for the team.'],
    ['vr-m-aud', 'Written down, for good', 'The audit log groups every decision by day. Entries cannot be edited.']]]],
  flowstate: [['Broken, to fixed', 'A marketer starts the day with messages that did not send, and ends it with a journey that works.', [
    ['fs-m-home', 'What needs fixing today', 'Problems come first: a disconnected channel, customers who got nothing, a journey that cannot publish.'],
    ['fs-m-set', 'The cause, in settings', 'SMS was disconnected at 07:30. Connect sits next to it, with quiet hours and the message limit below.'],
    ['fs-m-fix', 'Why it will not publish', 'Each unfinished step carries a warning, and empty branches say so, so the six problems are easy to find.'],
    ['fs-m-person', 'One real customer to test with', 'Lena’s cart and the channels she can be reached on, before anything is sent.'],
    ['fs-m-sheet', 'A test on the real clock', 'The test runs on real time and quiet hours, and ends on Lena’s lock screen.'],
    ['fs-m-runs', 'Who went through', 'Everyone who entered since Tuesday, where each person is now and where they stopped.']]]],
  mindspace: [['Question, to sourced answer', 'A product team asks why riders cancel, and gets an answer they can check line by line.', [
    ['ms-m-src', 'Choose what the space can read', 'Interviews, tickets and notes are switched on per space, so answers only use what the team allows.'],
    ['ms-m-new', 'Ask, or pick a question', 'Suggested questions come from what the sources cover.'],
    ['ms-m-ask', 'Every sentence has its sources', 'Each sentence carries the numbers of the passages it came from.'],
    ['ms-m-sheet', 'A number opens its passage', 'The passage opens highlighted, with who said it and when.'],
    ['ms-m-themes', 'The same point, from different people', 'Themes group passages that agree, each with the person it came from.'],
    ['ms-m-docs', 'From answer to document', 'A brief, release notes or a research summary, started from a template.'],
    ['ms-m-hist', 'Back to any question', 'Pinned and recent questions, searchable by title.']]]],
  ebb: [['Idle coins, to earning', 'Rosa has coins doing nothing. She checks what earning would bring, starts, then swaps some Solana.', [
    ['eb-m-home', 'Everything in one number', 'The total, the change since yesterday, and a warning about an old swap site that can still spend her coins.'],
    ['eb-m-coin', 'One coin, in plain words', 'Solana over the month, how much she holds and how much is already earning.'],
    ['eb-m-earn', 'What a year could bring', 'The slider shows about £10.36 a year at today’s price, with what could go wrong beside it.'],
    ['eb-m-earnok', 'Earning, and still hers', 'Lend USD Coin now shows 320 USDC earning. She can take it out any time.'],
    ['eb-m-swap', 'A swap, with the fee first', '2 SOL gives about 357 USDC. The rate, the fee and how far the price may move are shown before the button.'],
    ['eb-m-safe', 'Safety and recovery', 'Four steps to being able to get back in, one already done.']]]],
  orvane: [['Chosen, to refilled', 'From not knowing which scent to wear, to a refill that arrives before the bottle runs out.', [
    ['or-m2', 'Which one is yours?', 'Two sliders, fresh to warm and quiet to strong, narrow eleven perfumes to one.'],
    ['or-m4', 'Not sure yet?', 'Six 2 ml sprays to try at home. The $28 comes off the first bottle.'],
    ['or-m1', 'One perfume, one object', 'Basalt in its own stone bottle, with the size or a refill picked before Add to cart.'],
    ['or-m-track', 'Where the order is', 'After signing in with an emailed code, the order shows each step and a Buy again beside every bottle.'],
    ['or-m-scent', 'When it will run out', 'From the bottle size and two sprays a day, the account says when it will run out and can send one reminder a week before.']]]]
});
