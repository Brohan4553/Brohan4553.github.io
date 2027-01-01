/* Noor, Ostrey and Offcut (built 25-26 Dec 2026) brought back on 1 Jan with v2 case studies. Their WORK entries, decisions and next steps come from work.js.
   Users and pains are concept assumptions, not research. No wireframes, so Structure is skipped. */
{
  const add = (id, o) => { const w = WORK.find(x => x.id === id); if (!w) return; Object.assign(w, o.w); CASE[id] = o.c; MORE.gal[id] = o.gal; Object.assign(MORE.cap, o.cap); MORE.journ[id] = [[o.jt, o.js, w.flow.map(([n, t]) => [n, t, ''])]] };
  const facts = t => [['Role', 'Product design, UX, UI and the build'], ['Type', 'Self-started concept, 2026'], ['Platform', t], ['Status', 'A working build you can open']];

  add('noor', {
    w: { path: 'noor/index.html', kind: 'Planning a first home with an architect' },
    c: { lay: 'b', facts: facts('Phone first, works on desktop'),
      users: [['A couple building their first home', 'Never worked with an architect and choose together, on a phone, in the evening.', ['To show what they like without design words', 'A price range before they commit']]],
      pains: [['What style do you want?', 'The first question has no answer they can give.'], ['What will it cost?', 'The number arrives after the drawings.'], ['Late changes', 'Moving a wall later costs weeks.']],
      uflow: [['Opens Noor'], ['Walks through a real house'], ['Marks what they like in photos'], ['Enters plot size and finish'], ['Does the range fit the budget?', 'd'], ['Sends the brief to an architect', 'y'], ['Changes size or finish and checks again', 'n']],
      ia: ['Noor', [['Home', ['A house from door to evening']], ['Pictures', ['Mark what you like']], ['Cost', ['Plot, floors and finish', 'Price range']], ['How it works', ['What happens when']], ['Your brief', ['Likes, plot and estimate']]]],
      iaPic: ['nr-13', 'The cost screen: plot, built area, floors and finish set a price range with its breakdown.'],
      sys: { colors: [['#1E2A22', 'Forest'], ['#F2F1EC', 'Plaster'], ['#C9A46B', 'Timber'], ['#9DB8FF', 'Evening sky']], fonts: [['Host Grotesk', 'Host+Grotesk:wght@400..700', 'Headlines and text']], parts: ['Photo picker', 'Plot slider', 'Finish cards', 'Price range with breakdown', 'Brief summary'] }, tx: '#9DB8FF' },
    gal: [['The house', ['nr-1', 'nr-6', 'nr-7']], ['Planning', ['nr-13']]],
    cap: { 'nr-1': 'Home: walk through a first home before anyone builds it', 'nr-6': 'Put the sofa where the sun lands', 'nr-7': 'Stay until the lamps come on', 'nr-13': 'The cost screen: plot, floors and finish give a price range' },
    jt: 'No words, to a brief', js: 'From pictures to a brief an architect can read.'
  });

  add('ostrey', {
    w: { path: 'ostrey/index.html', kind: 'Kitchen shop with spare parts and care' },
    c: { lay: 'b', facts: facts('Phone first, works on desktop'),
      users: [['Someone replacing a cheap pan again', 'Would pay more once, but "made to last" sounds like marketing.', ['Proof it can be repaired', 'Clear prices before the cart']]],
      pains: [['A broken lid', 'The shop can only sell a whole new kettle.'], ['Made to last?', 'A claim with nothing behind it.'], ['Which one?', 'Three kettles, no way to compare.']],
      uflow: [['Opens Ostrey'], ['Picks a product'], ['Adds it to the cart'], ['Later: a part breaks?', 'd'], ['Orders just the spare part', 'y'], ['Uses the care steps and the brew timer', 'n']],
      ia: ['Ostrey', [['Shop', ['Coffee and tea', 'Cookware', 'Table', 'Home']], ['Sets', ['Build a set']], ['Spare parts', ['By product']], ['Care', ['Steps and reminders']], ['Brew timer', ['Make a better cup']], ['Compare', ['Side by side']]]],
      iaPic: ['os-8', 'Compare: three kettles side by side, down to what breaks first.'],
      sys: { colors: [['#2A1D14', 'Walnut'], ['#F3ECE1', 'Linen'], ['#7A3E1D', 'Rust'], ['#B9B4AA', 'Steel']], fonts: [['Newsreader', 'Newsreader:ital,wght@1,400..600', 'Italic headlines'], ['Albert Sans', 'Albert+Sans:wght@400..700', 'Text and prices']], parts: ['Product page', 'Set builder', 'Compare table', 'Spare part finder', 'Brew timer'] }, tx: '#F0A04B' },
    gal: [['Shop', ['os-1', 'os-3', 'os-5', 'os-8']], ['After the sale', ['os-9']]],
    cap: { 'os-1': 'Home: pieces for the table you gather around', 'os-3': 'A product page with price, delivery and care in view', 'os-5': 'Build a set of three or more', 'os-8': 'Compare three products side by side', 'os-9': 'The brew timer, a reason to come back each morning' },
    jt: 'Bought, to kept', js: 'From the first visit to a repair instead of a new one.'
  });

  add('offcut', {
    w: { path: 'offcut/index.html', kind: 'Meal photo app that plans with leftovers' },
    c: { lay: 'b', facts: facts('Phone app, works on desktop'),
      users: [['Someone who cooks a few nights a week', 'Wants to eat a bit better, with one hand free and a plate going cold.', ['A quick log without typing', 'A plan that uses what is left']]],
      pains: [['Logging takes too long', 'People stop after a few days.'], ['Exact but wrong', 'A photo cannot see the oil or what was left.'], ['Leftovers', 'Forgotten in the fridge.']],
      uflow: [['Takes a photo'], ['Checks the name'], ['Is the guess right?', 'd'], ['Says how much they ate', 'y'], ['Picks the right dish from other guesses', 'n']],
      ia: ['Offcut', [['Today', ['Plates on a table']], ['Plan', ['Tomorrow uses leftovers first']], ['Fridge', ['What is left']], ['Week', ['Look back']], ['How it works', ['What the photo can and cannot see']]]],
      iaPic: ['of-6', 'Today: the day set out as plates on one table.'],
      sys: { colors: [['#F5C12E', 'Yolk'], ['#3A1230', 'Plum'], ['#FFFFFF', 'Plate'], ['#5E8F2E', 'Greens']], fonts: [['Familjen Grotesk', 'Familjen+Grotesk:wght@400..700', 'Headlines and text']], parts: ['Camera button', 'Plate ring', 'Portion control', 'Day table', 'Fridge list'] }, tx: '#8FD14F' },
    gal: [['Meals', ['of-1', 'of-4', 'of-6']]],
    cap: { 'of-1': 'Home: photograph a meal to see what is in it', 'of-4': 'Planned for you, with leftovers first', 'of-6': 'Your day set out on one table' },
    jt: 'Plate, to plan', js: 'From a photo to tomorrow’s meals.'
  });
}
