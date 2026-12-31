/* Rally, a court booking app for a tennis and padel club, with an hours wallet (31 Dec). It takes Wellnest's place in the v2 portfolio.
   Loaded by v2.html after work6.js. The club, people, prices and bookings are samples; users and pains are concept assumptions, not research. */
{
  const i = WORK.findIndex(x => x.id === 'wellnest');
  const w = {
    id: 'rally', name: 'Rally', kind: 'Court booking with an hours wallet', open: 'Open Rally', path: 'rally/index.html', tags: ['Product design', 'UX and UI', 'Build'], c: '#0D2B22',
    line: 'Book a padel or tennis court in a few taps, join a game at your level, and keep the hours you don’t play.',
    hook: 'Rally is the app for a club in Karachi with three clay courts, three hard courts and six padel courts. A plan gives members hours each month instead of a fixed number of bookings. Peak hours count one and a half, and up to eight unused hours move to the next month. You pick a day, a length and a start time, and the free courts appear with their price in hours and in rupees. Open games show who is playing and at what level, so a fourth player can be found without a group chat.',
    problem: 'Club members usually book by phone or in a group chat, then find out at the desk what a court costs at that hour and whether their plan covers it. Unused plan hours vanish at the end of the month, which makes a monthly plan feel like a gamble. Finding a fourth for padel means asking around. My assumption, still to test, is that people would book more if what a booking costs from their own hours was on the screen before they confirmed, and if their unused hours were not lost.',
    who: 'Club members on a monthly plan, players who pay by the hour, and people looking for a game at their level.',
    basis: 'I looked at how club booking apps list courts by time and how padel apps match players by level, then asked what a member most needs to know before tapping Book. The club, the courts, the players, the coaches and every price are samples. Photos from Unsplash.',
    strip: ['ra-web-home', 'ra-m-book', 'ra-web-book', 'ra-m-checkout', 'ra-web-wallet', 'ra-m-join', 'ra-web-play', 'ra-m-hours', 'ra-web-coach', 'ra-m-me'],
    dec: [
      ['Hours, not bookings', 'A plan gives hours each month. A peak hour, from 5pm on weekdays and all weekend, uses one and a half. Up to eight unused hours move to the next month, and hours are spent in the order that wastes least: rolled over first, then the plan, then packs, which never lapse.', 'A plan with a number of bookings that resets on the 1st.', 'ra-web-wallet', 'The wallet on the home page: one tick per half hour, and the meter redrawn as it will look on 1 January', 'Rolling hours over costs the club some income. Capping it at eight keeps the plan worth having without giving away a month.'],
      ['Pick the time first, then the court', 'The booking page asks for a day, a length and a start time. Each time shows how many courts are free, and peak times are marked. The free courts appear underneath with the price in rupees and in your hours.', 'A grid of every court against every half hour.', 'ra-web-book', 'Booking on desktop: Saturday, 1.5 hours, the times with how many courts are free and the three free padel courts', 'A grid shows more at once. Most members know when they can play before they know which court they want.'],
      ['The cost before Book', 'Checkout shows what the booking takes from your hours, or what it costs by card and split between the players. If your plan does not cover peak times, the hours option says so instead of failing at the end.', 'A price shown only at the desk.', 'ra-m-checkout', 'Checkout on a phone: 2.5 hours from your balance or PKR 12,000 by card, split four ways', 'Two ways to pay make the page longer. Members on a plan see their hours first.'],
      ['Open games, by level', 'Games looking for players show the time, the court, the level wanted and who is in. Joining takes your share of the court from your hours or by card. Your own booking can be opened to players at a level you set.', 'Asking around in a group chat.', 'ra-web-play', 'Find a game on desktop: the level slider, filters and the games near your level marked', 'Levels are self-reported. A real club would want coaches to set them after a first game.'],
      ['Cancel free until a day before', 'Cancelling more than 24 hours ahead gives the hours back; later than that, they come back only if someone else books the court. The page says which one applies before you confirm, and Undo puts the booking back.', 'Cancelling by calling the desk.', 'ra-m-booked', 'A booking on a phone: the court, who is playing, and send, calendar, open to players and cancel', 'A late cancel that keeps the hours can feel harsh. Saying so before confirming is the fairest version.']
    ],
    next: [['Do members book more on hours than on bookings?', 'Hours used per member before and after the change'], ['Do open games fill?', 'Open games that reach their full number, and how long it takes'], ['Is the peak rule understood?', 'Bookings started at peak, then moved, on the checkout page']]
  };
  if (i > -1) WORK.splice(i, 1, w); else WORK.push(w);
  CASE.rally = {
    lay: 'b', facts: [['Role', 'Product design, UX, UI and the build'], ['Type', 'Self-started concept, 2026'], ['Platform', 'Phone first, works on desktop'], ['Status', 'A working build you can open']],
    users: [['A member on a plan', 'Plays twice a week after work and pays monthly.', ['To know what a booking costs in hours', 'Not to lose hours in a busy month']], ['A padel player without a four', 'Has a court, needs players at about the same level.', ['To find players without a group chat', 'To split the court fairly']], ['A beginner', 'Wants a first lesson, has no racket.', ['A coach who takes beginners', 'To borrow a racket']]],
    pains: [['What does it cost now?', 'The price changes at 5pm and on weekends.'], ['Hours that vanish', 'Unused plan hours are gone on the 1st.'], ['Finding a fourth', 'Asked around in a chat, often too late.'], ['Booking by phone', 'Calls to the desk for a time.']],
    uflow: [['Opens Rally'], ['Picks a day, a length and a time'], ['Sees the free courts with the price in hours'], ['Adds players and picks how to pay'], ['Enough hours?', 'd'], ['Books it, and the hours come off', 'y'], ['Pays by card or buys a pack', 'n']],
    ia: ['Rally', [['Club', ['Who’s on court', 'Your hours', 'Open games', 'Coaches', 'Plans']], ['Book', ['Day, length, time', 'Free courts', 'Checkout', 'Your booking']], ['Play', ['Open games', 'A game', 'Open your own', 'Padel ladder']], ['Coaches', ['All coaches', 'A coach and lesson times']], ['Me', ['Coming up', 'Games', 'Lessons', 'Hours and packs']]]],
    iaPic: ['ra-web-hours', 'Your hours: what is left, what happens on the 1st, the order hours are used, packs and history.'],
    wire: ['ra-web-w', 'ra-m-w'],
    sys: { colors: [['#0D2B22', 'Night court'], ['#F4F6F1', 'Line white'], ['#F2A33A', 'Sodium amber'], ['#9C4A2B', 'Clay'], ['#6E9C8E', 'Pack hours'], ['#E3E8E4', 'Soft']], fonts: [['Big Shoulders Display', 'Big+Shoulders+Display:wght@700;800', 'Court names, times and numbers'], ['Inter Tight', 'Inter+Tight:wght@400..700', 'Everything else']], parts: ['Hours meter, a tick per half hour', 'Day strip', 'Time strip with free counts', 'Court row with two prices', 'Pay with hours or card', 'Player picker', 'Game card with open places', 'Ladder row'] },
    tx: '#F2A33A'
  };
  Object.assign(SIZE, { 'c-rally-d': [2400, 1500], 'c-rally-m': [1100, 1955], 'f-rally-d': [1600, 1000], 'f-rally-m': [800, 1422], 'p-rally': [600, 1298] });
  for (const n of ['home', 'ruler', 'wallet', 'games', 'book', 'checkout', 'booked', 'play', 'match', 'coaches', 'coach', 'hours', 'packs', 'plans', 'ladder', 'me', 'w']) SIZE['ra-web-' + n] = [2000, 1250];
  for (const n of ['home', 'ruler', 'wallet', 'book', 'pick', 'checkout', 'booked', 'play', 'join', 'match', 'coaches', 'coach', 'hours', 'plans', 'ladder', 'me', 'w']) SIZE['ra-m-' + n] = [780, 1688];
  Object.assign(MORE.gal, { rally: [['Club', ['ra-web-home', 'ra-web-ruler', 'ra-web-wallet', 'ra-web-games']], ['Booking', ['ra-web-book', 'ra-web-checkout', 'ra-web-booked']], ['Playing', ['ra-web-play', 'ra-web-match', 'ra-web-ladder']], ['Coaches', ['ra-web-coaches', 'ra-web-coach']], ['Hours', ['ra-web-hours', 'ra-web-packs', 'ra-web-plans', 'ra-web-me']]] });
  Object.assign(MORE.cap, {
    'ra-web-home': 'Home: book a court, find a game, and your hours with what rolls into January', 'ra-web-ruler': 'Who’s on court: drag the line to a time and the free courts light up', 'ra-web-wallet': 'The hours meter redrawn as it will look on 1 January', 'ra-web-games': 'Open games dealt from a stack, with the places left',
    'ra-web-book': 'Booking: a day, a length, a start time, then the free courts with two prices', 'ra-web-checkout': 'Checkout: players, hours or card, extras and the summary', 'ra-web-booked': 'Booked: the court, the players, and send, calendar, open or cancel',
    'ra-web-play': 'Find a game: your level, sport and day, with games near your level marked', 'ra-web-match': 'A game: who is in, the open places and your share', 'ra-web-ladder': 'The padel ladder with challenges up to three places above you',
    'ra-web-coaches': 'Coaches with their days and rates', 'ra-web-coach': 'A coach: what they teach and the lesson times', 'ra-web-hours': 'Your hours: the 1st, the order used and packs', 'ra-web-packs': 'Packs of 10, 20 and 40 hours, and the history', 'ra-web-plans': 'Plans compared', 'ra-web-me': 'My bookings',
    'ra-m-home': 'Home on a phone', 'ra-m-book': 'Booking on a phone', 'ra-m-pick': 'Picking players', 'ra-m-checkout': 'Paying with hours or card', 'ra-m-booked': 'Booked', 'ra-m-play': 'Games on a phone', 'ra-m-join': 'Joining a game', 'ra-m-match': 'In the game', 'ra-m-hours': 'Hours on a phone', 'ra-m-me': 'My bookings on a phone',
    'ra-web-w': 'Wireframe of the booking page on desktop', 'ra-m-w': 'Wireframe of the booking page on a phone'
  });
  Object.assign(MORE.journ, { rally: [
    ['Booking a court', 'From a free time to a booked court, paid from your hours.', [
      ['ra-m-book', 'Pick the time', 'A day, a length, a start time. Each time says how many courts are free.', '#/book'],
      ['ra-m-pick', 'Add the players', 'People you have played with, up to four on a court.'],
      ['ra-m-checkout', 'Hours or card', 'What it takes from your hours, or the price split between you.'],
      ['ra-m-booked', 'Booked', 'Send it, add it to a calendar, open it to players or cancel.']]],
    ['Joining a game', 'Found by level, paid by share.', [
      ['ra-m-play', 'Games near your level', 'Set your level once and matching games are marked.', '#/play'],
      ['ra-m-join', 'Your share', 'Pay your part of the court in hours or by card.'],
      ['ra-m-match', 'You’re in', 'The host is told, and you can leave with Undo.']]]
  ] });
}
