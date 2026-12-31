/* Rally: sample data for a made-up tennis and padel club in Karachi. Every name, price and booking is a sample. */
(() => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const COURTS = [
    { id: 'c1', n: 'Clay 1', sport: 'tennis', surf: 'clay', where: 'Outdoor, lit', img: 'clay08', note: 'Red clay, brushed and watered every two hours. Slower ball, longer rallies.' },
    { id: 'c2', n: 'Clay 2', sport: 'tennis', surf: 'clay', where: 'Outdoor, lit', img: 'air04', note: 'Next to the café terrace. Shade on the far baseline after 4pm.' },
    { id: 'c3', n: 'Clay 3', sport: 'tennis', surf: 'clay', where: 'Outdoor, lit', img: 'clay02', note: 'The quiet court at the end. Coaches use it for juniors on weekday mornings.' },
    { id: 'h4', n: 'Hard 4', sport: 'tennis', surf: 'hard', where: 'Outdoor, lit', img: 'air02', note: 'Acrylic hard court, medium pace. Floodlit until 11pm.' },
    { id: 'h5', n: 'Hard 5', sport: 'tennis', surf: 'hard', where: 'Indoor', img: 'play13', note: 'Under the roof, so it plays in the rain and in June afternoons.' },
    { id: 'h6', n: 'Hard 6', sport: 'tennis', surf: 'hard', where: 'Indoor', img: 'play12', note: 'Indoor, with a ball machine you can book with the court.' },
    { id: 'p1', n: 'Padel 1', sport: 'padel', surf: 'glass', where: 'Indoor, glass', img: 'padel07', note: 'Panoramic glass on both ends. The court used for club nights.' },
    { id: 'p2', n: 'Padel 2', sport: 'padel', surf: 'glass', where: 'Indoor, glass', img: 'padel04', note: 'Glass walls, blue turf, sand topped up every Monday.' },
    { id: 'p3', n: 'Padel 3', sport: 'padel', surf: 'glass', where: 'Indoor, glass', img: 'padel06', note: 'Next to the changing rooms. Good for early sessions.' },
    { id: 'p4', n: 'Padel 4', sport: 'padel', surf: 'glass', where: 'Indoor, glass', img: 'padel02', note: 'Lessons run here on weekday evenings.' },
    { id: 'p5', n: 'Padel 5', sport: 'padel', surf: 'glass', where: 'Rooftop, lit', img: 'padel09', note: 'On the roof, open sky, the sea breeze in the evening.' },
    { id: 'p6', n: 'Padel 6', sport: 'padel', surf: 'glass', where: 'Rooftop, lit', img: 'night09', note: 'Rooftop with the city behind it. Best after sunset.' }
  ];
  /* price for an hour of court, in rupees; peak is after 5pm and all weekend */
  const RATE = { clay: [4000, 5500], hard: [5000, 6500], glass: [6000, 8000] };
  const OPEN = 6, CLOSE = 23;
  const PACKS = [{ id: 'k10', h: 10, price: 45000 }, { id: 'k20', h: 20, price: 84000 }, { id: 'k40', h: 40, price: 160000 }];
  const PLANS = [
    { id: 'day', n: 'Daytime', fee: 18000, h: 8, peak: false, line: 'Eight hours a month before 5pm on weekdays.' },
    { id: 'full', n: 'Full', fee: 32000, h: 12, peak: true, line: 'Twelve hours a month at any time, and booking 14 days ahead.' },
    { id: 'fam', n: 'Family', fee: 52000, h: 20, peak: true, line: 'Twenty hours shared by up to four people at one address.' }
  ];
  const FIRST = ['Ayesha', 'Bilal', 'Sana', 'Omar', 'Hira', 'Daniyal', 'Mahnoor', 'Faraz', 'Zoya', 'Kamran', 'Iqra', 'Hamza', 'Noor', 'Saad', 'Alina', 'Raza', 'Maryam', 'Fahad', 'Anum', 'Taimur', 'Rida', 'Usman', 'Sara', 'Arham'];
  const LAST = ['Siddiqui', 'Qureshi', 'Malik', 'Shaikh', 'Hussain', 'Baig', 'Javed', 'Ansari', 'Mirza', 'Khan', 'Raza', 'Iqbal'];
  const TONES = ['#2F6B4F', '#9C4A2B', '#1F4E79', '#6B5B2A', '#3C5A5A', '#7A3E3E', '#2E4A3A', '#5A4A6B'];
  const PLAYERS = FIRST.map((f, i) => ({
    id: 'u' + i, n: f + ' ' + LAST[i % LAST.length][0] + '.', full: f + ' ' + LAST[i % LAST.length], lv: Math.round((1.5 + rnd() * 4.8) * 2) / 2,
    sport: i % 3 === 0 ? 'tennis' : i % 3 === 1 ? 'padel' : 'both', hand: rnd() > .82 ? 'Left' : 'Right', side: rnd() > .5 ? 'Backhand side' : 'Forehand side',
    when: [['Weekday mornings'], ['Weekday evenings'], ['Weekends'], ['Weekday evenings', 'Weekends']][i % 4], tone: TONES[i % TONES.length], since: 2019 + (i % 7), played: 6 + Math.floor(rnd() * 120)
  }));
  const COACHES = [
    { id: 'k1', n: 'Ammar Baig', sport: 'tennis', img: 'play05', rate: 7000, days: ['Mon', 'Wed', 'Fri', 'Sat'], line: 'Technique for adults who learnt late. Video of your serve after every lesson.', focus: ['Serve', 'Footwork', 'Match play'] },
    { id: 'k2', n: 'Rabia Hussain', sport: 'padel', img: 'padel04', rate: 6500, days: ['Tue', 'Thu', 'Sat', 'Sun'], line: 'Beginners to the first league. Walls, lobs and when to come to the net.', focus: ['Walls', 'Lob and bandeja', 'Positioning'] },
    { id: 'k3', n: 'Junaid Mirza', sport: 'tennis', img: 'clay04', rate: 9000, days: ['Mon', 'Tue', 'Thu', 'Fri'], line: 'Clay court specialist. Builds points, not just strokes.', focus: ['Clay movement', 'Topspin', 'Tactics'] },
    { id: 'k4', n: 'Mehreen Ansari', sport: 'tennis', img: 'play10', rate: 6000, days: ['Wed', 'Sat', 'Sun'], line: 'Juniors aged 6 to 14, in groups of four, with a short report each month.', focus: ['Juniors', 'Groups', 'First match'] },
    { id: 'k5', n: 'Shayan Qureshi', sport: 'padel', img: 'padel06', rate: 8000, days: ['Mon', 'Wed', 'Fri'], line: 'For players already in a league. Drills at match pace, then a set.', focus: ['Smash', 'Pace', 'Doubles patterns'] },
    { id: 'k6', n: 'Tooba Javed', sport: 'both', img: 'play14', rate: 5500, days: ['Tue', 'Thu', 'Sat'], line: 'First time on a court? One hour, racket and balls lent, no kit needed.', focus: ['First lesson', 'Rules', 'Scoring'] }
  ];
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  /* booked blocks for a court on a day, in half hours from opening: [start, length] */
  const busyCache = {};
  const busy = (court, dayKey) => {
    const k = court + dayKey; if (busyCache[k]) return busyCache[k];
    let s = [...(court + dayKey)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 11) || 5; const r = () => (s = (s * 48271) % 2147483647) / 2147483647;
    const out = []; let t = Math.floor(r() * 3);
    while (t < (CLOSE - OPEN) * 2 - 1) {
      const peak = t >= (17 - OPEN) * 2 || (t >= 2 && t <= 6); const len = court[0] === 'p' ? 3 : 2 + (r() > .7 ? 1 : 0);
      if (r() < (peak ? .72 : .38)) { out.push([t, len]); t += len; } else t += 1 + Math.floor(r() * 2);
    }
    return (busyCache[k] = out.filter(([a, l]) => a + l <= (CLOSE - OPEN) * 2));
  };
  const MATCHES = [];
  const lvl = [[2, 3], [2.5, 3.5], [3, 4], [3.5, 4.5], [4, 5], [1.5, 2.5], [4.5, 5.5]];
  for (let i = 0; i < 16; i++) {
    const sport = i % 3 === 0 ? 'tennis' : 'padel'; const courts = COURTS.filter(c => c.sport === sport);
    const n = sport === 'padel' ? 4 : (i % 2 ? 4 : 2); const host = PLAYERS[(i * 5) % PLAYERS.length];
    const inn = [host, ...PLAYERS.filter(p => p !== host).sort(() => rnd() - .5).slice(0, Math.floor(rnd() * (n - 1)))];
    MATCHES.push({ id: 'm' + i, sport, court: courts[i % courts.length].id, day: i % 7, start: [9, 18, 19.5, 7, 20, 17, 10, 21][i % 8], len: sport === 'padel' ? 1.5 : 1, lv: lvl[i % lvl.length], n, host: host.id, inn: inn.map(p => p.id), kind: n === 2 ? 'Singles' : 'Doubles', note: ['Friendly, we keep score.', 'Looking for a fourth. Balls are ours.', 'Steady rallies, then a set.', 'Practice for the league next week.', 'Relaxed game after work.'][i % 5] });
  }
  const LADDER = PLAYERS.filter(p => p.sport !== 'tennis').slice(0, 14).sort((a, b) => b.lv - a.lv).map((p, i) => ({ p: p.id, pts: 900 - i * 37 - Math.floor(rnd() * 20), w: 12 - Math.floor(i / 2), l: 2 + Math.floor(i / 3) }));
  const FAQ = [
    ['Can I book without being a member?', 'Yes. Anyone can book up to 7 days ahead and pay by card. Members book 14 days ahead and use their hours.'],
    ['What happens to hours I do not use?', 'Up to 8 unused plan hours move to the next month on the 1st. Rolled hours are used first, and they lapse at the end of that month.'],
    ['Can my partner use my hours?', 'Yes, for a court you book with them. Hours come out of the balance of whoever books.'],
    ['When can I cancel?', 'Free until 24 hours before. After that the hours come back only if someone else takes the court.'],
    ['Do you lend rackets?', 'Yes, at the desk, free for your first three visits. Padel balls are sold in tubes of three.'],
    ['What counts as peak?', 'Weekdays from 5pm, and all day Saturday and Sunday. One hour of peak uses one and a half plan hours.'],
    ['Can juniors play?', 'Juniors under 14 play with an adult on court, or in a coached group.']
  ];
  window.RD = { COURTS, RATE, OPEN, CLOSE, PACKS, PLANS, PLAYERS, COACHES, DAYS, busy, MATCHES, LADDER, FAQ, byCourt: Object.fromEntries(COURTS.map(c => [c.id, c])), byPlayer: Object.fromEntries(PLAYERS.map(p => [p.id, p])) };
})();
