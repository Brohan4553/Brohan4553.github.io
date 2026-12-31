'use strict';
/* Drop: a plain clothing store where clothes and shoes say which size to take, and a wrong size is swapped before it comes back.
   Everything is local: the bag, your sizes, orders and swaps live in localStorage. Pieces, stock and cuts are samples. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const eur = n => '€' + Number(n).toLocaleString('en-GB');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const main = $('#main'), live = $('#live');
const KEY = 'drop-store-2';
const S = Object.assign({ bag: [], profile: { size: '', pref: 'regular', shoe: '' }, history: [], orders: [], seq: 1 }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } })());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch { } };
const by = id => PRODUCTS.find(p => p.id === id);
const DN = { women: 'Women', men: 'Men', kids: 'Children', unisex: 'Unisex', all: 'Everything' };
const CN = id => (CATS.find(c => c[0] === id) || [, ''])[1];
const LET = ['XS', 'S', 'M', 'L', 'XL'], SHOE = ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45'];
const PREF = { close: ['Close', 'Sits near the body'], regular: ['Regular', 'Room to move, nothing extra'], relaxed: ['Relaxed', 'Loose, with room to layer'] };
const CUT = { small: 'Cut on the small side', true: 'True to size', roomy: 'Cut roomy' };
const SHIFT = { small: { close: 0, regular: 1, relaxed: 1 }, true: { close: 0, regular: 0, relaxed: 1 }, roomy: { close: -1, regular: -1, relaxed: 0 } };
const GROUP = p => p.kind === 'shoes' ? 'shoes' : p.cat;
const ICON = {
  chev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>', down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>', x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>', swap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h12l-3.5-3.5M19 15H7l3.5 3.5"/></svg>'
};
const pic = (p, small) => `img/${small && p.sm ? p.sm : p.img}.webp`;
const sizesOf = p => p.sizes.map(s => s[0]);
const stockOf = (p, z) => (p.sizes.find(s => s[0] === z) || [, 0])[1];
const plural = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`;
const say = t => { live.textContent = ''; setTimeout(() => live.textContent = t, 30) };
function toast(t) { const el = $('[data-toast]'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2800) }

/* ---------- size advice: one recommendation, with the reason in words */
const scaleOf = p => p.kind === 'shoes' ? SHOE : LET;
const usualOf = p => p.kind === 'shoes' ? S.profile.shoe : S.profile.size;
const prefOf = p => p.kind === 'shoes' ? 'regular' : S.profile.pref;
const cutShift = p => p.kind === 'shoes' ? (p.cut === 'small' ? 1 : 0) : SHIFT[p.cut][prefOf(p)];
/* a swap teaches something only if the buyer took our size, or went the way the lesson points */
function lessonApplies(h) { const q = by(h.id); if (!q || !q.cut || h.verdict === 'other') return false; const u = usualOf(q); if (!u) return false;
  const sc = scaleOf(q), base = sc.indexOf(u) + cutShift(q), bought = sc.indexOf(h.size); return h.verdict === 'small' ? bought >= base : bought <= base }
const baseSize = h => { const q = by(h.id), sc = scaleOf(q), u = usualOf(q); return u ? sc[sc.indexOf(u) + cutShift(q)] || '' : '' };
function lastLesson(p) { const g = GROUP(p); return [...S.history].reverse().find(h => h.group === g && lessonApplies(h)) }
function advice(p) {
  if (p.kind === 'one') return { state: 'none', text: 'One size, so there is nothing to choose.' };
  if (p.kind === 'kids') return { state: 'none', text: p.cat === 'shoes' ? 'Children’s shoes go by EU size. Measure the foot standing up and add a thumb’s width for growing.' : 'Children’s sizes go by age. Between two sizes, take the bigger one: there is room to grow.' };
  if (p.kind === 'other') return { state: 'none', text: p.cat === 'jewellery' ? 'Ring sizes and chain lengths are in the size guide, with a way to measure at home.' : 'Two sizes. The guide says which head size each one fits.' };
  const shoes = p.kind === 'shoes', scale = scaleOf(p), usual = usualOf(p);
  if (!usual) return { state: 'need', shoes };
  const pref = prefOf(p), lesson = lastLesson(p), why = [];
  let shift = cutShift(p);
  if (shoes) why.push(p.cut === 'small' ? `These are cut small, so go one up from your usual ${usual}.` : 'These are true to size.');
  else {
    const c = p.cut === 'small' ? 'It’s cut on the small side' : p.cut === 'roomy' ? 'It’s cut roomy' : 'It’s true to size';
    if (shift === 0 && p.cut === 'true') why.push(pref === 'close' ? 'It’s true to size, and close-fitting pieces are cut that way already.' : 'It’s true to size.');
    else if (shift === 0) why.push(`${c}, which gives the ${PREF[pref][0].toLowerCase()} fit you like.`);
    else if (shift > 0) why.push(p.cut === 'true' ? `It’s true to size, so one up gives the relaxed fit you like.` : `${c}, so go one up from your usual ${usual}.`);
    else why.push(`${c}, so one down from your usual ${usual} gives the ${PREF[pref][0].toLowerCase()} fit you like.`);
  }
  if (lesson) { shift += lesson.verdict === 'small' ? 1 : -1; why.push(`One size ${lesson.verdict === 'small' ? 'up' : 'down'} from that, because the ${lesson.name} in ${lesson.size} was too ${lesson.verdict} for you.`) }
  const t = scale.indexOf(usual) + shift, want = scale[t], have = sizesOf(p), base = { usual, why, lesson };
  if (!want || !have.includes(want)) {
    const lo = have[0], hi = have.at(-1), name = want || (t < 0 ? `smaller than ${scale[0]}` : `bigger than ${scale.at(-1)}`);
    const text = t > scale.indexOf(hi) ? `This piece stops at ${hi}, so it won’t fit the way you like. We won’t suggest a size just to make a sale.` : t < scale.indexOf(lo) ? `This piece starts at ${lo}, so it won’t fit the way you like. We won’t suggest a size just to make a sale.` : `${want} isn’t made in this piece, and the sizes either side fit differently. The size guide has the foot lengths.`;
    return { state: 'range', ...base, want: name, text };
  }
  if (!stockOf(p, want)) return { state: 'sold', size: want, ...base, text: `${want} is sold out in this piece. We won’t suggest a size that won’t fit just to make a sale.` };
  return { state: 'ok', size: want, ...base };
}
const advHTML = (p, a) => {
  if (a.state === 'none') return `<div class="adv quiet"><p>${esc(a.text)}</p></div>`;
  if (a.state === 'need') return `<div class="adv need"><p class="adv-h">Which size?</p><p>Tell us your usual ${a.shoes ? 'shoe size' : 'size'} once, and every coat, top and pair of shoes will say which size to take.</p>
    <div class="chips" role="group" aria-label="Your usual ${a.shoes ? 'shoe size' : 'size'}">${(a.shoes ? SHOE : LET).map(z => `<button type="button" class="chip" data-usual="${z}" data-k="${a.shoes ? 'shoe' : 'size'}">${z}</button>`).join('')}</div></div>`;
  const how = p.kind === 'shoes' ? `your usual ${a.usual}` : `your usual ${a.usual} and a ${PREF[S.profile.pref][0].toLowerCase()} fit`;
  if (a.state === 'range') return `<div class="adv sold"><p class="adv-h">Your size here would be ${esc(a.want)}</p><p>${esc(a.text)}</p><p class="adv-f">Based on ${esc(how)}. <a href="#/fit">Change</a></p></div>`;
  if (a.state === 'sold') return `<div class="adv sold"><p class="adv-h">${esc(a.size)} would be your size</p><p>${esc(a.text)}</p><p class="adv-f">Based on ${esc(how)}. <a href="#/fit">Change</a></p></div>`;
  return `<div class="adv ok"><p class="adv-h">Take <b>${esc(a.size)}</b></p>${a.why.map(w => `<p>${esc(w)}</p>`).join('')}<p class="adv-f">Based on ${esc(how)}. <a href="#/fit">Change</a></p></div>`;
};

/* ---------- pieces */
const IMG = (p, small, cls = '', lazy = true) => `<img class="${cls}" src="${pic(p, small)}" alt="${esc(p.alt)}" width="${p.wh[0]}" height="${p.wh[1]}" ${lazy ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async" style="object-position:${p.op}">`;
const sizeLine = p => p.kind === 'one' ? 'One size' : p.kind === 'kids' ? (p.cat === 'shoes' ? `EU ${p.sizes[0][0]} to ${p.sizes.at(-1)[0]}` : `Ages ${p.sizes[0][0].split('-')[0]} to ${p.sizes.at(-1)[0].replace(' y', '').split('-').at(-1)}`) : `${p.sizes[0][0]} to ${p.sizes.at(-1)[0]}`;
const card = (p, i = 0) => `<li class="pc" style="--i:${i % 8}"><a href="#/p/${p.id}"><span class="pc-im" style="--bg:${p.bg}">${IMG(p, true)}</span><span class="pc-t"><span class="pc-n">${esc(p.n)}</span><span class="pc-p">${eur(p.price)}</span></span><span class="pc-s">${esc(sizeLine(p))}${p.cut ? `, ${CUT[p.cut].toLowerCase()}` : ''}${p.cols.length > 1 ? `, ${plural(p.cols.length, 'colour')}` : ''}</span></a></li>`;
const grid = (L, cls = '') => `<ul class="grid ${cls}">${L.map(card).join('')}</ul>`;
const head = (t, x = '', id = '') => `<div class="sh wrap"><h2${id ? ` id="${id}"` : ''}>${t}</h2>${x}</div>`;
/* unisex pieces join Women and Men, except where the photo shows someone of the other department */
const other = (dept, p) => p.dept === 'unisex' && ((dept === 'men' && p.who === 'w') || (dept === 'women' && p.who === 'm'));
const pick = (dept, cat) => PRODUCTS.filter(p => (dept === 'all' || p.dept === dept || (dept !== 'kids' && p.dept === 'unisex' && !other(dept, p))) && (!cat || p.cat === cat)).sort((a, b) => (dept !== 'all' && dept !== 'unisex') ? (a.dept === 'unisex') - (b.dept === 'unisex') : 0);

/* ---------- pages */
const V = {};
const DEMO = [['camel', 'Camel wrap coat'], ['dust', 'Dust tee'], ['brick', 'Brick knit']];
const demoHTML = () => `<section class="demo wrap" aria-labelledby="demo-h" data-demo><div class="demo-t"><h2 id="demo-h">Same usual size, three different answers.</h2><p>Coats, tees and knits are cut differently. Pick a usual size and a fit, and see what each piece would tell you.</p>
    <div class="demo-c"><p class="lab" id="d-z">Usual size</p><div class="seg" role="radiogroup" aria-labelledby="d-z">${LET.map(z => `<button type="button" role="radio" data-dz="${z}" aria-checked="${z === 'M'}">${z}</button>`).join('')}</div>
    <p class="lab" id="d-f">Fit you like</p><div class="seg" role="radiogroup" aria-labelledby="d-f">${Object.entries(PREF).map(([k, v]) => `<button type="button" role="radio" data-df="${k}" aria-checked="${k === 'regular'}">${v[0]}</button>`).join('')}</div></div></div>
    <ol class="demo-l">${DEMO.map(([id]) => { const p = by(id); return `<li data-dp="${id}"><a href="#/p/${id}" class="demo-im" style="--bg:${p.bg}">${IMG(p, true)}</a><div><p class="demo-n">${esc(p.n)}</p><p class="demo-c2">${CUT[p.cut]}</p><div class="demo-z" aria-hidden="true">${LET.map(z => `<span data-z="${z}" class="${sizesOf(p).includes(z) ? '' : 'na'}">${z}</span>`).join('')}<i class="demo-k"></i></div><p class="demo-a" aria-live="polite"></p></div></li>` }).join('')}</ol></section>`;
V.home = () => OH.html();
function demo() { const box = $('[data-demo]'); if (!box) return; let z = 'M', f = 'regular';
  const draw = () => $$('[data-dp]', box).forEach(li => { const p = by(li.dataset.dp), keep = S.profile, hist = S.history; S.profile = { size: z, pref: f, shoe: '' }; S.history = []; const a = advice(p); S.profile = keep; S.history = hist;
    const k = $('.demo-k', li), el = $(`[data-z="${a.size}"]`, li); $$('[data-z]', li).forEach(s => s.classList.toggle('on', s === el));
    k.style.opacity = el ? 1 : 0; if (el) { k.style.transform = `translateX(${el.offsetLeft}px)`; k.style.width = el.offsetWidth + 'px' }
    $('.demo-a', li).textContent = a.state === 'ok' ? `Take ${a.size}. ${a.why.join(' ')}` : a.text || '' });
  box.addEventListener('click', e => { const a = e.target.closest('[data-dz]'), b = e.target.closest('[data-df]');
    if (a) { z = a.dataset.dz; $$('[data-dz]', box).forEach(x => x.setAttribute('aria-checked', x === a)) }
    if (b) { f = b.dataset.df; $$('[data-df]', box).forEach(x => x.setAttribute('aria-checked', x === b)) }
    if (a || b) draw() });
  box.addEventListener('keydown', e => { const r = e.target.closest('[role=radio]'); if (!r || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const g = [...r.parentElement.children], n = g[(g.indexOf(r) + (e.key === 'ArrowRight' ? 1 : g.length - 1)) % g.length]; n.focus(); n.click(); e.preventDefault() });
  draw(); requestAnimationFrame(draw) }

let SF = { size: '', sort: 'feat' };
/* Featured: new pieces woven in, one after every two older ones, so they show in the first rows */
const NEWEST = Math.max(...PRODUCTS.map(p => p.new || 0));
// Featured spreads this round's new pieces evenly through the rest, so neither bunches at the end
const mix = L => { const n = L.filter(p => p.new === NEWEST), o = L.filter(p => p.new !== NEWEST), r = []; let i = 0, j = 0; while (i < o.length || j < n.length) r.push(j < n.length && (i >= o.length || (j + 1) / (n.length + 1) <= (i + 1) / (o.length + 1)) ? n[j++] : o[i++]); return r };
/* where the close-up looks: the cloth for clothes, the object itself for shoes, bags and jewellery */
/* 'none': the face fills the photo, so a close-up would only show a mouth; these keep one photo */
const ZPX = { shell: 'none', greyyoke: '50% 88%', yokeknit: '40% 92%', rainbow: '50% 88%', rusttee: '50% 96%', pinafore: '50% 82%', tutu: '60% 78%', flowerskirt: '50% 92%', lilacscarf: '50% 78%', brogue: '30% 60%', merino: 'none', tealcable: 'none', stripecable: '50% 72%', argyle: '50% 78%', shawlcardi: 'none', camp: 'none', flannel: '50% 35%', greenbeanie: 'none', backpack: '85% 45%', lightdenim: '50% 86%', leather: 'none', pearlcardi: '50% 82%', blackroll: '50% 76%', mohair: '60% 82%', laceyoke: '50% 86%', stripeblack: '50% 96%', floralsun: '50% 86%', paperbag: '50% 30%', skinny: '50% 25%', tanboot: '70% 75%', orangechelsea: 'none', forestset: 'none', blushbag: 'none', blank: 'none', signal: '30% 75%', bottle: '45% 78%', curb: '30% 0%', mary: '55% 30%', rustroll: 'none', buffalo: 'none', smart: '50% 90%', cobalt: '50% 85%', fairisle: 'none', muff: '55% 65%', braces: '50% 65%', field: '50% 72%', whitemini: '50% 22%', flarejean: '50% 70%' };
const ZP = p => p.zp || ZPX[p.id] || (['shoes', 'bags', 'jewellery', 'acc'].includes(p.cat) ? p.op : '50% 60%');
const SORTS = [['feat', 'Featured'], ['new', 'Newest'], ['low', 'Price, low to high'], ['high', 'Price, high to low']];
V.shop = (dept, cat) => {
  if (!DN[dept]) return V.nf(); const L0 = pick(dept, cat);
  const sizesHere = [...new Set(L0.flatMap(sizesOf))].filter(z => LET.includes(z) || SHOE.includes(z)).sort((a, b) => (LET.includes(a) ? LET.indexOf(a) : 10 + +a) - (LET.includes(b) ? LET.indexOf(b) : 10 + +b));
  if (SF.size && !sizesHere.includes(SF.size)) SF.size = '';
  let L = L0.filter(p => !SF.size || stockOf(p, SF.size) > 0);
  if (SF.sort === 'low') L = [...L].sort((a, b) => a.price - b.price); if (SF.sort === 'high') L = [...L].sort((a, b) => b.price - a.price); if (SF.sort === 'new') L = [...L].sort((a, b) => (b.new || 0) - (a.new || 0)); if (SF.sort === 'feat') L = mix(L);
  const catsHere = CATS.filter(([id]) => pick(dept).some(p => p.cat === id)), d = DEPTS.find(x => x.id === dept);
  return `<div class="pg"><div class="wrap shop-h"><nav class="crumb" aria-label="You are here"><a href="#/">Home</a>${cat ? `<a href="#/shop/${dept}">${DN[dept]}</a>` : ''}</nav><h1 tabindex="-1">${cat ? CN(cat) : DN[dept]}</h1><p class="ld">${cat ? `${DN[dept]}, ${plural(L0.length, 'piece')}.` : d ? esc(d.line) : `All ${PRODUCTS.length} pieces, for everyone.`}</p></div>
  <div class="wrap fbar"><div class="chips scroll" role="list" aria-label="Kinds">${[['', 'All'], ...catsHere].map(([id, n]) => `<a role="listitem" class="chip" href="#/shop/${dept}${id ? '/' + id : ''}" ${(cat || '') === id ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</div>
    <div class="fsel">${sizesHere.length ? `<label class="sel lbl"><span class="sl">Size</span><select data-sf="size" aria-label="Size in stock"><option value="">Any size</option>${sizesHere.map(z => `<option value="${z}" ${SF.size === z ? 'selected' : ''}>${/^\d/.test(z) ? 'EU ' + z : z} in stock</option>`).join('')}</select>${ICON.down}</label>` : ''}
    <label class="sel lbl"><span class="sl">Sort by</span><select data-sf="sort">${SORTS.map(([v, n]) => `<option value="${v}" ${SF.sort === v ? 'selected' : ''}>${n}</option>`).join('')}</select>${ICON.down}</label></div></div>
  <p class="wrap cnt" role="status">${plural(L.length, 'piece')}${SF.size ? ` in ${SF.size}` : ''}</p>
  ${L.length ? grid(L, 'edge') : `<div class="wrap empty"><h2>Nothing in ${esc(SF.size)} here</h2><p>Try another size, or see the whole department.</p><button class="btn" type="button" data-sf-clear>Show every size</button></div>`}</div>${foot()}`;
};

let PD = { id: '', size: '', ci: 0 };
V.p = id => {
  const p = by(id); if (!p) return V.nf();
  if (PD.id !== id) { PD = { id, size: '', ci: 0 } }
  const a = advice(p); if (!PD.size && a.state === 'ok') PD.size = a.size; if (p.kind === 'one') PD.size = 'One size';
  const col = p.cols[PD.ci], img = col ? col[2] : p.img;
  const goes = PRODUCTS.filter(x => x.id !== p.id && x.dept === p.dept && x.cat !== p.cat).slice(0, 4), more = PRODUCTS.filter(x => x.id !== p.id && x.cat === p.cat && (x.dept === p.dept || (x.dept === 'unisex' && !other(p.dept, x)) || p.dept === 'unisex')).slice(0, 4);
  return `<div class="pdp wrap">
  <div class="pd-gw"><div class="pd-g" style="--bg:${p.bg}" tabindex="0" aria-label="Photos of ${esc(p.n)}"><div class="pd-f" data-frame><img class="pd-im" src="img/${img}.webp" alt="${esc(p.alt)}" width="${p.wh[0]}" height="${p.wh[1]}" fetchpriority="high" decoding="async"><img class="pd-im pd-top" alt="" hidden></div>${ZP(p) === 'none' ? '' : `<div class="pd-f pd-d" style="--o:${ZP(p)}"><img class="pd-dz" src="img/${img}.webp" alt="Close-up of the ${esc(p.n.toLowerCase())}" width="${p.wh[0]}" height="${p.wh[1]}" loading="lazy" decoding="async"></div>`}</div>${ZP(p) === 'none' ? '' : `<p class="pd-n" aria-hidden="true"><span data-pdn>1</span> of 2</p>`}</div>
  <div class="pd-i"><div class="pd-s">
    <nav class="crumb" aria-label="You are here"><a href="#/shop/${p.dept}">${DN[p.dept]}</a><a href="#/shop/${p.dept}/${p.cat}">${CN(p.cat)}</a></nav>
    <div class="pd-np"><h1 tabindex="-1">${esc(p.n)}</h1><p class="pd-pr"><span>${eur(p.price)}</span><small>VAT included</small></p></div>
    <p class="pd-l">${esc(p.line)}</p>
    ${p.cols.length > 1 ? `<div class="pd-row"><p class="lab">Colour <span data-col-n>${esc(col[0])}</span></p><div class="sw" role="radiogroup" aria-label="Colour">${p.cols.map((c, i) => `<button type="button" role="radio" aria-checked="${i === PD.ci}" data-ci="${i}" aria-label="${esc(c[0])}" style="--s:${c[1]}"><i></i></button>`).join('')}</div></div>` : p.cols.length ? `<p class="lab pd-one">Colour <span>${esc(p.cols[0][0])}</span></p>` : ''}
    ${p.kind !== 'one' ? `<div class="pd-row"><div class="lab-r"><p class="lab" id="sz-l">Size${PD.size ? ` <span>${esc(PD.size)}</span>` : ''}</p><a class="lnk" href="#/help/sizes">Size guide</a></div>
      <div class="sz" role="radiogroup" aria-labelledby="sz-l" style="--n:${Math.min(p.sizes.length, 5)}">${p.sizes.map(([z, n]) => `<button type="button" role="radio" aria-checked="${PD.size === z}" data-size="${esc(z)}" ${n ? '' : 'aria-disabled="true"'} class="${n ? '' : 'out'}${a.size === z && a.state === 'ok' ? ' rec' : ''}"><span>${esc(z)}</span>${!n ? '<small>Sold out</small>' : n <= 3 ? `<small>${n} left</small>` : ''}</button>`).join('')}</div>
      <p class="err" data-sz-err hidden>Choose a size first.</p></div>` : ''}
    <div data-adv>${advHTML(p, a)}</div>
    ${p.shown ? `<p class="pd-m">${CUT[p.cut]}. Photographed in size ${esc(p.shown)}.</p>` : ''}
    <button class="btn pr wide" type="button" data-add>Add to bag, ${eur(p.price)}</button>
    <ul class="pd-r"><li>${ICON.check}<span>Free delivery over €100, otherwise €5</span></li><li>${ICON.swap}<span>Free size swaps and returns for 30 days. <a href="#/help/returns">How swaps work</a></span></li></ul>
    <div class="acc">
      <details open><summary>Details${ICON.down}</summary><dl class="dl">${p.made.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></details>
      ${p.kind === 'letters' || p.kind === 'shoes' ? `<details><summary>Fit and sizes${ICON.down}</summary>${chart(p.kind, sizesOf(p))}<p class="note">${CUT[p.cut]}. Measured on the body, not the garment.</p></details>` : p.kind === 'kids' ? `<details><summary>${p.cat === 'shoes' ? 'Shoe sizes' : 'Sizes by age'}${ICON.down}</summary>${chart('kids', sizesOf(p))}</details>` : ''}
      <details><summary>Delivery and returns${ICON.down}</summary><p>Standard delivery takes 3 to 5 working days, next day costs €9. Swap a size or send anything back within 30 days. A swap ships the new size straight away.</p></details>
    </div></div></div></div>
  ${goes.length ? `<section class="blk" aria-labelledby="go-h">${head('Goes with it', '', 'go-h')}${grid(goes, 'edge')}</section>` : ''}
  ${more.length ? `<section class="blk" aria-labelledby="mo-h">${head(`More ${CN(p.cat).toLowerCase()}`, `<a class="lnk" href="#/shop/${p.dept}/${p.cat}">See all ${ICON.chev}</a>`, 'mo-h')}${grid(more, 'edge')}</section>` : ''}
  <div class="buybar" data-buybar aria-hidden="true"><div><b>${esc(p.n)}</b><span data-bb-s>${PD.size ? esc(PD.size) + ', ' : ''}${eur(p.price)}</span></div><button class="btn pr" type="button" data-add tabindex="-1">Add to bag</button></div>
  ${foot()}`;
};
const BODY = { XS: ['82-86', '66-70'], S: ['87-92', '71-76'], M: ['93-99', '77-83'], L: ['100-107', '84-91'], XL: ['108-116', '92-100'] };
const FOOT = { 36: 23, 37: 23.7, 38: 24.4, 39: 25, 40: 25.7, 41: 26.4, 42: 27, 43: 27.7, 44: 28.4, 45: 29 };
const KIDS = { '2-3 y': '92-98', '4-5 y': '104-110', '6-7 y': '116-122', '8-9 y': '128-134', 24: '14.8', 26: '16.1', 28: '17.4', 30: '18.7', 32: '20' };
function chart(kind, only) {
  if (kind === 'letters') return `<table class="tb"><caption class="sr">Body sizes in centimetres</caption><thead><tr><th scope="col">Size</th><th scope="col">Chest</th><th scope="col">Waist</th></tr></thead><tbody>${LET.filter(z => !only || only.includes(z)).map(z => `<tr><th scope="row">${z}</th><td>${BODY[z][0]} cm</td><td>${BODY[z][1]} cm</td></tr>`).join('')}</tbody></table>`;
  if (kind === 'shoes') return `<table class="tb"><caption class="sr">Shoe sizes</caption><thead><tr><th scope="col">EU</th><th scope="col">Foot length</th></tr></thead><tbody>${SHOE.filter(z => !only || only.includes(z)).map(z => `<tr><th scope="row">${z}</th><td>${FOOT[z]} cm</td></tr>`).join('')}</tbody></table>`;
  const L = (only || Object.keys(KIDS)); return `<table class="tb"><caption class="sr">Children’s sizes</caption><thead><tr><th scope="col">Size</th><th scope="col">${/y$/.test(L[0]) ? 'Height' : 'Foot length'}</th></tr></thead><tbody>${L.map(z => `<tr><th scope="row">${z}</th><td>${KIDS[z]} cm</td></tr>`).join('')}</tbody></table>`;
}

V.fit = () => `<div class="pg wrap narrow"><nav class="crumb" aria-label="You are here"><a href="#/">Home</a></nav><h1 tabindex="-1">Your sizes</h1><p class="ld">Set these once. Clothes and shoes then say which size to take, and why. Saved on this device only.</p>
  <form class="card" data-fitf><fieldset><legend>Usual clothing size</legend><div class="chips">${LET.map(z => `<label class="chip rad"><input type="radio" name="size" value="${z}" ${S.profile.size === z ? 'checked' : ''}><span>${z}</span></label>`).join('')}</div></fieldset>
  <fieldset><legend>Fit you like</legend><div class="opts">${Object.entries(PREF).map(([k, v]) => `<label class="opt"><input type="radio" name="pref" value="${k}" ${S.profile.pref === k ? 'checked' : ''}><span><b>${v[0]}</b><small>${v[1]}</small></span></label>`).join('')}</div></fieldset>
  <fieldset><legend>Usual shoe size</legend><label class="sel inl"><span class="sr">EU shoe size</span><select name="shoe"><option value="">Not set</option>${SHOE.map(z => `<option ${S.profile.shoe === z ? 'selected' : ''}>${z}</option>`).join('')}</select>${ICON.down}</label></fieldset>
  <div class="acts"><button class="btn pr" type="submit">Save your sizes</button>${S.profile.size || S.profile.shoe ? '<button class="btn ter" type="button" data-fit-clear>Clear</button>' : ''}</div></form>
  <section class="card" aria-labelledby="ls-h"><h2 id="ls-h" class="h3">What your swaps taught us</h2>${S.history.length ? `<ul class="lessons">${[...S.history].reverse().map((h, i) => `<li><div><b>${esc(h.name)} in ${esc(h.size)}</b><span>${h.verdict === 'other' ? 'Swapped for another reason, so it changes nothing' : lessonApplies(h) ? `Too ${h.verdict}, so ${h.group === 'shoes' ? 'shoes' : CN(h.group).toLowerCase()} now suggest one size ${h.verdict === 'small' ? 'up' : 'down'}` : `Too ${h.verdict}, but ${esc(h.size)} was ${h.verdict === 'small' ? 'smaller' : 'bigger'} than the ${esc(baseSize(h)) || 'size'} we suggest for it, so it changes nothing`}</span></div><button class="btn ter" type="button" data-forget="${S.history.length - 1 - i}">Forget</button></li>`).join('')}</ul>` : '<p class="muted">Nothing yet. When you swap a size because it was too small or too big, similar pieces will take it into account.</p>'}</section></div>${foot()}`;

/* ---------- bag, checkout and orders */
const lineP = l => by(l.id);
const bagTotal = () => S.bag.reduce((t, l) => t + lineP(l).price, 0);
const delivery = (sub, how) => how === 'next' ? 9 : sub >= 100 ? 0 : 5;
function bagHTML() { const sub = bagTotal(), d = delivery(sub, 'std');
  return `<div class="dr-h"><h2 id="bag-h">Your bag</h2><button class="ib" type="button" data-close aria-label="Close the bag">${ICON.x}</button></div>
  ${S.bag.length ? `<ul class="lines">${S.bag.map((l, i) => { const p = lineP(l), col = p.cols[l.ci]; return `<li class="line"><a href="#/p/${p.id}" data-close-go style="--bg:${p.bg}"><img src="img/${col ? col[2] : p.img}.webp" alt="" loading="lazy"></a><div><p class="ln-n">${esc(p.n)}</p><p class="ln-m">${esc(l.size)}${col && p.cols.length > 1 ? `, ${esc(col[0])}` : ''}</p><button class="btn ter sm" type="button" data-rm="${i}">Remove</button></div><p class="ln-p">${eur(p.price)}</p></li>` }).join('')}</ul>
  <dl class="sum"><div><dt>${plural(S.bag.length, 'piece')}</dt><dd>${eur(sub)}</dd></div><div><dt>Delivery</dt><dd>${d ? eur(d) : 'Free'}</dd></div><div class="t"><dt>Total</dt><dd>${eur(sub + d)}</dd></div></dl>
  ${d ? `<p class="note">Add ${eur(100 - sub)} more for free delivery.</p>` : ''}<a class="btn pr wide" href="#/checkout" data-close-go>Check out</a><p class="note">Wrong size? Swaps are free for 30 days.</p>`
  : `<div class="empty"><p class="h3">Your bag is empty</p><p class="muted">Pieces you add show up here.</p><a class="btn" href="#/shop/all" data-close-go>Shop everything</a></div>`}`;
}
function openBag() { const d = $('#bag'); d.innerHTML = bagHTML(); if (!d.open) d.showModal(); $('[data-bag-open]').setAttribute('aria-expanded', 'true') }
function counts() { const n = S.bag.length; $('[data-bag-n]').textContent = n; $('[data-bag-sr]').textContent = n ? `, ${plural(n, 'piece')}` : ', empty' }

let CO = { name: '', email: '', addr: '', city: '', post: '', how: 'std' }, coErr = {};
V.checkout = () => { if (!S.bag.length) return `<div class="pg wrap narrow"><h1 tabindex="-1">Checkout</h1><div class="card empty"><p class="h3">Your bag is empty</p><a class="btn" href="#/shop/all">Shop everything</a></div></div>${foot()}`;
  const sub = bagTotal(), d = delivery(sub, CO.how), f = (k, l, t = 'text', ac = '', hint = '') => `<div class="fld${coErr[k] ? ' bad' : ''}"><label for="co-${k}">${l}</label><input id="co-${k}" name="${k}" type="${t}" value="${esc(CO[k])}" autocomplete="${ac}" ${coErr[k] ? `aria-invalid="true" aria-describedby="e-${k}"` : ''}>${hint ? `<small>${hint}</small>` : ''}<p class="err" id="e-${k}" ${coErr[k] ? '' : 'hidden'}>${esc(coErr[k] || '')}</p></div>`;
  return `<div class="pg wrap co"><nav class="crumb" aria-label="You are here"><a href="#/" data-bag-open-link>Keep shopping</a></nav><h1 tabindex="-1">Checkout</h1>
  <form class="co-g" data-co novalidate><div class="co-m"><section class="card"><h2 class="h3">Delivery</h2>${f('name', 'Full name', 'text', 'name')}${f('email', 'Email', 'email', 'email', 'For order updates and the swap label')}${f('addr', 'Address', 'text', 'street-address')}<div class="two">${f('city', 'City', 'text', 'address-level2')}${f('post', 'Postcode', 'text', 'postal-code')}</div></section>
    <section class="card"><h2 class="h3">Delivery speed</h2><div class="opts">${[['std', 'Standard, 3 to 5 working days', sub >= 100 ? 'Free' : '€5'], ['next', 'Next working day', '€9']].map(([k, l, c]) => `<label class="opt"><input type="radio" name="how" value="${k}" ${CO.how === k ? 'checked' : ''}><span><b>${l}</b><small>${c}</small></span></label>`).join('')}</div></section>
    <p class="demo-n2">This is a demo. Placing the order takes no payment and sends nothing.</p></div>
  <aside class="card co-s"><h2 class="h3">Your order</h2><ul class="mini">${S.bag.map(l => { const p = lineP(l); return `<li><span>${esc(p.n)}, ${esc(l.size)}</span><span>${eur(p.price)}</span></li>` }).join('')}</ul><dl class="sum"><div><dt>Pieces</dt><dd>${eur(sub)}</dd></div><div><dt>Delivery</dt><dd>${d ? eur(d) : 'Free'}</dd></div><div class="t"><dt>Total</dt><dd>${eur(sub + d)}</dd></div></dl><button class="btn pr wide" type="submit">Place order, ${eur(sub + d)}</button><p class="note">Free size swaps and returns for 30 days.</p></aside></form></div>${foot()}`;
};
const STEPS = [['Paid', 'We have your order.'], ['Packed', 'Checked and folded, with a swap label in the box.'], ['On its way', 'With the courier, tracked to your door.'], ['Delivered', 'Swap a size or send it back within 30 days.']];
const when = t => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
V.orders = () => `<div class="pg wrap narrow"><nav class="crumb" aria-label="You are here"><a href="#/">Home</a></nav><h1 tabindex="-1">Your orders</h1>${S.orders.length ? `<ul class="olist">${[...S.orders].reverse().map(o => `<li><a class="card ol" href="#/order/${o.id}"><div><b>Order ${o.id}</b><span>${when(o.at)}, ${plural(o.items.length, 'piece')}, ${eur(o.total)}</span></div><span class="tag">${STEPS[o.step][0]}</span>${ICON.chev}</a></li>`).join('')}</ul>` : `<div class="card empty"><p class="h3">No orders yet</p><p class="muted">Orders placed on this device show up here, with swaps and returns.</p><a class="btn" href="#/shop/all">Shop everything</a></div>`}</div>${foot()}`;
let OA = { line: -1, mode: '', why: '', to: '' };
V.order = id => { const o = S.orders.find(x => x.id === id); if (!o) return V.nf();
  return `<div class="pg wrap narrow"><nav class="crumb" aria-label="You are here"><a href="#/orders">Your orders</a></nav><h1 tabindex="-1">Order ${o.id}</h1><p class="ld">Placed ${when(o.at)}. ${STEPS[o.step][1]}</p>
  <ol class="track">${STEPS.map(([t, x], i) => `<li class="${i < o.step ? 'done' : i === o.step ? 'now' : ''}"><span class="dot" aria-hidden="true">${i <= o.step ? ICON.check : ''}</span><div><b>${t}</b><span>${x}</span></div></li>`).join('')}</ol>
  ${o.step < 3 ? `<button class="btn" type="button" data-next="${o.id}">Demo: move to the next step</button>` : ''}
  <section class="card" aria-labelledby="it-h"><h2 id="it-h" class="h3">In this order</h2><ul class="oitems">${o.items.map((l, i) => itemHTML(o, l, i)).join('')}</ul></section>
  <dl class="sum card"><div><dt>Pieces</dt><dd>${eur(o.sub)}</dd></div><div><dt>Delivery</dt><dd>${o.del ? eur(o.del) : 'Free'}</dd></div><div class="t"><dt>Paid</dt><dd>${eur(o.total)}</dd></div>${o.items.some(l => l.ret) ? `<div><dt>Coming back to you</dt><dd>${eur(o.items.filter(l => l.ret).reduce((t, l) => t + l.price, 0))}</dd></div>` : ''}</dl></div>${foot()}`;
};
function itemHTML(o, l, i) { const p = by(l.id), open = OA.line === i;
  const status = l.ret ? `<p class="st ret">Return started. ${eur(l.price)} back to your card within 5 working days of it arriving.</p>` : l.swap ? `<p class="st swp">Swapped from ${esc(l.swap.from)} to ${esc(l.size)}. The ${esc(l.size)} is on its way; hand the ${esc(l.swap.from)} in by ${new Date(l.swap.at + 14 * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}.</p>` : '';
  const can = o.step === 3 && !l.ret, sizes = p.kind === 'one' ? [] : p.sizes.filter(s => s[1] > 0 && s[0] !== l.size).map(s => s[0]);
  let panel = '';
  if (open && OA.mode === 'swap') { const sug = suggestTo(p, l.size, OA.why);
    panel = `<form class="panel" data-swapf="${i}"><fieldset><legend>Why swap it?</legend><div class="opts row">${[['small', 'Too small'], ['big', 'Too big'], ['other', 'Something else']].map(([k, t]) => `<label class="opt"><input type="radio" name="why" value="${k}" ${OA.why === k ? 'checked' : ''}><span><b>${t}</b></span></label>`).join('')}</div></fieldset>
    <fieldset><legend>New size</legend><div class="chips">${sizes.map(z => `<label class="chip rad"><input type="radio" name="to" value="${esc(z)}" ${(OA.to || sug) === z ? 'checked' : ''}><span>${esc(z)}</span></label>`).join('')}</div>${sug ? `<p class="note">${OA.why === 'small' ? 'One up' : 'One down'} is ${esc(sug)}.</p>` : ''}</fieldset>
    <p class="note">We send the new size today. Hand the ${esc(l.size)} in at a post office within 14 days, with the label in the box.</p><p class="err" data-swap-err hidden></p>
    <div class="acts"><button class="btn pr" type="submit">Swap to the new size</button><button class="btn ter" type="button" data-oa-cancel>Keep it</button></div></form>` }
  if (open && OA.mode === 'ret') panel = `<form class="panel" data-retf="${i}"><fieldset><legend>Why send it back?</legend><div class="opts">${[['small', 'Too small'], ['big', 'Too big'], ['look', 'Not what I expected'], ['mind', 'Changed my mind']].map(([k, t]) => `<label class="opt"><input type="radio" name="why" value="${k}" ${OA.why === k ? 'checked' : ''}><span><b>${t}</b></span></label>`).join('')}</div></fieldset>
    ${(OA.why === 'small' || OA.why === 'big') && suggestTo(p, l.size, OA.why) ? `<div class="adv ok"><p class="adv-h">Swap to ${esc(suggestTo(p, l.size, OA.why))} instead?</p><p>It’s free, and the new size ships today instead of after the refund.</p><button class="btn sec" type="button" data-to-swap>Swap instead</button></div>` : ''}
    <p class="note">${eur(l.price)} goes back to your card within 5 working days of it arriving.</p><p class="err" data-ret-err hidden>Choose a reason first.</p>
    <div class="acts"><button class="btn pr" type="submit">Start the return</button><button class="btn ter" type="button" data-oa-cancel>Keep it</button></div></form>`;
  return `<li class="oi"><div class="oi-r"><a href="#/p/${p.id}" style="--bg:${p.bg}"><img src="img/${l.img}.webp" alt="" loading="lazy"></a><div><p class="ln-n">${esc(p.n)}</p><p class="ln-m">${esc(l.size)}${l.col ? `, ${esc(l.col)}` : ''}, ${eur(l.price)}</p>${status}
  ${can && !open ? `<div class="acts sm">${sizes.length ? `<button class="btn sec sm" type="button" data-oa="swap" data-i="${i}">${ICON.swap}Swap size</button>` : ''}<button class="btn ter sm" type="button" data-oa="ret" data-i="${i}">Return</button></div>` : ''}</div></div>${panel}</li>` }
function suggestTo(p, size, why) { if (why !== 'small' && why !== 'big') return ''; const L = sizesOf(p), i = L.indexOf(size), j = why === 'small' ? i + 1 : i - 1; const z = L[j]; return z && stockOf(p, z) ? z : '' }

const HELP = {
  sizes: ['Size guide', () => `<p>Clothes and shoes say whether they’re cut small, true to size or roomy, and which size to take once you’ve <a href="#/fit">set your sizes</a>. These are body measurements, not garment measurements.</p><h2 class="h3">Clothes</h2>${chart('letters')}<h2 class="h3">Shoes</h2>${chart('shoes')}<h2 class="h3">Children</h2>${chart('kids')}<h2 class="h3">Rings and chains</h2><p>Wrap a strip of paper around the finger you’ll wear it on, mark where it meets and measure it. 52 mm is a 5, and each size adds about 2.5 mm. Chains are measured end to end.</p>`],
  delivery: ['Delivery', () => `<p>Standard delivery takes 3 to 5 working days and is free over €100, otherwise €5. Next working day costs €9 if you order by 8 pm. Every parcel is tracked from your order page.</p>`],
  returns: ['Swaps and returns', () => `<p>You have 30 days from delivery to swap a size or send anything back, free.</p><h2 class="h3">Swapping a size</h2><ol class="steps"><li>Open the order and choose Swap size on the piece.</li><li>Say whether it was too small or too big, and pick the new size.</li><li>The new size ships the same day. Hand the first one in at a post office within 14 days, with the label from the box.</li></ol><p>Your sizes remember why you swapped, so similar pieces suggest a different size next time. You can see and forget what they learnt on <a href="#/fit">Your sizes</a>.</p><h2 class="h3">Returns</h2><p>Start a return from the order. The money goes back to your card within 5 working days of the parcel arriving.</p>`]
};
V.help = k => { const h = HELP[k] || HELP.sizes; return `<div class="pg wrap narrow"><nav class="crumb" aria-label="You are here"><a href="#/">Home</a></nav><h1 tabindex="-1">${h[0]}</h1><div class="chips scroll help-n">${Object.entries(HELP).map(([id, x]) => `<a class="chip" href="#/help/${id}" ${id === k ? 'aria-current="page"' : ''}>${x[0]}</a>`).join('')}</div><div class="prose">${h[1]()}</div></div>${foot()}` };
V.nf = () => `<div class="pg wrap narrow"><h1 tabindex="-1">Not here</h1><p class="ld">That page doesn’t exist, or the piece has gone.</p><a class="btn" href="#/shop/all">Shop everything</a></div>${foot()}`;
const foot = () => `<footer class="ft"><div class="wrap ft-g"><div class="ft-b"><p class="ft-lg">Drop</p><p>Clothes, shoes and jewellery for women, men and children, with the size to take on clothes and shoes.</p></div>
  ${[['Shop', [['#/shop/women', 'Women'], ['#/shop/men', 'Men'], ['#/shop/kids', 'Children'], ['#/shop/unisex', 'Unisex'], ['#/shop/all', 'Everything']]], ['Help', [['#/help/sizes', 'Size guide'], ['#/help/delivery', 'Delivery'], ['#/help/returns', 'Swaps and returns']]], ['You', [['#/fit', 'Your sizes'], ['#/orders', 'Orders']]]].map(([h, L]) => `<nav aria-label="${h}"><p class="ft-h">${h}</p><ul>${L.map(([u, t]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul></nav>`).join('')}</div>
  <p class="wrap fine">Drop is a made-up store for a design portfolio. Nothing is for sale, no payment is taken and nothing is sent. Pieces, prices, stock and cuts are samples. Photos from Unsplash, with printed names and logos removed.</p></footer>`;

/* ---------- router */
let cur = null, VT = null;
document.addEventListener('click', e => { const a = e.target.closest('.pc a, a.demo-im'); VT = a && !e.metaKey && !e.ctrlKey ? a.querySelector('img') : null }, true);
function go() {
  const h = location.hash || '#/'; if (!h.startsWith('#/')) { const t = document.getElementById(h.slice(1)); if (t) { t.scrollIntoView(); return } }
  const [path] = h.slice(2).split('?'), seg = path.split('/').filter(Boolean), was = cur; cur = path;
  let html;
  if (!seg.length) html = V.home();
  else if (seg[0] === 'shop') html = V.shop(seg[1] || 'all', seg[2] || '');
  else if (seg[0] === 'p') html = V.p(seg[1]);
  else if (seg[0] === 'fit') html = V.fit();
  else if (seg[0] === 'checkout') html = V.checkout();
  else if (seg[0] === 'orders') html = V.orders();
  else if (seg[0] === 'order') html = V.order(seg[1]);
  else if (seg[0] === 'help') html = V.help(seg[1] || 'sizes');
  else html = V.nf();
  if (seg[0] !== 'order') OA = { line: -1, mode: '', why: '', to: '' };
  const fresh = was !== path, img = VT; VT = null;
  if (fresh && img && img.isConnected && seg[0] === 'p' && document.startViewTransition && !calm.matches) {
    img.style.viewTransitionName = 'shot';
    const t = document.startViewTransition(() => { img.style.viewTransitionName = ''; paint(html, seg, was, path, false); const n = $('.pd-im'); if (n) n.style.viewTransitionName = 'shot' });
    t.finished.finally(() => { const n = $('.pd-im'); if (n) n.style.viewTransitionName = '' }); return }
  paint(html, seg, was, path, fresh);
}
function paint(html, seg, was, path, fresh) {
  OH.kill(); main.classList.toggle('enter', fresh); main.innerHTML = html; document.body.dataset.page = seg[0] || 'home';
  $$('[data-nav]').forEach(a => a.toggleAttribute('aria-current', a.dataset.nav === (seg[0] === 'shop' ? seg[1] : seg[0] === 'order' ? 'orders' : seg[0])));
  document.title = (main.querySelector('h1')?.textContent || 'Drop') + (seg.length ? ', Drop' : '');
  if (was !== path) { scrollTo({ top: 0, behavior: 'instant' }); if (was !== null) { const h1 = main.querySelector('h1[tabindex]'); h1 && h1.focus({ preventScroll: true }) } }
  after(seg, was !== path);
}
function rerender(keepScroll = true) { const y = scrollY; const f = document.activeElement?.dataset; go(); if (keepScroll) scrollTo({ top: y, behavior: 'instant' }) }
function after(seg, fresh) {
  counts(); demo(); if (fresh) reveal(); midCards(); if (!seg.length) OH.mount();
  if (seg[0] === 'p') { buybar(); gallery() }
  if (!after.once) { after.once = true; if (!calm.matches && !seg.length) document.documentElement.classList.add('intro') }
}
/* product photos: on phones they swipe sideways, and the counter follows */
function gallery() { const g = $('.pd-g'), n = $('[data-pdn]'); if (!g || !n) return; g.addEventListener('scroll', () => { n.textContent = Math.round(g.scrollLeft / Math.max(1, g.clientWidth)) + 1 }, { passive: true }) }
let io; function reveal() { io && io.disconnect(); if (calm.matches || !('IntersectionObserver' in window)) return;
  io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.sh, .say, .demo, .swp-in, .cats li, .dt.mid').forEach(el => { el.classList.add('rv'); io.observe(el) });
  // shop grids: each photo opens from its top-left corner, one column after another, so a row unrolls like a wave
  const g = $('.grid'); if (g) { const n = getComputedStyle(g).gridTemplateColumns.split(' ').length || 2; $$('.grid .pc').forEach((el, i) => { el.style.setProperty('--c', i % n); el.classList.add('dg'); io.observe(el) }) }
  $$('.fbar .chip').forEach((c, i) => c.style.setProperty('--k', Math.min(i, 14))) }
// phones have no hover: the card in the middle of the screen leans in the way a hovered one does
let mio; function midCards() { mio && mio.disconnect(); if (!matchMedia('(hover: none)').matches || !('IntersectionObserver' in window)) return;
  mio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('mid', e.isIntersecting)), { rootMargin: '-44% 0px -44% 0px' }); $$('.grid .pc').forEach(el => mio.observe(el)) }
// a new sort or size drops the cards into place from above
function reshuffle() { if (calm.matches) return; $$('.grid .pc').slice(0, 12).forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(-12px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 28, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' })) }
let bio; function buybar() { bio && bio.disconnect(); const btn = $('.pd-i [data-add]'), bar = $('[data-buybar]'); if (!btn || !bar) return;
  bio = new IntersectionObserver(([e]) => { const show = !e.isIntersecting; bar.classList.toggle('on', show); bar.setAttribute('aria-hidden', !show); $('button', bar).tabIndex = show ? 0 : -1 }, { rootMargin: `${-parseInt(getComputedStyle(document.documentElement).getPropertyValue('--hd'))}px 0px 100000px 0px` }); bio.observe(btn) }

/* ---------- actions */
function addToBag() { const p = by(PD.id); if (!p) return;
  if (!PD.size) { const e = $('[data-sz-err]'); if (e) { e.hidden = false; $('.sz').scrollIntoView({ block: 'center', behavior: calm.matches ? 'instant' : 'smooth' }); $('.sz [aria-checked]:not(.out)')?.focus({ preventScroll: true }) } return }
  if (p.kind !== 'one' && !stockOf(p, PD.size)) return;
  const col = p.cols[PD.ci]; S.bag.push({ id: p.id, size: PD.size, ci: PD.ci }); save(); counts();
  const b = $('[data-bag-open] b'); if (!calm.matches) b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(.23,1,.32,1)' });
  say(`${p.n} in ${PD.size} added to your bag`); openBag() }
async function swatch(i, from) { const p = by(PD.id), c = p.cols[i]; if (!c || PD.ci === i) return; PD.ci = i;
  $$('.sw [data-ci]').forEach(b => b.setAttribute('aria-checked', +b.dataset.ci === i)); const n = $('[data-col-n]'); if (n) n.textContent = c[0];
  const fr = $('[data-frame]'), base = $('.pd-im', fr), top = $('.pd-top', fr), url = `img/${c[2]}.webp`; top.src = url; try { await top.decode() } catch { }
  top.hidden = false; top.alt = '';
  if (!calm.matches) { const r = fr.getBoundingClientRect(), b = from.getBoundingClientRect(), x = Math.min(Math.max(b.left + b.width / 2 - r.left, 0), r.width), y = Math.min(Math.max(b.top - r.top, 0), r.height), R = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
    await top.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${R}px at ${x}px ${y}px)` }], { duration: 700, easing: 'cubic-bezier(.65,0,.35,1)' }).finished.catch(() => { }) }
  base.src = url; $$('.pd-dz').forEach(x => x.src = url); try { await base.decode() } catch { } top.hidden = true; say(`Colour: ${c[0]}`) }
function placeOrder(form) { const fd = new FormData(form); for (const k of ['name', 'email', 'addr', 'city', 'post']) CO[k] = (fd.get(k) || '').trim(); CO.how = fd.get('how') || 'std';
  coErr = {}; if (!CO.name) coErr.name = 'Enter your full name.'; if (!/^\S+@\S+\.\S+$/.test(CO.email)) coErr.email = CO.email ? 'Check the email address, it needs an @ and a dot.' : 'Enter your email address.';
  if (!CO.addr) coErr.addr = 'Enter the street and number.'; if (!CO.city) coErr.city = 'Enter the city.'; if (!CO.post) coErr.post = 'Enter the postcode.';
  if (Object.keys(coErr).length) { rerender(); const k = Object.keys(coErr)[0]; $(`#co-${k}`)?.focus(); say(`${plural(Object.keys(coErr).length, 'field')} to fix`); return }
  const sub = bagTotal(), del = delivery(sub, CO.how), id = 'D' + String(41800 + S.seq++);
  S.orders.push({ id, at: Date.now(), step: 0, sub, del, total: sub + del, items: S.bag.map(l => { const p = by(l.id), c = p.cols[l.ci]; return { id: p.id, size: l.size, price: p.price, img: c ? c[2] : p.img, col: c && p.cols.length > 1 ? c[0] : '' } }) });
  S.bag = []; coErr = {}; save(); location.hash = `#/order/${id}`; toast('Order placed') }
function learn(p, size, why) { if (!p.cut) return; S.history.push({ id: p.id, name: p.n, group: GROUP(p), size, verdict: why === 'small' || why === 'big' ? why : 'other', at: Date.now() }) }

document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('[data-bag-open]')) { openBag(); return }
  if (t.closest('[data-menu-open]')) { const d = $('#menu'); d.innerHTML = `<div class="dr-h"><p class="h3">Menu</p><button class="ib" type="button" data-close aria-label="Close the menu">${ICON.x}</button></div><nav class="mn" aria-label="Menu">${[['#/shop/women', 'Women'], ['#/shop/men', 'Men'], ['#/shop/kids', 'Children'], ['#/shop/unisex', 'Unisex'], ['#/shop/all', 'Everything']].map(([u, n]) => `<a href="${u}" data-close-go>${n}${ICON.chev}</a>`).join('')}</nav><nav class="mn2" aria-label="More">${[['#/fit', 'Your sizes'], ['#/orders', 'Orders'], ['#/help/sizes', 'Size guide'], ['#/help/returns', 'Swaps and returns']].map(([u, n]) => `<a href="${u}" data-close-go>${n}</a>`).join('')}</nav>`; d.showModal(); return }
  if (t.closest('[data-close]')) { t.closest('dialog').close(); return }
  if (t.closest('[data-close-go]')) { t.closest('dialog')?.close(); return }
  const dlg = t.closest('dialog'); if (dlg && t === dlg) { dlg.close(); return }
  const rm = t.closest('[data-rm]'); if (rm) { const l = S.bag.splice(+rm.dataset.rm, 1)[0]; save(); counts(); $('#bag').innerHTML = bagHTML(); $('#bag [data-close]').focus(); say(`${by(l.id).n} removed`); if (cur === 'checkout') rerender(); return }
  const us = t.closest('[data-usual]'); if (us) { S.profile[us.dataset.k] = us.dataset.usual; save(); PD.size = ''; rerender(); say(`Saved. Your usual ${us.dataset.k === 'shoe' ? 'shoe size' : 'size'} is ${us.dataset.usual}`); $('[data-adv]')?.classList.add('fresh'); return }
  const sz = t.closest('[data-size]'); if (sz) { if (sz.classList.contains('out')) { say(`${sz.dataset.size} is sold out`); return } PD.size = sz.dataset.size; $$('.sz [data-size]').forEach(b => b.setAttribute('aria-checked', b === sz)); const l = $('#sz-l'); l.innerHTML = `Size <span>${esc(PD.size)}</span>`; const er = $('[data-sz-err]'); if (er) er.hidden = true; const bb = $('[data-bb-s]'); if (bb) bb.textContent = `${PD.size}, ${eur(by(PD.id).price)}`; return }
  const sw = t.closest('[data-ci]'); if (sw && sw.closest('.sw')) { swatch(+sw.dataset.ci, sw); return }
  if (t.closest('[data-add]')) { addToBag(); return }
  if (t.closest('[data-sf-clear]')) { SF.size = ''; rerender(); return }
  if (t.closest('[data-fit-clear]')) { S.profile = { size: '', pref: 'regular', shoe: '' }; save(); rerender(); toast('Your sizes are cleared'); return }
  const fg = t.closest('[data-forget]'); if (fg) { S.history.splice(+fg.dataset.forget, 1); save(); rerender(); toast('Forgotten'); return }
  const nx = t.closest('[data-next]'); if (nx) { const o = S.orders.find(x => x.id === nx.dataset.next); o.step = Math.min(3, o.step + 1); save(); rerender(); say(STEPS[o.step][0]); return }
  const oa = t.closest('[data-oa]'); if (oa) { OA = { line: +oa.dataset.i, mode: oa.dataset.oa, why: '', to: '' }; rerender(); $('.panel input')?.focus(); return }
  if (t.closest('[data-oa-cancel]')) { const i = OA.line; OA = { line: -1, mode: '', why: '', to: '' }; rerender(); $$(`.oi`)[i]?.querySelector('[data-oa]')?.focus(); return }
  if (t.closest('[data-to-swap]')) { OA.mode = 'swap'; rerender(); $('.panel [name=to]:checked, .panel input')?.focus(); return }
});
document.addEventListener('change', e => { const t = e.target;
  if (t.matches('[data-sf]')) { SF[t.dataset.sf] = t.value; rerender(false); $(`[data-sf="${t.dataset.sf}"]`)?.focus(); reshuffle(); return }
  if (t.closest('.panel') && t.name === 'why') { OA.why = t.value; OA.to = ''; rerender(); $(`.panel [name=why][value="${t.value}"]`)?.focus(); return }
  if (t.closest('.panel') && t.name === 'to') { OA.to = t.value; return }
  if (t.closest('[data-co]') && t.name === 'how') { CO.how = t.value; for (const k of ['name', 'email', 'addr', 'city', 'post']) CO[k] = $(`#co-${k}`).value; rerender(); $(`[name=how][value="${t.value}"]`)?.focus() }
});
document.addEventListener('submit', e => { const f = e.target; e.preventDefault();
  if (f.matches('[data-co]')) { placeOrder(f); return }
  if (f.matches('[data-fitf]')) { const fd = new FormData(f); S.profile = { size: fd.get('size') || '', pref: fd.get('pref') || 'regular', shoe: fd.get('shoe') || '' }; save(); toast(S.profile.size || S.profile.shoe ? 'Your sizes are saved' : 'Nothing to save yet'); rerender(); return }
  if (f.matches('[data-swapf]')) { const o = S.orders.find(x => x.id === cur.split('/')[1]), i = +f.dataset.swapf, l = o.items[i], p = by(l.id), fd = new FormData(f), why = fd.get('why'), to = fd.get('to'), er = $('[data-swap-err]', f);
    if (!why || !to) { er.textContent = !why ? 'Choose why you are swapping it.' : 'Choose the new size.'; er.hidden = false; return }
    learn(p, l.size, why); l.swap = { from: l.size, at: Date.now(), why }; l.size = to; OA = { line: -1, mode: '', why: '', to: '' }; save(); rerender(); toast(`Swap booked. The ${to} ships today`); return }
  if (f.matches('[data-retf]')) { const o = S.orders.find(x => x.id === cur.split('/')[1]), i = +f.dataset.retf, l = o.items[i], p = by(l.id), why = new FormData(f).get('why');
    if (!why) { $('[data-ret-err]', f).hidden = false; return } if (why === 'small' || why === 'big') learn(p, l.size, why); l.ret = { why, at: Date.now() }; OA = { line: -1, mode: '', why: '', to: '' }; save(); rerender(); toast('Return started'); return }
});
$('#bag').addEventListener('close', () => $('[data-bag-open]').setAttribute('aria-expanded', 'false'));
addEventListener('hashchange', go);
addEventListener('storage', e => { if (e.key === KEY) location.reload() });
window.DROP = { state: () => JSON.parse(JSON.stringify(S)), reset() { localStorage.removeItem(KEY); location.hash = '#/'; location.reload() }, advice: id => advice(by(id)) };
go();
