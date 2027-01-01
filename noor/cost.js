/* What a home costs: plot size, how much of it you build on, floors and finish give a built area and a price range.
   Every rate here is a sample for a concept, and the page says so. */
const Cost = (() => {
  const FIN = [
    { k: 'simple', n: 'Simple', im: 'hall', alt: 'A plain hallway with white walls and a timber floor', r: [110, 150], t: 1, sh: [36, 19, 18, 17, 10], d: 'Plaster walls, timber or tile floors, a standard kitchen.' },
    { k: 'good', n: 'Good', im: 'island', alt: 'A kitchen with a stone wall and a long white island', r: [150, 220], t: 1.15, sh: [34, 18, 17, 21, 10], d: 'Some stone, larger windows, a kitchen built to measure.' },
    { k: 'fine', n: 'Fine', im: 'fire', alt: 'A living room with brick walls, tall glass and a hanging steel fireplace', r: [220, 340], t: 1.35, sh: [30, 16, 16, 28, 10], d: 'Tall glass, real stone and brick, details drawn for you.' }];
  const PART = [['Ground and frame', 'Digging, foundations, columns and floors.'], ['Roof and walls', 'Outer walls, roof, windows and doors.'], ['Pipes, wiring and air', 'Water, drains, power, lights, cooling and heating.'], ['Finishes and kitchen', 'Floors, tiles, paint, bathrooms and the kitchen.'], ['Design, permits and fees', 'Architect, engineer, permits and site checks.']];
  const STAGE = [['Sign the contract', 10], ['Foundations poured', 15], ['Frame standing', 20], ['Roof on', 15], ['Pipes and wiring in', 15], ['Finishes done', 15], ['Keys handed over', 10]];
  const FLOOR = { 1: 1, 2: .94, 3: .97 }, SQM = .092903;
  const st = () => (S.cost = Object.assign({ plot: 5000, pct: 40, fl: 2, fin: 1 }, S.cost || {}));
  const calc = (c = st()) => { const f = FIN[c.fin], foot = c.plot * c.pct / 100, built = foot * c.fl, k = FLOOR[c.fl], lo = built * f.r[0] * k, hi = built * f.r[1] * k, months = Math.round((5 + built / 900) * f.t); return { f, foot, built, garden: c.plot - foot, lo, hi, mid: (lo + hi) / 2, months } };
  const sq = n => Math.round(n).toLocaleString('en-US') + ' sq ft', m2 = n => Math.round(n * SQM).toLocaleString('en-US') + ' m²', k$ = n => n >= 1e6 ? '$' + (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'm' : '$' + Math.round(n / 1000).toLocaleString('en-US') + 'k';
  const warn = (c, r) => c.pct > 60 ? 'Many towns limit how much of a plot a house may cover. Check your local rules before you plan on this much.' : r.built > 7000 ? 'That is a very large home. Most first homes are well under half of this.' : r.garden < 800 ? 'Very little garden is left. A second floor would give some of it back.' : '';

  // the tool itself: inputs on one side, the plot from above and the answer on the other
  const tool = (big) => { const c = st(); return `<div class="cs ${big ? 'cbig' : ''}" data-cost><div class="cs-in">
    <div class="cs-f"><label for="c-plot">Your plot</label><div class="cs-n"><input id="c-plot" type="number" inputmode="numeric" min="1000" max="20000" step="100" value="${c.plot}" data-c="plot"><span>sq ft</span></div><input type="range" min="1000" max="20000" step="100" value="${c.plot}" data-c="plot" aria-label="Plot size in square feet"><small data-o="plotm"></small></div>
    <div class="cs-f"><label for="c-pct">Built on <output data-o="pct">${c.pct}%</output></label><input id="c-pct" type="range" min="20" max="80" step="1" value="${c.pct}" data-c="pct"><small data-o="foot"></small></div>
    <div class="cs-f"><span class="lb" id="c-fl">Floors</span><div class="cseg" role="group" aria-labelledby="c-fl">${[1, 2, 3].map(n => `<button data-fl="${n}" aria-pressed="${c.fl === n}">${n}</button>`).join('')}</div></div>
    <div class="cs-f"><span class="lb" id="c-fin">Finish</span><div class="fins" role="group" aria-labelledby="c-fin">${FIN.map((f, i) => `<button data-fin="${i}" aria-pressed="${c.fin === i}">${im(f.im, '', '160px', 'loading="lazy"')}<b>${f.n}</b><span>$${f.r[0]}–${f.r[1]} a sq ft</span></button>`).join('')}</div></div>
  </div><div class="cs-out"><div class="cplot" aria-hidden="true"><img class="gr" src="img/op-d3.webp" alt="" width="1920" height="1080" loading="lazy" decoding="async"><div class="cfp">${[0, 1, 2].map(i => `<i data-l="${i}"></i>`).join('')}</div><span class="pl-g" data-o="garden"></span><span class="pl-f" data-o="footl"></span></div>
    <div class="ans"><p class="lb">Estimated build cost</p><p class="cpr"><span data-o="lo"></span> to <span data-o="hi"></span></p><p class="ff" data-o="ff"></p><dl><div><dt>Floor area</dt><dd data-o="built"></dd></div><div><dt>Building time</dt><dd data-o="months"></dd></div><div><dt>Garden left</dt><dd data-o="gardenv"></dd></div></dl>
    <div class="cbar" aria-hidden="true">${PART.map((_, i) => `<i data-b="${i}"></i>`).join('')}</div><ul class="ckey">${PART.map(([n], i) => `<li><i data-k="${i}"></i>${n}<b data-o="p${i}"></b></li>`).join('')}</ul><p class="wn" data-o="warn"></p>
    ${big ? '' : '<a class="bt" href="#cost">See the full breakdown</a>'}</div></div><p class="cs-sb" aria-hidden="true"></p></div>` };

  // numbers glide to their new value instead of jumping
  const tw = new Map(); const glide = (e, to, fmt) => { const from = tw.get(e)?.v ?? to; cancelAnimationFrame(tw.get(e)?.raf); if (calm.matches || from === to) { tw.set(e, { v: to }); e.textContent = fmt(to); return } const t0 = performance.now(), o = { v: from }; tw.set(e, o); const step = t => { const x = Math.min(1, (t - t0) / 520), k = 1 - Math.pow(1 - x, 3); o.v = from + (to - from) * k; e.textContent = fmt(o.v); if (x < 1) o.raf = requestAnimationFrame(step) }; o.raf = requestAnimationFrame(step) };

  const show = box => { const c = st(), r = calc(c), O = n => $(`[data-o="${n}"]`, box), set = (n, t) => { const e = O(n); if (e) e.textContent = t };
    set('plotm', `About ${m2(c.plot)}`); set('pct', c.pct + '%'); set('foot', `The house covers ${sq(r.foot)}`); set('footl', `House ${sq(r.foot)}`); set('garden', `Garden ${sq(r.garden)}`); set('gardenv', sq(r.garden)); set('months', `About ${r.months} months`); set('warn', warn(c, r)); set('ff', c.fl === 1 ? '' : `${c.fl} floors share one roof and one foundation: ${c.fl === 2 ? '6' : '3'}% less a sq ft.`); const sb = $('.cs-sb', box); if (sb) sb.textContent = `${k$(r.lo)} to ${k$(r.hi)}`;
    glide(O('lo'), r.lo, k$); glide(O('hi'), r.hi, k$); glide(O('built'), r.built, v => `${sq(v)} (${m2(v)})`);
    r.f.sh.forEach((s, i) => { set('p' + i, k$(r.mid * s / 100)); const b = $(`[data-b="${i}"]`, box); if (b) b.style.flexGrow = s });
    const s = Math.sqrt(c.pct / 100); $('.cfp', box).style.transform = `translate(-50%,-50%) scale(${s.toFixed(3)})`; $$('.cfp i', box).forEach((l, i) => l.classList.toggle('on', i < c.fl));
    $$('[data-c]', box).forEach(i => { if (document.activeElement !== i) i.value = c[i.dataset.c]; if (i.type === 'range') i.style.setProperty('--f', (i.value - i.min) / (i.max - i.min) * 100 + '%') });
    $$('[data-fl]', box).forEach(b => b.setAttribute('aria-pressed', +b.dataset.fl === c.fl)); $$('[data-fin]', box).forEach(b => b.setAttribute('aria-pressed', +b.dataset.fin === c.fin));
    if (box.classList.contains('cbig')) more() };

  // the rest of the cost page follows the same numbers
  const more = () => { const c = st(), r = calc(c), T = $('.cb-t'); if (!T) return;
    T.innerHTML = r.f.sh.map((s, i) => `<tr><th scope="row">${PART[i][0]}<span>${PART[i][1]}</span></th><td>${s}%</td><td>${k$(r.lo * s / 100)} to ${k$(r.hi * s / 100)}</td></tr>`).join('') + `<tr class="tt"><th scope="row">All of it</th><td>100%</td><td>${k$(r.lo)} to ${k$(r.hi)}</td></tr>`;
    let m = 0, acc = 0; $('.cpay').innerHTML = STAGE.map(([n, p], i) => { acc += p; const at = Math.round(r.months * (acc - p) / 100); return `<li style="--p:${p}"><b>${k$(r.mid * p / 100)}</b><span>${n}</span><small>${i ? `Around month ${Math.max(1, at)}` : 'At the start'}</small></li>` }).join('');
    $$('.same [data-sf]').forEach(e => { const f = FIN[+e.dataset.sf], k = FLOOR[c.fl]; e.textContent = `${k$(r.built * f.r[0] * k)} to ${k$(r.built * f.r[1] * k)}` });
    const lev = [['One floor fewer', c.fl > 1 && { ...c, fl: c.fl - 1 }], ['One floor more', c.fl < 3 && { ...c, fl: c.fl + 1 }], ['Build on 10% less of the plot', c.pct >= 30 && { ...c, pct: c.pct - 10 }], ['One finish level down', c.fin > 0 && { ...c, fin: c.fin - 1 }], ['One finish level up', c.fin < 2 && { ...c, fin: c.fin + 1 }]].filter(x => x[1]);
    $('.lev').innerHTML = lev.map(([n, o]) => { const d = calc(o).mid - r.mid, w = Math.min(100, Math.abs(d) / r.mid * 100 * 1.6); return `<li><span>${n}</span><i class="${d < 0 ? 'dn' : 'up'}" style="--w:${w.toFixed(1)}%"></i><b>${d < 0 ? 'Saves' : 'Adds'} about ${k$(Math.abs(d))}</b></li>` }).join('') };

  const wire = () => { for (const box of $$('[data-cost]')) { show(box); box.addEventListener('input', e => { const k = e.target.dataset.c; if (!k) return; const v = +e.target.value; if (!v && v !== 0) return; const lim = k === 'plot' ? [1000, 20000] : [20, 80]; if (e.target.type === 'number' && (v < lim[0] || v > lim[1])) return; st()[k] = v; save(); show(box) });
    box.addEventListener('change', e => { if (e.target.type === 'number') { st().plot = Math.min(20000, Math.max(1000, Math.round(+e.target.value / 100) * 100 || 5000)); e.target.value = st().plot; save(); show(box) } });
    box.addEventListener('click', e => { const b = e.target.closest('[data-fl], [data-fin]'); if (!b) return; const c = st(); if (b.dataset.fl) c.fl = +b.dataset.fl; else c.fin = +b.dataset.fin; save(); show(box); say(`${k$(calc().lo)} to ${k$(calc().hi)}`) }) } };

  const teaser = () => `<section class="cst" id="price"><div class="cst-h"><h2 class="h">What will it cost to build?</h2><p class="ld">Tell us how big your plot is and how much of it you want to build on. You get a price range straight away, before you speak to anyone.</p></div>${tool(false)}<p class="cnote">Sample rates for a concept. A real price depends on where you build, the ground and labour costs, and comes from a builder's quote.</p></section>`;

  const page = () => `<section class="cp-h" data-dark>${im('brass', 'A pale timber house with a tall brass front door', '100vw', 'fetchpriority="high"')}<div><h1 tabindex="-1">What your home will cost, before you ask anyone.</h1><p>Change the plot, the floors or the finish, and every number on this page follows.</p></div></section>
  <section class="cst on-p">${tool(true)}</section>
  <section class="cb"><div class="cb-h"><h2 class="h">Where the money goes</h2><p class="ld">The middle of your range, split the way a builder would bill it.</p></div><table><thead><tr><th scope="col">Part of the build</th><th scope="col">Share</th><th scope="col">Cost</th></tr></thead><tbody class="cb-t"></tbody></table></section>
  <section class="cw"><div class="cb-h"><h2 class="h">When you pay</h2><p class="ld">Builders are usually paid as each stage is finished, not all at once. This is a sample schedule.</p></div><ol class="cpay"></ol></section>
  <section class="same"><div class="cb-h"><h2 class="h">The same house, three finishes</h2><p class="ld">Same plot, same floors. Only what you touch every day changes.</p></div><div class="sf">${FIN.map((f, i) => `<button data-fin-all="${i}">${im(f.im, f.alt, '(max-width: 820px) 100vw, 33vw', 'loading="lazy"')}<div><h3>${f.n}</h3><p>${f.d}</p><b data-sf="${i}"></b></div></button>`).join('')}</div></section>
  <section class="cl"><div class="cb-h"><h2 class="h">What moves the price most</h2><p class="ld">Worked out from your numbers above.</p></div><ul class="lev"></ul></section>
  <section class="cn"><h2>Where these numbers come from</h2><p>Noor is a concept, and these are sample rates in US dollars, chosen to show how the tool works. Real costs change a lot from one town to the next, with the ground under the house and with labour prices. A builder's quote is the only real price. What this page can do is show you, early, which of your decisions cost the most.</p></section>
  ${foot('Happy with the number?', '#pick', 'Start with pictures')}`;

  const wireAll = () => { wire(); const py = $('.cpay'); if (py) { if (calm.matches) py.classList.add('in'); else { const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { io.disconnect(); py.classList.add('in') } }, { threshold: .4 }); io.observe(py) } } $$('[data-fin-all]').forEach(b => b.addEventListener('click', () => { st().fin = +b.dataset.finAll; save(); const box = $('[data-cost]'); show(box); box.scrollIntoView({ behavior: calm.matches ? 'instant' : 'smooth', block: 'center' }) })) };
  return { teaser, page, wire: wireAll, calc };
})();
