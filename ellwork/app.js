/* Ellwork app: hash router, one-of-one stock, hold, fit compare, bag, checkout, tracking, sell flow.
   v3: big photo-led sections, scroll-drawn measurements, arc portraits, in-place re-render that keeps the scroll. */
(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
/* diagram labels: keep them about 16px on screen whatever width the drawing gets */
const diaRO = new ResizeObserver(es => es.forEach(e => { const s = e.target, w = s.viewBox.baseVal.width, cw = e.contentRect.width; if (cw) s.style.setProperty('--k', (w / cw).toFixed(3)) }));
new MutationObserver(() => $$('svg.diagram:not([data-ro])').forEach(s => { s.dataset.ro = '1'; diaRO.observe(s) })).observe(document.body, { childList: true, subtree: true });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const money = n => '$' + Math.round(n).toLocaleString('en-US');
const cm = n => (Math.round(n * 10) / 10).toString().replace('.0', '') + ' cm';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.toggle('motion', !calm);
const SETTLE = 'cubic-bezier(.16,1,.3,1)';
const CHEV = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>';
const NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>';

/* storage */
const store = {
  get(k, d) { try { const v = localStorage.getItem('ell-' + k); return v == null ? d : JSON.parse(v) } catch (e) { return d } },
  set(k, v) { try { localStorage.setItem('ell-' + k, JSON.stringify(v)) } catch (e) {} }
};
const sess = {
  get(k, d) { try { const v = sessionStorage.getItem('ell-' + k); return v == null ? d : JSON.parse(v) } catch (e) { return d } },
  set(k, v) { try { sessionStorage.setItem('ell-' + k, JSON.stringify(v)) } catch (e) {} }
};

/* lookups */
const P = id => PIECES.find(p => p.id === id);
const L = id => LABELS.find(l => l.id === id);
const byLabel = id => PIECES.filter(p => p.label === id);
const groupOf = t => Object.keys(GROUPS).find(g => GROUPS[g].types.includes(t));
const typeName = t => (TYPES.find(x => x[0] === t) || [t, t])[1];
const firstSentence = s => s.split(/(?<=\.)\s/)[0];

/* images: every file is cut to its slot's shape and never upscaled.
   -s 360x450, -c 800x1000 (4:5), -t 1000x1500 (2:3), -d1/-d2 1000x1250 close-ups, plain = full photo */
const DIM = { a09: [1333, 2000], a17: [2000, 2000], a21: [2000, 2000], a27: [2000, 1500], a28: [1333, 2000], a32: [2000, 1557], a40: [1333, 2000], f02: [1333, 2000], f11: [1520, 2000], f12: [1334, 2000], f13: [2000, 1333], hero: [2000, 1333], k55: [2000, 1333], k56: [2000, 1333], k57: [1249, 2000], p00: [1500, 2000], p01: [1500, 2000], p03: [1333, 2000], p04: [2000, 1500], p05: [1500, 2000], p06: [2000, 1855], p07: [1335, 2000], p08: [1333, 2000], p10: [1333, 2000], p14: [2000, 1220], p15: [2000, 1249], p16: [2000, 1192], p18: [1333, 2000], p19: [2000, 1500], p20: [1333, 2000], p22: [1333, 2000], p23: [1352, 2000], p24: [1600, 2000], p25: [1333, 2000], p26: [1333, 2000], p29: [1333, 2000], p30: [1334, 2000], p31: [2000, 1333], p33: [2000, 2000], p34: [1385, 2000], p35: [1500, 2000], p36: [2000, 2000], p37: [1333, 2000], p38: [1333, 2000], p39: [1333, 2000], p41: [1333, 2000], p44: [1333, 2000], p50: [1335, 2000], p52: [1333, 2000], p53: [2000, 2000], p54: [2000, 1718], r42: [1333, 2000], r43: [1475, 2000], r45: [1333, 2000], r46: [1333, 2000], r47: [1333, 2000], r48: [1122, 2000], r51: [1500, 2000] };
Object.assign(DIM, {"p60":[1453,2000],"p61":[1333,2000],"p62":[1226,2000],"p63":[2000,1333],"p64":[1500,2000],"p65":[1600,2000],"p66":[1333,2000],"p67":[2000,1341],"p68":[2000,1333],"p69":[2000,1333],"p70":[2000,1333],"p71":[2000,1333],"p72":[2000,1333],"p73":[2000,1303],"p74":[2000,1333],"p75":[1335,2000],"p76":[1125,2000],"p77":[1334,2000],"p78":[1333,2000],"p79":[1628,2000],"p80":[2000,2000],"p81":[1600,2000],"p82":[1410,2000],"p83":[1333,2000],"p84":[2000,1333],"p85":[1335,2000],"p86":[1344,2000],"p87":[2000,1329],"p88":[1331,2000],"p89":[1999,2000],"p90":[2000,1333],"p91":[2000,1333],"p92":[1600,2000],"p93":[2000,2000],"p94":[1333,2000],"p95":[1500,2000],"p96":[2000,1333],"p97":[1854,2000],"p98":[1500,2000],"p99":[2000,2000],"p100":[2000,1500],"p101":[2000,2000],"p102":[1600,2000],"p103":[2000,1333],"p104":[1333,2000],"p105":[1125,2000],"p106":[1600,2000],"p107":[1333,2000],"p108":[1500,2000],"p109":[1336,2000],"p110":[1993,2000],"p111":[1333,2000],"p112":[1500,2000],"p113":[1333,2000],"p114":[1598,2000],"p115":[1345,2000],"p116":[1333,2000],"p117":[1333,2000],"p118":[1125,2000],"p119":[1393,2000],"p120":[1429,2000],"p121":[1599,2000],"p122":[2000,1333],"p123":[1333,2000],"p124":[2000,1125]});
function pic(id, v = 'c', alt = '', o = {}) {
  const b = `img/${id}`; let src, set = '', w, h;
  if (v === 'c') { src = `${b}-c.webp`; set = `${b}-s.webp 360w, ${b}-c.webp 800w`; w = 800; h = 1000 }
  else if (v === 't') { src = `${b}-t.webp`; w = 1000; h = 1500 }
  else if (v === 's') { src = `${b}-s.webp`; w = 360; h = 450 }
  else if (v === 'd1' || v === 'd2') { src = `${b}-${v}.webp`; w = 1000; h = 1250 }
  else { src = `${b}.webp`; [w, h] = DIM[id] || [1500, 2000] }
  return `<img src="${src}"${set ? ` srcset="${set}" sizes="${o.sizes || '(min-width:1100px) 24vw, (min-width:700px) 32vw, 48vw'}"` : ''} alt="${esc(alt)}" width="${w}" height="${h}"${o.eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${o.cls ? ` class="${o.cls}"` : ''}>`;
}
const thumb = id => pic(id, 's', '');

/* state */
let bag = store.get('bag', []).filter(id => P(id) && !SOLD.has(id));
let hold = store.get('hold', null);
let fit = store.get('fit', {});
let alerts = store.get('alerts', {});
let orders = store.get('orders', []);
const ordered = () => new Set(orders.flatMap(o => o.items));
const isSold = id => SOLD.has(id) || ordered().has(id);
const holdLive = () => hold && hold.until > Date.now() && !isSold(hold.id) ? hold : null;
const saveBag = () => { store.set('bag', bag); paintBag() };
const liveCount = () => PIECES.filter(p => !isSold(p.id)).length;

/* the words for a piece's size line */
function sizeLine(p) {
  const m = p.m;
  if (p.type === 'shoes') return `${p.size}, insole ${cm(m.insole)}`;
  if (p.type === 'bags') return `${m.w} × ${m.h} × ${m.d} cm`;
  if (p.type === 'accessories') return m.inner ? `${cm(m.inner)} inside` : m.l ? `${m.w} × ${m.l} cm` : `Size ${p.size}, ${cm(m.length)} long`;
  if (p.type === 'trousers') return `Size ${p.size}, waist ${cm(m.waist)}`;
  return `Size ${p.size}, chest ${cm(m.chest)}`;
}
function diffWords(k, d) {
  const wide = ['chest', 'shoulder', 'waist', 'hem'].includes(k);
  if (Math.abs(d) < 0.05) return `Same as yours ${KEYNAME[k]}`;
  const word = d > 0 ? (wide ? 'wider' : 'longer') : (wide ? 'narrower' : 'shorter');
  return `${cm(Math.abs(d))} ${word} ${KEYNAME[k]}`;
}
function compare(p, mineOverride) {
  const g = groupOf(p.type); const mine = mineOverride || (g && fit[g]); if (!g || !mine) return null;
  const G = GROUPS[g];
  const rows = G.keys.filter(([k]) => p.m[k] != null && mine[k] != null).map(([k, n]) => ({ k, n, d: p.m[k] - mine[k], close: Math.abs(p.m[k] - mine[k]) <= G.tol }));
  const core = g === 'top' ? ['chest', 'shoulder'] : g === 'bottom' ? ['waist', 'inseam'] : ['insole'];
  const fits = rows.filter(r => core.includes(r.k)).every(r => r.close) && rows.some(r => core.includes(r.k));
  return { g, rows, fits, mine };
}
const fitsLike = (p, mine) => { const c = compare(p, mine); return !!(c && c.fits) };

/* product card: photo, then label, name, size and price as plain text (no badges) */
function card(p, o = {}) {
  const sold = isSold(p.id), h = holdLive(), lab = L(p.label);
  const state = sold ? '' : h && h.id === p.id ? 'Held for you' : fitsLike(p) ? 'Close to your fit' : '';
  return `<a class="card${sold ? ' sold' : ''}" href="#/p/${p.id}">
    <figure>${pic(p.id, o.v || 'c', '', { sizes: o.sizes })}</figure>
    <div class="c-body">
      <p class="c-label">${esc(lab.name)}</p>
      <h3>${esc(p.name)}</h3>
      <p class="c-size">${sizeLine(p)}, grade ${p.grade}</p>
      <p class="c-price">${sold ? 'Sold' : money(p.price) + (p.was ? ` <s>${money(p.was)}</s>` : '')}</p>
      ${state ? `<p class="c-state">${state}</p>` : ''}
    </div></a>`;
}

/* the measured bomber: lines over the cleaned photo (viewBox matches the 3:4 photo) */
const HERO_LINES = [
  { k: 'shoulder', n: 'Shoulder', h: 'seam to seam', x1: 180, y1: 300, x2: 562, y2: 300, v: 47, px: 371, py: 268 },
  { k: 'chest', n: 'Chest', h: 'pit to pit, flat', x1: 178, y1: 445, x2: 572, y2: 445, v: 58, px: 300, py: 413 },
  { k: 'length', n: 'Length', h: 'collar seam to hem', x1: 525, y1: 300, x2: 525, y2: 866, v: 66, px: 525, py: 640 },
  { k: 'sleeve', n: 'Sleeve', h: 'shoulder seam to cuff', x1: 168, y1: 312, x2: 104, y2: 900, v: 63, px: 108, py: 560 }
];
function measureSVG() {
  return `<svg class="msr-svg" viewBox="0 0 750 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${HERO_LINES.map((l, i) => {
    const len = Math.hypot(l.x2 - l.x1, l.y2 - l.y1);
    const nx = -(l.y2 - l.y1) / len * 12, ny = (l.x2 - l.x1) / len * 12;
    return `<g data-i="${i}" style="--d:${.2 + i * .35}s">
      <line class="ln" data-len="${len.toFixed(1)}" style="--len:${len.toFixed(1)}" x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}"/>
      <path class="tick" d="M${l.x1 - nx} ${l.y1 - ny}L${l.x1 + nx} ${l.y1 + ny}M${l.x2 - nx} ${l.y2 - ny}L${l.x2 + nx} ${l.y2 + ny}"/>
      <g class="pill"><rect x="${l.px - 50}" y="${l.py - 23}" width="100" height="46" rx="12"/><text x="${l.px}" y="${l.py + 10}" text-anchor="middle">${l.v} cm</text></g>
    </g>`;
  }).join('')}</svg>`;
}

/* garment diagram: drawn to scale, with the visitor's own piece dashed on top */
function diagram(p, mine, big) {
  const g = groupOf(p.type), m = p.m, cls = 'diagram' + (big ? ' big' : '');
  if (g === 'top') {
    const s = 3.1, W = 400, cx = W / 2, top = 46;
    const shape = (q, c) => {
      const sh = q.shoulder * s / 2, ch = q.chest * s / 2, len = q.length * s, sl = q.sleeve * s, neck = 7 * s, arm = 24 * s;
      const S1 = [cx - sh, top + 10], S2 = [cx + sh, top + 10], ang = 0.38, cuff = 12 * s;
      const C1o = [S1[0] - Math.sin(ang) * sl, S1[1] + Math.cos(ang) * sl], C2o = [S2[0] + Math.sin(ang) * sl, S2[1] + Math.cos(ang) * sl];
      const C1i = [C1o[0] + Math.cos(ang) * cuff, C1o[1] + Math.sin(ang) * cuff], C2i = [C2o[0] - Math.cos(ang) * cuff, C2o[1] + Math.sin(ang) * cuff];
      const A1 = [cx - ch, top + arm], A2 = [cx + ch, top + arm], H1 = [cx - ch * .98, top + len], H2 = [cx + ch * .98, top + len];
      const pt = a => a.map(v => v.toFixed(1)).join(' ');
      return `<path class="${c}" pathLength="1" d="M${cx - neck} ${top} Q${cx} ${top + 14} ${cx + neck} ${top} L${pt(S2)} L${pt(C2o)} L${pt(C2i)} L${pt(A2)} L${pt(H2)} L${pt(H1)} L${pt(A1)} L${pt(C1i)} L${pt(C1o)} L${pt(S1)} Z"/>`;
    };
    const H = top + Math.max(m.length, mine ? mine.length : 0) * s + 40;
    const yA = top + 24 * s, ch = m.chest * s / 2, sh = m.shoulder * s / 2;
    const lines = `<path class="ml" d="M${cx - ch} ${yA + 14}H${cx + ch}"/><text x="${cx}" y="${yA + 34}" text-anchor="middle">${cm(m.chest)}</text>
      <path class="ml" d="M${cx - sh} ${top + 2}H${cx + sh}"/><text x="${cx}" y="${top - 8}" text-anchor="middle">${cm(m.shoulder)}</text>
      <path class="ml" d="M${cx + ch - 18} ${top + 24 * s + 30}V${top + m.length * s}"/><text x="${cx + ch - 26}" y="${top + (24 * s + 30 + m.length * s) / 2 + 22}" text-anchor="end">${cm(m.length)}</text>`;
    return `<svg class="${cls}" viewBox="0 0 ${W} ${H.toFixed(0)}" role="img" aria-label="Flat drawing of the piece with its measurements">${shape(m, 'theirs')}${mine ? shape(mine, 'yours') : ''}${lines}</svg>`;
  }
  if (g === 'bottom') {
    const s = 3, W = 300, cx = W / 2, top = 40;
    const shape = (q, c) => { const w = q.waist * s, r = q.rise * s, i = q.inseam * s, h = q.hem * s; const x0 = cx - w / 2 - 6, x1 = cx + w / 2 + 6; return `<path class="${c}" d="M${cx - w / 2} ${top}H${cx + w / 2}L${x1} ${top + r}L${cx + w / 2 - 4} ${top + r + i}H${cx + w / 2 - 4 - h}L${cx} ${top + r + 6}L${cx - w / 2 + 4 + h} ${top + r + i}H${cx - w / 2 + 4}L${x0} ${top + r}Z"/>` };
    const H = top + Math.max(m.rise + m.inseam, mine ? mine.rise + mine.inseam : 0) * s + 24;
    return `<svg class="${cls}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Flat drawing of the trousers with their measurements">${shape(m, 'theirs')}${mine ? shape(mine, 'yours') : ''}<path class="ml" d="M${cx - m.waist * s / 2} ${top - 8}H${cx + m.waist * s / 2}"/><text x="${cx}" y="${top - 13}" text-anchor="middle">${cm(m.waist)}</text><text x="${cx + m.waist * s / 2 + 12}" y="${top + (m.rise + m.inseam * .6) * s}">${cm(m.inseam)}</text></svg>`;
  }
  return '';
}

/* small helpers */
function crumb(href, text) { return `<a class="crumb" href="${href}">${BACK}${esc(text)}</a>` }
function fmtUntil(t) { return new Date(t).toLocaleString('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' }) }
function left(t) { const ms = Math.max(0, t - Date.now()), h = Math.floor(ms / 36e5), mn = Math.floor(ms % 36e5 / 6e4); return `${h} h ${String(mn).padStart(2, '0')} min` }
function toast(t) { const el = $('[data-toast]'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2600) }
const GRADE_WORDS = { A: ['No marks you would notice', 'Worn little or not at all. If there is anything, it is inside or tiny, and we still say where.'], B: ['Light wear we can point to', 'Creasing, light scuffs or a small repair. Each mark is listed on the page.'], C: ['Clear wear, priced for it', 'Worn and still sound. For people who like a piece with a past, at a lower price.'] };

/* the way in, used on home and on the grades page */
const HOW = [
  ['It arrives at our studio', 'From a seller we have bought from, or from a label\'s own stock room.', ['k57', 'f'], ['k57', 'c'], 'A rail of dark jackets waiting to be checked'],
  ['We measure it flat', 'Chest, shoulder, length and sleeve for tops. Waist, rise, inseam and hem for trousers. Insole length for shoes.', ['f13', 'f'], ['f13', 'c'], 'Boots, a belt and a shirt laid flat on a table'],
  ['We grade it and note every mark', 'A, B or C, with each mark written down where it is.', ['p01', 'd1'], ['p01', 'd1'], 'Close up of a leather collar and zip'],
  ['A person checks it is what it says', 'Label and care tag against the season, then stitching, hardware and lining, point by point.', ['p06', 'd1'], ['p06', 'd1'], 'Close up of brown wool tweed and its stitching'],
  ['We check it again before it ships', 'Once you order, the same person measures it again and packs it. You see this step in your order tracking.', ['f12', 'f'], ['f12', 'c'], 'A folded shirt, jeans and boots ready to pack']
];
function howSection() {
  return `<section class="how"><div class="wrap how-grid">
    <div class="how-pics" aria-hidden="true">${HOW.map(([, , [id, v]], i) => `<figure class="${i ? '' : 'on'}" data-hp="${i}">${pic(id, v, '', { sizes: '45vw' })}</figure>`).join('')}</div>
    <div class="how-copy">
      <h2 class="h2">How a piece gets here</h2>
      <p class="lede">Five steps, the same for every piece and every label.</p>
      <ol class="how-steps">${HOW.map(([t, d, , [id, v], alt], i) => `<li data-hs="${i}"><figure class="how-m">${pic(id, v, alt, { sizes: '90vw' })}</figure><span class="how-n">${i + 1}</span><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
    </div>
  </div></section>`;
}
function gradeCols(eg) {
  return `<div class="gcols">${['A', 'B', 'C'].map(g => {
    const p = eg[g], [h, t] = GRADE_WORDS[g];
    return `<article class="gcol" data-rv="flip">
      <a class="gcol-pic" href="#/p/${p.id}">${pic(p.id, 'd1', `Close up of the ${p.name.toLowerCase()}, grade ${g}`, { sizes: '(min-width:900px) 31vw, 92vw' })}<span class="gcol-l" aria-hidden="true">${g}</span></a>
      <h3>Grade ${g}. ${h}</h3>
      <p>${t}</p>
      <p class="gcol-eg">On the <a href="#/p/${p.id}">${esc(p.name.toLowerCase())}</a>: ${p.marks.map(m => esc(m.toLowerCase())).join(', ')}.</p>
    </article>`;
  }).join('')}</div>`;
}

/* ---------- pages ---------- */
const PAGES = {};

/* home: each section gets its own layout and its own photos */
const PANEL = { okker: 'p29', corvain: 'p05', quay: 'p03', ostend: 'p25', marrow: 'p34', lisle: 'p10', senn: 'p37', fennick: 'p39', weir: 'p65', kesterton: 'p70', marken: 'p81', vaz: 'p88' };
const LEAD = { okker: 'k55', corvain: 'a27', quay: 'k57', ostend: 'f13', marrow: 'a09', lisle: 'k56', senn: 'a28', fennick: 'f02', weir: 'p63', kesterton: 'p68', marken: 'p79', vaz: 'p87' };
const SAME48 = ['p01', 'p08', 'p23', 'p24'];
const KINDS = [['outerwear', 'Outerwear', 'k56', 'f', 'Winter coats on a shop rail'], ['knit', 'Knitwear', 'f11', 'f', 'Knitwear, boots and trousers laid flat'], ['shoes', 'Shoes', 'a32', 'c', 'Brown brogue boots'], ['bags', 'Bags', 'a17', 'c', 'A brown leather holdall'], ['trousers', 'Trousers', 'p81', 'c', 'Wide striped trousers on a hanger'], ['shirts', 'Shirts', 'p76', 'c', 'A white short-sleeved shirt hanging on a wardrobe door']];
let homeUsed = new Set();

function closePanel(id) {
  const l = L(id), lead = LEAD[id], ps = byLabel(id), tiles = ps.filter(p => p.id !== lead).slice(0, 4);
  return `<a class="cl-big" href="#/label/${id}">${pic(lead, 'f', `${l.name}: ${l.makes.toLowerCase()}`, { sizes: '(min-width:900px) 46vw, 92vw' })}</a>
    <div class="cl-side">
      <h3 class="cl-name">${esc(l.name)}</h3>
      <p class="cl-meta">${esc(l.city)}. ${esc(l.makes)}, ${esc(l.seasons)}.</p>
      <p class="cl-note">${esc(l.note)}</p>
      <div class="cl-tiles">${tiles.map(p => card(p, { sizes: '(min-width:900px) 21vw, 45vw' })).join('')}</div>
      <a class="btn ghost" href="#/label/${id}">All ${ps.length} from ${esc(l.name)}</a>
    </div>`;
}
/* ---------- added 31 Dec: day by day, price lowered, edits, a closet, sold, sizing, checks ---------- */
const NUMW = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen'];
const nw = n => NUMW[n] || String(n);
const DAYMS = 864e5;
function dayName(n) { if (n === 0) return 'Today'; if (n === 1) return 'Yesterday'; return new Date(Date.now() - n * DAYMS).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric' }) }
function agoText(n) { return n === 0 ? 'today' : n === 1 ? 'yesterday' : `${nw(n)} days ago` }
const dayPieces = n => PIECES.filter(p => !isSold(p.id) && p.added === n);
const DAYS = [0, 1, 2, 3, 4, 5, 6].filter(n => dayPieces(n).length);
function dayList(n) {
  const all = dayPieces(n), list = all.slice(0, 6);
  return list.map((p, i) => `<a class="jm-item" href="#/p/${p.id}" style="--i:${i}">
    <figure>${pic(p.id, 'c', '', { sizes: '(min-width:900px) 26vw, 70vw' })}</figure>
    <div class="jm-t"><p class="jm-label">${esc(L(p.label).name)}</p>
    <h3>${esc(p.name)}</h3>
    <p class="jm-size">${sizeLine(p)}, grade ${p.grade}</p>
    <p class="jm-price">${money(p.price)}${p.was ? ` <s>${money(p.was)}</s>` : ''}</p></div>
  </a>`).join('');
}
const dayMore = n => { const k = dayPieces(n).length - 6; return k > 0 ? `${k} more from ${n < 2 ? dayName(n).toLowerCase() : dayName(n)} in the archive` : '' };

/* the shop's Close up view: these pieces' first close crop is the wearer's face, so use the second */
const CLOSE_D2 = new Set(['p44', 'p52', 'p50']);
const reduced = () => PIECES.filter(p => p.was && !isSold(p.id)).sort((a, b) => (b.was - b.price) / b.was - (a.was - a.price) / a.was);
function dropCard(p) {
  return `<a class="drop" href="#/p/${p.id}" data-rv="strike">
    <figure>${pic(p.id, 'c', '', { sizes: '(min-width:900px) 22vw, 62vw' })}</figure>
    <p class="c-label">${esc(L(p.label).name)}</p><h3>${esc(p.name)}</h3><p class="c-size">${sizeLine(p)}, grade ${p.grade}</p>
    <p class="dp"><span class="vh">Was</span><span class="dp-was num">${money(p.was)}</span> <span class="vh">now</span><span class="dp-now num"><span>${money(p.price)}</span></span></p>
  </a>`;
}

const EDITS = [
  { id: 'cold', name: 'For a cold January', blurb: 'Coats, heavy knits and boots for the next few weeks.', pick: p => ['outerwear', 'knit'].includes(p.type) && !/vest|poncho|sleeveless/i.test(p.name) || p.type === 'shoes' && /boot/i.test(p.name), cover: ['p112', 'p65', 'p70'] },
  { id: 'under100', name: 'Under $100', blurb: 'Shirts, knits, belts and trousers that cost less than most new ones.', pick: p => p.price < 100, cover: ['p75', 'p64', 'p92'] },
  { id: 'wide', name: 'Wide and straight trousers', blurb: 'Every pair has a hem of 20 cm or more across. Check the inseam: some were sold unhemmed.', pick: p => p.type === 'trousers' && p.m.hem >= 20, cover: ['p81', 'p82', 'p123'] },
  { id: 'patina', name: 'Leather with some life in it', blurb: 'Bags and shoes graded B or C. Every scuff, crease and patch of patina is listed on the page.', pick: p => ['bags', 'shoes'].includes(p.type) && p.grade !== 'A', cover: ['p87', 'p90', 'p69'] }
];
const editPieces = e => PIECES.filter(p => !isSold(p.id) && e.pick(p)).sort((a, b) => a.added - b.added);
function editCard(e) {
  return `<a class="edit" href="#/edit/${e.id}" data-rv="fan">
    <div class="fan" aria-hidden="true">${e.cover.map((id, i) => `<figure style="--d:${i - 1}">${pic(id, 'c', '', { sizes: '(min-width:900px) 12vw, 30vw' })}</figure>`).join('')}</div>
    <h3>${esc(e.name)}</h3><p>${esc(e.blurb)}</p><span class="edit-n">${editPieces(e).length} pieces ${CHEV}</span>
  </a>`;
}
PAGES.edit = id => {
  const e = EDITS.find(x => x.id === id) || EDITS[0], list = editPieces(e);
  return `<div class="wrap">
    <div class="ph"><h1 class="h1">${esc(e.name)}</h1><p class="lede">${esc(e.blurb)}</p></div>
    <p class="f-count">${list.length} pieces</p>
    <div class="grid">${list.map(p => card(p)).join('')}</div>
    <div class="gap"></div>
    <h2 class="h3 big">More edits</h2>
    <div class="edits more">${EDITS.filter(x => x !== e).map(editCard).join('')}</div>
    <div class="gap"></div>
  </div>`;
};

const CLOSET = { who: 'p54', pieces: ['p120', 'p84', 'p113', 'p121', 'p89'] };

const soldList = () => Object.entries(SOLD_AT).map(([id, [d, pr]]) => ({ p: P(id), d, pr })).sort((a, b) => a.d - b.d);
function soldItem(x) {
  return `<a class="sold-it" href="#/p/${x.p.id}"><figure>${pic(x.p.id, 'c', '', { sizes: '(min-width:700px) 30vw, 56vw' })}</figure>
    <div><p class="c-label">${esc(L(x.p.label).name)}</p><h3>${esc(x.p.name)}</h3><p class="sold-p">Sold ${agoText(x.d)} for <b class="num">${money(x.pr)}</b></p></div></a>`;
}

function sizeHub() {
  const tops = PIECES.filter(p => groupOf(p.type) === 'top' && p.size !== 'One size' && p.m.chest);
  const cs = tops.map(p => p.m.chest), lo = Math.floor(Math.min(...cs) / 4) * 4, hi = Math.ceil(Math.max(...cs) / 4) * 4;
  const X = c => ((c - lo) / (hi - lo) * 100).toFixed(2);
  const ticks = []; for (let t = lo; t <= hi; t += 4) ticks.push(t);
  const you = fit.top && fit.top.chest;
  return `<div class="lsz" data-sz>
    <div class="sz-row sz-axis" aria-hidden="true"><span class="sz-name"></span><div class="sz-line">${ticks.map(t => `<span style="--x:${X(t)}%">${t}</span>`).join('')}</div></div>
    ${LABELS.map(l => { const ps = tops.filter(p => p.label === l.id).sort((a, b) => a.m.chest - b.m.chest); if (!ps.length) return ''; return `<div class="sz-row"><a class="sz-name" href="#/label/${l.id}">${esc(l.name)}</a>${(() => { const last = [], lanes = ps.map(p => { let k = last.findIndex(c => p.m.chest - c >= 2.4); if (k < 0) k = last.length; last[k] = p.m.chest; return k }); return `<div class="sz-line" style="--lanes:${last.length}">${ps.map((p, i) => `<a class="sz-dot${isSold(p.id) ? ' gone' : ''}" href="#/p/${p.id}" style="--x:${X(p.m.chest)}%;--lane:${lanes[i]}" aria-label="${esc(p.name)}, labelled ${esc(p.size)}, ${p.m.chest} cm across the chest"><b>${esc(p.size)}</b></a>`).join('')}</div>` })()}</div>` }).join('')}
    ${you && you >= lo && you <= hi ? `<div class="sz-row sz-you-row" aria-hidden="true"><span class="sz-name"></span><div class="sz-line"><i class="sz-you${X(you) > 60 ? ' flip' : ''}" style="--x:${X(you)}%"><span>Your chest, ${you} cm</span></i></div></div>` : ''}
  </div>`;
}

const CHECKS = [
  { x: 910, y: 600, t: 'Neck and lining', d: 'The lining is whole at the neck and the facing lies flat. A torn or pulling lining is written down.' },
  { x: 760, y: 446, t: 'Buttons', d: 'Each one is tried in its hole and pulled. Replaced or missing buttons are listed.' },
  { x: 1130, y: 790, t: 'Left pocket', d: 'A small repair at the opening. It is neat and holds, and it is on the page as a mark.' },
  { x: 1170, y: 1510, t: 'Lining at the hem', d: 'Faded in the back and showing a little at the hem. Also listed as a mark.' },
  { x: 470, y: 1600, t: 'Hem corner', d: 'The tweed is soft and fuzzy at the corner of the hem, as wool tweed of this age is. No holes.' }
];
function checkSection() {
  const [W, H] = DIM.p06;
  return `<section class="chk-sec"><div class="wrap chk-grid">
    <div class="chk-fig" data-chk style="--ar:${(W / H).toFixed(4)}">
      ${pic('p06', 'f', 'Brown wool tweed chore jacket on a hanger against dark boards', { sizes: '(min-width:1000px) 50vw, 92vw' })}
      <div class="chk-lens" aria-hidden="true"><img src="img/p06.webp" alt="" width="${W}" height="${H}" decoding="async"></div>
      ${CHECKS.map((c, i) => `<button class="chk-pt" type="button" style="--x:${(c.x / W * 100).toFixed(2)}%;--y:${(c.y / H * 100).toFixed(2)}%" data-pt="${i}" aria-label="Look at: ${esc(c.t)}"></button>`).join('')}
    </div>
    <div class="chk-copy">
      <h2 class="h2">What a person checks</h2>
      <p class="lede">The tweed chore jacket from Ostend Works, as it was checked before going on sale. Pick a point to look closer.</p>
      <ul class="chk-list">${CHECKS.map((c, i) => `<li><button type="button" data-pt="${i}" aria-pressed="${i === 0}"><b>${esc(c.t)}</b><span>${esc(c.d)}</span></button></li>`).join('')}</ul>
      <a class="btn ghost" href="#/p/p06">See the jacket</a>
    </div>
  </div></section>`;
}

PAGES.home = () => {
  homeUsed = new Set(['p00', 'p41', 'p22', 'p33', ...SAME48, ...Object.values(PANEL), 'p07', 'p54', 'p50', 'p31', ...PEOPLE.map(x => x.img)]);
  const same = SAME48.map(P);
  const lo = 48, hi = 60;
  const top = fit.top || GROUPS.top.sample;
  const words = 'Buy by the numbers, not the tag.'.split(' ');
  return `
  <section class="hero">
    <div class="hero-pic">${pic('hero', 'f', '', { eager: true, cls: 'hero-img' })}</div>
    <div class="wrap hero-in">
      <h1 class="hero-h"><span class="hl"><span>Past seasons,</span></span><span class="hl"><span>measured by hand.</span></span></h1>
      <div class="hero-foot">
        <p class="hero-lede">Archive pieces from ${nw(LABELS.length)} labels. Each one is measured flat, graded for wear and checked by a person before it ships, so you can buy by the numbers instead of the size on the tag.</p>
        <div class="acts"><a class="btn light" href="#/shop">Shop the archive</a><a class="btn ghost light" href="#/fit">Save your measurements</a></div>
      </div>
    </div>
  </section>

  <section class="msr${calm ? ' flat' : ''}" data-msr aria-labelledby="msr-h">
    <div class="msr-stick">
      <div class="msr-pic">${pic('p00', 'f', 'Rust bomber jacket on a hanger against a grey wall, with its shoulder, chest, length and sleeve measured', { sizes: '(min-width:900px) 40vw, 70vw' })}${measureSVG()}</div>
      <div class="msr-copy">
        <h2 class="h2" id="msr-h">Every piece, measured flat.</h2>
        <ol class="msr-list">${HERO_LINES.map((l, i) => `<li data-i="${i}"><span class="msr-k">${l.n}</span><span class="msr-v num">${l.v}<small>cm</small></span><span class="msr-h">${l.h}</span></li>`).join('')}</ol>
        <p class="msr-of">The <a href="#/p/p00">bomber in rust twill</a> by Okker, labelled 50. It measures like a 52 from most labels, and the page tells you so.</p>
      </div>
    </div>
  </section>

  <section class="same"><div class="wrap">
    <div class="sec-head split"><h2 class="h2">Four jackets. All labelled 48.</h2><p class="lede">Across the chest they run from 51 to 57 cm. That gap is more than a full size, and it is why every piece here comes with its measurements, not just a number.</p></div>
    <div class="same-row" data-rv="ruler">
      ${same.map(p => `<a class="same-card" href="#/p/${p.id}">
        <figure>${pic(p.id, 't', '', { sizes: '(min-width:900px) 23vw, 46vw' })}</figure>
        <p class="same-n num">${p.m.chest}<small>cm</small></p>
        <div class="rule" aria-hidden="true"><i style="--x:${((p.m.chest - lo) / (hi - lo) * 100).toFixed(1)}%"></i></div>
        <p class="same-who"><b>${esc(L(p.label).name)}</b> ${esc(p.name.toLowerCase())}</p>
      </a>`).join('')}
    </div>
  </div></section>

  <section class="labs-sec"><div class="wrap">
    <div class="sec-head split"><h2 class="h2">The ${nw(LABELS.length)} labels</h2><p class="lede">Each label sizes in its own way. We write down how on every label page, so you know before you look at a number.</p></div>
    <div class="labs-grid">${LABELS.map(l => { const n = byLabel(l.id).length; return `<a class="lab-panel" href="#/label/${l.id}" data-rv="open">
      <figure>${pic(PANEL[l.id], 't', '', { sizes: '(min-width:900px) 23vw, 46vw' })}</figure>
      <h3>${esc(l.name)}</h3>
      <p class="lab-sub">${esc(l.city)}, ${n} pieces</p>
      <p class="lab-line">${esc(firstSentence(l.note))}</p>
    </a>` }).join('')}</div>
  </div></section>

  <section class="close-sec"><div class="wrap">
    <div class="sec-head"><h2 class="h2">One label, up close.</h2></div>
    <div class="tabs" role="tablist" aria-label="Choose a label">${LABELS.map(l => `<button type="button" role="tab" id="ct-${l.id}" aria-controls="cpanel" aria-selected="${l.id === 'marrow'}" tabindex="${l.id === 'marrow' ? 0 : -1}" data-ctab="${l.id}">${esc(l.name)}</button>`).join('')}</div>
    <div class="cl-grid" id="cpanel" role="tabpanel" aria-label="Label" data-cpanel data-rv="peel">${closePanel('marrow')}</div>
  </div></section>

  <section class="jm dark" data-jm><div class="wrap">
    <div class="sec-head split"><h2 class="h2">This week, day by day</h2><p class="lede">What came in each day once it was measured. Every piece is one of one, so a day gets shorter as things sell.</p></div>
    <div class="tabs on-dark" role="group" aria-label="Day">${DAYS.map((n, i) => `<button type="button" aria-pressed="${!i}" data-day="${n}">${dayName(n)}<small class="num">${dayPieces(n).length}</small></button>`).join('')}</div>
    <p class="jm-day" aria-live="polite"><span data-day-name>${dayName(DAYS[0])}, ${dayPieces(DAYS[0]).length} pieces</span></p>
    <div class="jm-field" data-jm-field><svg class="jm-line" aria-hidden="true"><path/></svg><div class="jm-list" data-jm-list>${dayList(DAYS[0])}</div></div>
    <p class="jm-more" data-day-more${dayMore(DAYS[0]) ? '' : ' hidden'}>${dayMore(DAYS[0])}</p>
    <div class="jm-end"><a class="btn light" href="#/shop">See all ${liveCount()} pieces</a></div>
  </div></section>

  <section class="drop-sec"><div class="wrap">
    <div class="sec-head split"><h2 class="h2">Price lowered</h2><p class="lede">When a piece has waited a while, we lower the price. The old one stays on the page, so you can see what changed.</p></div>
    <div class="drops">${reduced().slice(0, 8).map(dropCard).join('')}</div>
    <div class="acts"><a class="btn ghost" href="#/shop?sort=drop">All ${reduced().length} lowered prices</a></div>
  </div></section>

  <section class="story" data-story><div class="wrap st-grid">
    <figure class="st-por">${pic(CLOSET.who, 't', 'Ama in Accra, wearing a piece from the archive', { sizes: '(min-width:900px) 40vw, 92vw' })}</figure>
    <div class="st-copy">
      <h2 class="h2">Ama’s closet</h2>
      <p class="lede">Ama sent us the clothes she had stopped wearing. The <a href="#/p/p54">camel wrap coat</a> she has on passed our checks, and so did these five. All of them are in the archive now.</p>
      <div class="st-pieces">${CLOSET.pieces.map(P).map((p, i) => `<a class="st-piece card" href="#/p/${p.id}"><figure>${pic(p.id, 'c', '', { sizes: i ? '(min-width:900px) 14vw, 44vw' : '(min-width:900px) 30vw, 92vw' })}</figure><div class="c-body"><h3>${esc(p.name)}</h3><p class="c-price">${isSold(p.id) ? 'Sold' : money(p.price)}</p></div></a>`).join('')}</div>
    </div>
  </div></section>

  <section class="edits-sec"><div class="wrap">
    <div class="sec-head split"><h2 class="h2">Edits</h2><p class="lede">Short lists we put together from the archive. Each one is kept up to date as pieces come in and sell.</p></div>
    <div class="edits">${EDITS.map(editCard).join('')}</div>
  </div></section>

  <section class="arc-sec">
    <div class="wrap sec-head split"><h2 class="h2">Portraits</h2><p class="lede">People we photographed, some in their own clothes and some in pieces from the archive. Drag, swipe or use the arrows.</p></div>
    <div class="arc" data-arc tabindex="0" role="region" aria-roledescription="carousel" aria-label="Portraits">
      ${PEOPLE.map((x, i) => { const p = x.piece && P(x.piece); const inner = `<figure>${pic(x.img, 't', `Portrait of ${x.name}`, { sizes: '(min-width:900px) 340px, 240px' })}</figure>`; return p ? `<a class="arc-card" href="#/p/${p.id}" data-i="${i}" aria-label="${esc(x.name)}, wearing the ${esc(p.name.toLowerCase())}">${inner}</a>` : `<div class="arc-card" data-i="${i}">${inner}</div>` }).join('')}
    </div>
    <div class="wrap arc-bar">
      <p class="arc-cap" data-arc-cap aria-live="polite"></p>
      <div class="arc-btns"><button class="round" type="button" data-arc-prev aria-label="Previous portrait">${BACK}</button><button class="round" type="button" data-arc-next aria-label="Next portrait">${NEXT}</button><a class="btn ghost" href="#/portraits">All portraits</a></div>
    </div>
  </section>

  <section class="kinds-sec"><div class="wrap">
    <div class="sec-head"><h2 class="h2">Shop by kind</h2></div>
    <div class="kinds">${KINDS.map(([k, n, id, v, alt], i) => { const c = PIECES.filter(p => p.type === k && !isSold(p.id)).length; return `<a class="kind k${i}" href="#/shop?type=${k}" data-rv="name">${pic(id, v, alt, { sizes: i === 1 || i > 3 ? '(min-width:900px) 50vw, 46vw' : i ? '(min-width:900px) 25vw, 46vw' : '(min-width:900px) 50vw, 92vw' })}<span class="kind-t"><b>${n}</b><span>${c} pieces</span></span></a>` }).join('')}</div>
  </div></section>

  <section class="sz-sec"><div class="wrap">
    <div class="sec-head split"><h2 class="h2">How each label sizes</h2><p class="lede">Every top in the archive on one scale: chest, measured flat, in cm. The size on its tag is written in each dot. ${fit.top ? 'The yellow line is your saved chest.' : 'Save your measurements and your chest shows here as a line.'}</p></div>
    ${sizeHub()}
  </div></section>

  <section class="cmp" data-rv="draw"><div class="wrap">
    <div class="cmp-grid" data-cmp>
      <div class="cmp-copy">
        <h2 class="h2">Compare with a piece you already own.</h2>
        <p class="lede">Lay a jacket that fits you flat and measure four things. We draw it over the closest piece in the archive and list everything within 2 cm.</p>
        <p class="cmp-src">${fit.top ? 'These are your saved measurements.' : 'Filled in with an example jacket. Change any number.'}</p>
        <div class="steppers">${GROUPS.top.keys.map(([k, n, hint]) => `<div class="stepper"><label for="m-${k}">${n}<small>${hint}</small></label><div class="st-row"><button type="button" class="round" data-step="-0.5" data-k="${k}" aria-label="Less ${n.toLowerCase()}">−</button><input id="m-${k}" type="number" inputmode="decimal" min="20" max="140" step=".5" value="${top[k]}" data-k="${k}"><span>cm</span><button type="button" class="round" data-step="0.5" data-k="${k}" aria-label="More ${n.toLowerCase()}">+</button></div></div>`).join('')}</div>
        <div class="acts"><button class="btn" type="button" data-cmp-save>Save as my fit</button><a class="btn ghost" href="#/shop?fit=1" data-cmp-shop>See every match</a></div>
      </div>
      <div class="cmp-fig"><div data-cmp-fig></div><p class="cmp-say" data-cmp-say></p><div class="legend"><span><i></i>The archive piece</span><span><i class="y"></i>Your jacket</span></div></div>
    </div>
    <div class="cmp-m"><h3 class="cmp-mh" data-cmp-n></h3><div class="grid" data-cmp-m></div></div>
  </div></section>

${checkSection()}

  <section class="grades-sec"><div class="wrap">
    <div class="sec-head split"><h2 class="h2">What the grades mean</h2><p class="lede">One grade per piece, judged the same way whatever the label. The marks we find are written on the page, piece by piece.</p></div>
    ${gradeCols({ A: P('p41'), B: P('p22'), C: P('p33') })}
  </div></section>

  ${howSection()}

  <section class="sold-sec">
    <div class="wrap sec-head split"><h2 class="h2">Recently sold</h2><p class="lede">What sold in the last week, and the price each piece went for. Useful if you are thinking of selling something similar.</p></div>
    <div class="sold-rows" data-sold>${(l => [l.slice(0, Math.ceil(l.length / 2)), l.slice(Math.ceil(l.length / 2))])(soldList()).map(r => `<div class="sold-row"><div class="sold-track">${r.map(soldItem).join('')}</div></div>`).join('')}</div>
    <div class="wrap"><a class="btn ghost" href="#/sell">Sell something similar</a></div>
  </section>

  <section class="say" data-say><p class="say-t">${words.map((w, i) => `<span style="--i:${i}">${esc(w)}</span>`).join(' ')}</p></section>

  <section class="sell-band"><div class="wrap sb-grid">
    <div class="sb-pic" data-sb>${pic('a21', 'f', 'A brown leather bag with buckled straps', { sizes: '(min-width:900px) 50vw, 92vw' })}</div>
    <div class="sb-copy">
      <h2 class="h2">Sell us your pieces.</h2>
      <p class="lede">We buy from the ${nw(LABELS.length)} labels we stock. Tell us what you have and we reply with an offer or a no within two working days. If you accept, we send a prepaid label.</p>
      <a class="btn" href="#/sell">Start selling</a>
    </div>
  </div></section>`;
};

/* shop */
function parseQ(q) { const o = {}; (q || '').split('&').filter(Boolean).forEach(kv => { const [k, v] = kv.split('='); o[k] = decodeURIComponent(v || '') }); return o }
function toQ(o) { const s = Object.entries(o).filter(([, v]) => v).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&'); return s ? '?' + s : '' }
PAGES.shop = (q) => {
  const f = parseQ(q);
  return `<div class="wrap">
    <div class="ph"><h1 class="h1">The archive</h1><p class="lede">Every piece is one of one, measured flat and graded. Filter by what you are after, or by what fits you.</p></div>
  </div>
  <div class="filters"><div class="wrap">
    <div class="f-row" role="group" aria-label="Type">
      <button class="chip" type="button" data-f="type" data-v="" aria-pressed="${!f.type}">All</button>
      ${TYPES.map(([k, n]) => `<button class="chip" type="button" data-f="type" data-v="${k}" aria-pressed="${f.type === k}">${n}</button>`).join('')}
    </div>
    <div class="f-row">
      <button class="chip" type="button" data-fit aria-pressed="${f.fit === '1'}">Close to your fit</button>
      <span class="f-sel"><label class="vh" for="f-label">Label</label><select id="f-label" data-sel="label"><option value="">All labels</option>${LABELS.map(l => `<option value="${l.id}"${f.label === l.id ? ' selected' : ''}>${esc(l.name)}</option>`).join('')}</select>${CHEV}</span>
      <span class="f-sel"><label class="vh" for="f-grade">Grade</label><select id="f-grade" data-sel="grade"><option value="">Any grade</option>${['A', 'B', 'C'].map(g => `<option value="${g}"${f.grade === g ? ' selected' : ''}>Grade ${g}</option>`).join('')}</select>${CHEV}</span>
      <span class="f-sel"><label class="vh" for="f-sort">Sort</label><select id="f-sort" data-sel="sort"><option value="">Newest first</option><option value="low"${f.sort === 'low' ? ' selected' : ''}>Price, low to high</option><option value="high"${f.sort === 'high' ? ' selected' : ''}>Price, high to low</option><option value="drop"${f.sort === 'drop' ? ' selected' : ''}>Reduced first</option></select>${CHEV}</span>
    </div>
  </div></div>
  <div class="wrap f-view"><span class="seg" role="group" aria-label="Photos"><button type="button" data-view="" aria-pressed="${f.view !== 'close'}">Whole piece</button><button type="button" data-view="close" aria-pressed="${f.view === 'close'}">Close up</button></span></div>
  <div class="wrap" data-results></div>`;
};
function shopResults(f) {
  let list = PIECES.filter(p => (!f.type || p.type === f.type) && (!f.label || p.label === f.label) && (!f.grade || p.grade === f.grade));
  let fitNote = '';
  if (f.fit === '1') {
    const groups = Object.keys(GROUPS).filter(g => fit[g]);
    if (!groups.length) return `<div class="empty"><h2 class="h3">Save your measurements first</h2><p>Measure one piece that fits you, flat on a table. We then show the pieces within ${GROUPS.top.tol} cm of it.</p><div class="acts center"><a class="btn" href="#/fit">Add your measurements</a><button class="btn ghost" type="button" data-try>Try with an example jacket</button></div></div>`;
    list = list.filter(p => groupOf(p.type) && fitsLike(p));
    fitNote = ` close to your fit (within ${GROUPS.top.tol} cm on chest and shoulder${fit.shoe ? ', 0.5 cm on insole' : ''})`;
  }
  const sold = list.filter(p => isSold(p.id)); list = list.filter(p => !isSold(p.id));
  if (f.sort === 'low') list.sort((a, b) => a.price - b.price);
  else if (f.sort === 'high') list.sort((a, b) => b.price - a.price);
  else if (f.sort === 'drop') list.sort((a, b) => (b.was ? 1 : 0) - (a.was ? 1 : 0) || a.added - b.added);
  else list.sort((a, b) => a.added - b.added);
  if (!list.length && !sold.length) return `<div class="empty"><h2 class="h3">Nothing matches all of that</h2><p>Try removing a filter. The archive is small, and every piece is one of one.</p><a class="btn ghost" href="#/shop">Clear filters</a></div>`;
  return `<p class="f-count" aria-live="polite">${list.length} ${list.length === 1 ? 'piece' : 'pieces'}${fitNote}</p><div class="grid">${list.concat(sold).map(p => card(p, { v: f.view === 'close' ? (CLOSE_D2.has(p.id) ? 'd2' : 'd1') : 'c' })).join('')}</div>`;
}

/* product */
PAGES.p = (id) => {
  const p = P(id); if (!p) return notFound();
  const lab = L(p.label), sold = isSold(p.id), h = holdLive(), mine = h && h.id === p.id, other = h && h.id !== p.id ? P(h.id) : null;
  const inBag = bag.includes(p.id), c = compare(p), g = groupOf(p.type), alert = alerts[p.id];
  const names = { w: 'Width', h: 'Height', d: 'Depth', drop: 'Handle drop', inner: 'Inside circumference', width: 'Width', l: 'Length', waist: 'Waist', length: 'Length', chest: 'Chest', insole: 'Insole' };
  const rows = p.type === 'dresses' ? [['chest', 'Chest'], ['waist', 'Waist'], ['length', 'Length']]
    : (g ? GROUPS[g].keys.map(([k, n]) => [k, n]) : Object.keys(p.m).map(k => [k, names[k] || k])).filter(([k]) => p.m[k] != null);
  const more = byLabel(p.label).filter(x => x.id !== p.id).slice(0, 4);
  const main = p.lines
    ? `<figure class="g-main measure">${pic(p.id, 'f', `${p.name}, with its measurements drawn over it`, { eager: true, sizes: '(min-width:900px) 56vw, 88vw' })}${measureSVG()}</figure>`
    : `<figure class="g-main">${pic(p.id, 'f', `${p.name}, ${lab.name}`, { eager: true, sizes: '(min-width:900px) 56vw, 88vw' })}</figure>`;
  return `<div class="wrap">
    <div class="pd-top">${crumb(sess.get('from', '#/shop'), 'Back')}</div>
    <div class="pd">
      <div class="gal" aria-label="Photos">
        ${main}
        <figure data-rv>${pic(p.id, 'd1', `Close up of the ${p.name.toLowerCase()}`, { sizes: '(min-width:900px) 28vw, 88vw' })}</figure>
        <figure data-rv>${pic(p.id, 'd2', `Second close up of the ${p.name.toLowerCase()}`, { sizes: '(min-width:900px) 28vw, 88vw' })}</figure>
      </div>
      <div class="info">
        <a class="lab-link" href="#/label/${lab.id}">${esc(lab.name)}, ${esc(p.season)}</a>
        <h1>${esc(p.name)}</h1>
        <p class="price">${sold ? 'Sold' : money(p.price)}${!sold && p.was ? `<s>${money(p.was)}</s><span class="drop">Reduced by ${money(p.was - p.price)}</span>` : ''}</p>
        <p class="pd-size">${sizeLine(p)}, grade ${p.grade}</p>
        <div class="state">${sold ? `<p class="held gone">This piece has sold. It was one of one.</p>`
          : mine ? `<div class="held"><span>Held for you until <b>${fmtUntil(h.until)}</b>, <span data-left="${h.until}">${left(h.until)}</span> left</span><button class="link" type="button" data-release>Release</button></div>` : ''}</div>
        ${sold ? `<div class="buy"><a class="btn" href="#/label/${lab.id}">More from ${esc(lab.name)}</a></div>` : `<div class="buy">
          ${inBag ? `<button class="btn" type="button" data-bag-open>In your bag, view bag</button>` : `<button class="btn" type="button" data-add="${p.id}">Add to bag, ${money(p.price)}</button>`}
          ${mine ? '' : `<button class="btn ghost" type="button" data-hold="${p.id}">Hold it for 24 hours</button>`}
          ${other && !mine ? `<p class="note">You are holding the ${esc(other.name.toLowerCase())}. You can hold one piece at a time, so this would release it.</p>` : ''}
        </div>`}

        <div class="box">
          <div class="sz"><span>Label size</span><b>${esc(p.size)}</b></div>
          <p class="sz-note">${esc(lab.note)}</p>
        </div>

        <div class="box">
          <h2>Measured flat</h2>
          ${g ? diagram(p, c ? c.mine : null) : ''}
          ${c ? `<div class="legend"><span><i></i>This piece</span><span><i class="y"></i>Your ${c.g === 'top' ? 'jacket' : c.g === 'bottom' ? 'trousers' : 'shoes'}</span></div>` : ''}
          <table class="mtab"><tbody>${rows.map(([k, n]) => { const r = c && c.rows.find(x => x.k === k); return `<tr><th scope="row">${n}</th><td>${cm(p.m[k])}</td>${c ? `<td class="d${r && r.close ? ' close' : ''}">${r ? diffWords(k, r.d) : ''}</td>` : ''}</tr>` }).join('')}</tbody></table>
          ${g && !c ? `<p class="note">Save one piece that fits you and we show the difference here. <a href="#/fit">Add your measurements</a></p>` : ''}
          ${c ? `<p class="note">${c.fits ? 'Close to your fit on the measurements that matter most.' : 'Further from your fit than our 2 cm guide.'} <a href="#/fit">Change your measurements</a></p>` : ''}
        </div>

        <div class="box">
          <h2>Grade ${p.grade}: ${GRADE_WORDS[p.grade][0].toLowerCase()}</h2>
          <ul class="marks">${p.marks.map(m => `<li>${esc(m)}</li>`).join('')}</ul>
        </div>

        ${sold ? '' : `<div class="box" data-alertbox>
          <h2>Price alert</h2>
          ${alert ? `<p class="box-p">We'll tell you here if this drops to ${money(alert)} or less. <button class="link" type="button" data-alert-off>Remove alert</button></p>` : `<p class="note">Pick a price. If this piece is reduced to it or below, it shows on your fit page and on this page.</p>
          <div class="alert-f"><label class="vh" for="al">Alert price</label><input class="range" id="al" type="range" min="${Math.round(p.price * .5 / 5) * 5}" max="${p.price - 5}" step="5" value="${Math.round(p.price * .8 / 5) * 5}" data-al><div class="alert-row"><span>Tell me at</span><b data-al-v class="num">${money(Math.round(p.price * .8 / 5) * 5)}</b></div><button class="btn ghost" type="button" data-alert-set>Set alert</button></div>`}
        </div>`}

        <div class="accs">
          <div class="acc"><button type="button" aria-expanded="false" data-acc>Fabric and care${CHEV}</button><div class="acc-b" hidden>${esc(p.fabric)}. Cleaned by us before listing.</div></div>
          <div class="acc"><button type="button" aria-expanded="false" data-acc>How we checked it${CHEV}</button><div class="acc-b" hidden>Label and care tag matched to ${esc(lab.name)} ${esc(p.season)}. Stitching, hardware and lining checked. Measured twice. You see it checked again in your order tracking before it ships.</div></div>
          <div class="acc"><button type="button" aria-expanded="false" data-acc>Delivery and returns${CHEV}</button><div class="acc-b" hidden>Delivery is $12, free over $300. If it doesn't fit, send it back within 14 days for a refund. Grade C pieces can be returned too.</div></div>
        </div>
      </div>
    </div>
  </div>
  ${more.length ? `<section class="pd-more"><div class="wrap"><div class="sec-head split"><h2 class="h2">More from ${esc(lab.name)}</h2><p class="lede">${esc(firstSentence(lab.note))} <a href="#/label/${lab.id}">All ${byLabel(lab.id).length} pieces</a></p></div><div class="grid${more.length === 3 ? ' n3' : ''}">${more.map(x => card(x, more.length === 3 ? { sizes: '(min-width:1100px) 31vw, (min-width:700px) 31vw, 47vw' } : {})).join('')}</div></div></section>` : '<div class="gap"></div>'}`;
};

/* labels: every label gets a band with big photos, alternating two and three across */
PAGES.labels = () => `<div class="wrap"><div class="ph"><h1 class="h1">Labels</h1><p class="lede">${nw(LABELS.length)[0].toUpperCase() + nw(LABELS.length).slice(1)} labels, each with its own idea of a size. Open one to see how it runs and what we have.</p></div></div>
  ${LABELS.map((l, i) => { const ps = byLabel(l.id).slice().sort((a, b) => isSold(a.id) - isSold(b.id)); const n = i % 2 ? 3 : 2; return `<section class="lab-band"><div class="wrap">
    <a class="lb-head" href="#/label/${l.id}"><h2 class="lb-name">${esc(l.name)}</h2><span class="lb-meta">${esc(l.city)}, ${ps.length} pieces${CHEV.replace('class="chev"', 'class="chev side"')}</span></a>
    <p class="lb-note">${esc(l.note)}</p>
    <div class="lb-pics n${n}">${ps.slice(0, n).map(p => `<a href="#/p/${p.id}" data-rv="wipe"><figure>${pic(p.id, 't', p.name, { sizes: n === 2 ? '(min-width:700px) 46vw, 46vw' : '(min-width:700px) 31vw, 46vw' })}</figure><span>${esc(p.name)}${isSold(p.id) ? ', sold' : `, ${money(p.price)}`}</span></a>`).join('')}</div>
  </div></section>` }).join('')}<div class="gap"></div>`;

PAGES.label = (id) => {
  const l = L(id); if (!l) return notFound();
  const ps = byLabel(id), live = ps.filter(p => !isSold(p.id)), gone = ps.filter(p => isSold(p.id)), all = live.concat(gone);
  return `<div class="wrap">
    <div class="lh">
      <div class="lh-copy">${crumb('#/labels', 'All labels')}<h1 class="lh-name">${esc(l.name)}</h1>
        <dl class="lh-facts"><div><dt>From</dt><dd>${esc(l.city)}</dd></div><div><dt>Makes</dt><dd>${esc(l.makes)}</dd></div><div><dt>In the archive</dt><dd>${esc(l.seasons)}</dd></div></dl>
        <p class="lh-note"><b>How it sizes.</b> ${esc(l.note)}</p>
      </div>
      <figure class="lh-pic">${pic(LEAD[id], 'f', `${l.name}: ${l.makes.toLowerCase()}`, { eager: true, sizes: '(min-width:900px) 44vw, 92vw' })}</figure>
    </div>
    <p class="f-count">${live.length} available${gone.length ? `, ${gone.length} sold` : ''}.</p>
    <div class="lgrid n${all.length}">${all.map((p, i) => card(p, i === 0 ? { v: 'f', sizes: '(min-width:1100px) 48vw, 92vw' } : { sizes: '(min-width:1100px) 23vw, 47vw' })).join('')}${all.length === 4 ? `<div class="lnote"><h3>Before you pick a size</h3><p>${esc(l.note)}</p><a class="btn ghost" href="#/fit">Save your measurements</a></div>` : ''}</div>
  </div><div class="gap"></div>`;
};

/* portraits: rows of mixed widths, each photo at its own shape */
PAGES.portraits = () => `<div class="wrap"><div class="ph"><h1 class="h1">Portraits</h1><p class="lede">People we photographed, some in their own clothes and some in pieces from the archive. Where a piece is still for sale, it is linked.</p></div>
  <div class="mosaic">${PEOPLE.map(x => { const [w, h] = DIM[x.img]; const ar = (w / h).toFixed(3); const p = x.piece && P(x.piece); return `<figure class="mo" style="--ar:${ar}" data-rv="develop">${pic(x.img, 'f', `Portrait of ${x.name}`, { sizes: '(min-width:900px) 34vw, 92vw' })}<figcaption><b>${esc(x.name)}</b>, ${esc(x.where)}${p ? `. <a href="#/p/${p.id}">Wearing the ${esc(p.name.toLowerCase())}, ${isSold(p.id) ? 'sold' : money(p.price)}</a>` : ''}</figcaption></figure>` }).join('')}</div>
  </div><div class="gap"></div>`;

/* grades page */
PAGES.grades = () => `<div class="wrap"><div class="ph"><h1 class="h1">Grades</h1><p class="lede">Every piece gets one grade, judged the same way whatever the label. The marks are listed on each product page.</p></div>
  ${gradeCols({ A: P('p07'), B: P('p01'), C: P('p33') })}
  ${['A', 'B', 'C'].map(g => { const list = PIECES.filter(p => p.grade === g && !isSold(p.id)).slice(0, 4); return `<div class="g-row"><div class="sec-head split"><h2 class="h3 big">Graded ${g}</h2><a class="btn ghost" href="#/shop?grade=${g}">All grade ${g} pieces</a></div><div class="grid${list.length === 3 ? ' n3' : ''}">${list.map(p => card(p, list.length === 3 ? { sizes: '(min-width:1100px) 31vw, (min-width:700px) 31vw, 47vw' } : {})).join('')}</div></div>` }).join('')}
  </div>${howSection()}`;

/* fit */
PAGES.fit = (q) => {
  const f = parseQ(q), g = GROUPS[f.g] ? f.g : 'top', G = GROUPS[g], cur = fit[g] || {};
  const h = holdLive(), al = Object.entries(alerts).filter(([id]) => P(id));
  return `<div class="wrap">
    <div class="ph"><h1 class="h1">Your fit</h1><p class="lede">Measure one piece you own that fits well. Lay it flat, smooth it out and measure in centimetres. We compare every piece in the archive with it.</p></div>
    <div class="seg" role="group" aria-label="Kind of piece">${[['top', 'Jacket or top'], ['bottom', 'Trousers'], ['shoe', 'Shoes']].map(([k, n]) => `<button type="button" aria-pressed="${k === g}" data-g="${k}">${n}<span class="sv">${fit[k] ? ' (saved)' : ''}</span></button>`).join('')}</div>
    <div class="fit-grid">
      <form class="panel form" data-fitform novalidate>
        <div class="fields">${G.keys.map(([k, n, hint]) => `<div class="field"><label for="f-${k}">${n}</label><div class="inp big"><input id="f-${k}" name="${k}" type="number" inputmode="decimal" min="${g === 'shoe' ? 15 : 10}" max="${g === 'shoe' ? 35 : 140}" step=".5" value="${cur[k] ?? ''}" placeholder="${G.sample[k]}"><span>cm</span></div><small>${hint}</small><span class="err" data-err="${k}"></span></div>`).join('')}</div>
        <div class="acts"><button class="btn" type="submit">Save my fit</button><button class="btn ghost" type="button" data-example>Use an example</button>${fit[g] ? '<button class="link" type="button" data-clear>Clear</button>' : ''}</div>
        <p class="note" data-fit-out>${fit[g] ? fitSummary(g) : ''}</p>
      </form>
      <div class="fit-side">${g === 'shoe' ? `<figure class="fit-pic">${pic('p35', 'c', 'Brown Chelsea boots on a wooden board', { sizes: '(min-width:900px) 36vw, 92vw' })}</figure><p class="note">Measure the insole from heel to toe, inside the shoe. Boots from Marrow Vane run half a size large.</p>` : `<div data-fit-fig>${diagram({ type: g === 'top' ? 'outerwear' : 'trousers', m: Object.keys(cur).length ? cur : G.sample })}</div><p class="note">${Object.keys(cur).length ? 'Your saved piece, drawn to scale.' : 'An example piece, drawn to scale. It changes as you type.'}</p>`}</div>
    </div>
    <div class="fit-more">
      <section><h2 class="h3 big">Your hold</h2>${h ? `<div class="sum-line">${thumb(h.id)}<div><b>${esc(P(h.id).name)}</b>${left(h.until)} left</div><a class="btn ghost" href="#/p/${h.id}">View</a></div>` : '<p class="note">Nothing held. You can hold one piece for 24 hours from its page.</p>'}</section>
      <section><h2 class="h3 big">Your price alerts</h2>${al.length ? al.map(([id, v]) => { const p = P(id), hit = p.price <= v; return `<div class="sum-line">${thumb(id)}<div><b>${esc(p.name)}</b>${hit ? `<span class="ok">Now ${money(p.price)}, at or under your ${money(v)}</span>` : `Now ${money(p.price)}, alert at ${money(v)}`}</div><a class="btn ghost" href="#/p/${id}">View</a></div>` }).join('') : '<p class="note">No alerts yet. Set one from any product page.</p>'}</section>
    </div>
  </div><div class="gap"></div>`;
};
function fitSummary(g) { const n = PIECES.filter(p => groupOf(p.type) === g && !isSold(p.id) && fitsLike(p)).length; return `Saved. ${n} ${n === 1 ? 'piece is' : 'pieces are'} close to it. <a href="#/shop?fit=1">See them</a>` }

/* bag sheet */
function bagHTML() {
  const items = bag.map(P).filter(Boolean);
  if (!items.length) return `<div class="empty flat"><h3 class="h3">Your bag is empty</h3><p>Pieces are one of one. Add one, or hold it for 24 hours while you decide.</p><a class="btn" href="#/shop" data-close>Shop the archive</a></div>`;
  const sub = items.reduce((s, p) => s + p.price, 0), del = sub >= 300 ? 0 : 12;
  return items.map(p => `<div class="line-item">${pic(p.id, 'c', '', { sizes: '96px' })}<div><p>${esc(L(p.label).name)}</p><h3>${esc(p.name)}</h3><p>${sizeLine(p)}, grade ${p.grade}</p><button class="link rm" type="button" data-rm="${p.id}">Remove</button></div><b>${money(p.price)}</b></div>`).join('')
    + `<div class="totals"><div><span>${items.length} ${items.length === 1 ? 'piece' : 'pieces'}</span><span>${money(sub)}</span></div><div><span>Delivery</span><span>${del ? money(del) : 'Free'}</span></div><div class="t"><span>Total</span><span>${money(sub + del)}</span></div></div>
    <a class="btn wide" href="#/checkout" data-close>Check out</a>
    <p class="note">Your bag doesn't reserve a piece. If you need time, hold it for 24 hours from its page.</p>`;
}
function paintBag() {
  $('[data-bag-n]').textContent = bag.length;
  $('[data-bag-open]').setAttribute('aria-label', `Bag, ${bag.length} ${bag.length === 1 ? 'piece' : 'pieces'}`);
  const b = $('[data-bag-body]'); if (b) b.innerHTML = bagHTML();
}

/* checkout */
PAGES.checkout = () => {
  const items = bag.map(P).filter(p => p && !isSold(p.id));
  if (!items.length) return `<div class="wrap narrow"><div class="ph"><h1 class="h1">Checkout</h1></div><div class="empty"><h2 class="h3">Your bag is empty</h2><p>Add a piece to check out.</p><a class="btn" href="#/shop">Shop the archive</a></div></div><div class="gap"></div>`;
  const d = sess.get('co', {});
  const sub = items.reduce((s, p) => s + p.price, 0);
  return `<div class="wrap"><div class="ph">${crumb('#/shop', 'Keep shopping')}<h1 class="h1">Checkout</h1></div>
  <div class="cols">
    <form class="form" data-co novalidate>
      <div class="panel form">
        <h2 class="h3">Delivery</h2>
        ${fld('name', 'Full name', d.name, 'text', 'name')}
        ${fld('email', 'Email', d.email, 'email', 'email', 'For your order updates')}
        ${fld('addr', 'Address', d.addr, 'text', 'street-address')}
        <div class="two">${fld('city', 'City', d.city, 'text', 'address-level2')}${fld('post', 'Postcode', d.post, 'text', 'postal-code')}</div>
      </div>
      <div class="panel form">
        <h2 class="h3">Delivery speed</h2>
        <div class="opts">
          <label class="opt"><input type="radio" name="speed" value="std" ${d.speed !== 'fast' ? 'checked' : ''}><span><b>Standard, 3 to 5 working days</b><small>${sub >= 300 ? 'Free' : '$12'}</small></span></label>
          <label class="opt"><input type="radio" name="speed" value="fast" ${d.speed === 'fast' ? 'checked' : ''}><span><b>Next working day</b><small>$24</small></span></label>
        </div>
      </div>
      <button class="btn wide" type="submit">Place demo order</button>
      <p class="note center">A demo. No payment is taken and nothing is sent.</p>
    </form>
    <aside class="side panel" data-co-sum>${coSum(items, d.speed)}</aside>
  </div></div><div class="gap"></div>`;
};
function fld(n, label, v = '', type = 'text', ac = '', hint = '') { return `<div class="field"><label for="c-${n}">${label}</label><div class="inp"><input id="c-${n}" name="${n}" type="${type}" autocomplete="${ac}" value="${esc(v || '')}"></div>${hint ? `<small>${hint}</small>` : ''}<span class="err" data-err="${n}"></span></div>` }
function coSum(items, speed) {
  const sub = items.reduce((s, p) => s + p.price, 0), del = speed === 'fast' ? 24 : sub >= 300 ? 0 : 12;
  return `<h2 class="h3">Your order</h2>${items.map(p => `<div class="sum-line">${thumb(p.id)}<div><b>${esc(p.name)}</b>${esc(L(p.label).name)}, ${p.size}</div><span>${money(p.price)}</span></div>`).join('')}<div class="totals"><div><span>Pieces</span><span>${money(sub)}</span></div><div><span>Delivery</span><span>${del ? money(del) : 'Free'}</span></div><div class="t"><span>Total</span><span>${money(sub + del)}</span></div></div><p class="note">Each piece is checked again by a person before it ships.</p>`;
}

/* orders */
const STEPS = [
  ['Ordered', 'We have your order and the pieces are taken off the site.'],
  ['At our studio', 'Your pieces are pulled from the archive and laid out for checking.'],
  ['Checked by a person', null],
  ['Shipped', 'On its way with tracking.'],
  ['Delivered', 'Arrived. You have 14 days to send it back if it doesn\'t fit.']
];
PAGES.orders = () => `<div class="wrap narrow"><div class="ph"><h1 class="h1">Your orders</h1></div>${orders.length ? orders.slice().reverse().map(o => `<a class="panel sum-line order-row" href="#/order/${o.id}">${thumb(o.items[0])}<div><b>Order ${o.id}</b>${STEPS[o.step][0]}, ${o.items.length} ${o.items.length === 1 ? 'piece' : 'pieces'}</div>${NEXT}</a>`).join('') : '<div class="empty"><h2 class="h3">No orders yet</h2><p>Orders you place show here with each step, including the check before it ships.</p><a class="btn" href="#/shop">Shop the archive</a></div>'}</div><div class="gap"></div>`;
PAGES.order = (id) => {
  const o = orders.find(x => x.id === id); if (!o) return notFound();
  const first = P(o.items[0]);
  return `<div class="wrap narrow"><div class="ph">${crumb('#/orders', 'Your orders')}<h1 class="h1">Order ${esc(o.id)}</h1><p class="lede">${o.step === 0 ? 'Thanks. We have your order.' : STEPS[o.step][0] + '.'} Placed ${new Date(o.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}.</p></div>
  <div class="panel">${o.items.map(i => { const p = P(i); return `<div class="sum-line">${thumb(i)}<div><b>${esc(p.name)}</b>${esc(L(p.label).name)}, ${p.size}</div><span>${money(p.price)}</span></div>` }).join('')}</div>
  <ol class="track">${STEPS.map(([t, d], i) => `<li style="--i:${i}" class="${i < o.step ? 'done' : i === o.step ? 'now done' : ''}"><span class="dot">${i <= o.step ? TICK : ''}</span><h3>${t}</h3>${i === 2 ? (o.step >= 2 ? `<p>Checked by Ines at our studio.</p><ul><li>Label and care tag match ${esc(L(first.label).name)} ${esc(first.season)}</li><li>Stitching, hardware and lining sound</li><li>Measured again: ${first.m.chest ? 'chest ' + cm(first.m.chest) : first.m.insole ? 'insole ' + cm(first.m.insole) : first.m.w ? 'width ' + cm(first.m.w) : 'as listed'}, as listed</li><li>Grade ${first.grade} confirmed, marks as described</li></ul>` : '<p>Before it ships, a person checks the label, the stitching and the measurements against the listing.</p>') : `<p>${d}</p>`}</li>`).join('')}</ol>
  ${o.step < 4 ? `<button class="btn ghost" type="button" data-next="${o.id}">Demo: move to the next step</button>` : ''}
  </div><div class="gap"></div>`;
};

/* sell */
PAGES.sell = () => {
  const d = sess.get('sell', { step: 0 });
  const s = d.step || 0;
  if (s === 4) return `<div class="wrap narrow"><div class="ph"><h1 class="h1">Sent.</h1><p class="lede">We reply within two working days with an offer or a no. If you accept, we email a prepaid label and pay you once the piece is checked.</p></div><div class="acts"><button class="btn" type="button" data-sell-new>Sell another piece</button><a class="btn ghost" href="#/shop">Shop the archive</a></div><p class="note">A demo: nothing was sent.</p></div><div class="gap"></div>`;
  const head = `<div class="ph"><h1 class="h1">Sell to us</h1><p class="lede">We buy pieces from the ${nw(LABELS.length)} labels we stock. Tell us about yours and we reply within two working days with an offer or a no.</p></div><div class="prog" aria-hidden="true">${[0, 1, 2, 3].map(i => `<span class="${i <= s ? 'on' : ''}"></span>`).join('')}</div><p class="note step-of">Step ${s + 1} of 4</p>`;
  let body = '';
  if (s === 0) body = `<div class="form">
      <div class="field"><label for="s-label">Label</label><span class="f-sel wide"><select id="s-label" name="label"><option value="">Choose a label</option>${LABELS.map(l => `<option value="${l.id}"${d.label === l.id ? ' selected' : ''}>${esc(l.name)}</option>`).join('')}<option value="other"${d.label === 'other' ? ' selected' : ''}>Another label</option></select>${CHEV}</span><span class="err" data-err="label"></span></div>
      <div class="field"><span class="lbl">What is it?</span><div class="chips">${TYPES.map(([k, n]) => `<button class="chip" type="button" data-stype="${k}" aria-pressed="${d.type === k}">${n}</button>`).join('')}</div><span class="err" data-err="type"></span></div>
      <div class="field"><label for="s-season">Season, if you know it</label><div class="inp"><input id="s-season" name="season" value="${esc(d.season || '')}" placeholder="For example AW 2017"></div></div>
    </div>`;
  if (s === 1) body = `<div class="form"><div class="field"><span class="lbl">How worn is it?</span><div class="opts">${[['A', 'No marks you would notice'], ['B', 'Light wear you can point to'], ['C', 'Clear wear, still sound']].map(([g, t]) => `<label class="opt"><input type="radio" name="grade" value="${g}" ${d.grade === g ? 'checked' : ''}><span><b>Grade ${g}</b><small>${t}</small></span></label>`).join('')}</div><span class="err" data-err="grade"></span></div>
      <div class="field"><label for="s-marks">Any marks, repairs or changes?</label><textarea class="ta" id="s-marks" name="marks" placeholder="For example a small repair at the left pocket">${esc(d.marks || '')}</textarea></div></div>`;
  if (s === 2) { const g = groupOf(d.type) || 'top', G = GROUPS[g]; const bagLike = !groupOf(d.type); body = `<div class="form">${bagLike ? `<p class="note">For ${typeName(d.type).toLowerCase()}, width, height and depth are enough.</p><div class="fields">${['w', 'h', 'd'].map((k, i) => `<div class="field"><label for="s-${k}">${['Width', 'Height', 'Depth'][i]}</label><div class="inp"><input id="s-${k}" name="${k}" type="number" inputmode="decimal" value="${d[k] || ''}"><span>cm</span></div></div>`).join('')}</div>` : `<p class="note">Lay it flat and measure in centimetres. Rough is fine; we measure again when it arrives.</p><div class="fields">${G.keys.map(([k, n, hint]) => `<div class="field"><label for="s-${k}">${n}</label><div class="inp"><input id="s-${k}" name="${k}" type="number" inputmode="decimal" value="${d[k] || ''}"><span>cm</span></div><small>${hint}</small></div>`).join('')}</div>`}
      <div class="field"><span class="lbl">Photos</span><small>Front, back, the label and any marks. They stay in your browser in this demo.</small><div class="photos" data-photos></div><span class="btn ghost file-btn">Add photos<input type="file" accept="image/*" multiple data-files aria-label="Add photos"></span></div></div>`; }
  if (s === 3) { const l = L(d.label); body = `<div class="form"><div class="panel"><h2 class="h3">Check and send</h2><table class="mtab plain"><tbody><tr><th>Label</th><td>${l ? esc(l.name) : 'Another label'}</td></tr><tr><th>Piece</th><td>${esc(typeName(d.type))}${d.season ? ', ' + esc(d.season) : ''}</td></tr><tr><th>Your grade</th><td>Grade ${esc(d.grade)}</td></tr><tr><th>Photos</th><td>${(d.photos || 0)} added</td></tr></tbody></table></div>${d.label === 'other' ? '<p class="note">We only buy from the eight labels we stock, so this one will likely be a no. You can still send it.</p>' : ''}</div>`; }
  return `<div class="wrap narrow">${head}<form data-sell novalidate>${body}<div class="acts">${s > 0 ? '<button class="btn ghost" type="button" data-sell-back>Back</button>' : ''}<button class="btn" type="submit">${s === 3 ? 'Send for an offer' : 'Continue'}</button></div></form></div><div class="gap"></div>`;
};

function notFound() { return `<div class="wrap narrow"><div class="ph"><h1 class="h1">Not here</h1><p class="lede">That page doesn't exist, or the piece has gone.</p><div class="acts"><a class="btn" href="#/shop">Shop the archive</a></div></div></div><div class="gap"></div>` }

/* ---------- router ----------
   route() navigates: new page, scroll to top (or back to where you were), entrance motion.
   refresh() re-renders the same page in place: scroll stays, no entrance motion. */
let curKey = '', cleanups = [], scrollFns = [];
const later = f => cleanups.push(f);
function teardown() { cleanups.forEach(f => { try { f() } catch (e) {} }); cleanups = []; scrollFns = [] }
function route() {
  const keep = route.keep; route.keep = false;
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, q] = raw.split('?');
  const [seg, arg] = path.split('/');
  const key = seg || 'home';
  const page = PAGES[key] ? key : 'nf';
  const prevKey = curKey; curKey = location.hash;
  const y = scrollY;
  const ys = sess.get('ys', {});
  if (prevKey && !keep) { ys[prevKey] = y; sess.set('ys', ys) }
  if (!keep && !['p', 'checkout'].includes(key)) sess.set('from', location.hash || '#/');
  const html = page === 'nf' ? notFound() : PAGES[key](key === 'shop' || key === 'fit' ? q : arg, q);
  const back = !keep && route.pop && ys[location.hash] != null;
  route.pop = false;
  const paint = () => {
    teardown();
    if (keep) app.classList.add('still');
    app.innerHTML = html;
    document.body.dataset.page = page;
    document.title = titleFor(key, arg);
    $$('[data-nav]').forEach(a => { if (a.dataset.nav === key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current') });
    wire(key, arg, q);
    if (keep) { $$('[data-rv]', app).forEach(e => e.classList.add('in')); scrollTo(0, y); requestAnimationFrame(() => requestAnimationFrame(() => app.classList.remove('still'))) }
    else { scrollTo(0, back ? ys[location.hash] : 0); if (prevKey) app.focus({ preventScroll: true }) }
    tick(true);
  };
  if (!keep && prevKey && !calm && document.startViewTransition) { const vt = document.startViewTransition(paint); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(pr => pr && pr.catch(() => {})) } else paint();
}
function refresh() { route.keep = true; route() }
function titleFor(k, a) {
  const p = k === 'p' && P(a), l = k === 'label' && L(a);
  const ed = k === 'edit' && EDITS.find(x => x.id === a);
  const t = p ? `${p.name}, ${L(p.label).name}` : l ? l.name : ed ? ed.name : { home: '', shop: 'The archive', labels: 'Labels', portraits: 'Portraits', fit: 'Your fit', sell: 'Sell to us', checkout: 'Checkout', orders: 'Your orders', order: 'Order', grades: 'Grades' }[k];
  return t ? `${t}, Ellwork` : 'Ellwork, archive clothing measured by hand';
}
addEventListener('popstate', () => { route.pop = true });
addEventListener('hashchange', route);

/* one scroll loop for the whole app; pages add to it and it is cleared on every navigation */
let ticking = false;
function tick(resized) { ticking = false; scrollFns.forEach(f => f(resized === true)); chrome() }
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(tick) } }, { passive: true });
let rsz; addEventListener('resize', () => { clearTimeout(rsz); rsz = setTimeout(() => tick(true), 120) });

/* reveals: big photos open from the bottom as they enter, once */
function reveals() {
  const els = $$('[data-rv]', app);
  if (calm || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -6% 0px' });
  els.forEach(e => io.observe(e)); later(() => io.disconnect());
}

/* scroll-scrubbed motion, one idea per section: label photos drift at two speeds, kind photos settle from a zoom,
   the sell photo opens out, the label page photo drifts. Writes transform and clip-path on each element directly. */
function scrubs() {
  if (calm) return;
  const labs = $$('.lab-panel figure', app), kinds = $$('.kind', app), sb = $('[data-sb]', app), lh = $('.lh-pic img', app), sold = $$('.sold-row', app);
  if (!labs.length && !kinds.length && !sb && !lh && !sold.length) return;
  const H = () => innerHeight;
  const f = () => {
    const h = H();
    labs.forEach((fig, i) => { const r = fig.getBoundingClientRect(); if (r.bottom < -100 || r.top > h + 100) return; const p = clamp((r.top + r.height / 2 - h / 2) / h, -1, 1); fig.firstElementChild.style.transform = `translateY(${(-p * (i % 2 ? 5.5 : 3)).toFixed(2)}%)` });
    kinds.forEach(k => { const r = k.getBoundingClientRect(); if (r.bottom < 0 || r.top > h) return; const p = clamp((h - r.top) / (h * .8), 0, 1); k.querySelector('img').style.transform = `scale(${(1.26 - .26 * p).toFixed(4)})` });
    if (sb) { const r = sb.getBoundingClientRect(); if (r.bottom > 0 && r.top < h + 50) { const k = 1 - clamp((h - r.top) / (h * .75), 0, 1); sb.style.clipPath = `inset(${(k * 12).toFixed(2)}% ${(k * 16).toFixed(2)}% round 16px)`; sb.firstElementChild.style.transform = `scale(${(1 + k * .22).toFixed(4)})` } }
    sold.forEach((row, i) => { const r = row.getBoundingClientRect(); if (r.bottom < 0 || r.top > h) return; const t = row.firstElementChild, span = Math.max(0, t.scrollWidth - row.clientWidth), p = clamp((h - r.top) / (h + r.height), 0, 1); t.style.transform = `translate3d(${(-span * (i % 2 ? 1 - p : p)).toFixed(1)}px,0,0)` });
    if (lh) { const r = lh.parentNode.getBoundingClientRect(); if (r.bottom > 0) { const p = clamp((r.top + r.height / 2 - h / 2) / h, -1, 1); lh.style.transform = `translateY(${(-p * 5).toFixed(2)}%) scale(1.12)` } }
  };
  scrollFns.push(f); f();
}
/* phones have no hover: the photo zoom and the label-name nudge happen to the item crossing the middle of the screen */
function nearOnTouch() {
  if (calm || matchMedia('(hover:hover) and (pointer:fine)').matches || !('IntersectionObserver' in window)) return;
  const els = $$('.lab-panel, .same-card, .jm-item, .kind, .lb-pics a, .lb-head, .cl-tiles .card, .grid .card, .drop, .edit, .st-piece, .sold-it', app);
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('near', e.isIntersecting)), { rootMargin: '-38% 0px -38% 0px' });
  els.forEach(e => io.observe(e)); later(() => io.disconnect());
}

/* ---------- wiring per page ---------- */
function wire(key, arg, q) {
  reveals();
  if (key === 'home') { wireHero(); wireMeasured(); wireClose(); wireJM(); wireStory(); wireSizes(); wireCheck(); wireArc(); wireCompare(); wireHow(); wireSay() }
  scrubs(); nearOnTouch();
  if (key === 'grades') wireHow();
  if (key === 'shop') wireShop(q);
  if (key === 'p') wireProduct(arg);
  if (key === 'fit') wireFit(q);
  if (key === 'checkout') wireCheckout();
  if (key === 'order') { const b = $('[data-next]'); if (b) b.onclick = () => { const o = orders.find(x => x.id === b.dataset.next); o.step = Math.min(4, o.step + 1); store.set('orders', orders); refresh() } }
  if (key === 'sell') wireSell();
  $$('[data-acc]').forEach(b => b.onclick = () => { const open = b.getAttribute('aria-expanded') === 'true'; b.setAttribute('aria-expanded', !open); b.nextElementSibling.hidden = open });
}

function wireHero() {
  const img = $('.hero-img'); if (!img || calm) return;
  const hero = $('.hero');
  scrollFns.push(() => { const y = scrollY, h = hero.offsetHeight; if (y > h) return; img.style.transform = `translate3d(0,${(y * .28).toFixed(1)}px,0) scale(1.04)` });
}

/* the bomber: the section pins and each scroll step draws one measurement */
function wireMeasured() {
  const s = $('[data-msr]'); if (!s) return;
  const groups = $$('.msr-svg g[data-i]', s), items = $$('.msr-list li', s);
  const lines = groups.map(g => { const l = g.querySelector('.ln'); const len = +l.dataset.len; l.style.strokeDasharray = len; return [l, len] });
  if (calm) { lines.forEach(([l]) => l.style.strokeDashoffset = 0); groups.forEach(g => g.classList.add('on')); items.forEach(li => li.classList.add('on')); return }
  scrollFns.push(() => {
    const r = s.getBoundingClientRect(), span = r.height - innerHeight;
    const p = span > 0 ? clamp(-r.top / span, 0, 1) : 1;
    const k = p * 4.6 + .15;
    lines.forEach(([l, len], i) => { const t = clamp((k - i) * 1.3, 0, 1); l.style.strokeDashoffset = (len * (1 - t)).toFixed(1); groups[i].classList.toggle('on', t >= 1) });
    const act = clamp(Math.floor(k), 0, 3);
    items.forEach((li, i) => { li.classList.toggle('on', k > i + .4); li.classList.toggle('now', i === act && k > i + .4) });
  });
}

/* one label, up close: tabs swap the big photo and the four pieces */
function wireClose() {
  const tabs = $$('[data-ctab]'), panel = $('[data-cpanel]'); if (!panel) return;
  const pick = t => {
    if (t.getAttribute('aria-selected') === 'true') return;
    tabs.forEach(x => { x.setAttribute('aria-selected', x === t); x.tabIndex = x === t ? 0 : -1 });
    panel.setAttribute('aria-label', t.textContent);
    panel.innerHTML = closePanel(t.dataset.ctab);
    if (!calm) {
      panel.querySelector('.cl-big').animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 760, easing: SETTLE });
      $$('.cl-name, .cl-meta, .cl-note, .cl-tiles > *', panel).forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 60 + i * 55, easing: SETTLE, fill: 'backwards' }));
    }
  };
  tabs.forEach((t, i) => {
    t.onclick = () => pick(t);
    t.onkeydown = e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); pick(n); n.scrollIntoView({ block: 'nearest', inline: 'nearest' }) };
  });
}

/* just measured: a tape line runs through the pieces and draws itself as you scroll */
/* day by day: tabs switch the day; the big day name rolls, the pieces slide in from the side of time they come from */
function wireJM() {
  const sec = $('[data-jm]'); if (!sec) return;
  const field = $('[data-jm-field]', sec), list = $('[data-jm-list]', sec), path = $('.jm-line path', sec), svg = $('.jm-line', sec), nameEl = $('[data-day-name]', sec), more = $('[data-day-more]', sec);
  let len = 0, cur = DAYS[0];
  const build = () => {
    const fr = field.getBoundingClientRect();
    const pts = $$('.jm-item figure', list).map(f => { const r = f.getBoundingClientRect(); return [r.left - fr.left + r.width / 2, r.top - fr.top + r.height * .5] });
    svg.setAttribute('viewBox', `0 0 ${fr.width.toFixed(0)} ${fr.height.toFixed(0)}`);
    if (pts.length < 2) { path.setAttribute('d', ''); len = 0; return }
    let d = `M${(pts[0][0] - fr.width * .2).toFixed(1)} ${(pts[0][1] - 120).toFixed(1)} Q${pts[0][0].toFixed(1)} ${(pts[0][1] - 120).toFixed(1)} ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], my = (ay + by) / 2; d += ` C${ax.toFixed(1)} ${my.toFixed(1)} ${bx.toFixed(1)} ${my.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}` }
    path.setAttribute('d', d); len = path.getTotalLength(); path.style.strokeDasharray = len;
  };
  const draw = resized => {
    if (resized) build();
    if (calm) { path.style.strokeDashoffset = 0; return }
    const r = field.getBoundingClientRect(); const p = clamp((innerHeight * .85 - r.top) / (r.height + innerHeight * .1), 0, 1);
    path.style.strokeDashoffset = (len * (1 - p)).toFixed(1);
  };
  build(); scrollFns.push(draw);
  const onImgs = () => $$('img', list).forEach(i => i.complete || i.addEventListener('load', () => draw(true), { once: true }));
  onImgs();
  $$('[data-day]', sec).forEach(b => b.onclick = () => {
    const n = +b.dataset.day; if (n === cur) return;
    const dir = n > cur ? 1 : -1; cur = n;
    $$('[data-day]', sec).forEach(x => x.setAttribute('aria-pressed', x === b));
    const txt = `${dayName(n)}, ${dayPieces(n).length} pieces`;
    if (calm) nameEl.textContent = txt;
    else {
      nameEl.getAnimations().forEach(a => a.cancel());
      nameEl.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-105%)', opacity: 0 }], { duration: 220, easing: 'cubic-bezier(.4,0,1,1)' }).onfinish = () => {
        nameEl.textContent = txt;
        nameEl.animate([{ transform: 'translateY(105%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: SETTLE });
      };
    }
    list.innerHTML = dayList(n); more.textContent = dayMore(n); more.hidden = !more.textContent;
    build(); draw(); onImgs();
    if (!calm) $$('.jm-item', list).forEach((el, i) => el.animate([{ opacity: 0, transform: `translateX(${dir * 72}px)` }, { opacity: 1, transform: 'none' }], { duration: 640, delay: i * 55, easing: SETTLE, fill: 'backwards' }));
  });
}

/* a closet: the pieces start tucked behind the portrait and deal out to their places as the section scrolls up */
function wireStory() {
  const sec = $('[data-story]'); if (!sec || calm) return;
  const por = $('.st-por', sec), grid = $('.st-pieces', sec), cards = $$('.st-piece', sec);
  let vec = [];
  const measure = () => {
    cards.forEach(c => c.style.transform = '');
    /* wide: the stack starts on the portrait beside the grid; phones: it starts at the top of the grid, so nothing crosses the text above */
    const wide = innerWidth >= 900, pr = (wide ? por : grid).getBoundingClientRect(), cx = pr.left + pr.width / 2, cy = wide ? pr.top + pr.height * .45 : pr.top + Math.min(pr.height * .2, 160);
    vec = cards.map((c, i) => { const r = c.getBoundingClientRect(); return [cx - (r.left + r.width / 2), cy - (r.top + r.height / 2), (i % 2 ? 1 : -1) * (6 + i * 3)] });
  };
  const f = resized => {
    if (resized || !vec.length) measure();
    const h = innerHeight, wide = innerWidth >= 900, r = (wide ? sec : grid).getBoundingClientRect();
    if (r.bottom < 0 || r.top > h) return;
    const p = wide ? clamp((h * .9 - r.top) / (h * .8), 0, 1) : clamp((h * 1.05 - r.top) / (h * .7), 0, 1);
    cards.forEach((c, i) => { const q = clamp(p * 1.25 - i * .06, 0, 1), k = 1 - (1 - q) * (1 - q) * (1 - q), [dx, dy, rot] = vec[i]; c.style.transform = k >= 1 ? '' : `translate(${(dx * (1 - k)).toFixed(1)}px,${(dy * (1 - k)).toFixed(1)}px) rotate(${(rot * (1 - k)).toFixed(2)}deg) scale(${(.72 + .28 * k).toFixed(3)})` });
  };
  scrollFns.push(f); f(true);
}

/* sizing: every dot starts on the middle of the scale, then slides out to its true chest measurement */
function wireSizes() {
  const sz = $('[data-sz]'); if (!sz) return;
  const you = $('.sz-you', sz);
  if (calm || !('IntersectionObserver' in window)) { sz.classList.add('in'); return }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.disconnect(); sz.classList.add('in');
    $$('.sz-row:not(.sz-axis):not(.sz-you-row)', sz).forEach((row, ri) => {
      const line = $('.sz-line', row), lr = line.getBoundingClientRect(), mid = lr.left + lr.width / 2;
      $$('.sz-dot', row).forEach((d, di) => { const r = d.getBoundingClientRect(); d.animate([{ transform: `translateX(${(mid - (r.left + r.width / 2)).toFixed(1)}px) scale(.6)`, opacity: 0 }, { transform: `translateX(${(mid - (r.left + r.width / 2)).toFixed(1)}px) scale(1)`, opacity: 1, offset: .25 }, { transform: 'none', opacity: 1 }], { duration: 1100, delay: 120 + ri * 70 + di * 25, easing: SETTLE, fill: 'backwards' }) });
    });
    if (you) you.animate([{ transform: 'scaleY(0)' }, { transform: 'none' }], { duration: 900, delay: 900, easing: SETTLE, fill: 'backwards' });
  }), { rootMargin: '0px 0px -20% 0px' });
  io.observe(sz); later(() => io.disconnect());
}

/* checks: a round lens glides between the points on the jacket and shows each one at 2.6 times */
function wireCheck() {
  const fig = $('[data-chk]'); if (!fig) return;
  const lens = $('.chk-lens', fig), li = $('img', lens), [W, H] = DIM.p06, Z = 2.6;
  const btns = $$('[data-pt]', fig.closest('section'));
  let cur = 0;
  const place = () => {
    const fw = fig.clientWidth, fh = fig.clientHeight, D = Math.round(Math.min(fw, fh) * .42), c = CHECKS[cur];
    const x = c.x / W * fw, y = c.y / H * fh;
    lens.style.width = lens.style.height = D + 'px';
    li.style.width = (fw * Z).toFixed(0) + 'px';
    lens.style.transform = `translate(${(clamp(x, D / 2, fw - D / 2) - D / 2).toFixed(1)}px,${(clamp(y, D / 2, fh - D / 2) - D / 2).toFixed(1)}px)`;
    const lx = clamp(x, D / 2, fw - D / 2) - D / 2, ly = clamp(y, D / 2, fh - D / 2) - D / 2;
    li.style.transform = `translate(${(D / 2 - x * Z + (x - lx - D / 2)).toFixed(1)}px,${(D / 2 - y * Z + (y - ly - D / 2)).toFixed(1)}px)`;
    btns.forEach(b => { const on = +b.dataset.pt === cur; if (b.classList.contains('chk-pt')) b.classList.toggle('on', on); else b.setAttribute('aria-pressed', on) });
  };
  btns.forEach(b => b.onclick = () => { cur = +b.dataset.pt; place() });
  place(); scrollFns.push(r => r && place());
  const im = $('img', fig); if (im && !im.complete) im.addEventListener('load', place, { once: true });
}

/* portraits on an arc: drag, swipe, arrows or keys; nothing moves on its own */
function wireArc() {
  const el = $('[data-arc]'); if (!el) return;
  const cards = $$('.arc-card', el), n = cards.length, cap = $('[data-arc-cap]');
  let pos = Math.min(2, n - 1), target = pos, raf = 0, drag = null, moved = false, shown = -1, G;
  let fan = calm ? 1 : 0; /* cards start stacked and fan out along the arc the first time it is seen */
  /* where a card's inner edge sits, and how low its outer corner drops, at a given angle */
  const innerX = a => (G.R - G.ch) * Math.sin(Math.abs(a)) - G.cw / 2 * Math.cos(a);
  const lowY = a => G.cw / 2 * Math.sin(Math.abs(a)) + (G.ch - G.R) * Math.cos(a) + G.R;
  const geo = () => {
    const w = innerWidth, cw = cards[0].offsetWidth, ch = cards[0].offsetHeight;
    /* a flatter arc on wide screens, so the outer cards don't sink as far */
    const R = w < 700 ? 1300 : Math.max(2200, w * 2.6);
    G = { R, cw, ch, step: (cw + (w < 700 ? 14 : 24)) / (R - ch), lim: w / 2 - (w < 700 ? 14 : cw * .45) };
    cards.forEach(c => c.style.transformOrigin = `50% ${R}px`);
    /* cards are shown only while enough of them is on screen; the strip is tall enough for the lowest shown corner, so the caption below is never covered */
    let low = ch;
    for (let d = 0; d <= 4; d += .02) { const a = d * G.step; if (innerX(a) > G.lim) break; low = Math.max(low, lowY(a)) }
    el.style.height = Math.ceil(16 + low + (w < 700 ? 24 : 32)) + 'px';
  };
  const paint = () => {
    cards.forEach((c, i) => {
      const d = i - pos, a = d * G.step * fan, ad = Math.abs(d);
      c.style.transform = `translateX(-50%) rotate(${a.toFixed(4)}rad)`;
      /* a card is either wholly shown or hidden (CSS fades between), never left half-faded */
      const op = ad > 3.5 || innerX(a) > G.lim ? 0 : 1;
      c.style.opacity = op;
      c.style.visibility = op ? '' : 'hidden';
      c.style.zIndex = 50 - Math.round(ad * 5);
      c.classList.toggle('now', Math.round(pos) === i);
      c.inert = !op;
    });
    const i = clamp(Math.round(pos), 0, n - 1);
    if (i !== shown) { shown = i; const x = PEOPLE[i], p = x.piece && P(x.piece); cap.innerHTML = `<b>${esc(x.name)}</b>, ${esc(x.where)}. ${p ? `Wearing the <a href="#/p/${p.id}">${esc(p.name.toLowerCase())}</a>, ${isSold(p.id) ? 'sold' : money(p.price)}.` : 'In their own clothes.'}`; $('[data-arc-prev]').disabled = i === 0; $('[data-arc-next]').disabled = i === n - 1 }
  };
  const loop = () => { const dp = target - pos; if (Math.abs(dp) < .002) { pos = target; paint(); raf = 0; return } pos += dp * .13; paint(); raf = requestAnimationFrame(loop) };
  const go = t => { target = clamp(t, 0, n - 1); if (calm) { pos = target; paint() } else if (!raf) raf = requestAnimationFrame(loop) };
  geo(); paint();
  scrollFns.push(resized => { if (resized) { geo(); paint() } });
  if (!calm && 'IntersectionObserver' in window) {
    const fio = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; fio.disconnect(); const t0 = performance.now(), D = 1300;
      const f = now => { const k = Math.min(1, (now - t0) / D); fan = 1 - Math.pow(1 - k, 4); paint(); if (k < 1) requestAnimationFrame(f) }; requestAnimationFrame(f) }, { threshold: .35 });
    fio.observe(el); later(() => fio.disconnect());
  }
  later(() => cancelAnimationFrame(raf));
  el.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, p: pos, lx: e.clientX, lt: performance.now(), v: 0 }; moved = false });
  el.addEventListener('pointermove', e => {
    if (!drag) return; const dx = e.clientX - drag.x;
    if (!moved && Math.abs(dx) > 8) { moved = true; try { el.setPointerCapture(e.pointerId) } catch (er) {} el.classList.add('dragging'); cancelAnimationFrame(raf); raf = 0 }
    if (!moved) return;
    const now = performance.now(); drag.v = (e.clientX - drag.lx) / Math.max(1, now - drag.lt); drag.lx = e.clientX; drag.lt = now;
    pos = target = clamp(drag.p - dx / (G.step * G.R), -.4, n - .6); paint();
  });
  const end = () => { if (!drag) return; if (moved) { el.classList.remove('dragging'); go(Math.round(pos - drag.v * 6 / (G.step * G.R) * 40)) } drag = null };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  el.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; return } const c = e.target.closest('.arc-card'); if (c && !c.classList.contains('now')) { e.preventDefault(); go(+c.dataset.i) } }, true);
  el.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(Math.round(target) + 1) } if (e.key === 'ArrowLeft') { e.preventDefault(); go(Math.round(target) - 1) } });
  el.addEventListener('focusin', e => { const c = e.target.closest('.arc-card'); if (c) go(+c.dataset.i) });
  $('[data-arc-prev]').onclick = () => go(Math.round(target) - 1);
  $('[data-arc-next]').onclick = () => go(Math.round(target) + 1);
}

/* compare: big steppers, the closest piece drawn under your jacket, matches as full cards */
function wireCompare() {
  const box = $('[data-cmp]'); if (!box) return;
  const read = () => { const o = {}; $$('input[data-k]', box).forEach(i => o[i.dataset.k] = parseFloat(i.value)); return o };
  const ok = m => Object.values(m).every(v => v > 0);
  const paint = () => {
    const m = read(), fig = $('[data-cmp-fig]'), say = $('[data-cmp-say]'), out = $('[data-cmp-m]'), nh = $('[data-cmp-n]');
    if (!ok(m)) { say.textContent = 'Fill in all four to compare.'; return }
    const tops = PIECES.filter(p => groupOf(p.type) === 'top' && !isSold(p.id));
    const near = tops.slice().sort((a, b) => (Math.abs(a.m.chest - m.chest) + Math.abs(a.m.shoulder - m.shoulder)) - (Math.abs(b.m.chest - m.chest) + Math.abs(b.m.shoulder - m.shoulder)))[0];
    const hits = tops.filter(p => fitsLike(p, m));
    fig.innerHTML = diagram(near, m, true);
    say.innerHTML = `Closest: the <a href="#/p/${near.id}">${esc(L(near.label).name)} ${esc(near.name.toLowerCase())}</a>. ${diffWords('chest', near.m.chest - m.chest)}, ${diffWords('shoulder', near.m.shoulder - m.shoulder).replace(/^S/, 's')}.`;
    nh.textContent = hits.length ? `${hits.length} ${hits.length === 1 ? 'piece' : 'pieces'} within 2 cm on chest and shoulder` : 'Nothing within 2 cm yet. Try a centimetre either way.';
    out.innerHTML = hits.slice(0, 4).map(p => card(p)).join('');
  };
  box.addEventListener('click', e => { const b = e.target.closest('[data-step]'); if (!b) return; const i = $(`#m-${b.dataset.k}`); i.value = Math.max(20, (parseFloat(i.value) || 0) + +b.dataset.step); paint() });
  box.addEventListener('input', paint); paint();
  $('[data-cmp-save]').onclick = () => { const m = read(); if (!ok(m)) return; fit.top = m; store.set('fit', fit); toast('Saved as your fit') };
  $('[data-cmp-shop]').onclick = () => { const m = read(); if (ok(m)) { fit.top = m; store.set('fit', fit) } };
}

/* how a piece gets here: the photo beside the steps changes as each step reaches the middle */
function wireHow() {
  const steps = $$('[data-hs]'), pics = $$('[data-hp]'); if (!steps.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const i = +e.target.dataset.hs; steps.forEach(s => s.classList.toggle('on', +s.dataset.hs === i)); pics.forEach(p => p.classList.toggle('on', +p.dataset.hp === i)) }), { rootMargin: '-45% 0px -45% 0px' });
  steps.forEach(s => io.observe(s)); later(() => io.disconnect());
  steps[0].classList.add('on');
}

/* the statement: words light up as it passes through the screen */
function wireSay() {
  const s = $('[data-say]'); if (!s) return;
  const w = $$('span', s);
  if (calm) { w.forEach(x => x.classList.add('lit')); return }
  scrollFns.push(() => { const r = s.getBoundingClientRect(); const p = clamp((innerHeight * .8 - r.top) / (innerHeight * .55), 0, 1); w.forEach((x, i) => x.classList.toggle('lit', p * w.length > i + .2)) });
}

function wireShop(q0) {
  const f = parseQ(q0);
  const res = $('[data-results]');
  const paint = () => {
    res.innerHTML = shopResults(f);
    $$('[data-f]').forEach(b => b.setAttribute('aria-pressed', (f[b.dataset.f] || '') === b.dataset.v));
    $('[data-fit]').setAttribute('aria-pressed', f.fit === '1');
    $$('[data-sel]').forEach(s => s.value = f[s.dataset.sel] || '');
  };
  const set = (k, v) => { f[k] = v; const h = '#/shop' + toQ(f); history.replaceState(history.state, '', h); curKey = h; sess.set('from', h); paint() };
  paint();
  $$('[data-f]').forEach(b => b.onclick = () => set(b.dataset.f, b.dataset.v));
  $$('[data-sel]').forEach(s => s.onchange = () => set(s.dataset.sel, s.value));
  $('[data-fit]').onclick = () => set('fit', f.fit === '1' ? '' : '1');
  $$('[data-view]').forEach(b => b.onclick = () => {
    if ((f.view || '') === b.dataset.view) return;
    const dir = b.dataset.view ? 1 : -1; set('view', b.dataset.view);
    $$('[data-view]').forEach(x => x.setAttribute('aria-pressed', x === b));
    if (!calm) $$('.grid .card figure img', res).slice(0, 16).forEach((im, i) => im.animate([{ clipPath: dir > 0 ? 'circle(0% at 50% 40%)' : 'inset(0 0 0 100%)' }, { clipPath: dir > 0 ? 'circle(75% at 50% 40%)' : 'inset(0 0 0 0)' }], { duration: 700, delay: i * 35, easing: SETTLE, fill: 'backwards' }));
  });
  res.onclick = e => { if (e.target.closest('[data-try]')) { fit.top = { ...GROUPS.top.sample }; store.set('fit', fit); toast('Using an example jacket. Change it in Your fit.'); paint() } };
}

function wireProduct(id) {
  const p = P(id); if (!p) return;
  const add = $('[data-add]');
  if (add) add.onclick = () => { if (!bag.includes(id)) bag.push(id); saveBag(); toast('Added to your bag'); refresh(); openBag() };
  const hb = $('[data-hold]');
  if (hb) hb.onclick = () => { hold = { id, until: Date.now() + 864e5 }; store.set('hold', hold); toast('Held for you for 24 hours'); refresh() };
  const rel = $('[data-release]');
  if (rel) rel.onclick = () => { hold = null; store.set('hold', null); toast('Hold released'); refresh() };
  const al = $('[data-al]');
  if (al) { al.oninput = () => $('[data-al-v]').textContent = money(al.value); $('[data-alert-set]').onclick = () => { alerts[id] = +al.value; store.set('alerts', alerts); toast(`Alert set at ${money(al.value)}`); refresh() } }
  const off = $('[data-alert-off]');
  if (off) off.onclick = () => { delete alerts[id]; store.set('alerts', alerts); refresh() };
}

function wireFit(q) {
  const g = GROUPS[parseQ(q).g] ? parseQ(q).g : 'top', G = GROUPS[g];
  $$('[data-g]').forEach(b => b.onclick = () => { const h = '#/fit' + toQ({ g: b.dataset.g === 'top' ? '' : b.dataset.g }); history.replaceState(history.state, '', h); refresh() });
  const form = $('[data-fitform]');
  const live = () => { const box = $('[data-fit-fig]'); if (!box) return; const m = {}; let all = true; G.keys.forEach(([k]) => { const v = parseFloat(form.querySelector(`[name="${k}"]`).value); if (v > 0) m[k] = v; else all = false }); if (all) box.innerHTML = diagram({ type: g === 'top' ? 'outerwear' : 'trousers', m }) };
  form.addEventListener('input', live);
  $('[data-example]').onclick = () => { G.keys.forEach(([k]) => form.querySelector(`[name="${k}"]`).value = G.sample[k]); live() };
  const clr = $('[data-clear]'); if (clr) clr.onclick = () => { delete fit[g]; store.set('fit', fit); refresh() };
  form.onsubmit = e => {
    e.preventDefault(); let good = true; const o = {};
    G.keys.forEach(([k, n]) => { const i = form.querySelector(`[name="${k}"]`), v = parseFloat(i.value), lo = +i.min, hi = +i.max, err = $(`[data-err="${k}"]`, form);
      const bad = !(v >= lo && v <= hi); i.closest('.inp').classList.toggle('bad', bad); err.textContent = bad ? (i.value ? `Between ${lo} and ${hi} cm` : `Add the ${n.toLowerCase()}`) : ''; if (bad) good = false; else o[k] = v });
    if (!good) { form.querySelector('.bad input').focus(); return }
    fit[g] = o; store.set('fit', fit); toast('Your fit is saved');
    $('[data-fit-out]').innerHTML = fitSummary(g);
    $$('[data-g] .sv').forEach(sv => sv.textContent = fit[sv.parentNode.dataset.g] ? ' (saved)' : '');
  };
}

function wireCheckout() {
  const form = $('[data-co]'); if (!form) return;
  const save = () => { const d = Object.fromEntries(new FormData(form)); sess.set('co', d); $('[data-co-sum]').innerHTML = coSum(bag.map(P).filter(p => p && !isSold(p.id)), d.speed) };
  form.oninput = save; form.onchange = save;
  form.onsubmit = e => {
    e.preventDefault(); let first = null;
    const rules = { name: v => v.trim().length > 1 || 'Add your name', email: v => /^\S+@\S+\.\S+$/.test(v) || 'Add an email like name@example.com', addr: v => v.trim().length > 3 || 'Add your street address', city: v => v.trim().length > 1 || 'Add your city', post: v => v.trim().length > 2 || 'Add your postcode' };
    Object.entries(rules).forEach(([k, fn]) => { const i = form.elements[k], r = fn(i.value), err = $(`[data-err="${k}"]`, form); const bad = r !== true; i.closest('.inp').classList.toggle('bad', bad); err.textContent = bad ? r : ''; if (bad && !first) first = i });
    if (first) { first.focus(); return }
    const items = bag.filter(id => !isSold(id));
    const id = 'EW' + String(Date.now()).slice(-6);
    orders.push({ id, items, at: Date.now(), step: 0 }); store.set('orders', orders);
    if (hold && items.includes(hold.id)) { hold = null; store.set('hold', null) }
    bag = []; saveBag(); sess.set('co', {});
    location.hash = '#/order/' + id;
  };
}

function wireSell() {
  const d = sess.get('sell', { step: 0 });
  const save = () => sess.set('sell', d);
  const nb = $('[data-sell-new]'); if (nb) { nb.onclick = () => { sess.set('sell', { step: 0 }); route() }; return }
  const form = $('[data-sell]'); if (!form) return;
  $$('[data-stype]').forEach(b => b.onclick = () => { d.type = b.dataset.stype; save(); $$('[data-stype]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('[data-err="type"]').textContent = '' });
  form.oninput = () => { $$('input[name],select[name],textarea[name]', form).forEach(i => { if (i.type === 'radio') { if (i.checked) d[i.name] = i.value } else if (i.type !== 'file') d[i.name] = i.value }); save() };
  const files = $('[data-files]');
  if (files) files.onchange = () => { const box = $('[data-photos]'); [...files.files].slice(0, 8).forEach(f => { const u = URL.createObjectURL(f); box.insertAdjacentHTML('beforeend', `<img src="${u}" alt="Your photo">`) }); d.photos = $$('img', box).length; save() };
  const back = $('[data-sell-back]'); if (back) back.onclick = () => { d.step = Math.max(0, d.step - 1); save(); route() };
  form.onsubmit = e => {
    e.preventDefault(); form.oninput();
    if (d.step === 0) { let good = true; if (!d.label) { $('[data-err="label"]').textContent = 'Choose the label'; good = false } if (!d.type) { $('[data-err="type"]').textContent = 'Choose what kind of piece it is'; good = false } if (!good) return }
    if (d.step === 1 && !d.grade) { $('[data-err="grade"]').textContent = 'Choose the grade closest to it'; return }
    d.step = (d.step || 0) + 1; save(); route();
  };
}

/* ---------- global ---------- */
const bagDlg = $('#bag'), menuDlg = $('#menu'), topBar = $('[data-top]');
const tapeIn = $('[data-tape]');
/* footer tape: a cm rule that slides as you scroll the page */
const TAPE_CM = 300, CMPX = 14;
if (tapeIn) {
  let t = '';
  for (let i = 0; i <= TAPE_CM; i++) { const x = i * CMPX, h = i % 10 === 0 ? 26 : i % 5 === 0 ? 18 : 11; t += `<path d="M${x} 0V${h}"/>`; if (i % 10 === 0 && i) t += `<text x="${x + 4}" y="44">${i}</text>` }
  tapeIn.innerHTML = `<svg width="${TAPE_CM * CMPX + 2}" height="56" viewBox="0 0 ${TAPE_CM * CMPX + 2} 56">${t}</svg>`;
}
function chrome() {
  const y = scrollY;
  topBar.classList.toggle('scrolled', y > 8);
  const hero = document.body.dataset.page === 'home' && $('.hero', app);
  topBar.classList.toggle('over', !!hero && y < hero.offsetHeight - 70);
  if (tapeIn && !calm) { const max = document.documentElement.scrollHeight - innerHeight; const p = max > 0 ? y / max : 0; tapeIn.style.transform = `translate3d(${(-p * (TAPE_CM * CMPX - innerWidth) * .6).toFixed(1)}px,0,0)` }
}
function openBag() { paintBag(); if (!bagDlg.open) bagDlg.showModal() }
document.addEventListener('click', e => {
  if (e.target.closest('[data-bag-open]')) { e.preventDefault(); openBag() }
  const rm = e.target.closest('[data-rm]'); if (rm) { bag = bag.filter(x => x !== rm.dataset.rm); saveBag(); if (curKey.startsWith('#/p/') || curKey.startsWith('#/checkout')) refresh() }
  if (e.target.closest('[data-close]')) { const d = e.target.closest('dialog'); if (d) d.close() }
  if (e.target.closest('[data-menu-open]')) { menuDlg.showModal(); $('[data-menu-open]').setAttribute('aria-expanded', 'true') }
  if (e.target.matches('dialog')) e.target.close();
  if (e.target.closest('.menu-nav a')) menuDlg.close();
  if (e.target.closest('[data-totop]')) { e.preventDefault(); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); $('.mark').focus({ preventScroll: true }) }
});
menuDlg.addEventListener('close', () => $('[data-menu-open]').setAttribute('aria-expanded', 'false'));
setInterval(() => $$('[data-left]').forEach(el => { const t = +el.dataset.left; if (t <= Date.now()) refresh(); else el.textContent = left(t) }), 30000);

paintBag();
route();
})();
