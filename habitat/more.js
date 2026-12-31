/* Habitat: new projects, agents, area guides and tools */
(function () {
  'use strict';
  const { D, S, save, $, $$, esc, ic, money, size, where, byId, toast, sheet, closeSheet, card, route, onMount, spark, emi, count, reduced, uid } = window.HB;
  const STAGES = ['Land bought', 'Approvals', 'Digging', 'Structure', 'Finishing', 'Handover'];
  const ini = n => n.split(' ').map(x => x[0]).join('').slice(0, 2);

  /* ---------- projects ---------- */
  route(/^\/projects$/, () => ({
    title: 'New projects', nav: 'proj', page: 'proj', html: `
    <section class="pg-head" data-in><h1 class="cond">New projects, paid in parts.</h1><p class="lead">Buildings and villas still going up, sold on instalment plans. See how far along each one is and what you would pay each month.</p></section>
    <section class="projs">${D.PROJECTS.map((p, i) => { const a = D.AREA[p.area]; const lo = Math.min(...p.units.map(u => u[2])); return `<a class="proj" href="#/project/${p.id}" data-in style="--i:${i}">
      <div class="pj-ph"><img src="img/${p.img}.webp" alt="" loading="lazy"></div>
      <div class="pj-b"><span class="pj-k">${p.kind}</span><h2>${p.name}</h2><p>${a.name}, ${D.CITIES.find(c => c.id === a.city).name}</p>
      <dl><div><dt>From</dt><dd>PKR ${money(lo)}</dd></div><div><dt>Down</dt><dd>${p.down}%</dd></div><div><dt>Spread over</dt><dd>${p.months} months</dd></div></dl>
      <div class="pj-prog" style="--s:${p.stage}"><i></i></div><small>${STAGES[p.stage]}, ready ${p.ready}</small></div></a>`; }).join('')}</section>`
  }));
  route(/^\/project\/([\w-]+)$/, ([id], q) => {
    const p = D.PROJECTS.find(x => x.id === id); if (!p) return { html: '<p class="empty">Not here.</p>' };
    const a = D.AREA[p.area], u = p.units[Math.min(p.units.length - 1, +(q.u || 0))];
    const down = Math.round(u[2] * p.down / 100 / 1e4) * 1e4, poss = Math.round(u[2] * .1 / 1e4) * 1e4, each = Math.round((u[2] - down - poss) / p.months / 1e3) * 1e3;
    onMount(() => {
      const b = $('.pj-bars'); if (b) b.addEventListener('in', () => b.classList.add('grow'));
      const ask = $('[data-ask]'); if (ask) ask.onclick = () => { const d = sheet(`<h2 class="cond">Ask about a ${u[0]}</h2><p class="muted">${p.name}. The ${p.by} sales office would call you back.</p><label class="fl"><span>Name</span><input autocomplete="name"></label><label class="fl"><span>Phone</span><input inputmode="tel" autocomplete="tel"></label><button class="btn big b-ink" data-ok>Send</button><p class="note">Nothing is sent in this concept. The request is kept under My Habitat.</p>`); $('[data-ok]', d).onclick = () => { const [n, ph] = $$('input', d); if (n.value.trim().length < 2 || ph.value.replace(/\D/g, '').length < 10) { if (!$('.err', d)) ph.insertAdjacentHTML('afterend', '<small class="err">Add a name and a phone number with at least 10 digits.</small>'); return; } S.offers.unshift({ id: uid('o'), proj: p.id, unit: u[0], amount: u[2], at: Date.now() }); save(); closeSheet(); toast('Request kept under My Habitat, Offers'); }; };
    });
    const pays = [down, ...Array.from({ length: Math.ceil(p.months / 6) }, () => each * 6), poss];
    return {
      title: p.name, nav: 'proj', page: 'project', html: `
      <section class="pj-hero" data-in><img src="img/${p.img}.webp" alt=""><div class="pj-cap"><span class="pj-k">${p.kind} by ${p.by}</span><h1 class="cond">${p.name}</h1><p>${a.name}, ${D.CITIES.find(c => c.id === a.city).name}. Ready ${p.ready}.</p></div></section>
      <section class="pj-wrap">
        <div><h2 class="cond">How far along</h2>
          <ol class="pj-steps" data-in>${STAGES.map((s, i) => `<li class="${i < p.stage ? 'done' : i === p.stage ? 'on' : ''}" style="--i:${i}"><i>${i < p.stage ? ic('check') : ''}</i>${s}</li>`).join('')}</ol>
          <p class="lead">${p.about}</p></div>
        <div class="pj-calc"><h2 class="cond">Pick a unit</h2>
          <div class="chips">${p.units.map((x, i) => `<a class="chip ${x === u ? 'on' : ''}" href="#/project/${p.id}?u=${i}">${x[0]}</a>`).join('')}</div>
          <dl class="sumt"><div><dt>${u[0]}, ${u[1].toLocaleString('en-PK')} sq ft</dt><dd>PKR ${money(u[2])}</dd></div><div><dt>Down payment, ${p.down}%</dt><dd>PKR ${money(down)}</dd></div><div><dt>${p.months} monthly instalments</dt><dd>PKR ${money(each)} each</dd></div><div><dt>At handover, 10%</dt><dd>PKR ${money(poss)}</dd></div></dl>
          <div class="pj-bars" data-in aria-hidden="true">${pays.map((v, i) => `<i style="--h:${(v / Math.max(...pays) * 100).toFixed(0)}%;--i:${i}" class="${i === 0 ? 'dn' : i === pays.length - 1 ? 'ps' : ''}"></i>`).join('')}</div>
          <p class="muted">Bars: down payment, then each six months of instalments, then handover.</p>
          <button class="btn big b-sun" data-ask>Ask about this unit</button></div>
      </section>`
    };
  });

  /* ---------- agents ---------- */
  route(/^\/agents$/, () => ({
    title: 'Agents', nav: '', page: 'agents', html: `
    <section class="pg-head" data-in><h1 class="cond">Agents and sales offices</h1><p class="lead">Who handles the listings on Habitat. All sample people for this concept.</p></section>
    <section class="agents">${D.AGENTS.map((a, i) => { const n = D.listings.filter(l => l.agent === a.id).length, np = D.plots.filter(p => p.agent === a.id && window.HP.st(p) === 'av').length; return `<a class="agc" href="#/agent/${a.id}" data-in style="--i:${i}"><i class="av">${ini(a.name)}</i><b>${a.name}</b><span>${a.agency}</span><small>${D.CITIES.find(c => c.id === a.city).name}, since ${a.since}</small><p>${n} listings${np ? `, ${np} free plots` : ''}</p></a>`; }).join('')}</section>`
  }));
  route(/^\/agent\/([\w-]+)$/, ([id]) => {
    const a = D.AGENTS.find(x => x.id === id); if (!a) return { html: '<p class="empty">Not here.</p>' };
    const ls = D.listings.filter(l => l.agent === a.id);
    return {
      title: a.name, nav: '', page: 'agent', html: `
      <section class="ag-h" data-in><i class="av big">${ini(a.name)}</i><div><h1 class="cond">${a.name}</h1><p class="lead">${a.agency}. Works in ${a.areas.map(x => D.AREA[x].name).join(', ')}. On Habitat since ${a.since} (sample).</p></div></section>
      <section class="rail-s"><h2 class="cond">${ls.length} listings</h2><div class="cards c3">${ls.map((l, i) => card(l, { i })).join('')}</div></section>`
    };
  });

  /* ---------- areas ---------- */
  route(/^\/areas$/, (m, q) => ({
    title: 'Area guides', nav: '', page: 'areas', html: `
    <section class="pg-head" data-in><h1 class="cond">Know the area first.</h1><p class="lead">What each neighbourhood is like, what is near, and where prices have gone. The price lines are a sample index for this concept.</p>
      <div class="chips">${[['', 'All'], ...D.CITIES.map(c => [c.id, c.name])].map(([c, n]) => `<a class="chip ${(q.city || '') === c ? 'on' : ''}" href="#/areas${c ? '?city=' + c : ''}">${n}</a>`).join('')}</div></section>
    <section class="areas">${D.AREAS.filter(a => !q.city || a.city === q.city).map((a, i) => { const ch = ((a.trend[7] / a.trend[0] - 1) * 100).toFixed(0); return `<a class="arc" href="#/area/${a.id}" data-in style="--i:${i % 8}"><div class="ar-ph"><img src="img/${a.img}.webp" alt="" loading="lazy"></div><div class="ar-b"><b>${a.name}</b><small>${D.CITIES.find(c => c.id === a.city).name}</small>${spark(a.trend, 200, 44)}<span class="ar-ch ${ch < 0 ? 'dn' : ''}">${ch > 0 ? '+' : ''}${ch}% in four years</span></div></a>`; }).join('')}</section>`
  }));
  route(/^\/area\/([\w-]+)$/, ([id]) => {
    const a = D.AREA[id]; if (!a) return { html: '<p class="empty">Not here.</p>' };
    const c = D.CITIES.find(x => x.id === a.city);
    const n = (k, m) => D.listings.filter(l => l.area === id && l.kind === k && l.mode === m).length;
    const np = D.plots.filter(p => p.area === id && window.HP.st(p) === 'av').length;
    const ls = D.listings.filter(l => l.area === id).slice(0, 6);
    return {
      title: a.name, nav: '', page: 'area', html: `
      <section class="pj-hero area-h" data-in><img src="img/${a.img}.webp" alt=""><div class="pj-cap"><span class="pj-k">${c.name}</span><h1 class="cond">${a.name}</h1><p>${a.note}</p></div></section>
      <section class="ar-wrap">
        <div class="trend" data-in><h2 class="cond">Price index</h2><p class="muted">Sample, every six months since 2023. 100 is where it started.</p>${spark(a.trend, 640, 160, 'big')}<div class="tr-ax"><span>2023</span><span>2024</span><span>2025</span><span>2026</span></div></div>
        <div class="ar-side"><h2 class="cond">On Habitat now</h2><ul class="ar-n">
          ${[['Homes to buy', n('home', 'sale'), `#/search?kind=home&mode=sale&city=${a.city}&area=${id}`], ['Homes to rent', n('home', 'rent'), `#/search?kind=home&mode=rent&city=${a.city}&area=${id}`], ['Commercial', n('com', 'sale') + n('com', 'rent'), `#/search?kind=com&city=${a.city}&area=${id}`], ...(a.society ? [['Free plots', np, `#/society/${a.society}`]] : [])].map(x => `<li><a href="${x[2]}"><b>${x[1]}</b><span>${x[0]}</span>${ic('chev')}</a></li>`).join('')}
        </ul><h3>Close by</h3><ul class="ticks">${a.near.map(x => `<li>${ic('pin')}<span>${x}</span></li>`).join('')}</ul></div>
      </section>
      ${ls.length ? `<section class="rail-s"><h2 class="cond">In ${a.name}</h2><div class="cards c3">${ls.map((l, i) => card(l, { i })).join('')}</div></section>` : ''}`
    };
  });

  /* ---------- tools ---------- */
  route(/^\/tools(?:\/(\w+))?$/, ([t], q) => {
    t = t || 'convert';
    onMount(() => ({ convert: wConvert, loan: wLoan, build: wBuild })[t](q));
    return {
      title: 'Tools', nav: 'tools', page: 'tools', html: `
      <section class="pg-head" data-in><h1 class="cond">Work it out.</h1><p class="lead">Three tools people ask for most on property sites: units, monthly cost and what a house costs to build.</p>
        <div class="seg big tl-tabs" role="tablist">${[['convert', 'Area units'], ['loan', 'Home loan'], ['build', 'Build cost']].map(([k, n]) => `<a role="tab" aria-selected="${t === k}" class="${t === k ? 'on' : ''}" href="#/tools/${k}">${n}</a>`).join('')}</div></section>
      <section class="tool" data-in>${({ convert: tConvert, loan: tLoan, build: tBuild })[t](q)}</section>`
    };
  });
  const UNITS = [['marla', 'Marla'], ['kanal', 'Kanal'], ['sqft', 'Square feet'], ['sqyd', 'Square yards'], ['sqm', 'Square metres'], ['acre', 'Acres']];
  const tConvert = () => `<div class="tl-grid"><div class="tl-in">
      <label class="fl"><span>Size</span><input type="number" inputmode="decimal" min="0" step="any" value="10" name="v"></label>
      <label class="fl"><span>Unit</span><select name="u">${UNITS.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select></label>
      <fieldset class="fl"><legend>One marla is</legend><div class="seg"><button type="button" data-mu="225" aria-pressed="${S.unit === 225}">225 sq ft</button><button type="button" data-mu="272.25" aria-pressed="${S.unit === 272.25}">272.25 sq ft</button></div></fieldset>
      <p class="note">Most Lahore and Islamabad societies count 225 sq ft. Old land records use 272.25. Habitat lists everything at 225.</p></div>
    <div class="tl-out"><ul class="cv">${UNITS.map(([v, n]) => `<li><span>${n}</span><b data-cv="${v}">0</b></li>`).join('')}</ul><div class="tiles" aria-hidden="true"></div><p class="muted" data-tl></p></div></div>`;
  const wConvert = () => {
    const v = $('[name=v]'), u = $('[name=u]');
    const upd = () => {
      const m = S.unit; const sq = { marla: m, kanal: m * 20, sqft: 1, sqyd: 9, sqm: 10.7639, acre: 43560 };
      const ft = (+v.value || 0) * sq[u.value];
      UNITS.forEach(([k]) => count($(`[data-cv="${k}"]`), ft / sq[k], x => x >= 100 ? Math.round(x).toLocaleString('en-PK') : (Math.round(x * 100) / 100).toString(), 400));
      const n = Math.min(80, Math.round(ft / m)); const tl = $('.tiles');
      tl.innerHTML = Array.from({ length: n }, (_, i) => `<i style="--i:${i}"></i>`).join('');
      $('[data-tl]').textContent = n ? `Each square is one marla. ${ft / m > 80 ? 'Showing the first 80.' : ''}` : '';
    };
    v.oninput = upd; u.onchange = upd;
    $$('[data-mu]').forEach(b => b.onclick = () => { S.unit = +b.dataset.mu; save(); $$('[data-mu]').forEach(x => x.setAttribute('aria-pressed', x === b)); upd(); });
    upd();
  };
  const tLoan = () => `<div class="tl-grid"><div class="tl-in loan2">
      <label class="rng"><span>Price</span><b data-o="p">PKR 3 crore</b><input type="range" name="p" min="5000000" max="200000000" step="500000" value="30000000"></label>
      <label class="rng"><span>Down payment</span><b data-o="dp">30%</b><input type="range" name="dp" min="15" max="70" step="5" value="30"></label>
      <label class="rng"><span>Years</span><b data-o="yr">15</b><input type="range" name="yr" min="5" max="25" value="15"></label>
      <label class="rng"><span>Yearly rate</span><b data-o="rt">13%</b><input type="range" name="rt" min="8" max="22" step="0.5" value="13"></label></div>
    <div class="tl-out"><small>Each month</small><b class="tl-big">PKR <span data-emi>0</span></b>
      <div class="split" aria-hidden="true"><i class="pr"></i><i class="in"></i></div><p class="split-k"><span><i class="pr"></i>Loan <b data-lp></b></span><span><i class="in"></i>Interest <b data-li></b></span></p>
      <p class="note">Sample rate. Banks set their own and add fees.</p></div></div>`;
  const wLoan = () => {
    const g = n => +$(`[name=${n}]`).value;
    const upd = () => {
      const P = g('p'), dp = g('dp'), yr = g('yr'), rt = g('rt'); const L = P * (1 - dp / 100), m = emi(L, rt, yr), I = m * yr * 12 - L;
      $('[data-o=p]').textContent = 'PKR ' + money(P); $('[data-o=dp]').textContent = dp + '%'; $('[data-o=yr]').textContent = yr; $('[data-o=rt]').textContent = rt + '%';
      count($('[data-emi]'), m); $('[data-lp]').textContent = 'PKR ' + money(Math.round(L / 1e5) * 1e5); $('[data-li]').textContent = 'PKR ' + money(Math.round(I / 1e5) * 1e5);
      $('.split .pr').style.transform = `scaleX(${L / (L + I)})`; $('.split .in').style.transform = `scaleX(${I / (L + I)})`;
    };
    $$('.loan2 input').forEach(i => i.oninput = upd); upd();
  };
  const BUILD = [['grey', 'Grey structure only', 3300], ['std', 'Standard finish', 6500], ['prem', 'Premium finish', 9800]];
  const tBuild = q => `<div class="tl-grid"><div class="tl-in">
      <label class="fl"><span>Plot</span><select name="pl">${[[1125, '5 marla'], [1800, '8 marla'], [2250, '10 marla'], [4500, '1 kanal'], [9000, '2 kanal']].map(([v, n]) => `<option value="${v}" ${+q.sqft === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <fieldset class="fl"><legend>Storeys</legend><div class="seg">${[1, 2, 3].map(n => `<button type="button" data-st="${n}" aria-pressed="${n === 2}">${n}</button>`).join('')}</div></fieldset>
      <fieldset class="fl"><legend>Finish</legend>${BUILD.map(([v, n, r], i) => `<label class="opt sm"><input type="radio" name="fin" value="${v}" ${i === 1 ? 'checked' : ''}><span><b>${n}</b><small>About PKR ${r.toLocaleString('en-PK')} per sq ft</small></span></label>`).join('')}</fieldset>
      <label class="opt sm"><input type="checkbox" name="bs"><span><b>Add a basement</b></span></label></div>
    <div class="tl-out"><small>Covered area</small><b class="tl-mid"><span data-ca>0</span> sq ft</b><small>Rough cost to build</small><b class="tl-big">PKR <span data-bc>0</span></b>
      <div class="house" aria-hidden="true"><div class="hs-fl"></div></div>
      <ul class="brk">${[['Structure', 'st'], ['Finishing', 'fi'], ['Electrics and plumbing', 'ep'], ['Doors and windows', 'dw']].map(([n, k]) => `<li><span>${n}</span><i><b data-bk="${k}"></b></i><small data-bv="${k}"></small></li>`).join('')}</ul>
      <p class="note">Sample rates for this concept, before the cost of the plot. <span data-mo></span></p></div></div>`;
  const wBuild = () => {
    let fl = 2;
    const upd = () => {
      const pl = +$('[name=pl]').value, fin = $('[name=fin]:checked').value, bs = $('[name=bs]').checked;
      const ca = Math.round(pl * .8 * fl + (bs ? pl * .7 : 0)); const rate = BUILD.find(b => b[0] === fin)[2]; const tot = ca * rate;
      count($('[data-ca]'), ca); count($('[data-bc]'), tot, v => money(Math.round(v / 1e5) * 1e5));
      const sh = fin === 'grey' ? { st: .78, fi: .02, ep: .12, dw: .08 } : fin === 'std' ? { st: .45, fi: .3, ep: .13, dw: .12 } : { st: .32, fi: .42, ep: .12, dw: .14 };
      Object.entries(sh).forEach(([k, v]) => { $(`[data-bk="${k}"]`).style.transform = `scaleX(${v})`; $(`[data-bv="${k}"]`).textContent = 'PKR ' + money(Math.round(tot * v / 1e5) * 1e5); });
      $('.house').innerHTML = (bs ? '<div class="hs-b"></div>' : '') + Array.from({ length: fl }, (_, i) => `<div class="hs-fl" style="--i:${i}"></div>`).join('') + '<div class="hs-roof"></div>';
      $('[data-mo]').textContent = `Building takes about ${8 + fl * 3 + (bs ? 2 : 0)} months.`;
    };
    $$('[data-st]').forEach(b => b.onclick = () => { fl = +b.dataset.st; $$('[data-st]').forEach(x => x.setAttribute('aria-pressed', x === b)); upd(); });
    $$('.tl-in select, .tl-in input').forEach(i => i.onchange = upd); upd();
  };
})();
