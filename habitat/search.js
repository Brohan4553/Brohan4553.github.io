/* Habitat results, saved searches and compare */
(function () {
  'use strict';
  const { D, S, save, $, $$, esc, ic, money, price, size, perUnit, marla, where, byId, title, toast, sheet, closeSheet, card, miniPlan, route, go, onMount, uid, href } = window.HB;
  const PR = { sale: [['', 'Any price'], ['0-1e7', 'Under 1 crore'], ['1e7-3e7', '1 to 3 crore'], ['3e7-6e7', '3 to 6 crore'], ['6e7-', 'Over 6 crore']], rent: [['', 'Any rent'], ['0-1e5', 'Under 1 lakh'], ['1e5-2e5', '1 to 2 lakh'], ['2e5-4e5', '2 to 4 lakh'], ['4e5-', 'Over 4 lakh']] };
  const SZ = [['', 'Any size'], ['s', 'Up to 5 marla'], ['m', '5 to 10 marla'], ['l', '10 marla to 1 kanal'], ['k', '1 kanal and up']];
  const TYPES = { home: ['House', 'Flat', 'Upper portion', 'Lower portion', 'Farmhouse', 'Penthouse'], plot: ['Residential plot', 'Commercial plot', 'Farm plot'], com: ['Office', 'Shop', 'Warehouse', 'Office building'] };
  const KN = { home: ['Homes', 'home', 'homes'], plot: ['Plots', 'plot', 'plots'], com: ['Commercial', 'commercial place', 'commercial places'] };
  const isFlat = l => /Flat|Penthouse|Upper/.test(l.type);

  const all = () => [...D.listings, ...S.posts, ...D.plots.filter(p => window.HP.st(p) === 'av')];
  const filter = q => {
    const kind = q.kind || 'home', mode = kind === 'plot' ? 'sale' : (q.mode || 'sale');
    let r = all().filter(l => l.kind === kind && l.mode === mode);
    if (q.city) r = r.filter(l => l.city === q.city);
    if (q.area) r = r.filter(l => l.area === q.area);
    if (q.type) r = r.filter(l => l.type === q.type);
    if (q.pr) { const [a, b] = q.pr.split('-'); r = r.filter(l => l.price >= +a && (!b || l.price < +b)); }
    if (q.sz) r = r.filter(l => { if (l.kind === 'com' || isFlat(l)) return true; const m = marla(l.sqft); return { s: m <= 5.4, m: m > 5.4 && m <= 10.7, l: m > 10.7 && m < 20, k: m >= 20 }[q.sz]; });
    if (q.beds) r = r.filter(l => l.beds >= +q.beds);
    if (q.f === 'corner') r = r.filter(l => l.corner); if (q.f === 'park') r = r.filter(l => l.park); if (q.f === 'video') r = r.filter(l => l.video);
    const s = q.sort || 'new';
    r.sort(s === 'low' ? (a, b) => a.price - b.price : s === 'high' ? (a, b) => b.price - a.price : s === 'size' ? (a, b) => b.sqft - a.sqft : s === 'unit' ? (a, b) => a.price / a.sqft - b.price / b.sqft : (a, b) => a.posted - b.posted);
    return { r, kind, mode };
  };
  const label = q => {
    const kind = q.kind || 'home', mode = kind === 'plot' ? 'sale' : (q.mode || 'sale');
    const k = q.type ? q.type.toLowerCase() + 's' : KN[kind][2];
    const c = q.area ? D.AREA[q.area].name : q.city ? D.CITIES.find(x => x.id === q.city).name : 'Pakistan';
    const p = q.pr ? ', ' + PR[mode].find(x => x[0] === q.pr)[1].toLowerCase() : '';
    return `${k[0].toUpperCase() + k.slice(1)} ${kind === 'plot' ? 'for sale' : mode === 'rent' ? 'to rent' : 'to buy'} in ${c}${p}`;
  };
  window.HB.filter = filter; window.HB.searchLabel = label;

  const link = (q, o) => { const n = Object.assign({}, q, o); Object.keys(n).forEach(k => (n[k] === '' || n[k] == null) && delete n[k]); delete n.n; if (o.n) n.n = o.n; return '#/search?' + new URLSearchParams(n).toString(); };

  const panel = (q, kind, mode) => `
    <div class="fp-g"><h3>Looking to</h3><div class="seg">${kind === 'plot' ? '<a class="on">Buy</a>' : [['sale', 'Buy'], ['rent', 'Rent']].map(([m, n]) => `<a class="${mode === m ? 'on' : ''}" href="${link(q, { mode: m, pr: '' })}">${n}</a>`).join('')}</div></div>
    <div class="fp-g"><h3>Property</h3><div class="seg">${Object.entries(KN).map(([k, n]) => `<a class="${kind === k ? 'on' : ''}" href="${link(q, { kind: k, type: '', beds: '', mode: k === 'plot' ? '' : q.mode })}">${n[0]}</a>`).join('')}</div></div>
    <div class="fp-g"><h3>City</h3><div class="chips">${[['', 'All'], ...D.CITIES.map(c => [c.id, c.name])].map(([c, n]) => `<a class="chip ${(q.city || '') === c ? 'on' : ''}" href="${link(q, { city: c, area: '' })}">${n}</a>`).join('')}</div>
      ${q.city ? `<div class="chips sm">${D.AREAS.filter(a => a.city === q.city).map(a => `<a class="chip ${q.area === a.id ? 'on' : ''}" href="${link(q, { area: q.area === a.id ? '' : a.id })}">${a.name}</a>`).join('')}</div>` : ''}</div>
    <div class="fp-g"><h3>Type</h3><div class="chips">${[['', 'Any'], ...TYPES[kind].map(t => [t, t])].map(([t, n]) => `<a class="chip ${(q.type || '') === t ? 'on' : ''}" href="${link(q, { type: t })}">${n}</a>`).join('')}</div></div>
    <div class="fp-g"><h3>${mode === 'rent' ? 'Rent a month' : 'Price'}</h3><div class="chips">${PR[mode].map(([v, n]) => `<a class="chip ${(q.pr || '') === v ? 'on' : ''}" href="${link(q, { pr: v })}">${n}</a>`).join('')}</div></div>
    ${kind !== 'com' ? `<div class="fp-g"><h3>Size</h3><div class="chips">${SZ.map(([v, n]) => `<a class="chip ${(q.sz || '') === v ? 'on' : ''}" href="${link(q, { sz: v })}">${n}</a>`).join('')}</div></div>` : ''}
    ${kind === 'home' ? `<div class="fp-g"><h3>Bedrooms</h3><div class="chips">${['', '2', '3', '4', '5'].map(b => `<a class="chip ${(q.beds || '') === b ? 'on' : ''}" href="${link(q, { beds: b })}">${b ? b + '+' : 'Any'}</a>`).join('')}</div></div>` : ''}
    <div class="fp-g"><h3>Also</h3><div class="chips">${(kind === 'plot' ? [['corner', 'Corner'], ['park', 'Park facing']] : [['video', 'Video visits']]).map(([v, n]) => `<a class="chip tg ${q.f === v ? 'on' : ''}" href="${link(q, { f: q.f === v ? '' : v })}">${n}</a>`).join('')}</div></div>`;

  /* ---------- the city map view ---------- */
  const cityMap = (r, cityId) => {
    const areas = D.AREAS.filter(a => a.city === cityId);
    const at = r.filter(l => l.city === cityId);
    return `<div class="cmap" data-in><svg viewBox="0 0 100 70" class="cm-svg" aria-hidden="true">
      <path d="M-5 50 C 20 40, 40 58, 60 46 S 90 30, 105 36" class="cm-river"/>
      <path d="M0 20 H100 M30 0 V70 M0 60 L100 10" class="cm-road" pathLength="1"/>
      ${areas.map(a => `<g class="cm-a"><circle cx="${a.x}" cy="${a.y * .7}" r="${7 + Math.min(6, at.filter(l => l.area === a.id).length)}"/><text x="${a.x}" y="${a.y * .7 + 13}">${a.name}</text></g>`).join('')}
    </svg>
    ${areas.filter(a => at.some(l => l.area === a.id)).map((a, i) => { const ls = at.filter(l => l.area === a.id); const lo = Math.min(...ls.map(l => l.price)); return `<button class="pin" style="left:${a.x}%;top:${a.y}%;--i:${i}" data-parea="${a.id}" aria-label="${a.name}: ${ls.length} places from PKR ${money(lo)}"><b>${money(lo).replace(' crore', ' cr').replace(' lakh', ' lk')}</b><small>${ls.length} ${ls.length === 1 ? 'place' : 'places'}</small></button>`; }).join('')}
    <div class="cm-peek" aria-live="polite"></div></div>`;
  };

  route(/^\/search$/, (m, q) => {
    const { r, kind, mode } = filter(q);
    const view = q.view || 'grid', n = +(q.n || 24);
    const cityId = q.city || 'lahore';
    const nf = ['type', 'pr', 'sz', 'beds', 'f', 'area'].filter(k => q[k]).length;
    onMount(() => {
      const fb = $('[data-filters]'); if (fb) fb.onclick = () => sheet(`<h2 class="cond">Filters</h2><div class="fpanel keep">${panel(q, kind, mode)}</div><button class="btn big b-ink" data-close>Show ${r.length} results</button>`, 'tall');
      const sh = $('#sheet'); if (sh.open && sh.classList.contains('tall')) { $('.fpanel', sh).innerHTML = panel(q, kind, mode); $('[data-close].btn', sh).textContent = `Show ${r.length} results`; }
      $$('[data-savesearch]').forEach(ss => ss.onclick = () => saveSearch(q, r.length));
      const ss = null; 
      $$('[data-parea]').forEach(b => b.onclick = () => { const id = b.dataset.parea, ls = r.filter(l => l.area === id).sort((x, y) => x.price - y.price); $$('.pin.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); const pk = $('.cm-peek');
        pk.innerHTML = `<div class="cm-list"><div class="cm-lh"><b>${D.AREA[id].name}</b><span>${ls.length} ${ls.length === 1 ? 'place' : 'places'}, lowest first</span><button class="pk-x" aria-label="Close">${ic('x')}</button></div>${ls.slice(0, 5).map(l => `<a class="cm-row" href="${l.kind === 'plot' ? '#/plot/' : '#/l/'}${l.id}">${l.kind === 'plot' ? `<span class="cm-th">${miniPlan(l)}</span>` : `<img src="img/${l.img}.webp" alt="">`}<span><b>${price(l)}</b><small>${esc(title(l))}</small></span></a>`).join('')}${ls.length > 5 ? `<a class="btn b-ink" href="${link(q, { area: id, view: 'grid' })}">See all ${ls.length} in ${D.AREA[id].name}</a>` : ''}</div>`;
        pk.classList.add('on'); $('.pk-x', pk).onclick = () => { pk.classList.remove('on'); b.classList.remove('on'); }; });
      const so = $('#sort'); if (so) so.onchange = () => go(link(q, { sort: so.value }));
    });
    const shown = r.slice(0, n);
    return {
      title: label(q), nav: kind === 'plot' ? 'plots' : kind === 'com' ? 'com' : mode === 'rent' ? 'rent' : 'buy', page: 'search', html: `
      <section class="sr-head">
        <h1 class="cond" data-in>${label(q)}</h1>
        <div class="sr-bar">
          <p><b>${r.length}</b> ${r.length === 1 ? KN[kind][1] : KN[kind][2]}</p>
          <button class="btn b-white only-ph" data-filters>${ic('menu')}Filters${nf ? ` (${nf})` : ''}</button>
          <label class="sel">${ic('down')}<span class="sr-only">Sort</span><select id="sort">${[['new', 'Newest first'], ['low', 'Lowest price'], ['high', 'Highest price'], ['size', 'Largest first'], ['unit', kind === 'com' ? 'Lowest per sq ft' : 'Lowest per marla']].map(([v, t]) => `<option value="${v}" ${(q.sort || 'new') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
          <div class="seg" role="group" aria-label="View">${[['grid', 'grid', 'Grid'], ['list', 'list', 'List'], ['map', 'map', 'Map']].map(([v, i, t]) => `<a class="${view === v ? 'on' : ''}" href="${link(q, { view: v })}">${ic(i)}<span>${t}</span></a>`).join('')}</div>
          <button class="btn b-sun" data-savesearch>${ic('bell')}Save search</button>
        </div>
      </section>
      <section class="sr-grid">
        <aside class="fpanel only-dt">${panel(q, kind, mode)}</aside>
        <div class="sr-main">
          ${view === 'map' ? `${!q.city ? `<div class="chips">${D.CITIES.map(c => `<a class="chip ${cityId === c.id ? 'on' : ''}" href="${link(q, { city: c.id })}">${c.name}</a>`).join('')}</div>` : ''}${cityMap(r, cityId)}<p class="hint">Each pin is an area, with its lowest price and how many places match. Prices are shortened: cr for crore, lk for lakh.</p>` : ''}
          ${r.length ? `<div class="cards ${view === 'list' ? 'rows' : 'c3'}">${shown.map((l, i) => card(l, { i: i % 12, cls: view === 'list' ? 'row' : '' })).join('')}</div>
            ${r.length > n ? `<a class="btn big b-white more" href="${link(q, { n: n + 24 })}">Show ${Math.min(24, r.length - n)} more</a>` : ''}`
        : `<div class="empty"><h2>Nothing matches all of that.</h2><p>Try a wider price, another area, or save the search and Habitat tells you when one comes up.</p><a class="btn b-ink" href="#/search?kind=${kind}&mode=${mode}">Clear filters</a></div>`}
          ${r.length > 6 ? `<div class="alertme"><p><b>Want the next one first?</b> Save this search and new matches show up in My Habitat.</p><button class="btn b-ink" data-savesearch>${ic('bell')}Alert me</button></div>` : ''}
        </div>
      </section>`
    };
  });

  const saveSearch = (q, n) => {
    const d = sheet(`<h2 class="cond">Save this search</h2>
      <label class="fl"><span>Name</span><input value="${esc(label(q))}" maxlength="80"></label>
      <fieldset class="fl"><legend>Tell me about new matches</legend>${[['now', 'As they come'], ['day', 'Once a day'], ['week', 'Once a week'], ['off', 'Don\'t tell me, just keep it']].map(([v, t], i) => `<label class="opt sm"><input type="radio" name="al" value="${v}" ${i === 0 ? 'checked' : ''}><span><b>${t}</b></span></label>`).join('')}</fieldset>
      <button class="btn big b-ink" data-ok>Save search</button><p class="note">${n} match it today.</p>`);
    $('[data-ok]', d).onclick = () => {
      const q2 = Object.assign({}, q); delete q2.n; delete q2.view;
      S.searches.unshift({ id: uid('s'), name: $('input', d).value.trim() || label(q), q: q2, alert: $('input[name=al]:checked', d).value, at: Date.now(), count: n }); save(); closeSheet();
      toast('Search saved. It lives under My Habitat.');
    };
  };

  /* ---------- #/compare ---------- */
  route(/^\/compare$/, () => {
    const items = S.compare.map(byId).filter(Boolean);
    if (!items.length) return { title: 'Compare', nav: '', page: 'cmp', html: `<section class="flow"><div class="empty"><h1 class="cond">Nothing to compare yet.</h1><p>Tap Compare on up to three homes, plots or places, then come back here.</p><a class="btn b-ink" href="#/search">Browse homes</a></div></section>` };
    const k = items[0].kind;
    const rows = k === 'home' ? [['Price', l => price(l)], ['Per unit', perUnit], ['Size', size], ['Bedrooms', l => l.beds], ['Bathrooms', l => l.baths], ['Built', l => l.built], ['School', l => l.near.school + ' km'], ['Park', l => l.near.park + ' km'], ['Visits', l => l.days.join(', ')], ['Video visit', l => l.video ? 'Yes' : 'No']]
      : k === 'plot' ? [['Price', l => price(l)], ['Per marla', perUnit], ['Size', size], ['Society', l => window.HP.soc(l.soc).name], ['Block', l => l.block], ['Corner', l => l.corner ? 'Yes' : 'No'], ['Park facing', l => l.park ? 'Yes' : 'No'], ['Main boulevard', l => l.boulevard ? 'Yes' : 'No'], ['Possession', l => l.poss === 'ready' ? 'Ready' : 'Expected 2028'], ['Papers', l => l.papers]]
        : [['Price', l => price(l)], ['Per sq ft', perUnit], ['Size', size], ['Floor', l => l.floor], ['Power load', l => l.power + ' kVA'], ['Ceiling', l => l.ceiling + ' ft'], ['Parking', l => l.parking], ['Visits', l => l.days.join(', ')]];
    const best = (label, fn) => { if (!/Price|Per/.test(label)) return -1; let bi = 0; items.forEach((l, i) => { if (l.price / (/Per/.test(label) ? l.sqft : 1) < items[bi].price / (/Per/.test(label) ? items[bi].sqft : 1)) bi = i; }); return items.length > 1 ? bi : -1; };
    onMount(() => $$('[data-rm]').forEach(b => b.onclick = () => { S.compare = S.compare.filter(x => x !== b.dataset.rm); save(); window.HB.render(); }));
    return {
      title: 'Compare', nav: '', page: 'cmp', html: `
      <section class="cmp-h"><h1 class="cond">Side by side</h1><p class="lead">The lower price in each money row is marked. Remove one to add another.</p></section>
      <section class="cmp" style="--n:${items.length}" data-in>
        <div class="cmp-row head"><span></span>${items.map((l, i) => `<div class="cmp-c" style="--i:${i}"><a href="${href(l)}" class="cmp-ph">${l.kind === 'plot' ? miniPlan(l) : `<img src="img/${l.img}.webp" alt="">`}</a><a href="${href(l)}"><b>${esc(title(l))}</b></a><small>${where(l)}</small><button class="lnk" data-rm="${l.id}">Remove</button></div>`).join('')}</div>
        ${rows.map(([lab, fn]) => { const b = best(lab, fn); return `<div class="cmp-row"><span>${lab}</span>${items.map((l, i) => `<div class="${i === b ? 'best' : ''}">${fn(l)}</div>`).join('')}</div>`; }).join('')}
      </section>`
    };
  });
})();
