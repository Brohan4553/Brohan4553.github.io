/* Rally more: coaches and lessons, hours and packs, plans, my bookings, court pages, questions. */
(() => {
  const { D, S, save, $, $$, esc, money, hrs, uid, today, dayAt, key, fromKey, rel, dateTxt, clock, span, wallet, nextFirst, rollsOver, toast, sheet, closeSheet, ic, av, who, sportTxt, lvTxt, route, onMount, go, meter, plan, count, isFree } = window.RB;
  const N = (D.CLOSE - D.OPEN) * 2;

  /* ---------- coaches ---------- */
  route(/^\/coaches$/, (m, q) => {
    const sp = q.sport || 'all'; const list = D.COACHES.filter(k => sp === 'all' || k.sport === sp || k.sport === 'both');
    return { title: 'Coaches', nav: 'coaches', html: `
      <section class="kc r-wrap">
        <h1 class="r-h1">Coaches and lessons</h1><p class="r-lead">One-to-one lessons, or a pack of five for the price of four and a half. The court is included in the lesson price.</p>
        <div class="bk-chips kc-f">${[['all', 'Everyone'], ['tennis', 'Tennis'], ['padel', 'Padel']].map(([v, n]) => `<a class="bk-chip ${sp === v ? 'on' : ''}" href="#/coaches?sport=${v}">${n}</a>`).join('')}</div>
        <div class="kc-grid">${list.map((k, i) => `<a class="kc-card" href="#/coach/${k.id}" data-in style="--i:${i % 3}"><span class="kc-ph"><img src="img/${k.img}.webp" alt="" loading="lazy"></span><span class="kc-b"><b>${k.n}</b><span>${k.sport === 'both' ? 'Tennis and padel' : sportTxt(k.sport)}, ${money(k.rate)} an hour</span><small>${esc(k.line)}</small><span class="kc-days">${D.DAYS.slice(1).concat('Sun').map(d => `<i class="${k.days.includes(d) ? 'on' : ''}">${d[0]}</i>`).join('')}</span></span></a>`).join('')}</div>
      </section>` };
  });
  const lessonSlots = (k, di) => { const d = dayAt(di); if (!k.days.includes(D.DAYS[d.getDay()])) return []; const base = [7, 8, 9, 16, 17, 18, 19, 20]; return base.filter((h, i) => ((h * 7 + d.getDate() + k.id.charCodeAt(1)) % 3) !== 0).map(h => (h - D.OPEN) * 2).filter(t => di > 0 || t > ((new Date().getHours() - D.OPEN) * 2)).filter(t => !S.lessons.some(l => !l.x && l.k === k.id && l.date === key(d) && l.t === t)); };
  route(/^\/coach\/(\w+)$/, (m, q) => {
    const k = D.COACHES.find(x => x.id === m[1]); if (!k) return null;
    const di = +(q.day || [...Array(10).keys()].find(i => lessonSlots(k, i).length) || 0); const slots = lessonSlots(k, di);
    onMount(() => { $$('[data-ls]').forEach(b => b.onclick = () => { const t = +b.dataset.ls, d = dayAt(di); const d2 = sheet(`<h2 class="r-h2 sm">Lesson with ${k.n.split(' ')[0]}</h2><p class="r-lead">${rel(d)} at ${clock(t)}, one hour, court included.</p>
      <div class="co-pay"><button class="co-opt" data-lp="one" aria-pressed="true"><b>One lesson</b><span>${money(k.rate)}</span><small>Pay at the desk</small></button><button class="co-opt" data-lp="five" aria-pressed="false"><b>Pack of five</b><span>${money(k.rate * 4.5)}</span><small>${money(k.rate * .5)} less, book the rest later</small></button></div>
      <label class="r-fl"><span>What would you like to work on? (optional)</span><input data-lnote maxlength="100" placeholder="${k.focus[0]}, for example"></label><button class="r-btn big r-b-amber wide" data-lok>Book the lesson</button>`);
      let pk = 'one'; $$('[data-lp]', d2).forEach(b2 => b2.onclick = () => { pk = b2.dataset.lp; $$('[data-lp]', d2).forEach(x => x.setAttribute('aria-pressed', x === b2)); });
      $('[data-lok]', d2).onclick = () => { S.lessons.unshift({ id: uid('l'), k: k.id, date: key(d), t, pack: pk, note: $('[data-lnote]', d2).value.trim().slice(0, 100), at: Date.now() }); save(); closeSheet(); window.RB.render(); toast(`Lesson booked with ${k.n.split(' ')[0]}, ${window.RB.relL(d)} at ${clock(t)}`); }; }); });
    return { title: k.n, nav: 'coaches', page: 'flow', html: `
      <section class="kp r-wrap">
        <a class="r-back" href="#/coaches">${ic('back')}All coaches</a>
        <div class="kp-grid">
          <div class="kp-ph"><img src="img/${k.img}.webp" alt=""></div>
          <div class="kp-b"><h1 class="r-h1">${k.n}</h1><p class="kp-k">${k.sport === 'both' ? 'Tennis and padel' : sportTxt(k.sport)}, ${money(k.rate)} an hour</p><p class="r-lead">${esc(k.line)}</p>
            <ul class="kp-f">${k.focus.map(f => `<li>${ic('check')}${f}</li>`).join('')}</ul>
            <h2 class="co-sh">Pick a lesson</h2>
            <div class="bk-days kp-days">${Array.from({ length: 10 }, (_, i) => { const x = dayAt(i), on = k.days.includes(D.DAYS[x.getDay()]); return on ? `<a href="#/coach/${k.id}?day=${i}" class="bk-day ${i === di ? 'on' : ''}" ${i === di ? 'aria-current="date"' : ''}><small>${i === 0 ? 'Today' : D.DAYS[x.getDay()]}</small><b>${x.getDate()}</b><small>${lessonSlots(k, i).length} free</small></a>` : ''; }).join('')}</div>
            ${slots.length ? `<div class="kp-slots">${slots.map((t, i) => `<button class="kp-slot" data-ls="${t}" style="--i:${i}">${clock(t)}</button>`).join('')}</div>` : `<p class="r-muted">${k.n.split(' ')[0]} has no free hours that day.</p>`}
          </div>
        </div>
      </section>` };
  });

  /* ---------- hours ---------- */
  route(/^\/hours$/, () => {
    const w = wallet(), nf = nextFirst(), P = w.P;
    onMount(() => { const n = $('[data-hn]'); if (n) count(n, w.total, w.total % 1 ? 1 : 0, 1000);
      $$('[data-buy]').forEach(b => b.onclick = () => { const k = D.PACKS.find(x => x.id === b.dataset.buy); const d2 = sheet(`<h2 class="r-h2 sm">${k.h} hours</h2><p class="r-lead">${money(k.price)}, ${money(k.price / k.h)} an hour. Pack hours never lapse and are used after your plan hours.</p><p class="r-muted">Nothing is charged in this concept.</p><button class="r-btn big r-b-amber wide" data-bok>Add ${k.h} hours</button>`);
        $('[data-bok]', d2).onclick = () => { S.packs += k.h; S.buys.unshift({ id: uid('p'), k: k.id, at: Date.now() }); S.log.unshift({ at: Date.now(), txt: `Bought ${k.h} hours`, h: k.h, money: k.price }); save(); closeSheet(); window.RB.render(); toast(`${k.h} hours added`); }; }); });
    return { title: 'Your hours', nav: 'hours', html: `
      <section class="hr r-wrap">
        <div class="hr-top r-light">
          <div><span class="bk-l">Hours left</span><b class="hr-n"><span data-hn>0</span></b><p class="r-lead">${hrs(w.roll)} rolled over from last month, ${hrs(w.plan)} of your ${P.n} plan's ${P.h}, ${hrs(w.packs)} from packs.</p></div>
          <div class="hr-m">${meter('big')}</div>
        </div>
        <div class="hr-grid">
          <div class="hr-card"><h2 class="co-sh">On ${dateTxt(nf, { day: 'numeric', month: 'long' })}</h2><ol class="hr-steps"><li><b>${hrs(rollsOver())}</b> of this month's plan move across, up to 8.</li><li><b>${hrs(w.roll)}</b> rolled from last month lapse, if you haven't played them by then.</li><li><b>${hrs(P.h)}</b> of your ${P.n} plan arrive.</li><li>Pack hours stay as they are.</li></ol></div>
          <div class="hr-card"><h2 class="co-sh">The order hours are used</h2><ol class="hr-steps"><li>Rolled over hours, since they lapse first.</li><li>This month's plan hours.</li><li>Pack hours, which never lapse.</li></ol><p class="r-muted">One hour at peak, from 5pm on weekdays and all weekend, uses one and a half.</p></div>
        </div>
        <h2 class="r-h2 hr-h">Buy a pack</h2>
        <div class="hr-packs">${D.PACKS.map((k, i) => `<button class="hr-pack" data-buy="${k.id}" style="--i:${i}"><b>${k.h}</b><span>hours</span><em>${money(k.price)}</em><small>${money(k.price / k.h)} an hour</small></button>`).join('')}</div>
        <h2 class="r-h2 hr-h">History</h2>
        ${S.log.length ? `<ul class="hr-log">${S.log.slice(0, 20).map(l => `<li><span>${esc(l.txt)}<small>${dateTxt(new Date(l.at), { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</small></span><b class="${l.h > 0 ? 'up' : ''}">${l.h ? (l.h > 0 ? '+' : '\u2212') + hrs(Math.abs(l.h)) : money(l.money)}</b></li>`).join('')}</ul>` : `<p class="r-muted">Bookings and packs will show here. This month you've played ${hrs(Math.min(S.used, P.h))} before using this device.</p>`}
      </section>` };
  });

  /* ---------- plans ---------- */
  route(/^\/plans$/, () => {
    onMount(() => { $$('[data-plan]').forEach(b => b.onclick = () => { const p = D.PLANS.find(x => x.id === b.dataset.plan); const d2 = sheet(`<h2 class="r-h2 sm">Switch to ${p.n}</h2><p class="r-lead">${money(p.fee)} a month from ${dateTxt(nextFirst(), { day: 'numeric', month: 'long' })}. Hours you have now stay yours.</p><p class="r-muted">Nothing is charged in this concept.</p><button class="r-btn big r-b-amber wide" data-pok>Switch plan</button>`);
      $('[data-pok]', d2).onclick = () => { const old = S.plan; S.plan = p.id; save(); closeSheet(); window.RB.render(); toast(`You're on ${p.n} from the 1st`, () => { S.plan = old; save(); window.RB.render(); }); }; }); });
    const rows = [['Monthly fee', p => money(p.fee)], ['Hours each month', p => String(p.h)], ['Peak times', p => p.peak ? 'Included' : 'Not included'], ['Book ahead', p => p.id === 'day' ? '7 days' : '14 days'], ['Unused hours', () => 'Up to 8 roll over'], ['People', p => p.id === 'fam' ? 'Up to 4 at one address' : 'Just you']];
    return { title: 'Plans and packs', nav: 'plans', html: `
      <section class="pp r-wrap">
        <h1 class="r-h1">Plans and packs</h1><p class="r-lead">A plan gives you hours every month. Packs are hours you buy once and keep. No plan? Book and pay by card.</p>
        <div class="pp-tbl" role="table" aria-label="Plans compared">
          <div class="pp-r pp-hd" role="row"><span role="columnheader"></span>${D.PLANS.map(p => `<span role="columnheader" class="${p.id === S.plan ? 'cur' : ''}"><b>${p.n}</b>${p.id === S.plan ? '<small>Your plan</small>' : ''}</span>`).join('')}</div>
          ${rows.map(([n, f], i) => `<div class="pp-r" role="row" style="--i:${i}"><span role="rowheader">${n}</span>${D.PLANS.map(p => `<span role="cell" class="${p.id === S.plan ? 'cur' : ''}">${f(p)}</span>`).join('')}</div>`).join('')}
          <div class="pp-r pp-ft" role="row"><span></span>${D.PLANS.map(p => `<span role="cell" class="${p.id === S.plan ? 'cur' : ''}">${p.id === S.plan ? '<em class="pl-tag in">Current</em>' : `<button class="r-btn sm r-b-dark" data-plan="${p.id}">Switch</button>`}</span>`).join('')}</div>
        </div>
        <div class="pp-ph">${D.PLANS.map(p => `<p><b>${p.n}.</b> ${p.line}</p>`).join('')}</div>
        <a class="r-btn big r-b-amber" href="#/hours">Buy a pack of hours</a>
      </section>` };
  });

  /* ---------- me ---------- */
  route(/^\/me$/, (m, q) => {
    const tab = q.t || 'up'; const now = new Date();
    const up = S.bk.filter(b => !b.x && window.RB.startDate(b) > now).sort((a, b) => window.RB.startDate(a) - window.RB.startDate(b));
    const past = S.bk.filter(b => b.x || window.RB.startDate(b) <= now);
    const games = [...S.joined.map(j => ({ ...[...S.made, ...D.MATCHES].find(x => x.id === j.m), j })), ...S.made].filter(g => g && g.id);
    const les = S.lessons.filter(l => !l.x);
    const T = [['up', 'Coming up', up.length], ['games', 'Games', games.length], ['lessons', 'Lessons', les.length], ['past', 'Past and cancelled', past.length]];
    const bRow = b => { const c = D.byCourt[b.court], d = fromKey(b.date); return `<a class="me-row ${b.x ? 'x' : ''}" href="#/booking/${b.id}"><img src="img/${c.img}.webp" alt=""><span><b>${c.n}</b><small>${rel(d)}, ${span(b.t, b.len)}${b.x ? ', cancelled' : ''}</small></span>${ic('chev')}</a>`; };
    onMount(() => { const r = $('[data-reset]'); if (r) r.onclick = () => { if (confirm('Clear everything Rally saved on this device?')) window.RB.reset(); };
      const nm = $('#me-n'); if (nm) nm.onchange = () => { S.name = nm.value.trim().slice(0, 24) || 'Zara'; save(); toast('Name saved'); };
      $$('[data-lx]').forEach(b => b.onclick = () => { const l = S.lessons.find(x => x.id === b.dataset.lx); l.x = true; save(); window.RB.render(); toast('Lesson cancelled', () => { l.x = false; save(); window.RB.render(); }); }); });
    return { title: 'My bookings', nav: 'me', html: `
      <section class="me r-wrap">
        <div class="me-top"><div class="me-id">${av(who('me'), 'lg')}<div><h1 class="r-h1 me-h">${esc(S.name)}</h1><p>${plan().n} plan, level ${lvTxt(S.lv)}</p></div></div><a class="me-hrs r-light" href="#/hours"><span class="bk-l">Hours left</span><b>${hrs(wallet().total)}</b>${meter('sm')}</a></div>
        <div class="me-tabs" role="tablist">${T.map(([k, n, c]) => `<a role="tab" href="#/me?t=${k}" aria-selected="${tab === k}">${n}${c ? ` <em>${c}</em>` : ''}</a>`).join('')}</div>
        <div class="me-list">
        ${tab === 'up' ? (up.length ? up.map(bRow).join('') : `<div class="pl-empty"><p>No courts booked yet.</p><a class="r-btn r-b-amber" href="#/book">Book a court</a></div>`)
        : tab === 'past' ? (past.length ? past.map(bRow).join('') : '<p class="r-muted">Nothing here yet.</p>')
        : tab === 'games' ? (games.length ? games.map(g => { const c = D.byCourt[g.court]; const d = g.date ? fromKey(g.date) : dayAt(g.day); return `<a class="me-row" href="#/match/${g.id}"><img src="img/${c.img}.webp" alt=""><span><b>${g.kind} ${g.sport}${g.host === 'me' ? ', opened by you' : ''}</b><small>${rel(d)}, ${clock((g.start - D.OPEN) * 2)}, ${c.n}</small></span>${ic('chev')}</a>`; }).join('') : `<div class="pl-empty"><p>You haven't joined a game yet.</p><a class="r-btn r-b-amber" href="#/play">Find a game</a></div>`)
        : (les.length ? les.map(l => { const k = D.COACHES.find(x => x.id === l.k); return `<div class="me-row"><img src="img/${k.img}.webp" alt=""><span><b>${k.n}${l.pack === 'five' ? ', pack of five' : ''}</b><small>${rel(fromKey(l.date))}, ${clock(l.t)}${l.note ? ', ' + esc(l.note) : ''}</small></span><button class="r-btn sm r-b-ghost" data-lx="${l.id}">Cancel</button></div>`; }).join('') : `<div class="pl-empty"><p>No lessons booked.</p><a class="r-btn r-b-amber" href="#/coaches">See coaches</a></div>`)}
        </div>
        <div class="me-set"><label class="r-fl"><span>Your first name</span><input id="me-n" value="${esc(S.name)}" maxlength="24" autocomplete="given-name"></label><button class="r-lnk" data-reset>Clear what Rally saved on this device</button></div>
      </section>` };
  });

  /* ---------- court page ---------- */
  route(/^\/court\/(\w+)$/, m => {
    const c = D.byCourt[m[1]]; if (!c) return null; const dk = key(today());
    return { title: c.n, nav: 'book', page: 'flow', html: `
      <section class="ct r-wrap"><a class="r-back" href="#/book?sport=${c.sport}">${ic('back')}Book a court</a>
        <div class="kp-grid"><div class="kp-ph"><img src="img/${c.img}.webp" alt=""></div><div class="kp-b"><h1 class="r-h1">${c.n}</h1><p class="kp-k">${c.where}</p><p class="r-lead">${esc(c.note)}</p>
          <p class="r-muted">${money(D.RATE[c.surf][0])} an hour before 5pm on weekdays, ${money(D.RATE[c.surf][1])} at peak.</p><a class="r-btn big r-b-amber" href="#/book?sport=${c.sport}${c.sport === 'tennis' ? '&surf=' + c.surf : ''}">Book ${c.n}</a></div></div></section>` };
  });

  /* ---------- questions ---------- */
  route(/^\/faq$/, () => ({ title: 'Questions', html: `<section class="r-wrap fq"><h1 class="r-h1">Questions</h1><div class="r-faq">${D.FAQ.map(([q, a]) => `<details><summary>${q}${ic('down')}</summary><div><p>${a}</p></div></details>`).join('')}</div></section>` }));
})();
