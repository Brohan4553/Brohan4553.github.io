/* Halfsun seat maps: sections, prices (integer cents), availability and the SVG map for the four venue types.
   Sold seats are worked out from the show and seat id, so they stay the same after a reload. */
const SEATS = (() => {
  const ROWS = 'ABCDEFGHJKLMNOPQRSTUVWXYZ';
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return (h >>> 0) / 4294967295 };
  /* better mixed than hash() for neighbouring seat ids, so sold seats don't come out in stripes */
  const mix = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296 };
  const money = c => '€' + (c % 100 ? (c / 100).toFixed(2) : (c / 100).toLocaleString('en-GB'));
  const TYPE = { club: 'Club', theatre: 'Theatre', arena: 'Arena', open: 'Open-air' };
  const TYPE_NOTE = { club: 'Standing floor and pit, a raised tier at the back and a seated balcony', theatre: 'Seated: stalls, boxes, a dress circle and a balcony', arena: 'Standing floor, thirty-six seated blocks on two tiers and a club lounge', open: 'Outdoor standing, early entry and a VIP deck' };
  const MAX = 10; /* most tickets in one order */

  /* geometry helpers for the arena bowl */
  const P = (cx, cy, r, a) => { const t = (a - 90) * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)] };
  const arc = (cx, cy, r1, r2, a1, a2) => { const f = n => n.toFixed(1); const [x1, y1] = P(cx, cy, r2, a1), [x2, y2] = P(cx, cy, r2, a2), [x3, y3] = P(cx, cy, r1, a2), [x4, y4] = P(cx, cy, r1, a1); const big = a2 - a1 > 180 ? 1 : 0; return `M${f(x1)},${f(y1)} A${r2},${r2} 0 ${big} 1 ${f(x2)},${f(y2)} L${f(x3)},${f(y3)} A${r1},${r1} 0 ${big} 0 ${f(x4)},${f(y4)} Z` };
  const mid = (cx, cy, r1, r2, a1, a2) => P(cx, cy, (r1 + r2) / 2, (a1 + a2) / 2);
  const rect = (x, y, w, h, r = 8) => `M${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} H${x + r} Q${x},${y + h} ${x},${y + h - r} V${y + r} Q${x},${y} ${x + r},${y} Z`;

  /* section templates. kind ga = standing with a capacity, seats = reserved rows.
     rows x per seats, r0 = first row letter, taper = front rows lose a seat each side every n rows, aisles = gaps after these seat numbers in a full row.
     m = price multiplier, z = how close to the stage (more of it sells) */
  const T = {
    club: { vb: '0 0 360 312', stage: rect(110, 12, 140, 30), sections: [
      { id: 'pit', name: 'Front pit', lvl: 'Standing', kind: 'ga', cap: 200, m: 1.3, z: 1, note: 'Standing, right at the stage. Opens first.', d: rect(84, 52, 192, 40), at: [180, 76] },
      { id: 'floor', name: 'Floor', lvl: 'Standing', kind: 'ga', cap: 520, m: 1, z: .7, note: 'Standing in the main room.', d: rect(52, 98, 256, 104), at: [180, 154] },
      { id: 'tier', name: 'Raised tier', lvl: 'Standing', kind: 'ga', cap: 220, m: 1.1, z: .6, note: 'A step up behind the floor, so you see over the crowd. The bar is right behind you.', d: rect(52, 208, 256, 36), at: [180, 230] },
      { id: 'side', name: 'Side tier', lvl: 'Standing', kind: 'ga', cap: 90, m: 1, z: .5, short: 'Side', note: 'A raised step along the left wall, close to the stage and out of the crush.', d: rect(14, 98, 32, 146, 6), at: [30, 172], small: true },
      { id: 'access', name: 'Accessible platform', lvl: 'Standing', kind: 'ga', cap: 16, m: 1, z: .3, acc: true, short: 'Acc.', note: 'Raised, step-free platform with a clear view. A companion comes free.', d: rect(314, 98, 32, 146, 6), at: [330, 172], small: true },
      { id: 'bal-l', name: 'Balcony left', lvl: 'Balcony', kind: 'seats', rows: 5, per: 8, m: 1.3, z: .5, note: 'Seated, the left end of the balcony, an angled view of the stage.', d: rect(14, 252, 72, 52), at: [50, 282] },
      { id: 'balcony', name: 'Balcony', lvl: 'Balcony', kind: 'seats', rows: 5, per: 22, aisles: [11], m: 1.45, z: .6, note: 'Seated, a raised view straight down the room.', d: rect(92, 252, 176, 52), at: [180, 282] },
      { id: 'bal-r', name: 'Balcony right', lvl: 'Balcony', kind: 'seats', rows: 5, per: 8, m: 1.3, z: .5, note: 'Seated, the right end of the balcony, an angled view of the stage.', d: rect(274, 252, 72, 52), at: [310, 282] }
    ] },
    theatre: { vb: '0 0 360 336', stage: rect(110, 10, 140, 26), sections: [
      { id: 'front', name: 'Front stalls', lvl: 'Stalls', kind: 'seats', rows: 6, per: 24, taper: 3, aisles: [6, 18], m: 1.6, z: 1, note: 'Rows A to F, closest to the stage.', d: 'M98,44 H262 L272,86 H88 Z', at: [180, 69] },
      { id: 'stalls', name: 'Stalls', lvl: 'Stalls', kind: 'seats', rows: 15, per: 30, r0: 6, taper: 4, aisles: [7, 23], m: 1.25, z: .8, accRow: true, note: 'Rows G to V behind the front stalls. Step-free, with wheelchair spaces in the back row.', d: 'M86,92 H274 L286,172 H74 Z', at: [180, 136] },
      { id: 'boxes', name: 'Boxes', lvl: 'Boxes', kind: 'seats', rows: 8, per: 4, m: 1.9, z: .9, box: true, short: 'Box', note: 'Eight private boxes of four seats, four on each side of the stage.', d: rect(20, 44, 48, 128) + rect(292, 44, 48, 128), at: [44, 108], at2: [316, 108], small: true },
      { id: 'circle', name: 'Dress circle', lvl: 'Circle and balcony', kind: 'seats', rows: 9, per: 32, taper: 4, aisles: [8, 24], m: 1.1, z: .6, note: 'The first balcony, rows A to J, with a full view of the stage.', d: 'M44,186 Q180,210 316,186 L328,240 Q180,266 32,240 Z', at: [180, 222] },
      { id: 'upper', name: 'Balcony', lvl: 'Circle and balcony', kind: 'seats', rows: 8, per: 34, taper: 4, aisles: [8, 26], m: .8, z: .4, note: 'The top balcony, steep and further away. The cheapest seats.', d: 'M24,254 Q180,280 336,254 L346,304 Q180,332 14,304 Z', at: [180, 291] }
    ] },
    arena: (() => {
      const cx = 180, cy = 146, s = [];
      s.push({ id: 'gold', name: 'Golden circle', lvl: 'Floor', kind: 'ga', cap: 1500, m: 1.9, z: 1, note: 'Standing at the front of the stage, with its own entrance.', d: rect(130, 54, 100, 40), at: [180, 78] });
      s.push({ id: 'floor', name: 'Floor', lvl: 'Floor', kind: 'ga', cap: 4500, m: 1.3, z: .75, note: 'Standing behind the golden circle.', d: rect(110, 100, 140, 116), at: [180, 162] });
      const LN = 16, LA = 40, LS = 280 / LN;
      for (let i = 0; i < LN; i++) { const a0 = LA + i * LS, a1 = a0 + .7, a2 = a0 + LS - .7, side = a0 < 110 || a0 >= 250; const [x, y] = mid(cx, cy, 110, 144, a1, a2);
        s.push({ id: String(101 + i), name: 'Block ' + (101 + i), lvl: 'Lower tier', kind: 'seats', rows: 18, per: 22, taper: 6, m: side ? 1.35 : 1.05, z: side ? .8 : .55, accRow: i === 7 || i === 8, note: side ? 'Lower tier at the side of the stage, a close, angled view. 18 rows.' : 'Lower tier facing the stage from the end. 18 rows.', d: arc(cx, cy, 110, 144, a1, a2), at: [x, y], small: true }) }
      const UN = 20, UA = 34, US = 292 / UN;
      for (let i = 0; i < UN; i++) { const a0 = UA + i * US, a1 = a0 + .55, a2 = a0 + US - .55, side = a0 < 110 || a0 >= 250; const [x, y] = mid(cx, cy, 150, 184, a1, a2);
        s.push({ id: String(201 + i), name: 'Block ' + (201 + i), lvl: 'Upper tier', kind: 'seats', rows: 14, per: 26, taper: 7, m: side ? .85 : .7, z: side ? .5 : .35, note: side ? 'Upper tier at the side, high and steep. 14 rows.' : 'Upper tier at the far end, the cheapest seats. 14 rows.', d: arc(cx, cy, 150, 184, a1, a2), at: [x, y], small: true }) }
      const [lx, ly] = mid(cx, cy, 190, 208, 148, 212);
      s.push({ id: 'club', name: 'Club lounge', lvl: 'VIP', kind: 'seats', rows: 4, per: 18, aisles: [9], m: 3.2, z: .5, vip: true, note: 'VIP package: a padded seat at the back of the bowl, lounge with food and drinks, early entry and a poster.', perks: ['Padded seat, centre view', 'Lounge from doors with food and drinks', 'Own entrance, in an hour early', 'Signed tour poster'], d: arc(cx, cy, 190, 208, 148, 212), at: [lx, ly] });
      return { vb: '-32 -12 424 372', stage: rect(130, 16, 100, 28), sections: s };
    })(),
    open: { vb: '0 0 360 300', stage: rect(110, 12, 140, 28), sections: [
      { id: 'early', name: 'Early entry', lvl: 'Standing', kind: 'ga', cap: 1500, m: 1.2, z: .9, note: 'General admission, but the gates open an hour earlier for you.', d: rect(56, 52, 216, 48), at: [164, 78] },
      { id: 'ga', name: 'General admission', lvl: 'Standing', kind: 'ga', cap: 18000, m: 1, z: .6, note: 'The main field in front of the stage. Food and bars at the back.', d: rect(30, 108, 254, 172), at: [157, 196] },
      { id: 'vip', name: 'VIP deck', lvl: 'VIP', kind: 'ga', cap: 700, m: 2.6, z: .7, vip: true, short: 'VIP', note: 'VIP package: a raised deck at the side of the stage with its own bar, toilets and fast-lane entry.', perks: ['Raised viewing deck beside the stage', 'Own bar and toilets', 'Fast-lane entry', 'Free locker'], d: rect(294, 52, 56, 132), at: [322, 118], small: true },
      { id: 'access', name: 'Accessible platform', lvl: 'Standing', kind: 'ga', cap: 60, m: 1, z: .3, acc: true, short: 'Acc.', note: 'Step-free platform with a clear view and nearby toilets. A companion comes free.', d: rect(294, 192, 56, 88), at: [322, 236], small: true }
    ] }
  };

  const venueOf = d => VENUES.find(v => v.id === d.venue);
  const tpl = d => T[venueOf(d).type];
  const price = (d, sec) => { const face = Math.round(d.base * sec.m / 50) * 50; const fee = Math.max(250, Math.round(face * .08 / 50) * 50); return { face, fee, all: face + fee } };
  const ratio = (d, sec) => d.soldOut ? 1 : Math.min(.94, (d.demand || 0) * (.5 + .65 * sec.z));
  const rowName = (sec, i) => sec.box ? 'Box ' + (i + 1) : ROWS[(sec.r0 || 0) + i];
  /* seats in row i: front rows are shorter when a section tapers */
  const shrink = (sec, i) => sec.taper ? Math.floor((sec.rows - 1 - i) / sec.taper) : 0;
  const count = (sec, i) => sec.per - 2 * shrink(sec, i);
  const capOf = sec => { let n = 0; for (let i = 0; i < sec.rows; i++) n += count(sec, i); return n };

  /* the layout and what sold before this visit, worked out once per show and section */
  const memo = new Map();
  function base(d, sec) {
    const key = d.id + '|' + sec.id; if (memo.has(key)) return memo.get(key);
    const r = ratio(d, sec), rows = [], byId = new Map(); let free = 0;
    for (let i = 0; i < sec.rows; i++) {
      const row = rowName(sec, i), k = count(sec, i), s = shrink(sec, i), gaps = (sec.aisles || []).map(a => a - s), seats = [];
      let n = 1;
      while (n <= k) { /* people buy in twos to fours, so seats sell in small groups */
        const g = 2 + Math.floor(mix(d.id + '|' + sec.id + '|' + row + '|g' + n) * 3), sold = mix(d.id + '|' + sec.id + '|' + row + '|' + n) < r;
        for (let j = 0; j < g && n <= k; j++, n++) {
          const id = `${sec.id}|${row}|${n}`, acc = !!sec.accRow && i === sec.rows - 1 && (n === 1 || n === k);
          const blk = gaps.filter(a => n > a).length, st0 = sold && !(acc && mix(id + 'a') > r) ? 'sold' : 'free';
          const x = { n, id, row, st0, acc, blk, gap: gaps.includes(n) };
          seats.push(x); byId.set(id, x);
        }
      }
      /* a wheelchair space and the companion seat beside it are sold together */
      seats.forEach((x, j) => { if (x.acc) { const c = seats[j === 0 ? 1 : j - 1]; if (c && !c.acc) c.st0 = x.st0 } });
      free += seats.filter(x => x.st0 === 'free').length;
      rows.push({ row, seats });
    }
    const b = { rows, byId, free }; memo.set(key, b); return b;
  }

  /* taken = { seats: Set of 'sec|row|seat', ga: { sec: count } } from saved tickets */
  function seatGrid(d, sec, taken) {
    const b = base(d, sec);
    return b.rows.map(r => ({ row: r.row, seats: r.seats.map(x => ({ ...x, st: x.st0 === 'sold' || (taken && taken.seats.has(x.id)) ? 'sold' : 'free' })) }));
  }
  function left(d, sec, taken) {
    if (sec.kind === 'ga') return Math.max(0, Math.round(sec.cap * (1 - ratio(d, sec))) - ((taken && taken.ga[sec.id]) || 0));
    const b = base(d, sec); let n = b.free;
    if (taken) taken.seats.forEach(id => { const x = b.byId.get(id); if (x && x.st0 === 'free') n-- });
    return n;
  }
  function sections(d, taken) {
    const t = tpl(d), list = t.sections.map(s => ({ ...s, price: price(d, s), left: left(d, s, taken), total: s.kind === 'ga' ? s.cap : capOf(s) }));
    const ps = [...new Set(list.filter(s => !s.vip).map(s => s.price.face))].sort((a, b) => a - b);
    list.forEach(s => { s.tier = s.vip ? 'v' : String(Math.min(3, Math.floor(ps.indexOf(s.price.face) / Math.max(1, ps.length / 4)))) });
    return list;
  }
  const capacity = type => T[type].sections.reduce((n, s) => n + (s.kind === 'ga' ? s.cap : capOf(s)), 0);

  /* the best run of qty free seats side by side in one row, inside one block between aisles, nearest the middle */
  function runIn(r, qty) {
    const c = (r.seats.length + 1) / 2; let bestRun = null, bd = 1e9;
    for (let k = 0; k + qty <= r.seats.length; k++) { const run = r.seats.slice(k, k + qty);
      if (run.every(x => x.st === 'free' && !x.acc && x.blk === run[0].blk)) { const dd = Math.abs((run[0].n + run[qty - 1].n) / 2 - c); if (dd < bd) { bd = dd; bestRun = run } } }
    return bestRun;
  }
  /* best available: the closest row with qty together; if no row has that many, the fewest rows one behind the other (or boxes side by side) */
  function best(d, sec, qty, taken, acc) {
    const grid = seatGrid(d, sec, taken);
    if (acc) { for (let i = grid.length - 1; i >= 0; i--) { const s = grid[i].seats; for (let k = 0; k < s.length; k++) if (s[k].acc && s[k].st === 'free') { const comp = s[k + 1] && !s[k + 1].acc && s[k + 1].st === 'free' ? s[k + 1] : s[k - 1] && !s[k - 1].acc && s[k - 1].st === 'free' ? s[k - 1] : null; return comp ? [s[k], comp] : [s[k]] } } return null }
    for (const r of grid) { const run = runIn(r, qty); if (run) return run }
    /* split: two or three rows straight behind each other (lined up within two seats), or neighbouring boxes on the same side */
    const runsOf = (r, n) => { const out = [], c = (r.seats.length + 1) / 2; for (let k = 0; k + n <= r.seats.length; k++) { const run = r.seats.slice(k, k + n); if (run.every(x => x.st === 'free' && !x.acc && x.blk === run[0].blk)) out.push({ run, rel: (run[0].n + run[n - 1].n) / 2 - c }) } return out };
    for (let parts = 2; parts <= Math.min(qty, 3); parts++) {
      const sizes = Array.from({ length: parts }, (_, j) => Math.floor(qty / parts) + (j < qty % parts ? 1 : 0));
      if (sec.box && sizes[0] > sec.per) continue;
      let pick = null, pd = 1e9;
      for (let i = 0; i + parts <= grid.length; i++) {
        if (sec.box && Math.floor(i / 4) !== Math.floor((i + parts - 1) / 4)) continue; /* boxes 1 to 4 are one side of the stage, 5 to 8 the other */
        const cands = sizes.map((n, j) => runsOf(grid[i + j], n)); if (cands.some(c => !c.length)) continue;
        for (const a of cands[0]) { const rest = cands.slice(1).map(c => c.filter(b => sec.box || Math.abs(b.rel - a.rel) <= 2).sort((x, y) => Math.abs(x.rel - a.rel) - Math.abs(y.rel - a.rel))[0]); if (rest.every(Boolean)) { const dd = Math.abs(a.rel); if (dd < pd) { pd = dd; pick = [a, ...rest].map(x => x.run).flat() } } }
        if (pick) return pick;
      }
    }
    return null;
  }
  /* the overview map, sections coloured by price tier */
  function svg(d, list, sel) {
    const t = tpl(d), lab = (s, at) => `<text x="${at[0].toFixed(1)}" y="${(at[1] + 4).toFixed(1)}" class="sec-l${s.small ? ' sm' : ''}">${s.small ? (s.short || s.id) : s.name}</text>`;
    return `<svg class="smap ${venueOf(d).type}" viewBox="${t.vb}" role="img" aria-label="Seat map of ${esc2(venueOf(d).name)}. Choose a section from the list or tap it here."><path class="stage" d="${t.stage}"/><text class="stage-l" x="180" y="${t.stage.match(/,(\d+)/) ? +t.stage.match(/,(\d+)/)[1] + 19 : 30}">Stage</text>
      ${list.map(s => `<g class="sec t${s.tier}${s.left ? '' : ' so'}${s.id === sel ? ' on' : ''}" data-sec="${s.id}"><path d="${s.d}"/>${lab(s, s.at)}${s.at2 ? lab(s, s.at2) : ''}</g>`).join('')}</svg>`;
  }
  const esc2 = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* free wheelchair spaces in a seated section */
  const accFree = (d, sec, taken) => seatGrid(d, sec, taken).reduce((n, r) => n + r.seats.filter(x => x.acc && x.st === 'free').length, 0);
  return { TYPE, TYPE_NOTE, MAX, venueOf, price, sections, seatGrid, best, left, accFree, svg, money, hash, tpl, capacity };
})();
