/* Rally core: state on this device, hash router, hours wallet, helpers. */
(() => {
  const D = window.RD;
  const KEY = 'rally-v1';
  const blank = () => ({ name: 'Zara', lv: 3.5, sport: 'padel', plan: 'full', used: 7.5, roll: 3, packs: 0, bk: [], joined: [], made: [], lessons: [], buys: [], chal: [], log: [] });
  let S; try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = blank(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} paintBadges(); };
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => 'PKR ' + Math.round(n).toLocaleString('en-PK');
  const hrs = n => { const v = Math.round(n * 2) / 2; return (v % 1 ? v.toFixed(1) : String(v)) + (v === 1 ? ' hour' : ' hours'); };
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const uid = p => p + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);

  /* dates: day 0 is today */
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const dayAt = i => { const d = today(); d.setDate(d.getDate() + i); return d; };
  const key = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const dayName = d => D.DAYS[d.getDay()];
  const dateTxt = (d, o = { weekday: 'short', day: 'numeric', month: 'short' }) => d.toLocaleDateString('en-GB', o);
  const relL = d => { const r = rel(d); return /^(Today|Tomorrow)$/.test(r) ? r.toLowerCase() : r; };
  const rel = d => { const n = Math.round((d - today()) / 864e5); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : dateTxt(d, { weekday: 'long', day: 'numeric', month: 'short' }); };
  /* time: half hours from opening */
  const tAt = h => (h - D.OPEN) * 2;
  const clock = t => { const m = D.OPEN * 60 + t * 30, h = Math.floor(m / 60), mm = m % 60; const h12 = h % 12 || 12; return `${h12}${mm ? ':' + String(mm).padStart(2, '0') : ''}${h < 12 ? 'am' : 'pm'}`; };
  const span = (t, len) => `${clock(t)} to ${clock(t + len)}`;
  const weekend = d => d.getDay() === 0 || d.getDay() === 6;
  const isPeak = (d, t) => weekend(d) || D.OPEN * 60 + t * 30 >= 17 * 60;
  const courtPrice = (c, d, t, len) => { let p = 0; for (let i = 0; i < len; i++) p += D.RATE[c.surf][isPeak(d, t + i) ? 1 : 0] / 2; return p; };
  const hourCost = (d, t, len) => { let h = 0; for (let i = 0; i < len; i++) h += (isPeak(d, t + i) ? 1.5 : 1) / 2; return h; };

  /* hours wallet: rolled hours first, then this month's plan hours, then bought packs */
  const plan = () => D.PLANS.find(p => p.id === S.plan);
  const wallet = () => { const P = plan(); const planLeft = Math.max(0, P.h - Math.max(0, S.used - 0)); const rollLeft = Math.max(0, S.roll); return { roll: rollLeft, plan: planLeft, packs: S.packs, total: rollLeft + planLeft + S.packs, P }; };
  const nextFirst = () => { const d = today(); return new Date(d.getFullYear(), d.getMonth() + 1, 1); };
  const rollsOver = () => Math.min(8, wallet().plan);
  const spend = h => { let left = h; const a = Math.min(S.roll, left); S.roll -= a; left -= a; const P = plan(); const room = Math.max(0, P.h - S.used); const b = Math.min(room, left); S.used += b; left -= b; const c = Math.min(S.packs, left); S.packs -= c; left -= c; return { roll: a, plan: b, packs: c, short: left }; };
  const refund = parts => { S.roll += parts.roll || 0; S.used -= parts.plan || 0; S.packs += parts.packs || 0; };

  const isFree = (court, dk, t, len) => {
    if (t < 0 || t + len > (D.CLOSE - D.OPEN) * 2) return false;
    const taken = [...D.busy(court, dk), ...S.bk.filter(b => !b.x && b.court === court && b.date === dk).map(b => [b.t, b.len])];
    if (dk === key(today())) { const now = new Date(); const nowT = Math.ceil(((now.getHours() * 60 + now.getMinutes()) - D.OPEN * 60) / 30); if (t < nowT) return false; }
    return !taken.some(([a, l]) => t < a + l && a < t + len);
  };

  /* toast with optional undo */
  let tt;
  const toast = (msg, undo) => { const t = $('#r-toast'); t.innerHTML = `<span>${msg}</span>${undo ? '<button class="r-btn sm r-b-light" data-undo>Undo</button>' : ''}`; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), undo ? 6500 : 3200); if (undo) $('[data-undo]', t).onclick = () => { t.classList.remove('on'); undo(); }; };
  /* bottom sheet on phones, centred dialog on desktop */
  const sheet = (html, cls = '') => { const d = $('#r-sheet'); d.className = 'r-sheet ' + cls; d.innerHTML = `<button class="r-x" data-close aria-label="Close">${ic('x')}</button><div class="r-sh-in">${html}</div>`; if (!d.open) d.showModal(); $$('[data-close]', d).forEach(b => b.onclick = () => closeSheet()); return d; };
  const closeSheet = () => { const d = $('#r-sheet'); if (d.open) d.close(); };
  document.addEventListener('click', e => { const d = $('#r-sheet'); if (e.target === d) closeSheet(); });

  const ICONS = {
    x: '<path d="M6 6l12 12M18 6L6 18"/>', chev: '<path d="M9 6l6 6-6 6"/>', down: '<path d="M6 9l6 6 6-6"/>', back: '<path d="M15 6l-6 6 6 6"/>',
    court: '<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M4 12h16M8 3v18M16 3v18M8 7.5h8M8 16.5h8"/>', play: '<circle cx="9" cy="8" r="3"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M3.5 20c.6-3.4 2.8-5.5 5.5-5.5s4.9 2.1 5.5 5.5M14.5 14.6c2.6-.4 5 1.3 6 4.9"/>',
    coach: '<circle cx="12" cy="7" r="3.2"/><path d="M5 21c.8-4 3.6-6.4 7-6.4s6.2 2.4 7 6.4M12 14.6v3"/>', hours: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', me: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 21c.9-4.3 3.9-6.8 7.5-6.8s6.6 2.5 7.5 6.8"/>',
    home: '<path d="M4 11l8-6.5 8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    ball: '<circle cx="12" cy="12" r="8.5"/><path d="M4.6 8.2c3.4 1.2 5.6 4.6 5.2 8.4M19.4 15.8c-3.4-1.2-5.6-4.6-5.2-8.4"/>', sun: '<circle cx="12" cy="12" r="3.6"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
    moon: '<path d="M19 14.5A7.5 7.5 0 019.5 5a7.5 7.5 0 109.5 9.5z"/>', roof: '<path d="M3 11l9-6 9 6M5 10v10h14V10"/>', card: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10.5h18"/>',
    pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0113 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', swap: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>', share: '<path d="M8 12l8-4.5M8 12l8 4.5"/><circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="6.5" r="2.2"/><circle cx="18" cy="17.5" r="2.2"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 01-8 0zM8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M9 20h6"/>', lightning: '<path d="M13 3L6 13h5l-1 8 7-10h-5z"/>'
  };
  const ic = n => `<svg class="r-ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
  const av = (p, sz = '') => p ? `<i class="r-av ${sz}" style="--t:${p.tone}" aria-hidden="true">${p.n.replace(/\(.*\)/, '').trim().split(' ').map(x => x[0]).join('').slice(0, 2)}</i>` : '';
  const me = () => ({ id: 'me', n: S.name + ' (you)', full: S.name, lv: S.lv, tone: '#0D2B22' });
  const who = id => id === 'me' ? me() : D.byPlayer[id];
  const sportTxt = s => s === 'tennis' ? 'Tennis' : s === 'padel' ? 'Padel' : 'Tennis and padel';
  const lvTxt = v => v.toFixed(1);

  /* router */
  const routes = [];
  const route = (re, fn) => routes.push([re, fn]);
  let mounts = [], io, cur = '';
  const onMount = f => mounts.push(f);
  const parse = () => { const h = location.hash.slice(1) || '/'; const [p, qs] = h.split('?'); return { p, q: Object.fromEntries(new URLSearchParams(qs || '')) }; };
  const go = h => { if (location.hash === h) render(); else location.hash = h; };
  const render = () => {
    const { p, q } = parse(); mounts = []; io && io.disconnect(); if (window.RB.onLeave) { window.RB.onLeave(); window.RB.onLeave = null; }
    let out = null; for (const [re, fn] of routes) { const m = p.match(re); if (m) { out = fn(m, q); break; } }
    if (!out) out = { title: 'Not found', html: `<section class="r-wrap r-empty"><h1 class="r-h1">That page is not here.</h1><a class="r-btn r-b-amber" href="#/">Back to the club</a></section>` };
    const same = cur === p; cur = p;
    const app = $('#r-app'); app.innerHTML = out.html; app.dataset.page = out.page || '';
    document.title = `${out.title}, Rally`;
    $$('[data-nav]').forEach(a => a.toggleAttribute('aria-current', a.dataset.nav === (out.nav || '')));
    document.body.classList.toggle('r-dark-top', !!out.dark);
    if (!same) scrollTo(0, 0);
    mounts.forEach(f => f()); reveal(); paintBadges();
  };
  addEventListener('hashchange', render);

  /* reveal: each section names its own motion through data-fx; this only flips a class */
  const reveal = () => {
    const els = $$('[data-in]:not(.in)'); if (reduced()) { els.forEach(e => { e.classList.add('in'); e.dispatchEvent(new Event('in')); }); return; }
    io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('in'); e.target.dispatchEvent(new Event('in')); }), { rootMargin: '0px 0px -10% 0px', threshold: .12 });
    els.forEach(e => io.observe(e));
  };
  const count = (el, to, dec = 0, dur = 900) => { if (reduced()) { el.textContent = to.toFixed(dec); return; } const t0 = performance.now(); const f = now => { const k = Math.min(1, (now - t0) / dur), v = to * (1 - Math.pow(1 - k, 3)); el.textContent = v.toFixed(dec); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };

  /* the hours meter: one tick per half hour, rolled, plan and pack hours in their own colours */
  const meter = (cls = '', o) => {
    const w = wallet(); const v = o || { roll: w.roll, plan: w.plan, packs: w.packs, used: Math.min(S.used, w.P.h) }; const ticks = [];
    [['r', v.roll], ['p', v.plan], ['k', v.packs], ['u', v.used]].forEach(([k, n]) => { for (let i = 0; i < Math.round(n * 2); i++) ticks.push(k); });
    const tot = v.roll + v.plan + v.packs;
    return `<div class="r-meter ${cls}" role="img" aria-label="${hrs(tot)} left: ${hrs(v.roll)} rolled over, ${hrs(v.plan)} of this month's plan, ${hrs(v.packs)} from packs">${ticks.map((k, i) => `<i class="m-${k}" style="--i:${i}"></i>`).join('')}</div>`;
  };
  const paintBadges = () => { const n = S.bk.filter(b => !b.x && fromKey(b.date) >= today()).length + S.joined.length + S.lessons.filter(l => !l.x).length; $$('[data-badge]').forEach(e => { e.textContent = n || ''; e.hidden = !n; }); const w = wallet(); $$('[data-hrs]').forEach(e => e.textContent = (Math.round(w.total * 2) / 2).toString()); };

  window.RB = { D, S, save, $, $$, esc, money, hrs, reduced, uid, today, dayAt, key, fromKey, dayName, dateTxt, rel, relL, tAt, clock, span, weekend, isPeak, courtPrice, hourCost, plan, wallet, nextFirst, rollsOver, spend, refund, isFree, toast, sheet, closeSheet, ic, av, me, who, sportTxt, lvTxt, route, onMount, parse, go, render, count, meter, paintBadges, onLeave: null, reset: () => { S = blank(); localStorage.removeItem(KEY); location.reload(); } };
})();
