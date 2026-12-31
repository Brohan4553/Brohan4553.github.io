/* Elsewhere app: hash router, sessionStorage draft, everything priced by E.quote(). */
'use strict';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const eur = n => '€' + Math.round(n).toLocaleString('en-GB');
const CN = c => CITIES[c].n;
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const MN = { rail: 'Train', coach: 'Coach', ferry: 'Ferry', air: 'Flight', car: 'Hire car' };
const OPN = op => OPS[op][0];
const LS = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const SS = { get: (k, d) => { try { return JSON.parse(sessionStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} } };

const I = {
  rail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="3" width="12" height="14" rx="3"/><path d="M6 10h12M9 20l-2 2M15 20l2 2M9 14h.01M15 14h.01"/></svg>',
  coach: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="12" rx="2.5"/><path d="M3 11h18M7 17v2M17 17v2M7 8h3M14 8h3"/></svg>',
  ferry: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 14l2 5h14l2-5zM7 14V9h10v5M10 9V6h4v3M2 21c2 0 2-1 4-1s2 1 4 1 2-1 4-1 2 1 4 1 2-1 4-1"/></svg>',
  air: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 3.5c.8-.8 2.2-.8 3 0s.8 2.2 0 3L11 9l3 9-2 2-4-7-3 3v3l-2 1-1-3-3-1 1-2h3l3-3-7-4 2-2 9 3z" transform="translate(2 0)"/></svg>',
  car: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16v-4l2-5h12l2 5v4zM4 16v2M20 16v2M4 12h16M7.5 14h.01M16.5 14h.01"/></svg>',
  walk: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="13" cy="4.5" r="1.5"/><path d="M10 21l2-6 2 2v4M8 12l2-4 3 1 2 3 2 1M12 15l-1-6"/></svg>',
  chev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg>',
  chevR: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 7l5 5-5 5"/></svg>',
  chevL: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 7l-5 5 5 5"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  swap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16M4 7l3-3 3 3M17 20V4M14 17l3 3 3-3"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>',
  shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>',
  split: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5M12 16h.01"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6-5.5-6-11a6 6 0 0112 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>',
};
I.drive = I.car;
const mi = m => `<span class="mi m-${m}">${I[m]}</span>`;

/* ---------- state ---------- */
const HOME = () => LS.get('ew3.home', null);
const D14 = () => E.addDays(E.today(), 14);
function freshDraft() {
  return { from: HOME() || 'rom', to: 'cap', date: D14(), ret: null, pax: { ad: 2, ch: 0, inf: 0 }, pets: 0, bikes: 0, veh: null, way: 'any', out: null, back: null, fare: {}, seat: {}, seatMode: {}, acc: {}, bags: {}, names: [], car: null };
}
let DR = Object.assign(freshDraft(), SS.get('ew3.draft', {}));
if (DR.date < E.today()) { DR.date = D14(); DR.ret = null; DR.out = DR.back = null; }
const saveDraft = () => SS.set('ew3.draft', DR);
const trips = () => LS.get('ew3.trips', []);
const saveTrips = t => LS.set('ew3.trips', t);
const paxLine = p => [p.ad && `${p.ad} adult${p.ad > 1 ? 's' : ''}`, p.ch && `${p.ch} child${p.ch > 1 ? 'ren' : ''}`, p.inf && `${p.inf} infant${p.inf > 1 ? 's' : ''}`].filter(Boolean).join(', ');
const extrasLine = d => [d.pets && `${d.pets} pet${d.pets > 1 ? 's' : ''}`, d.bikes && `${d.bikes} bike${d.bikes > 1 ? 's' : ''}`, d.veh && VEH[d.veh][0].toLowerCase()].filter(Boolean).join(', ');
const orderOf = d => ({ out: d.out, back: d.back, pax: d.pax, fare: d.fare, seat: d.seat, acc: d.acc, veh: d.veh, pets: d.pets, bikes: d.bikes, bags: d.bags, car: d.car });

/* ---------- small helpers ---------- */
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2600); }
function linkIdx(a, b, mode, k = 0) { let n = 0; for (let i = 0; i < LINKS.length; i++) { const L = LINKS[i]; if (L[2] !== mode) continue; if (L[0] === a && L[1] === b) { if (n++ === k) return [i, 0]; } else if (L[1] === a && L[0] === b) { if (n++ === k) return [i, 1]; } } return null; }
function chain(steps, date, after) {
  const legs = []; let t = null;
  for (const [a, b, m] of steps) {
    const [li, dir] = linkIdx(a, b, m);
    const s = legs.length ? E.nextSvc(li, dir, t, date) : E.services(li, dir, date).find(x => E.hm(x.dep, a) >= after);
    legs.push(s);
    const nx = steps[legs.length]; if (!nx) break;
    const hubA = { rail: 'rail', coach: 'coach', ferry: 'port', air: 'air' };
    const same = hubA[m] === hubA[nx[2]];
    t = s.arr + (same ? { rail: 12, coach: 15, port: 30, air: 60 }[hubA[m]] : E.EXIT[m] + Math.round((CITIES[b].h[hubA[m]][1] + CITIES[b].h[hubA[nx[2]]][1]) * .85) + E.PRE[nx[2]]) + (same && m === 'rail' && nx[2] === 'rail' ? 0 : 15);
  }
  return E.fromId(date + '~' + legs.map(E.svcKey).join('_'));
}
const time = (abs, c, date) => { const o = date ? E.dayOff(abs, c, date) : 0; return E.hm(abs, c) + (o > 0 ? `<sup>+${o}</sup>` : ''); };

// the journey line: one bar of mode-coloured parts, used on every screen
function jline(j, opts = {}) {
  const tot = j.end - j.start, parts = [];
  const w = m => (m / tot * 100).toFixed(2) + '%';
  parts.push(['walk', j.legs[0].dep - j.start]);
  j.legs.forEach((l, k) => { if (k) parts.push(['wait', l.dep - j.legs[k - 1].arr]); parts.push([l.mode, l.arr - l.dep]); });
  parts.push(['walk', j.end - j.legs[j.legs.length - 1].arr]);
  return `<div class="jl${opts.big ? ' big' : ''}" role="img" aria-label="${esc(j.legs.map(l => MN[l.mode]).join(' then '))}, ${E.dur(tot)} door to door">${parts.map(([m, d], i) => `<i class="p-${m}" style="--w:${w(d)};--i:${i}"></i>`).join('')}</div>`;
}
function opsLine(j) { return j.legs.map(l => `${mi(l.mode)}<span>${esc(OPN(l.op))}</span>`).join('<span class="sep" aria-hidden="true"></span>'); }
function connText(c, j, k) {
  const a = j.legs[k], b = j.legs[k + 1], hA = E.hubOf(a.to, a.mode)[0], hB = E.hubOf(b.from, b.mode)[0];
  const where = hA === hB ? `Change at ${esc(hA)}` : `Change in ${esc(CN(c.city))}: ${c.walk} min from ${esc(hA)} to ${esc(hB)}`;
  return { where, spare: `${E.dur(Math.max(0, c.buffer))} to spare`, cover: c.protected ? 'One ticket. If the first leg is late, you go on the next one at no cost.' : 'Separate tickets. The next leg won\'t wait, so we leave room and show the next options if you are late.' };
}

/* ---------- sheet (bottom sheet on phones, panel on desktop) ---------- */
let sheetOpen = null;
function sheet(title, body, mount, opts = {}) {
  closeSheet(true);
  const last = document.activeElement, root = $('#sheet-root');
  root.innerHTML = `<div class="sh-bg" data-x></div><div class="sh${opts.wide ? ' wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="sh-t"><div class="sh-hd"><h2 id="sh-t">${title}</h2><button class="ib" data-x aria-label="Close">${I.x}</button></div><div class="sh-bd">${body}</div></div>`;
  document.documentElement.classList.add('locked');
  requestAnimationFrame(() => root.classList.add('on'));
  const sh = $('.sh', root);
  $$('[data-x]', root).forEach(b => b.addEventListener('click', () => closeSheet()));
  const key = e => { if (e.key === 'Escape') closeSheet(); if (e.key === 'Tab') { const f = $$('button,input,select,a[href],textarea', sh).filter(x => !x.disabled && x.offsetParent); if (!f.length) return; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } } };
  document.addEventListener('keydown', key);
  sheetOpen = { last, key };
  mount && mount(sh);
  setTimeout(() => { const f = $('[autofocus]', sh) || $('.sh-bd button, .sh-bd input', sh) || $('.ib', sh); f && f.focus({ preventScroll: true }); }, 60);
  return sh;
}
function closeSheet(instant) {
  if (!sheetOpen) return;
  const root = $('#sheet-root'), { last, key } = sheetOpen; sheetOpen = null;
  document.removeEventListener('keydown', key);
  root.classList.remove('on'); document.documentElement.classList.remove('locked');
  const done = () => { if (!sheetOpen) root.innerHTML = ''; };
  instant || RM() ? done() : setTimeout(done, 260);
  last && last.focus && last.focus({ preventScroll: true });
}

/* ---------- city picker, travellers ---------- */
function pickCity(which, cb) {
  const other = which === 'from' ? DR.to : DR.from;
  const byC = {};
  Object.entries(CITIES).forEach(([k, c]) => { const co = c.c.split(', ').pop(); (byC[co] = byC[co] || []).push([k, c]); });
  const body = `<label class="fld solo"><span class="fl">Search</span><input id="cq" type="search" autocomplete="off" placeholder="City, island or port" autofocus></label>
  <div class="cities">${Object.entries(byC).map(([co, list]) => `<div class="cg"><h3>${co}</h3>${list.map(([k, c]) => `<button class="cb" data-c="${k}" data-q="${esc((c.n + ' ' + c.c + ' ' + Object.values(c.h).map(h => h[0]).join(' ')).toLowerCase())}" ${k === other ? 'disabled' : ''}><span>${esc(c.n)}</span><small>${esc(Object.keys(c.h).map(h => ({ rail: 'Train', coach: 'Coach', air: 'Airport', port: 'Port' }[h])).join(', '))}</small></button>`).join('')}</div>`).join('')}</div>`;
  sheet(which === 'from' ? 'Where from?' : which === 'home' ? 'Your home city' : 'Where to?', body, sh => {
    $('#cq', sh).addEventListener('input', e => { const q = e.target.value.trim().toLowerCase(); $$('.cb', sh).forEach(b => b.hidden = q && !b.dataset.q.includes(q)); $$('.cg', sh).forEach(g => g.hidden = !$$('.cb', g).some(b => !b.hidden)); });
    $$('.cb', sh).forEach(b => b.addEventListener('click', () => { cb(b.dataset.c); closeSheet(); }));
  });
}
function stepper(id, label, sub, v, min, max) {
  return `<div class="stp"><div><b id="${id}-l">${label}</b>${sub ? `<small>${sub}</small>` : ''}</div><div class="stp-c" role="group" aria-labelledby="${id}-l"><button class="ib sm" data-step="${id}" data-d="-1" aria-label="Fewer" ${v <= min ? 'disabled' : ''}>${I.minus}</button><output id="${id}">${v}</output><button class="ib sm" data-step="${id}" data-d="1" aria-label="More" ${v >= max ? 'disabled' : ''}>${I.plus}</button></div></div>`;
}
function paxSheet(onDone) {
  const t = { ...DR.pax, pets: DR.pets, bikes: DR.bikes, veh: DR.veh };
  const draw = () => `${stepper('ad', 'Adults', '16 and over', t.ad, 1, 8)}${stepper('ch', 'Children', '3 to 15, half price on trains, coaches and ferries', t.ch, 0, 8)}${stepper('inf', 'Infants', 'Under 3, on a lap', t.inf, 0, t.ad)}
    <h3 class="sh-h3">Bringing anything?</h3>${stepper('pets', 'Pets', 'Not on coaches', t.pets, 0, 2)}${stepper('bikes', 'Bikes', '', t.bikes, 0, 4)}
    <label class="fld solo"><span class="fl">Vehicle on the ferry</span><select id="veh"><option value="">No vehicle</option>${Object.entries(VEH).map(([k, v]) => `<option value="${k}" ${t.veh === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></label>
    <button class="btn pri wide" id="pxd">Done</button>`;
  sheet('Travellers', `<div id="pxb">${draw()}</div>`, sh => {
    const bind = () => {
      $$('[data-step]', sh).forEach(b => b.addEventListener('click', () => { const k = b.dataset.step; t[k] += +b.dataset.d; if (t.inf > t.ad) t.inf = t.ad; $('#pxb', sh).innerHTML = draw(); bind(); $(`[data-step="${k}"][data-d="${b.dataset.d}"]`, sh)?.focus(); }));
      $('#veh', sh).addEventListener('change', e => t.veh = e.target.value || null);
      $('#pxd', sh).addEventListener('click', () => { DR.pax = { ad: t.ad, ch: t.ch, inf: t.inf }; DR.pets = t.pets; DR.bikes = t.bikes; DR.veh = t.veh; saveDraft(); closeSheet(); onDone && onDone(); });
    };
    bind();
  });
}

/* ---------- search panel ---------- */
const WAYS = [['any', 'Any way'], ['rail', 'Train'], ['ferry', 'Ferry'], ['coach', 'Coach'], ['air', 'Flight'], ['drive', 'Drive']];
function searchPanel(compact) {
  const d = DR, min = E.today();
  return `<form class="sp${compact ? ' compact' : ''}" id="sp" novalidate>
  <div class="ways" role="radiogroup" aria-label="How you want to travel">${WAYS.map(([k, n]) => `<button type="button" role="radio" aria-checked="${d.way === k}" class="way" data-way="${k}">${k === 'any' ? '' : mi(k === 'drive' ? 'car' : k)}${n}</button>`).join('')}</div>
  <div class="sp-g">
    <div class="sp-od">
      <button type="button" class="fld" data-pick="from"><span class="fl">From</span><span class="fv">${esc(CN(d.from))}</span></button>
      <button type="button" class="ib swapb" id="swp" aria-label="Swap from and to">${I.swap}</button>
      <button type="button" class="fld" data-pick="to"><span class="fl">To</span><span class="fv">${esc(CN(d.to))}</span></button>
    </div>
    <label class="fld"><span class="fl">Leave</span><input type="date" id="dd" min="${min}" value="${d.date}" required></label>
    ${d.ret ? `<div class="fld rt"><label for="rd" class="fl">Return</label><input type="date" id="rd" min="${d.date}" value="${d.ret}"><button type="button" class="ib sm" id="rx" aria-label="Remove return">${I.x}</button></div>` : `<button type="button" class="fld addr" id="ra"><span class="fl">Return</span><span class="fv">${I.plus}Add return</span></button>`}
    <button type="button" class="fld" id="px"><span class="fl">Travellers</span><span class="fv">${esc(paxLine(d.pax))}${extrasLine(d) ? `<em>, ${esc(extrasLine(d))}</em>` : ''}</span>${I.chev}</button>
    <button class="btn pri go" type="submit">Search</button>
  </div></form>`;
}
function mountSearch(root, after) {
  const re = () => { const box = $('#sp', root); box.outerHTML = searchPanel(box.classList.contains('compact')); mountSearch(root, after); };
  const f = $('#sp', root);
  $$('.way', f).forEach(b => b.addEventListener('click', () => { DR.way = b.dataset.way; saveDraft(); $$('.way', f).forEach(x => x.setAttribute('aria-checked', x === b)); }));
  $$('[data-pick]', f).forEach(b => b.addEventListener('click', () => pickCity(b.dataset.pick, c => { DR[b.dataset.pick] = c; saveDraft(); re(); $(`[data-pick="${b.dataset.pick}"]`, root)?.focus(); })));
  $('#swp', f).addEventListener('click', () => { [DR.from, DR.to] = [DR.to, DR.from]; saveDraft(); re(); $('#swp', root).focus(); });
  $('#dd', f).addEventListener('change', e => { DR.date = e.target.value || D14(); if (DR.ret && DR.ret < DR.date) DR.ret = DR.date; saveDraft(); });
  $('#ra', f)?.addEventListener('click', () => { DR.ret = E.addDays(DR.date, 7); saveDraft(); re(); $('#rd', root)?.focus(); });
  $('#rd', f)?.addEventListener('change', e => { DR.ret = e.target.value || null; saveDraft(); });
  $('#rx', f)?.addEventListener('click', () => { DR.ret = null; saveDraft(); re(); $('#ra', root)?.focus(); });
  $('#px', f).addEventListener('click', () => paxSheet(re));
  f.addEventListener('submit', e => {
    e.preventDefault();
    if (DR.from === DR.to) return toast('From and To are the same place.');
    if (DR.date < E.today()) DR.date = E.today();
    DR.out = DR.back = null; DR.fare = {}; DR.seat = {}; DR.seatMode = {}; DR.acc = {}; DR.bags = {}; DR.car = null; saveDraft();
    if (DR.way === 'drive') { if (!E.drive(DR.from, DR.to)) return toast(`You can't drive to ${CN(CITIES[DR.to].isl ? DR.to : DR.from)}: it's an island. Try any way.`); go(`/car/${DR.from}/${DR.to}/${DR.date}`); return; }
    go(`/s/${DR.from}/${DR.to}/${DR.date}${DR.ret ? '/' + DR.ret : ''}${DR.way !== 'any' ? '?m=' + DR.way : ''}`);
    after && after();
  });
}

/* ---------- router ---------- */
let teardown = [];
const on = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); teardown.push(() => el.removeEventListener(ev, fn, o)); };
const go = p => { location.hash = '#' + p; };
function parse() {
  const h = location.hash.slice(1) || '/', [path, q] = h.split('?');
  return { path, q: Object.fromEntries(new URLSearchParams(q || '')) };
}
const ROUTES = [
  [/^\/?$/, () => pHome()],
  [/^\/s\/(\w+)\/(\w+)\/([\d-]+)(?:\/([\d-]+))?$/, (m, q) => pResults(m[1], m[2], m[3], m[4], q)],
  [/^\/j$/, () => pReview()],
  [/^\/book\/(\w+)$/, m => pBook(m[1])],
  [/^\/car\/(\w+)\/(\w+)\/([\d-]+)$/, m => pCar(m[1], m[2], m[3])],
  [/^\/trips$/, () => pTrips()],
  [/^\/t\/(\w+)$/, (m, q) => pTrip(m[1], q)],
  [/^\/t\/(\w+)\/change\/(out|back)$/, (m, q) => pChange(m[1], m[2], q)],
  [/^\/help$/, () => pHelp()],
];
let lastPath = null;
function render() {
  closeSheet(true);
  teardown.forEach(f => f()); teardown = [];
  const { path, q } = parse();
  let page = null;
  for (const [re, fn] of ROUTES) { const m = path.match(re); if (m) { try { page = fn(m, q); } catch (err) { console.error(err); page = null; } break; } }
  if (!page) { history.replaceState(null, '', '#/'); page = pHome(); }
  const main = $('#main');
  main.className = page.cls || '';
  main.innerHTML = page.html;
  document.title = page.title ? `${page.title}, Elsewhere` : 'Elsewhere, trains, ferries, coaches and flights in one booking';
  header(path);
  const same = lastPath === path; lastPath = path;
  if (!same && !q.keep) window.scrollTo(0, 0);
  page.mount && page.mount(main, q);
  if (!same && path !== '/' && path !== '') main.focus({ preventScroll: true });
  if (q.to) { const t = document.getElementById(q.to); t && setTimeout(() => t.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth' }), 80); }
}
addEventListener('hashchange', render);

function header(path) {
  const n = trips().filter(t => t.status !== 'cancelled').length, home = HOME();
  $('#hd').innerHTML = `<div class="hd-in"><a class="logo" href="#/" aria-label="Elsewhere, home"><svg viewBox="0 0 34 20" aria-hidden="true"><path d="M1 13c4 0 4-5 8-5s4 5 8 5 4-5 8-5 4 5 8 5"/><circle cx="9" cy="8" r="1.6"/><circle cx="25" cy="8" r="1.6"/></svg><span>Elsewhere</span></a>
  <nav aria-label="Main"><a href="#/explore" ${/^\/(explore|tour)/.test(path) ? 'aria-current="page"' : ''}>Trips</a><a href="#/help" class="hide-s" ${path === '/help' ? 'aria-current="page"' : ''}>Help</a><a href="#/trips" ${path === '/trips' || /^\/t\//.test(path) ? 'aria-current="page"' : ''}>My trips${n ? ` <span class="cnt">${n}</span>` : ''}</a>
  <button class="chip${home ? '' : ' pulse'}" id="homec" aria-label="${home ? `Home city: ${esc(CN(home))}. Change` : 'Set home city'}">${I.pin}<span>${home ? `From ${esc(CN(home))}` : 'Set home city'}</span></button></nav></div>`;
  $('#homec').addEventListener('click', () => pickCity('home', c => { LS.set('ew3.home', c); DR.from = c; if (DR.to === c) DR.to = c === 'cap' ? 'rom' : 'cap'; saveDraft(); toast(`Searches now start from ${CN(c)}.`); render(); }));
}
function footer() {
  $('#ft').innerHTML = `<div class="ft-in">
  <div class="ft-c"><h2>Book</h2><a href="#/?w=rail">Trains</a><a href="#/?w=ferry">Ferries</a><a href="#/?w=coach">Coaches</a><a href="#/?w=air">Flights</a><a href="#/?w=drive">Hire cars</a></div>
  <div class="ft-c"><h2>Popular</h2><a href="#/s/rom/cap/${D14()}">Rome to Capri</a><a href="#/s/bcn/pmi/${D14()}">Barcelona to Palma</a><a href="#/s/ath/jtr/${D14()}">Athens to Santorini</a><a href="#/s/lis/opo/${D14()}">Lisbon to Porto</a><a href="#/s/spu/hvr/${D14()}">Split to Hvar</a></div>
  <div class="ft-c"><h2>Trips</h2><a href="#/explore/rail">Rail journeys</a><a href="#/explore/island">Island hopping</a><a href="#/explore/walk">Walking</a><a href="#/explore/food">Food and wine</a><a href="#/explore">All trips</a></div>
  <div class="ft-c"><h2>My trips</h2><a href="#/trips">Tickets and changes</a><a href="#/help">Help</a><a href="#/help?to=fares">What each fare lets you do</a></div>
  <div class="ft-c note"><h2>About this concept</h2><p>Elsewhere is a design concept by Muhammad Burhan. Operators, timetables and prices are samples, and no tickets are sold. Photos from Unsplash.</p></div>
  </div>`;
}

/* ---------- home ---------- */
const HERO = [['train', 'm-train', '50% 60%'], ['ferry', 'm-ferry', '50% 55%'], ['coach', 'm-coach', '50% 50%'], ['flight', 'm-air', '50% 50%'], ['hire car', 'm-car', '55% 50%']];
function pHome() {
  const D = D14();
  return {
    cls: 'home', html: `
  <section class="hero" aria-labelledby="h1">
    <div class="hero-m" aria-hidden="true">${HERO.map(([, im, pos], i) => `<img class="hm${i ? '' : ' on'}" src="img/${im}.webp" alt="" style="object-position:${pos}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>`).join('')}</div>
    <div class="hero-in">
      <h1 id="h1" class="hero-h"><span class="ln">Book the <span class="swap" id="swap" aria-hidden="true">train</span><span class="sr">train, ferry, coach, flight or hire car</span>,</span> <span class="ln">and every leg after it.</span></h1>
      <p class="hero-p">Trains, ferries, coaches, flights and hire cars across Portugal, Spain, France, Italy, Greece and Croatia, in one booking. Every change of train or boat is checked before you pay.</p>
      ${searchPanel()}
    </div>
  </section>
  ${secTypes()}${secBoard()}${secWays(D)}${secLine(D)}${secLegs()}${secIslands(D)}${secMonths()}${secCover(D)}${secRoutes(D)}${secGroup()}${secDay(D)}${secFares()}${secAsk()}`,
    mount(main, q) {
      if (q.w && WAYS.some(w => w[0] === q.w)) { DR.way = q.w; saveDraft(); $('#sp').outerHTML = searchPanel(); }
      mountSearch(main);
      mHero(main); mReveal(main); mTypes(main); mBoard(main); mLine(main); mLegs(main); mIslands(main); mMonths(main); mCover(main); mRoutes(main); mGroup(main); mDay(main); mFares(main); mAsk(main);
    }
  };
}
function mHero(main) {
  const imgs = $$('.hm', main), sw = $('#swap', main); let i = 0;
  if (RM()) return;
  const t = setInterval(() => {
    if (document.hidden) return;
    const n = (i + 1) % HERO.length;
    imgs[i].classList.remove('on'); imgs[n].classList.add('on');
    sw.classList.add('out');
    setTimeout(() => { sw.textContent = HERO[n][0]; sw.classList.remove('out'); sw.classList.add('in'); requestAnimationFrame(() => requestAnimationFrame(() => sw.classList.remove('in'))); }, 320);
    i = n;
  }, 5200);
  teardown.push(() => clearInterval(t));
}
function mReveal(main) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { threshold: .25 });
  $$('.rv', main).forEach(el => io.observe(el));
  teardown.push(() => io.disconnect());
}

// Ways there: one route, every mode, door to door (Rome2Rio research, framed panel from Sease)
function secWays(D) {
  const all = E.search('lis', 'opo', D);
  const pick = m => all.filter(j => j.modes.length === 1 && j.modes[0] === m).sort((a, b) => a.dur - b.dur)[0];
  const rows = ['rail', 'coach', 'air'].map(m => [m, pick(m)]).filter(r => r[1]);
  const dv = E.drive('lis', 'opo'), dvTot = dv.mins + 35, max = Math.max(dvTot, ...rows.map(r => r[1].dur));
  const bar = (parts) => `<div class="wb" style="--t:${(parts.reduce((s, p) => s + p[1], 0) / max * 100).toFixed(1)}%">${parts.map(([m, d], i) => `<i class="p-${m}" style="--w:${(d / parts.reduce((s, p) => s + p[1], 0) * 100).toFixed(2)}%;--i:${i}"></i>`).join('')}</div>`;
  const legParts = j => [['walk', j.legs[0].dep - j.start], [j.legs[0].mode, j.legs[0].arr - j.legs[0].dep], ['walk', j.end - j.legs[0].arr]];
  return `<section class="sec bymode" aria-labelledby="ways-h"><div class="wrap">
  <div class="sec-hd"><h2 id="ways-h">One trip, every way there</h2><p>Lisbon to Porto, from the centre of one city to the centre of the other. The bars include getting to the station, waiting to board and getting into town, because that is the time you actually spend.</p></div>
  <div class="frame rv">
    <div class="wl">${rows.map(([m, j]) => `<a class="wr" href="#/s/lis/opo/${D}?m=${m}">${mi(m)}<div class="wt"><b>${MN[m]}</b><span>${E.dur(j.dur)} door to door, ${j.legs[0].arr - j.legs[0].dep} min on board</span></div>${bar(legParts(j))}<span class="wp">from ${eur(Math.min(...all.filter(x => x.modes.length === 1 && x.modes[0] === m).map(x => x.price)))}</span>${I.chevR}</a>`).join('')}
    <a class="wr" href="#/car/lis/opo/${D}">${mi('car')}<div class="wt"><b>Drive</b><span>${E.dur(dvTot)} door to door, ${dv.km} km</span></div>${bar([['walk', 20], ['car', dv.mins], ['walk', 15]])}<span class="wp">from ${eur(CARS[0].day + dv.fee)}</span>${I.chevR}</a></div>
    <p class="key"><span><i class="p-walk"></i>Getting there and waiting</span><span><i class="p-rail"></i>Train</span><span><i class="p-coach"></i>Coach</span><span><i class="p-air"></i>Flight</span><span><i class="p-car"></i>Driving</span></p>
  </div></div></section>`;
}

// The line: a pinned, step-by-step journey (Milez: path with stops, colour window, huge name, neighbours at the edges)
function lineStops(D) {
  const j = chain([['rom', 'nap', 'rail'], ['nap', 'cap', 'ferry']], D, '08:00');
  const [t, f] = j.legs, c = j.conns[0];
  return { j, stops: [
    { n: 'Rome', img: 'rome', t: E.hm(t.dep, 'rom'), d: `${OPN(t.op)} train from Roma Termini, ${E.dur(t.arr - t.dep)}`, m: 'rail' },
    { n: 'Naples', img: 'naples', t: E.hm(t.arr, 'nap'), d: `Napoli Centrale. ${c.walk} minutes across town to the boats at Molo Beverello`, m: 'walk' },
    { n: 'The gulf', img: 'm-ferry', t: E.hm(f.dep, 'nap'), d: `${OPN(f.op)} fast boat, ${f.arr - f.dep} min, foot passengers only`, m: 'ferry' },
    { n: 'Capri', img: 'capri', t: E.hm(f.arr, 'cap'), d: `Marina Grande. 15 minutes up to the Piazzetta`, m: 'walk' },
  ] };
}
function secLine(D) {
  const { j, stops } = lineStops(D);
  return `<section class="line" id="line" aria-labelledby="line-h" style="--n:${stops.length}">
  <div class="line-st">
    <div class="line-bg" aria-hidden="true">${stops.map((s, i) => `<img src="img/${s.img}.webp" alt="" class="${i ? '' : 'on'}" loading="lazy">`).join('')}</div>
    <div class="line-top"><h2 id="line-h">Rome to Capri, in one booking</h2><p>${E.dur(j.dur)} door to door. Scroll to follow it.</p></div>
    <svg class="line-path" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true"><path id="lp" d="M-20 70 C 180 20, 320 110, 500 64 S 820 20, 1020 60"/><path class="lp-on" d="M-20 70 C 180 20, 320 110, 500 64 S 820 20, 1020 60" pathLength="1"/></svg>
    <ol class="line-stops" aria-hidden="true">${stops.map((s, i) => `<li style="--x:${[8, 27, 73, 92][i]}%" class="${i ? '' : 'on'}"><i></i><span>${s.t}</span></li>`).join('')}</ol>
    <div class="line-win" aria-hidden="true">${stops.map((s, i) => `<img src="img/${s.img}.webp" alt="" class="${i ? '' : 'on'}" loading="lazy">`).join('')}</div>
    <div class="line-names">${stops.map((s, i) => `<div class="ln-i${i ? '' : ' on'}" data-i="${i}"><p class="ln-n">${s.n}</p><p class="ln-d">${mi(s.m)}<span><b>${s.t}</b> ${esc(s.d)}</span></p></div>`).join('')}</div>
    <p class="ln-side l" aria-hidden="true"></p><p class="ln-side r" aria-hidden="true"></p>
    <a class="btn pri line-cta" href="#/s/rom/cap/${D}">See every time</a>
  </div>
  <ol class="sr">${stops.map(s => `<li>${s.t} ${s.n}: ${esc(s.d)}</li>`).join('')}</ol>
  </section>`;
}
function mLine(main) {
  const sec = $('#line', main); if (!sec) return;
  const names = $$('.ln-i', sec), bgs = $$('.line-bg img', sec), wins = $$('.line-win img', sec), dots = $$('.line-stops li', sec);
  const lp = $('.lp-on', sec), L = $('.ln-side.l', sec), R = $('.ln-side.r', sec), N = names.length;
  const label = i => names[i] ? $('.ln-n', names[i]).textContent : '';
  let cur = -1, raf = 0;
  const set = i => { if (i === cur) return; cur = i; [names, bgs, wins, dots].forEach(g => g.forEach((el, k) => { el.classList.toggle('on', k === i); el.classList.toggle('past', k < i); })); L.textContent = label(i - 1); R.textContent = label(i + 1); };
  const tick = () => {
    raf = 0; const r = sec.getBoundingClientRect(), span = sec.offsetHeight - innerHeight;
    const p = clamp(-r.top / span, 0, 1);
    lp.style.strokeDashoffset = (1 - (0.12 + p * 0.76)).toFixed(4);
    set(clamp(Math.floor(p * N * 0.999), 0, N - 1));
  };
  const path = $('#lp', sec), svg = $('.line-path', sec), stage = $('.line-st', sec);
  const place = () => {
    const sr = svg.getBoundingClientRect(), tr = stage.getBoundingClientRect(), len = path.getTotalLength();
    dots.forEach(li => {
      const fx = parseFloat(li.style.getPropertyValue('--x')) / 100 * 1000; let best = null;
      for (let s = 0; s <= 200; s++) { const pt = path.getPointAtLength(len * s / 200); if (!best || Math.abs(pt.x - fx) < Math.abs(best.x - fx)) best = pt; }
      li.style.top = (sr.top - tr.top + best.y / 120 * sr.height) + 'px';
    });
  };
  const onS = () => { if (!raf) raf = requestAnimationFrame(tick); };
  on(window, 'scroll', onS, { passive: true }); on(window, 'resize', () => { place(); onS(); });
  place(); tick();
}

// Islands: offset photo panels with sailings sliding across (Sease skis section)
function secIslands(D) {
  const pickS = (a, b, m, after) => { const [li, dir] = linkIdx(a, b, m); return E.services(li, dir, D).find(s => E.hm(s.dep, a) >= after); };
  const T = [pickS('ath', 'jtr', 'ferry', '07:00'), pickS('bcn', 'pmi', 'ferry', '20:00') || pickS('bcn', 'pmi', 'ferry', '10:00'), pickS('spu', 'hvr', 'ferry', '09:00')];
  const tk = (s, k) => `<a class="tk tk${k}" href="#/s/${s.from}/${s.to}/${D}?m=ferry" data-k="${k}">${mi('ferry')}<span class="tk-r"><b>${CN(s.from)} to ${CN(s.to)}</b><span>${E.hm(s.dep, s.from)} ${esc(E.hubOf(s.from, 'ferry')[0])}, ${E.hm(s.arr, s.to)} ${esc(E.hubOf(s.to, 'ferry')[0])}${s.night ? ', cabins' : ''}</span></span><span class="tk-p">${eur(s.price)}</span></a>`;
  return `<section class="sec isl" id="isl" aria-labelledby="isl-h"><div class="wrap">
  <div class="sec-hd"><h2 id="isl-h">Islands, by boat or by air</h2><p>Mallorca, Ibiza, Capri, the Cyclades and the Dalmatian islands. Overnight sailings have cabins, most car ferries take your car, and the fast boats say when they don't.</p></div>
  <div class="isl-st">
    <a class="ip ip1" href="#/s/ath/jtr/${D}"><img src="img/santorini.webp" alt="White houses of Oia above the sea at dusk" loading="lazy"><span><b>Santorini</b>from Athens, by fast boat or plane</span></a>
    <a class="ip ip2" href="#/s/bcn/pmi/${D}"><img src="img/palma.webp" alt="Palma cathedral above the harbour" loading="lazy"><span><b>Mallorca</b>from Barcelona, overnight with a cabin</span></a>
    <div class="tks">${T.filter(Boolean).map(tk).join('')}</div>
  </div></div></section>`;
}
function mIslands(main) {
  const st = $('.isl-st', main); if (!st || RM()) return;
  const tks = $$('.tk', st), ims = $$('.ip img', st); let raf = 0;
  const tick = () => { raf = 0; const r = st.getBoundingClientRect(); const p = clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1) - .5; tks.forEach((t, k) => { t.style.transform = `translate3d(${(k % 2 ? -1 : 1) * p * (innerWidth < 700 ? 70 : 150)}px,0,0)`; }); ims.forEach((im, k) => { im.style.transform = `translate3d(0,${(k ? -1 : 1) * p * 60}px,0) scale(1.14)`; }); };
  const onS = () => { if (!raf) raf = requestAnimationFrame(tick); };
  on(window, 'scroll', onS, { passive: true }); tick();
}

// Will the next leg wait? (EU passenger rights research, bars from the Sease spotlight)
function secCover(D) {
  const A = chain([['par', 'mrs', 'rail'], ['mrs', 'nce', 'rail']], D, '08:00');
  const B = chain([['rom', 'nap', 'rail'], ['nap', 'cap', 'ferry']], D, '08:00');
  const card = (j, k) => {
    const c = j.conns[0], dl = E.delay(j.id, 0, 70, {}, 1), st = dl.steps[0], scale = 140;
    return `<article class="cv" data-k="${k}">
      <h3>${CN(j.from)} to ${CN(j.to)}</h3><p class="cv-s">${j.legs.map(l => MN[l.mode].toLowerCase()).join(' and ')}, change in ${CN(c.city)}</p>
      ${jline(j)}
      <div class="cv-b" style="--need:${(c.need / scale * 100).toFixed(1)}%;--gap:${(Math.min(c.gap, scale) / scale * 100).toFixed(1)}%;--late:${(Math.min(70 + c.need, scale) / scale * 100).toFixed(1)}%">
        <div class="cv-row"><span>Time to change</span><div class="cvt"><i class="need"></i><i class="gap"></i><i class="late"></i></div></div>
        <p class="cv-n">${E.hm(j.legs[0].arr, c.city)} arrive, ${E.hm(j.legs[1].dep, c.city)} next leg leaves. ${c.need} min needed to change, ${c.gap} min given.</p>
      </div>
      <p class="cv-cover ${c.protected ? 'ok' : 'warn'}">${c.protected ? I.shield : I.split}<span>${c.protected ? '<b>One ticket.</b> Both trains are booked together.' : '<b>Separate tickets.</b> The train and the boat are booked apart.'}</span></p>
      <div class="cv-out" aria-live="polite"><p>${st && !st.kept ? (c.protected ? `You miss the ${E.hm(j.legs[1].dep, c.city)} and go on the ${E.hm(st.next.dep, c.city)} at no cost. You reach ${CN(j.to)} ${E.dur(dl.late)} late, so ${dl.pct}% of the train fare comes back: ${eur(dl.comp)}.` : `The ${E.hm(j.legs[1].dep, c.city)} boat leaves without you. The next is at ${E.hm(st.next.dep, c.city)}. On a Basic ferry fare that change costs ${eur(E.fareOf('ferry', 'basic').change)}, on Flex nothing. The late train itself pays back ${dl.pct}% of its fare: ${eur(dl.comp)}.`) : 'You still make it.'}</p></div>
    </article>`;
  };
  return `<section class="sec cover" id="cover" aria-labelledby="cover-h"><div class="wrap">
  <div class="sec-hd"><h2 id="cover-h">Will the next leg wait for you?</h2><p>Before you pay, every change says whether both legs are on one ticket, and how many minutes you have. Make the first train late and see what happens to each trip.</p></div>
  <div class="cv-ctl"><button class="btn pri" id="late" aria-pressed="false">${I.play}Make the first train 70 minutes late</button><button class="btn ghost" id="unlate" hidden>Back to on time</button></div>
  <div class="cv-g rv">${card(A, 0)}${card(B, 1)}</div>
  <p class="fine">Based on EU rail passenger rights: a refund or the next train on a through-ticket, and 25% of the fare back for a 1 to 2 hour delay, 50% for more. Times and prices here are samples.</p>
  </div></section>`;
}
function mCover(main) {
  const s = $('#cover', main); if (!s) return;
  const b = $('#late', s), u = $('#unlate', s);
  b.addEventListener('click', () => { s.classList.add('late'); b.setAttribute('aria-pressed', 'true'); b.hidden = true; u.hidden = false; u.focus(); });
  u.addEventListener('click', () => { s.classList.remove('late'); b.setAttribute('aria-pressed', 'false'); u.hidden = true; b.hidden = false; b.focus(); });
}

// Popular routes: centre card large, neighbours dimmed (Sease looks carousel)
const POP = [['rom', 'cap', 'capri', 'Train and ferry'], ['bcn', 'pmi', 'palma', 'Ferry or flight'], ['ath', 'jtr', 'santorini', 'Fast boat or flight'], ['spu', 'hvr', 'split', 'Catamaran'], ['lis', 'opo', 'porto', 'Train, coach or flight'], ['mrs', 'nce', 'nice', 'Train or coach'], ['flr', 'nap', 'naples', 'Train'], ['spu', 'dbv', 'dubrovnik', 'Coach or catamaran'], ['mad', 'svq', 'seville', 'Train or flight']];
function secRoutes(D) {
  return `<section class="sec routes" id="routes" aria-labelledby="routes-h"><div class="wrap sec-hd row"><div><h2 id="routes-h">Routes people book together</h2><p>Prices are the lowest one-way adult fare we found ${E.nice(D)}.</p></div><div class="car-ctl"><button class="ib" id="rp" aria-label="Previous route">${I.chevL}</button><button class="ib" id="rn" aria-label="Next route">${I.chevR}</button></div></div>
  <div class="rc" id="rc" tabindex="-1">${POP.map(([a, b, im, how], i) => { const r = E.search(a, b, D); const p = r.length ? Math.min(...r.map(j => j.price)) : null, f = r.length ? Math.min(...r.map(j => j.dur)) : 0; return `<a class="rcard${i ? '' : ' on'}" href="#/s/${a}/${b}/${D}"><img src="img/${im}.webp" alt="" loading="lazy"><span class="rc-t"><b>${CN(a)} to ${CN(b)}</b><span>${how}, from ${E.dur(f)}${p ? `, from ${eur(p)}` : ''}</span></span></a>`; }).join('')}</div></section>`;
}
function mRoutes(main) {
  const rc = $('#rc', main); if (!rc) return;
  const cards = $$('.rcard', rc);
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('on', e.intersectionRatio > .6)), { root: rc, threshold: [0, .6, 1] });
  cards.forEach(c => io.observe(c)); teardown.push(() => io.disconnect());
  const step = d => { const w = cards[0].getBoundingClientRect().width + 16; rc.scrollBy({ left: d * w, behavior: RM() ? 'auto' : 'smooth' }); };
  $('#rp', main).addEventListener('click', () => step(-1)); $('#rn', main).addEventListener('click', () => step(1));
}

// Travel day: a time ruler that steps through the day (Sease "Ski Day" ruler)
function dayEvents(j) {
  const [t, f] = j.legs, c = j.conns[0], plat = 1 + Math.floor(E.rnd(j.id + 'p') * 18), seat = 10 + Math.floor(E.rnd(j.id + 's') * 60), gate = 1 + Math.floor(E.rnd(j.id + 'g') * 5);
  return [
    { at: j.start, t: 'Leave for the station', big: `${j.a0[1]} min to Roma Termini`, s: 'Your tickets are on this screen, no printing.', m: 'walk', k: 0 },
    { at: t.dep - 20, t: 'Platform is up', big: `Platform ${plat}`, s: `${OPN(t.op)} to Napoli Centrale, coach 5, seat ${seat}`, m: 'rail', k: 1 },
    { at: t.dep, t: 'On the train', big: `Arrive ${E.hm(t.arr, 'nap')}`, s: `${c.buffer} min spare for the boat. We'll tell you if that changes.`, m: 'rail', k: 1 },
    { at: t.arr, t: 'In Naples', big: `${c.walk} min to Molo Beverello`, s: 'Taxi rank outside the main hall, or the Line 1 metro to Municipio.', m: 'walk', k: 2 },
    { at: f.dep - 30, t: 'Boarding soon', big: `Gate ${gate}`, s: `${OPN(f.op)} to Capri, leaves ${E.hm(f.dep, 'nap')}. Foot passengers only.`, m: 'ferry', k: 3 },
    { at: f.dep, t: 'At sea', big: `Marina Grande ${E.hm(f.arr, 'cap')}`, s: 'Sit on the right for the Sorrento coast.', m: 'ferry', k: 3 },
    { at: f.arr, t: 'You are on Capri', big: '15 min to the Piazzetta', s: 'The funicular is next to the ticket office.', m: 'walk', k: 4 },
  ];
}
function secDay(D) {
  const { j } = lineStops(D), ev = dayEvents(j), a = ev[0].at - 15, b = ev[ev.length - 1].at + 30;
  return `<section class="sec day" id="day" aria-labelledby="day-h"><div class="wrap day-g">
  <div class="day-t"><h2 id="day-h">On the day, only what you need next</h2><p>The platform when it's announced, the walk to the port, the boarding gate. Drag through Rome to Capri and watch the ticket change.</p>
    <div class="ruler"><label for="dayr" class="sr">Time of day</label><input type="range" id="dayr" min="${a}" max="${b}" step="5" value="${ev[1].at}" style="--a:${a};--b:${b}">
    <div class="ticks">${ev.map((e, i) => `<button class="tick" data-at="${e.at}" style="--x:${((e.at - a) / (b - a) * 100).toFixed(2)}%" aria-label="${E.hm(e.at, 'rom')} ${e.t}"><span>${E.hm(e.at, 'rom')}</span></button>`).join('')}</div></div>
  </div>
  <div class="phone rv" aria-live="polite"><div class="ph-in" id="ph"></div></div>
  </div></section>`;
}
function mDay(main) {
  const r = $('#dayr', main); if (!r) return;
  const { j } = lineStops(D14()), ev = dayEvents(j), ph = $('#ph', main);
  let cur = -1;
  const draw = () => {
    const v = +r.value, i = Math.max(0, ev.findLastIndex(e => e.at <= v)), e = ev[i];
    r.style.setProperty('--v', v);
    $$('.tick', main).forEach((t, k) => t.classList.toggle('on', k === i));
    $('#dayr').setAttribute('aria-valuetext', `${E.hm(v, 'rom')}, ${e.t}`);
    if (i === cur) { $('.ph-clock', ph) && ($('.ph-clock', ph).textContent = E.hm(v, 'rom')); return; }
    const dir = i > cur ? 1 : -1; cur = i;
    ph.innerHTML = `<div class="ph-card" style="--d:${dir}"><p class="ph-top"><span class="ph-clock">${E.hm(v, 'rom')}</span><span>Rome to Capri</span></p>${mi(e.m)}<p class="ph-t">${e.t}</p><p class="ph-big">${e.big}</p><p class="ph-s">${e.s}</p>${jlineProgress(j, e.k)}</div>`;
  };
  r.addEventListener('input', draw);
  $$('.tick', main).forEach(t => t.addEventListener('click', () => { r.value = t.dataset.at; draw(); }));
  draw();
}
function jlineProgress(j, k) {
  const steps = [['walk', 'Home'], ['rail', 'Train'], ['walk', 'Naples'], ['ferry', 'Boat'], ['walk', 'Capri']];
  return `<ol class="jp">${steps.map(([m, n], i) => `<li class="p-${m}${i < k ? ' done' : i === k ? ' now' : ''}"><span>${n}</span></li>`).join('')}</ol>`;
}

// What each fare lets you do (earlier feedback: the price rules were too small)
function fareTable(mode) {
  const F = FARES[mode], yes = t => t;
  return `<div class="ftab" role="tabpanel" id="ft-${mode}"><div class="ftg" style="--c:${F.length}">${F.map(f => `<div class="fcol"><h3>${f.n}</h3><p class="fk">${f.k === 1 ? 'Lowest price' : `${f.k.toFixed(2).replace(/0$/, '')}× the lowest price`}</p>
  <dl><div><dt>Changes</dt><dd>${f.change === null ? 'Not possible' : f.change === 0 ? 'Free' : `${eur(f.change)} a person, plus any difference`}</dd></div>
  <div><dt>Refund</dt><dd>${!f.refund ? 'None' : `${Math.round(f.refund * 100)}% back${f.until ? `, until ${f.until} hours before` : ', until it leaves'}`}</dd></div>
  ${mode === 'ferry' ? `<div><dt>Seat</dt><dd>Deck free, reclining seat ${eur(SEATX.ferry.recl)}, cabins on overnight sailings</dd></div>` : `<div><dt>Seat</dt><dd>${f.seat ? `Choose one for ${eur(f.seat)}${mode === 'air' ? `, ${eur(SEATX.air.front)} at the front` : ''}, or we seat you together free` : 'Choose any, included'}</dd></div>`}
  ${mode === 'air' ? `<div><dt>Bags</dt><dd>${f.bag ? 'Small bag and a 23 kg bag' : `Small bag only, 23 kg bag ${eur(32)}`}</dd></div>` : ''}</dl></div>`).join('')}</div></div>`;
}
function secFares() {
  return `<section class="sec fares" id="fares" aria-labelledby="fares-h"><div class="wrap rv">
  <div class="sec-hd"><h2 id="fares-h">What each fare lets you do</h2><p>Every leg of a journey has its own fare, and you choose it before you pay. Children 3 to 15 pay half on trains, coaches and ferries and 75% on flights.</p></div>
  <div class="frame paint"><div class="tabs" role="tablist" aria-label="Type of transport">${['rail', 'coach', 'ferry', 'air'].map((m, i) => `<button role="tab" id="tb-${m}" aria-controls="ft-${m}" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-m="${m}">${mi(m)}${MN[m]}</button>`).join('')}</div><div id="ftw">${fareTable('rail')}</div></div>
  </div></section>`;
}
function mFares(main) {
  const tl = $('.tabs', main); if (!tl) return;
  const order = ['rail', 'coach', 'ferry', 'air']; let cur = 'rail';
  const sel = b => { const d = order.indexOf(b.dataset.m) >= order.indexOf(cur) ? 1 : -1; cur = b.dataset.m; $$('[role=tab]', tl).forEach(x => { x.setAttribute('aria-selected', x === b); x.tabIndex = x === b ? 0 : -1; }); const w = $('#ftw', main); w.innerHTML = fareTable(b.dataset.m); w.style.setProperty('--d', d); w.classList.remove('swap-in'); void w.offsetWidth; w.classList.add('swap-in'); };
  $$('[role=tab]', tl).forEach((b, i, all) => { b.addEventListener('click', () => sel(b)); b.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = all[(i + d + all.length) % all.length]; n.focus(); sel(n); } }); });
}

// Ask: typed question that keeps changing, and a box that searches the help answers (Sease "Ask")
function helpList(items) { return items.map(h => `<details class="qa"><summary><span>${esc(h.q)}</span>${I.chev}</summary><p>${esc(h.a)}</p></details>`).join(''); }
function secAsk() {
  return `<section class="sec ask" aria-labelledby="ask-h"><div class="wrap"><div class="frame ask-f">
  <h2 id="ask-h" class="ask-q"><span class="sr">Questions people ask</span><span aria-hidden="true" id="typed">Can I bring my dog?</span><i class="caret" aria-hidden="true"></i></h2>
  <label class="fld solo ask-in"><span class="fl">Ask about changes, delays, pets, bikes or bags</span><input id="aq" type="search" autocomplete="off" placeholder="My train is late"></label>
  <div id="aa" class="qas">${helpList(HELP.slice(0, 4))}</div>
  <a class="btn ghost" href="#/help">All help</a></div></div></section>`;
}
function searchHelp(q) {
  const w = q.toLowerCase().split(/\W+/).filter(x => x.length > 2);
  if (!w.length) return HELP;
  return HELP.map(h => [h, w.filter(x => (h.q + ' ' + h.a).toLowerCase().includes(x.replace(/s$/, ''))).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
}
function mAsk(main) {
  const t = $('#typed', main); if (!t) return;
  const qs = HELP.map(h => h.q);
  $('#aq', main).addEventListener('input', e => { const r = searchHelp(e.target.value); $('#aa', main).innerHTML = r.length ? helpList(r.slice(0, 5)) : '<p class="empty">Nothing matches that yet. Try words like ticket, late, dog or car.</p>'; });
  if (RM()) return;
  let qi = 0, ci = qs[0].length, del = true, wait = 26;
  const iv = setInterval(() => {
    if (document.hidden) return;
    if (wait > 0) { wait--; return; }
    if (del) { ci--; if (ci <= 0) { del = false; qi = (qi + 1) % qs.length; } }
    else { ci++; if (ci >= qs[qi].length) { del = true; wait = 34; } }
    t.textContent = qs[qi].slice(0, Math.max(0, ci)) || '\u00a0';
  }, 45);
  teardown.push(() => clearInterval(iv));
}

/* ---------- results ---------- */
function dateStrip(a, b, date, base, q) {
  const start = E.addDays(date, -3) < E.today() ? E.today() : E.addDays(date, -3);
  const days = Array.from({ length: 7 }, (_, k) => E.addDays(start, k));
  return `<div class="ds" role="list">${days.map(d => { const p = E.minPrice(a, b, d); return `<a role="listitem" href="#${base(d)}${q}" class="dd${d === date ? ' on' : ''}" ${d === date ? 'aria-current="date"' : ''}><span>${E.nice(d)}</span><b>${p ? eur(p) : 'None'}</b></a>`; }).join('')}</div>`;
}
function mapSvg(j) {
  const P = c => { const [la, lo] = CITIES[c].ll; return [((lo + 10.5) / 37 * 1000).toFixed(1), ((49.5 - la) / 15 * 560).toFixed(1)]; };
  const used = new Set(j ? j.legs.flatMap(l => [l.from, l.to]) : []);
  return `<svg class="map" viewBox="0 0 1000 560" role="img" aria-label="${j ? 'Map of ' + esc(j.legs.map(l => CN(l.from)).concat(CN(j.to)).join(', ')) : 'Map'}">
  ${Object.keys(CITIES).map(c => { const [x, y] = P(c); return `<circle cx="${x}" cy="${y}" r="${used.has(c) ? 7 : 3.5}" class="${used.has(c) ? 'u' : ''}"/>`; }).join('')}
  ${j ? j.legs.map(l => { const [x1, y1] = P(l.from), [x2, y2] = P(l.to), mx = (+x1 + +x2) / 2, my = (+y1 + +y2) / 2 - (l.mode === 'air' ? 60 : l.mode === 'ferry' ? -20 : 0); return `<path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" class="ml m-${l.mode}"/>`; }).join('') : ''}
  ${[...used].map(c => { const [x, y] = P(c); return `<text x="${+x + 12}" y="${+y - 10}">${CN(c)}</text>`; }).join('')}</svg>`;
}
function jcard(j, chosen) {
  const st = j.start, en = j.end;
  return `<article class="jc${chosen ? ' chosen' : ''}" data-id="${j.id}">
  <button class="jc-h" aria-expanded="false" aria-controls="x-${j.id.replace(/\W/g, '')}">
    <span class="jc-tm"><b>${time(j.legs[0].dep, j.from)}</b><i aria-hidden="true"></i><b>${time(j.legs[j.legs.length - 1].arr, j.to, j.date)}</b></span>
    <span class="jc-p"><b>${eur(j.price)}</b><small>an adult</small></span>
    <span class="jc-m">${E.dur(j.dur)} door to door, ${j.changes ? `${j.changes} change${j.changes > 1 ? 's' : ''}` : 'direct'}${j.fastest ? ', <em>fastest</em>' : ''}${j.cheapest ? ', <em>cheapest</em>' : ''}</span>
    ${jline(j)}
    <span class="jc-o">${opsLine(j)}${j.conns.some(c => !c.protected) ? '<span class="jc-w">Separate tickets</span>' : ''}</span>
    <span class="jc-c">${I.chev}</span>
  </button>
  <div class="jc-x" id="x-${j.id.replace(/\W/g, '')}" hidden></div></article>`;
}
function legRows(j, fares) {
  let h = `<ol class="tl"><li class="tl-a">${mi('walk')}<div><b>${E.hm(j.start, j.from)}</b> Leave central ${esc(CN(j.from))}. ${j.a0[1]} min to ${esc(j.a0[0])}${j.legs[0].mode === 'air' ? ', be there 90 min before' : j.legs[0].mode === 'ferry' ? ', check in 30 min before' : ''}.</div></li>`;
  j.legs.forEach((l, k) => {
    const f = fares ? E.fareOf(l.mode, fares[E.lk(l)]) : null;
    h += `<li class="tl-l m-${l.mode}">${mi(l.mode)}<div><p class="tl-r"><b>${time(l.dep, l.from, j.date)}</b> ${esc(E.hubOf(l.from, l.mode)[0])}</p><p class="tl-s">${MN[l.mode]}, ${esc(OPN(l.op))}, ${E.dur(l.arr - l.dep)}${l.foot ? ', foot passengers only' : ''}${l.night ? ', overnight with cabins' : ''}${f ? `, ${f.n} fare` : ''}</p><p class="tl-r"><b>${time(l.arr, l.to, j.date)}</b> ${esc(E.hubOf(l.to, l.mode)[0])}</p></div></li>`;
    if (k < j.conns.length) { const c = j.conns[k], t = connText(c, j, k); h += `<li class="tl-c ${c.protected ? 'ok' : 'warn'}">${c.protected ? I.shield : I.split}<div><b>${t.where}</b>, ${t.spare}.<br>${t.cover}</div></li>`; }
  });
  return h + `<li class="tl-a">${mi('walk')}<div><b>${time(j.end, j.to, j.date)}</b> In central ${esc(CN(j.to))}, ${j.a1[1]} min from ${esc(j.a1[0])}.</div></li></ol>`;
}
function pResults(a, b, date, ret, q) {
  if (!CITIES[a] || !CITIES[b] || a === b || !/^\d{4}-\d\d-\d\d$/.test(date)) return null;
  if (date < E.today()) date = E.today();
  const back = q.b === '1';
  if (!back) { DR.from = a; DR.to = b; DR.date = date; DR.ret = ret || null; }
  saveDraft();
  const all = E.search(a, b, date), mode = q.m || 'any', sort = q.o || 'dep';
  let list = all.filter(j => mode === 'any' || j.modes.includes(mode));
  list = list.slice().sort({ dep: (x, y) => x.start - y.start, price: (x, y) => x.price - y.price || x.start - y.start, fast: (x, y) => x.dur - y.dur, chg: (x, y) => x.changes - y.changes || x.start - y.start }[sort] || ((x, y) => x.start - y.start));
  const base = d => back ? `/s/${a}/${b}/${d}` : `/s/${a}/${b}/${d}${ret ? '/' + (ret < d ? d : ret) : ''}`;
  const qs = o => { const p = new URLSearchParams({ ...(back ? { b: 1 } : {}), ...(mode !== 'any' ? { m: mode } : {}), ...(sort !== 'dep' ? { o: sort } : {}), ...o, keep: 1 }); [...p].forEach(([k, v]) => v === '' && p.delete(k)); const s = p.toString(); return s ? '?' + s : ''; };
  const dv = E.drive(a, b), modesHere = ['rail', 'coach', 'ferry', 'air'].filter(m => all.some(j => j.modes.includes(m)));
  const outJ = back && DR.out ? E.fromId(DR.out) : null;
  return {
    title: `${CN(a)} to ${CN(b)}`, cls: 'pg res', html: `
  <div class="res-hd"><div class="wrap">
    ${back && outJ ? `<p class="crumb"><a href="#/s/${DR.from}/${DR.to}/${DR.date}/${DR.ret}">${I.chevL}Change outward</a> Outward: ${CN(outJ.from)} ${E.hm(outJ.legs[0].dep, outJ.from)} on ${E.nice(outJ.date)}, ${eur(outJ.price)}</p>` : ''}
    <div class="res-t"><div><h1>${back ? 'Return: ' : ''}${CN(a)} to ${CN(b)}</h1><p>${E.nice(date)}, ${esc(paxLine(DR.pax))}${extrasLine(DR) ? ', ' + esc(extrasLine(DR)) : ''}</p></div><button class="btn ghost" id="edit">Edit search${I.chev}</button></div>
    ${dateStrip(a, b, date, base, qs({}))}
    <div class="flt"><div class="ways sm" role="group" aria-label="Show journeys that use">${[['any', 'Any way'], ...modesHere.map(m => [m, MN[m]])].map(([k, n]) => `<a class="way" href="#${base(date)}${qs({ m: k === 'any' ? '' : k })}" aria-current="${mode === k}">${k === 'any' ? '' : mi(k)}${n}</a>`).join('')}</div>
    <label class="sort"><span>Sort</span><select id="so">${[['dep', 'Leaving first'], ['price', 'Cheapest'], ['fast', 'Fastest'], ['chg', 'Fewest changes']].map(([k, n]) => `<option value="${k}" ${k === sort ? 'selected' : ''}>${n}</option>`).join('')}</select>${I.chev}</label></div>
  </div></div>
  <div class="wrap res-g">
    <div class="res-l">${list.length ? list.map(j => jcard(j, j.id === (back ? DR.back : DR.out))).join('') : `<div class="empty-b"><h2>No ${mode === 'any' ? '' : MN[mode].toLowerCase() + ' '}journeys left on ${E.nice(date)}</h2><p>${all.length ? 'Try any way of travelling.' : 'Everything that day has gone, or nothing runs. Try the next day.'}</p><a class="btn pri" href="#${base(E.addDays(date, 1))}${qs({})}">Try ${E.nice(E.addDays(date, 1))}</a></div>`}
    ${dv && !back ? `<a class="drv" href="#/car/${a}/${b}/${date}">${mi('car')}<span><b>Drive yourself</b>${E.dur(dv.mins)} at the wheel, ${dv.km} km, hire car from ${eur(CARS[0].day * dv.days + dv.fee)}${dv.fee ? ' with the one-way fee' : ''}</span>${I.chevR}</a>` : ''}
    <p class="fine">Prices are for one adult on the lowest fare. Times are local. Sample timetables.</p></div>
    <aside class="res-a"><div class="sticky"><figure class="dest"><img src="img/${imgFor(b)}.webp" alt=""><figcaption>${CN(b)}<small>${esc(CITIES[b].c)}</small></figcaption></figure><div id="sel-sum"><p class="muted">Open a journey to see every step, the changes and the fares.</p></div></div></aside>
  </div>`,
    mount(main) {
      $('#edit', main).addEventListener('click', () => sheet('Edit search', searchPanel(true), sh => mountSearch(sh, closeSheet), { wide: true }));
      $('#so', main).addEventListener('change', e => go(base(date) + qs({ o: e.target.value === 'dep' ? '' : e.target.value })));
      $$('.jc-h', main).forEach(h => h.addEventListener('click', () => {
        const card = h.closest('.jc'), x = $('.jc-x', card), open = h.getAttribute('aria-expanded') === 'true';
        if (!open) {
          const j = E.fromId(card.dataset.id);
          x.innerHTML = `${legRows(j)}<div class="jc-a"><p>${eur(j.price)} an adult on the lowest fares. You choose each leg's fare next.</p><button class="btn pri" data-choose>${back ? 'Choose this return' : DR.ret ? 'Choose, then pick a return' : 'Choose this journey'}</button></div>`;
          $('[data-choose]', x).addEventListener('click', () => choose(j, back));
          $('#sel-sum', main).innerHTML = `<h2>${E.hm(j.legs[0].dep, j.from)} to ${E.hm(j.legs[j.legs.length - 1].arr, j.to)}</h2>${jline(j, { big: true })}<p>${E.dur(j.dur)} door to door, ${eur(j.price)} an adult.</p>`;
        }
        h.setAttribute('aria-expanded', !open); x.hidden = open; card.classList.toggle('open', !open);
      }));
      const ch = $('.jc.chosen .jc-h', main) || null; if (ch) ch.click();
    }
  };
}
function choose(j, back) {
  if (back) { DR.back = j.id; saveDraft(); go('/j'); return; }
  DR.out = j.id; DR.back = null; DR.fare = {}; DR.seat = {}; DR.seatMode = {}; DR.acc = {}; DR.bags = {}; DR.car = null; saveDraft();
  if (DR.ret) go(`/s/${j.to}/${j.from}/${DR.ret < j.date ? j.date : DR.ret}?b=1`); else go('/j');
}

/* ---------- review and fares ---------- */
const imgFor = c => CITIES[c].img || (CITIES[c].isl ? 'm-wake' : 'm-hall');
function summary(o, opts = {}) {
  const q = E.quote(o);
  return `<div class="sum"><h2>${opts.h || 'Price'}</h2><ul>${q.lines.map(l => `<li><span>${esc(l.label)}</span><b>${eur(l.amt)}</b></li>`).join('')}</ul>${q.issues.length ? `<div class="iss">${q.issues.map(i => `<p>${I.split}${esc(i)}</p>`).join('')}</div>` : ''}<p class="tot"><span>Total for ${esc(paxLine(o.pax))}</span><b>${eur(q.total)}</b></p>${opts.cta || ''}</div>`;
}
function tripsOfDraft() { return [DR.out, DR.back].filter(Boolean).map(E.fromId); }
function pReview() {
  if (!DR.out) return null;
  const T = tripsOfDraft(); if (T.some(x => !x)) return null;
  const j = T[0];
  return {
    title: 'Choose fares', cls: 'pg rev', html: `
  <div class="rev-h"><img src="img/${imgFor(j.to)}.webp" alt=""><div class="wrap"><a class="crumb" href="#/s/${j.from}/${j.to}/${j.date}${DR.ret ? '/' + DR.ret : ''}">${I.chevL}Back to times</a><h1>${CN(j.from)} to ${CN(j.to)}</h1><p>${E.nice(j.date)}${T[1] ? `, back ${E.nice(T[1].date)}` : ''}, ${esc(paxLine(DR.pax))}</p></div></div>
  <div class="wrap bk-g"><div class="bk-m">
  ${T.map((t, ti) => `<section class="trip-s"><h2>${ti ? 'Return' : 'Outward'}, ${E.nice(t.date)}</h2>${jline(t, { big: true })}
    ${t.legs.map((l, k) => `<div class="fleg"><h3>${mi(l.mode)}${MN[l.mode]}, ${CN(l.from)} ${E.hm(l.dep, l.from)} to ${CN(l.to)} ${E.hm(l.arr, l.to)}</h3><p class="muted">${esc(OPN(l.op))}, ${E.dur(l.arr - l.dep)}</p>
      <div class="fopts" role="radiogroup" aria-label="Fare for ${MN[l.mode]} ${CN(l.from)} to ${CN(l.to)}">${FARES[l.mode].map(f => { const on = E.fareOf(l.mode, DR.fare[E.lk(l)]).id === f.id; return `<button class="fo${on ? ' on' : ''}" role="radio" aria-checked="${on}" data-k="${E.lk(l)}" data-f="${f.id}"><b>${f.n}</b><span class="fo-p">${eur(Math.round(l.price * f.k))}</span><small>${esc(f.note)}</small></button>`; }).join('')}</div></div>
      ${k < t.conns.length ? (() => { const c = t.conns[k], x = connText(c, t, k); return `<p class="cn ${c.protected ? 'ok' : 'warn'}">${c.protected ? I.shield : I.split}<span><b>${x.where}</b>, ${x.spare}. ${x.cover}</span></p>`; })() : ''}`).join('')}
  </section>`).join('')}
  </div><aside class="bk-a"><div class="sticky" id="sumw">${summary(orderOf(DR), { cta: '<a class="btn pri wide" href="#/book/who">Continue to travellers</a>' })}</div></aside></div>`,
    mount(main) {
      $$('.fo', main).forEach(b => b.addEventListener('click', () => {
        DR.fare[b.dataset.k] = b.dataset.f; saveDraft();
        $$(`.fo[data-k="${b.dataset.k}"]`, main).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
        $('#sumw', main).innerHTML = summary(orderOf(DR), { cta: '<a class="btn pri wide" href="#/book/who">Continue to travellers</a>' });
      }));
    }
  };
}

/* ---------- booking steps ---------- */
function stepsFor() { return DR.car ? ['who', 'pay'] : ['who', 'seats', 'extras', 'pay']; }
const STEPN = { who: 'Travellers', seats: 'Seats', extras: 'Bags and extras', pay: 'Check and book' };
function seatLayout(l) {
  if (l.mode === 'rail') return { rows: 14, cols: ['A', 'B', '', 'C', 'D'], coach: 3 + Math.floor(E.rnd(E.lk(l)) * 6), table: r => r % 4 === 2 || r % 4 === 3 };
  if (l.mode === 'coach') return { rows: 12, cols: ['A', 'B', '', 'C', 'D'] };
  if (l.mode === 'air') return { rows: 26, cols: ['A', 'B', 'C', '', 'D', 'E', 'F'] };
  return null;
}
function seatFee(l, row) { const f = E.fareOf(l.mode, DR.fare[E.lk(l)]); if (l.mode === 'air') return f.id === 'flex' ? 0 : row <= 4 ? SEATX.air.front : f.seat; return f.seat || 0; }
function soldSeat(l, id) { return E.rnd(E.lk(l) + id) < .42; }
function autoSeats(l, n) {
  const L = seatLayout(l), out = [];
  for (let r = L.mode === 'air' ? 6 : 1; r <= L.rows && out.length < n; r++) {
    const row = L.cols.filter(Boolean).map(c => r + c).filter(id => !soldSeat(l, id));
    if (row.length >= Math.min(n - out.length, row.length) && row.length) { row.slice(0, n - out.length).forEach(id => out.push({ id, fee: 0 })); }
  }
  return out;
}
function ensureSeats() {
  const n = DR.pax.ad + DR.pax.ch;
  tripsOfDraft().forEach(t => t.legs.forEach(l => { const k = E.lk(l); if (seatLayout(l) && (!DR.seat[k] || (DR.seatMode[k] !== 'pick' && DR.seat[k].length !== n))) { DR.seat[k] = autoSeats(l, n); DR.seatMode[k] = 'auto'; } if (l.mode === 'ferry' && !DR.acc[k]) DR.acc[k] = 'deck'; }));
  saveDraft();
}
function pBook(step) {
  const steps = stepsFor(); if (!steps.includes(step)) return null;
  if (!DR.out && !DR.car) return null;
  const idx = steps.indexOf(step), T = DR.car ? [] : tripsOfDraft();
  if (T.some(x => !x)) return null;
  if (!DR.car) ensureSeats();
  const n = DR.pax.ad + DR.pax.ch + DR.pax.inf;
  const people = DR.car ? [['Driver', 'Driver, 25 or over']] : [...Array(DR.pax.ad)].map((_, i) => ['Adult ' + (i + 1), 'Adult']).concat([...Array(DR.pax.ch)].map((_, i) => ['Child ' + (i + 1), 'Child, 3 to 15']), [...Array(DR.pax.inf)].map((_, i) => ['Infant ' + (i + 1), 'Infant, under 3']));
  const next = steps[idx + 1], prev = steps[idx - 1];
  const title = DR.car ? `Drive ${CN(DR.car.from)} to ${CN(DR.car.to)}` : `${CN(T[0].from)} to ${CN(T[0].to)}`;
  let body = '';
  if (step === 'who') body = `<h2>Who's travelling?</h2><p class="muted">Names as on passports or ID cards. Tickets carry them.</p><form id="who" class="who" novalidate>${people.map(([lab, sub], i) => `<label class="fld solo"><span class="fl">${lab} <small>${sub}</small></span><input name="n${i}" autocomplete="${i ? 'off' : 'name'}" value="${esc(DR.names[i] || '')}" required aria-describedby="e${i}"><span class="err" id="e${i}"></span></label>`).join('')}</form>`;
  if (step === 'seats') body = `<h2>Seats</h2><p class="muted">We seat you together for free. Choose seats yourself where you want something specific.</p><div class="lt" role="tablist">${T.flatMap((t, ti) => t.legs.map(l => `<button role="tab" data-k="${E.lk(l)}" aria-selected="false">${mi(l.mode)}${CN(l.from)} to ${CN(l.to)}</button>`)).join('')}</div><div id="seatp"></div>`;
  if (step === 'extras') {
    const legs = T.flatMap(t => t.legs), air = legs.filter(l => l.mode === 'air'), ferry = legs.some(l => l.mode === 'ferry');
    body = `<h2>Bags and extras</h2>
    ${air.length ? `<section class="xs"><h3>Checked bags</h3>${air.map(l => { const f = E.fareOf('air', DR.fare[E.lk(l)]); return f.bag ? `<p class="muted">${CN(l.from)} to ${CN(l.to)}: a 23 kg bag each is included on ${f.n}.</p>` : stepper('bag-' + E.lk(l).replace(/\./g, '_'), `${CN(l.from)} to ${CN(l.to)}`, `23 kg, ${eur(32)} each`, DR.bags[E.lk(l)] || 0, 0, n); }).join('')}</section>` : ''}
    <section class="xs"><h3>Pets and bikes</h3>${stepper('pets', 'Pets', 'Free in a carrier on trains, ' + eur(MODE.ferry.pet) + ' on ferries, ' + eur(MODE.air.pet) + ' in the cabin on flights, not on coaches', DR.pets, 0, 2)}${stepper('bikes', 'Bikes', `${eur(MODE.rail.bike)} on trains, ${eur(MODE.coach.bike)} on coaches, ${eur(MODE.ferry.bike)} on ferries, ${eur(MODE.air.bike)} on flights`, DR.bikes, 0, 4)}</section>
    ${ferry ? `<section class="xs"><h3>Vehicle on the ferry</h3><div class="vehs" role="radiogroup" aria-label="Vehicle">${[['', 'No vehicle', 0], ...Object.entries(VEH).map(([k, v]) => [k, v[0], v[1]])].map(([k, nm, p]) => `<button class="fo sm${(DR.veh || '') === k ? ' on' : ''}" role="radio" aria-checked="${(DR.veh || '') === k}" data-veh="${k}"><b>${nm}</b>${p ? `<span class="fo-p">${eur(p)}</span>` : ''}</button>`).join('')}</div></section>` : ''}`;
  }
  if (step === 'pay') {
    body = `<h2>Check and book</h2>${DR.car ? `<p>${CARS.find(c => c.id === DR.car.cls).n} car, pick up ${CN(DR.car.from)} ${E.nice(DR.car.date)} at ${DR.car.time}, drop off in ${CN(DR.car.to)}.</p>` : T.map((t, ti) => `<section class="trip-s"><h3>${ti ? 'Return' : 'Outward'}, ${E.nice(t.date)}</h3>${jline(t)}${legRows(t, DR.fare)}</section>`).join('')}
    <p class="who-l"><b>Travelling:</b> ${people.map((p, i) => esc(DR.names[i] || p[0])).join(', ')}</p>
    <div class="concept">${I.split}<p>This is a design concept. Confirming makes a sample booking in this browser only. No payment is taken and no real ticket is issued.</p></div>`;
  }
  const q = E.quote(orderOf(DR));
  return {
    title: STEPN[step], cls: 'pg bk', html: `
  <div class="wrap bk-top"><a class="crumb" href="#${prev ? '/book/' + prev : DR.car ? `/car/${DR.car.from}/${DR.car.to}/${DR.car.date}` : '/j'}">${I.chevL}Back</a><p class="steps"><span>Step ${idx + 1} of ${steps.length}</span> ${esc(title)}</p><ol class="stp-b" aria-hidden="true">${steps.map((s, i) => `<li class="${i < idx ? 'done' : i === idx ? 'now' : ''}">${STEPN[s]}</li>`).join('')}</ol></div>
  <div class="wrap bk-g"><div class="bk-m panel">${body}</div>
  <aside class="bk-a"><div class="sticky" id="sumw">${summary(orderOf(DR), { cta: `<button class="btn pri wide" id="nx" ${step === 'pay' && q.issues.length ? 'disabled' : ''}>${step === 'pay' ? `Confirm sample booking, ${eur(q.total)}` : `Continue to ${STEPN[next].toLowerCase()}`}</button>${step === 'pay' && q.issues.length ? '<p class="err">Fix the item above first in <a href="#/book/extras">Bags and extras</a>.</p>' : ''}` })}</div></aside></div>`,
    mount(main) {
      const resum = () => { $('#sumw', main).innerHTML = summary(orderOf(DR), { cta: `<button class="btn pri wide" id="nx">Continue to ${STEPN[next].toLowerCase()}</button>` }); bindNext(); };
      const bindNext = () => $('#nx', main).addEventListener('click', () => {
        if (step === 'who') {
          let bad = null; $$('#who input', main).forEach((inp, i) => { const v = inp.value.trim(); DR.names[i] = v; const e = $('#e' + i, main); e.textContent = v.length < 2 ? 'Add a name' : ''; inp.setAttribute('aria-invalid', v.length < 2); if (v.length < 2 && !bad) bad = inp; });
          saveDraft(); if (bad) { bad.focus(); return; }
        }
        if (step === 'pay') return confirmBooking();
        go('/book/' + next);
      });
      bindNext();
      if (step === 'who') $$('#who input', main).forEach((inp, i) => inp.addEventListener('input', () => { DR.names[i] = inp.value; saveDraft(); }));
      if (step === 'seats') mSeats(main, T, resum);
      if (step === 'extras') {
        const bind = () => {
          $$('[data-step]', main).forEach(b => b.onclick = () => {
            const id = b.dataset.step, d = +b.dataset.d;
            if (id === 'pets') DR.pets = clamp(DR.pets + d, 0, 2); else if (id === 'bikes') DR.bikes = clamp(DR.bikes + d, 0, 4); else { const k = id.slice(4).replace(/_/g, '.'); DR.bags[k] = clamp((DR.bags[k] || 0) + d, 0, n); }
            saveDraft(); const v = id === 'pets' ? DR.pets : id === 'bikes' ? DR.bikes : DR.bags[id.slice(4).replace(/_/g, '.')];
            const box = b.closest('.stp'); $('output', box).textContent = v; $$('button', box).forEach(x => x.disabled = (+x.dataset.d < 0 && v <= 0) || (+x.dataset.d > 0 && v >= (id === 'pets' ? 2 : id === 'bikes' ? 4 : n)));
            resum();
          });
          $$('[data-veh]', main).forEach(b => b.onclick = () => { DR.veh = b.dataset.veh || null; saveDraft(); $$('[data-veh]', main).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); resum(); });
        };
        bind();
      }
    }
  };
}
function mSeats(main, T, resum) {
  const tabs = $$('.lt [role=tab]', main), legs = T.flatMap(t => t.legs), n = DR.pax.ad + DR.pax.ch;
  const draw = k => {
    const l = legs.find(x => E.lk(x) === k), L = seatLayout(l), p = $('#seatp', main);
    tabs.forEach(t => t.setAttribute('aria-selected', t.dataset.k === k));
    if (l.mode === 'ferry') {
      const opts = [['deck', 'Deck', 'Any free seat inside or out', 0], ['recl', 'Reclining seat', 'Numbered, in the lounge', SEATX.ferry.recl * n]];
      if (l.night) opts.push(['cabin2', 'Cabin for 2', 'Inside cabin, two berths, washroom', SEATX.ferry.cabin2 * Math.ceil(n / 2)], ['cabin4', 'Cabin for 4', 'Outside cabin with a window', SEATX.ferry.cabin4 * Math.ceil(n / 4)]);
      p.innerHTML = `<p class="muted">${CN(l.from)} ${E.hm(l.dep, l.from)} to ${CN(l.to)} ${E.hm(l.arr, l.to)}${l.night ? ', overnight' : ''}.</p><div class="fopts" role="radiogroup" aria-label="Where you sit">${opts.map(([id, nm, s, pr]) => `<button class="fo${DR.acc[k] === id ? ' on' : ''}" role="radio" aria-checked="${DR.acc[k] === id}" data-acc="${id}"><b>${nm}</b><span class="fo-p">${pr ? eur(pr) : 'Free'}</span><small>${s}</small></button>`).join('')}</div>`;
      $$('[data-acc]', p).forEach(b => b.addEventListener('click', () => { DR.acc[k] = b.dataset.acc; saveDraft(); draw(k); resum(); }));
      return;
    }
    const mode = DR.seatMode[k], chosen = new Set((DR.seat[k] || []).map(s => s.id)), f0 = seatFee(l, 10);
    p.innerHTML = `<div class="smode" role="radiogroup" aria-label="Seats"><button class="fo sm${mode !== 'pick' ? ' on' : ''}" role="radio" aria-checked="${mode !== 'pick'}" data-m="auto"><b>Seat us together</b><span class="fo-p">Free</span></button><button class="fo sm${mode === 'pick' ? ' on' : ''}" role="radio" aria-checked="${mode === 'pick'}" data-m="pick"><b>Choose seats</b><span class="fo-p">${l.mode === 'air' ? (f0 ? `${eur(f0)} to ${eur(SEATX.air.front)}` : 'Included') : f0 ? `${eur(f0)} each` : 'Included'}</span></button></div>
    <p class="muted" id="sm-n">${mode === 'pick' ? `Choose ${n} seat${n > 1 ? 's' : ''}. ${chosen.size} chosen.` : `Your seats: ${[...chosen].join(', ')}${L.coach ? `, coach ${L.coach}` : ''}.`}</p>
    <div class="seatmap m-${l.mode}${mode === 'pick' ? '' : ' ro'}" style="--c:${L.cols.length}">${L.coach ? `<p class="sm-c">Coach ${L.coach}, front</p>` : l.mode === 'air' ? '<p class="sm-c">Front of the plane</p>' : '<p class="sm-c">Front, driver</p>'}
    <div class="sm-g">${Array.from({ length: L.rows }, (_, r) => { r++; return L.cols.map(c => { if (!c) return `<span class="aisle">${r}</span>`; const id = r + c, sold = soldSeat(l, id), on = chosen.has(id), fee = seatFee(l, r); return `<button class="st${sold ? ' sold' : ''}${on ? ' on' : ''}${l.mode === 'air' && r <= 4 ? ' front' : ''}${L.table && L.table(r) ? ' tbl' : ''}" ${sold || mode !== 'pick' ? 'disabled' : ''} data-s="${id}" data-fee="${fee}" aria-pressed="${on}" aria-label="Seat ${id}${sold ? ', taken' : fee ? ', ' + eur(fee) : ''}">${c}</button>`; }).join(''); }).join('')}</div></div>
    <p class="key"><span><i class="k-free"></i>Free to choose</span><span><i class="k-on"></i>Yours</span><span><i class="k-sold"></i>Taken</span>${l.mode === 'air' ? `<span><i class="k-front"></i>Extra legroom, ${eur(SEATX.air.front)}</span>` : ''}${L.table ? '<span><i class="k-tbl"></i>Table</span>' : ''}</p>`;
    $$('[data-m]', p).forEach(b => b.addEventListener('click', () => { DR.seatMode[k] = b.dataset.m; if (b.dataset.m === 'auto') DR.seat[k] = autoSeats(l, n); else DR.seat[k] = []; saveDraft(); draw(k); resum(); $(`[data-m="${b.dataset.m}"]`, p)?.focus(); }));
    $$('.st:not([disabled])', p).forEach(b => b.addEventListener('click', () => {
      let s = DR.seat[k] || []; const id = b.dataset.s;
      if (s.some(x => x.id === id)) s = s.filter(x => x.id !== id); else { if (s.length >= n) s = s.slice(1); s.push({ id, fee: +b.dataset.fee }); }
      DR.seat[k] = s; saveDraft();
      $$('.st', p).forEach(x => { const o = s.some(y => y.id === x.dataset.s); x.classList.toggle('on', o); x.setAttribute('aria-pressed', o); });
      $('#sm-n', p).textContent = `Choose ${n} seat${n > 1 ? 's' : ''}. ${s.length} chosen.`;
      resum();
    }));
  };
  tabs.forEach(t => t.addEventListener('click', () => draw(t.dataset.k)));
  if (tabs[0]) draw(tabs[0].dataset.k);
  const nx = () => $('#nx', main);
  const orig = resum;
}
function confirmBooking() {
  const o = orderOf(DR), q = E.quote(o);
  if (q.issues.length) return toast(q.issues[0]);
  if (!DR.car) { for (const t of q.trips) for (const l of t.legs) { const k = E.lk(l); if (DR.seatMode[k] === 'pick' && (DR.seat[k] || []).length !== DR.pax.ad + DR.pax.ch) { toast(`Choose ${DR.pax.ad + DR.pax.ch} seats for ${CN(l.from)} to ${CN(l.to)}, or let us seat you together.`); go('/book/seats'); return; } } }
  const ref = 'EW' + (E.hash(JSON.stringify(o) + Date.now()) % 1e6).toString(36).toUpperCase().padStart(4, '0').slice(0, 5);
  const list = trips();
  list.unshift({ ref, order: JSON.parse(JSON.stringify(o)), names: DR.names.slice(), lines: q.lines, paid: q.total, created: Date.now(), status: 'booked', log: [{ at: Date.now(), t: `Booked, ${eur(q.total)} paid (sample)` }] });
  saveTrips(list);
  const keep = { from: DR.from, to: DR.to, date: DR.date, pax: DR.pax };
  DR = Object.assign(freshDraft(), keep); saveDraft();
  go(`/t/${ref}?new=1`);
}

/* ---------- car hire ---------- */
function pCar(a, b, date) {
  const dv = E.drive(a, b); if (!dv || !CITIES[a] || !CITIES[b]) return null;
  if (date < E.today()) date = E.today();
  const c = DR.car && DR.car.from === a && DR.car.to === b ? DR.car : { from: a, to: b, date, time: '09:00', cls: 'small', extras: [], days: dv.days };
  c.date = date;
  const draw = () => `<div class="fopts cars" role="radiogroup" aria-label="Car size">${CARS.map(k => `<button class="fo${c.cls === k.id ? ' on' : ''}" role="radio" aria-checked="${c.cls === k.id}" data-cls="${k.id}"><b>${k.n}</b><span class="fo-p">${eur(k.day * c.days)}</span><small>${k.ex}, ${eur(k.day)} a day</small></button>`).join('')}</div>`;
  return {
    title: `Drive ${CN(a)} to ${CN(b)}`, cls: 'pg car', html: `
  <div class="rev-h"><img src="img/m-car.webp" alt=""><div class="wrap"><a class="crumb" href="#/s/${a}/${b}/${date}">${I.chevL}Other ways</a><h1>Drive from ${CN(a)} to ${CN(b)}</h1><p>${dv.km} km, about ${E.dur(dv.mins)} at the wheel with breaks${dv.cross ? ', crossing a border' : ''}.</p></div></div>
  <div class="wrap bk-g"><div class="bk-m panel">
    <h2>Pick up</h2><div class="row2"><label class="fld solo"><span class="fl">Date</span><input type="date" id="cd" min="${E.today()}" value="${c.date}"></label><label class="fld solo"><span class="fl">Time</span><select id="ct">${Array.from({ length: 21 }, (_, i) => { const t = String(7 + Math.floor(i / 2)).padStart(2, '0') + ':' + (i % 2 ? '30' : '00'); return `<option ${t === c.time ? 'selected' : ''}>${t}</option>`; }).join('')}</select></label>${stepper('days', 'Days', 'Return it in ' + CN(b), c.days, dv.days, 14)}</div>
    <p class="muted">Pick up at the office next to ${esc(E.hubOf(a, CITIES[a].h.rail ? 'rail' : 'coach')[0])}. Drop off next to ${esc(E.hubOf(b, CITIES[b].h.rail ? 'rail' : 'coach')[0])}.${dv.fee ? ` One-way fee ${eur(dv.fee)}.` : ''}</p>
    <h2>Car</h2><div id="cls">${draw()}</div>
    <h2>Extras</h2><div class="chks">${Object.entries(CAREX).map(([k, v]) => `<label class="chk"><input type="checkbox" value="${k}" ${c.extras.includes(k) ? 'checked' : ''}><span>${v[0]}</span><b>${eur(v[1])} a day</b></label>`).join('')}</div>
  </div><aside class="bk-a"><div class="sticky" id="sumw"></div></aside></div>`,
    mount(main) {
      const sum = () => { DR.car = c; DR.out = DR.back = null; saveDraft(); $('#sumw', main).innerHTML = summary({ pax: { ad: 1, ch: 0, inf: 0 }, car: c }, { h: 'Hire car', cta: '<a class="btn pri wide" href="#/book/who">Continue to driver</a>' }).replace('Total for 1 adult', 'Total'); };
      $('#cd', main).addEventListener('change', e => { c.date = e.target.value || date; sum(); });
      $('#ct', main).addEventListener('change', e => { c.time = e.target.value; sum(); });
      $$('[data-step="days"]', main).forEach(b => b.addEventListener('click', () => { c.days = clamp(c.days + +b.dataset.d, dv.days, 14); $('#days', main).textContent = c.days; $$('[data-step="days"]', main).forEach(x => x.disabled = (+x.dataset.d < 0 && c.days <= dv.days) || (+x.dataset.d > 0 && c.days >= 14)); $('#cls', main).innerHTML = draw(); bindC(); sum(); }));
      const bindC = () => $$('[data-cls]', main).forEach(b => b.addEventListener('click', () => { c.cls = b.dataset.cls; $('#cls', main).innerHTML = draw(); bindC(); sum(); $(`[data-cls="${c.cls}"]`, main).focus(); }));
      bindC();
      $$('.chk input', main).forEach(x => x.addEventListener('change', () => { c.extras = $$('.chk input:checked', main).map(y => y.value); sum(); }));
      DR.pax = DR.car ? DR.pax : DR.pax; sum();
    }
  };
}

/* ---------- trips and the ticket wallet ---------- */
function codeSvg(seed) {
  const n = 25, cells = [];
  const finder = (x, y) => (x < 7 && y < 7) || (x > n - 8 && y < 7) || (x < 7 && y > n - 8);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let on;
    if (finder(x, y)) { const fx = x < 7 ? x : x - (n - 7), fy = y < 7 ? y : y - (n - 7); on = fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx >= 2 && fx <= 4 && fy >= 2 && fy <= 4); }
    else on = E.rnd(seed + x + '.' + y) < .48;
    if (on) cells.push(`M${x} ${y}h1v1h-1z`);
  }
  return `<svg class="code" viewBox="-2 -2 29 29" role="img" aria-label="Sample ticket code"><rect x="-2" y="-2" width="29" height="29" rx="2" fill="#fff"/><path d="${cells.join('')}" fill="#06131d"/></svg>`;
}
function tripOrderPax(t) { return t.order.pax; }
function pTrips() {
  const list = trips();
  return {
    title: 'My trips', cls: 'pg trips', html: `<div class="wrap"><h1 class="pg-h">My trips</h1>
  ${list.length ? `<div class="tlist">${list.map(t => { if (t.kind === 'tour') return tourTripCard(t); const j = t.order.out ? E.fromId(t.order.out) : null; const c = t.order.car; return `<a class="tcard${t.status === 'cancelled' ? ' gone' : ''}" href="#/t/${t.ref}"><img src="img/${j ? imgFor(j.to) : 'm-car'}.webp" alt=""><span><b>${j ? `${CN(j.from)} to ${CN(j.to)}` : `Drive ${CN(c.from)} to ${CN(c.to)}`}</b>${j ? E.nice(j.date) : E.nice(c.date)}${t.order.back ? ', return' : ''}, ${t.status === 'cancelled' ? 'cancelled' : eur(t.paid) + ' paid'}<small>Booking ${t.ref}</small></span>${I.chevR}</a>`; }).join('')}</div>` : `<div class="empty-b"><h2>No trips yet</h2><p>When you book a journey or join a trip, your tickets, changes and refunds live here.</p><div class="empty-a"><a class="btn pri" href="#/">Search for a journey</a><a class="btn ghost" href="#/explore">Browse trips</a></div></div>`}
  </div>`
  };
}
function ticketCard(t, j, l, k) {
  const key = E.lk(l), seats = (t.order.seat || {})[key] || [], f = E.fareOf(l.mode, (t.order.fare || {})[key]);
  const where = l.mode === 'rail' ? `Coach ${3 + Math.floor(E.rnd(key) * 6)}, ${seats.map(s => 'seat ' + s.id).join(', ')}` : l.mode === 'air' ? `Seats ${seats.map(s => s.id).join(', ')}, gate shown 2 hours before` : l.mode === 'coach' ? `Seats ${seats.map(s => s.id).join(', ')}` : ({ deck: 'Deck', recl: 'Reclining seats', cabin2: 'Cabin for 2', cabin4: 'Cabin for 4' }[(t.order.acc || {})[key] || 'deck']) + (t.order.veh && !l.foot ? `, ${VEH[t.order.veh][0].toLowerCase()} on board` : '');
  return `<article class="ticket m-${l.mode}"><div class="tk-m"><p class="tk-op">${mi(l.mode)}${esc(OPN(l.op))}, ${f.n}</p>
  <div class="tk-ft"><div><b>${E.hm(l.dep, l.from)}</b><span>${esc(E.hubOf(l.from, l.mode)[0])}</span><small>${E.nice(E.addDays(j.date, E.dayOff(l.dep, l.from, j.date)))}</small></div><div><b>${E.hm(l.arr, l.to)}</b><span>${esc(E.hubOf(l.to, l.mode)[0])}</span></div></div>
  <p class="tk-w">${esc(where)}</p><p class="tk-n">${t.names.map(esc).join(', ')}</p></div><div class="tk-c">${codeSvg(t.ref + key)}<small>${t.ref}-${k + 1}</small></div></article>`;
}
function pTrip(ref, q) {
  const list = trips(), t = list.find(x => x.ref === ref); if (!t) return null;
  if (t.kind === 'tour') return pTourBooking(t, q);
  const T = [t.order.out, t.order.back].filter(Boolean).map(E.fromId), gone = t.status === 'cancelled';
  const c = t.order.car;
  return {
    title: `Booking ${ref}`, cls: 'pg trip', html: `<div class="wrap">
  <a class="crumb" href="#/trips">${I.chevL}My trips</a>
  ${q.new ? `<div class="okb"><svg class="tick-d" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg><div><h1>Booked. Sample booking ${ref}</h1><p>Your tickets are below. Nothing was charged: this is a concept.</p></div></div>` : `<h1 class="pg-h">${T[0] ? `${CN(T[0].from)} to ${CN(T[0].to)}` : `Drive ${CN(c.from)} to ${CN(c.to)}`}</h1><p class="muted">Booking ${ref}${gone ? ', cancelled' : ''}</p>`}
  <div class="trip-g"><div>
  ${gone ? `<div class="concept">${I.split}<p>Cancelled. ${eur(t.refunded || 0)} goes back to the card you paid with (sample).</p></div>` : ''}
  ${T.map((j, ti) => `<section class="trip-s"><div class="ts-h"><h2>${ti ? 'Return' : 'Outward'}, ${E.nice(j.date)}</h2>${gone ? '' : `<a class="btn ghost sm" href="#/t/${ref}/change/${ti ? 'back' : 'out'}">Change time${I.chevR}</a>`}</div>${jline(j, { big: true })}
    <div class="tks-l">${j.legs.map((l, k) => ticketCard(t, j, l, k + ti * 10)).join('')}</div>
    ${j.conns.length && !gone ? `<details class="late"><summary><span>What if the first leg is late?</span>${I.chev}</summary><div class="late-b"><div class="ways sm" role="group" aria-label="Delay">${[30, 70, 150].map(m => `<button class="way" data-late="${m}" data-j="${ti}" aria-pressed="false">${m} min late</button>`).join('')}</div><div class="late-o" aria-live="polite"></div></div></details>` : ''}
  </section>`).join('')}
  ${c ? `<section class="trip-s"><h2>Hire car</h2><article class="ticket m-car"><div class="tk-m"><p class="tk-op">${mi('car')}${CARS.find(x => x.id === c.cls).n} car, ${c.days} day${c.days > 1 ? 's' : ''}</p><div class="tk-ft"><div><b>${c.time}</b><span>${esc(CN(c.from))}</span><small>${E.nice(c.date)}</small></div><div><b>${E.nice(E.addDays(c.date, c.days))}</b><span>${esc(CN(c.to))}</span></div></div><p class="tk-n">Driver: ${t.names.map(esc).join(', ')}</p></div><div class="tk-c">${codeSvg(t.ref)}<small>${t.ref}</small></div></article></section>` : ''}
  </div><aside class="bk-a"><div class="sticky">
    <div class="sum"><h2>Paid</h2><ul>${t.lines.map(l => `<li><span>${esc(l.label)}</span><b>${eur(l.amt)}</b></li>`).join('')}</ul><p class="tot"><span>Total paid</span><b>${eur(t.paid)}</b></p>
    ${gone ? '' : `<div class="acts">${T.length ? '<button class="btn ghost wide" id="addx">Add a bike or pet</button>' : ''}<button class="btn ghost wide danger" id="cxl">Cancel this trip</button></div>`}</div>
    <div class="log"><h2>History</h2><ul>${t.log.map(x => `<li><span>${new Date(x.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>${esc(x.t)}</li>`).join('')}</ul></div>
  </div></aside></div></div>`,
    mount(main) {
      $$('[data-late]', main).forEach(b => b.addEventListener('click', () => {
        const j = T[+b.dataset.j], m = +b.dataset.late, d = E.delay(j.id, 0, m, t.order.fare, t.order.pax.ad + t.order.pax.ch);
        $$(`[data-late][data-j="${b.dataset.j}"]`, main).forEach(x => x.setAttribute('aria-pressed', x === b));
        const box = b.closest('.late-b').querySelector('.late-o');
        box.innerHTML = `<ol class="tl">${d.steps.map(s => { const c = s.conn, x = connText(c, j, s.k - 1); return s.kept ? `<li class="tl-c ok">${I.shield}<div><b>You still make the ${E.hm(s.leg.dep, s.leg.from)} ${MN[s.leg.mode].toLowerCase()}.</b></div></li>` : `<li class="tl-c ${s.protected ? 'ok' : 'warn'}">${s.protected ? I.shield : I.split}<div><b>The ${E.hm(s.leg.dep, s.leg.from)} ${MN[s.leg.mode].toLowerCase()} leaves without you.</b> ${s.protected ? `You're moved to the ${E.hm(s.next.dep, s.next.from)} at no cost: one ticket.` : `Next one ${E.hm(s.next.dep, s.next.from)}. ${s.fare.change === null ? `Your ${s.fare.n} fare can't be changed, so a new ticket costs about ${eur(s.cost)}.` : s.cost ? `Changing on ${s.fare.n} costs ${eur(s.cost)}.` : `Free to change on ${s.fare.n}.`}`}<div class="pick"><button class="btn pri sm" data-rebook>Move me to the ${E.hm(s.next.dep, s.next.from)}</button></div></div></li>`; }).join('')}</ol>
          <p>${d.late ? `You reach ${CN(j.to)} ${E.dur(d.late)} late.` : `You reach ${CN(j.to)} on time.`} ${d.pct ? `The late train pays back ${d.pct}% of its fare: ${eur(d.comp)}, claimed for you.` : j.legs[0].mode === 'rail' ? 'No compensation under an hour late.' : ''}</p>`;
        $$('[data-rebook]', box).forEach(r => r.addEventListener('click', () => { r.disabled = true; r.textContent = 'Moved (sample)'; t.log.unshift({ at: Date.now(), t: `Moved to a later ${MN[j.legs[1].mode].toLowerCase()} after a ${m} min delay (sample)` }); saveTrips(list); toast('Moved to the next one. Your ticket is updated.'); }));
      }));
      $('#cxl', main)?.addEventListener('click', () => {
        const r = E.refund(t.order, t.lines);
        const rf = Math.min(r.back, t.paid);
        sheet('Cancel this trip?', `<ul class="rf">${r.rows.map(x => `<li><span>${x.leg ? `${MN[x.leg.mode]}, ${CN(x.leg.from)} to ${CN(x.leg.to)}` : 'Hire car'}<small>${esc(x.why)}</small></span><b>${eur(x.back)}</b></li>`).join('')}</ul><p class="tot"><span>Back to your card</span><b>${eur(rf)}</b></p><p class="muted">You paid ${eur(t.paid)}. ${rf < t.paid ? `${eur(t.paid - rf)} is kept under the fare rules you chose.` : 'All of it comes back.'}</p><button class="btn pri wide danger" id="cxy">Cancel trip, ${eur(rf)} back</button><button class="btn ghost wide" data-x>Keep my trip</button>`, sh => {
          $('[data-x].btn', sh).addEventListener('click', () => closeSheet());
          $('#cxy', sh).addEventListener('click', () => { t.status = 'cancelled'; t.refunded = rf; t.log.unshift({ at: Date.now(), t: `Cancelled, ${eur(rf)} refunded (sample)` }); saveTrips(list); closeSheet(); toast(`Cancelled. ${eur(rf)} is on its way back.`); render(); });
        });
      });
      $('#addx', main)?.addEventListener('click', () => {
        const o = JSON.parse(JSON.stringify(t.order));
        const body = () => { const now = E.quote(t.order).total, nq = E.quote(o); return `${stepper('pets', 'Pets', 'Free on trains, not on coaches', o.pets || 0, 0, 2)}${stepper('bikes', 'Bikes', '', o.bikes || 0, 0, 4)}${nq.issues.length ? `<div class="iss">${nq.issues.map(i => `<p>${I.split}${esc(i)}</p>`).join('')}</div>` : ''}<p class="tot"><span>To pay now</span><b>${eur(Math.max(0, nq.total - now))}</b></p><button class="btn pri wide" id="adx" ${nq.issues.length || nq.total <= now ? 'disabled' : ''}>Add for ${eur(Math.max(0, nq.total - now))}</button>`; };
        sheet('Add a bike or pet', `<div id="axb">${body()}</div>`, sh => {
          const bind = () => {
            $$('[data-step]', sh).forEach(b => b.addEventListener('click', () => { o[b.dataset.step] = clamp((o[b.dataset.step] || 0) + +b.dataset.d, 0, b.dataset.step === 'pets' ? 2 : 4); $('#axb', sh).innerHTML = body(); bind(); $(`[data-step="${b.dataset.step}"][data-d="${b.dataset.d}"]`, sh)?.focus(); }));
            $('#adx', sh)?.addEventListener('click', () => { const nq = E.quote(o), add = nq.total - E.quote(t.order).total; t.order = o; t.lines = nq.lines; t.paid += add; t.log.unshift({ at: Date.now(), t: `Added extras, ${eur(add)} paid (sample)` }); saveTrips(list); closeSheet(); toast('Added to your tickets.'); render(); });
          };
          bind();
        });
      });
    }
  };
}
function pChange(ref, which, q) {
  const list = trips(), t = list.find(x => x.ref === ref); if (!t || !t.order || !t.order[which] || t.status === 'cancelled') return null;
  const cur = E.fromId(t.order[which]), date = q.d && q.d >= E.today() ? q.d : cur.date;
  const alts = E.alternatives(t.order[which], date);
  const start = E.addDays(date, -3) < E.today() ? E.today() : E.addDays(date, -3);
  return {
    title: 'Change time', cls: 'pg chg', html: `<div class="wrap"><a class="crumb" href="#/t/${ref}">${I.chevL}Back to tickets</a><h1 class="pg-h">Change your ${which === 'back' ? 'return' : 'outward'} journey</h1>
  <p class="muted">Now: ${E.nice(cur.date)}, ${E.hm(cur.legs[0].dep, cur.from)} from ${CN(cur.from)}, same route and fares. The price below is everything you pay to move.</p>
  <div class="ds">${Array.from({ length: 7 }, (_, k) => E.addDays(start, k)).map(d => `<a href="#/t/${ref}/change/${which}?d=${d}" class="dd${d === date ? ' on' : ''}"><span>${E.nice(d)}</span></a>`).join('')}</div>
  <div class="res-l">${alts.length ? alts.map(j => { const cq = E.changeQuote(t.order, which, j.id); return `<article class="jc alt"><div class="jc-h static"><span class="jc-tm"><b>${E.hm(j.legs[0].dep, j.from)}</b><i aria-hidden="true"></i><b>${time(j.legs[j.legs.length - 1].arr, j.to, j.date)}</b></span><span class="jc-p">${cq.blocked ? '' : `<b>${cq.total ? eur(cq.total) : 'Free'}</b><small>${cq.total ? `${cq.fee ? eur(cq.fee) + ' fee' : ''}${cq.fee && cq.diff ? ', ' : ''}${cq.diff ? eur(cq.diff) + ' difference' : ''}` : 'to change'}</small>`}</span><span class="jc-m">${E.dur(j.dur)} door to door</span>${jline(j)}</div>${cq.blocked ? `<p class="cn warn">${I.split}<span>${esc(cq.blocked)}</span></p>` : `<div class="jc-a"><button class="btn pri sm" data-to="${j.id}" data-cost="${cq.total}">Move to ${E.hm(j.legs[0].dep, j.from)}</button></div>`}</article>`; }).join('') : `<div class="empty-b"><h2>No other times that day</h2><p>Try another day above.</p></div>`}</div></div>`,
    mount(main) {
      $$('[data-to]', main).forEach(b => b.addEventListener('click', () => {
        const cost = +b.dataset.cost, nu = E.fromId(b.dataset.to);
        sheet('Move to this time?', `<p>${E.nice(nu.date)}, ${E.hm(nu.legs[0].dep, nu.from)} from ${CN(nu.from)}, arriving ${E.hm(nu.legs[nu.legs.length - 1].arr, nu.to)}.</p><p class="tot"><span>To pay now</span><b>${cost ? eur(cost) : 'Nothing'}</b></p><button class="btn pri wide" id="mv">Move my booking${cost ? `, ${eur(cost)}` : ''}</button>`, sh => {
          $('#mv', sh).addEventListener('click', () => {
            const old = E.fromId(t.order[which]), fare = {}, seat = {}, acc = {}, bags = {};
            old.legs.forEach((l, k) => { const a = E.lk(l), bk = E.lk(nu.legs[k]); fare[bk] = t.order.fare[a]; acc[bk] = (t.order.acc || {})[a]; bags[bk] = (t.order.bags || {})[a]; const L = seatLayout(nu.legs[k]); if (L) seat[bk] = autoSeatsFor(nu.legs[k], t.order.pax.ad + t.order.pax.ch); });
            old.legs.forEach(l => { const a = E.lk(l); delete t.order.fare[a]; delete (t.order.seat || {})[a]; delete (t.order.acc || {})[a]; delete (t.order.bags || {})[a]; });
            Object.assign(t.order.fare, fare); t.order.seat = Object.assign(t.order.seat || {}, seat); t.order.acc = Object.assign(t.order.acc || {}, acc); t.order.bags = Object.assign(t.order.bags || {}, bags);
            t.order[which] = nu.id; t.lines = E.quote(t.order).lines; t.paid += cost;
            t.log.unshift({ at: Date.now(), t: `Moved to ${E.nice(nu.date)} ${E.hm(nu.legs[0].dep, nu.from)}, ${cost ? eur(cost) + ' paid' : 'free'} (sample)` });
            saveTrips(list); closeSheet(); toast('Moved. Your new tickets are ready.'); go('/t/' + ref);
          });
        });
      }));
    }
  };
}
function autoSeatsFor(l, n) { return autoSeats(l, n); }

/* ---------- help ---------- */
function pHelp() {
  return {
    title: 'Help', cls: 'pg help', html: `<div class="wrap"><h1 class="pg-h">Help</h1>
  <label class="fld solo ask-in"><span class="fl">Search help</span><input id="hq" type="search" autocomplete="off" placeholder="Can I take my car?"></label>
  <div class="qas" id="ha">${helpList(HELP)}</div></div>${secFares()}`,
    mount(main) { mReveal(main); $('#hq', main).addEventListener('input', e => { const r = searchHelp(e.target.value); $('#ha', main).innerHTML = r.length ? helpList(r) : '<p class="empty">Nothing matches that. Try ticket, late, dog, car or bag.</p>'; }); mFares(main); }
  };
}

/* footer() and render() run at the end of tours.js */
