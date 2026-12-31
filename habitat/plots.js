/* Habitat plots: society map, plot page, hold, papers, transfer and tracker */
(function () {
  'use strict';
  const { D, S, save, $, $$, esc, ic, money, price, size, perUnit, dims, marla, where, byId, dateTxt, plotTitle, toast, sheet, closeSheet, card, miniPlan, saveBtn, cmpBtn, route, go, onMount, reduced, nextDays, slots, slotTxt, uid } = window.HB;
  const soc = id => D.SOCS.find(s => s.id === id);
  const held = id => S.holds.find(h => h.plot === id && !h.cancelled);
  const st = p => held(p.id) ? 'mine' : p.status;
  const ST = { av: 'Available', res: 'On hold', sold: 'Sold', mine: 'Held by you' };
  const free = s => D.plots.filter(p => p.soc === s.id && st(p) === 'av');
  const sizesOf = s => [...new Set(D.plots.filter(p => p.soc === s.id).map(p => size(p)))];

  /* ---------- the society board ---------- */
  const board = (s, f = {}) => {
    const pl = D.socPlans[s.id];
    const ok = p => (!f.size || size(p) === f.size) && (!f.corner || p.corner) && (!f.park || p.park) && (!f.blvd || p.boulevard) && (!f.only || st(p) === 'av') && (!f.block || p.block === f.block);
    const ps = D.plots.filter(p => p.soc === s.id);
    return `<svg class="board" viewBox="0 0 ${pl.W} ${pl.H}" role="img" aria-label="${esc(s.name)} plan with ${ps.length} plots">
      <rect width="${pl.W}" height="${pl.H}" rx="18" class="b-bg"/>
      <rect x="${pl.blvd.x}" y="${pl.blvd.y}" width="${pl.blvd.w}" height="${pl.blvd.h}" class="b-road"/>
      <rect x="${pl.spine.x}" y="${pl.spine.y}" width="${pl.spine.w}" height="${pl.spine.h}" class="b-road"/>
      <path d="M0 ${pl.H / 2} H${pl.W}" class="b-dash" pathLength="1"/><path d="M${pl.W / 2} 0 V${pl.H}" class="b-dash" pathLength="1"/>
      ${pl.roads.map(r => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" class="b-lane"/>`).join('')}
      ${pl.parks.map(k => `<g class="b-park"><rect x="${k.x + 2}" y="${k.y + 2}" width="${k.w - 4}" height="${k.h - 4}" rx="10"/><text x="${k.x + k.w / 2}" y="${k.y + k.h / 2 + 5}">Park</text></g>`).join('')}
      ${pl.blocks.map(b => `<text class="b-blk" x="${b.x + b.w / 2}" y="${b.y + b.h / 2 + 22}">${b.B}</text>`).join('')}
      <text class="b-lab" x="${pl.W - 20}" y="${pl.H / 2 + 5}" text-anchor="end">Main boulevard</text>
      ${ps.map(p => { const c = st(p); return `<g class="pl s-${c}${ok(p) ? '' : ' dim'}" data-id="${p.id}" style="--d:${((p.x + p.y) / 1600).toFixed(3)}s"><rect x="${p.x + 1.5}" y="${p.y + 1.5}" width="${p.w - 3}" height="${p.h - 3}" rx="3"/><text class="pn" x="${p.x + p.w / 2}" y="${p.y + p.h / 2 + 4}">${p.no}</text></g>`; }).join('')}
    </svg>`;
  };

  /* ---------- #/plots : every society ---------- */
  route(/^\/plots$/, (m, q) => {
    const c = q.city || '';
    const list = D.SOCS.filter(s => !c || s.city === c);
    return {
      title: 'Plots', nav: 'plots', page: 'plots', html: `
      <section class="pg-head ph-plots" data-in>
        <h1 class="cond">Pick the plot on the map.</h1>
        <p class="lead">Every society here is drawn plot by plot. Free plots are green, plots on hold are yellow, sold plots are grey. Tap one to see its price, papers and possession, then hold it for seven days while you check everything.</p>
        <div class="chips" role="group" aria-label="City">${[['', 'All cities'], ...D.CITIES.map(x => [x.id, x.name])].map(([id, n]) => `<a class="chip ${c === id ? 'on' : ''}" href="#/plots${id ? '?city=' + id : ''}">${n}</a>`).join('')}</div>
      </section>
      <section class="socs">${list.map((s, i) => {
        const ps = D.plots.filter(p => p.soc === s.id); const fr = free(s).length; const min = Math.min(...free(s).map(p => p.price));
        return `<a class="soc" href="#/society/${s.id}" data-in style="--i:${i}">
          <div class="soc-ph"><img src="img/${s.img}.webp" alt="" loading="lazy"></div>
          <div class="soc-map">${board(s)}</div>
          <div class="soc-b"><h2>${esc(s.name)}</h2><p>${D.AREA[s.area].note}</p>
            <dl><div><dt>Free now</dt><dd>${fr} of ${ps.length}</dd></div><div><dt>From</dt><dd>PKR ${money(min)}</dd></div><div><dt>Sizes</dt><dd>${sizesOf(s).slice(0, 4).join(', ')}</dd></div></dl>
            <span class="btn b-ink">Open the map ${ic('chev')}</span></div></a>`;
      }).join('')}</section>
      <section class="howplot" data-in>
        <h2 class="cond">How buying a plot works here</h2>
        <ol class="steps5">${[['Pick it on the map', 'Filter by size, corner, park facing or the main boulevard.'], ['Hold it for seven days', 'A token holds the plot while you check the papers. In this concept nothing is charged.'], ['Get the papers ready', 'A checklist of what the society asks for, ticked as you go.'], ['Book the transfer', 'Choose a day at the society office for the transfer.'], ['Possession', 'For ready blocks the plot is yours to build on. For blocks still being developed you see the expected date.']].map((x, i) => `<li style="--i:${i}"><b>${x[0]}</b><span>${x[1]}</span></li>`).join('')}</ol>
      </section>`
    };
  });

  /* ---------- #/society/:id : the full map ---------- */
  route(/^\/society\/([\w-]+)$/, ([id], q) => {
    const s = soc(id); if (!s) return { html: '<p class="empty">That society is not here.</p>' };
    const f = { size: q.size || '', corner: q.corner === '1', park: q.park === '1', blvd: q.blvd === '1', only: q.only === '1', block: q.block || '' };
    const ps = D.plots.filter(p => p.soc === s.id);
    const match = ps.filter(p => (!f.size || size(p) === f.size) && (!f.corner || p.corner) && (!f.park || p.park) && (!f.blvd || p.boulevard) && (!f.only || st(p) === 'av') && (!f.block || p.block === f.block));
    const view = q.view === 'list' ? 'list' : 'map';
    const qs = o => { const n = Object.assign({}, q, o); Object.keys(n).forEach(k => (n[k] === '' || n[k] === '0' || n[k] == null) && delete n[k]); const t = new URLSearchParams(n).toString(); return `#/society/${id}${t ? '?' + t : ''}`; };
    onMount(() => mountBoard(s));
    return {
      title: s.name, nav: 'plots', page: 'soc', html: `
      <section class="soc-head">
        <nav class="crumb"><a href="#/plots">Plots</a>${ic('chev')}<span>${esc(s.name)}</span></nav>
        <h1 class="cond">${esc(s.name)}</h1>
        <p class="lead">${D.AREA[s.area].note} ${s.unit === 'sqyd' ? 'Sizes in square yards, as Karachi lists them.' : ''}</p>
      </section>
      <section class="soc-tool">
        <div class="ftbar" role="group" aria-label="Filter plots">
          <div class="chips">${['', ...sizesOf(s)].map(z => `<a class="chip ${f.size === z ? 'on' : ''}" href="${qs({ size: z })}">${z || 'Any size'}</a>`).join('')}</div>
          <div class="chips">
            <a class="chip tg ${f.only ? 'on' : ''}" href="${qs({ only: f.only ? '' : '1' })}">Free only</a>
            <a class="chip tg ${f.corner ? 'on' : ''}" href="${qs({ corner: f.corner ? '' : '1' })}">Corner</a>
            <a class="chip tg ${f.park ? 'on' : ''}" href="${qs({ park: f.park ? '' : '1' })}">Park facing</a>
            <a class="chip tg ${f.blvd ? 'on' : ''}" href="${qs({ blvd: f.blvd ? '' : '1' })}">Main boulevard</a>
          </div>
          <div class="chips">${['', 'A', 'B', 'C', 'D', ...(s.farm ? [] : ['Markaz'])].map(b => `<a class="chip ${f.block === b ? 'on' : ''}" href="${qs({ block: b })}">${b ? (b === 'Markaz' ? 'Markaz' : 'Block ' + b) : 'All blocks'}</a>`).join('')}</div>
        </div>
        <div class="soc-sum"><p><b data-n>${match.length}</b> plots match, <b>${match.filter(p => st(p) === 'av').length}</b> free.</p>
          <div class="seg" role="group" aria-label="View"><a class="${view === 'map' ? 'on' : ''}" href="${qs({ view: '' })}">${ic('map')}Map</a><a class="${view === 'list' ? 'on' : ''}" href="${qs({ view: 'list' })}">${ic('list')}List</a></div>
          <div class="legend"><span><i class="s-av"></i>Available</span><span><i class="s-res"></i>On hold</span><span><i class="s-sold"></i>Sold</span><span><i class="s-mine"></i>Held by you</span></div></div>
        ${view === 'map' ? `<div class="bwrap" data-in><div class="bzoom" role="group" aria-label="Zoom"><button class="btn sm b-white" data-z="-1" aria-label="Zoom out">−</button><button class="btn sm b-white" data-z="1" aria-label="Zoom in">+</button></div>
          <div class="bscroll"><div class="bsize">${board(s, f)}</div></div>
          <div class="bpeek" aria-live="polite"></div></div>
          <p class="hint">Tap a plot to see it. On a phone, drag sideways to move around the map.</p>`
        : `<div class="ptable" data-in><table><thead><tr><th>Plot</th><th>Size</th><th>Price</th><th>Facing</th><th>Status</th><th></th></tr></thead><tbody>
          ${match.map(p => `<tr><td>${p.block === 'Markaz' ? 'Markaz' : 'Block ' + p.block}, ${p.no}</td><td>${size(p)}</td><td>PKR ${money(p.price)}</td><td>${[p.corner && 'Corner', p.park && 'Park', p.boulevard && 'Boulevard'].filter(Boolean).join(', ') || 'Street'}</td><td><span class="stp s-${st(p)}">${ST[st(p)]}</span></td><td><a class="btn sm b-ink" href="#/plot/${p.id}">Open</a></td></tr>`).join('')}
          </tbody></table></div>`}
      </section>
      <section class="soc-more">
        <h2 class="cond">Blocks</h2>
        <div class="blks">${D.socPlans[s.id].blocks.map((b, i) => { const bp = ps.filter(p => p.block === b.B); return `<a class="blk2" href="${qs({ block: b.B, view: '' })}" data-in style="--i:${i}"><b>Block ${b.B}</b><span>${size(bp[0])} plots</span><span>${bp.filter(p => st(p) === 'av').length} free of ${bp.length}</span><span class="poss p-${b.poss}">${b.poss === 'ready' ? 'Possession ready' : 'Being developed'}</span></a>`; }).join('')}</div>
      </section>`
    };
  });

  const mountBoard = s => {
    const w = $('.bwrap'); if (!w) return;
    const box = $('.bsize', w), peek = $('.bpeek', w); let z = innerWidth < 760 ? 2 : 1;
    const zoom = () => { box.style.width = (z * 100) + '%'; w.classList.toggle('z2', z >= 2); };
    zoom();
    $$('[data-z]', w).forEach(b => b.onclick = () => { z = Math.max(1, Math.min(3, z + +b.dataset.z)); zoom(); });
    const show = id => {
      const p = byId(id); $$('.pl.sel', w).forEach(g => g.classList.remove('sel')); $(`.pl[data-id="${id}"]`, w).classList.add('sel');
      const c = st(p);
      peek.innerHTML = `<div class="pk"><button class="pk-x" aria-label="Close">${ic('x')}</button>
        <p class="stp s-${c}">${ST[c]}</p><h3>${plotTitle(p)}</h3><b class="pk-pr">PKR ${money(p.price)}</b><small>${perUnit(p)}</small>
        <p class="pk-f">${[dims(p), p.corner && 'Corner', p.park && 'Park facing', p.boulevard && 'Main boulevard', p.poss === 'ready' ? 'Possession ready' : 'Being developed'].filter(Boolean).map(x => `<span>${x}</span>`).join('')}</p>
        <div class="pk-a"><a class="btn b-ink" href="#/plot/${p.id}">See this plot</a>${c === 'av' ? `<a class="btn b-sun" href="#/hold/${p.id}">Hold it</a>` : ''}</div></div>`;
      peek.classList.add('on'); $('.pk-x', peek).onclick = () => { peek.classList.remove('on'); $$('.pl.sel', w).forEach(g => g.classList.remove('sel')); };
    };
    w.addEventListener('click', e => { const g = e.target.closest('.pl'); if (g) show(g.dataset.id); });
    if (!reduced()) { w.addEventListener('in', () => w.classList.add('drawn')); } else w.classList.add('drawn');
    if (matchMedia('(hover:hover)').matches) w.addEventListener('mouseover', e => { const g = e.target.closest('.pl'); $$('.pl.hv', w).forEach(x => x !== g && x.classList.remove('hv')); g && g.classList.add('hv'); });
  };

  /* ---------- #/plot/:id ---------- */
  const CHECK = ['Your CNIC, front and back copies', 'Seller\'s CNIC copies', 'Two passport photos of each of you', 'Original allotment letter or file', 'Paid dues certificate from the society', 'Society NOC for the transfer', 'Both of you at the society office for biometric checks'];
  const fee = p => Math.round(p.price * 0.01 / 1000) * 1000, socFee = p => Math.round(marla(p.sqft) * 6000);
  const planOf = p => { const total = Math.round(p.price * 1.08 / 1e4) * 1e4; const down = Math.round(total * .25 / 1e4) * 1e4; const poss = Math.round(total * .05 / 1e4) * 1e4; const n = 10; const each = Math.round((total - down - poss) / n / 1e3) * 1e3; return { total, down, poss, n, each }; };
  route(/^\/plot\/([\w-]+)$/, ([id], q) => {
    const p = byId(id); if (!p || p.kind !== 'plot') return { html: '<p class="empty">That plot is not here.</p>' };
    const s = soc(p.soc), c = st(p), pay = q.pay === 'plan' && p.plan ? 'plan' : 'cash', pp = planOf(p);
    const same = D.plots.filter(x => x.soc === p.soc && x.id !== p.id && st(x) === 'av' && size(x) === size(p)).slice(0, 4);
    onMount(() => {
      const det = $('.pp-bars'); if (det) det.addEventListener('in', () => det.classList.add('grow'));
      $$('[data-offer]').forEach(b => b.onclick = () => offer(p));
      $$('[data-visit]').forEach(b => b.onclick = () => window.HV.visitSheet(p));
    });
    return {
      title: plotTitle(p), nav: 'plots', page: 'plot', html: `
      <section class="pp-head">
        <nav class="crumb"><a href="#/plots">Plots</a>${ic('chev')}<a href="#/society/${s.id}">${esc(s.name)}</a>${ic('chev')}<a href="#/society/${s.id}?block=${p.block}">${p.block === 'Markaz' ? 'Markaz' : 'Block ' + p.block}</a></nav>
        <div class="pp-top"><div><p class="stp s-${c}">${ST[c]}</p><h1 class="cond">${plotTitle(p)}</h1><p class="lead">${esc(s.name)}, ${window.HB.city(p.city)}</p></div>
          <div class="pp-pr"><b>PKR ${money(p.price)}</b><small>${perUnit(p)}</small><div class="pp-acts">${saveBtn(p.id)}${cmpBtn(p.id)}</div></div></div>
      </section>
      <section class="pp-grid">
        <div class="pp-map" data-in>${miniPlan(p, true)}<a class="btn sm b-white pp-open" href="#/society/${s.id}?block=${p.block}">Open the society map</a></div>
        <ul class="pp-facts" data-in>
          ${[['Size', `${size(p)}${p.city === 'karachi' ? '' : ', ' + p.sqft.toLocaleString('en-PK') + ' sq ft'}`], ['Measures', dims(p) || 'See society plan'], ['Faces', [p.corner && 'Corner', p.park && 'Park', p.boulevard && 'Main boulevard'].filter(Boolean).join(', ') || 'Inner street'], ['Possession', p.poss === 'ready' ? 'Ready to build' : 'Expected 2028, roads under way'], ['Papers', p.papers], ['Plot type', p.type]].map((f, i) => `<li style="--i:${i}"><small>${f[0]}</small><b>${f[1]}</b></li>`).join('')}
        </ul>
      </section>
      <section class="pp-pay">
        <div class="pp-l">
          <h2 class="cond">How you would pay</h2>
          ${p.plan ? `<div class="seg big" role="tablist"><a role="tab" aria-selected="${pay === 'cash'}" class="${pay === 'cash' ? 'on' : ''}" href="#/plot/${p.id}">Cash</a><a role="tab" aria-selected="${pay === 'plan'}" class="${pay === 'plan' ? 'on' : ''}" href="#/plot/${p.id}?pay=plan">Society plan</a></div>` : '<p class="muted">This block is past its society plan, so plots here sell for cash.</p>'}
          ${pay === 'cash' ? `<dl class="sumt"><div><dt>Plot price</dt><dd>PKR ${money(p.price)}</dd></div><div><dt>Transfer fee, about 1%</dt><dd>PKR ${money(fee(p))}</dd></div><div><dt>Society transfer charges</dt><dd>PKR ${money(socFee(p))}</dd></div><div class="tot"><dt>You pay in all</dt><dd>PKR ${money(p.price + fee(p) + socFee(p))}</dd></div></dl>`
        : `<dl class="sumt"><div><dt>Down payment, 25%</dt><dd>PKR ${money(pp.down)}</dd></div><div><dt>${pp.n} quarterly instalments</dt><dd>PKR ${money(pp.each)} each</dd></div><div><dt>At possession, 5%</dt><dd>PKR ${money(pp.poss)}</dd></div><div class="tot"><dt>Total on the plan</dt><dd>PKR ${money(pp.total)}</dd></div></dl>
           <div class="pp-bars" data-in aria-hidden="true">${[pp.down, ...Array(pp.n).fill(pp.each), pp.poss].map((v, i) => `<i style="--h:${(v / pp.down * 100).toFixed(0)}%;--i:${i}" class="${i === 0 ? 'dn' : i === pp.n + 1 ? 'ps' : ''}"></i>`).join('')}</div>
           <p class="muted">Bars are payments in order: down payment, ten quarters, then possession.</p>`}
          <p class="note">Sample figures for this concept. Real fees depend on the society and the tax year.</p>
        </div>
        <aside class="pp-act">
          ${c === 'av' ? `<a class="btn big b-sun" href="#/hold/${p.id}?pay=${pay}">Hold this plot for 7 days</a><button class="btn big b-ink" data-offer>Make an offer</button>`
        : c === 'mine' ? `<a class="btn big b-sun" href="#/track/${held(p.id).id}">See your hold and papers</a>` : `<p class="muted">This plot is ${ST[c].toLowerCase()}. Similar free plots are below.</p>`}
          <button class="btn big b-white" data-visit>Book a site visit</button>
          <p class="muted">Site visits run ${p.days.join(', ')} from ${p.hours[0]}am to ${p.hours[1] - 12}pm with the society sales office.</p>
        </aside>
      </section>
      <section class="pp-need" data-in>
        <h2 class="cond">Papers you will need</h2>
        <ul class="ticks">${CHECK.map((x, i) => `<li style="--i:${i}">${ic('doc')}<span>${x}</span></li>`).join('')}</ul>
      </section>
      <section class="pp-build" data-in>
        <div><h2 class="cond">Building on it</h2><p class="lead">A double-storey house on ${size(p)} covers about ${Math.round(p.sqft * 1.6).toLocaleString('en-PK')} sq ft. At a standard finish that is roughly PKR ${money(Math.round(p.sqft * 1.6 * 6500 / 1e5) * 1e5)} to build.</p><a class="btn b-ink" href="#/tools/build?sqft=${p.sqft}">Work it out in detail</a></div>
      </section>
      ${same.length ? `<section class="rail-s"><h2 class="cond">Other free ${size(p)} plots here</h2><div class="cards c4">${same.map((x, i) => card(x, { i })).join('')}</div></section>` : ''}`
    };
  });

  const offer = p => {
    const lo = Math.round(p.price * .85 / 1e5) * 1e5;
    const d = sheet(`<h2 class="cond">Make an offer</h2><p class="muted">${esc(window.HB.title(p))}, asking PKR ${money(p.price)}</p>
      <label class="rng"><span>Your offer</span><b data-ov>PKR ${money(p.price)}</b><input type="range" min="${lo}" max="${p.price}" step="100000" value="${p.price}" aria-label="Offer amount"></label>
      <label class="fl"><span>A note to the seller (optional)</span><textarea rows="3" placeholder="For example, when you could pay"></textarea></label>
      <button class="btn big b-ink" data-send>Send offer</button><p class="note">Nothing is sent in this concept. The offer is kept under My Habitat.</p>`);
    const r = $('input', d), ov = $('[data-ov]', d);
    r.oninput = () => ov.textContent = 'PKR ' + money(+r.value);
    $('[data-send]', d).onclick = () => { S.offers.unshift({ id: uid('o'), item: p.id, amount: +r.value, note: $('textarea', d).value.slice(0, 300), at: Date.now() }); save(); closeSheet(); toast('Offer kept under My Habitat. The seller would answer there.'); };
  };
  window.HB.offer = offer;

  /* ---------- #/hold/:id : three steps ---------- */
  route(/^\/hold\/([\w-]+)$/, ([id], q) => {
    const p = byId(id); if (!p) return { html: '<p class="empty">That plot is not here.</p>' };
    if (held(p.id)) { setTimeout(() => go('#/track/' + held(p.id).id)); return { html: '' }; }
    if (st(p) !== 'av') return { html: `<section class="flow"><p class="empty">This plot is no longer free. <a href="#/society/${p.soc}">Back to the map</a></p></section>` };
    const step = +(q.step || 1), pay = q.pay === 'plan' && p.plan ? 'plan' : 'cash';
    const draft = JSON.parse(sessionStorage.getItem('hab-hold') || '{}');
    onMount(() => {
      const f = $('form.fstep'); if (!f) return;
      f.onsubmit = e => {
        e.preventDefault();
        if (step === 2) {
          const n = f.nm.value.trim(), ph = f.ph.value.replace(/\D/g, '');
          $$('.err', f).forEach(x => x.remove());
          let bad = false;
          if (n.length < 2) { f.nm.insertAdjacentHTML('afterend', '<small class="err">Add the name the papers will be in.</small>'); bad = true; }
          if (ph.length < 10) { f.ph.insertAdjacentHTML('afterend', '<small class="err">Add a phone number with at least 10 digits.</small>'); bad = true; }
          if (bad) return;
          sessionStorage.setItem('hab-hold', JSON.stringify({ nm: n, ph }));
          go(`#/hold/${p.id}?pay=${pay}&step=3`);
        } else if (step === 1) go(`#/hold/${p.id}?pay=${f.pay.value}&step=2`);
        else {
          const h = { id: uid('h'), plot: p.id, pay, name: draft.nm || '', phone: draft.ph || '', at: Date.now(), until: Date.now() + 7 * 864e5, papers: [], transfer: null, done: false };
          S.holds.unshift(h); save(); sessionStorage.removeItem('hab-hold'); go('#/track/' + h.id + '?new=1');
        }
      };
    });
    const pp = planOf(p);
    return {
      title: 'Hold ' + plotTitle(p), nav: 'plots', page: 'flow', html: `
      <section class="flow">
        <nav class="crumb"><a href="#/plot/${p.id}">${plotTitle(p)}</a>${ic('chev')}<span>Hold</span></nav>
        <ol class="fsteps">${['How you pay', 'Your details', 'Hold'].map((x, i) => `<li class="${i + 1 < step ? 'done' : i + 1 === step ? 'on' : ''}"><i>${i + 1 < step ? ic('check') : i + 1}</i>${x}</li>`).join('')}</ol>
        <div class="fgrid">
        <form class="fstep" novalidate>
          ${step === 1 ? `<h1 class="cond">How will you pay?</h1>
            <label class="opt"><input type="radio" name="pay" value="cash" ${pay === 'cash' ? 'checked' : ''}><span><b>Cash</b><small>PKR ${money(p.price)}, paid at transfer</small></span></label>
            ${p.plan ? `<label class="opt"><input type="radio" name="pay" value="plan" ${pay === 'plan' ? 'checked' : ''}><span><b>Society plan</b><small>PKR ${money(pp.down)} down, then ${pp.n} quarters of PKR ${money(pp.each)}</small></span></label>` : ''}
            <button class="btn big b-ink">Continue</button>`
        : step === 2 ? `<h1 class="cond">Who is buying?</h1>
            <label class="fl"><span>Full name, as on your CNIC</span><input name="nm" autocomplete="name" value="${esc(draft.nm || '')}"></label>
            <label class="fl"><span>Phone</span><input name="ph" inputmode="tel" autocomplete="tel" value="${esc(draft.ph || '')}"></label>
            <p class="note">Sample only. Nothing you type leaves this page.</p>
            <div class="frow"><a class="btn big b-white" href="#/hold/${p.id}?pay=${pay}&step=1">Back</a><button class="btn big b-ink">Continue</button></div>`
          : `<h1 class="cond">Hold plot ${p.no} for seven days</h1>
            <p class="lead">A PKR 1 lakh token holds the plot while you check the papers. It comes off the price at transfer, and you get it back if the papers do not check out.</p>
            <dl class="sumt"><div><dt>Held in the name of</dt><dd>${esc(draft.nm || '')}</dd></div><div><dt>Held until</dt><dd>${dateTxt(Date.now() + 7 * 864e5, { weekday: 'long', day: 'numeric', month: 'long' })}</dd></div><div><dt>Paying by</dt><dd>${pay === 'plan' ? 'Society plan' : 'Cash'}</dd></div><div class="tot"><dt>Token</dt><dd>PKR 1 lakh</dd></div></dl>
            <p class="note">In a live Habitat the society would send a payment link for the token. This concept takes no payment.</p>
            <div class="frow"><a class="btn big b-white" href="#/hold/${p.id}?pay=${pay}&step=2">Back</a><button class="btn big b-sun">Hold the plot</button></div>`}
        </form>
        <aside class="fside">${miniPlan(p)}<b>${plotTitle(p)}</b><span>${esc(soc(p.soc).name)}</span><b class="pr">PKR ${money(p.price)}</b></aside>
        </div>
      </section>`
    };
  });

  /* ---------- #/track/:holdId : the tracker ---------- */
  const stage = h => { const p = byId(h.plot); if (h.done) return p.poss === 'ready' ? 4 : 3; if (h.transfer) return 2; if (h.papers.length >= CHECK.length) return 1; return 0; };
  route(/^\/track\/([\w-]+)$/, ([id], q) => {
    const h = S.holds.find(x => x.id === id); if (!h) return { html: '<section class="flow"><p class="empty">That hold is not here. <a href="#/me">My Habitat</a></p></section>' };
    const p = byId(h.plot), sg = stage(h);
    const ST5 = [['Held', `Until ${dateTxt(h.until)}`], ['Papers ready', `${h.papers.length} of ${CHECK.length}`], ['Transfer booked', h.transfer ? dateTxt(h.transfer.d) + ', ' + slotTxt(h.transfer.s) : 'Pick a day'], ['Transferred', h.done ? 'Done' : 'At the society office'], ['Possession', p.poss === 'ready' ? 'Ready to build' : 'Expected 2028']];
    onMount(() => {
      $$('.ticks input').forEach(c => c.onchange = () => { const i = +c.value; h.papers = c.checked ? [...new Set([...h.papers, i])] : h.papers.filter(x => x !== i); save(); window.HB.render(); });
      $$('[data-tday]').forEach(b => b.onclick = () => { $$('[data-tday]').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); $('.tslots').hidden = false; $('.tslots').dataset.d = b.dataset.tday; });
      $$('[data-tslot]').forEach(b => b.onclick = () => { h.transfer = { d: +$('.tslots').dataset.d, s: b.dataset.tslot }; save(); toast('Transfer booked at the society office'); window.HB.render(); });
      const dn = $('[data-done]'); if (dn) dn.onclick = () => { h.done = true; save(); window.HB.render(); };
      const cx = $('[data-cancel]'); if (cx) cx.onclick = () => { const d = sheet(`<h2 class="cond">Let this plot go?</h2><p class="lead">Plot ${p.no} goes back on the map for others. In a live Habitat your token would be returned.</p><div class="frow"><button class="btn big b-white" data-close>Keep holding</button><button class="btn big b-red" data-yes>Let it go</button></div>`); $('[data-yes]', d).onclick = () => { h.cancelled = true; save(); closeSheet(); go('#/me'); toast(`Plot ${p.no} is free again`, () => { h.cancelled = false; save(); go('#/track/' + h.id); }); }; };
      const rs = $('[data-retime]'); if (rs) rs.onclick = () => { h.transfer = null; save(); window.HB.render(); };
    });
    const days = nextDays(14).filter(d => ['Mon', 'Tue', 'Wed', 'Thu'].includes(d.nm)).slice(0, 6);
    return {
      title: 'Your plot hold', nav: 'me', page: 'track', html: `
      <section class="flow trk">
        ${q.new ? `<div class="okbox" data-in><i>${ic('check')}</i><div><b>Plot ${p.no} is held for you until ${dateTxt(h.until, { weekday: 'long', day: 'numeric', month: 'long' })}.</b><span>Now get the papers ready and book a transfer day.</span></div></div>` : ''}
        <nav class="crumb"><a href="#/me">My Habitat</a>${ic('chev')}<span>Plot ${p.no}</span></nav>
        <div class="trk-top"><div><h1 class="cond">${plotTitle(p)}</h1><p class="lead">${esc(soc(p.soc).name)}. In the name of ${esc(h.name)}. Paying by ${h.pay === 'plan' ? 'society plan' : 'cash'}.</p></div><a class="btn b-white" href="#/plot/${p.id}">See the plot</a></div>
        <ol class="track" style="--sg:${sg}" data-in>${ST5.map((x, i) => `<li class="${i < sg ? 'done' : i === sg ? 'on' : ''}" style="--i:${i}"><i>${i < sg ? ic('check') : i + 1}</i><b>${x[0]}</b><small>${x[1]}</small></li>`).join('')}</ol>
        <div class="trk-grid">
          <section class="trk-card"><h2>Papers</h2><p class="muted">Tick each one as you have it. The list stays here if you leave.</p>
            <ul class="ticks chk">${CHECK.map((x, i) => `<li><label><input type="checkbox" value="${i}" ${h.papers.includes(i) ? 'checked' : ''}><i>${ic('check')}</i><span>${x}</span></label></li>`).join('')}</ul></section>
          <section class="trk-card"><h2>Transfer day</h2>
            ${h.transfer ? `<p class="big-d">${dateTxt(h.transfer.d, { weekday: 'long', day: 'numeric', month: 'long' })}<br>${slotTxt(h.transfer.s)}</p><p class="muted">${esc(soc(p.soc).name)} society office. Bring the papers on the list and the seller comes too.</p>
               <div class="frow">${!h.done ? `<button class="btn b-white" data-retime>Change the day</button><button class="btn b-ink" data-done>Mark transfer done</button>` : ''}</div>`
        : sg < 1 ? `<p class="muted">Book the transfer once every paper is ticked. ${CHECK.length - h.papers.length} to go.</p>`
          : `<p class="muted">The society office does transfers Monday to Thursday.</p><div class="days">${days.map(d => `<button class="day" data-tday="${d.d}" aria-pressed="false"><small>${d.nm}</small><b>${new Date(d.d).getDate()}</b></button>`).join('')}</div>
               <div class="tslots" hidden>${['10:00', '10:30', '11:00', '11:30', '12:00', '12:30'].map(s => `<button class="slot" data-tslot="${s}">${slotTxt(s)}</button>`).join('')}</div>`}
          </section>
        </div>
        ${!h.done ? `<p class="trk-x"><button class="lnk" data-cancel>Let this plot go</button></p>` : ''}
      </section>`
    };
  });
  window.HP = { board, st, ST, CHECK, stage, soc, free, planOf };
})();
