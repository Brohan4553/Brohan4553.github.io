/* Elsewhere engine: timetables, journey search, one quote() for booking, change, cancel and delays. */
'use strict';

const E = (() => {
  const HUB = { rail: 'rail', coach: 'coach', ferry: 'port', air: 'air' };
  const SAME = { rail: 12, coach: 15, port: 30, air: 60 };      // change inside one station
  const EXIT = { rail: 5, coach: 5, ferry: 10, air: 20 };       // getting off
  const PRE = { rail: 10, coach: 10, ferry: 30, air: 90 };      // be there before it leaves

  // seeded random
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rnd(s) { let t = hash(s) + 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }

  // dates are local calendar days 'YYYY-MM-DD'; times are UTC minutes since 1970
  const dayNum = d => { const [y, m, dd] = d.split('-').map(Number); return Date.UTC(y, m - 1, dd) / 864e5; };
  const dayStr = n => { const t = new Date(n * 864e5); return t.getUTCFullYear() + '-' + String(t.getUTCMonth() + 1).padStart(2, '0') + '-' + String(t.getUTCDate()).padStart(2, '0'); };
  const today = () => { const t = new Date(); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
  const addDays = (d, k) => dayStr(dayNum(d) + k);
  const nowAbs = () => Math.floor(Date.now() / 60000);
  const local = (abs, city) => abs + CITIES[city].tz * 60;
  const hm = (abs, city) => { const m = ((local(abs, city) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const dayOff = (abs, city, date) => Math.floor(local(abs, city) / 1440) - dayNum(date);
  const dur = m => { const h = Math.floor(m / 60), r = m % 60; return h ? (r ? `${h} h ${r} min` : `${h} h`) : `${r} min`; };
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const nice = d => { const t = new Date(dayNum(d) * 864e5); return `${DAYS[t.getUTCDay()]} ${t.getUTCDate()} ${MON[t.getUTCMonth()]}`; };
  const wd = d => new Date(dayNum(d) * 864e5).getUTCDay();

  function km(a, b) {
    const [la1, lo1] = CITIES[a].ll, [la2, lo2] = CITIES[b].ll, r = Math.PI / 180;
    const x = Math.sin((la2 - la1) * r / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin((lo2 - lo1) * r / 2) ** 2;
    return 6371 * 2 * Math.asin(Math.sqrt(x));
  }

  // adjacency
  const ADJ = {};
  Object.keys(CITIES).forEach(c => ADJ[c] = []);
  LINKS.forEach((L, li) => { ADJ[L[0]].push([li, 0]); ADJ[L[1]].push([li, 1]); });
  const ends = (li, dir) => dir ? [LINKS[li][1], LINKS[li][0]] : [LINKS[li][0], LINKS[li][1]];

  // timetable for one link, one direction, one day (stable times, prices vary by day)
  function services(li, dir, date) {
    const [a, b, mode, mins, base, n, first, op, fl = ''] = LINKS[li];
    const [from, to] = ends(li, dir), D = dayNum(date), out = [];
    const f0 = first + (dir ? 20 : 0), end = 21 * 60 + 30;
    const gap = n > 1 ? Math.max(30, (Math.max(end, f0 + 60) - f0) / (n - 1)) : 0;
    for (let i = 0; i < n; i++) {
      let t = Math.round((f0 + gap * i + (i ? (rnd(`j${li}${dir}${i}`) - .5) * 20 : 0)) / 5) * 5;
      if (t >= 1440) t -= 1440;
      const dep = D * 1440 + t - CITIES[from].tz * 60;
      const d = mode === 'air' ? mins + Math.round((rnd(`d${li}${dir}${i}`) - .5) * 10) : mins;
      const peak = (t >= 420 && t < 570) || (t >= 1020 && t < 1170) ? 1.15 : 1;
      const wk = [0, 5].includes(wd(date)) ? 1.1 : 1;
      const price = Math.max(5, Math.round(base * (0.82 + rnd(`p${li}${dir}${i}${date}`) * 0.5) * peak * wk));
      out.push({ li, dir, i, mode, from, to, dep, arr: dep + d, op, price, foot: fl.includes('f'), night: fl.includes('n') && t >= 1200, fast: fl.includes('x') });
    }
    return out;
  }
  const svcKey = s => `${s.li}.${s.dir}.${s.i}.${s.dep}`;
  function svcFromKey(k) {
    const [li, dir, i, dep] = k.split('.').map(Number);
    const fromC = ends(li, dir)[0];
    const date = dayStr(Math.floor((dep + CITIES[fromC].tz * 60) / 1440));
    return services(li, dir, date).find(s => s.i === i);
  }

  const hubOf = (city, mode) => CITIES[city].h[HUB[mode]];
  function connect(prev, mode, city) {
    const h1 = HUB[prev.mode], h2 = HUB[mode];
    if (h1 === h2) return { walk: 0, need: SAME[h1] };
    const walk = Math.round((CITIES[city].h[h1][1] + CITIES[city].h[h2][1]) * 0.85);
    return { walk, need: EXIT[prev.mode] + walk + PRE[mode] };
  }
  const isProtected = (a, b) => (a.mode === 'rail' && b.mode === 'rail') || a.op === b.op;

  // all simple paths up to 3 legs
  function paths(from, to) {
    const out = [];
    (function go(c, seen, legs) {
      if (legs.length && c === to) { out.push(legs.slice()); return; }
      if (legs.length === 3) return;
      for (const [li, dir] of ADJ[c]) {
        const [, nx] = ends(li, dir);
        if (seen.has(nx)) continue;
        seen.add(nx); legs.push([li, dir]); go(nx, seen, legs); legs.pop(); seen.delete(nx);
      }
    })(from, new Set([from]), []);
    return out;
  }
  function staticCost(p) {
    let t = 0, prev = null;
    p.forEach(([li, dir]) => { const L = LINKS[li], m = L[2]; t += L[3]; if (prev) t += connect({ mode: prev }, m, ends(li, dir)[0]).need; else t += PRE[m]; prev = m; });
    return t;
  }

  function build(legs, date) {
    const from = legs[0].from, to = legs[legs.length - 1].to;
    const a0 = hubOf(from, legs[0].mode), a1 = hubOf(to, legs[legs.length - 1].mode);
    const conns = [];
    for (let k = 1; k < legs.length; k++) {
      const c = connect(legs[k - 1], legs[k].mode, legs[k].from);
      conns.push({ walk: c.walk, gap: legs[k].dep - legs[k - 1].arr, buffer: legs[k].dep - legs[k - 1].arr - c.need, protected: isProtected(legs[k - 1], legs[k]), city: legs[k].from, need: c.need });
    }
    const start = legs[0].dep - PRE[legs[0].mode] - a0[1], end = legs[legs.length - 1].arr + EXIT[legs[legs.length - 1].mode] + a1[1];
    const modes = [...new Set(legs.map(l => l.mode))];
    return { id: date + '~' + legs.map(svcKey).join('_'), date, from, to, legs, conns, start, end, dur: end - start, price: legs.reduce((s, l) => s + l.price, 0), changes: legs.length - 1, modes, a0, a1 };
  }
  function fromId(id) {
    const [date, rest] = id.split('~');
    const legs = rest.split('_').map(svcFromKey);
    return legs.every(Boolean) ? build(legs, date) : null;
  }

  // next service of a link/dir leaving at or after t (searches up to 2 days)
  function nextSvc(li, dir, t, date) {
    for (let k = 0; k < 3; k++) { const s = services(li, dir, addDays(date, k)).find(x => x.dep >= t); if (s) return s; }
    return null;
  }

  const cache = new Map();
  function search(from, to, date) {
    const key = from + to + date;
    if (cache.has(key)) return cache.get(key);
    let ps = paths(from, to).map(p => [p, staticCost(p)]);
    if (!ps.length) { cache.set(key, []); return []; }
    const best = Math.min(...ps.map(x => x[1]));
    ps = ps.filter(x => x[1] <= best * 1.9 + 90).map(x => x[0]);
    const now = nowAbs(), res = [];
    for (const p of ps) {
      for (const s0 of services(p[0][0], p[0][1], date)) {
        if (s0.dep - PRE[s0.mode] < now) continue;
        const legs = [s0]; let ok = true;
        for (let k = 1; k < p.length; k++) {
          const prev = legs[k - 1], [li, dir] = p[k], m = LINKS[li][2];
          let need = connect(prev, m, prev.to).need;
          if (!isProtected(prev, { mode: m, op: LINKS[li][7] })) need += 15;   // separate tickets: keep extra room
          const s = nextSvc(li, dir, prev.arr + need, date);
          if (!s || s.dep - prev.arr > 10 * 60) { ok = false; break; }
          legs.push(s);
        }
        if (ok) res.push(build(legs, date));
      }
    }
    // drop journeys another one beats on every count
    const keep = res.filter(j => !res.some(k => k !== j && k.start >= j.start && k.end <= j.end && k.price <= j.price && k.changes <= j.changes && (k.start > j.start || k.end < j.end || k.price < j.price || k.changes < j.changes)));
    const fast = Math.min(...keep.map(j => j.dur));
    const out = keep.filter(j => j.dur <= fast * 2.4).sort((a, b) => a.start - b.start).slice(0, 48);
    out.forEach(j => { j.fastest = j.dur === fast; });
    const cheap = Math.min(...out.map(j => j.price)); out.forEach(j => { j.cheapest = j.price === cheap; });
    cache.set(key, out);
    return out;
  }
  function minPrice(from, to, date) { const r = search(from, to, date); return r.length ? Math.min(...r.map(j => j.price)) : null; }

  // drive yourself
  function drive(from, to) {
    if (CITIES[from].isl || CITIES[to].isl) return null;
    const d = km(from, to) * 1.28; if (d > 1150) return null;
    const mins = Math.round(d / 78 * 60 + Math.floor(d / 78 / 2) * 15);
    const cross = CITIES[from].c !== CITIES[to].c;
    return { km: Math.round(d), mins, fee: from === to ? 0 : cross ? 120 : 45, days: Math.max(1, Math.ceil(mins / 600)), cross };
  }

  // fares
  const fareOf = (mode, id) => FARES[mode].find(f => f.id === id) || FARES[mode][0];
  const lk = l => svcKey(l);

  /* order = { out: id, back: id|null, pax: {ad, ch, inf}, fare: {legKey: fareId}, seat: {legKey: [{id, fee}]},
     acc: {legKey: 'deck'|'recl'|'cabin2'|'cabin4'}, veh: type|null, pets: n, bikes: n, bags: {legKey: n}, car: {cls, extras[], from, to, days} } */
  function quote(o) {
    const lines = [], issues = [], pax = o.pax, ppl = pax.ad + pax.ch;
    const trips = [o.out, o.back].filter(Boolean).map(id => typeof id === 'string' ? fromId(id) : id);
    trips.forEach((j, ti) => j.legs.forEach(l => {
      const key = lk(l), f = fareOf(l.mode, (o.fare || {})[key]), M = MODE[l.mode], tag = `${CITIES[l.from].n} to ${CITIES[l.to].n}`;
      const unit = Math.round(l.price * f.k);
      let t = unit * pax.ad + Math.round(unit * M.child) * pax.ch + (l.mode === 'air' ? 25 * pax.inf : 0);
      lines.push({ key, trip: ti, kind: 'fare', label: `${MODE[l.mode].n}, ${tag}, ${f.n}`, amt: t });
      const seats = (o.seat || {})[key] || [];
      const sf = seats.reduce((s, x) => s + x.fee, 0);
      if (sf) lines.push({ key, trip: ti, kind: 'seat', label: `Chosen seats, ${tag}`, amt: sf });
      if (l.mode === 'ferry') {
        const a = (o.acc || {})[key] || 'deck';
        if (a === 'recl') lines.push({ key, trip: ti, kind: 'acc', label: `Reclining seats, ${tag}`, amt: SEATX.ferry.recl * ppl });
        if (a === 'cabin2' || a === 'cabin4') {
          const n = Math.ceil(ppl / (a === 'cabin2' ? 2 : 4));
          lines.push({ key, trip: ti, kind: 'acc', label: `${n > 1 ? n + ' cabins' : 'Cabin'} for ${a === 'cabin2' ? 2 : 4}, ${tag}`, amt: SEATX.ferry[a] * n });
        }
        if (o.veh) {
          if (l.foot) issues.push(`The ${hm(l.dep, l.from)} boat from ${CITIES[l.from].n} takes foot passengers only, so your ${VEH[o.veh][0].toLowerCase()} can't come.`);
          else lines.push({ key, trip: ti, kind: 'veh', label: `${VEH[o.veh][0]}, ${tag}`, amt: VEH[o.veh][1] });
        }
      }
      if (o.pets) {
        if (!M.petOk) issues.push(`Coaches don't take pets (${tag}).`);
        else if (M.pet) lines.push({ key, trip: ti, kind: 'pet', label: `${o.pets > 1 ? o.pets + ' pets' : 'Pet'}, ${tag}`, amt: M.pet * o.pets });
      }
      if (o.bikes) lines.push({ key, trip: ti, kind: 'bike', label: `${o.bikes > 1 ? o.bikes + ' bikes' : 'Bike'}, ${tag}`, amt: M.bike * o.bikes });
      if (l.mode === 'air') { const b = (o.bags || {})[key] || 0; if (b) lines.push({ key, trip: ti, kind: 'bag', label: `${b} checked ${b > 1 ? 'bags' : 'bag'}, ${tag}`, amt: 32 * b }); }
    }));
    if (o.car) {
      const c = CARS.find(x => x.id === o.car.cls) || CARS[0], dv = drive(o.car.from, o.car.to);
      const days = o.car.days || (dv ? dv.days : 1);
      lines.push({ key: 'car', trip: 0, kind: 'car', label: `${c.n} car, ${days} ${days > 1 ? 'days' : 'day'}`, amt: c.day * days });
      if (dv && dv.fee) lines.push({ key: 'car', trip: 0, kind: 'car', label: `One-way drop-off${dv.cross ? ', other country' : ''}`, amt: dv.fee });
      (o.car.extras || []).forEach(x => lines.push({ key: 'car', trip: 0, kind: 'car', label: CAREX[x][0], amt: CAREX[x][1] * days }));
    }
    return { lines, issues, total: lines.reduce((s, l) => s + l.amt, 0), trips };
  }

  // what you get back if you cancel now (never more than you paid)
  function refund(o, paidLines, at = nowAbs()) {
    const trips = [o.out, o.back].filter(Boolean).map(fromId);
    let back = 0; const rows = [];
    trips.forEach(j => j.legs.forEach(l => {
      const key = lk(l), f = fareOf(l.mode, (o.fare || {})[key]);
      const paid = paidLines.filter(x => x.key === key).reduce((s, x) => s + x.amt, 0);
      const hrs = (l.dep - at) / 60, open = l.dep > at && (f.refund > 0) && hrs >= (f.until || 0);
      const r = open ? Math.round(paid * f.refund) : 0;
      rows.push({ key, leg: l, fare: f, paid, back: Math.min(r, paid), why: l.dep <= at ? 'Already left' : !f.refund ? `${f.n} fares can't be refunded` : hrs < (f.until || 0) ? `Too close to departure for a refund` : `${Math.round(f.refund * 100)}% back on ${f.n}` });
      back += Math.min(r, paid);
    }));
    const car = paidLines.filter(x => x.key === 'car').reduce((s, x) => s + x.amt, 0);
    if (car) { rows.push({ key: 'car', paid: car, back: car, why: 'Free cancellation on hire cars' }); back += car; }
    const paid = paidLines.reduce((s, x) => s + x.amt, 0);
    return { rows, back: Math.min(back, paid), paid };
  }

  // moving a whole direction to another journey on the same route
  function changeQuote(o, which, newId) {
    const old = fromId(o[which]), nu = fromId(newId);
    const ppl = o.pax.ad + o.pax.ch;
    let fee = 0, diff = 0, blocked = null;
    old.legs.forEach((l, k) => {
      const f = fareOf(l.mode, o.fare[lk(l)]);
      if (f.change === null) blocked = blocked || `${f.n} fares can't be changed (${CITIES[l.from].n} to ${CITIES[l.to].n}).`;
      fee += (f.change || 0) * ppl;
      const nl = nu.legs[k];
      if (nl) diff += Math.max(0, Math.round(nl.price * f.k) - Math.round(l.price * f.k)) * ppl;
    });
    return { fee, diff, total: fee + diff, blocked, nu };
  }
  // alternatives that use the same services pattern
  function alternatives(id, date) {
    const j = fromId(id), sig = j.legs.map(l => l.li + '.' + l.dir).join('_');
    return search(j.from, j.to, date || j.date).filter(x => x.legs.map(l => l.li + '.' + l.dir).join('_') === sig && x.id !== id);
  }

  // what a delay on one leg does to the rest of the journey
  function delay(id, legIdx, mins, fareMap = {}, ppl = 1) {
    const j = fromId(id), steps = [], newArr = j.legs.map(l => l.arr);
    let t = j.legs[legIdx].arr + mins; newArr[legIdx] = t;
    for (let k = legIdx + 1; k < j.legs.length; k++) {
      const l = j.legs[k], c = j.conns[k - 1];
      if (t + c.need <= l.dep) { steps.push({ k, kept: true, leg: l, conn: c }); t = l.arr; newArr[k] = t; continue; }
      const nx = nextSvc(l.li, l.dir, t + c.need, j.date), f = fareOf(l.mode, fareMap[lk(l)]);
      const cost = c.protected ? 0 : f.change === null ? nx.price * ppl : f.change * ppl;
      steps.push({ k, kept: false, leg: l, next: nx, conn: c, cost, fare: f, protected: c.protected });
      t = nx.arr; newArr[k] = t;
    }
    const lastK = j.legs.length - 1, late = Math.max(0, newArr[lastK] - j.legs[lastK].arr);
    // compensation: only the through-ticket that ran late, and only on trains
    let e = legIdx, price = 0;
    while (true) { price += Math.round(j.legs[e].price * fareOf(j.legs[e].mode, fareMap[lk(j.legs[e])]).k) * ppl; if (e < lastK && j.conns[e].protected) e++; else break; }
    const chainLate = Math.max(0, newArr[e] - j.legs[e].arr);
    const pct = j.legs[legIdx].mode === 'rail' ? (chainLate >= 120 ? 50 : chainLate >= 60 ? 25 : 0) : 0;
    return { j, steps, late, finalArr: newArr[lastK], comp: Math.round(price * pct / 100), pct, chainLate, extra: steps.reduce((s, x) => s + (x.cost || 0), 0) };
  }

  return { hash, rnd, today, addDays, dayNum, nice, hm, dayOff, dur, km, services, search, minPrice, fromId, drive, quote, refund, changeQuote, alternatives, delay, fareOf, lk, hubOf, nextSvc, svcKey, PRE, EXIT };
})();
