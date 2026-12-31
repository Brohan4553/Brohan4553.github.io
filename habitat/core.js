/* Habitat core: state, formats, router, shared pieces */
(function () {
  'use strict';
  const D = window.HD;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => RM.matches;

  /* ---------- state, kept between visits ---------- */
  const KEY = 'habitat-v3';
  const blank = { saved: [], searches: [], visits: [], apps: [], holds: [], offers: [], posts: [], compare: [], seen: [], unit: 225 };
  let S; try { S = Object.assign({}, blank, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = Object.assign({}, blank); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } paintCounts(); };

  /* ---------- formats ---------- */
  const trim = n => (Math.round(n * 100) / 100).toString();
  const money = n => n >= 1e7 ? `${trim(n / 1e7)} crore` : n >= 1e5 ? `${trim(n / 1e5)} lakh` : n.toLocaleString('en-PK');
  const price = (l, short) => `${short ? '' : 'PKR '}${money(l.price)}${l.mode === 'rent' ? (short ? '/mo' : ' a month') : ''}`;
  const marla = sqft => sqft / D.M;
  const size = l => {
    if (l.kind === 'com' || (l.kind === 'home' && /Flat|Penthouse|Upper/.test(l.type))) return `${l.sqft.toLocaleString('en-PK')} sq ft`;
    if (l.city === 'karachi') return `${Math.round(l.sqft / 9)} sq yd`;
    const m = marla(l.sqft); return m >= 20 ? `${trim(m / 20)} kanal` : `${trim(m)} marla`;
  };
  const perUnit = l => {
    if (l.kind === 'com' || /Flat|Penthouse|Upper/.test(l.type)) return `${money(Math.round(l.price / l.sqft))} per sq ft`;
    if (l.city === 'karachi') return `${money(Math.round(l.price / (l.sqft / 9)))} per sq yd`;
    return `${money(Math.round(l.price / marla(l.sqft)))} per marla`;
  };
  const dims = l => { const m = marla(l.sqft); const t = { 4: [22.5, 40], 5: [25, 45], 5.33: [25, 48], 8: [30, 60], 10: [35, 65], 10.67: [35, 68.6], 20: [50, 90], 21.33: [50, 96] }[m]; return t ? `${t[0]} × ${t[1]} ft` : ''; };
  const area = l => D.AREA[l.area], city = id => D.CITIES.find(c => c.id === id).name;
  const where = l => `${area(l).name}, ${city(l.city)}`;
  const ago = d => d <= 1 ? 'Added today' : `Added ${d} days ago`;
  const byId = id => D.listings.find(l => l.id === id) || D.plots.find(p => p.id === id) || S.posts.find(p => p.id === id);
  const hr = h => `${((h + 11) % 12) + 1}${h < 12 ? 'am' : 'pm'}`;
  const dateTxt = (d, o = { weekday: 'short', day: 'numeric', month: 'short' }) => new Date(d).toLocaleDateString('en-GB', o);
  const plotTitle = p => p.type === 'Commercial plot' ? `${size(p)} commercial plot ${p.no}, Markaz` : `${size(p)} plot ${p.no}, Block ${p.block}`;
  const title = l => l.kind === 'plot' ? plotTitle(l) : `${size(l)} ${l.type.toLowerCase()} ${l.title.replace(/^(With|Near|On|In|Next|By|And|Facing)\b/, w => w.toLowerCase())}`;

  /* ---------- icons (one stroke family, drawn here) ---------- */
  const IC = {
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    bed: '<path d="M3 18v-7h18v7M3 14h18M6 11V7h5v4"/>', bath: '<path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM6 12V6a2 2 0 0 1 4 0"/>',
    size: '<path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6"/>', pin: '<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', chev: '<path d="M9 6l6 6-6 6"/>', down: '<path d="M6 9l6 6 6-6"/>', check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    cal: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>', video: '<rect x="3" y="7" width="12" height="10" rx="2"/><path d="M15 11l6-3v8l-6-3"/>',
    walk: '<circle cx="12" cy="4.5" r="1.6"/><path d="M10 21l2-6 3 3v3M9 12l3-4 3 3 3 1M12 8l-1 5"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>', map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z M9 4v14M15 6v14"/>',
    home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/>', search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
    plot: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 12h16M12 4v16"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', building: '<path d="M5 21V5l7-2v18M12 8h7v13M8 8h1M8 12h1M8 16h1M15 12h1M15 16h1"/>',
    car: '<path d="M5 17h14v-4l-2-5H7l-2 5zM7 17v2M17 17v2M5 13h14"/>', bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>', arrowup: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    swap: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>', flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>', doc: '<path d="M7 3h7l4 4v14H7z M14 3v4h4 M10 12h5M10 16h5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', compare: '<rect x="3" y="5" width="7" height="14" rx="1.5"/><rect x="14" y="5" width="7" height="14" rx="1.5"/>',
    tree: '<path d="M12 21v-5M7 16h10l-5-12z"/>', school: '<path d="M3 9l9-5 9 5-9 5z M7 11v5c3 2 7 2 10 0v-5"/>', cart: '<path d="M4 5h2l2 10h10l2-7H7"/><circle cx="9" cy="19" r="1.3"/><circle cx="17" cy="19" r="1.3"/>',
    plusc: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/>'
  };
  const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`;

  /* ---------- toast with optional undo ---------- */
  let tt;
  const toast = (msg, undo) => {
    let t = $('#toast'); t.innerHTML = `<span>${msg}</span>${undo ? '<button class="btn sm b-white" data-undo>Undo</button>' : ''}`;
    t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), undo ? 6000 : 3200);
    if (undo) $('[data-undo]', t).onclick = () => { undo(); t.classList.remove('on'); };
  };

  /* ---------- sheet: dialog on desktop, bottom sheet on phones ---------- */
  const sheet = (html, cls = '') => {
    const d = $('#sheet'); d.className = 'sheet ' + cls; $('.sh-in', d).innerHTML = `<button class="sh-x" aria-label="Close" data-close>${ic('x')}</button>${html}`;
    if (!d.open) d.showModal(); return d;
  };
  const closeSheet = () => { const d = $('#sheet'); if (d.open) { d.classList.add('out'); setTimeout(() => { d.close(); d.classList.remove('out'); }, reduced() ? 0 : 220); } };

  /* ---------- saved, compare ---------- */
  const isSaved = id => S.saved.includes(id);
  const toggleSave = id => {
    const was = isSaved(id); S.saved = was ? S.saved.filter(x => x !== id) : [id, ...S.saved]; save();
    $$(`[data-save="${id}"]`).forEach(b => { b.classList.toggle('on', !was); b.setAttribute('aria-pressed', String(!was)); if (!was && !reduced()) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } });
    toast(was ? 'Removed from saved' : 'Saved. Find it under My Habitat', () => toggleSave(id));
  };
  const toggleCompare = id => {
    const l = byId(id); const on = S.compare.includes(id);
    if (!on) {
      const first = S.compare[0] && byId(S.compare[0]);
      if (first && first.kind !== l.kind) { toast(`Compare holds ${first.kind === 'plot' ? 'plots' : first.kind === 'home' ? 'homes' : 'commercial places'} right now. Clear it to compare these.`); return paintCompare(); }
      if (S.compare.length >= 3) { toast('Compare takes three at a time. Remove one first.'); return paintCompare(); }
    }
    S.compare = on ? S.compare.filter(x => x !== id) : [...S.compare, id]; save(); paintCompare();
  };
  const paintCompare = () => {
    $$('[data-cmp]').forEach(b => { const on = S.compare.includes(b.dataset.cmp); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    const tray = $('#ctray'); const n = S.compare.length;
    tray.classList.toggle('on', n > 0 && !/^#\/compare/.test(location.hash));
    tray.innerHTML = `<div class="ct-imgs">${S.compare.map(id => { const l = byId(id); return l.kind === 'plot' ? `<i class="ct-plot">${l.no}</i>` : `<img src="img/${l.img}.webp" alt="">`; }).join('')}</div><span>${n} of 3 picked</span><a class="btn sm b-sun" href="#/compare">Compare</a><button class="btn sm b-ghost2" data-cclear>Clear</button>`;
  };
  const paintCounts = () => { $$('[data-count="saved"]').forEach(e => { e.textContent = S.saved.length || ''; e.hidden = !S.saved.length; }); const me = S.visits.filter(v => !v.cancelled).length + S.holds.filter(h => !h.cancelled).length + S.apps.filter(a => !a.withdrawn).length; $$('[data-count="me"]').forEach(e => { e.textContent = me || ''; e.hidden = !me; }); };

  /* ---------- cards ---------- */
  const saveBtn = id => `<button class="sv ${isSaved(id) ? 'on' : ''}" data-save="${id}" aria-pressed="${isSaved(id)}" aria-label="Save">${ic('heart')}</button>`;
  const cmpBtn = id => `<button class="cmpb ${S.compare.includes(id) ? 'on' : ''}" data-cmp="${id}" aria-pressed="${S.compare.includes(id)}">${ic('compare')}<span>Compare</span></button>`;
  const kindTag = l => l.kind === 'plot' ? 'Plot' : l.type;
  const facts = l => l.kind === 'home' ? `<span>${ic('bed')}${l.beds} beds</span><span>${ic('bath')}${l.baths} baths</span><span>${ic('size')}${size(l)}</span>`
    : l.kind === 'com' ? `<span>${ic('size')}${size(l)}</span><span>${ic('building')}${l.floor}</span>`
      : `<span>${ic('size')}${size(l)}</span>${l.corner ? '<span>Corner</span>' : ''}${l.park ? '<span>Park facing</span>' : ''}${l.boulevard ? '<span>Main boulevard</span>' : ''}`;
  const href = l => l.kind === 'plot' ? `#/plot/${l.id}` : `#/l/${l.id}`;
  const card = (l, o = {}) => {
    const pic = l.kind === 'plot' ? miniPlan(l) : `<img src="img/${l.img}.webp" alt="" loading="lazy">`;
    return `<article class="card k-${l.kind}${o.cls ? ' ' + o.cls : ''}" style="--i:${o.i || 0}">
      <a class="cd-ph" href="${href(l)}" aria-label="${esc(title(l))}">${pic}<span class="cd-tag t-${l.kind}">${kindTag(l)}${l.mode === 'rent' ? ' to rent' : ''}</span>${l.mine ? '<span class="cd-mine">Yours</span>' : ''}</a>
      ${saveBtn(l.id)}
      <div class="cd-b">
        <a href="${href(l)}" class="cd-t"><b class="cd-pr">${price(l)}</b><span class="cd-ti">${esc(title(l))}</span></a>
        <p class="cd-w">${ic('pin')}${where(l)}</p>
        <p class="cd-f">${facts(l)}</p>
        <div class="cd-ft"><small>${l.kind === 'plot' ? perUnit(l) : ago(l.posted)}</small>${o.nocmp ? '' : cmpBtn(l.id)}</div>
      </div></article>`;
  };
  /* a plot's place in its society, drawn small: the card picture for plots */
  const miniPlan = (p, big) => {
    const pl = D.socPlans[p.soc]; const vx = Math.max(0, Math.min(pl.W - 360, p.x + p.w / 2 - 180)), vy = Math.max(0, Math.min(pl.H - 240, p.y + p.h / 2 - 120));
    const near = D.plots.filter(q => q.soc === p.soc && q.x > vx - 80 && q.x < vx + 440 && q.y > vy - 100 && q.y < vy + 340);
    return `<svg class="mini${big ? ' big' : ''}" viewBox="${vx} ${vy} 360 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect x="${vx}" y="${vy}" width="360" height="240" class="m-bg"/>
      ${pl.parks.map(k => `<rect x="${k.x}" y="${k.y}" width="${k.w}" height="${k.h}" rx="6" class="m-park"/>`).join('')}
      <rect x="${pl.blvd.x}" y="${pl.blvd.y}" width="${pl.blvd.w}" height="${pl.blvd.h}" class="m-road"/><rect x="${pl.spine.x}" y="${pl.spine.y}" width="${pl.spine.w}" height="${pl.spine.h}" class="m-road"/>
      ${near.map(q => `<rect x="${q.x + 1}" y="${q.y + 1}" width="${q.w - 2}" height="${q.h - 2}" rx="2" class="m-p s-${q.status}${q.id === p.id ? ' me' : ''}"/>`).join('')}
      <circle cx="${p.x + p.w / 2}" cy="${p.y + p.h / 2}" r="22" class="m-ring"/></svg>`;
  };

  /* ---------- router ---------- */
  const routes = [];
  const route = (re, fn) => routes.push([re, fn]);
  let fresh = true; const pos = JSON.parse(sessionStorage.getItem('hab-pos') || '{}');
  const go = h => { fresh = true; location.hash = h; };
  const parse = () => { const h = location.hash.slice(1) || '/'; const [p, q] = h.split('?'); return { path: p, q: Object.fromEntries(new URLSearchParams(q || '')) }; };
  let cur = location.hash, mounts = [];
  const onMount = f => mounts.push(f);
  const render = () => {
    pos[cur] = scrollY; sessionStorage.setItem('hab-pos', JSON.stringify(pos));
    const { path, q } = parse(); cur = location.hash;
    mounts = []; io && io.disconnect(); if (window.HB && window.HB.onLeave) { window.HB.onLeave(); window.HB.onLeave = null; }
    for (const [re, fn] of routes) {
      const m = path.match(re); if (!m) continue;
      const app = $('#app'); const out = fn(m.slice(1), q);
      app.innerHTML = out.html; document.title = out.title ? `${out.title}, Habitat` : 'Habitat, homes, plots and commercial space';
      document.body.dataset.page = out.page || 'x';
      $$('.hd nav a, .bn a').forEach(a => a.classList.toggle('on', a.dataset.p === out.nav));
      const back = !fresh && pos[cur] != null; fresh = false;
      scrollTo(0, back ? pos[cur] : 0);
      if (!reduced()) { app.classList.remove('enter'); void app.offsetWidth; app.classList.add('enter'); }
      reveal(); mounts.forEach(f => f()); paintCompare(); paintCounts(); header();
      if (back) requestAnimationFrame(() => scrollTo(0, pos[cur]));
      return;
    }
    location.hash = '#/';
  };

  /* ---------- reveal on scroll: each section names its own motion in CSS ---------- */
  let io;
  const reveal = () => {
    const els = $$('[data-in]');
    if (reduced() || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    /* an element that starts fully clipped never counts as visible, so its parent is watched for it */
    const via = new Map();
    io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); (via.get(e.target) || [e.target]).forEach(t => { t.classList.add('in'); t.dispatchEvent(new Event('in')); }); }), { rootMargin: '0px 0px -12% 0px', threshold: .08 });
    els.forEach(e => { if (getComputedStyle(e).clipPath !== 'none' && e.parentElement) { const p = e.parentElement; if (!via.has(p)) { via.set(p, []); io.observe(p); } via.get(p).push(e); } else io.observe(e); });
  };
  const header = () => $('.hd').classList.toggle('solid', scrollY > 30 || document.body.dataset.page !== 'home');

  /* ---------- global clicks ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-save],[data-cmp],[data-cclear],[data-close],a[href^="#"]'); if (!t) return;
    if (t.matches('a[href^="#"]')) { fresh = true; if ($('#sheet').open && !t.closest('.keep')) closeSheet(); $('.mnav') && $('.mnav').classList.remove('on'); return; }
    e.preventDefault();
    if (t.dataset.save) toggleSave(t.dataset.save);
    else if (t.dataset.cmp) toggleCompare(t.dataset.cmp);
    else if (t.hasAttribute('data-cclear')) { S.compare = []; save(); paintCompare(); }
    else if (t.hasAttribute('data-close')) closeSheet();
  });
  addEventListener('scroll', header, { passive: true });
  addEventListener('hashchange', render);
  document.addEventListener('DOMContentLoaded', () => {
    $('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeSheet(); });
    $('#sheet').addEventListener('cancel', e => { e.preventDefault(); closeSheet(); });
    $('[data-menu]').onclick = () => $('.mnav').classList.toggle('on');
    render();
  });

  /* ---------- small shared bits ---------- */
  const spark = (vals, w = 220, h = 60, cls = '') => {
    const mn = Math.min(...vals) - 2, mx = Math.max(...vals) + 2; const pts = vals.map((v, i) => [i * (w / (vals.length - 1)), h - (v - mn) / (mx - mn) * h]);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    return `<svg class="spark ${cls}" viewBox="-4 -6 ${w + 8} ${h + 12}" aria-hidden="true"><path d="${d} L${w} ${h + 6} L0 ${h + 6}Z" class="sp-a"/><path d="${d}" class="sp-l" pathLength="1"/><circle cx="${pts[pts.length - 1][0]}" cy="${pts[pts.length - 1][1]}" r="4" class="sp-d"/></svg>`;
  };
  const nextDays = (n, allowed) => { const out = []; const d = new Date(); d.setHours(0, 0, 0, 0); while (out.length < n) { d.setDate(d.getDate() + 1); const nm = D.DAYS[(d.getDay() + 6) % 7]; out.push({ d: d.getTime(), nm, ok: !allowed || allowed.includes(nm) }); } return out; };
  const slots = (h) => { const out = []; for (let t = h[0]; t < h[1]; t++) { out.push(t + ':00'); if (t + .5 < h[1]) out.push(t + ':30'); } return out; };
  const slotTxt = s => { const [hh, mm] = s.split(':').map(Number); return `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${hh < 12 ? 'am' : 'pm'}`; };
  const uid = p => p + Date.now().toString(36) + Math.floor(Math.random() * 1e3);
  const count = (el, to, fmt = v => Math.round(v).toLocaleString('en-PK'), ms = 700) => {
    if (reduced()) { el.textContent = fmt(to); return; }
    const from = +(el.dataset.v || 0); const t0 = performance.now(); el.dataset.v = to;
    const step = t => { const k = Math.min(1, (t - t0) / ms); const e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const emi = (P, rate, years) => { const r = rate / 1200, n = years * 12; return r ? P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1) : P / n; };

  window.HB = { D, S, save, $, $$, esc, ic, money, price, size, perUnit, dims, marla, area, city, where, ago, byId, hr, dateTxt, title, plotTitle, toast, sheet, closeSheet, toggleSave, isSaved, card, miniPlan, saveBtn, cmpBtn, facts, href, route, go, parse, onMount, render, reveal, reduced, spark, nextDays, slots, slotTxt, uid, count, emi, paintCompare, paintCounts };
})();
