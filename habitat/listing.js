/* Habitat listing pages: a home template and a commercial template (plots have their own in plots.js) */
(function () {
  'use strict';
  const { D, S, save, $, $$, esc, ic, money, price, size, perUnit, marla, where, area, byId, title, toast, sheet, closeSheet, card, saveBtn, cmpBtn, route, onMount, reduced, spark, emi, count } = window.HB;
  const agent = id => D.AGENTS.find(a => a.id === id) || D.AGENTS[0];
  const ini = n => n.split(' ').map(x => x[0]).join('').slice(0, 2);
  const isFlat = l => /Flat|Penthouse|Upper/.test(l.type);

  /* floor plans: rooms on a 100 x 64 board, sized from the plot width */
  const PLANS = {
    g: [['Porch and parking', 0, 0, 34, 26, 'out'], ['Drawing room', 34, 0, 33, 26], ['Dining', 67, 0, 33, 26], ['Lounge', 0, 26, 46, 38], ['Kitchen', 46, 26, 24, 22], ['Guest bedroom', 70, 26, 30, 38], ['Store', 46, 48, 24, 16, 'sm']],
    f: [['Bedroom', 0, 0, 36, 32], ['Bedroom', 36, 0, 32, 32], ['TV lounge', 68, 0, 32, 32], ['Bedroom', 0, 32, 40, 32], ['Terrace', 40, 32, 60, 32, 'out']],
    s: [['Bedroom', 0, 0, 40, 34], ['Servant quarter', 40, 0, 26, 34, 'sm'], ['Laundry', 66, 0, 34, 34, 'sm'], ['Roof terrace', 0, 34, 100, 30, 'out']],
    flat: [['Lounge and dining', 0, 0, 46, 36], ['Kitchen', 46, 0, 22, 36], ['Bedroom', 68, 0, 32, 36], ['Bedroom', 0, 36, 34, 28], ['Bedroom', 34, 36, 32, 28], ['Balcony', 66, 36, 34, 28, 'out']]
  };
  const planFor = l => {
    if (isFlat(l)) return [['This floor', PLANS.flat.slice(0, 3 + Math.min(3, l.beds))]];
    const out = [['Ground floor', PLANS.g], ['First floor', PLANS.f]]; if (l.floors >= 3) out.push(['Second floor', PLANS.s]); return out;
  };
  const ft = (l, w, h) => { const W = isFlat(l) ? Math.sqrt(l.sqft * 1.6) : Math.min(90, Math.sqrt(l.sqft / 1.8) * 1.0); const k = W / 100; return `${Math.round(w * k)} × ${Math.round(h * k * 1.25)} ft`; };

  const visitWhen = l => S.visits.find(v => v.item === l.id && !v.cancelled && v.d >= new Date().setHours(0, 0, 0, 0));

  /* ---------- home ---------- */
  const homePage = l => {
    const a = area(l), ag = agent(l.agent), plans = planFor(l), rent = l.mode === 'rent';
    const sim = D.homes.filter(x => x.id !== l.id && x.mode === l.mode && (x.area === l.area || x.city === l.city)).slice(0, 4);
    const dots = [[34, 58, 'Lounge', 'Faces the lawn, gets morning light'], [72, 40, 'Windows', 'Double glazed, keeps the road noise out'], [56, 78, 'Floor', 'Porcelain tiles, laid last year']];
    onMount(() => {
      wireHome(l);
      window.HV.wireVisit($('.bk'), l);
    });
    return {
      title: title(l), nav: rent ? 'rent' : 'buy', page: 'listing', html: `
      <section class="lg-photos" data-in>
        <button class="lp t0" data-photo="0"><img src="img/${l.img}.webp" alt="${esc(l.type)} front"></button>
        ${l.gal.slice(0, 4).map((g, i) => `<button class="lp t${i + 1}" data-photo="${i + 1}" style="--i:${i + 1}"><img src="img/${g}.webp" alt="${D.ROOMS[g] || 'Inside'}" loading="lazy"></button>`).join('')}
        <button class="btn sm b-white lp-all" data-photo="0">${ic('grid')}All ${l.gal.length + 1} photos</button>
      </section>
      <section class="lg-wrap">
        <div class="lg-main">
          <nav class="crumb"><a href="#/search?mode=${l.mode}&kind=home">${rent ? 'Rent' : 'Buy'}</a>${ic('chev')}<a href="#/search?mode=${l.mode}&kind=home&city=${l.city}">${D.CITIES.find(c => c.id === l.city).name}</a>${ic('chev')}<a href="#/search?mode=${l.mode}&kind=home&city=${l.city}&area=${l.area}">${a.name}</a></nav>
          <p class="lg-kind">${l.type} ${rent ? 'to rent' : 'for sale'}${l.mine ? ', posted by you' : ''}</p>
          <h1 class="cond lg-t">${esc(title(l))}</h1>
          <div class="lg-pr"><b>${price(l)}</b><small>${rent ? `Deposit ${money(l.price * 2)}` : perUnit(l)}</small><span class="lg-acts">${saveBtn(l.id)}${cmpBtn(l.id)}</span></div>
          <ul class="stk" data-in>${[[ic('bed'), l.beds + ' beds', 'y'], [ic('bath'), l.baths + ' baths', 'w'], [ic('size'), size(l), 'b'], ['', 'Built ' + l.built, 'w'], [ic('car'), l.parking + ' parking', 'g'], ...(l.corner ? [['', 'Corner', 'y']] : []), ...(rent ? [['', l.furnished, 'w']] : []), ...(l.video ? [[ic('video'), 'Video visits', 'b']] : [])].map((s, i) => `<li class="s-${s[2]}" style="--i:${i};--r:${[-3, 2, -1.5, 3, -2.5, 1.5, -2, 2.5][i]}deg" tabindex="0">${s[0]}${s[1]}</li>`).join('')}</ul>

          <section class="lg-s"><h2 class="cond">From the owner</h2>
            <blockquote class="owner"><i>${ini(l.owner)}</i><div><p>${esc(l.note)}</p><small>${esc(l.owner)}, the owner (sample)</small></div></blockquote></section>

          <section class="lg-s"><h2 class="cond">Look around</h2><p class="muted">Tap a dot to read what the owner says about that part of the room.</p>
            <div class="dots-ph" data-in><img src="img/${l.gal[0]}.webp" alt="${D.ROOMS[l.gal[0]] || 'Inside'}" loading="lazy">
              ${dots.map((d, i) => `<button class="dot" style="left:${d[0]}%;top:${d[1]}%;--i:${i}" aria-label="${d[2]}" aria-expanded="false"><span></span></button><div class="dnote" style="left:${d[0]}%;top:${d[1]}%"><b>${d[2]}</b>${d[3]}</div>`).join('')}</div></section>

          <section class="lg-s"><h2 class="cond">Floor plan</h2>
            <div class="seg fp-tabs" role="tablist">${plans.map((p, i) => `<button role="tab" aria-selected="${i === 0}" data-fp="${i}">${p[0]}</button>`).join('')}</div>
            ${plans.map((p, i) => `<div class="fplan" data-fpp="${i}" ${i ? 'hidden' : ''} ${i ? '' : 'data-in'}>${p[1].map((r, k) => `<div class="room ${r[5] || ''}" style="left:${r[1]}%;top:${r[2] / 64 * 100}%;width:${r[3]}%;height:${r[4] / 64 * 100}%;--i:${k}"><b>${r[0]}</b><small>${ft(l, r[3], r[4])}</small></div>`).join('')}</div>`).join('')}
            <p class="note">Plan drawn from the owner's room list. Sizes are rounded.</p></section>

          <section class="lg-s"><h2 class="cond">What it has</h2>
            <div class="amen">${[['Main', ['Built in ' + l.built, l.floors + (l.floors > 1 ? ' floors' : ' floor'), ...l.features.filter(f => /power|Solar|Gas|Boring/.test(f))]], ['Rooms', [l.beds + ' bedrooms', l.baths + ' bathrooms', ...l.features.filter(f => /quarter|Store|Drawing/.test(f)), 'Kitchen']], ['Outside', [l.parking + ' parking spaces', ...l.features.filter(f => /Lawn|Roof/.test(f)), l.corner ? 'Corner plot' : 'Inner street']]].map(g => `<div><h3>${g[0]}</h3><ul>${g[1].map(x => `<li>${ic('check')}${x}</li>`).join('')}</ul></div>`).join('')}</div></section>

          <section class="lg-s"><h2 class="cond">What is near</h2>
            <ul class="near" data-in>${[['school', 'School', l.near.school], ['tree', 'Park', l.near.park], ['cart', 'Market', l.near.market], ['plusc', 'Hospital', l.near.hospital]].map((n, i) => `<li style="--i:${i};--w:${Math.max(8, 100 - n[2] * 16)}%">${ic(n[0])}<b>${n[1]}</b><span class="bar"><i></i></span><small>${n[2]} km</small></li>`).join('')}</ul>
            <p class="muted">${a.near.join(', ')}.</p></section>

          <section class="lg-s">${rent ? rentCost(l) : loan(l)}</section>

          <section class="lg-s trend" data-in><h2 class="cond">Prices in ${a.name}</h2><p class="muted">Sample index, last four years. 100 is where it started.</p>
            ${spark(a.trend, 600, 120, 'big')}<div class="tr-ax"><span>2023</span><span>2025</span><span>2026</span></div></section>

          <section class="lg-s"><h2 class="cond">When you can visit</h2>
            <div class="wk">${D.DAYS.map(d => `<span class="${l.days.includes(d) ? 'on' : ''}"><small>${d}</small><b>${l.days.includes(d) ? `${window.HB.hr(l.hours[0])} to ${window.HB.hr(l.hours[1])}` : 'Closed'}</b></span>`).join('')}</div></section>

          <section class="lg-s agent"><i class="av">${ini(ag.name)}</i><div><b>${ag.name}</b><span>${ag.agency}, on Habitat since ${ag.since} (sample)</span><a class="lnk" href="#/agent/${ag.id}">See their listings</a></div></section>

          <section class="lg-s safe"><h3>Before you pay anything</h3><ul><li>See the place in person or on a live video walk.</li><li>Check the owner's CNIC matches the papers.</li><li>Pay a token only through the society or a bank, never in cash to a stranger.</li></ul><button class="lnk" data-report>${ic('flag')}Report this listing</button></section>
        </div>
        <aside class="lg-side"><div class="bk">${window.HV.visitBlock(l)}</div></aside>
      </section>
      ${sim.length ? `<section class="rail-s"><h2 class="cond">More like this</h2><div class="cards c4">${sim.map((x, i) => card(x, { i })).join('')}</div></section>` : ''}
      <div class="mbar"><div><b>${price(l, true)}</b><small>${size(l)}, ${l.beds} beds</small></div><button class="btn b-ink" data-mbook>Book a visit</button></div>`
    };
  };

  const loan = l => `<h2 class="cond">What it costs a month</h2><p class="muted">Home finance, worked out live. Change the numbers.</p>
    <div class="loan" data-price="${l.price}">
      <label class="rng"><span>Down payment</span><b data-o="dp">30%</b><input type="range" name="dp" min="15" max="70" step="5" value="30"></label>
      <label class="rng"><span>Years</span><b data-o="yr">15</b><input type="range" name="yr" min="5" max="25" step="1" value="15"></label>
      <label class="rng"><span>Yearly rate</span><b data-o="rt">13%</b><input type="range" name="rt" min="8" max="22" step="0.5" value="13"></label>
      <div class="ln-out"><small>Monthly instalment</small><b>PKR <span data-emi>0</span></b><small data-ln></small></div>
    </div><p class="note">Sample rate. Banks set their own.</p>`;
  const rentCost = l => `<h2 class="cond">What you pay to move in</h2>
    <dl class="sumt"><div><dt>First month's rent</dt><dd>PKR ${money(l.price)}</dd></div><div><dt>Security deposit, two months, returned at the end</dt><dd>PKR ${money(l.price * 2)}</dd></div><div><dt>Advance, one month</dt><dd>PKR ${money(l.price)}</dd></div><div class="tot"><dt>To move in</dt><dd>PKR ${money(l.price * 4)}</dd></div></dl>
    <p class="muted">Rent goes up 10% a year on most agreements here. Year two would be PKR ${money(Math.round(l.price * 1.1 / 1000) * 1000)}.</p>`;

  const wireHome = l => {
    const imgs = [l.img, ...l.gal];
    $$('[data-photo]').forEach(b => b.onclick = () => lightbox(imgs, +b.dataset.photo));
    $$('.dot').forEach(b => b.onclick = () => { const on = b.getAttribute('aria-expanded') === 'true'; $$('.dot').forEach(x => x.setAttribute('aria-expanded', 'false')); b.setAttribute('aria-expanded', String(!on)); });
    $$('.stk li').forEach(s => { const w = () => { if (reduced()) return; s.classList.remove('wob'); void s.offsetWidth; s.classList.add('wob'); }; s.onclick = w; s.onkeydown = e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), w()); });
    $$('[data-fp]').forEach(b => b.onclick = () => { $$('[data-fp]').forEach(x => x.setAttribute('aria-selected', 'false')); b.setAttribute('aria-selected', 'true'); $$('[data-fpp]').forEach(p => { const on = p.dataset.fpp === b.dataset.fp; p.hidden = !on; if (on) { p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); } }); });
    const ln = $('.loan'); if (ln) { const P = +ln.dataset.price; const upd = () => { const dp = +ln.querySelector('[name=dp]').value, yr = +ln.querySelector('[name=yr]').value, rt = +ln.querySelector('[name=rt]').value; $('[data-o=dp]', ln).textContent = dp + '%'; $('[data-o=yr]', ln).textContent = yr; $('[data-o=rt]', ln).textContent = rt + '%'; const L = P * (1 - dp / 100); count($('[data-emi]', ln), emi(L, rt, yr)); $('[data-ln]', ln).textContent = `Loan of PKR ${money(Math.round(L / 1e5) * 1e5)}, down payment PKR ${money(Math.round(P * dp / 100 / 1e5) * 1e5)}`; }; $$('input', ln).forEach(i => i.oninput = upd); upd(); }
    const rp = $('[data-report]'); if (rp) rp.onclick = () => { const d = sheet(`<h2 class="cond">Report this listing</h2>${['The price or details are wrong', 'It is already sold or rented', 'The photos are not of this place', 'Someone asked for money before a visit'].map((x, i) => `<label class="opt sm"><input type="radio" name="rr" ${i ? '' : 'checked'}><span><b>${x}</b></span></label>`).join('')}<button class="btn big b-ink" data-ok>Send report</button>`); $('[data-ok]', d).onclick = () => { closeSheet(); toast('Report kept. Habitat would check this listing.'); }; };
    const mb = $('[data-mbook]'); if (mb) mb.onclick = () => window.HV.visitSheet(l);
  };
  const lightbox = (imgs, at) => {
    const d = sheet(`<div class="lbx">${imgs.map((g, i) => `<figure><img src="img/${g}.webp" alt="${D.ROOMS[g] || 'Front'}" ${Math.abs(i - at) > 1 ? 'loading="lazy"' : ''}><figcaption>${D.ROOMS[g] || 'Front'}, ${i + 1} of ${imgs.length}</figcaption></figure>`).join('')}</div>`, 'lb');
    const r = $('.lbx', d); requestAnimationFrame(() => r.scrollTo({ left: r.clientWidth * at, behavior: 'instant' }));
  };
  window.HB.lightbox = lightbox;

  /* ---------- commercial ---------- */
  const comPage = l => {
    const a = area(l), ag = agent(l.agent), rent = l.mode === 'rent';
    const floors = l.type === 'Office building' ? 8 : l.type === 'Warehouse' || l.type === 'Shop' ? 1 : 10;
    const on = (/Floors? (\d+)(?: to (\d+))?/.exec(l.floor) || []).slice(1).filter(Boolean).map(Number);
    const fit = l.type === 'Office' || l.type === 'Office building' ? `About ${Math.round(l.sqft / 70)} desks at 70 sq ft each` : l.type === 'Shop' ? `A shopfront ${l.frontage} ft wide` : `About ${Math.round(l.sqft / 15)} pallet spaces on the floor`;
    const sim = D.coms.filter(x => x.id !== l.id && x.type.split(' ')[0] === l.type.split(' ')[0]).slice(0, 4);
    onMount(() => {
      window.HV.wireVisit($('.bk'), l);
      const ls = $('.lease'); if (ls) { const upd = () => { const y = +$('[name=yrs]', ls).value; $('[data-o=yrs]', ls).textContent = y + (y > 1 ? ' years' : ' year'); let tot = 0, m = l.price; const rows = []; for (let k = 0; k < y; k++) { rows.push(m); tot += m * 12; m = Math.round(m * 1.1 / 1000) * 1000; } $('.ls-bars', ls).innerHTML = rows.map((v, i) => `<i style="--h:${(v / rows[rows.length - 1] * 100).toFixed(0)}%;--i:${i}"><small>Y${i + 1}</small></i>`).join(''); count($('[data-tot]', ls), tot, v => money(Math.round(v / 1e5) * 1e5)); }; $('[name=yrs]', ls).oninput = upd; upd(); }
      const mb = $('[data-mbook]'); if (mb) mb.onclick = () => window.HV.visitSheet(l);
      $$('[data-photo]').forEach(b => b.onclick = () => lightbox([l.img], 0));
    });
    return {
      title: title(l), nav: 'com', page: 'listing com', html: `
      <section class="cm-hero" data-in><button class="cm-ph" data-photo="0"><img src="img/${l.img}.webp" alt="${esc(l.type)}"></button>
        <div class="cm-cap"><p class="lg-kind">${l.type} ${rent ? 'to rent' : 'for sale'}</p><h1 class="cond">${esc(title(l))}</h1><p>${where(l)}</p></div></section>
      <section class="cm-strip" data-in>${[['Size', size(l)], ['Floor', l.floor], ['Power load', l.power + ' kVA'], ['Ceiling', l.ceiling + ' ft'], ['Parking', l.parking], ...(l.frontage ? [['Frontage', l.frontage + ' ft']] : [])].map((x, i) => `<div style="--i:${i}"><small>${x[0]}</small><b>${x[1]}</b></div>`).join('')}</section>
      <section class="lg-wrap">
        <div class="lg-main">
          <nav class="crumb"><a href="#/search?kind=com&mode=${l.mode}">Commercial</a>${ic('chev')}<a href="#/search?kind=com&mode=${l.mode}&city=${l.city}&area=${l.area}">${a.name}</a></nav>
          <div class="lg-pr"><b>${price(l)}</b><small>${perUnit(l)}</small><span class="lg-acts">${saveBtn(l.id)}${cmpBtn(l.id)}</span></div>
          <section class="lg-s"><h2 class="cond">What fits</h2><p class="lead">${fit}. ${esc(l.note)}</p></section>
          ${floors > 1 ? `<section class="lg-s"><h2 class="cond">Where it sits</h2><div class="stack" data-in>${Array.from({ length: floors }, (_, k) => floors - k).map((f, k) => `<div class="${l.type === 'Office building' || on.includes(f) || (on.length === 2 && f >= on[0] && f <= on[1]) ? 'on' : ''}" style="--i:${k}"><span>Floor ${f}</span></div>`).join('')}<div class="gf"><span>Ground</span></div></div></section>` : ''}
          ${rent ? `<section class="lg-s"><h2 class="cond">Lease cost</h2><p class="muted">Rent rises 10% each year on a standard lease. Slide to the length you want.</p>
            <div class="lease"><label class="rng"><span>Lease length</span><b data-o="yrs">3 years</b><input type="range" name="yrs" min="1" max="7" value="3"></label><div class="ls-bars" aria-hidden="true"></div>
            <dl class="sumt"><div><dt>Security, three months</dt><dd>PKR ${money(l.price * 3)}</dd></div><div class="tot"><dt>Rent over the lease</dt><dd>PKR <span data-tot>0</span></dd></div></dl></div></section>`
        : `<section class="lg-s"><h2 class="cond">Price</h2><dl class="sumt"><div><dt>Asking</dt><dd>PKR ${money(l.price)}</dd></div><div><dt>Per sq ft</dt><dd>PKR ${money(Math.round(l.price / l.sqft))}</dd></div><div><dt>Transfer fee, about 1%</dt><dd>PKR ${money(Math.round(l.price / 100 / 1e4) * 1e4)}</dd></div></dl></section>`}
          <section class="lg-s"><h2 class="cond">What is near</h2><ul class="near" data-in>${[['tree', 'Park', l.near.park], ['cart', 'Food and shops', l.near.market], ['plusc', 'Hospital', l.near.hospital]].map((n, i) => `<li style="--i:${i};--w:${Math.max(8, 100 - n[2] * 16)}%">${ic(n[0])}<b>${n[1]}</b><span class="bar"><i></i></span><small>${n[2]} km</small></li>`).join('')}</ul><p class="muted">${a.near.join(', ')}.</p></section>
          <section class="lg-s"><h2 class="cond">Visits</h2><div class="wk">${D.DAYS.map(d => `<span class="${l.days.includes(d) ? 'on' : ''}"><small>${d}</small><b>${l.days.includes(d) ? '10am to 5pm' : 'Closed'}</b></span>`).join('')}</div></section>
          <section class="lg-s agent"><i class="av">${ini(ag.name)}</i><div><b>${ag.name}</b><span>${ag.agency}, on Habitat since ${ag.since} (sample)</span><a class="lnk" href="#/agent/${ag.id}">See their listings</a></div></section>
        </div>
        <aside class="lg-side"><div class="bk">${window.HV.visitBlock(l)}</div></aside>
      </section>
      ${sim.length ? `<section class="rail-s"><h2 class="cond">Similar places</h2><div class="cards c4">${sim.map((x, i) => card(x, { i })).join('')}</div></section>` : ''}
      <div class="mbar"><div><b>${price(l, true)}</b><small>${size(l)}</small></div><button class="btn b-ink" data-mbook>Book a visit</button></div>`
    };
  };

  route(/^\/l\/([\w-]+)$/, ([id]) => {
    const l = byId(id); if (!l) return { html: '<section class="flow"><div class="empty"><h1 class="cond">This listing has gone.</h1><a class="btn b-ink" href="#/search">Browse homes</a></div></section>' };
    if (l.kind === 'plot') { setTimeout(() => window.HB.go('#/plot/' + id)); return { html: '' }; }
    if (!S.seen.includes(id)) { S.seen = [id, ...S.seen].slice(0, 12); save(); }
    return l.kind === 'com' ? comPage(l) : homePage(l);
  });
})();
