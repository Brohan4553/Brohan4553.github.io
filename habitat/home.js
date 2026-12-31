/* Habitat home: built from the working pieces. Each section has its own motion (see style.css, "home"). */
(function () {
  'use strict';
  const { D, S, $, $$, esc, ic, money, price, size, marla, where, byId, title, card, miniPlan, route, go, onMount, reduced, spark, count, nextDays, slots, slotTxt, emi } = window.HB;
  const n = f => D.listings.filter(f).length;
  const free = id => D.plots.filter(p => p.soc === id && window.HP.st(p) === 'av').length;

  route(/^\/$/, () => {
    const deck = ['h03', 'se-B-215', 'c07', 'f06'].map(byId).filter(Boolean);
    const fresh = [...D.listings].sort((a, b) => a.posted - b.posted).slice(0, 10);
    const seen = S.seen.map(byId).filter(Boolean).slice(0, 6);
    /* counts come from the same filter the search page uses, so a tile and its results always agree */
    const cnt = q => window.HB.filter(Object.fromEntries(new URLSearchParams(q))).r.length;
    const SIZES = [
      ['10 marla houses', 'kind=home&type=House&sz=m', 'h06'],
      ['1 kanal houses', 'kind=home&type=House&sz=k', 'h02'],
      ['Flats', 'kind=home&type=Flat', 'f04'],
      ['Farmhouses', 'kind=home&type=Farmhouse', 'h11'],
      ['Portions to rent', 'kind=home&mode=rent&type=Upper portion', 'h24'],
      ['Homes to rent', 'kind=home&mode=rent', 'h14'],
      ['5 marla plots', 'kind=plot&sz=s', 'l08'],
      ['1 kanal plots', 'kind=plot&sz=k', 'l07'],
      ['Farm plots', null, 'l11'],
      ['Offices', 'kind=com&type=Office&mode=rent', 'c03'],
      ['Shops', 'kind=com&type=Shop&mode=rent', 'c10'],
      ['Warehouses', 'kind=com&type=Warehouse&mode=rent', 'c13']
    ].map(([t, q, img]) => [t, q ? '#/search?' + q.replace(/ /g, '%20') : '#/society/ch', q ? cnt(q) : free('ch'), img]);
    onMount(mountHome);
    return {
      title: '', nav: 'home', page: 'home', html: `
      <section class="hero">
        <div class="hx">
          <h1 class="cond h-t"><span><i>Find it,</i></span><span><i>then go</i></span><span><i>and see it.</i></span></h1>
          <p class="h-sub">Houses, flats, plots and commercial space in Lahore, Karachi and Islamabad. Book a visit inside the listing, or pick a plot straight off the society map.</p>
          <form class="find" data-find>
            <div class="tabs" role="tablist">${[['buy', 'Buy'], ['rent', 'Rent'], ['plot', 'Plots'], ['com', 'Commercial']].map(([k, t], i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-ft="${k}">${t}</button>`).join('')}</div>
            <div class="frow2">
              <label class="fld"><small>City</small><select name="city">${D.CITIES.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}</select></label>
              <label class="fld" data-fa><small>Area</small><select name="area"></select></label>
              <label class="fld" data-fb><small>Budget</small><select name="pr"></select></label>
              <button class="btn b-sun go">${ic('search')}<span>Search</span></button>
            </div>
          </form>
        </div>
        <div class="deckwrap" aria-roledescription="carousel" aria-label="Listings to look at">
          <div class="deck">${deck.map((l, i) => `<a class="dcard" href="${l.kind === 'plot' ? '#/plot/' : '#/l/'}${l.id}" style="--k:${i}" draggable="false"><div class="dph">${l.kind === 'plot' ? miniPlan(l) : `<img src="img/${l.img}.webp" alt="" draggable="false">`}</div><span class="dkind t-${l.kind}">${l.kind === 'plot' ? 'Plot' : l.type}${l.mode === 'rent' ? ' to rent' : ''}</span><div class="dinfo"><b>${price(l)}</b><span>${esc(title(l))}</span><small>${where(l)}</small></div></a>`).join('')}</div>
          <button class="stk2 s1" style="--r:-8deg">Video visits</button><button class="stk2 s2" style="--r:6deg">Plots on the map</button><button class="stk2 s3" style="--r:-4deg">Hold a plot 7 days</button>
          <div class="dctl"><div class="ddots">${deck.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div><button class="btn sm b-white" data-dnext>Next</button></div>
        </div>
      </section>

      <section class="h-doors">
        <h2 class="cond" data-in>Three ways in.</h2>
        <div class="bento">
          <a class="blk dr-home" href="#/search?kind=home" data-in style="--i:0"><h3 class="cond">Homes</h3><p>${n(l => l.kind === 'home')} houses, flats, portions and farmhouses to buy or rent.</p><div class="kinds"><span>House</span><span>Flat</span><span>Upper portion</span><span>Farmhouse</span></div><div class="pic"><img src="img/h01.webp" alt="" loading="lazy"></div></a>
          <a class="blk dr-plot" href="#/plots" data-in style="--i:1"><h3 class="cond">Plots</h3><p>${D.plots.filter(p => window.HP.st(p) === 'av').length} free plots in four societies, each one on the map.</p><div class="legend"><span><i class="s-av"></i>Free</span><span><i class="s-res"></i>On hold</span><span><i class="s-sold"></i>Sold</span></div><div class="pic map">${window.HP.board(D.SOCS[2])}</div></a>
          <a class="blk dr-com" href="#/search?kind=com&mode=rent" data-in style="--i:2"><h3 class="cond">Commercial</h3><p>${n(l => l.kind === 'com')} offices, shops and warehouses, with power load and ceiling height up front.</p><div class="kinds"><span>Office</span><span>Shop</span><span>Warehouse</span></div><div class="pic"><img src="img/c02.webp" alt="" loading="lazy"></div></a>
          <a class="blk dr-proj" href="#/projects" data-in style="--i:3"><h3 class="cond">New projects</h3><p>${D.PROJECTS.length} buildings going up, paid in parts.</p><div class="pic"><img src="img/f12.webp" alt="" loading="lazy"></div></a>
        </div>
      </section>

      ${seen.length ? `<section class="h-seen" data-in><h2 class="cond">You looked at</h2><div class="hrail">${seen.map((l, i) => card(l, { i, nocmp: true })).join('')}</div></section>` : ''}

      <section class="h-plots">
        <div class="hp-t" data-in><h2 class="cond">Pick the plot, not just the society.</h2><p class="lead">Every plot is drawn where it sits. Green ones are free. Tap one for its price, size and papers, then hold it for seven days while you check everything.</p>
          <div class="seg" role="tablist">${D.SOCS.map((s, i) => `<button role="tab" aria-selected="${i === 0}" data-soc="${s.id}">${s.name.replace(' farm plots', '')}</button>`).join('')}</div></div>
        <div class="bwrap hp-b" data-in><div class="bscroll"><div class="bsize">${window.HP.board(D.SOCS[0])}</div></div><div class="bpeek" aria-live="polite"></div></div>
        <div class="hp-c"><p><b data-hpn>${free('se')}</b> free plots in <span data-hps>${D.SOCS[0].name}</span></p><a class="btn b-ink" data-hpo href="#/society/se">Open the full map</a></div>
      </section>

      <section class="h-mq" aria-label="Cities">
        <div class="mq-r" data-mq>${Array.from({ length: 3 }, () => D.CITIES.map((c, i) => `<span class="${i % 2 ? 'o' : ''}">${c.name}</span><b class="m${i}"></b>`).join('')).join('')}</div>
        <div class="mq-r rev" data-mq="-1">${Array.from({ length: 2 }, () => D.AREAS.filter(a => a.rate).slice(0, 9).map((a, i) => `<span class="${i % 2 ? '' : 'o'}">${a.name}</span><b class="m${i % 3}"></b>`).join('')).join('')}</div>
        <div class="h-areas">${D.AREAS.slice(0, 12).map((a, i) => `<a class="chip" href="#/area/${a.id}" style="--i:${i}">${a.name}</a>`).join('')}<a class="chip on" href="#/areas">All area guides</a></div>
      </section>

      <section class="h-size">
        <h2 class="cond" data-in>Browse by what you need.</h2>
        <div class="tiles2">${SIZES.map((s, i) => `<a class="tl2" href="${s[1]}" data-in style="--i:${i}"><img src="img/${s[3]}.webp" alt="" loading="lazy"><b>${s[0]}</b><small>${s[2]} on Habitat</small></a>`).join('')}</div>
      </section>

      <section class="h-fresh">
        <div class="hf-t"><h2 class="cond" data-in>Just added</h2><a class="btn b-white" href="#/search">See everything</a></div>
        <div class="hrail wipe" data-in>${fresh.map((l, i) => card(l, { i })).join('')}</div>
      </section>

      <section class="h-proj">
        <div class="hpj-t" data-in><h2 class="cond">Going up now, paid in parts.</h2><p class="lead">Developer plans show how much is down, how much each month, and how far the building has got.</p><a class="btn b-ink" href="#/projects">All new projects</a></div>
        <div class="hpj">${D.PROJECTS.slice(0, 3).map((p, i) => { const u = p.units[0]; const down = u[2] * p.down / 100, each = (u[2] * (0.9 - p.down / 100)) / p.months; return `<a class="hpc" href="#/project/${p.id}" data-in style="--i:${i}"><img src="img/${p.img}.webp" alt="" loading="lazy"><div><b>${p.name}</b><small>${p.kind}, ${D.AREA[p.area].name}</small><p>${u[0]} from PKR ${money(u[2])}</p><div class="inst" aria-hidden="true">${[down, ...Array(8).fill(each * 6)].map((v, k) => `<i style="--h:${Math.max(10, v / down * 100).toFixed(0)}%;--k:${k}"></i>`).join('')}</div><small>PKR ${money(Math.round(down / 1e4) * 1e4)} down, then PKR ${money(Math.round(each / 1e3) * 1e3)} a month</small></div></a>`; }).join('')}</div>
      </section>

      <section class="h-tour">
        <div class="ht-t" data-in><h2 class="cond">Look around before you go.</h2><p class="lead">Listings mark the rooms with what the owner says about them. Tap a dot.</p></div>
        <div class="pair">${[['i02', [[30, 62, 'Double-height lounge', '22 × 18 ft, light from two sides'], [70, 30, 'Stair', 'Open tread, leads to the bedrooms']]], ['i16', [[40, 64, 'Kitchen island', 'Seats four, gas and electric hob'], [82, 40, 'Fridge wall', 'Built in, with a pantry behind']]]].map(([g, ds], k) => `<div class="room2" data-in style="--k:${k}"><img src="img/${g}.webp" alt="${D.ROOMS[g]}" loading="lazy">${ds.map((d, i) => `<button class="dot" style="left:${d[0]}%;top:${d[1]}%;--i:${i}" aria-label="${d[2]}" aria-expanded="false"><span></span></button><div class="dnote" style="left:${d[0]}%;top:${d[1]}%"><b>${d[2]}</b>${d[3]}</div>`).join('')}</div>`).join('')}</div>
      </section>

      <section class="h-steps">
        <div class="hs-l">
          <h2 class="cond">From search to keys.</h2>
          ${[['Search everything at once', 'Homes, plots and commercial, by city, area, budget and size, with a map.'], ['Pick a plot on the map', 'Free, on hold or sold, plot by plot, with corner and park-facing marked.'], ['Book the visit yourself', 'The owner sets the hours. You pick a day and a time, in person or on video.'], ['Follow every step', 'Papers, transfer day and possession for plots, the whole rent application for homes.'], ['Get the keys', 'Sign the agreement or finish the transfer, then move in.']].map((s, i) => `<div class="hs-s" data-step="${i}"><i>${i + 1}</i><h3>${s[0]}</h3><p>${s[1]}</p></div>`).join('')}
        </div>
        <div class="hs-r" aria-hidden="true"><div class="phone" data-in><div class="scr">
          <div class="sc on" data-sc="0"><p class="sc-h">Homes to buy in Lahore</p><div class="sc-ch"><i class="on">Any size</i><i>10 marla</i><i>1 kanal</i></div>${D.homes.filter(l => l.city === 'lahore' && l.mode === 'sale').slice(0, 6).map(l => `<div class="sc-row"><img src="img/${l.img}.webp" alt=""><div><b>PKR ${money(l.price)}</b><small>${size(l)}, ${D.AREA[l.area].name}</small></div></div>`).join('')}</div>
          <div class="sc" data-sc="1"><p class="sc-h">Sheesham Enclave</p><div class="sc-ch"><i class="on">Free only</i><i>Corner</i><i>Park facing</i></div><div class="sc-map">${miniPlan(byId('se-B-215'), true)}</div><div class="sc-pk"><b>10 marla plot 215</b><small>Free, PKR ${money(byId('se-B-215').price)}</small><span class="sc-btn">Hold it for 7 days</span></div></div>
          <div class="sc" data-sc="2"><div class="sc-row"><img src="img/h14.webp" alt=""><div><b>${price(byId('h14'))}</b><small>${esc(title(byId('h14')))}</small></div></div><p class="sc-h">Pick a time</p><div class="days">${nextDays(5).map((d, i) => `<span class="day" aria-pressed="${i === 2}"><small>${d.nm}</small><b>${new Date(d.d).getDate()}</b></span>`).join('')}</div><div class="slots">${slots([10, 13]).map((s, i) => `<span class="slot" aria-pressed="${i === 3}">${slotTxt(s)}</span>`).join('')}</div><div class="sc-ch"><i class="on">In person</i><i>Video call</i></div><span class="sc-btn">Book visit</span></div>
          <div class="sc" data-sc="3"><p class="sc-h">Plot 215</p>${['Held', 'Papers ready', 'Transfer booked', 'Transferred', 'Possession'].map((x, i) => `<div class="sc-tr ${i < 2 ? 'done' : i === 2 ? 'on' : ''}"><i></i>${x}</div>`).join('')}<p class="sc-h sm">Papers</p>${['Your CNIC, front and back', 'Seller’s CNIC copies', 'Society NOC'].map(x => `<div class="sc-tr done"><i></i>${x}</div>`).join('')}</div>
          <div class="sc" data-sc="4"><div class="sc-keys"><i>${ic('check')}</i><b>Keys on Friday</b><small>Agreement signed. Bring your CNIC.</small></div><dl class="sc-sum">${[['Rent', 'PKR 3.15 lakh a month'], ['Deposit', 'Two months'], ['Move in', 'Friday, 10am'], ['Agreement', 'Signed by both']].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>
        </div></div></div>
      </section>

      <section class="h-tools">
        <h2 class="cond" data-in>Quick sums.</h2>
        <div class="ht-g">
          <div class="htc" data-in style="--i:0"><h3>Marla to square feet</h3><label class="fl"><span>Marla</span><input type="number" inputmode="decimal" min="0" value="10" data-cm></label><p class="tl-big"><span data-cmo>2,250</span> sq ft</p><small>At 225 sq ft a marla. <a class="lnk" href="#/tools/convert">More units</a></small></div>
          <div class="htc" data-in style="--i:1"><h3>Monthly instalment</h3><label class="rng"><span>Price</span><b data-ep>PKR 3 crore</b><input type="range" min="5000000" max="100000000" step="500000" value="30000000" data-e></label><p class="tl-big">PKR <span data-eo>0</span></p><small>30% down, 15 years at a sample 13%. <a class="lnk" href="#/tools/loan">Change these</a></small></div>
          <a class="htc dark" href="#/tools/build" data-in style="--i:2"><h3>What will it cost to build?</h3><p>Plot size, storeys and finish, and a rough cost with a breakdown.</p><span class="btn b-sun">Work it out</span></a>
        </div>
      </section>

      <section class="h-areas2">
        <div class="hf-t"><h2 class="cond" data-in>Know the area first.</h2><a class="btn b-white" href="#/areas">All area guides</a></div>
        <div class="areas">${['gulberg', 'clifton', 'f7', 'model'].map((id, i) => { const a = D.AREA[id]; const ch = ((a.trend[7] / a.trend[0] - 1) * 100).toFixed(0); return `<a class="arc" href="#/area/${id}" data-in style="--i:${i}"><div class="ar-ph"><img src="img/${a.img}.webp" alt="" loading="lazy"></div><div class="ar-b"><b>${a.name}</b><small>${D.CITIES.find(c => c.id === a.city).name}</small>${spark(a.trend, 200, 44)}<span class="ar-ch">${ch > 0 ? '+' : ''}${ch}% in four years, sample index</span></div></a>`; }).join('')}</div>
      </section>

      <section class="h-own" data-in>
        <div class="ho-t"><h2 class="cond">Have a place to sell or let?</h2><p>List it in five short steps. Set the hours people can visit, and Habitat books them in.</p>
          <ul class="ho-l">${['Visit hours you choose', 'Video visits for buyers abroad', 'Offers and rent applications in one place'].map((x, i) => `<li style="--i:${i}"><i>${ic('check')}</i>${x}</li>`).join('')}</ul>
          <a class="btn big b-ink" href="#/post">List a property</a></div>
        <div class="ho-ph"><img src="img/i15.webp" alt="" loading="lazy"></div>
      </section>`
    };
  });

  const PRS = { buy: [['', 'Any budget'], ['0-1e7', 'Under 1 crore'], ['1e7-3e7', '1 to 3 crore'], ['3e7-6e7', '3 to 6 crore'], ['6e7-', 'Over 6 crore']], rent: [['', 'Any rent'], ['0-1e5', 'Under 1 lakh'], ['1e5-2e5', '1 to 2 lakh'], ['2e5-4e5', '2 to 4 lakh'], ['4e5-', 'Over 4 lakh']] };
  const mountHome = () => {
    /* search card */
    const f = $('[data-find]'); let mode = 'buy';
    const fill = () => {
      const c = f.city.value;
      if (mode === 'plot') { $('[data-fa] small', f).textContent = 'Society'; f.area.innerHTML = D.SOCS.filter(s => s.city === c).map(s => `<option value="${s.id}">${s.name}</option>`).join('') || '<option value="">None in this city yet</option>'; $('[data-fb]', f).hidden = true; }
      else { $('[data-fa] small', f).textContent = 'Area'; f.area.innerHTML = '<option value="">Anywhere</option>' + D.AREAS.filter(a => a.city === c && (mode === 'com' ? true : a.id !== 'blue')).map(a => `<option value="${a.id}">${a.name}</option>`).join(''); $('[data-fb]', f).hidden = false; f.pr.innerHTML = (mode === 'rent' ? PRS.rent : PRS.buy).map(([v, t]) => `<option value="${v}">${t}</option>`).join(''); }
    };
    $$('[data-ft]', f).forEach(b => b.onclick = () => { mode = b.dataset.ft; $$('[data-ft]', f).forEach(x => x.setAttribute('aria-selected', x === b)); fill(); });
    f.city.onchange = fill; fill();
    f.onsubmit = e => { e.preventDefault(); if (mode === 'plot') return go(f.area.value ? '#/society/' + f.area.value : '#/plots'); const q = new URLSearchParams({ kind: mode === 'com' ? 'com' : 'home', mode: mode === 'rent' ? 'rent' : (mode === 'com' ? 'rent' : 'sale'), city: f.city.value }); if (f.area.value) q.set('area', f.area.value); if (f.pr.value) q.set('pr', f.pr.value); go('#/search?' + q); };

    /* hero entrance, deck and stickers */
    requestAnimationFrame(() => $('.hero') && $('.hero').classList.add('ready'));
    const deck = $('.deck'), cards = $$('.dcard', deck), dots = $$('.ddots i'); let top = 0, sx = 0, dx = 0, drag = false, moved = false;
    const lay = () => cards.forEach((c, i) => { const k = (i - top + cards.length) % cards.length; c.style.setProperty('--k', k); c.style.transform = ''; c.classList.toggle('front', k === 0); c.tabIndex = k === 0 ? 0 : -1; dots.forEach((d, j) => d.classList.toggle('on', j === top)); });
    const next = () => { const c = cards[top]; if (!reduced()) { c.classList.add('fly'); setTimeout(() => c.classList.remove('fly'), 420); } top = (top + 1) % cards.length; lay(); };
    lay(); $('[data-dnext]').onclick = next;
    deck.addEventListener('pointerdown', e => { const c = e.target.closest('.dcard.front'); if (!c) return; drag = true; moved = false; sx = e.clientX; dx = 0; c.setPointerCapture(e.pointerId); c.style.transition = 'none'; });
    deck.addEventListener('pointermove', e => { if (!drag) return; dx = e.clientX - sx; if (Math.abs(dx) > 6) moved = true; cards[top].style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; });
    const end = () => { if (!drag) return; drag = false; const c = cards[top]; c.style.transition = ''; if (Math.abs(dx) > 90) next(); else c.style.transform = ''; };
    deck.addEventListener('pointerup', end); deck.addEventListener('pointercancel', end);
    deck.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; } }, true);
    $$('.stk2').forEach(s => s.onclick = () => { if (reduced()) return; s.classList.remove('wob'); void s.offsetWidth; s.classList.add('wob'); });

    /* plot board with society switch */
    const hp = $('.hp-b'), peek = $('.bpeek', hp);
    const wire = () => { hp.classList.remove('drawn'); void hp.offsetWidth; hp.classList.add('drawn'); };
    hp.addEventListener('in', wire); if (reduced()) hp.classList.add('drawn');
    $$('[data-soc]').forEach(b => b.onclick = () => { const s = D.SOCS.find(x => x.id === b.dataset.soc); $$('[data-soc]').forEach(x => x.setAttribute('aria-selected', x === b)); $('.bsize', hp).innerHTML = window.HP.board(s); $('[data-hpn]').textContent = free(s.id); $('[data-hps]').textContent = s.name; $('[data-hpo]').href = '#/society/' + s.id; peek.classList.remove('on'); wire(); });
    hp.addEventListener('click', e => { const g = e.target.closest('.pl'); if (!g) return; const p = byId(g.dataset.id), st = window.HP.st(p); $$('.pl.sel', hp).forEach(x => x.classList.remove('sel')); g.classList.add('sel'); peek.innerHTML = `<div class="pk"><button class="pk-x" aria-label="Close">${ic('x')}</button><p class="stp s-${st}">${window.HP.ST[st]}</p><h3>${window.HB.plotTitle(p)}</h3><b class="pk-pr">PKR ${money(p.price)}</b><small>${window.HB.perUnit(p)}</small><div class="pk-a"><a class="btn b-ink" href="#/plot/${p.id}">See this plot</a></div></div>`; peek.classList.add('on'); $('.pk-x', peek).onclick = () => { peek.classList.remove('on'); g.classList.remove('sel'); }; });

    /* marquee moved by scroll */
    const mq = $$('[data-mq]'), sec = $('.h-mq');
    const mv = () => { if (!sec) return; const r = sec.getBoundingClientRect(); const p = (innerHeight - r.top) / (innerHeight + r.height); mq.forEach(m => m.style.transform = `translate3d(${(m.dataset.mq === '-1' ? -30 + p * 22 : -p * 26)}%,0,0)`); };
    if (!reduced()) { addEventListener('scroll', mv, { passive: true }); mv(); window.HB.onLeave = () => removeEventListener('scroll', mv); }

    /* room dots */
    $$('.room2 .dot').forEach(b => b.onclick = () => { const on = b.getAttribute('aria-expanded') === 'true'; $$('.room2 .dot').forEach(x => x.setAttribute('aria-expanded', 'false')); b.setAttribute('aria-expanded', String(!on)); });

    /* sticky phone: the screen follows the step in view */
    const steps = $$('.hs-s'), scr = $$('.sc');
    const setStep = i => { steps.forEach((s, k) => s.classList.toggle('on', k === i)); scr.forEach((s, k) => s.classList.toggle('on', k === i)); };
    setStep(0);
    if ('IntersectionObserver' in window) { const so = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setStep(+e.target.dataset.step)), { rootMargin: '-45% 0px -45% 0px' }); steps.forEach(s => so.observe(s)); }

    /* quick sums */
    const cm = $('[data-cm]'); cm.oninput = () => count($('[data-cmo]'), (+cm.value || 0) * D.M, v => Math.round(v).toLocaleString('en-PK'), 350);
    const e = $('[data-e]'); const eu = () => { $('[data-ep]').textContent = 'PKR ' + money(+e.value); count($('[data-eo]'), emi(+e.value * .7, 13, 15), v => Math.round(v).toLocaleString('en-PK'), 350); }; e.oninput = eu; eu();
  };
})();
