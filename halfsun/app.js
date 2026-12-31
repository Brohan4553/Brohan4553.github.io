(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app');
  const A = id => ARTISTS.find(a => a.id === id), R = id => RELEASES.find(r => r.id === id), D = id => DATES.find(d => d.id === id), V = id => VENUES.find(v => v.id === id);
  DATES.forEach(d => { const v = V(d.venue); d.v = v; d.city = v.city; d.country = v.country; d.type = v.type });
  const img = (n, s) => `img/${n}${s ? '-s' : ''}.webp`;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const eur = n => '€' + (Number.isInteger(n) ? n.toLocaleString('en-GB') : n.toFixed(2));
  const money = SEATS.money;
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dt = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) };
  const fd = s => { const d = dt(s); return { day: d.getDate(), mon: MON[d.getMonth()], wd: WD[d.getDay()], year: d.getFullYear(), month: MONTH[d.getMonth()] + ' ' + d.getFullYear() } };
  const longDate = s => { const f = fd(s); return `${f.wd} ${f.day} ${f.mon} ${f.year}` };
  const first = a => a.name.split(' ')[0];
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('hs-' + k)) ?? d } catch { return d } }, set(k, v) { localStorage.setItem('hs-' + k, JSON.stringify(v)) } };
  const ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>',
    down: '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    acc: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.5" r="1.6"/><path d="M12 7.5v6h5l2 5M12 10.5h4M9 11.2a5.5 5.5 0 1 0 6.6 7.3"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    zin: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4.5 4.5M10.5 7.5v6M7.5 10.5h6"/></svg>',
    zout: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4.5 4.5M7.5 10.5h6"/></svg>'
  };
  const X = (k, ...a) => typeof MORE !== 'undefined' ? MORE[k](...a) : '';
  const SKNOTE = `<p class="sk-note">${ICON.info}<span>You hear a short sketch made in your browser, not the recording. Halfsun is a made-up label.</span></p>`;
  const toast = (t) => { const el = $('[data-toast]'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2800) };
  const today = () => new Date(new Date().toDateString());
  const upcomingDates = () => DATES.filter(d => dt(d.date) >= today());
  const genreName = g => (GENRES.find(x => x[0] === g) || [, ''])[1];
  const typeName = t => SEATS.TYPE[t];
  const dateTitle = d => d.title || A(d.artist).name;

  /* ---------- tickets, holds and what is taken ---------- */
  const HOLD_MIN = 8, MAX_T = SEATS.MAX;
  /* bigger orders take longer to fill in, so they are held longer */
  const holdMin = n => n > 4 ? 12 : HOLD_MIN;
  /* seats as people read them: "Row C, seats 5 to 12" instead of eight separate entries */
  function seatText(items) {
    const rows = new Map(); items.filter(x => !x.ga).forEach(x => { const r = String(x.row); if (!rows.has(r)) rows.set(r, []); rows.get(r).push(x) });
    return [...rows].map(([r, xs]) => { const paid = xs.filter(x => !x.comp).map(x => +x.seat).sort((a, b) => a - b), comp = xs.filter(x => x.comp).map(x => x.seat);
      const runs = []; paid.forEach(n => { const l = runs[runs.length - 1]; if (l && n === l[1] + 1) l[1] = n; else runs.push([n, n]) });
      const words = runs.map(([a, b]) => a === b ? String(a) : b === a + 1 ? `${a} and ${b}` : `${a} to ${b}`);
      const list = words.length > 1 ? words.slice(0, -1).join(', ') + ' and ' + words[words.length - 1] : words[0] || '';
      return `${r.startsWith('Box') ? r : 'Row ' + r}${paid.length ? `, ${paid.length === 1 ? 'seat' : 'seats'} ${list}` : ''}${comp.length ? `, companion seat ${comp.join(' and ')}` : ''}` });
  }
  const tix = () => store.get('tix', []);
  const live = t => ['valid', 'sent', 'listed', 'resold'].includes(t.status);
  function taken(d, skipHold) {
    const t = { seats: new Set(), ga: {} };
    tix().filter(x => x.show === d.id && live(x)).forEach(x => { if (x.ga) t.ga[x.sec] = (t.ga[x.sec] || 0) + 1; else t.seats.add(`${x.sec}|${x.row}|${x.seat}`) });
    return t;
  }
  const getHold = () => { const h = store.get('hold', null); if (h && h.exp < Date.now()) { store.set('hold', null); return null } return h };
  function fromPrice(d) { if (d.soldOut) return null; const s = SEATS.sections(d, taken(d)).filter(x => x.left > 0 && !x.acc); return s.length ? Math.min(...s.map(x => x.price.all)) : null }
  function leftTotal(d) { if (d.soldOut) return 0; return SEATS.sections(d, taken(d)).reduce((n, s) => n + s.left, 0) }

  /* ---------- player ---------- */
  const P = { rel: null, i: 0, on: false };
  const pl = $('[data-player]'); { const tl = $('.tools'); if (tl) tl.before(pl) } /* the player sits in the header bar, so it never covers the page */
  function playKey() { return P.rel ? P.rel.id + ':' + P.i : '' }
  function play(relId, i) {
    const r = R(relId); if (!r) return;
    if (P.rel && P.rel.id === relId && P.i === i && P.on) { pause(); return }
    if (P.rel && P.rel.id === relId && P.i === i && !P.on) { SKETCH.play(r.tracks[i].sk); P.on = true; syncPlayer(); return }
    P.rel = r; P.i = i; P.on = true; SKETCH.play(r.tracks[i].sk); syncPlayer();
  }
  function pause() { SKETCH.stop(); P.on = false; syncPlayer() }
  function step(d) { if (!P.rel) return; const n = P.rel.tracks.length; P.i = (P.i + d + n) % n; P.on = false; play(P.rel.id, P.i) }
  function syncPlayer() {
    const has = !!P.rel; pl.hidden = !has; document.body.classList.toggle('has-player', has);
    if (has) {
      const t = P.rel.tracks[P.i], a = A(P.rel.artist);
      $('[data-pl-cover]').src = img(P.rel.cover, 1); $('[data-pl-title]').textContent = t.t;
      $('[data-pl-sub]').textContent = `${a.name}, sketch loop`;
      const tg = $('[data-pl-toggle]'); tg.setAttribute('aria-label', P.on ? 'Pause' : 'Play');
      $('[data-pl-icon]').innerHTML = P.on ? '<path d="M8 5v14 M16 5v14"/>' : '<path d="M8 5.5v13l10.5-6.5z"/>';
      pl.classList.toggle('paused', !P.on);
    }
    const k = playKey();
    $$('[data-eq]').forEach(e => e.classList.toggle('on', !!(P.on && P.rel && P.rel.id === e.dataset.eq)));
    $$('[data-play]').forEach(b => {
      const on = P.on && b.dataset.play === k; b.classList.toggle('on', on);
      const row = b.closest('.track'); if (row) row.classList.toggle('on', P.rel && b.dataset.play === k);
      if (b.dataset.keep !== undefined) b.textContent = on ? 'Pause sketch' : 'Play a sketch'; else b.innerHTML = on ? ICON.pause : ICON.play;
      b.setAttribute('aria-label', (on ? 'Pause ' : 'Play a sketch of ') + b.dataset.label);
      b.setAttribute('aria-pressed', on);
    });
  }
  (function prog() { if (P.on) $('[data-pl-prog]').style.transform = `scaleX(${SKETCH.pos()})`; requestAnimationFrame(prog) })();
  $('[data-pl-toggle]').onclick = () => P.on ? pause() : play(P.rel.id, P.i);
  $('[data-pl-prev]').onclick = () => step(-1);
  $('[data-pl-next]').onclick = () => step(1);
  $('[data-pl-close]').onclick = () => { SKETCH.stop(); P.rel = null; P.on = false; syncPlayer() };
  const playBtn = (r, i, cls = 'play') => `<button class="${cls}" type="button" data-play="${r.id}:${i}" data-label="${esc(r.tracks[i].t)}" aria-label="Play a sketch of ${esc(r.tracks[i].t)}">${ICON.play}</button>`;

  /* ---------- shared blocks ---------- */
  const cover = r => { const a = A(r.artist); return `<article class="cover"><div class="cover-art"><a href="#/r/${r.id}" aria-label="${esc(r.title)} by ${esc(a.name)}"><img src="${img(r.cover, 1)}" alt="" loading="lazy" width="640" height="800"></a><span class="cover-title" aria-hidden="true">${esc(r.title)}</span>${playBtn(r, 0)}</div><h3><a href="#/r/${r.id}">${esc(r.title)}</a></h3><p>${esc(a.name)}, ${r.kind.toLowerCase()}${r.upcoming ? `, out ${fd(r.date).day} ${fd(r.date).mon}` : `, ${fd(r.date).year}`}</p></article>` };
  const tracklist = r => `<ol class="tracks">${r.tracks.map((t, i) => `<li class="track">${playBtn(r, i, 't-btn')}<span class="t-name">${esc(t.t)}</span><span class="t-len">${t.len}</span></li>`).join('')}</ol>`;
  function dateRow(d, showArtist = true) {
    const a = A(d.artist), f = fd(d.date), fp = fromPrice(d), left = leftTotal(d);
    const act = !fp ? `<span class="tag out">Sold out</span><a class="btn ghost" href="#/buy/${d.id}">Join waitlist</a>` : `${left < 60 ? `<span class="d-left">Few left</span>` : ''}<a class="btn light" href="#/buy/${d.id}">From ${money(fp)}</a>`;
    return `<li class="date" data-id="${d.id}" data-photo="${img(a.photos[0], 1)}"><span class="d-day">${f.day}<small>${f.wd} ${f.mon}</small></span><img class="d-pic" src="${img(a.photos[0], 1)}" alt="" loading="lazy"><span class="d-what"><b>${showArtist || d.title ? esc(dateTitle(d)) + ', ' : ''}${esc(d.city)}</b><span>${esc(d.v.name)}, ${typeName(d.type).toLowerCase()}, doors ${d.doors}</span></span><span class="d-act">${act}</span></li>`;
  }
  const crumb = (href, t) => `<a class="crumb" href="${href}">${ICON.back}${t}</a>`;
  function fitName(el, share = .94, maxH = innerWidth < 700 ? (innerHeight < 700 ? .2 : .26) : .3) {
    if (!el) return; el.style.fontSize = '100px';
    const split = innerWidth >= 900 && !!el.closest('.a-hero');
    const lines = el.querySelectorAll('br.m').length && (innerWidth < 700 || split) ? 2 : 1;
    let w; if (lines > 1) w = Math.max(...[...el.querySelectorAll('span')].map(s => s.getBoundingClientRect().width)); else { const rg = document.createRange(); rg.selectNodeContents(el); w = rg.getBoundingClientRect().width } w = w || 1;
    const box = el.parentElement.getBoundingClientRect(), bw = split ? el.getBoundingClientRect().width : box.width;
    let size = 100 * (bw * (split ? 1 : share)) / w; size = Math.min(size, (box.height * (split ? .5 : maxH)) / (lines * .8));
    el.style.fontSize = size.toFixed(1) + 'px';
  }
  const QR = ref => { let h = 0; for (const c of ref) h = (h * 31 + c.charCodeAt(0)) >>> 0; let s = ''; for (let i = 0; i < 121; i++) { const x = i % 11, y = (i / 11) | 0, fin = (x < 3 && y < 3) || (x > 7 && y < 3) || (x < 3 && y > 7); const on = fin ? !(x % 8 === 1 && y % 8 === 1) : (((h >> (i % 27)) ^ (i * 13) ^ (i >> 2)) & 1); s += `<i class="${on ? '' : 'o'}"></i>` } return s };

  /* ---------- home sections added 30 Dec: cities, local nights, venue guides, how tickets work, the season, browse by sound ---------- */
  const ROOM_PIC = { club: 'stage-red', theatre: 'venue-theatre', arena: 'venue-arena', open: 'venue-fest' };
  const ROOM_TONE = { club: '#7a2a24', theatre: '#0e3e48', arena: '#1f3b5a', open: '#5a4632' };
  const SVG = {
    tag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8 8a1.4 1.4 0 0 1 0 2l-7 7a1.4 1.4 0 0 1-2 0z"/><circle cx="8" cy="8" r="1.6"/></svg>',
    ticket: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7.5a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1V10a2 2 0 0 0 0 4v2.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V14a2 2 0 0 0 0-4z"/><path d="M15 7v10" stroke-dasharray="1.5 2"/></svg>',
    swap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5"/></svg>'
  };
  const nextDates = () => upcomingDates().filter(d => !d.lineup);
  const cityList = () => { const c = {}; nextDates().forEach(d => c[d.city] = (c[d.city] || 0) + 1); return Object.keys(c).sort((a, b) => c[b] - c[a] || a.localeCompare(b)) };
  const cityPick = () => { const cur = store.get('city', 'all'), top = cityList().slice(0, 10); if (cur !== 'all' && !top.includes(cur)) top.push(cur);
    return `<div class="filters city-f" role="group" aria-label="Shows by city"><button class="chip" type="button" data-city="all" aria-pressed="${cur === 'all'}">Everywhere</button>${top.map(c => `<button class="chip" type="button" data-city="${esc(c)}" aria-pressed="${cur === c}">${esc(c)}</button>`).join('')}</div>` };
  const lowest = ds => { const p = ds.map(fromPrice).filter(Boolean); return p.length ? Math.min(...p) : null };

  const localSec = () => { const ds = upcomingDates().filter(d => LOCALS.some(a => a.id === d.artist));
    return `<section class="locals" aria-labelledby="loc-h"><div class="wrap"><div class="row-head"><div><h2 class="h2" id="loc-h" data-split>Small rooms, local nights</h2><p>${LOCALS.length} newer artists who mostly play rooms of a few hundred people, each with a first record out or on the way. Tickets from ${money(lowest(ds))}.</p></div><a class="btn ghost" href="#/artists?g=local">All of them ${ICON.chev}</a></div>
      <ul class="lcards">${LOCALS.map((a, i) => { const nd = ds.find(d => d.artist === a.id), r = RELEASES.find(x => x.artist === a.id);
        return `<li data-reveal style="--d:${i % 4};--c:${i % 4};--c2:${i % 2}"><a class="acard" href="#/a/${a.id}" style="--tone:${a.tone}"><div class="acard-pic"><img src="${img(a.photos[0], 1)}" alt="" loading="lazy" style="object-position:${a.fp}">${a.photos[1] ? `<img class="alt" src="${img(a.photos[1], 1)}" alt="" loading="lazy">` : ''}${r ? `<span class="eq" data-eq="${r.id}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>` : ''}</div><span class="acard-t"><b>${esc(a.name)}</b><span>${esc(a.role)}, ${esc(a.from)}</span>${nd ? `<small>${fd(nd.date).wd} ${fd(nd.date).day} ${fd(nd.date).mon}, ${esc(nd.v.name)}</small>` : ''}</span></a>
        <div class="lc-acts">${nd ? `<a class="btn sm" href="#/buy/${nd.id}">Tickets from ${money(fromPrice(nd))}</a>` : ''}${r ? `<button class="btn ghost sm" type="button" data-play="${r.id}:0" data-label="${esc(r.tracks[0].t)}" data-keep>Play a sketch</button>` : ''}</div></li>` }).join('')}</ul></div></section>` };

  const roomSec = () => `<section class="rooms" aria-labelledby="rooms-h"><div class="wrap"><div class="row-head"><div><h2 class="h2" id="rooms-h" data-split>Pick your spot</h2><p>Four kinds of room, each with its own seat map. Turn a card over to see the map, then choose a section by price or pick your seats yourself.</p></div><a class="btn ghost" href="#/venues">All venues ${ICON.chev}</a></div>
    <ul class="room-row">${['club', 'theatre', 'arena', 'open'].map((t, i) => { const ds = upcomingDates().filter(x => x.type === t && !x.soldOut), d = ds[0], foot = `<span class="room-foot"><span>${ds.length} ${ds.length === 1 ? 'show' : 'shows'}, from ${money(lowest(ds))}</span>${ICON.chev}</span>`;
      return `<li data-reveal style="--d:${i}"><a class="room" href="#/venues?t=${t}" style="--tone:${ROOM_TONE[t]}" aria-label="${typeName(t)}: ${SEATS.TYPE_NOTE[t]}. ${ds.length} shows, from ${money(lowest(ds))}"><span class="room-in">
        <span class="room-face room-front"><img class="room-pic" src="${img(ROOM_PIC[t])}" alt="" loading="lazy"><span class="room-shade" aria-hidden="true"></span><span class="room-t"><b>${typeName(t)}</b><span>${SEATS.TYPE_NOTE[t]}</span></span>${foot}</span>
        <span class="room-face room-back" aria-hidden="true"><span class="room-t"><b>${typeName(t)}</b><span>The seat map, in price colours</span></span><span class="room-map">${SEATS.svg(d, SEATS.sections(d, taken(d)))}</span>${foot}</span>
      </span></a></li>` }).join('')}</ul></div></section>`;

  const HOW = [
    ['tag', 'The price you see is the price you pay', 'Every price on the site already includes the booking fee. The order panel shows the split.'],
    ['clock', 'Your seats are held while you pay', 'Eight minutes once you pick them, twelve for five tickets or more. Nobody else can buy them in that time, and a clock shows what is left.'],
    ['ticket', 'Up to ten seats, one ticket each', 'Pick as many seats as you need, up to ten in one order. Each seat gets its own code, so you can send one to a friend and keep the rest.'],
    ['swap', 'Resell at face value, or cancel', 'Sell a ticket to another fan for what you paid, or cancel up to 7 days before and get the ticket price back.'],
    ['acc', 'Accessible spaces, booked online', 'A wheelchair space and the seat beside it for a companion, who comes free. No phone call needed.']
  ];
  const howSec = () => { const d = upcomingDates().find(x => x.type === 'arena' && !x.soldOut);
    return `<section class="how" aria-labelledby="how-h"><div class="wrap"><div class="row-head"><div><h2 class="h2" id="how-h" data-split>How tickets work</h2><p>What happens when you buy, the same for every show, from a club in Lyon to the festival in Lisbon.</p></div><a class="btn" href="#/buy/${d.id}">Try a seat map</a></div>
      <ul class="how-row">${HOW.map((h, i) => `<li class="how-stub" data-reveal style="--d:${i % 4}"><span class="how-top"><span class="how-i">${SVG[h[0]] || ICON[h[0]]}</span></span><h3>${h[1]}</h3><p>${h[2]}</p></li>`).join('')}</ul></div></section>` };

  const seasonSec = () => { const ds = upcomingDates(), months = [...new Set(ds.map(d => d.date.slice(0, 7)))], mon = m => fd(m + '-01').month.split(' ')[0];
    return `<section class="season night" aria-labelledby="sea-h"><div class="wrap"><div class="row-head"><div><h2 class="h2" id="sea-h" data-split>The season</h2><p>Every show from ${mon(months[0])} to ${fd(months[months.length - 1] + '-01').month}, month by month. Tap a date for its seat map.</p></div><a class="btn light" href="#/tour">The full tour ${ICON.chev}</a></div></div>
      <ol class="cal">${months.map((m, i) => { const md = ds.filter(d => d.date.startsWith(m));
        return `<li class="cal-m" data-reveal style="--d:${i % 4}"><h3>${mon(m)}<small>${md.length} ${md.length === 1 ? 'show' : 'shows'}</small></h3><ul>${md.map((d, k) => `<li style="--j:${k}"><a href="#/buy/${d.id}"${d.soldOut ? ' class="out"' : ''}><span class="cal-d">${fd(d.date).day}</span><span class="cal-t"><b>${esc(dateTitle(d))}</b><span>${esc(d.city)}${d.soldOut ? ', waitlist only' : ''}</span></span></a></li>`).join('')}</ul></li>` }).join('')}</ol></section>` };

  const sndCards = g => ARTISTS.filter(a => a.genre === g).map((a, i) => `<li style="--i:${i}"><a href="#/a/${a.id}" class="snd" style="--tone:${a.tone}"><img src="${img(a.photos[0], 1)}" alt="" loading="lazy" style="object-position:${a.fp}"><span class="snd-t"><b>${esc(a.name)}</b><small>${esc(a.role)}, ${esc(a.from)}</small></span></a></li>`).join('');
  const soundSec = () => { const g0 = GENRES[0][0];
    return `<section class="sound" aria-labelledby="snd-h"><div class="wrap"><div class="row-head"><div><h2 class="h2" id="snd-h" data-split>Browse by sound</h2><p>All ${ARTISTS.length} artists, from songwriters to techno DJs. Pick a sound to see who plays it.</p></div><a class="btn ghost" href="#/artists?g=${g0}" data-snd-all>All of them ${ICON.chev}</a></div>
      <div class="filters" role="group" aria-label="Choose a sound">${GENRES.map(g => `<button class="chip" type="button" data-snd="${g[0]}" aria-pressed="${g[0] === g0}">${g[1]} <small>${ARTISTS.filter(a => a.genre === g[0]).length}</small></button>`).join('')}</div>
      <ul class="snd-row" data-snd-row aria-live="polite">${sndCards(g0)}</ul></div></section>` };

  function wireHome() {
    const apply = (c, anim) => { let n = 0; $$('[data-next] .date').forEach(li => { const d = D(li.dataset.id), on = (c === 'all' || d.city === c) && n < 6; li.classList.remove('shuf'); if (on) { li.style.setProperty('--k', n); n++; if (anim) { void li.offsetWidth; li.classList.add('shuf') } } li.hidden = !on });
      const e = $('[data-next-empty]'); if (e) e.hidden = n > 0; $$('[data-city]').forEach(b => b.setAttribute('aria-pressed', b.dataset.city === c)); footShows() };
    const cf = $('.city-f'); if (cf) { apply(store.get('city', 'all')); cf.addEventListener('click', e => { const b = e.target.closest('[data-city]'); if (!b) return; store.set('city', b.dataset.city); apply(b.dataset.city, true) }) }
    const sf = $('[data-snd-row]'); if (sf) sf.closest('.sound').addEventListener('click', e => { const b = e.target.closest('[data-snd]'); if (!b) return; const g = b.dataset.snd;
      $$('[data-snd]').forEach(x => x.setAttribute('aria-pressed', x === b)); sf.classList.remove('swap'); void sf.offsetWidth; sf.innerHTML = sndCards(g); sf.classList.add('swap'); sf.scrollLeft = 0;
      const all = $('[data-snd-all]'); all.href = '#/artists?g=' + g; midRow(sf) });
    /* how tickets work: tap a stub to tear its top off, tap again to put it back */
    const hr = $('.how-row'); if (hr) hr.addEventListener('click', e => { const st = e.target.closest('.how-stub'); if (st) st.classList.toggle('torn') });
    /* the venue cards turn over once the row is on screen (phones flip the card in the middle) */
    const rr = $('.room-row'); if (rr && 'IntersectionObserver' in window) { const o = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { rr.classList.add('seen'); o.disconnect() } }), { threshold: .45 }); o.observe(rr) } else if (rr) rr.classList.add('seen');
    /* browse by sound, wide screens: the row slides sideways as the page scrolls, until you scroll it yourself */
    if (window._hsScrub) removeEventListener('scroll', window._hsScrub);
    if (sf && matchMedia('(hover: hover) and (min-width: 900px)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let own = false; ['wheel', 'pointerdown', 'keydown'].forEach(ev => sf.addEventListener(ev, () => { own = true }, { passive: true }));
      window._hsScrub = () => { if (!sf.isConnected) { removeEventListener('scroll', window._hsScrub); return } if (own) return; const r = sf.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height))); sf.scrollLeft = (sf.scrollWidth - sf.clientWidth) * Math.min(1, p * 1.25) };
      addEventListener('scroll', window._hsScrub, { passive: true }); window._hsScrub() }
    /* phones: the card in the middle of a sideways row gets the hover look */
    $$('.room-row, .snd-row').forEach(row => { midRow(row); row.addEventListener('scroll', () => { if (!row._q) { row._q = 1; requestAnimationFrame(() => { row._q = 0; midRow(row) }) } }, { passive: true }) });
  }
  function midRow(row) {
    if (!matchMedia('(hover: none)').matches) return;
    const items = [...row.querySelectorAll('a')], r = row.getBoundingClientRect(), c = r.left + r.width / 2; if (!items.length) return;
    let best = null, bd = 1e9; items.forEach(a => { const b = a.getBoundingClientRect(), d = Math.abs(b.left + b.width / 2 - c); if (d < bd) { bd = d; best = a } });
    items.forEach(a => { if (a.classList.contains('mid') !== (a === best)) a.classList.toggle('mid', a === best) });
  }

  /* ---------- pages ---------- */
  const PAGES = {};
  PAGES.home = () => {
    const sel = A('selah'), salt = R('salt-year'), next = nextDates();
    const panels = ['static-hymns', 'blue-hour', 'casa-de-fresco', 'petite-heure'].map(R);
    const ring = RELEASES.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 14);
    const fest = DATES.filter(d => d.lineup);
    return `<section class="hero" data-over>
      <img src="${img('selah-09')}" alt="Selah Marsh holding a teal acoustic guitar on a hill above the sea" fetchpriority="high">
      <div class="grain" aria-hidden="true"></div>
      <h1 class="hero-name" data-fit><span>Selah</span><br class="m"> <span>Marsh</span></h1>
      <div class="hero-foot"><div class="hero-copy"><p class="hero-what">Halfsun is a small record label with ${ARTISTS.length} artists, and tickets for every show they play.</p><p><b>Salt Year</b>, Selah Marsh's second album, comes out on 13 February. Her tour starts the same night in Limassol.</p></div>
        <div class="acts"><button class="btn light" type="button" data-play="salt-year:0" data-label="Salt Year" data-keep>Play a sketch</button><a class="btn ghost" href="#/buy/${(upcomingDates().find(d => d.artist === 'selah' && !d.soldOut) || {}).id}">Tickets for 13 Feb</a></div></div>
    </section>
    <section class="pin" data-pin aria-label="Artists on Halfsun">
      <div class="pin-stick"><p class="pin-word" aria-hidden="true" data-fitword>Halfsun</p>
        <div class="pin-fan" aria-hidden="true">${ROSTER.slice(0, 9).map((a, i) => `<img src="${img(a.photos[0], 1)}" alt="" loading="lazy" style="--i:${i - 4}">`).join('')}</div>
        <a class="pin-card" href="#/a/${ROSTER[0].id}" data-pin-card><div class="pin-photos">${ROSTER.map((a, i) => `<img src="${img(a.photos[0], 1)}" alt="" ${i ? 'loading="lazy"' : ''} class="${i ? '' : 'on'}" style="object-position:${a.fp}">`).join('')}</div>
        <span class="pin-cap"><b data-pin-name>${ROSTER[0].name}</b><span data-pin-role>${ROSTER[0].role}, ${ROSTER[0].from}</span></span></a>
        <p class="pin-hint">${ROSTER.length} artists on the main roster, from ${new Set(ROSTER.map(a => a.from)).size} cities. Keep scrolling to meet them, or tap one.</p><p class="pin-count" data-pin-count>1 of ${ROSTER.length}</p></div>
    </section>
    <section class="wrap"><div class="r-grid" style="padding-top:0">
      <div class="r-cover" data-tilt><img src="${img('selah-08')}" alt="Selah Marsh with her guitar on her shoulder against a blue sky" loading="lazy"><span class="cover-title" aria-hidden="true">Salt Year</span></div>
      <div><h2 class="h2" data-split>Salt Year</h2><p class="lede">Eleven days in a stone barn by the sea, one microphone for the guitar and one for the voice. Five songs are up to sketch now.</p>
      <div style="margin-top:24px">${tracklist(salt)}</div>${SKNOTE}
      <p style="margin-top:22px;display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="#/r/salt-year">See the record</a><a class="btn ghost" href="#/a/selah">About ${first(sel)}</a></p></div></div>
    </section>
    <section class="panels" data-panels aria-label="New records">
      ${panels.map((r, i) => { const a = A(r.artist), nx = panels[(i + 1) % panels.length]; return `<article class="panel-clip" style="--tone:${a.tone}" data-clip="${i}"><img src="${img(r.cover)}" alt="${esc(a.name)}" loading="lazy" style="object-position:${a.fp}"><div class="clip-shade"></div>
        <div class="clip-top wrap"><h2 class="clip-title">${esc(r.title)}</h2><p>${esc(a.name)}, ${r.kind.toLowerCase()}${r.upcoming ? ', out ' + fd(r.date).day + ' ' + fd(r.date).mon : ', ' + fd(r.date).year}</p></div>
        <div class="clip-foot wrap"><div class="acts"><button class="btn light" type="button" data-play="${r.id}:0" data-label="${esc(r.tracks[0].t)}" data-keep>Play a sketch</button><a class="btn ghost" href="#/r/${r.id}">The record ${ICON.chev}</a></div>
        ${i < panels.length - 1 ? `<a class="clip-next" href="#/r/${nx.id}"><img src="${img(nx.cover, 1)}" alt=""><span><small>Next</small><b>${esc(nx.title)}</b></span></a>` : ''}</div></article>` }).join('')}
    </section>
    <section class="ring-sec" data-ring-sec aria-label="The catalogue">
      <div class="ring-stick"><div class="ring-stage"><div class="ring" data-ring>${ring.map((r, i) => `<a class="ring-item" href="#/r/${r.id}" style="--i:${i};--n:${ring.length}" aria-label="${esc(r.title)} by ${esc(A(r.artist).name)}"><img src="${img(r.cover, 1)}" alt="" loading="lazy" draggable="false"><span>${esc(r.title)}</span></a>`).join('')}</div></div>
      <div class="ring-copy wrap"><h2 class="h2">The catalogue</h2><p>${RELEASES.length} records, one at a time. Drag or scroll to turn it.</p><a class="btn light" href="#/releases">All releases ${ICON.chev}</a></div></div>
    </section>
    <section class="cut" data-cut aria-label="Live">
      <div class="cut-stick"><div class="cut-photo" style="background-image:url(${img('crowd')})" data-cut-photo></div><svg class="cut-mask" viewBox="250 40 500 330" preserveAspectRatio="xMidYMid meet" aria-hidden="true" data-cut-mask><defs><mask id="cutm" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="9000" height="8400"><rect x="-4000" y="-4000" width="9000" height="8400" fill="#fff"/><text x="500" y="318" text-anchor="middle" fill="#000">LIVE</text></mask></defs><rect x="-4000" y="-4000" width="9000" height="8400" fill="currentColor" mask="url(#cutm)"/><text class="cut-measure" x="500" y="318" text-anchor="middle" fill="none">LIVE</text></svg>
      <p class="cut-line" data-cut-line>${upcomingDates().length} shows this winter, spring and summer, in clubs, theatres and arenas, a yard in Accra and a field in Lisbon.</p></div>
    </section>
    <section class="night" style="padding-top:clamp(40px,6vw,80px)"><div class="wrap"><div class="row-head"><div><h2 class="h2">Next shows</h2><p>Prices are all-in: the ticket plus the booking fee, so the number you see is the number you pay. Pick a city to see what is on near you.</p></div><a class="btn light" href="#/tour">All ${upcomingDates().length} dates ${ICON.chev}</a></div>
      ${cityPick()}<ul class="dates" data-follow data-next>${next.map((d, i) => dateRow(d).replace('<li class="date"', `<li class="date"${i > 5 ? ' hidden' : ''}`)).join('')}</ul><p class="small" data-next-empty hidden>No shows there yet.</p></div></section>
    ${localSec()}
    ${roomSec()}
    ${howSec()}
    ${seasonSec()}
    <section class="fest" style="--tone:#b05a20" data-fest><div class="wrap fest-in">
      <div class="fest-copy"><h2 class="fest-title" data-split>Halfsun Summer</h2><p class="lede">Two days, twelve Halfsun artists, one field above Lisbon. 19 and 20 June 2027.</p>
        <div class="fest-days">${fest.map(d => `<div class="fest-day"><h3>${fd(d.date).wd} ${fd(d.date).day} ${fd(d.date).mon}</h3><ul>${d.lineup.map(id => `<li><a href="#/a/${id}">${esc(A(id).name)}</a></li>`).join('')}</ul><a class="btn" href="#/buy/${d.id}">Tickets from ${money(fromPrice(d))}</a></div>`).join('')}</div>
        <p class="small fest-note">General admission, early entry, a VIP deck and an accessible platform, all shown on the map before you choose.</p></div>
      <div class="fest-pics" aria-hidden="true"><img src="${img('venue-fest')}" alt="" loading="lazy"><img src="${img('lanterna-0', 1)}" alt="" loading="lazy"><img src="${img('yonas-2', 1)}" alt="" loading="lazy"></div></div></section>
    ${soundSec()}
    <section class="wrap"><div class="split"><div class="split-pic"><img src="${img('stage-beams')}" alt="Empty stage with four white lights crossing through haze" loading="lazy"></div>
      <div><h2 class="h2">Want one of them on your stage?</h2><p class="lede">For venues, festivals, brands and private events. Every artist page lists the usual fee and what they need on stage, so you know before you ask.</p>
      <div class="kinds">${KINDS.map(k => `<a class="kind" href="#/book?k=${k[0]}"><b>${k[1]}</b><span>${k[2]}</span>${ICON.chev}</a>`).join('')}</div></div></div></section>`;
  };

  PAGES.artists = (q) => {
    const g = q.get('g') || 'all', list = ARTISTS.filter(a => g === 'all' || (g === 'local' ? a.local : a.genre === g));
    const chip = (k, t, n) => `<a class="chip" href="#/artists${k === 'all' ? '' : '?g=' + k}" aria-pressed="${g === k}">${t} <small>${n}</small></a>`;
    return `<div class="wrap ph"><h1 class="h1" data-split>Artists</h1><p class="lede">${ARTISTS.length} artists from ${new Set(ARTISTS.map(a => a.from)).size} cities. Each page has their records, upcoming shows and booking details.</p></div>
    <div class="wrap" style="padding-bottom:110px"><div class="filters" role="group" aria-label="Filter by genre">${chip('all', 'All', ARTISTS.length)}${chip('local', 'Small rooms', LOCALS.length)}${GENRES.map(x => chip(x[0], x[1], ARTISTS.filter(a => a.genre === x[0]).length)).join('')}</div>
      <ul class="acards">${list.map((a, i) => { const nd = upcomingDates().find(d => d.artist === a.id || (d.lineup || []).includes(a.id)); return `<li data-reveal style="--d:${i % 3}"><a class="acard" href="#/a/${a.id}" style="--tone:${a.tone}"><div class="acard-pic"><img src="${img(a.photos[0], 1)}" alt="" loading="lazy" style="object-position:${a.fp}">${a.photos[1] ? `<img class="alt" src="${img(a.photos[1], 1)}" alt="" loading="lazy">` : ''}</div>
        <span class="acard-t"><b>${esc(a.name)}</b><span>${esc(a.role)}, ${esc(a.from)}</span>${nd ? `<small>Next: ${fd(nd.date).day} ${fd(nd.date).mon}, ${esc(nd.city)}</small>` : ''}</span></a></li>` }).join('')}</ul></div>`;
  };

  PAGES.a = (id) => {
    const a = A(id); if (!a) return notFound();
    const rels = RELEASES.filter(r => r.artist === id), dates = upcomingDates().filter(d => d.artist === id || (d.lineup || []).includes(id));
    const idx = ARTISTS.indexOf(a), nx = ARTISTS[(idx + 1) % ARTISTS.length];
    const [f, ...rest] = a.name.split(' ');
    const ph = a.photos;
    return `<section class="a-hero${['selah', 'juno'].includes(a.id) ? ' name-top' : ''}" data-over style="--tone:${a.tone}"><img src="${img(ph[0])}" alt="${esc(a.name)}" style="--fp:${a.fp}"><div class="grain" aria-hidden="true"></div>
      <h1 class="hero-name" data-fit data-fit-share=".9"><span>${esc(f)}</span>${rest.length ? `<br class="m"> <span>${esc(rest.join(' '))}</span>` : ''}</h1>
      <div class="hero-foot"><p><b>${esc(a.role)}</b> from ${esc(a.from)}, ${esc(genreName(a.genre).toLowerCase())}</p><div class="acts">${rels[0] ? `<button class="btn light" type="button" data-play="${rels[0].id}:0" data-label="${esc(rels[0].tracks[0].t)}" data-keep>Play a sketch</button>` : ''}${dates[0] ? `<a class="btn ghost" href="#/buy/${dates[0].id}">Next show, ${fd(dates[0].date).day} ${fd(dates[0].date).mon}</a>` : `<a class="btn ghost" href="#/book?a=${a.id}">Book ${esc(first(a))}</a>`}</div></div></section>
    <section class="a-about" style="--tone:${a.tone}"><div class="wrap a-grid">
      <div class="a-text"><h2 class="h2">About</h2><p class="lede">${esc(a.bio)}</p>
        <dl class="facts"><div><dt>From</dt><dd>${esc(a.from)}</dd></div><div><dt>Genre</dt><dd>${esc(genreName(a.genre))}</dd></div><div><dt>Usual fee</dt><dd>From ${eur(a.fee)}</dd></div><div><dt>On stage</dt><dd>${esc(a.needs)}</dd></div></dl>
        <h3 class="h3" style="margin:34px 0 12px">From the studio</h3><ul class="notes">${a.notes.map((n, i) => `<li data-pop style="--d:${i}">${esc(n)}</li>`).join('')}</ul>
        <p style="margin-top:26px;display:flex;gap:10px;flex-wrap:wrap"><a class="btn light" href="#/book?a=${a.id}">Book ${esc(first(a))}</a><span class="small" style="color:inherit;opacity:.75;align-self:center">${esc(a.agent)} replies within two working days</span></p></div>
      <div class="a-photos" data-stack><div class="a-main">${ph.map((p, i) => `<img src="${img(p)}" alt="${esc(a.name)}, photo ${i + 1} of ${ph.length}" loading="lazy" class="${i ? '' : 'on'}" style="object-position:${a.fp}">`).join('')}</div>
        ${ph.length > 1 ? `<div class="a-thumbs" role="group" aria-label="Photos of ${esc(a.name)}">${ph.map((p, i) => `<button type="button" data-shot="${i}" aria-label="Show photo ${i + 1}" aria-pressed="${!i}"><img src="${img(p, 1)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}</div>
    </div></section>
    <section class="wrap"><div class="row-head"><h2 class="h2">Records</h2></div>${rels.map(r => `<div class="rel-block"><div class="rel-head"><img src="${img(r.cover, 1)}" alt=""><div><h3><a href="#/r/${r.id}">${esc(r.title)}</a></h3><p class="small" style="margin:6px 0 0">${r.kind}, ${r.upcoming ? 'out ' + longDate(r.date) : fd(r.date).year}</p></div></div>${tracklist(r)}</div>`).join('')}${SKNOTE}</section>
    <section class="night"><div class="wrap"><div class="row-head"><div><h2 class="h2">Shows</h2>${dates.length ? '<p>All-in prices, with the seat map for each venue on the next page.</p>' : `<p>No dates announced yet. Promoters can still send a request.</p>`}</div>${dates.length ? '' : `<a class="btn light" href="#/book?a=${a.id}">Book ${esc(first(a))}</a>`}</div>${dates.length ? `<ul class="dates" data-follow>${dates.map(d => dateRow(d, false)).join('')}</ul>` : ''}</div></section>
    ${ph.length > 2 ? `<section class="marq" aria-hidden="true"><div class="marq-row">${[...ph, ...ph, ...ph].map(p => `<img src="${img(p, 1)}" alt="" loading="lazy">`).join('')}</div></section>` : ''}
    <a class="next-a" href="#/a/${nx.id}" style="--tone:${nx.tone}"><img src="${img(nx.photos[0])}" alt="" loading="lazy" style="object-position:${nx.fp}"><span class="next-a-t wrap"><small>Next artist</small><b>${esc(nx.name)}</b><span>${esc(nx.role)}, ${esc(nx.from)}</span></span><span class="next-a-go" aria-hidden="true">${ICON.chev}</span></a>`;
  };

  PAGES.releases = (q) => {
    const kind = q.get('k') || 'all';
    const list = RELEASES.filter(r => kind === 'all' || r.kind.toLowerCase() === kind).sort((a, b) => b.date.localeCompare(a.date));
    const chip = (k, t) => `<a class="chip" href="#/releases${k === 'all' ? '' : '?k=' + k}" aria-pressed="${kind === k}">${t}</a>`;
    return `<div class="wrap ph"><h1 class="h1" data-split>Releases</h1><p class="lede">Albums, EPs and singles, newest first. Press play on a cover for a sketch.</p></div>
      ${kind === 'all' ? X('timeline') : ''}<div class="wrap" style="padding-bottom:110px"><div class="filters" role="group" aria-label="Filter by format">${chip('all', 'All')}${chip('album', 'Albums')}${chip('ep', 'EPs')}${chip('single', 'Singles')}</div>
      <p class="small" style="margin:6px 0 24px">${list.length} ${list.length === 1 ? 'record' : 'records'}</p><div class="covers">${list.map((r, i) => cover(r).replace('<article class="cover">', `<article class="cover" data-reveal style="--d:${i % 4}">`)).join('')}</div>${SKNOTE}</div>`;
  };

  PAGES.r = (id) => {
    const r = R(id); if (!r) return notFound(); const a = A(r.artist), dates = upcomingDates().filter(d => d.artist === r.artist).slice(0, 4);
    const more = RELEASES.filter(x => x.id !== id && x.artist !== r.artist).slice(0, 4);
    return `<div class="wrap">${'<div style="padding-top:28px">' + crumb('#/releases', 'Releases') + '</div>'}<div class="r-grid" style="padding-top:8px">
      <div class="r-side"><div class="r-cover" data-tilt><img src="${img(r.cover)}" alt="${esc(a.name)}" style="object-position:${a.fp}"><span class="cover-title" aria-hidden="true">${esc(r.title)}</span></div></div>
      <div><h1 class="h1" style="font-size:clamp(3.4rem,8vw,7rem)" data-split>${esc(r.title)}</h1><p class="lede"><a href="#/a/${a.id}">${esc(a.name)}</a>, ${r.kind.toLowerCase()}, ${r.upcoming ? 'out ' + longDate(r.date) : 'released ' + longDate(r.date)}. ${r.tracks.length} tracks.</p>
      <div style="margin:26px 0 0">${tracklist(r)}</div>${SKNOTE}
      ${dates.length ? `<h2 class="h3" style="margin:40px 0 8px">Hear it live</h2><ul class="dates">${dates.map(d => dateRow(d, false)).join('')}</ul>` : ''}</div></div></div>
    ${X('formats', r, a)}${X('credits', r, a)}
    <section class="wrap"><h2 class="h2" style="margin-bottom:28px">More from Halfsun</h2><div class="covers">${more.map(cover).join('')}</div></section>`;
  };

  PAGES.tour = (q) => {
    const fa = q.get('a') || 'all', fc = q.get('c') || 'all', ft = q.get('t') || 'all';
    const list = upcomingDates().filter(d => (fa === 'all' || d.artist === fa || (d.lineup || []).includes(fa)) && (fc === 'all' || d.country === fc) && (ft === 'all' || d.type === ft));
    const countries = [...new Set(DATES.map(d => d.country))].sort();
    const link = (a, c, t) => { const p = new URLSearchParams(); if (a !== 'all') p.set('a', a); if (c !== 'all') p.set('c', c); if (t !== 'all') p.set('t', t); const s = p.toString(); return '#/tour' + (s ? '?' + s : '') };
    let groups = '', cur = '';
    list.forEach(d => { const m = fd(d.date).month; if (m !== cur) { if (cur) groups += '</ul>'; groups += `<h2 class="month">${m}</h2><ul class="dates" data-follow>`; cur = m } groups += dateRow(d) });
    if (cur) groups += '</ul>';
    return `<div class="night"><div class="wrap ph" style="padding-bottom:12px"><h1 class="h1" data-split>Tour</h1><p class="lede">Every Halfsun show this winter, spring and summer. Prices are all-in, and every venue has a seat map so you can see where you will be.</p></div>
    <div class="wrap" style="padding-bottom:110px">
      <div class="filters" role="group" aria-label="Filter by venue type"><a class="chip" href="${link(fa, fc, 'all')}" aria-pressed="${ft === 'all'}">All venues</a>${['club', 'theatre', 'arena', 'open'].map(t => `<a class="chip" href="${link(fa, fc, t)}" aria-pressed="${ft === t}">${typeName(t)}</a>`).join('')}</div>
      <form class="tour-sel" data-tour-sel><div class="inp"><label class="vh" for="t-a">Artist</label><select id="t-a" name="a"><option value="all">All artists</option>${ARTISTS.filter(a => DATES.some(d => d.artist === a.id || (d.lineup || []).includes(a.id))).map(a => `<option value="${a.id}" ${fa === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select>${ICON.down}</div>
        <div class="inp"><label class="vh" for="t-c">Country</label><select id="t-c" name="c"><option value="all">All countries</option>${countries.map(c => `<option ${fc === c ? 'selected' : ''}>${c}</option>`).join('')}</select>${ICON.down}</div><input type="hidden" name="t" value="${ft}"></form>
      <p class="small" style="color:#9fb0bc;margin:8px 0 0">${list.length} ${list.length === 1 ? 'show' : 'shows'}</p>
      ${list.length ? groups : `<div class="empty" style="color:var(--ink);margin-top:24px"><h2 class="h3">No shows match</h2><p>Try all countries or all venues, or ask us to bring this artist to your city.</p><a class="btn" href="${link('all', 'all', 'all')}">Show all dates</a></div>`}</div>${X('route', list)}</div>`;
  };

  PAGES.venues = (q) => {
    const ft = q.get('t') || 'all';
    const used = VENUES.filter(v => DATES.some(d => d.venue === v.id) && (ft === 'all' || v.type === ft));
    return `<div class="wrap ph"><h1 class="h1" data-split>Venues</h1><p class="lede">${VENUES.filter(v => v.type !== 'open').length} rooms and ${VENUES.filter(v => v.type === 'open').length} open-air sites. Each has its own seat map, so you can see the view and the price before you choose.</p></div>
    <div class="wrap" style="padding-bottom:110px"><div class="filters" role="group" aria-label="Filter by venue type"><a class="chip" href="#/venues" aria-pressed="${ft === 'all'}">All</a>${['club', 'theatre', 'arena', 'open'].map(t => `<a class="chip" href="#/venues?t=${t}" aria-pressed="${ft === t}">${typeName(t)} <small>${VENUES.filter(v => v.type === t).length}</small></a>`).join('')}</div>
      <ul class="vcards">${used.map((v, i) => { const ds = upcomingDates().filter(d => d.venue === v.id); return `<li data-reveal style="--d:${i % 3}"><a class="vcard" href="#/v/${v.id}"><img src="${img(v.photo, 1)}" alt="" loading="lazy"><span class="vcard-t"><small>${typeName(v.type)}, ${esc(v.city)}</small><b>${esc(v.name)}</b><span>${ds.length ? `${ds.length} ${ds.length === 1 ? 'show' : 'shows'}, next ${fd(ds[0].date).day} ${fd(ds[0].date).mon}` : 'No shows announced'}</span></span>${ICON.chev}</a></li>` }).join('')}</ul></div>`;
  };

  PAGES.v = (id) => {
    const v = V(id); if (!v) return notFound(); const ds = upcomingDates().filter(d => d.venue === id); const d = ds.find(x => !x.soldOut) || ds[0];
    const secs = d ? SEATS.sections(d, taken(d)) : [];
    return `<section class="v-hero" data-over><img src="${img(v.photo)}" alt=""><div class="grain" aria-hidden="true"></div><div class="v-hero-t wrap"><p>${typeName(v.type)}, ${esc(v.city)}, ${esc(v.country)}</p><h1 class="h1">${esc(v.name)}</h1></div></section>
    <section class="wrap"><div class="a-grid"><div><h2 class="h2">The room</h2><p class="lede">${SEATS.TYPE_NOTE[v.type]}.</p>
      ${d ? `<ul class="sec-sum">${secs.map(s => `<li><span class="sw t${s.tier}"></span><b>${esc(s.name)}</b><span>${s.kind === 'ga' ? 'Standing' : 'Seated'}${s.acc ? ', step-free' : ''}</span><span>${money(s.price.all)}</span></li>`).join('')}</ul><p class="small">Prices for ${esc(dateTitle(d))} on ${longDate(d.date)}, all-in.</p>` : ''}</div>
      <div>${d ? `<div class="v-map">${SEATS.svg(d, secs)}</div>` : ''}</div></div></section>
    ${X('venueFar', v, secs)}
    <section class="night"><div class="wrap"><div class="row-head"><h2 class="h2">Shows here</h2></div>${ds.length ? `<ul class="dates">${ds.map(x => dateRow(x)).join('')}</ul>` : '<p>No shows announced.</p>'}</div></section>
    ${X('venueGo', v, d)}${X('venueNear', v)}`;
  };

  /* ---------- buying: quantity, map, section, seats, hold, details, pay ---------- */
  let B = null; const OPEN_O = new Set();
  PAGES.buy = (id) => {
    const d = D(id); if (!d) return notFound(); const a = A(d.artist), v = d.v;
    const head = `<div class="ev"><img src="${img(d.lineup ? v.photo : a.photos[1] || a.photos[0], 1)}" alt=""><div><p class="ev-type">${typeName(d.type)}</p><h1><span class="vh">Tickets for </span>${esc(dateTitle(d))}</h1><p>${esc(v.name)}, ${esc(d.city)}<br>${longDate(d.date)}, doors ${d.doors}, on stage ${d.on}</p></div></div>`;
    if (d.soldOut) {
      const onList = store.get('wait', []).some(w => w.id === d.id);
      return `<div class="wrap narrow" style="padding:28px var(--pad) 110px">${crumb('#/tour', 'Tour')}<div class="panel">${head}
        <h2 class="h2" style="margin-top:26px;font-size:clamp(2.6rem,6vw,4rem)">Sold out</h2><p class="lede" style="font-size:1.05rem">When someone returns a ticket it goes to the waitlist in order. You get 24 hours to buy before it moves to the next person.</p>
        ${onList ? `<p class="warn" style="margin-top:18px">You are on the waitlist for this show. <a href="#/tickets">See your list</a></p>` : `<form class="form" data-wait style="margin-top:20px" novalidate><div class="field"><label for="w-mail">Email</label><div class="inp"><input id="w-mail" name="email" type="email" autocomplete="email" required></div><span class="err" data-err="email" hidden></span></div>
        <div class="field"><span class="lbl">How many tickets</span><div class="qty" data-qty data-max="10"><button type="button" data-q="-1" aria-label="Fewer">−</button><output aria-live="polite">2</output><button type="button" data-q="1" aria-label="More">+</button></div></div>
        <button class="btn" type="submit">Join the waitlist</button></form>`}</div></div>`;
    }
    return `<div class="wrap buy" style="padding:24px var(--pad) 120px">${crumb(d.lineup ? '#/' : '#/a/' + d.artist, d.lineup ? 'Home' : A(d.artist).name)}
      <div class="buy-head">${head}<ol class="steps" aria-label="Steps"><li data-st="1" aria-current="step">Seats</li><li data-st="2">Details</li><li data-st="3">Pay</li></ol></div>
      <div class="buy-cols"><div class="buy-main" data-buy="${d.id}">
        <div data-step="1">
          <div class="buy-bar"><div class="field"><span class="lbl" id="q-l">Tickets</span><div class="qty" data-qty data-max="10" aria-labelledby="q-l"><button type="button" data-q="-1" aria-label="Fewer tickets">−</button><output aria-live="polite">2</output><button type="button" data-q="1" aria-label="More tickets">+</button></div><small class="qty-note" data-qty-note>Up to 10 in one order</small></div>
            <p class="acc-one" data-acc-one hidden><b>1 space</b><span>plus a free companion ticket</span></p><label class="opt acc-opt"><input type="checkbox" data-acc><span>${ICON.acc}<b>Accessible spaces</b><small>Step-free, with a free companion ticket. Booking for more people? Book their tickets separately.</small></span></label></div>
          <div class="map-list"><div class="map-box" data-map></div><div class="sec-list" data-secs></div></div>
          <div class="sec-pick" data-pick hidden></div>
        </div>
        <p class="hold hold-bar" data-hold-bar hidden role="timer" aria-live="off">${ICON.clock}<span><span data-hold-n>Seats</span> held for <b data-mmss>${HOLD_MIN}:00</b></span></p>
        <form data-step="2" class="form" hidden novalidate><h2 class="h3">Who are the tickets for?</h2><div class="field"><label for="b-name">Name on the tickets</label><div class="inp"><input id="b-name" name="name" autocomplete="name" required></div><span class="err" data-err="name" hidden></span></div>
          <div class="field"><label for="b-mail">Email</label><div class="inp"><input id="b-mail" name="email" type="email" autocomplete="email" required></div><small>Tickets are sent here and saved under Your tickets. You can send any of them to a friend later.</small><span class="err" data-err="email" hidden></span></div>
          <label class="opt"><input type="checkbox" name="news"><span><b>Tell me about new shows in ${esc(d.city)}</b><small>At most one email a month</small></span></label>
          <p class="btn-row"><button class="btn" type="submit">Continue</button><button class="btn ghost" type="button" data-back-seats>Change seats</button></p></form>
        <div data-step="3" hidden><fieldset style="border:0;padding:0;margin:0"><legend class="h3" style="margin-bottom:12px">Pay with</legend><div class="opts two-up">${['Card', 'PayPal', 'Apple Pay', 'Google Pay'].map((m, i) => `<label class="opt"><input type="radio" name="pay" value="${m}" ${i ? '' : 'checked'}><span><b>${m}</b></span></label>`).join('')}</div></fieldset>
          <p class="warn" style="margin-top:16px">This is a sample checkout. Paying places a pretend order and no money moves.</p><div data-review class="small" style="margin-top:12px"></div>
          <p class="btn-row"><button class="btn sea" type="button" data-pay>Pay</button><button class="btn ghost" type="button" data-prev>Back</button></p></div>
      </div>
      <aside class="side panel" data-side><h2 class="h3">Your order</h2><div data-sum><p class="small" style="margin:10px 0 0">Choose how many tickets, then a section on the map or in the list.</p></div>
        <p class="small" style="margin-top:14px">Refunds: cancel up to 7 days before the show and get the ticket price back. The booking fee is not refunded. You can also resell at face value.</p></aside></div></div>`;
  };

  function wireBuy(id) {
    const d = D(id), box = $('[data-buy]'); if (!box) return;
    B = { d, qty: 2, sec: null, picked: [], acc: false, step: 1, hold: null, info: {}, gs: {}, zoom: false };
    const out = $('[data-qty] output', box), qbox = $('[data-qty]', box), note = $('[data-qty-note]', box);
    const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
    /* the stepper and the picked seats stay in step: tapping a seventh seat makes it 7 tickets */
    const setQty = n => { B.qty = Math.max(1, Math.min(MAX_T, n)); out.value = B.qty; $('[data-q="-1"]', qbox).disabled = B.qty <= 1; $('[data-q="1"]', qbox).disabled = B.qty >= MAX_T; if (note) note.textContent = B.qty >= MAX_T ? `${MAX_T} is the most in one order` : `Up to ${MAX_T} in one order` };
    const secs = () => { const tk = taken(d); return SEATS.sections(d, tk).filter(s => !B.acc || (s.acc ? s.left > 0 : s.accRow && SEATS.accFree(d, s, tk) > 0)) };
    const isOpen = (g, items) => g in B.gs ? B.gs[g] : items.length <= 6 || items.some(s => B.sec && s.id === B.sec.id);
    const drawList = (zoomed) => {
      const all = SEATS.sections(d, taken(d)), list = secs(), groups = [...new Set(list.map(s => s.lvl))];
      const ms0 = $('.map-scroll', box), keep = ms0 ? [ms0.scrollLeft, ms0.scrollTop] : null;
      $('[data-map]', box).innerHTML = `<div class="map-scroll${B.zoom ? ' z' : ''}${zoomed ? ' zin' : ''}">${SEATS.svg(d, all, B.sec && B.sec.id)}</div>
        <button class="map-zoom" type="button" data-zoom aria-pressed="${B.zoom}">${B.zoom ? ICON.zout : ICON.zin}<span>${B.zoom ? 'Zoom out' : 'Zoom in'}</span></button>
        <div class="legend">${[...new Set(list.map(s => s.tier))].sort().map(t => { const ps = list.filter(s => s.tier === t).map(s => s.price.all); return `<span><i class="sw t${t}"></i>${t === 'v' ? 'VIP' : money(Math.min(...ps)) + (Math.max(...ps) > Math.min(...ps) ? ' to ' + money(Math.max(...ps)) : '')}</span>` }).join('')}<span><i class="sw so"></i>Sold out</span></div>`;
      const ms = $('.map-scroll', box); if (keep && !zoomed) { ms.scrollLeft = keep[0]; ms.scrollTop = keep[1] }
      $$('[data-map] .sec', box).forEach(g => { if (B.acc && !list.some(s => s.id === g.dataset.sec)) g.classList.add('dim') });
      $('[data-secs]', box).innerHTML = groups.map(g => { const items = list.filter(s => s.lvl === g), live = items.filter(s => s.left), from = live.length ? Math.min(...live.map(s => s.price.all)) : 0, word = items[0].name.startsWith('Block') ? ['block', 'blocks'] : ['section', 'sections'];
        return `<details class="sec-g" data-lvl="${esc(g)}"${isOpen(g, items) ? ' open' : ''}><summary class="sec-h"><span><b>${esc(g)}</b><small>${plural(items.length, ...word)}${from ? `, from ${money(from)}` : ', sold out'}</small></span>${ICON.down}</summary>
          <ul class="secs">${items.map(s => { const short = s.left < B.qty; return `<li><button type="button" class="sec-b t${s.tier}${B.sec && B.sec.id === s.id ? ' on' : ''}" data-sec-b="${s.id}" ${s.left === 0 ? 'disabled' : ''} aria-pressed="${!!(B.sec && B.sec.id === s.id)}"><i class="sw t${s.tier}"></i><span class="sec-n"><b>${esc(s.name)}</b><small>${s.kind === 'ga' ? 'Standing' : 'Seated'}${s.acc || s.accRow ? ', accessible spaces' : ''}${s.vip ? ', VIP package' : ''}</small></span><span class="sec-p"><b>${money(s.price.all)}</b><small>${s.left === 0 ? 'Sold out' : short ? `Only ${s.left} left` : `${s.left.toLocaleString('en-GB')} left`}</small></span>${ICON.chev}</button></li>` }).join('')}</ul></details>` }).join('');
    };
    const lineItems = () => { const h = B.hold, s = B.sec; if (h) return h.items; if (s.kind === 'ga') return [...Array.from({ length: B.qty }, () => ({ ga: true })), ...(s.acc ? [{ ga: true, comp: true }] : [])]; return B.picked.length ? B.picked.map(x => ({ row: x.row, seat: x.n, comp: !!x.comp })) : null };
    const sumHTML = () => {
      const h = B.hold, s = B.sec; if (!s) return `<p class="small" style="margin:10px 0 0">Choose how many tickets, then a section on the map or in the list.</p>`;
      const lines = lineItems();
      const paid = lines ? lines.filter(x => !x.comp).length : B.acc ? 1 : B.qty, comp = lines ? lines.filter(x => x.comp).length : 0;
      const p = s.price;
      return `<p class="sum-sec"><b>${esc(s.name)}</b></p>${lines ? (s.kind === 'ga' ? `<p class="small sum-where">Standing${comp ? ', with a companion' : ''}</p>` : `<ul class="sum-seats">${seatText(lines).map(t => `<li>${esc(t)}</li>`).join('')}</ul>`) : '<p class="small sum-where">Seats not chosen yet</p>'}
        <div class="totals"><div><span>${paid} × ticket, ${money(p.face)}</span><span>${money(paid * p.face)}</span></div><div><span>${paid} × booking fee, ${money(p.fee)}</span><span>${money(paid * p.fee)}</span></div>${comp ? `<div><span>Companion ticket</span><span>Free</span></div>` : ''}<div class="t"><span>Total</span><span>${money(paid * p.all)}</span></div></div>
        ${h ? `<p class="hold" data-hold-t role="timer" aria-live="off">${ICON.clock}<span>Held for you for <b data-mmss>${holdMin(paid)}:00</b></span></p>` : ''}`;
    };
    const drawSum = () => { $('[data-sum]').innerHTML = sumHTML(); tick() };
    const msg = (t) => { const m = $('[data-pick-msg]', box); if (!m) return; m.hidden = !t; m.textContent = t || ''; if (t) { m.classList.remove('bump'); void m.offsetWidth; m.classList.add('bump') } };
    /* update the open seat grid in place: rebuilding hundreds of seats on every tap would jump the row back */
    const syncPick = () => {
      const el = $('[data-pick]', box), s = B.sec; if (!s || s.kind === 'ga') return;
      const ids = new Set(B.picked.map(p => p.id));
      $$('[data-seat]', el).forEach(b => { const on = ids.has(b.dataset.seat); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.disabled = b.hasAttribute('data-sold') || (B.acc && !b.classList.contains('acc') && !on) });
      const n = B.picked.length, paid = B.picked.filter(p => !p.comp).length, ready = n > 0, need = B.acc ? 1 : B.qty;
      const bb = $('[data-best]', el); if (bb && !B.acc) bb.textContent = `Best ${B.qty} together`;
      const hb = $('[data-hold]', el); hb.disabled = !ready;
      hb.textContent = ready ? `Hold ${plural(n, 'seat', 'seats')}, ${money(paid * s.price.all)}` : `Pick ${plural(need, 'seat', 'seats')}`;
      const pn = $('[data-pick-n]', el); if (pn) pn.textContent = B.acc ? '' : n ? `${plural(n, 'seat', 'seats')} picked${n >= MAX_T ? ', the most for one order' : ''}` : 'No seats picked yet';
    };
    const centreOn = () => { const el = $('[data-pick]', box), w = $('.seats-wrap', el); if (!w) return; const wl = w.getBoundingClientRect().left - w.scrollLeft, mid = b => { const r = b.getBoundingClientRect(); return r.left - wl + r.width / 2 }; const on = $$('.seat.on', el), acc = B.acc && $('.seat.acc:not([disabled])', el); if (on.length) { const xs = on.map(mid); w.scrollLeft = Math.max(0, (Math.min(...xs) + Math.max(...xs)) / 2 - w.clientWidth / 2) } else if (acc) w.scrollLeft = Math.max(0, mid(acc) - w.clientWidth / 2); else w.scrollLeft = (w.scrollWidth - w.clientWidth) / 2 };
    const pickPanel = (centre) => {
      const s = B.sec, el = $('[data-pick]', box); if (!s) { el.hidden = true; return }
      const w0 = $('.seats-wrap', el), keep = w0 ? w0.scrollLeft : 0;
      el.hidden = false;
      const vip = s.perks ? `<ul class="perks">${s.perks.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : '';
      const head = `<div class="pick-head"><div><h3 class="h3">${esc(s.name)}</h3><p class="small">${esc(s.note)}</p></div><button class="x" type="button" data-sec-x aria-label="Close ${esc(s.name)}">${ICON.x}</button></div>${vip}`;
      if (s.kind === 'ga') {
        const n = B.qty, ok = s.left >= n;
        el.innerHTML = `${head}
          <div class="ga-vis" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => `<i class="${i < Math.round(40 * (1 - s.left / s.total)) ? 'g' : ''}"></i>`).join('')}</div>
          <p class="small">${s.left.toLocaleString('en-GB')} of ${s.total.toLocaleString('en-GB')} left. Standing, no fixed spot. Change the number of tickets above, up to ${MAX_T}.${s.acc ? ' Your companion ticket is added free.' : ''}</p>
          ${ok ? `<button class="btn sea wide hold-go" type="button" data-hold>Hold ${plural(n, 'ticket', 'tickets')}, ${money(n * s.price.all)}</button>` : `<p class="warn">Only ${s.left} left here. Choose fewer tickets or another section.</p>`}`;
        return;
      }
      const grid = SEATS.seatGrid(d, s, taken(d));
      el.innerHTML = `${head}
        <div class="pick-acts"><button class="btn" type="button" data-best>${B.acc ? 'Find an accessible space' : `Best ${B.qty} together`}</button><span class="small">${B.acc ? 'Or tap a space marked with the wheelchair sign. The seat beside it is your companion\'s, free.' : `Or tap seats to add them, up to ${MAX_T}. Tap one again to let it go.`}</span></div>
        <p class="pick-n" data-pick-n aria-live="polite"></p>
        <p class="pick-msg" data-pick-msg role="status" hidden></p>
        <div class="seats-wrap"><p class="seat-stage">Stage this way</p><div class="seats" role="group" aria-label="Seats in ${esc(s.name)}">${grid.map((r, i) => `<div class="srow" style="--r:${Math.min(i, 14)}"><span class="rl">${r.row.replace('Box ', 'B')}</span><span class="sr-in">${r.seats.map(x => `<button type="button" class="seat${x.acc ? ' acc' : ''}${x.gap ? ' gap' : ''}" data-seat="${x.id}"${x.st === 'sold' ? ' data-sold disabled' : ''} aria-pressed="false" aria-label="${r.row.startsWith('Box') ? r.row : 'Row ' + r.row}, seat ${x.n}${x.acc ? ', wheelchair space' : ''}${x.st === 'sold' ? ', taken' : ''}">${x.acc ? ICON.acc : ''}</button>`).join('')}</span><span class="rl">${r.row.replace('Box ', 'B')}</span></div>`).join('')}</div></div>
        <div class="legend"><span><i class="sw t1"></i>Free</span><span><i class="sw on"></i>Yours</span><span><i class="sw so"></i>Taken</span>${grid.some(r => r.seats.some(x => x.acc)) ? `<span>${ICON.acc}Wheelchair space</span>` : ''}</div>
        <button class="btn sea wide hold-go" type="button" data-hold disabled></button>`;
      const wr = $('.seats-wrap', el); if (innerWidth >= 900) { const most = Math.max(...grid.map(r => r.seats.length)), gaps = Math.max(...grid.map(r => r.seats.filter(x => x.gap).length)); wr.style.setProperty('--sz', Math.max(18, Math.min(26, Math.floor((wr.clientWidth - 24 - 64 - gaps * 14) / most) - 4)) + 'px') }
      syncPick();
      if (centre) centreOn(); else wr.scrollLeft = keep;
    };
    const restore = h => { if (!h || !B.sec || B.sec.kind === 'ga') return []; const g = SEATS.seatGrid(d, B.sec, taken(d)).flatMap(r => r.seats); return h.items.map(it => { const x = g.find(y => y.id === `${h.sec}|${it.row}|${it.seat}`); return x ? { ...x, comp: !!it.comp } : null }).filter(Boolean) };
    const choose = (id) => { let s = secs().find(x => x.id === id) || SEATS.sections(d, taken(d)).find(x => x.id === id); if (!s || !s.left) return; if (s.acc && !B.acc) { const cb = $('[data-acc]', box); cb.checked = true; cb.dispatchEvent(new Event('change')); s = secs().find(x => x.id === id); if (!s) return }
      if (B.sec && B.sec.id !== s.id && B.picked.length) toast(`Your ${plural(B.picked.length, 'seat', 'seats')} in ${B.sec.name} were let go. One order is for one section.`);
      B.sec = s; B.picked = []; B.gs[s.lvl] = true; drawList(); pickPanel(true); drawSum(); const el = $('[data-pick]', box); el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); clearTimeout(choose.t); choose.t = setTimeout(() => el.classList.remove('in'), 1000); el.scrollIntoView({ block: 'start', behavior: reduce() ? 'auto' : 'smooth' }) };
    const go = n => { B.step = n; $$('[data-step]', box).forEach(s => s.hidden = +s.dataset.step !== n); const hb = $('[data-hold-bar]', box); hb.hidden = !(B.hold && n >= 2); if (B.hold) $('[data-hold-n]', hb).textContent = B.hold.items.some(x => x.ga) ? plural(B.hold.items.length, 'ticket', 'tickets') : plural(B.hold.items.length, 'seat', 'seats'); $$('.steps li').forEach(li => +li.dataset.st === n ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current')); $$('.steps li').forEach(li => li.classList.toggle('done', +li.dataset.st < n)); const f = $(`[data-step="${n}"] input, [data-step="${n}"] button`, box); if (f && n > 1) f.focus({ preventScroll: true }); if (n > 1) $('.buy-head').scrollIntoView({ block: 'start', behavior: 'smooth' }) };
    function tick() { if (B.hold && !store.get('hold', null)) { expire(); return } const h = B.hold && store.get('hold', null); if (!h) return; const ms = h.exp - Date.now(); if (ms <= 0) { expire(); return } const m = Math.floor(ms / 60000), s = Math.floor(ms / 1000) % 60; $$('[data-mmss]').forEach(el => el.textContent = `${m}:${String(s).padStart(2, '0')}`); $$('[data-hold-t],[data-hold-bar]').forEach(el => el.classList.toggle('low', ms < 60000)) }
    function expire() { store.set('hold', null); B.hold = null; B.picked = []; go(1); drawList(); pickPanel(true); drawSum(); toast('Your hold ran out, so the seats went back on sale. Pick again.') }
    timers.push(setInterval(tick, 1000));
    setQty(B.qty);
    wireQty(box, () => { setQty(+out.value); if (!B.acc && B.picked.length > B.qty) B.picked = B.picked.slice(0, B.qty); drawList(); if (B.sec) { B.sec = secs().find(x => x.id === B.sec.id) || null; pickPanel(false) } drawSum() });
    $('[data-acc]', box).addEventListener('change', e => { B.acc = e.target.checked; if (B.acc) { B.qtyWas = B.qty; setQty(1) } else setQty(B.qtyWas || 2); $('.buy-bar > .field', box).hidden = B.acc; $('[data-acc-one]', box).hidden = !B.acc; B.sec = null; B.picked = []; drawList(); pickPanel(); drawSum() });
    box.addEventListener('toggle', e => { const g = e.target; if (g.matches && g.matches('details.sec-g')) B.gs[g.dataset.lvl] = g.open }, true);
    box.addEventListener('click', e => {
      const sb = e.target.closest('[data-sec-b]'); if (sb) { choose(sb.dataset.secB); return }
      if (e.target.closest('[data-zoom]')) { B.zoom = !B.zoom; drawList(!reduce()); const ms = $('.map-scroll', box); if (B.zoom) { const on = $('.sec.on', ms); if (on) { const r = on.getBoundingClientRect(), m = ms.getBoundingClientRect(); ms.scrollLeft += r.left + r.width / 2 - m.left - ms.clientWidth / 2; ms.scrollTop += r.top + r.height / 2 - m.top - ms.clientHeight / 2 } else ms.scrollLeft = (ms.scrollWidth - ms.clientWidth) / 2 } $('[data-zoom]', box).focus(); return }
      const g = e.target.closest('[data-map] .sec'); if (g && !g.classList.contains('so') && !g.classList.contains('dim')) { choose(g.dataset.sec); return }
      if (e.target.closest('[data-sec-x]')) { B.sec = null; B.picked = []; drawList(); pickPanel(); drawSum(); $('[data-map]', box).scrollIntoView({ block: 'center', behavior: 'smooth' }); return }
      if (e.target.closest('[data-best]')) { const run = SEATS.best(d, B.sec, B.acc ? 1 : B.qty, taken(d), B.acc); if (!run) { toast(B.acc ? 'No accessible spaces left here. Try another section.' : `No ${B.qty} seats close together left here. Try fewer, or another section.`); return }
        B.picked = run.map((x, i) => ({ ...x, comp: B.acc && i > 0 })); syncPick(); centreOn(); drawSum();
        const rows = [...new Set(run.map(x => x.row))], where = r => r.startsWith('Box') ? r : 'row ' + r;
        msg(!B.acc && rows.length > 1 ? `No ${B.qty} seats side by side here, so these are ${rows.map(r => `${run.filter(x => x.row === r).length} in ${where(r)}`).join(rows.length > 2 ? ', ' : ' and ')}${rows[0].startsWith('Box') ? ', boxes next to each other' : ', one row behind the other'}.` : '');
        return }
      const st = e.target.closest('[data-seat]'); if (st) { const grid = SEATS.seatGrid(d, B.sec, taken(d)).flatMap(r => r.seats); const x = grid.find(y => y.id === st.dataset.seat); if (!x || x.st === 'sold') return; const i = B.picked.findIndex(p => p.id === x.id), q0 = B.qty;
        msg('');
        if (B.acc) { if (i >= 0) B.picked = []; else { const row = grid.filter(y => y.row === x.row), k = row.indexOf(x); const comp = [row[k + 1], row[k - 1]].find(y => y && !y.acc && y.st === 'free'); B.picked = comp ? [x, { ...comp, comp: true }] : [x] } }
        else if (i >= 0) { const eq = B.picked.length === B.qty; B.picked.splice(i, 1); if (eq && B.picked.length) setQty(B.picked.length) }
        else if (B.picked.length >= MAX_T) { toast(`${MAX_T} seats is the most for one order`); msg(`${MAX_T} seats is the most for one order. Tap one of yours to swap it for this one, or buy the rest in a second order.`); return }
        else { B.picked.push(x); if (B.picked.length > B.qty) setQty(B.picked.length) }
        if (B.qty !== q0) { drawList(); B.sec = secs().find(y => y.id === B.sec.id) || B.sec }
        syncPick(); drawSum(); st.focus({ preventScroll: true }); return }
      if (e.target.closest('[data-hold]')) {
        const s = B.sec; let items;
        if (s.kind === 'ga') { items = Array.from({ length: B.qty }, () => ({ ga: true })); if (s.acc) items.push({ ga: true, comp: true }) }
        else { const ord = new Map(SEATS.seatGrid(d, s, null).flatMap(r => r.seats).map((x, i) => [x.id, i])); items = B.picked.slice().sort((a, b) => ord.get(a.id) - ord.get(b.id)).map(p => ({ row: p.row, seat: p.n, comp: !!p.comp })); if (!B.acc && B.picked.length !== B.qty) setQty(B.picked.length) }
        const mins = holdMin(items.filter(x => !x.comp).length);
        B.hold = { show: d.id, sec: s.id, items, exp: Date.now() + mins * 60000 }; store.set('hold', B.hold);
        drawSum(); go(2); toast(`Held for ${mins} minutes while you finish`); return }
      if (e.target.closest('[data-back-seats]')) { const h = B.hold; store.set('hold', null); B.hold = null; go(1); B.picked = restore(h); drawList(); pickPanel(true); drawSum(); const el = $('[data-pick]', box); if (!el.hidden) el.scrollIntoView({ block: 'start', behavior: reduce() ? 'auto' : 'smooth' }); return }
      if (e.target.closest('[data-prev]')) { go(B.step - 1); return }
    });
    const f2 = $('[data-step="2"]', box);
    f2.addEventListener('submit', e => { e.preventDefault(); const nm = f2.name.value.trim(), em = f2.email.value.trim(); const eN = nm ? '' : 'Enter the name for the tickets', eE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) ? '' : 'Enter an email address, like name@example.com'; showErr(f2, 'name', eN); showErr(f2, 'email', eE); if (eN || eE) { (eN ? f2.name : f2.email).focus(); return } B.info = { name: nm, email: em };
      const its = B.hold.items, paid = its.filter(x => !x.comp).length, where = its.some(x => x.ga) ? '' : `: ${seatText(its).join('; ')}`;
      $('[data-review]', box).innerHTML = `${plural(its.length, 'ticket', 'tickets')} in ${esc(B.sec.name)}${esc(where)}, for ${esc(nm)}, sent to ${esc(em)}. Total ${money(paid * B.sec.price.all)}.`; go(3) });
    $('[data-pay]', box).onclick = (e) => { const b = e.currentTarget; if (!getHold()) { expire(); return } b.disabled = true; b.textContent = 'Paying…';
      setTimeout(() => { const order = 'H' + Math.random().toString(36).slice(2, 7).toUpperCase(); const all = tix(); const s = B.sec, pay = $('input[name=pay]:checked', box).value;
        B.hold.items.forEach((x, i) => all.push({ id: order + '-' + (i + 1), order, show: d.id, sec: s.id, secName: s.name, ga: !!x.ga, row: x.row || null, seat: x.seat || null, comp: !!x.comp, face: x.comp ? 0 : s.price.face, fee: x.comp ? 0 : s.price.fee, name: B.info.name, email: B.info.email, pay, status: 'valid', at: Date.now() }));
        const n = B.hold.items.length; store.set('tix', all); store.set('hold', null); B.hold = null; updTick(); location.hash = '#/tickets?new=' + order; toast(`Paid. ${n} ${n === 1 ? 'ticket' : 'tickets'} saved to Your tickets`) }, 700) };
    // a hold that survived a reload on this show: carry on from details, and keep the seats for Change seats
    const h = getHold();
    if (h && h.show === d.id) { const s = SEATS.sections(d, taken(d)).find(x => x.id === h.sec); B.sec = s; B.hold = h; setQty(h.items.filter(x => !x.comp).length); B.picked = restore(h); drawList(); drawSum(); go(2) }
    else { store.set('hold', null); drawList(); drawSum() }
  }

  /* ---------- your tickets: one record per seat ---------- */
  PAGES.tickets = (q) => {
    const all = tix(), wait = store.get('wait', []), reqs = store.get('reqs', []), nw = q.get('new');
    const orders = [...new Set(all.map(t => t.order))].reverse();
    const stub = (t, isNew, k) => { const d = D(t.show); const where = t.ga ? `Standing, ${esc(t.secName)}` : `${esc(t.secName)}, ${t.row.startsWith('Box') ? esc(t.row) : 'row ' + esc(t.row)}, seat ${t.seat}`;
      const st = { valid: '', sent: `Sent to ${esc(t.to)}`, listed: `On sale at face value, ${money(t.face)}`, resold: `Resold, ${money(t.face)} back to your ${esc(t.pay)}`, refunded: `Refunded, ${money(t.face)} back to your ${esc(t.pay)}` }[t.status];
      const dead = t.status !== 'valid' && t.status !== 'listed';
      return `<article class="stub${dead ? ' dead' : ''}${isNew ? ' tear' : ''}" id="t-${t.id}" style="--k:${Math.min(k, 4)}"><div class="stub-main"><p class="stub-where">${where}</p><p class="small">${t.comp ? 'Companion ticket, free' : `${money(t.face)} + ${money(t.fee)} fee`}, ticket ${t.id}</p>
        ${st ? `<p class="stub-st">${st}</p>` : ''}
        ${t.status === 'valid' ? `<div class="t-acts"><button class="btn ghost" type="button" data-send="${t.id}">Send to a friend</button>${t.comp ? '' : `<button class="btn ghost" type="button" data-sell="${t.id}">Sell at face value</button>`}</div>` : ''}
        ${t.status === 'listed' ? `<div class="t-acts"><button class="btn ghost" type="button" data-unlist="${t.id}">Take off sale</button><button class="btn ghost" type="button" data-resold="${t.id}">Show a buyer</button></div><p class="note">The second button stands in for a fan buying it, in this demo.</p>` : ''}
        <div class="t-inline" data-inline="${t.id}"></div></div>
        <div class="stub-code" aria-hidden="true"><div class="code">${QR(t.id)}</div><small>${dead ? 'Not valid' : 'Scan at the door'}</small></div></article>` };
    const orderCard = o => { const ts = all.filter(t => t.order === o), t0 = ts[0], d = D(t0.show), a = A(d.artist), isNew = o === nw; const validN = ts.filter(t => t.status === 'valid').length; const days = (dt(d.date) - today()) / 864e5;
      return `<section class="order${isNew ? ' new' : ''}" id="o-${o}"><header class="order-h"><img src="${img(d.lineup ? d.v.photo : a.photos[0], 1)}" alt=""><div><h2 class="h3">${esc(dateTitle(d))}</h2><p class="small">${esc(d.v.name)}, ${esc(d.city)}<br>${longDate(d.date)}, doors ${d.doors}</p><p class="small">Order ${o}, ${ts.length} ${ts.length === 1 ? 'ticket' : 'tickets'}, paid by ${esc(t0.pay)}</p>${ts.some(t => !t.ga) ? `<p class="small order-seats">${esc(t0.secName)}: ${esc(seatText(ts).join('; '))}</p>` : `<p class="small order-seats">${esc(t0.secName)}, standing</p>`}</div></header>
        <div class="stubs">${(ts.length > 4 ? ts.slice(0, 3) : ts).map((t, k) => stub(t, isNew, k)).join('')}</div>
        ${ts.length > 4 ? `<div class="stubs stubs-more" id="more-${o}"${OPEN_O.has(o) ? '' : ' hidden'}>${ts.slice(3).map((t, k) => `<div class="stub-in" style="--k:${Math.min(k, 6)}">${stub(t, false, k)}</div>`).join('')}</div><button class="btn ghost more-b${OPEN_O.has(o) ? ' open' : ''}" type="button" data-more="${o}" aria-expanded="${OPEN_O.has(o)}" aria-controls="more-${o}"><span>${OPEN_O.has(o) ? 'Show fewer' : `Show all ${ts.length} tickets`}</span>${ICON.down}</button>` : ''}
        ${validN ? `<div class="order-acts"><button class="btn ghost" type="button" data-ics="${o}">Add to calendar</button><button class="btn ghost" type="button" data-cancel="${o}">${days < 7 ? 'Refund rules' : 'Cancel and refund'}</button></div><div class="t-inline" data-inline="o-${o}"></div>` : ''}</section>` };
    const steps = ['Request received', 'Agent reads it', 'Offer or question', 'Contract and deposit'];
    return `<div class="wrap narrow ph"><h1 class="h1" data-split>Your tickets</h1><p class="lede">Tickets, waitlists and booking requests made on this device. Every seat is its own ticket, so you can send or sell one without the others.</p></div>
    <div class="wrap narrow" style="padding-bottom:110px">
      ${orders.length ? orders.map(orderCard).join('') : `<div class="empty"><h2 class="h3">No tickets yet</h2><p>When you buy tickets they show up here, one per seat, with a code to scan at the door.</p><a class="btn" href="#/tour">See tour dates</a></div>`}
      ${wait.length ? `<h2 class="h3" style="margin:40px 0 12px">Waitlists</h2>${wait.map(w => { const d = D(w.id); return `<div class="panel" style="margin-bottom:10px;display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap"><span><b>${esc(dateTitle(d))}, ${esc(d.city)}</b><br><span class="small">${longDate(d.date)}, ${w.qty} tickets, we will email ${esc(w.email)}</span></span><button class="btn ghost" type="button" data-unwait="${w.id}">Leave waitlist</button></div>` }).join('')}` : ''}
      <h2 class="h3" style="margin:40px 0 12px">Booking requests</h2>
      ${reqs.length ? reqs.slice().reverse().map(r => { const a = A(r.artist); return `<div class="panel" style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><span><b>${esc(a.name)} for ${esc(r.where)}, ${esc(r.city)}</b><br><span class="small">Request ${r.ref}, ${r.flex ? 'flexible dates' : longDate(r.date)}</span></span>${r.withdrawn ? '<span class="tag out">Withdrawn</span>' : `<a class="btn ghost" href="#/sent/${r.ref}">Open ${ICON.chev}</a>`}</div>${r.withdrawn ? '' : `<p class="small" style="margin:10px 0 0">Now: ${steps[r.step]}</p>`}</div>` }).join('') : `<div class="empty"><h2 class="h3">No booking requests</h2><p>Promoters and brands can ask for any artist. Requests and replies are kept here.</p><a class="btn" href="#/book">Send a booking request</a></div>`}
    </div>`;
  };

  const KINDS = [['venue', 'Club or venue show', 'A headline or support slot'], ['festival', 'Festival', 'Outdoor or multi-stage'], ['brand', 'Brand or campaign', 'Launch, film, shoot or ad'], ['private', 'Private event', 'Wedding, party or dinner']];
  const BUDGETS = [['u2', 'Under €2,000', 2000], ['2-4', '€2,000 to €4,000', 4000], ['4-7', '€4,000 to €7,000', 7000], ['7', 'Over €7,000', 99999]];
  PAGES.book = (q) => {
    const pre = q.get('a') || '', pk = q.get('k') || '';
    const min = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
    return `<div class="wrap ph"><h1 class="h1" data-split>Book an artist</h1><p class="lede">Tell us who, where and roughly when. An agent replies within two working days with an offer or a question.</p></div>
    <div class="wrap" style="padding-bottom:110px"><div class="cols"><form class="panel form" data-book novalidate>
      <fieldset style="border:0;padding:0;margin:0"><legend class="h3" style="margin-bottom:12px">What is it for</legend><div class="opts two-up">${KINDS.map(k => `<label class="opt"><input type="radio" name="kind" value="${k[0]}" ${pk === k[0] ? 'checked' : ''} required><span><b>${k[1]}</b><small>${k[2]}</small></span></label>`).join('')}</div><span class="err" data-err="kind" hidden></span></fieldset>
      <div class="field"><label for="k-artist">Artist</label><div class="inp"><select id="k-artist" name="artist" required><option value="">Choose an artist</option>${GENRES.map(g => `<optgroup label="${g[1]}">${ARTISTS.filter(a => a.genre === g[0]).map(a => `<option value="${a.id}" ${a.id === pre ? 'selected' : ''}>${esc(a.name)}, ${esc(a.role.toLowerCase())}</option>`).join('')}</optgroup>`).join('')}</select>${ICON.down}</div><span class="err" data-err="artist" hidden></span></div>
      <div class="two"><div class="field"><label for="k-date">Date</label><div class="inp"><input id="k-date" name="date" type="date" min="${min}"></div><small>At least two weeks from today</small><span class="err" data-err="date" hidden></span></div>
        <div class="field"><span class="lbl">&nbsp;</span><label class="opt" style="padding:12px"><input type="checkbox" name="flex"><span><b>Dates are flexible</b></span></label></div></div>
      <div class="two"><div class="field"><label for="k-city">City</label><div class="inp"><input id="k-city" name="city" autocomplete="address-level2" required></div><span class="err" data-err="city" hidden></span></div>
        <div class="field"><label for="k-where">Venue, festival or brand</label><div class="inp"><input id="k-where" name="where" autocomplete="organization" required></div><span class="err" data-err="where" hidden></span></div></div>
      <div class="two"><div class="field"><label for="k-size">Expected audience</label><div class="inp"><select id="k-size" name="size"><option>Under 300</option><option>300 to 1,000</option><option>1,000 to 5,000</option><option>Over 5,000</option></select>${ICON.down}</div></div>
        <div class="field"><label for="k-budget">Budget for the artist</label><div class="inp"><select id="k-budget" name="budget"><option value="">Not sure yet</option>${BUDGETS.map(b => `<option value="${b[0]}">${b[1]}</option>`).join('')}</select>${ICON.down}</div></div></div>
      <div class="two"><div class="field"><label for="k-name">Your name</label><div class="inp"><input id="k-name" name="name" autocomplete="name" required></div><span class="err" data-err="name" hidden></span></div>
        <div class="field"><label for="k-mail">Email</label><div class="inp"><input id="k-mail" name="email" type="email" autocomplete="email" required></div><span class="err" data-err="email" hidden></span></div></div>
      <div class="field"><label for="k-msg">Anything else <span class="small">(optional)</span></label><textarea class="ta" id="k-msg" name="msg" placeholder="Set length, other acts on the bill, travel, filming"></textarea></div>
      <button class="btn" type="submit">Send request</button></form>
      <aside class="side panel" data-book-side></aside></div></div>`;
  };
  function bookSide(form) {
    const side = $('[data-book-side]'); if (!side) return; const a = A(form.artist.value);
    if (!a) { side.innerHTML = `<h2 class="h3">Before you send</h2><p class="small" style="margin-top:8px">Choose an artist to see their usual fee, what they need on stage and who replies.</p>`; return }
    const b = BUDGETS.find(x => x[0] === form.budget.value);
    const low = b && b[2] < a.fee;
    side.innerHTML = `<div class="ev" style="grid-template-columns:72px 1fr"><img src="${img(a.photos[0], 1)}" alt="" style="width:72px;height:90px;object-position:${a.fp}"><div><h2 style="font-size:32px">${esc(a.name)}</h2><p>${esc(a.role)}, ${esc(a.from)}</p></div></div>
      <dl class="facts" style="grid-template-columns:1fr;margin-top:16px"><div style="background:var(--paper)"><dt>Usual fee</dt><dd>From ${eur(a.fee)}</dd></div><div style="background:var(--paper)"><dt>On stage</dt><dd>${esc(a.needs)}</dd></div><div style="background:var(--paper)"><dt>Replies</dt><dd>${esc(a.agent)}, within two working days</dd></div></dl>
      ${low ? `<p class="warn" style="margin-top:14px">Your budget is under ${esc(first(a))}'s usual fee. You can still send it. The agent may suggest a shorter set or a weekday.</p>` : ''}`;
  }

  PAGES.sent = (ref) => {
    const reqs = store.get('reqs', []), r = reqs.find(x => x.ref === ref); if (!r) return notFound(); const a = A(r.artist);
    const agent = a.agent.split(' ')[0];
    const steps = [['Request received', 'Saved with reference ' + r.ref], [agent + ' reads it', 'Within two working days, Monday to Friday'], ['Offer or question', `An offer with fee, set time and rider, or a question about the date`], ['Contract and deposit', 'Sign online, pay 30% to hold the date']];
    return `<div class="wrap narrow" style="padding:40px var(--pad) 110px">${crumb('#/tickets', 'Your tickets')}<div class="panel"><h1 class="h2">${r.withdrawn ? 'Request withdrawn' : 'Request sent'}</h1><p class="lede" style="font-size:1.05rem">${esc(a.name)} for ${esc(r.where)} in ${esc(r.city)}, ${r.flex ? 'flexible dates' : longDate(r.date)}.</p>
      <ol class="tl" style="list-style:none;padding:0;margin:24px 0 0">${steps.map((s, i) => `<li style="display:grid;grid-template-columns:28px 1fr;gap:12px;padding:0 0 18px;opacity:${i <= r.step ? 1 : .45}"><span style="width:22px;height:22px;border-radius:50%;margin-top:2px;${i <= r.step ? 'background:var(--sea)' : 'border:2px solid var(--line)'}"></span><span><b>${s[0]}</b><br><span class="small">${s[1]}</span></span></li>`).join('')}</ol>
      ${r.withdrawn ? '' : `<p style="display:flex;gap:10px;flex-wrap:wrap">${r.step < 3 ? `<button class="btn" type="button" data-advance="${r.ref}">Show the next step</button>` : ''}<button class="btn ghost" type="button" data-withdraw="${r.ref}">Withdraw request</button></p><p class="note">The next-step button stands in for the agent's reply in this demo.</p>`}</div></div>`;
  };

  function notFound() { return `<div class="wrap ph" style="min-height:60vh"><h1 class="h1">Not here</h1><p class="lede">That page does not exist. It may have been an old link.</p><p style="margin-top:20px"><a class="btn" href="#/">Go to the home page</a></p></div>` }

  /* footer: the next shows from today, as ticket stubs */
  function footShows() {
    const el = $('[data-foot-shows]'); if (!el) return;
    const shown = new Set($$('main [data-follow] .date:not([hidden])').map(li => li.dataset.id)); el.innerHTML = upcomingDates().filter(d => !d.soldOut && !shown.has(d.id)).slice(0, 3).map(d => { const f = fd(d.date); return `<a class="fstub" href="#/buy/${d.id}"><span class="fstub-d"><b>${f.day}</b>${f.mon}</span><span class="fstub-t"><b>${esc(dateTitle(d))}</b><span>${esc(d.v.name)}, ${esc(d.city)}</span></span><span class="fstub-p">${money(fromPrice(d))}</span></a>` }).join('');
  }

  /* ---------- wiring ---------- */
  let timers = [];
  function wire(route, arg, q) {
    $$('[data-fit]').forEach(el => fitName(el, +(el.dataset.fitShare || .94)));
    const w = $('[data-fitword]'); if (w) fitName(w, .9, .6);
    if (route === 'buy') wireBuy(arg);
    if (route === 'home') wireHome();
    if (route === 'book') { const f = $('[data-book]'); bookSide(f); f.addEventListener('change', () => bookSide(f)); f.addEventListener('submit', e => { e.preventDefault(); submitBook(f) }) }
    if (route === 'tour') { const f = $('[data-tour-sel]'); f.addEventListener('change', () => { const p = new URLSearchParams(); ['a', 'c', 't'].forEach(k => { const v = f.elements[k].value; if (v !== 'all') p.set(k, v) }); location.hash = '#/tour' + (p.toString() ? '?' + p : '') }) }
    const wf = $('[data-wait]'); if (wf) { wireQty(wf); wf.addEventListener('submit', e => { e.preventDefault(); const em = wf.email.value.trim(); const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em); showErr(wf, 'email', ok ? '' : 'Enter an email address, like name@example.com'); if (!ok) { wf.email.focus(); return } const ws = store.get('wait', []); ws.push({ id: arg, email: em, qty: +$('output', wf).value }); store.set('wait', ws); toast('You are on the waitlist'); render() }) }
    if (route === 'tickets' && q.get('new')) { const t = $('.order.new'); if (t) setTimeout(() => t.scrollIntoView({ block: 'start' }), 30) }
    syncPlayer(); footShows();
    if (typeof MOTION !== 'undefined') MOTION.setup(route);
    if (typeof MORE !== 'undefined') MORE.setup(route);
  }
  function showErr(form, k, msg) { const e = $(`[data-err="${k}"]`, form); if (!e) return; e.textContent = msg; e.hidden = !msg; const inp = form.elements[k]; const box = inp && inp.closest ? inp.closest('.inp') : null; if (box) box.classList.toggle('bad', !!msg); if (inp && inp.setAttribute) { msg ? inp.setAttribute('aria-invalid', 'true') : inp.removeAttribute('aria-invalid') } }
  function wireQty(root, onChange) {
    const q = $('[data-qty]', root); if (!q) return; const max = +(q.dataset.max || 6), out = $('output', q);
    const upd = (fire) => { const n = +out.value; $('[data-q="-1"]', q).disabled = n <= 1; $('[data-q="1"]', q).disabled = n >= max; fire && onChange && onChange() };
    if (+out.value > max) out.value = max;
    q.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; out.value = Math.min(max, Math.max(1, +out.value + +b.dataset.q)); upd(true) }); upd(false);
  }
  function submitBook(f) {
    const v = k => (f.elements[k].value || '').trim(); const kind = $('input[name=kind]:checked', f);
    const errs = { kind: kind ? '' : 'Choose what the booking is for', artist: v('artist') ? '' : 'Choose an artist', date: f.flex.checked || v('date') ? '' : 'Pick a date, or tick flexible dates', city: v('city') ? '' : 'Enter the city', where: v('where') ? '' : 'Enter the venue, festival or brand', name: v('name') ? '' : 'Enter your name', email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email')) ? '' : 'Enter an email address, like name@example.com' };
    if (!errs.date && v('date') && v('date') < f.date.min) errs.date = 'Choose a date at least two weeks away';
    Object.entries(errs).forEach(([k, m]) => showErr(f, k, m));
    const bad = Object.keys(errs).find(k => errs[k]); if (bad) { const el = bad === 'kind' ? $('input[name=kind]', f) : f.elements[bad]; el.focus(); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); return }
    const ref = 'B' + (1000 + Math.floor(Math.random() * 9000)); const reqs = store.get('reqs', []);
    reqs.push({ ref, kind: kind.value, artist: v('artist'), date: v('date'), flex: f.flex.checked, city: v('city'), where: v('where'), size: v('size'), budget: v('budget'), name: v('name'), email: v('email'), msg: v('msg'), step: 0 }); store.set('reqs', reqs);
    location.hash = '#/sent/' + ref; toast('Request sent');
  }
  function ics(order) {
    const ts = tix().filter(t => t.order === order), d = D(ts[0].show), [h, m] = d.doors.split(':'), day = d.date.replace(/-/g, '');
    const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Halfsun demo//EN', 'BEGIN:VEVENT', `UID:${order}@halfsun.demo`, `DTSTART:${day}T${h}${m}00`, `SUMMARY:${dateTitle(d)} at ${d.v.name}`, `LOCATION:${d.v.name}, ${d.city}`, `DESCRIPTION:${ts.length} tickets. Order ${order}. Demo ticket.`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const url = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); const l = document.createElement('a'); l.href = url; l.download = `halfsun-${order}.ics`; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000); toast('Calendar file saved');
  }
  const saveT = (fn) => { const all = tix(); fn(all); store.set('tix', all); updTick() };
  document.addEventListener('click', e => {
    const p = e.target.closest('[data-play]'); if (p) { const [r, i] = p.dataset.play.split(':'); play(r, +i); return }
    if (e.target.closest('[data-menu-open]')) { $('#menu').showModal(); $('[data-menu-open]').setAttribute('aria-expanded', 'true'); return }
    const c = e.target.closest('[data-close]'); if (c) { c.closest('dialog').close(); return }
    if (e.target.closest('#menu a')) { $('#menu').close(); return }
    const sh = e.target.closest('[data-shot]'); if (sh) { const st = sh.closest('[data-stack]'), i = +sh.dataset.shot; $$('.a-main img', st).forEach((im, k) => im.classList.toggle('on', k === i)); $$('[data-shot]', st).forEach((b, k) => b.setAttribute('aria-pressed', k === i)); return }
    const ic = e.target.closest('[data-ics]'); if (ic) { ics(ic.dataset.ics); return }
    const mb = e.target.closest('[data-more]'); if (mb) { const m = document.getElementById('more-' + mb.dataset.more), open = m.hidden; m.hidden = !open; open ? OPEN_O.add(mb.dataset.more) : OPEN_O.delete(mb.dataset.more); mb.setAttribute('aria-expanded', open); mb.classList.toggle('open', open); $('span', mb).textContent = open ? 'Show fewer' : `Show all ${$$('.stub', mb.closest('.order')).length} tickets`; if (!open) mb.closest('.order').scrollIntoView({ block: 'start', behavior: 'smooth' }); return }
    const inline = (k, html) => { const box = $(`[data-inline="${k}"]`); box.innerHTML = html; const f = $('input, button', box); if (f) f.focus() };
    const sd = e.target.closest('[data-send]'); if (sd) { const id = sd.dataset.send; inline(id, `<form class="form" data-sendf="${id}" style="margin-top:12px" novalidate><div class="field"><label for="s-${id}">Friend's email</label><div class="inp"><input id="s-${id}" name="email" type="email" required></div><small>This ticket moves to them and its code stops working for you.</small><span class="err" data-err="email" hidden></span></div><p class="btn-row"><button class="btn" type="submit">Send ticket</button><button class="btn ghost" type="button" data-inline-x="${id}">Keep it</button></p></form>`); return }
    const sl = e.target.closest('[data-sell]'); if (sl) { const id = sl.dataset.sell, t = tix().find(x => x.id === id); inline(id, `<div class="warn" style="margin-top:12px"><b>Sell this ticket at face value?</b><br>It goes on sale to other fans for ${money(t.face)}. When it sells, ${money(t.face)} goes back to your ${esc(t.pay)}. The ${money(t.fee)} booking fee is not refunded. Until then it stays yours and you can take it off sale.<p class="btn-row" style="margin-top:10px"><button class="btn" type="button" data-sell-yes="${id}">Put on sale</button><button class="btn ghost" type="button" data-inline-x="${id}">Keep it</button></p></div>`); return }
    const sy = e.target.closest('[data-sell-yes]'); if (sy) { saveT(all => { all.find(x => x.id === sy.dataset.sellYes).status = 'listed' }); toast('On sale at face value'); render(); return }
    const ul = e.target.closest('[data-unlist]'); if (ul) { saveT(all => { all.find(x => x.id === ul.dataset.unlist).status = 'valid' }); toast('Taken off sale. The ticket is yours again'); render(); return }
    const rs = e.target.closest('[data-resold]'); if (rs) { saveT(all => { all.find(x => x.id === rs.dataset.resold).status = 'resold' }); toast('Sold to another fan. Your money is on its way'); render(); return }
    const cn = e.target.closest('[data-cancel]'); if (cn) { const o = cn.dataset.cancel, ts = tix().filter(t => t.order === o && t.status === 'valid'), d = D(ts[0].show); const days = (dt(d.date) - today()) / 864e5; const back = ts.reduce((s, t) => s + t.face, 0), fee = ts.reduce((s, t) => s + t.fee, 0);
      inline('o-' + o, days < 7 ? `<p class="warn" style="margin-top:12px">This show is less than 7 days away, so it can't be refunded. You can still send tickets to a friend or sell them at face value.</p>` : `<div class="warn" style="margin-top:12px"><b>Cancel ${ts.length} ${ts.length === 1 ? 'ticket' : 'tickets'}?</b><br>You get ${money(back)} back to your ${esc(ts[0].pay)} within 5 working days. The ${money(fee)} in booking fees is not refunded. Tickets on sale or already sent are not included. This can't be undone.<p class="btn-row" style="margin-top:10px"><button class="btn" type="button" data-cancel-yes="${o}">Cancel and refund</button><button class="btn ghost" type="button" data-inline-x="o-${o}">Keep them</button></p></div>`); return }
    const cy = e.target.closest('[data-cancel-yes]'); if (cy) { saveT(all => all.filter(t => t.order === cy.dataset.cancelYes && t.status === 'valid').forEach(t => t.status = 'refunded')); toast('Cancelled. The refund is on its way'); render(); return }
    const ix = e.target.closest('[data-inline-x]'); if (ix) { $(`[data-inline="${ix.dataset.inlineX}"]`).innerHTML = ''; return }
    const uw = e.target.closest('[data-unwait]'); if (uw) { store.set('wait', store.get('wait', []).filter(w => w.id !== uw.dataset.unwait)); toast('Removed from the waitlist'); render(); return }
    const ad = e.target.closest('[data-advance]'); if (ad) { const rq = store.get('reqs', []), r = rq.find(x => x.ref === ad.dataset.advance); r.step = Math.min(3, r.step + 1); store.set('reqs', rq); render(); return }
    const wd = e.target.closest('[data-withdraw]'); if (wd) { const rq = store.get('reqs', []), r = rq.find(x => x.ref === wd.dataset.withdraw); r.withdrawn = true; store.set('reqs', rq); toast('Request withdrawn'); render(); return }
  });
  document.addEventListener('input', e => { const f = e.target.form, k = e.target.name; if (!f || !k) return; const er = $(`[data-err="${k}"]`, f); if (er && !er.hidden) showErr(f, k, ''); if (k === 'flex' || k === 'date') showErr(f, 'date', '') });
  document.addEventListener('change', e => { if (e.target.name === 'kind' && e.target.form) showErr(e.target.form, 'kind', '') });
  document.addEventListener('submit', e => { const f = e.target.closest('[data-sendf]'); if (!f) return; e.preventDefault(); const em = f.email.value.trim(); const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em); showErr(f, 'email', ok ? '' : 'Enter an email address, like name@example.com'); if (!ok) { f.email.focus(); return } saveT(all => { const t = all.find(x => x.id === f.dataset.sendf); t.status = 'sent'; t.to = em }); toast('Ticket sent to ' + em); render() });
  $('#menu').addEventListener('close', () => $('[data-menu-open]').setAttribute('aria-expanded', 'false'));
  $('#menu').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close() });

  function updTick() { const n = tix().filter(t => t.status === 'valid' || t.status === 'listed').length; const el = $('[data-tick-n]'); el.hidden = !n; el.textContent = n }

  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { $$('[data-fit]').forEach(el => fitName(el, +(el.dataset.fitShare || .94))); const w = $('[data-fitword]'); if (w) fitName(w, .9, .6); if (typeof MOTION !== 'undefined') MOTION.resize() }, 120) });

  /* router */
  const pos = {};
  let lastKey = location.hash || '#/';
  const TITLES = { home: 'Halfsun Records', artists: 'Artists', releases: 'Releases', tour: 'Tour', venues: 'Venues', buy: 'Tickets', tickets: 'Your tickets', book: 'Book an artist', sent: 'Booking request' };
  function render() {
    const h = location.hash.slice(1) || '/'; const [path, qs] = h.split('?'); const q = new URLSearchParams(qs || '');
    const parts = path.split('/').filter(Boolean); const route = parts[0] || 'home', arg = parts[1];
    timers.forEach(clearInterval); timers = [];
    if (route !== 'buy' && getHold()) store.set('hold', null);
    if (typeof MOTION !== 'undefined') MOTION.teardown();
    if (typeof MORE !== 'undefined') MORE.teardown();
    const fn = PAGES[route] || notFound; app.innerHTML = fn(['home', 'artists', 'releases', 'tour', 'venues', 'tickets', 'book'].includes(route) ? q : (arg ?? q), q);
    const nav = { a: 'artists', r: 'releases', buy: 'tour', v: 'venues', sent: 'tickets' }[route] || route;
    $$('[data-nav]').forEach(a => a.dataset.nav === nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    const t = route === 'a' ? A(arg)?.name : route === 'r' ? R(arg)?.title : route === 'v' ? V(arg)?.name : route === 'buy' && D(arg) ? 'Tickets for ' + dateTitle(D(arg)) : TITLES[route];
    document.title = route === 'home' ? 'Halfsun Records' : (t || 'Not found') + ', Halfsun Records';
    wire(route, arg, q);
  }
  const hist = [location.hash || '#/'];
  addEventListener('hashchange', () => {
    const k = location.hash || '#/'; pos[lastKey] = scrollY;
    const back = hist.length > 1 && hist[hist.length - 2] === k; if (back) hist.pop(); else hist.push(k);
    render(); window.scrollTo(0, back && pos[k] ? pos[k] : 0); if (!back) app.focus({ preventScroll: true }); lastKey = k;
  });
  const refit = () => { $$('[data-fit]').forEach(el => fitName(el, +(el.dataset.fitShare || .94))); const w = $('[data-fitword]'); if (w) fitName(w, .9, .6); if (typeof MOTION !== 'undefined') MOTION.resize() };
  if (document.fonts) { document.fonts.ready.then(refit); document.fonts.addEventListener('loadingdone', refit); document.fonts.load('800 100px "Sofia XC"').then(refit, () => {}) }
  window.HS = { A, D, R, V, img, fd };
  if (typeof MORE !== 'undefined') MORE.init({ A, R, D, V, img, fd, eur, first, ICON, typeName, dateTitle });
  updTick(); render();
})();
