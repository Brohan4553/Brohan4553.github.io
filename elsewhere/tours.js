/* Elsewhere trips: catalogue, type pages, trip pages, joining a departure, and the trips sections on the home page.
   Loaded after app.js; uses its helpers ($, esc, eur, mi, I, sheet, toast, trips(), saveTrips(), go, on, teardown). */
'use strict';

const PN = c => CITIES[c] ? CITIES[c].n : PLACES[c].n;
const PC = c => CITIES[c] ? CITIES[c].c.replace(/^.*, /, '') : PLACES[c].c;
const TOUR = id => TOURS.find(t => t.id === id);
const TT = id => TTYPES.find(t => t.id === id);
const MONS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const niceY = d => `${E.nice(d)} ${d.slice(0, 4)}`;
const monthOf = d => +d.slice(5, 7);
const small = t => t.max <= 10;
const typesOf = t => small(t) ? [t.type, 'small'] : [t.type];
const tDays = t => t.stays.reduce((s, x) => s + x[1], 0) + 1;
const tNights = t => tDays(t) - 1;
const tStart = t => t.stays[0][0], tEnd = t => t.stays[t.stays.length - 1][0];
const thumb = im => `img/s/${im}.webp`;
const DEPOSIT = 150, BAL_DAYS = 60;
const daysTo = d => E.dayNum(d) - E.dayNum(E.today());

/* ---------- departures, seats and prices: one place for all of it ---------- */
const SEASON = m => m === 7 || m === 8 ? 1.12 : m === 6 || m === 9 ? 1.06 : m === 12 || m <= 2 ? .92 : 1;
function myTourSeats(id, d) { return trips().filter(b => b.kind === 'tour' && b.tour === id && b.dep === d && b.status !== 'cancelled').reduce((s, b) => s + b.n, 0); }
function tourDeps(t) {
  if (tourDeps.c[t.id]) return tourDeps.c[t.id].map(x => withSeats(t, x));
  const out = [], first = E.addDays(E.today(), 10), dow = new Date(E.dayNum(first) * 864e5).getUTCDay();
  const wanted = [6, 6, 5, 0, 1][E.hash(t.id) % 5];
  let d = E.addDays(first, (wanted - dow + 7) % 7), k = 0;
  while (out.length < 10 && k < 60) {
    if (t.months.includes(monthOf(d))) {
      const r = E.rnd(t.id + d), near = clamp(1 - daysTo(d) / 200, 0, 1);
      const taken = r > .93 ? t.max : clamp(Math.round(t.max * (.12 + r * .55 + near * .3)), 0, t.max);
      out.push({ d, end: E.addDays(d, tDays(t) - 1), price: Math.round(t.base * SEASON(monthOf(d)) / 5) * 5, taken });
    }
    d = E.addDays(d, t.every); k++;
  }
  tourDeps.c[t.id] = out;
  return out.map(x => withSeats(t, x));
}
tourDeps.c = {};
function withSeats(t, x) {
  const mine = myTourSeats(t.id, x.d), left = Math.max(0, t.max - x.taken - mine), going = x.taken + mine;
  return Object.assign({}, x, { mine, left, going, sure: going >= t.min, full: left === 0 });
}
const seatNote = (t, x) => x.full ? 'Full' : x.left <= 4 ? `${x.left} seat${x.left > 1 ? 's' : ''} left` : x.sure ? 'Going ahead' : `Goes ahead with ${t.min} booked`;
function nextDep(t, month) { return tourDeps(t).find(x => !x.full && (!month || x.d.slice(0, 7) === month)) || null; }
function tourQuote(t, x, n, room) {
  const own = room === 'own' && t.single > 0, lines = [{ label: `${n} × ${eur(x.price)}${own ? '' : ', sharing a twin room'}`, amt: n * x.price }];
  if (own) lines.push({ label: `Rooms of your own, ${n} × ${eur(t.single)}`, amt: n * t.single });
  const total = lines.reduce((s, l) => s + l.amt, 0), canDep = daysTo(x.d) >= BAL_DAYS;
  return { lines, total, canDep, deposit: canDep ? DEPOSIT * n : total, due: E.addDays(x.d, -BAL_DAYS) };
}

/* ---------- legs: the trains and ferries of a trip, on the timetable for that departure ---------- */
const HOW = { rail: 'Train', coach: 'Coach', ferry: 'Ferry', air: 'Flight', car: 'Minibus', van: 'Minibus', local: 'Local train', boat: 'Boat' };
function tourLegs(t, d) {
  const legs = []; let day = 1;
  t.stays.forEach((s, i) => {
    day += s[1]; const nx = t.stays[i + 1]; if (!nx || !s[3]) return;
    const [m, txt] = s[3].split(':'), a = s[0], b = nx[0], date = E.addDays(d, day - 1);
    let j = null;
    if (MN[m] && CITIES[a] && CITIES[b] && linkIdx(a, b, m)) { try { j = chain([[a, b, m]], date, '09:00'); } catch (e) { j = null; } if (!j || !j.legs.length || j.date !== date) { try { j = chain([[a, b, m]], date, '06:00'); } catch (e) { j = null; } } }
    legs.push({ a, b, m: MN[m] ? m : m === 'car' || m === 'van' ? 'car' : m === 'local' ? 'rail' : m === 'boat' ? 'ferry' : 'walk', kind: m, txt, day, date, j: j && j.legs.length ? j : null });
  });
  return legs;
}
function legLine(l) {
  if (l.j) {
    const s = l.j.legs[0];
    return `${mi(l.m)}<div class="tg-lt"><b>${MN[l.m]}, ${esc(PN(l.a))} to ${esc(PN(l.b))}</b><span>${esc(OPN(s.op))}, ${E.hm(s.dep, l.a)} ${esc(E.hubOf(l.a, l.m)[0])}, arrive ${E.hm(s.arr, l.b)} ${esc(E.hubOf(l.b, l.m)[0])}. On the Elsewhere timetable, booked for you.</span></div><a class="btn ghost sm" href="#/s/${l.a}/${l.b}/${l.date}?m=${l.m}">See it</a>`;
  }
  const t = l.txt || (l.kind === 'car' ? 'Our minibus' : HOW[l.kind] || 'Arranged by the trip');
  return `${mi(l.m)}<div class="tg-lt"><b>${HOW[l.kind] || 'Transfer'}, ${esc(PN(l.a))} to ${esc(PN(l.b))}</b><span>${esc(t)}. Arranged by the trip, not on the timetable.</span></div>`;
}

/* ---------- cards ---------- */
function tourCard(t, month, k = 0) {
  const x = nextDep(t, month), all = tourDeps(t);
  const from = x ? x.price : Math.min(...all.map(y => y.price));
  return `<a class="tg-card" href="#/tour/${t.id}${month ? '?m=' + month : ''}" style="--k:${k}"><span class="tg-im"><img src="${thumb(t.img)}" alt="" loading="lazy" style="${t.pos ? `object-position:${t.pos}` : ''}"></span>
  <span class="tg-b"><span class="tg-ty">${esc(TT(t.type).n)}${small(t) ? `, ${t.max} seats` : ''}</span><b>${esc(t.n)}</b><span class="tg-m">${tDays(t)} days, ${esc(PN(tStart(t)))} to ${esc(PN(tEnd(t)))}</span>
  <span class="tg-f"><span>${x ? `Next ${E.nice(x.d)}${x.left <= 4 ? `, <em>${x.left} left</em>` : ''}` : 'No seats on these dates'}</span><span class="tg-p">from <b>${eur(from)}</b></span></span></span></a>`;
}

/* ---------- the catalogue ---------- */
const LENS = [['', 'Any length'], ['s', 'Up to 5 days'], ['m', '6 to 8 days'], ['l', '9 days or more']];
const lenOk = (t, l) => !l || (l === 's' ? tDays(t) <= 5 : l === 'm' ? tDays(t) >= 6 && tDays(t) <= 8 : tDays(t) >= 9);
const months12 = () => { const out = [], t = E.today(); let y = +t.slice(0, 4), m = +t.slice(5, 7); for (let i = 0; i < 12; i++) { out.push(`${y}-${String(m).padStart(2, '0')}`); m++; if (m > 12) { m = 1; y++; } } return out; };
const monLabel = ym => `${MONS[+ym.slice(5, 7) - 1]} ${ym.slice(0, 4)}`;
function tourFilter(f) {
  let L = TOURS.filter(t => (!f.type || typesOf(t).includes(f.type)) && (!f.reg || t.reg === f.reg) && lenOk(t, f.len));
  L = L.map(t => [t, nextDep(t, f.mon)]).filter(([t, x]) => !f.mon || x).filter(([t, x]) => !f.max || (x ? x.price : t.base) <= +f.max);
  const sorts = { soon: ([, a], [, b]) => (a ? a.d : '9').localeCompare(b ? b.d : '9'), price: ([t, a], [u, b]) => (a ? a.price : t.base) - (b ? b.price : u.base), short: ([t], [u]) => tDays(t) - tDays(u) };
  return L.sort(sorts[f.sort] || sorts.soon).map(([t]) => t);
}
function chipsR(name, opts, cur) { return `<div class="tg-chips" role="radiogroup" aria-label="${name}">${opts.map(([v, l]) => `<label class="tg-chip"><input type="radio" name="${name}" value="${v}" ${String(cur || '') === v ? 'checked' : ''}><span>${esc(l)}</span></label>`).join('')}</div>`; }
function filterForm(f) {
  return `<form class="tg-ff" id="tff" aria-label="Filter trips">
  <fieldset><legend>Type</legend>${chipsR('type', [['', 'All'], ...TTYPES.map(t => [t.id, t.n])], f.type)}</fieldset>
  <fieldset><legend>Length</legend>${chipsR('len', LENS, f.len)}</fieldset>
  <fieldset><legend>Region</legend>${chipsR('reg', [['', 'Anywhere'], ...REGIONS.map(r => [r, r])], f.reg)}</fieldset>
  <label class="fld solo"><span class="fl">Leaving in</span><select name="mon"><option value="">Any month</option>${months12().map(m => `<option value="${m}" ${f.mon === m ? 'selected' : ''}>${monLabel(m)}</option>`).join('')}</select>${I.chev}</label>
  <div class="tg-rng"><label for="tfmax">Price up to <output id="tfmaxo">${f.max ? eur(+f.max) : 'any'}</output></label><input type="range" id="tfmax" name="max" min="600" max="2400" step="100" value="${f.max || 2400}"></div>
  <button type="button" class="btn ghost sm" id="tfclr">Clear filters</button>
  </form>`;
}
const fOf = q => ({ type: TT(q.type) ? q.type : '', len: ['s', 'm', 'l'].includes(q.len) ? q.len : '', reg: REGIONS.includes(q.reg) ? q.reg : '', mon: /^\d{4}-\d{2}$/.test(q.mon || '') ? q.mon : '', max: +q.max >= 600 && +q.max < 2400 ? String(+q.max) : '', sort: ['soon', 'price', 'short'].includes(q.sort) ? q.sort : 'soon' });
const fQs = f => Object.entries(f).filter(([k, v]) => v && !(k === 'sort' && v === 'soon')).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
function gridHtml(L, f) {
  return L.length ? L.map((t, k) => tourCard(t, f.mon, k)).join('') : `<div class="empty-b tg-empty"><h2>No trips match all of that</h2><p>Try another month or a higher price. ${f.type ? `There are ${tourFilter({ type: f.type }).length} ${esc(TT(f.type).n.toLowerCase())} trips without the other filters.` : ''}</p><button class="btn pri" type="button" id="tfclr2">Clear filters</button></div>`;
}
function pExplore(q) {
  const f = fOf(q), L = tourFilter(f);
  return {
    title: 'Trips', cls: 'pg tg', html: `
  <div class="tg-hd wrap"><h1 class="pg-h">Trips</h1><p class="muted">${TOURS.length} group trips across southern Europe with set dates. Every train and ferry on them is on the Elsewhere timetable or arranged by the trip, and each trip says which.</p>
  <nav class="tg-types" aria-label="Trip types">${TTYPES.map(t => `<a href="#/explore/${t.id}"><img src="${thumb(t.img)}" alt="" loading="lazy" style="object-position:${t.pos}"><span>${esc(t.n)}</span></a>`).join('')}</nav></div>
  <div class="wrap tg-g">
    <aside class="tg-a" id="tga"><div class="tg-ah"><h2>Filters</h2><button class="ib sm" id="tgx" aria-label="Close filters">${I.x}</button></div>${filterForm(f)}<button class="btn pri wide tg-show" id="tgshow">Show ${L.length} trip${L.length === 1 ? '' : 's'}</button></aside>
    <div class="tg-r">
      <div class="tg-bar"><p id="tgn" aria-live="polite"><b>${L.length}</b> trip${L.length === 1 ? '' : 's'}</p><div class="tg-bar-c"><button class="btn ghost sm tg-fb" id="tgf" aria-expanded="false" aria-controls="tga">Filters${f.type || f.len || f.reg || f.mon || f.max ? ` <span class="cnt">${[f.type, f.len, f.reg, f.mon, f.max].filter(Boolean).length}</span>` : ''}</button>
      <label class="tg-sort"><span class="sr">Sort</span><select id="tgs"><option value="soon" ${f.sort === 'soon' ? 'selected' : ''}>Soonest departure</option><option value="price" ${f.sort === 'price' ? 'selected' : ''}>Lowest price</option><option value="short" ${f.sort === 'short' ? 'selected' : ''}>Shortest</option></select>${I.chev}</label></div></div>
      <div class="tg-list" id="tgl">${gridHtml(L, f)}</div>
    </div>
  </div>`,
    mount(main) { mExplore(main, f); }
  };
}
function mCards(main) {
  if (RM() || !('IntersectionObserver' in window)) return;
  // each card opens when its top reaches the lower part of the screen; cards jumped past open too
  const wait = new Set(); let raf = 0;
  const chk = () => { raf = 0; wait.forEach(c => { if (c.getBoundingClientRect().top < innerHeight * .92) { c.classList.remove('pre'); wait.delete(c); } }); if (!wait.size) removeEventListener('scroll', on); };
  const on = () => { if (!raf) raf = requestAnimationFrame(chk); };
  $$('.tg-card', main).forEach((c, i) => { c.style.setProperty('--c', i % 3); c.classList.add('pre'); wait.add(c); });
  requestAnimationFrame(() => requestAnimationFrame(chk)); addEventListener('scroll', on, { passive: true });
  teardown.push(() => { removeEventListener('scroll', on); cancelAnimationFrame(raf); });
  const soon = $('.tg-soon ol', main);
  if (soon) { soon.classList.add('pre'); const io2 = new IntersectionObserver(es => { if (es[0].isIntersecting) { soon.classList.remove('pre'); io2.disconnect(); } }, { threshold: 0, rootMargin: '0px 0px -10% 0px' }); io2.observe(soon); teardown.push(() => io2.disconnect()); }
}
function mExplore(main, f, base = '/explore') {
  mCards(main);
  const form = $('#tff', main), aside = $('#tga', main), fb = $('#tgf', main);
  const scrollKey = 'ew3.tgscroll';
  const restore = SS.get(scrollKey, null);
  if (restore && restore.q === location.hash) setTimeout(() => window.scrollTo(0, restore.y), 30);
  const onScroll = () => SS.set(scrollKey, { q: location.hash, y: scrollY });
  on(window, 'scroll', onScroll, { passive: true });
  const read = () => { const fd = new FormData(form); const g = { type: fd.get('type') || '', len: fd.get('len') || '', reg: fd.get('reg') || '', mon: fd.get('mon') || '', max: fd.get('max') === '2400' ? '' : fd.get('max'), sort: $('#tgs', main).value }; if (base !== '/explore') g.type = f.type; return g; };
  const apply = () => {
    const g = read(), L = tourFilter(g), qs = fQs(base !== '/explore' ? Object.assign({}, g, { type: '' }) : g);
    history.replaceState(null, '', `#${base}${qs ? '?' + qs : ''}`);
    const list = $('#tgl', main); list.innerHTML = gridHtml(L, g); list.classList.remove('tg-re'); void list.offsetWidth; list.classList.add('tg-re');
    $('#tgn', main).innerHTML = `<b>${L.length}</b> trip${L.length === 1 ? '' : 's'}`;
    $('#tgshow', main).textContent = `Show ${L.length} trip${L.length === 1 ? '' : 's'}`;
    $('#tfmaxo', main).textContent = g.max ? eur(+g.max) : 'any';
    const n = [base === '/explore' && g.type, g.len, g.reg, g.mon, g.max].filter(Boolean).length;
    fb.innerHTML = `Filters${n ? ` <span class="cnt">${n}</span>` : ''}`;
    const c2 = $('#tfclr2', main); c2 && c2.addEventListener('click', clear);
  };
  const clear = () => { form.reset(); $$('input[type=radio][value=""]', form).forEach(r => r.checked = true); $('select[name=mon]', form).value = ''; $('#tfmax', main).value = 2400; apply(); };
  form.addEventListener('change', apply);
  $('#tfmax', main).addEventListener('input', () => { $('#tfmaxo', main).textContent = $('#tfmax', main).value === '2400' ? 'any' : eur(+$('#tfmax', main).value); });
  $('#tgs', main).addEventListener('change', apply);
  $('#tfclr', main).addEventListener('click', clear);
  const c2 = $('#tfclr2', main); c2 && c2.addEventListener('click', clear);
  const open = v => { aside.classList.toggle('open', v); fb.setAttribute('aria-expanded', v); document.documentElement.classList.toggle('locked', v && innerWidth < 1000); if (v) $('#tgx', main).focus(); else fb.focus(); };
  fb.addEventListener('click', () => open(true));
  $('#tgx', main).addEventListener('click', () => open(false));
  $('#tgshow', main).addEventListener('click', () => open(false));
  on(document, 'keydown', e => { if (e.key === 'Escape' && aside.classList.contains('open')) open(false); });
  teardown.push(() => document.documentElement.classList.remove('locked'));
}

/* ---------- a page for each type ---------- */
function pType(id, q) {
  const ty = TT(id); if (!ty) return null;
  const f = Object.assign(fOf(q), { type: id }), L = tourFilter(f), all = tourFilter({ type: id });
  const soon = all.map(t => [t, nextDep(t)]).filter(x => x[1]).sort((a, b) => a[1].d.localeCompare(b[1].d)).slice(0, 3);
  return {
    title: ty.n, cls: 'pg tg tg-type', html: `
  <div class="tg-th"><img src="img/${ty.img}.webp" alt="" style="object-position:${ty.pos}"><div class="wrap"><a class="crumb" href="#/explore">${I.chevL}All trips</a><h1>${esc(ty.n)}</h1><p>${esc(ty.s)}</p><p class="tg-th-n">${all.length} trips, ${Math.min(...all.map(tDays))} to ${Math.max(...all.map(tDays))} days</p></div></div>
  <section class="wrap tg-soon" aria-labelledby="soon-h"><h2 id="soon-h">Leaving first</h2><ol>${soon.map(([t, x]) => `<li><a href="#/tour/${t.id}"><time datetime="${x.d}">${E.nice(x.d)}</time><b>${esc(t.n)}</b><span>${seatNote(t, x)}, ${eur(x.price)}</span>${I.chevR}</a></li>`).join('')}</ol></section>
  <div class="wrap tg-g">
    <aside class="tg-a" id="tga"><div class="tg-ah"><h2>Filters</h2><button class="ib sm" id="tgx" aria-label="Close filters">${I.x}</button></div>${filterForm(f).replace(/<fieldset><legend>Type<\/legend>[\s\S]*?<\/fieldset>/, '')}<button class="btn pri wide tg-show" id="tgshow">Show ${L.length} trips</button></aside>
    <div class="tg-r"><div class="tg-bar"><p id="tgn" aria-live="polite"><b>${L.length}</b> trip${L.length === 1 ? '' : 's'}</p><div class="tg-bar-c"><button class="btn ghost sm tg-fb" id="tgf" aria-expanded="false" aria-controls="tga">Filters</button>
    <label class="tg-sort"><span class="sr">Sort</span><select id="tgs"><option value="soon">Soonest departure</option><option value="price" ${f.sort === 'price' ? 'selected' : ''}>Lowest price</option><option value="short" ${f.sort === 'short' ? 'selected' : ''}>Shortest</option></select>${I.chev}</label></div></div>
    <div class="tg-list" id="tgl">${gridHtml(L, f)}</div></div>
  </div>
  <nav class="wrap tg-other" aria-label="Other trip types"><h2>Other kinds of trip</h2><div>${TTYPES.filter(t => t.id !== id).map(t => `<a class="btn ghost" href="#/explore/${t.id}">${esc(t.n)}</a>`).join('')}</div></nav>`,
    mount(main) { mExplore(main, f, `/explore/${id}`); }
  };
}

/* ---------- a trip ---------- */
function getThere(t, d) {
  const home = HOME(), s = tStart(t), day0 = E.addDays(d, -1);
  if (!CITIES[s]) return '';
  if (!home) return `<p>Set your home city and we'll show the trains, ferries and flights to ${esc(PN(s))}.</p><button class="btn ghost sm" id="sethome">${I.pin}Set home city</button>`;
  if (home === s) return `<p>You start from home: the trip meets in ${esc(PN(s))}.</p>`;
  const r = E.search(home, s, day0);
  if (!r.length) return `<p>We have no route from ${esc(CN(home))} to ${esc(PN(s))} in the timetable yet. Most people fly in on the day.</p><button class="btn ghost sm" id="sethome">${I.pin}Change home city</button>`;
  const best = r.slice().sort((a, b) => a.dur - b.dur)[0];
  return `<p>From ${esc(CN(home))}, the day before: ${esc(best.legs.map(l => MN[l.mode].toLowerCase()).join(' and '))}, ${E.dur(best.dur)}, from ${eur(Math.min(...r.map(j => j.price)))}.</p>${jline(best)}<div class="tr-gtb"><a class="btn ghost sm" href="#/s/${home}/${s}/${day0}">See every way to ${esc(PN(s))}</a><button class="btn ghost sm" id="sethome">${I.pin}Change home city</button></div>`;
}
function dayByDay(t, d) {
  const legs = tourLegs(t, d), out = []; let day = 1;
  t.stays.forEach((s, i) => {
    s[2].forEach((txt, k) => {
      const leg = k === 0 && i > 0 ? legs.find(l => l.day === day) : null;
      out.push(`<li class="tr-d${leg ? ' mv' : ''}" style="--k:${day}"><p class="tr-dn"><b>Day ${day}</b><span>${esc(PN(s[0]))}</span><time>${E.nice(E.addDays(d, day - 1))}</time></p>${leg ? `<div class="tr-leg">${legLine(leg)}</div>` : ''}<p class="tr-dt">${esc(txt)}</p></li>`);
      day++;
    });
  });
  out.push(`<li class="tr-d" style="--k:${day}"><p class="tr-dn"><b>Day ${day}</b><span>${esc(PN(tEnd(t)))}</span><time>${E.nice(E.addDays(d, day - 1))}</time></p><p class="tr-dt">The trip ends after breakfast.</p></li>`);
  return `<ol class="tr-days">${out.join('')}</ol>`;
}
function depRows(t, cur) {
  return tourDeps(t).map(x => `<li><button class="tr-dep${x.d === cur ? ' on' : ''}" data-d="${x.d}" ${x.full ? 'disabled' : ''} aria-pressed="${x.d === cur}"><span class="tr-dd"><b>${niceY(x.d)}</b><small>to ${niceY(x.end)}</small></span><span class="tr-ds ${x.full ? 'full' : x.left <= 4 ? 'low' : ''}">${seatNote(t, x)}</span><span class="tr-dp">${eur(x.price)}</span></button></li>`).join('');
}
function groupBox(t, x) {
  return `<div class="tr-seats" role="img" aria-label="${x.going} of ${t.max} seats taken">${Array.from({ length: t.max }, (_, i) => `<i class="${i < x.going - x.mine ? 'seat-tk' : i < x.going ? 'seat-me' : ''}" style="--i:${i}"></i>`).join('')}</div>
  <p>${x.going} of ${t.max} seats taken on ${E.nice(x.d)}${x.mine ? `, ${x.mine} of them yours` : ''}. ${x.sure ? 'Enough have booked for it to go ahead.' : `It goes ahead once ${t.min} have booked; if it doesn't, you get everything back 60 days before.`}</p>`;
}
function pTour(id, q) {
  const t = TOUR(id); if (!t) return null;
  const deps = tourDeps(t), x = deps.find(y => y.d === q.d) || nextDep(t, q.m) || deps[0];
  const legs = tourLegs(t, x.d), onTT = legs.filter(l => l.j).length;
  const exc = [`Getting to ${PN(tStart(t))} and home from ${PN(tEnd(t))}`, 'Lunches and dinners not listed', 'Travel insurance'].concat(t.exc || []);
  return {
    title: t.n, cls: 'pg tr', html: `
  <div class="tr-hero"><img src="img/${t.img}.webp" alt="" style="${t.pos ? `object-position:${t.pos}` : ''}"><div class="wrap"><a class="crumb" href="#/explore/${t.type}">${I.chevL}${esc(TT(t.type).n)}</a><h1>${esc(t.n)}</h1><p>${esc(t.line)}</p></div></div>
  <div class="wrap"><dl class="tr-facts">
    <div><dt>Length</dt><dd>${tDays(t)} days, ${tNights(t)} nights</dd></div><div><dt>Starts and ends</dt><dd>${esc(PN(tStart(t)))} to ${esc(PN(tEnd(t)))}</dd></div>
    <div><dt>Group</dt><dd>${t.min} to ${t.max} people</dd></div><div><dt>Age</dt><dd>${t.age}</dd></div><div><dt>Pace</dt><dd>${t.pace}</dd></div>
    <div><dt>Transport</dt><dd>${onTT ? `${onTT} of ${legs.length} legs on the timetable` : legs.length ? 'Arranged by the trip' : 'On foot in one city'}</dd></div>
  </dl></div>
  <div class="wrap tr-g"><div class="tr-m">
    <section aria-labelledby="dd-h"><h2 id="dd-h">Day by day</h2><p class="muted">Dates and times for the ${E.nice(x.d)} departure. Choose another date below and they change.</p><div id="trdays">${dayByDay(t, x.d)}</div></section>
    <section class="tr-inc" aria-labelledby="inc-h"><h2 id="inc-h">What's included</h2><div class="tr-inc-g"><ul class="tr-yes">${t.inc.concat(onTT ? ['Every train and ferry on the timetable, booked for you'] : []).map(s => `<li>${esc(s)}</li>`).join('')}</ul><div><h3>Not included</h3><ul class="tr-no">${exc.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div></div></section>
    <figure class="tr-fig"><img src="img/${t.img2}.webp" alt="" loading="lazy"></figure>
    <section aria-labelledby="dep-h" id="deps"><h2 id="dep-h">Departures</h2><p class="muted">Prices are per person sharing a twin room${t.single ? `. A room of your own is ${eur(t.single)} more` : '. There are no rooms of your own on this trip'}. Seat numbers are samples.</p><ol class="tr-deps" id="trdeps">${depRows(t, x.d)}</ol></section>
    <section aria-labelledby="grp-h"><h2 id="grp-h">The group</h2><div id="trgrp" class="tr-grp">${groupBox(t, x)}</div></section>
    ${CITIES[tStart(t)] ? `<section aria-labelledby="gt-h" class="tr-gt"><h2 id="gt-h">Getting to ${esc(PN(tStart(t)))}</h2><div id="trgt">${getThere(t, x.d)}</div></section>` : ''}
    ${t.drive && E.drive(t.drive[0], t.drive[1]) ? `<p class="tr-drive">${I.car}<span>Rather drive it yourself? <a href="#/car/${t.drive[0]}/${t.drive[1]}/${x.d}">Hire a car from ${esc(PN(t.drive[0]))} to ${esc(PN(t.drive[1]))}</a> and book the hotels on your own.</span></p>` : ''}
  </div>
  <aside class="tr-a"><div class="sticky"><div class="sum tr-sum" id="trsum"></div></div></aside></div>`,
    mount(main) {
      let cur = x.d;
      const drawSum = () => {
        const y = tourDeps(t).find(z => z.d === cur);
        $('#trsum', main).innerHTML = `<h2>${niceY(y.d)}</h2><p class="tr-sp"><b>${eur(y.price)}</b> per person</p><p class="tr-sn">${seatNote(t, y)}. Back ${E.nice(y.end)}.</p><p class="tr-sn">${tourQuote(t, y, 1, 'share').canDep ? `Hold a seat with ${eur(DEPOSIT)}, the rest by ${E.nice(E.addDays(y.d, -BAL_DAYS))}.` : 'It leaves within 60 days, so you pay in full.'}</p><a class="btn pri wide" href="#/tour/${t.id}/join?d=${y.d}" ${y.full ? 'aria-disabled="true"' : ''}>Join this trip</a><a class="btn ghost wide" href="#deps" id="trother">Other dates</a>`;
        $('#trother', main).addEventListener('click', e => { e.preventDefault(); $('#deps', main).scrollIntoView({ behavior: RM() ? 'auto' : 'smooth' }); });
      };
      const pick = d => {
        cur = d; history.replaceState(null, '', `#/tour/${t.id}?d=${d}`);
        $('#trdeps', main).innerHTML = depRows(t, d); bindDeps();
        const y = tourDeps(t).find(z => z.d === d);
        const days = $('#trdays', main); days.innerHTML = dayByDay(t, d); days.classList.remove('tg-re'); void days.offsetWidth; days.classList.add('tg-re');
        $('#trgrp', main).innerHTML = groupBox(t, y);
        const gt = $('#trgt', main); if (gt) { gt.innerHTML = getThere(t, d); bindHome(); }
        $('.muted', $('#dd-h', main).parentNode).textContent = `Dates and times for the ${E.nice(d)} departure. Choose another date below and they change.`;
        drawSum();
      };
      const bindDeps = () => $$('.tr-dep', main).forEach(b => b.addEventListener('click', () => { pick(b.dataset.d); $(`.tr-dep[data-d="${b.dataset.d}"]`, main).focus(); }));
      const bindHome = () => { const h = $('#sethome', main); h && h.addEventListener('click', () => pickCity('home', c => { LS.set('ew3.home', c); header(parse().path); const gt = $('#trgt', main); gt.innerHTML = getThere(t, cur); bindHome(); toast(`Home city set to ${CN(c)}.`); })); };
      bindDeps(); bindHome(); drawSum();
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { threshold: 0, rootMargin: '0px 0px -12% 0px' });
      $$('.tr-d, .tr-seats, .tr-fig', main).forEach(el => io.observe(el)); teardown.push(() => io.disconnect());
    }
  };
}

/* ---------- joining a departure ---------- */
const JSTEPS = ['date', 'who', 'pay'], JN = { date: 'Date', who: 'Travellers and room', pay: 'Check and pay' };
let JD = SS.get('ew3.join', null);
const saveJD = () => SS.set('ew3.join', JD);
function pJoin(id, step, q) {
  const t = TOUR(id); if (!t || !JSTEPS.includes(step)) return null;
  if (!JD || JD.id !== id) JD = { id, d: null, n: 1, room: 'share', names: [], pay: 'dep' };
  if (q.d) JD.d = q.d;
  const deps = tourDeps(t);
  let x = deps.find(y => y.d === JD.d && !y.full);
  if (!x) { JD.d = null; if (step !== 'date') step = 'date'; x = nextDep(t); }
  if (!x) return null;
  JD.n = clamp(JD.n, 1, Math.max(1, Math.min(8, x.left)));
  if (!t.single) JD.room = 'share';
  saveJD();
  const idx = JSTEPS.indexOf(step), Q = tourQuote(t, x, JD.n, JD.room);
  if (!Q.canDep) JD.pay = 'full';
  let body = '';
  if (step === 'date') body = `<h2>Choose a date</h2><p class="muted">${t.max} seats a departure. Full dates can't be chosen.</p><div class="fopts tj-deps" role="radiogroup" aria-label="Departure">${deps.map(y => `<button class="fo${JD.d === y.d ? ' on' : ''}" role="radio" aria-checked="${JD.d === y.d}" data-d="${y.d}" ${y.full ? 'disabled' : ''}><b>${niceY(y.d)}</b><span class="fo-p">${eur(y.price)}</span><small>to ${niceY(y.end)}. ${seatNote(t, y)}.</small></button>`).join('')}</div><p class="err" id="derr"></p>`;
  if (step === 'who') body = `<h2>Travellers and room</h2>
    ${stepper('tn', 'Travellers', `${x.left} seat${x.left > 1 ? 's' : ''} left on ${E.nice(x.d)}`, JD.n, 1, Math.min(8, x.left))}
    <h3>Room</h3><div class="fopts" role="radiogroup" aria-label="Room">
      <button class="fo${JD.room === 'share' ? ' on' : ''}" role="radio" aria-checked="${JD.room === 'share'}" data-room="share"><b>Share a twin room</b><span class="fo-p">included</span><small>${JD.n % 2 ? 'If one of you is on your own, we pair you with another traveller of the same sex.' : 'Two of you to a room.'}</small></button>
      ${t.single ? `<button class="fo${JD.room === 'own' ? ' on' : ''}" role="radio" aria-checked="${JD.room === 'own'}" data-room="own"><b>A room each</b><span class="fo-p">+${eur(t.single)} each</span><small>Your own room every night.</small></button>` : `<p class="muted">Rooms of your own aren't possible on this trip.</p>`}
    </div>
    <h3>Names</h3><p class="muted">As on passports or ID cards.</p><form id="tjw" class="who" novalidate>${Array.from({ length: JD.n }, (_, i) => `<label class="fld solo"><span class="fl">Traveller ${i + 1}</span><input name="n${i}" autocomplete="${i ? 'off' : 'name'}" value="${esc(JD.names[i] || '')}" required aria-describedby="je${i}"><span class="err" id="je${i}"></span></label>`).join('')}</form>`;
  if (step === 'pay') body = `<h2>Check and pay</h2>
    <dl class="tj-chk"><div><dt>Trip</dt><dd>${esc(t.n)}</dd></div><div><dt>Dates</dt><dd>${niceY(x.d)} to ${niceY(x.end)}</dd></div><div><dt>Travellers</dt><dd>${JD.names.slice(0, JD.n).map(esc).join(', ')}</dd></div><div><dt>Room</dt><dd>${JD.room === 'own' ? 'A room each' : 'Sharing a twin room'}</dd></div></dl>
    <h3>Pay now</h3><div class="fopts" role="radiogroup" aria-label="How much to pay now">
      ${Q.canDep ? `<button class="fo${JD.pay === 'dep' ? ' on' : ''}" role="radio" aria-checked="${JD.pay === 'dep'}" data-pay="dep"><b>Deposit</b><span class="fo-p">${eur(Q.deposit)}</span><small>${eur(Q.total - Q.deposit)} more by ${niceY(Q.due)}. The deposit isn't refunded if you cancel.</small></button>` : ''}
      <button class="fo${JD.pay === 'full' ? ' on' : ''}" role="radio" aria-checked="${JD.pay === 'full'}" data-pay="full"><b>In full</b><span class="fo-p">${eur(Q.total)}</span><small>${Q.canDep ? `Cancel before ${E.nice(Q.due)} and all but ${eur(Q.deposit)} comes back.` : 'It leaves within 60 days, so the whole price is due now.'}</small></button>
    </div>
    <p class="muted">${tourLegs(t, x.d).filter(l => l.j).length ? 'The trains and ferries on this trip are booked when you join. Their tickets appear in My trips.' : 'The trip arranges all transport between stops.'}</p>
    <div class="concept">${I.split}<p>This is a design concept. Joining makes a sample booking in this browser only. No payment is taken.</p></div>`;
  const now = step === 'pay' ? (JD.pay === 'dep' && Q.canDep ? Q.deposit : Q.total) : null;
  return {
    title: JN[step], cls: `pg bk tj${q.keep ? ' kept' : ''}`, html: `
  <div class="wrap bk-top"><a class="crumb" href="#${idx ? `/tour/${id}/join/${JSTEPS[idx - 1]}` : `/tour/${id}?d=${x.d}`}">${I.chevL}Back</a><p class="steps"><span>Step ${idx + 1} of 3</span> ${esc(t.n)}</p><ol class="stp-b" aria-hidden="true">${JSTEPS.map((s, i) => `<li class="${i < idx ? 'done' : i === idx ? 'now' : ''}">${JN[s]}</li>`).join('')}</ol></div>
  <div class="wrap bk-g"><div class="bk-m panel">${body}</div>
  <aside class="bk-a"><div class="sticky"><div class="sum"><h2>${esc(t.n)}</h2><ul>${Q.lines.map(l => `<li><span>${esc(l.label)}</span><b>${eur(l.amt)}</b></li>`).join('')}</ul><p class="tot"><span>Total, ${niceY(x.d)}</span><b>${eur(Q.total)}</b></p>${step === 'pay' ? `<p class="tj-now"><span>Paid today</span><b>${eur(now)}</b></p>` : ''}<button class="btn pri wide" id="tjn">${step === 'pay' ? `Join and pay ${eur(now)} (sample)` : `Continue to ${JN[JSTEPS[idx + 1]].toLowerCase()}`}</button></div></div></aside></div>`,
    mount(main) {
      const redraw = () => render();
      if (step === 'date') $$('[data-d]', main).forEach(b => b.addEventListener('click', () => { JD.d = b.dataset.d; saveJD(); $$('[data-d]', main).forEach(o => { o.classList.toggle('on', o === b); o.setAttribute('aria-checked', o === b); }); $('#derr', main).textContent = ''; }));
      if (step === 'who') {
        const keep = () => { $$('#tjw input', main).forEach((inp, i) => { JD.names[i] = inp.value.trim(); }); saveJD(); };
        $$('[data-step="tn"]', main).forEach(b => b.addEventListener('click', () => { keep(); JD.n = clamp(JD.n + +b.dataset.d, 1, Math.min(8, x.left)); saveJD(); history.replaceState(null, '', location.hash.replace(/\?.*$/, '') + '?keep=1'); redraw(); $(`[data-step="tn"][data-d="${b.dataset.d}"]`) && $(`[data-step="tn"][data-d="${b.dataset.d}"]`).focus(); }));
        $$('[data-room]', main).forEach(b => b.addEventListener('click', () => { keep(); JD.room = b.dataset.room; saveJD(); history.replaceState(null, '', location.hash.replace(/\?.*$/, '') + '?keep=1'); redraw(); $(`[data-room="${JD.room}"]`).focus(); }));
        $$('#tjw input', main).forEach(inp => inp.addEventListener('input', keep));
      }
      if (step === 'pay') $$('[data-pay]', main).forEach(b => b.addEventListener('click', () => { JD.pay = b.dataset.pay; saveJD(); history.replaceState(null, '', location.hash.replace(/\?.*$/, '') + '?keep=1'); redraw(); $(`[data-pay="${JD.pay}"]`).focus(); }));
      $('#tjn', main).addEventListener('click', () => {
        if (step === 'date') { if (!JD.d) { $('#derr', main).textContent = 'Choose a date first.'; return; } go(`/tour/${id}/join/who`); }
        if (step === 'who') {
          let bad = null;
          $$('#tjw input', main).forEach((inp, i) => { const v = inp.value.trim(); JD.names[i] = v; const ok = v.length >= 2; inp.setAttribute('aria-invalid', !ok); $('#je' + i, main).textContent = ok ? '' : 'Add a name as it appears on the passport or ID card.'; if (!ok && !bad) bad = inp; });
          saveJD(); if (bad) { bad.focus(); return; } go(`/tour/${id}/join/pay`);
        }
        if (step === 'pay') joinTour(t, x, Q);
      });
    }
  };
}
function joinTour(t, x, Q) {
  const fresh = tourDeps(t).find(y => y.d === x.d);
  if (!fresh || fresh.left < JD.n) { toast('Those seats have just gone. Choose another date.'); go(`/tour/${t.id}/join/date`); return; }
  const paid = JD.pay === 'dep' && Q.canDep ? Q.deposit : Q.total;
  const ref = 'EW' + (E.hash(t.id + x.d + Date.now()) % 1e6).toString(36).toUpperCase().padStart(4, '0').slice(0, 5);
  const list = trips();
  list.unshift({ kind: 'tour', ref, tour: t.id, dep: x.d, n: JD.n, room: JD.room, names: JD.names.slice(0, JD.n), total: Q.total, paid, deposit: Q.deposit, due: Q.due, created: Date.now(), status: 'booked', log: [{ at: Date.now(), t: `Joined, ${eur(paid)} paid (sample)` }] });
  saveTrips(list); JD = null; SS.set('ew3.join', null);
  go(`/t/${ref}?new=1`);
}

/* ---------- a joined trip in My trips ---------- */
function tourTicket(b, l, k) {
  const s = l.j.legs[0];
  return `<article class="ticket m-${l.m}"><div class="tk-m"><p class="tk-op">${mi(l.m)}${esc(OPN(s.op))}, day ${l.day}</p>
  <div class="tk-ft"><div><b>${E.hm(s.dep, l.a)}</b><span>${esc(E.hubOf(l.a, l.m)[0])}</span><small>${E.nice(l.date)}</small></div><div><b>${E.hm(s.arr, l.b)}</b><span>${esc(E.hubOf(l.b, l.m)[0])}</span></div></div>
  <p class="tk-w">${l.m === 'ferry' ? 'Deck, with the group' : 'Seats together with the group'}</p><p class="tk-n">${b.names.map(esc).join(', ')}</p></div><div class="tk-c">${codeSvg(b.ref + 'L' + k)}<small>${b.ref}-${k + 1}</small></div></article>`;
}
function tourRefund(b) { const t = TOUR(b.tour); return daysTo(b.dep) >= BAL_DAYS ? Math.max(0, b.paid - DEPOSIT * b.n) : 0; }
function pTourBooking(b, q) {
  const t = TOUR(b.tour); if (!t) return null;
  const legs = tourLegs(t, b.dep), gone = b.status === 'cancelled', owe = b.total - b.paid, end = E.addDays(b.dep, tDays(t) - 1);
  return {
    title: `Booking ${b.ref}`, cls: `pg trip tb${q.keep ? ' kept' : ''}${q.new ? ' fresh' : ''}`, html: `<div class="wrap">
  <a class="crumb" href="#/trips">${I.chevL}My trips</a>
  ${q.new ? `<div class="okb"><svg class="tick-d" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg><div><h1>You've joined. Sample booking ${b.ref}</h1><p>${esc(t.n)}, ${niceY(b.dep)}. Nothing was charged: this is a concept.</p></div></div>` : `<h1 class="pg-h">${esc(t.n)}</h1><p class="muted">Booking ${b.ref}${gone ? ', cancelled' : ''}</p>`}
  <div class="tb-g">
    <div class="tb-m">
      <section class="panel"><h2>${niceY(b.dep)} to ${niceY(end)}</h2><dl class="tj-chk"><div><dt>Travellers</dt><dd>${b.names.map(esc).join(', ')}</dd></div><div><dt>Room</dt><dd>${b.room === 'own' ? 'A room each' : 'Sharing a twin room'}</dd></div><div><dt>Meet</dt><dd>${esc(PN(tStart(t)))}, ${t.stays[0][2][0].match(/\d\d:\d\d/) ? t.stays[0][2][0].match(/\d\d:\d\d/)[0] : '18:00'} on day 1</dd></div></dl>
      <a class="btn ghost sm" href="#/tour/${t.id}?d=${b.dep}">The trip, day by day</a></section>
      ${legs.some(l => l.j) && !gone ? `<section><h2 class="tb-h">Trains and ferries on this trip</h2><p class="muted">Booked with the trip. They appear here so you have them on the day.</p><div class="tickets">${legs.filter(l => l.j).map((l, k) => tourTicket(b, l, k)).join('')}</div></section>` : ''}
      ${legs.some(l => !l.j) ? `<section><h2 class="tb-h">Arranged by the trip</h2><ul class="tb-arr">${legs.filter(l => !l.j).map(l => `<li>${mi(l.m)}<span>Day ${l.day}: ${esc(PN(l.a))} to ${esc(PN(l.b))}. ${esc(l.txt || 'Our minibus')}</span></li>`).join('')}</ul></section>` : ''}
    </div>
    <aside class="tb-a"><div class="sticky"><div class="sum"><h2>Payment</h2><ul><li><span>Trip price</span><b>${eur(b.total)}</b></li><li><span>Paid</span><b>${eur(b.paid)}</b></li></ul>
      ${gone ? `<p class="tot"><span>Refunded</span><b>${eur(b.refund || 0)}</b></p>` : owe > 0 ? `<p class="tot"><span>Due by ${E.nice(b.due)}</span><b>${eur(owe)}</b></p><button class="btn pri wide" id="tbpay">Pay ${eur(owe)} now (sample)</button>` : '<p class="tot"><span>Nothing more to pay</span><b>€0</b></p>'}
      ${gone ? '' : `<button class="btn ghost wide danger" id="tbcan">Cancel this booking</button>`}</div>
      <div class="log"><h3>History</h3><ol>${b.log.map(l => `<li><time>${new Date(l.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</time>${esc(l.t)}</li>`).join('')}</ol></div></div></aside>
  </div></div>`,
    mount(main) {
      const upd = fn => { const list = trips(), i = list.findIndex(y => y.ref === b.ref); fn(list[i]); saveTrips(list); history.replaceState(null, '', location.hash.replace(/\?.*$/, '') + '?keep=1'); render(); };
      const p = $('#tbpay', main); p && p.addEventListener('click', () => upd(y => { y.log.push({ at: Date.now(), t: `Paid the remaining ${eur(y.total - y.paid)} (sample)` }); y.paid = y.total; toast('Paid in full.'); }));
      const c = $('#tbcan', main); c && c.addEventListener('click', () => {
        const back = tourRefund(b);
        sheet('Cancel this booking?', `<p>${esc(t.n)}, ${niceY(b.dep)}, ${b.n} traveller${b.n > 1 ? 's' : ''}.</p><div class="sum"><ul><li><span>Paid</span><b>${eur(b.paid)}</b></li><li><span>Kept</span><b>${eur(b.paid - back)}</b></li></ul><p class="tot"><span>Comes back to you</span><b>${eur(back)}</b></p></div><p class="muted">${daysTo(b.dep) >= BAL_DAYS ? `More than 60 days before the trip, everything but the ${eur(DEPOSIT)} deposit a person comes back.` : 'Within 60 days of the trip, nothing comes back. Your seats go back on sale.'}</p><div class="sh-act"><button class="btn pri danger wide" id="tbyes">Cancel, ${back ? `${eur(back)} back` : 'nothing back'}</button><button class="btn ghost wide" id="tbno">Keep the booking</button></div>`, sh => {
          $('#tbno', sh).addEventListener('click', () => closeSheet());
          $('#tbyes', sh).addEventListener('click', () => { closeSheet(true); upd(y => { y.status = 'cancelled'; y.refund = back; y.log.push({ at: Date.now(), t: `Cancelled, ${eur(back)} refunded (sample)` }); }); toast('Cancelled. The seats are back on sale.'); });
        });
      });
    }
  };
}
function tourTripCard(b) {
  const t = TOUR(b.tour); if (!t) return '';
  return `<a class="tcard${b.status === 'cancelled' ? ' gone' : ''}" href="#/t/${b.ref}"><img src="${thumb(t.img)}" alt=""><span><b>${esc(t.n)}</b>${E.nice(b.dep)}, ${b.n} traveller${b.n > 1 ? 's' : ''}, ${b.status === 'cancelled' ? 'cancelled' : b.paid < b.total ? `${eur(b.paid)} paid, ${eur(b.total - b.paid)} due` : eur(b.paid) + ' paid'}<small>Group trip, booking ${b.ref}</small></span>${I.chevR}</a>`;
}

/* ---------- home: trips sections, each with its own motion ---------- */
// 1. Types: an accordion of photo panels. Wide screens widen the one you point at, focus or tap; phones open the one in the middle of the screen as you scroll.
function secTypes() {
  return `<section class="sec ht" id="types" aria-labelledby="ht-h"><div class="wrap">
  <div class="sec-hd row"><div><h2 id="ht-h">Or join a trip</h2><p>${TOURS.length} group trips with set dates, from a Barcelona weekend to ten days down Italy by train. Pick a kind of trip.</p></div><a class="btn ghost" href="#/explore">All trips</a></div>
  <div class="ht-row">${TTYPES.map((t, i) => { const n = TOURS.filter(x => typesOf(x).includes(t.id)).length; return `<a class="ht-p${i ? '' : ' on'}" href="#/explore/${t.id}" data-i="${i}"><img src="${thumb(t.img)}" alt="" loading="lazy" style="object-position:${t.pos}"><span class="ht-t"><b>${esc(t.n)}</b><span class="ht-s">${esc(t.s)}</span><span class="ht-n">${n} trips</span></span></a>`; }).join('')}</div>
  </div></section>`;
}
function mTypes(main) {
  const row = $('.ht-row', main); if (!row) return;
  const ps = $$('.ht-p', row), set = p => ps.forEach(x => x.classList.toggle('on', x === p));
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  ps.forEach(p => { p.addEventListener('focus', () => set(p)); if (fine) p.addEventListener('mouseenter', () => set(p)); });
  // phones: the panel nearest the middle of the screen opens
  const io = new IntersectionObserver(es => { if (innerWidth >= 900) return; es.forEach(e => { if (e.isIntersecting) set(e.target); }); }, { rootMargin: '-45% 0px -45% 0px' });
  ps.forEach(p => io.observe(p)); teardown.push(() => io.disconnect());
}

// 2. Leaving soon: a departures board whose rows flip down like the old split-flap boards
function secBoard() {
  const rows = TOURS.map(t => [t, nextDep(t)]).filter(r => r[1]).sort((a, b) => a[1].d.localeCompare(b[1].d) || a[1].left - b[1].left).slice(0, 8);
  return `<section class="sec hb" aria-labelledby="hb-h"><div class="wrap">
  <div class="sec-hd"><h2 id="hb-h">Leaving soon, with seats</h2><p>The next eight departures that still have room. Seats are named only when four or fewer are left, and they are samples.</p></div>
  <div class="hb-board rv" role="table" aria-label="Next departures"><div class="hb-r hb-head" role="row"><span role="columnheader">Leaves</span><span role="columnheader">Trip</span><span role="columnheader">Days</span><span role="columnheader">Seats</span><span role="columnheader">From</span></div>
  ${rows.map(([t, x], i) => `<a class="hb-r" role="row" href="#/tour/${t.id}?d=${x.d}" style="--i:${i}"><span role="cell" class="hb-d"><b>${E.nice(x.d).split(' ').slice(1).join(' ')}</b><small>${E.nice(x.d).split(' ')[0]}</small></span><span role="cell" class="hb-n">${esc(t.n)}<small>${esc(PN(tStart(t)))}</small></span><span role="cell" class="hb-l">${tDays(t)}</span><span role="cell" class="hb-s ${x.left <= 4 ? 'low' : ''}">${x.left <= 4 ? `<span class="hb-c" data-n="${x.left}">${x.left}</span> left` : x.sure ? 'Going ahead' : `Needs ${t.min - x.going} more`}</span><span role="cell" class="hb-p">${eur(x.price)}</span></a>`).join('')}
  </div></div></section>`;
}
function mBoard(main) {
  const b = $('.hb-board', main); if (!b || RM()) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.disconnect();
    $$('.hb-c', b).forEach((c, i) => { const n = +c.dataset.n, s = Math.min(n + 9, 16); let v = s; c.textContent = v; setTimeout(() => { const iv = setInterval(() => { v--; c.textContent = v; if (v <= n) clearInterval(iv); }, 55); teardown.push(() => clearInterval(iv)); }, 300 + i * 90); });
  }), { threshold: .2 });
  io.observe(b); teardown.push(() => io.disconnect());
}

// 3. One trip, legs you can see: day cards side by side; the route above fills as you swipe or scroll them
function secLegs() {
  const t = TOUR('athens-mykonos-santorini'), x = nextDep(t) || tourDeps(t)[0], legs = tourLegs(t, x.d);
  const cards = []; let day = 1;
  t.stays.forEach((s, i) => s[2].forEach((txt, k) => { const l = k === 0 && i > 0 ? legs.find(y => y.day === day) : null; cards.push(`<li class="hl-c${l ? ' mv' : ''}"><p class="hl-dn">Day ${day}, ${E.nice(E.addDays(x.d, day - 1))}</p><h3>${esc(PN(s[0]))}</h3>${l && l.j ? `<p class="hl-leg">${mi('ferry')}<span><b>${E.hm(l.j.legs[0].dep, l.a)} to ${E.hm(l.j.legs[0].arr, l.b)}</b> ${esc(OPN(l.j.legs[0].op))}, ${esc(E.hubOf(l.a, 'ferry')[0])}</span></p>` : ''}<p>${esc(txt)}</p>${l && l.j ? `<a class="btn ghost sm" href="#/s/${l.a}/${l.b}/${l.date}?m=ferry">See this sailing</a>` : ''}</li>`); day++; }));
  return `<section class="sec hl" aria-labelledby="hl-h"><div class="wrap">
  <div class="sec-hd row"><div><h2 id="hl-h">A trip whose boats you can see</h2><p>${esc(t.n)}, leaving ${E.nice(x.d)}. The two ferries are on the Elsewhere timetable, with their times, before you join.</p></div><a class="btn ghost" href="#/tour/${t.id}?d=${x.d}">See the trip</a></div>
  <div class="hl-route" aria-hidden="true"><svg viewBox="0 0 1000 40" preserveAspectRatio="none"><path d="M10 20 H990" class="hl-base"/><path d="M10 20 H990" class="hl-on" pathLength="1"/></svg>${t.stays.map((s, i) => `<span style="--x:${[3, 45, 80][i]}%">${esc(PN(s[0]))}</span>`).join('')}</div>
  </div><ol class="hl-row" id="hlrow" tabindex="0" aria-label="Day by day, scrolls sideways">${cards.join('')}</ol></section>`;
}
function mLegs(main) {
  const row = $('#hlrow', main); if (!row) return;
  const on2 = $('.hl-on', main), labels = $$('.hl-route span', main);
  const tick = () => { const p = row.scrollWidth > row.clientWidth ? row.scrollLeft / (row.scrollWidth - row.clientWidth) : 1; on2.style.strokeDashoffset = (1 - (0.03 + p * 0.97)).toFixed(4); labels.forEach(s => s.classList.toggle('on', parseFloat(s.style.getPropertyValue('--x')) / 100 <= p + .04)); };
  row.addEventListener('scroll', tick, { passive: true });
  // a vertical scroll over the section also moves the cards on wide screens, so a mouse user doesn't need a sideways wheel
  tick();
}

// 4. By month: choose a month and the photo grid re-sorts itself (FLIP), trips leaving that month first
function secMonths() {
  const ms = months12().slice(3, 9);
  const pick = TOURS.filter((t, i) => i % 3 === 0).slice(0, 9);
  const best = ms.map(m => pick.filter(t => nextDep(t, m)).length), first = best.indexOf(Math.max(...best));
  return `<section class="sec hm2" id="months" aria-labelledby="hm-h"><div class="wrap">
  <div class="sec-hd"><h2 id="hm-h">When can you go?</h2><p>Choose a month. Trips that leave then move to the front, with the price on that date.</p></div>
  <div class="hm-ms" role="radiogroup" aria-label="Month">${ms.map((m, i) => `<button role="radio" aria-checked="${i === first}" class="${i === first ? 'on' : ''}" data-m="${m}">${MONS[+m.slice(5, 7) - 1].slice(0, 3)}<span class="sr"> ${m.slice(0, 4)}</span></button>`).join('')}</div>
  <div class="hm-g" id="hmg" aria-live="polite">${pick.map(t => `<a class="hm-c" href="#/tour/${t.id}" data-id="${t.id}"><img src="${thumb(t.img)}" alt="" loading="lazy" style="${t.pos ? `object-position:${t.pos}` : ''}"><span><b>${esc(t.n)}</b><em></em></span></a>`).join('')}</div>
  <a class="btn ghost" href="#/explore" id="hmall">All trips</a></div></section>`;
}
function mMonths(main) {
  const g = $('#hmg', main); if (!g) return;
  const btns = $$('.hm-ms button', main);
  const sortTo = (m, animate) => {
    const cards = $$('.hm-c', g), first = new Map(cards.map(c => [c, c.getBoundingClientRect()]));
    const scored = cards.map(c => { const t = TOUR(c.dataset.id), x = nextDep(t, m); return [c, t, x]; });
    scored.sort((a, b) => (a[2] ? 0 : 1) - (b[2] ? 0 : 1) || (a[2] && b[2] ? a[2].d.localeCompare(b[2].d) : 0));
    scored.forEach(([c, t, x]) => { c.classList.toggle('off', !x); $('em', c).textContent = x ? `${E.nice(x.d)}, from ${eur(x.price)}` : `Not in ${MONS[+m.slice(5, 7) - 1]}`; c.href = `#/tour/${t.id}${x ? `?d=${x.d}` : ''}`; g.appendChild(c); });
    $('#hmall', main).href = `#/explore?mon=${m}`;
    $('#hmall', main).textContent = `All trips in ${MONS[+m.slice(5, 7) - 1]}`;
    if (!animate || RM()) return;
    cards.forEach(c => { const a = first.get(c), b = c.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top; if (!dx && !dy) return; c.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.77,0,.175,1)' }); });
  };
  btns.forEach(b => b.addEventListener('click', () => { btns.forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); sortTo(b.dataset.m, true); }));
  sortTo(($('.hm-ms button.on', main) || btns[0]).dataset.m, false);
}

// 5. How a group fills: seats fill one by one as the section scrolls through, with the rules at each point
function secGroup() {
  const steps = [[0, 'Dates go on sale', 'A departure opens with 14 seats. Nothing is charged to anyone yet.'], [4, 'Four booked: it goes ahead', 'Once the smallest group has booked, the trip is going ahead and we tell everyone.'], [10, 'Four seats left', 'The page says so. Below five, the number is shown on every date.'], [14, 'Full', 'No more seats on that date. Other dates still show theirs.']];
  return `<section class="sec hg" id="group" aria-labelledby="hg-h"><div class="wrap hg-g">
  <div><h2 id="hg-h">How a group fills up</h2><p class="muted">Every trip has a smallest and a largest group. This is what you see as one fills.</p>
  <ol class="hg-steps">${steps.map(([n, h, p], i) => `<li data-n="${n}" class="${i ? '' : 'on'}"><b>${h}</b><p>${p}</p></li>`).join('')}</ol></div>
  <div class="hg-bus" aria-hidden="true"><div class="hg-seats">${Array.from({ length: 14 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div><p class="hg-n"><b id="hgn">0</b> of 14 booked</p></div>
  </div></section>`;
}
function mGroup(main) {
  const s = $('#group', main); if (!s) return;
  const seats = $$('.hg-seats i', s), steps = $$('.hg-steps li', s), num = $('#hgn', s); let raf = 0, last = -1;
  const draw = n => { if (n === last) return; last = n; seats.forEach((x, i) => x.classList.toggle('in', i < n)); num.textContent = n; let k = 0; steps.forEach((li, i) => { if (+li.dataset.n <= n) k = i; }); steps.forEach((li, i) => li.classList.toggle('on', i === k)); };
  if (RM()) { draw(14); steps.forEach(li => li.classList.add('on')); return; }
  const tick = () => { raf = 0; const r = s.getBoundingClientRect(), p = clamp((innerHeight * .8 - r.top) / (r.height * .9), 0, 1); draw(Math.round(p * 14)); };
  on(window, 'scroll', () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true }); tick();
}

/* ---------- routes ---------- */
ROUTES.push(
  [/^\/explore$/, (m, q) => pExplore(q)],
  [/^\/explore\/(\w+)$/, (m, q) => pType(m[1], q)],
  [/^\/tour\/([\w-]+)$/, (m, q) => pTour(m[1], q)],
  [/^\/tour\/([\w-]+)\/join(?:\/(\w+))?$/, (m, q) => pJoin(m[1], m[2] || 'date', q)],
);

footer();
render();
