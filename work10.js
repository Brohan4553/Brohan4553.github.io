/* 1 Jan 2027: Voltride (the user's own EV charging app, redesign screens from C:\voltride-expo\redesign, facts from its README and docs)
   and Kerb (a small street parking concept). Loaded after work9.js. */
{
  const tags = ['Product design', 'UX and UI', 'Build'];
  const voltride = {
    id: 'voltride', real: true, name: 'Voltride', kind: 'EV charging: drivers, station partners and admin', open: 'Open the full app', path: 'voltride-app/index.html', tags, c: '#0B1428',
    line: 'One working app for drivers who charge, station partners who list their chargers, and the admin team that runs it all.',
    hook: 'Voltride is an electric vehicle charging app I designed and built in React Native with Expo. Drivers find stations, check that the connector fits their car, reserve a bay and pay. Station partners apply and manage their chargers, and an admin console reviews them. I then redesigned four of its main screens and the bay booking, keeping the content and flow and changing the hierarchy.',
    problem: 'EV drivers in Pakistan drive to a charger without knowing if it fits their car or if a bay is free when they arrive. Payment is another step, often in cash. In the first version of the app, everything on a screen had the same weight: gold pills, gold buttons and gold selected tabs competed, and status was shown only by a coloured dot.',
    who: 'Drivers of electric cars like the BYD Atto 3 who charge away from home, and the stations that want to be found and booked.',
    basis: 'A real app, tried on my own phone. Before building, I wrote a UX plan that walks through each scenario against the navigation and compares patterns with mature apps such as Uber, Careem, PlugShare and Google Maps. Notes from trying it on a phone are collected and fixed in one go. Stations, prices and bookings in the screens are sample data.',
    strip: ['vr-home', 'vr-m-home', 'vr-station', 'vr-m-station', 'vr-payment', 'vr-m-payment', 'vr-bookings', 'vr-m-clock'],
    dec: [
      ['Gold only for what is selected', 'In the first version gold was on filters, spec pills, tabs and buttons, so nothing stood out. In the redesign gold marks only the selected filter and the main action. Everything else is navy and white.', 'Keeping the brand gold everywhere.', 'vr-home', 'Home before and after: one grouped station list, gold only on the selected filter'],
      ['Status in words and shapes', 'A green or red dot alone fails for colour-blind drivers and in sunlight. Each connector and station now says Available, In use or Out of service, with a circle, square or diamond beside it.', 'Colour dots only.', 'vr-station', 'Station before and after: a spec strip instead of pills, status with words and shapes'],
      ['The amount is the title', 'Payment opens with what you pay, not with "Choose a payment method". JazzCash, Easypaisa and card are radio rows, and the error state says what to do next.', 'A heading, then the amount on the button.', 'vr-payment', 'Payment before and after: the amount first, radio rows and an error state'],
      ['A pinned action above the home bar', 'Reserve and Confirm sit in a bar pinned above the phone’s own navigation, padded by the real safe area, so they never hide behind the Android buttons. That was a bug I found on a real phone.', 'A button at the end of the content.', 'vr-m-station', 'Reserve this station, pinned at the bottom'],
      ['Book a bay on a timeline', 'Drivers pick a day and how long they will charge, then tap a free space on a grid of bays and times. Booked slots are hatched, so free time is what stands out.', 'A list of time slots per bay.', 'vr-m-clock', 'Pick your bay and time on a grid']
    ],
    next: [['Do drivers find a compatible charger faster?', 'Time from opening the app to a reservation'], ['Does the bay grid cut double bookings and no-shows?', 'Reservations that end in a charge'], ['Is status read correctly in sunlight?', 'Drivers who pick a working connector on the first try']]
  };
  const kerb = {
    id: 'kerb', year: 2027, name: 'Kerb', kind: 'Street parking, paid by the minute', open: 'Open Kerb', path: 'kerb/index.html', tags, c: '#14171B',
    line: 'Find a street with space, read the rules in plain words, and pay only for the minutes you stay.',
    hook: 'Kerb is a parking app for streets with sensors. The map shows which streets have space now. Each street says its rules in plain words, you pick how long you need, and you pay by the minute. Ten minutes before the end a reminder lets you add time, up to the street’s limit.',
    problem: 'Parking signs stack several rules on one pole, and people get fined for the one they missed. Paying up front means guessing how long you will stay, so people pay for time they never use, or they run back to the car.',
    who: 'Drivers parking in a busy town centre for a short visit, often in a hurry and reading on a phone.',
    basis: 'Parking apps commonly ask for the time first and show the rules last. Kerb puts the rules first. The streets, prices and sensor counts are samples, and the users and pains are assumptions, not findings.',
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
    users: [['An EV driver away from home', 'Drives a BYD Atto 3 and charges at malls and fuel stations.', ['A charger that fits the car', 'A bay that is free on arrival', 'Paying with JazzCash or Easypaisa']], ['A station partner', 'Runs chargers at a mall or fuel station.', ['To be found and booked', 'To manage bays and see bookings']]],
    pains: [['Will it fit?', 'Connector types differ: CCS2, Type 2.'], ['Is a bay free?', 'You only find out when you arrive.'], ['Everything looks important', 'Gold on every element in the first version.'], ['Buttons under the nav bar', 'Actions hidden behind Android keys.']],
    uflow: [['Opens Voltride'], ['Sees nearby stations for the active car'], ['Opens a station and checks compatibility'], ['Picks a day, a length and a free bay'], ['Payment goes through?', 'd'], ['Booking appears in My bookings', 'y'], ['Sees what went wrong and tries again', 'n']],
    ia: ['Voltride', [['Home', ['Active vehicle', 'Filters', 'Nearby stations']], ['Stations', ['Map and list', 'Station detail', 'Book a bay']], ['Chat', ['Assistant']], ['Bookings', ['Upcoming', 'Completed', 'Cancelled']], ['Profile', ['Vehicles', 'Payment']], ['Partners', ['Apply', 'Verification', 'Dashboard']], ['Admin', ['Review partners', 'Stations']]]],
    iaPic: ['vr-m-home', 'Home after the redesign: the active car, filters and one grouped list of nearby stations.'],
    sys: { colors: [['#0B1428', 'Night navy'], ['#16233D', 'Surface'], ['#E2BE6A', 'Gold, for selection'], ['#4F8BFF', 'Action blue'], ['#5CC98A', 'Available'], ['#E26B5A', 'Out of service']], fonts: [], parts: ['Vehicle switcher', 'Filter chips', 'Station row with status', 'Spec strip', 'Bay timeline', 'Radio payment rows', 'Pinned action bar'] }, tx: '#E2BE6A' };
  CASE.kerb = { lay: 'b', facts: facts('Self-started concept, 2027', 'Phone first, works on desktop', 'A working build you can open'),
    users: [['A driver on a short visit', 'Parks in town for an errand or a meal, in a hurry.', ['To know if they may park here, and until when', 'Not to pay for time they do not use']]],
    pains: [['Stacked signs', 'Several rules on one pole.'], ['Guessing the time', 'Paying up front for an unknown stay.'], ['Running back', 'No warning before the time runs out.']],
    uflow: [['Opens Kerb'], ['Sees streets with space on the map'], ['Opens a street and reads its rules'], ['Picks a time and starts parking'], ['Ten minutes left: need more time?', 'd'], ['Adds 15 minutes from the banner', 'y'], ['Stops and pays for the minutes used', 'n']],
    ia: ['Kerb', [['Near you', ['Map', 'Streets with space']], ['A street', ['Rules', 'Time and price']], ['Parked', ['Time left', 'Add time', 'Stop']], ['Past parking', ['Receipts']]]],
    iaPic: ['kr-2', 'A street: its rules first, then how long you need and the most it can cost.'],
    sys: { colors: [['#14171B', 'Asphalt'], ['#262B33', 'Kerb grey'], ['#2F7BF6', 'Sign blue'], ['#34C47C', 'Free'], ['#F5A524', 'Ten minutes left']], fonts: [['Atkinson Hyperlegible Next', 'Atkinson+Hyperlegible+Next:wght@400;700;800', 'Everything, built for reading at a glance']], parts: ['Street map with space counts', 'Street row', 'Rule row', 'Time stepper', 'Countdown ring', 'Reminder banner'] }, tx: '#34C47C' };
  const D = [2000, 1250], M = [780, 1688], C = { d: [2400, 1500], m: [1100, 1955], fd: [1600, 1000], fm: [800, 1422], p: [600, 1298] };
  for (const id of ['voltride', 'kerb']) Object.assign(SIZE, { [`c-${id}-d`]: C.d, [`c-${id}-m`]: C.m, [`f-${id}-d`]: C.fd, [`f-${id}-m`]: C.fm, [`p-${id}`]: C.p });
  for (const n of ['vr-home', 'vr-station', 'vr-payment', 'vr-bookings', 'kr-1', 'kr-2', 'kr-3']) SIZE[n] = D;
  for (const n of ['vr-m-home', 'vr-m-station', 'vr-m-payment', 'vr-m-bookings', 'vr-m-empty', 'vr-m-clock', 'kr-m1', 'kr-m2', 'kr-m3', 'kr-m4', 'kr-m5']) SIZE[n] = M;
  Object.assign(MORE.gal, { voltride: [['Before and after', ['vr-home', 'vr-station', 'vr-payment', 'vr-bookings']], ['After', ['vr-m-home', 'vr-m-station', 'vr-m-payment', 'vr-m-clock', 'vr-m-empty']]], kerb: [['Desktop', ['kr-1', 'kr-2', 'kr-3']], ['Phone', ['kr-m1', 'kr-m2', 'kr-m3', 'kr-m4', 'kr-m5']]] });
  Object.assign(MORE.cap, {
    'vr-home': 'Home, before and after: status labels, one grouped list, gold only on the selected filter', 'vr-station': 'Station, before and after: a spec strip and a pinned action', 'vr-payment': 'Payment, before and after: the amount as the title, radio rows, an error state', 'vr-bookings': 'My bookings, before and after: a neutral selected tab, date and place grouped',
    'vr-m-home': 'Home after the redesign', 'vr-m-station': 'Station detail with connector status', 'vr-m-payment': 'Pay Rs 50 with JazzCash, Easypaisa or card', 'vr-m-clock': 'Pick your bay and time', 'vr-m-empty': 'An empty state for cancelled bookings',
    'kr-1': 'The map with streets that have space, and the list by walk', 'kr-2': 'A street: rules, time and the most it can cost', 'kr-3': 'Parked, with ten minutes left and the reminder',
    'kr-m1': 'Streets with space near you', 'kr-m2': 'Mill Lane and its rules', 'kr-m3': 'Parked, with the time left and the cost so far', 'kr-m4': 'Ten minutes left', 'kr-m5': 'Past parking'
  });
  Object.assign(MORE.journ, {
    voltride: [['Finding a charger, to a booked bay', 'From the nearest station to a paid reservation.', [
      ['vr-m-home', 'Stations for your car', 'Nearby stations for the active vehicle, with status in words.'],
      ['vr-m-station', 'Will it fit?', 'Connector, power and price, and whether it fits your car.'],
      ['vr-m-clock', 'Pick a bay and time', 'A day, how long you will charge, then a free space on the grid.'],
      ['vr-m-payment', 'Pay', 'The amount first, then JazzCash, Easypaisa or card.'],
      ['vr-m-bookings', 'Booked', 'The booking with its date, place and cost.']]]],
    kerb: [['Parked, to paid', 'From a street with space to paying for the minutes used.', [
      ['kr-m1', 'Streets with space', 'Sorted by walk, with sensor counts.'],
      ['kr-m2', 'Read the rules', 'Plain words, then a time and the most it can cost.'],
      ['kr-m3', 'Parked', 'Time left and the cost so far.'],
      ['kr-m4', 'Ten minutes left', 'Add 15 minutes from the banner.'],
      ['kr-m5', 'Receipts', 'Charged for the minutes you stayed.']]]]
  });
}
