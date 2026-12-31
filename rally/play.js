/* Rally play: open games at your level, joining one, opening your own court to players, the padel ladder. */
(() => {
  const { D, S, save, $, $$, esc, money, hrs, uid, today, dayAt, key, fromKey, rel, dateTxt, clock, span, isPeak, courtPrice, hourCost, wallet, spend, refund, isFree, toast, sheet, closeSheet, ic, av, who, sportTxt, lvTxt, route, onMount, go, plan } = window.RB;
  const all = () => [...S.made, ...D.MATCHES];
  const mT = m => (m.start - D.OPEN) * 2;
  const mDay = m => m.date ? fromKey(m.date) : dayAt(m.day);
  const joined = m => S.joined.some(j => j.m === m.id) || m.host === 'me';
  const people = m => [...m.inn, ...(S.joined.some(j => j.m === m.id) ? ['me'] : [])];
  const fits = m => S.lv >= m.lv[0] - .25 && S.lv <= m.lv[1] + .25;
  const share = m => { const c = D.byCourt[m.court]; return courtPrice(c, mDay(m), mT(m), m.len * 2) / m.n; };
  const shareH = m => hourCost(mDay(m), mT(m), m.len * 2) / m.n;

  const gameCard = (m, i) => { const c = D.byCourt[m.court], left = m.n - people(m).length, d = mDay(m); return `<a class="pl-card s-${m.sport} ${fits(m) ? 'fit' : ''}" href="#/match/${m.id}" style="--i:${i}">
    <span class="pl-when"><b>${clock(mT(m))}</b><small>${rel(d)}</small></span>
    <span class="pl-mid"><b>${m.kind} ${m.sport}, ${c.n}</b><span>Level ${lvTxt(m.lv[0])} to ${lvTxt(m.lv[1])}${fits(m) ? ', your level' : ''}</span><span class="pl-ppl">${people(m).map(id => av(who(id))).join('')}${Array.from({ length: Math.max(0, left) }, () => '<i class="r-av empty"></i>').join('')}</span></span>
    <span class="pl-r">${joined(m) ? '<em class="pl-tag in">You\u2019re in</em>' : left > 0 ? `<em class="pl-tag">${left} ${left === 1 ? 'place' : 'places'}</em>` : '<em class="pl-tag full">Full</em>'}${ic('chev')}</span></a>`; };

  /* ---------- #/play ---------- */
  route(/^\/play$/, (m, q) => {
    const sport = q.sport || 'all', lvOnly = q.lv === '1', when = q.when || 'all';
    let list = all().filter(x => sport === 'all' || x.sport === sport).filter(x => !lvOnly || fits(x)).filter(x => { const d = mDay(x); const n = Math.round((d - today()) / 864e5); return when === 'all' || (when === 'today' && n === 0) || (when === 'week' && n <= 6) || (when === 'weekend' && (d.getDay() === 0 || d.getDay() === 6)); });
    list.sort((a, b) => (mDay(a) - mDay(b)) || (a.start - b.start));
    const lk = o => '#/play?' + new URLSearchParams(Object.assign({ sport, lv: lvOnly ? '1' : '', when }, o)).toString();
    onMount(() => { const lv = $('#pl-lv'); if (lv) { lv.oninput = () => { $('[data-lvv]').textContent = (+lv.value).toFixed(1); }; lv.onchange = () => { S.lv = +lv.value; save(); window.RB.render(); }; } });
    return {
      title: 'Find a game', nav: 'play', html: `
      <section class="pl r-wrap">
        <div class="pl-head"><div><h1 class="r-h1">Find a game</h1><p class="r-lead">Open games at Rally. The court is booked; join and you pay your share.</p></div><a class="r-btn big r-b-amber" href="#/play/new">Open a game</a></div>
        <div class="pl-grid">
          <aside class="pl-side">
            <div class="pl-lv"><span class="bk-l">Your level</span><b class="pl-lvn" data-lvv>${lvTxt(S.lv)}</b><input id="pl-lv" type="range" min="1" max="7" step=".5" value="${S.lv}" aria-label="Your level, from 1 to 7"><p class="r-muted">1 is a first lesson, 7 plays tournaments. Games near your level are marked.</p></div>
            <div class="pl-f"><span class="bk-l">Sport</span><div class="bk-chips">${[['all', 'Both'], ['padel', 'Padel'], ['tennis', 'Tennis']].map(([v, n]) => `<a class="bk-chip ${sport === v ? 'on' : ''}" href="${lk({ sport: v })}">${n}</a>`).join('')}</div></div>
            <div class="pl-f"><span class="bk-l">When</span><div class="bk-chips">${[['all', 'Any day'], ['today', 'Today'], ['weekend', 'Weekend'], ['week', 'Next 7 days']].map(([v, n]) => `<a class="bk-chip ${when === v ? 'on' : ''}" href="${lk({ when: v })}">${n}</a>`).join('')}</div></div>
            <label class="co-tg"><input type="checkbox" ${lvOnly ? 'checked' : ''} onchange="location.hash='${lk({ lv: lvOnly ? '' : '1' })}'"><span>Only games at my level</span></label>
          </aside>
          <div><p class="pl-n"><b>${list.length}</b> ${list.length === 1 ? 'game' : 'games'}</p>
            ${list.length ? `<div class="pl-list">${list.map(gameCard).join('')}</div>` : `<div class="pl-empty"><p>No games match. Open your own and players at your level will see it.</p><a class="r-btn r-b-dark" href="#/play/new">Open a game</a></div>`}</div>
        </div>
      </section>`
    };
  });

  /* ---------- #/match/:id ---------- */
  route(/^\/match\/(\w+)$/, mm => {
    const m = all().find(x => x.id === mm[1]); if (!m) return null;
    const c = D.byCourt[m.court], d = mDay(m), ppl = people(m), left = m.n - ppl.length, isIn = S.joined.some(j => j.m === m.id), mine = m.host === 'me';
    const w = wallet(), sh = share(m), shH = shareH(m), canH = w.total >= shH && (plan().peak || !isPeak(d, mT(m)));
    onMount(() => {
      const j = $('[data-join]'); if (j) j.onclick = () => { const d2 = sheet(`<h2 class="r-h2 sm">Join this game</h2><p class="r-lead">${m.kind} ${m.sport} on ${c.n}, ${window.RB.relL(d)} at ${clock(mT(m))}. Your share of the court:</p>
        <div class="co-pay"><button class="co-opt" data-jp="hours" aria-pressed="${canH}" ${canH ? '' : 'disabled'}><b>Your hours</b><span>${hrs(shH)}</span><small>${canH ? `${hrs(w.total - shH)} left after` : 'Not enough hours for this time'}</small></button><button class="co-opt" data-jp="card" aria-pressed="${!canH}"><b>Card</b><span>${money(sh)}</span><small>Paid at the desk</small></button></div>
        ${fits(m) ? '' : `<p class="co-warn">This game asks for level ${lvTxt(m.lv[0])} to ${lvTxt(m.lv[1])} and you're ${lvTxt(S.lv)}. The host can still say yes.</p>`}
        <button class="r-btn big r-b-amber wide" data-jok>Join the game</button>`);
        let pay = canH ? 'hours' : 'card'; $$('[data-jp]', d2).forEach(b => b.onclick = () => { if (b.disabled) return; pay = b.dataset.jp; $$('[data-jp]', d2).forEach(x => x.setAttribute('aria-pressed', x === b)); });
        $('[data-jok]', d2).onclick = () => { const rec = { m: m.id, pay, h: shH, price: sh, at: Date.now() }; if (pay === 'hours') rec.parts = spend(shH); S.joined.push(rec); save(); closeSheet(); window.RB.render(); toast(`You're in. ${esc(who(m.host).n.split(' ')[0])} has been told.`); }; };
      const l = $('[data-leave]'); if (l) l.onclick = () => { const i = S.joined.findIndex(x => x.m === m.id); const [rec] = S.joined.splice(i, 1); if (rec.parts) refund(rec.parts); save(); window.RB.render(); toast('You left the game', () => { if (rec.pay === 'hours') rec.parts = spend(rec.h); S.joined.push(rec); save(); window.RB.render(); }); };
      const cl = $('[data-close-game]'); if (cl) cl.onclick = () => { S.made = S.made.filter(x => x.id !== m.id); save(); go('#/play'); toast('Your game is no longer open. The court stays booked.'); };
    });
    return {
      title: `${m.kind} ${m.sport}`, nav: 'play', page: 'flow', html: `
      <section class="mt r-wrap">
        <a class="r-back" href="#/play">${ic('back')}All games</a>
        <div class="mt-grid">
          <div class="mt-main">
            <p class="mt-k">${m.kind} ${m.sport}, level ${lvTxt(m.lv[0])} to ${lvTxt(m.lv[1])}</p>
            <h1 class="r-h1 mt-h">${rel(d)}<br>${clock(mT(m))}</h1>
            <p class="r-lead">${c.n}, ${c.where.toLowerCase()}, ${hrs(m.len)}. ${esc(m.note)}</p>
            <div class="mt-slots">${Array.from({ length: m.n }, (_, i) => { const id = ppl[i]; const p = id && who(id); return `<div class="mt-slot ${p ? 'on' : ''}" style="--i:${i}">${p ? `${av(p, 'lg')}<b>${esc(p.n)}</b><small>Level ${lvTxt(p.lv)}${id === m.host ? ', host' : ''}</small>` : `<i class="r-av lg empty"></i><b>Open place</b><small>Level ${lvTxt(m.lv[0])} to ${lvTxt(m.lv[1])}</small>`}</div>`; }).join('')}</div>
          </div>
          <aside class="co-sum">
            <dl class="co-dl"><div><dt>Court</dt><dd>${c.n}</dd></div><div><dt>When</dt><dd>${dateTxt(d)}, ${span(mT(m), m.len * 2)}</dd></div><div><dt>Your share</dt><dd>${money(sh)} or ${hrs(shH)}</dd></div><div><dt>Places</dt><dd>${left > 0 ? `${left} of ${m.n} open` : 'Full'}</dd></div></dl>
            ${mine ? `<p class="r-muted">You opened this game. Players at level ${lvTxt(m.lv[0])} to ${lvTxt(m.lv[1])} can see it.</p><button class="r-btn big r-b-ghost wide" data-close-game>Stop looking for players</button>`
              : isIn ? `<p class="mt-in">${ic('check')}You're in this game.</p><button class="r-btn big r-b-ghost wide" data-leave>Leave the game</button>`
              : left > 0 ? `<button class="r-btn big r-b-amber wide" data-join>Join, ${money(sh)} or ${hrs(shH)}</button>` : `<p class="r-muted">This game is full. <a class="r-lnk" href="#/play">See other games</a></p>`}
          </aside>
        </div>
      </section>`
    };
  });

  /* ---------- #/play/new : open one of your bookings to players ---------- */
  route(/^\/play\/new$/, (m, q) => {
    const mineB = S.bk.filter(b => !b.x && window.RB.startDate(b) > new Date() && !S.made.some(g => g.b === b.id));
    const b = mineB.find(x => x.id === q.b) || mineB[0];
    const dr = { lo: Math.max(1, S.lv - .5), hi: Math.min(7, S.lv + .5) };
    onMount(() => {
      const f = $('form.pn'); if (!f) return; const out = () => { $('[data-lr]').textContent = `${(+f.lo.value).toFixed(1)} to ${(+f.hi.value).toFixed(1)}`; };
      f.lo.oninput = () => { if (+f.lo.value > +f.hi.value) f.hi.value = f.lo.value; out(); }; f.hi.oninput = () => { if (+f.hi.value < +f.lo.value) f.lo.value = f.hi.value; out(); }; out();
      f.onsubmit = e => { e.preventDefault(); const bb = S.bk.find(x => x.id === f.b.value); if (!bb) return; const c = D.byCourt[bb.court]; const n = c.sport === 'padel' ? 4 : +f.n.value;
        const g = { id: uid('g'), b: bb.id, sport: c.sport, court: c.id, date: bb.date, start: D.OPEN + bb.t / 2, len: bb.len / 2, lv: [+f.lo.value, +f.hi.value], n, host: 'me', inn: ['me', ...bb.with].slice(0, n), kind: n === 2 ? 'Singles' : 'Doubles', note: f.note.value.trim().slice(0, 120) || 'Friendly game.' };
        S.made.unshift(g); save(); go('#/match/' + g.id); toast('Your game is open. Players at that level can join.'); };
    });
    return {
      title: 'Open a game', nav: 'play', page: 'flow', html: `
      <section class="pn-w r-wrap">
        <a class="r-back" href="#/play">${ic('back')}All games</a>
        <h1 class="r-h1">Open a game</h1>
        ${b ? `<form class="pn" novalidate>
          <label class="r-fl"><span>Which booking</span><select name="b">${mineB.map(x => `<option value="${x.id}" ${x === b ? 'selected' : ''}>${D.byCourt[x.court].n}, ${dateTxt(fromKey(x.date))} ${clock(x.t)}</option>`).join('')}</select></label>
          <div class="r-fl"><span>Level wanted, <b data-lr></b></span><div class="pn-rng"><input type="range" name="lo" min="1" max="7" step=".5" value="${dr.lo}" aria-label="Lowest level"><input type="range" name="hi" min="1" max="7" step=".5" value="${dr.hi}" aria-label="Highest level"></div></div>
          <label class="r-fl"><span>Players for tennis</span><select name="n"><option value="2">Singles, 2 players</option><option value="4">Doubles, 4 players</option></select></label>
          <label class="r-fl"><span>A note for players (optional)</span><input name="note" maxlength="120" placeholder="For example, steady rallies then a set"></label>
          <button class="r-btn big r-b-amber">Open the game</button>
        </form>` : `<div class="pl-empty"><p>Book a court first, then open it to players at your level.</p><a class="r-btn r-b-amber" href="#/book">Book a court</a></div>`}
      </section>`
    };
  });

  /* ---------- #/ladder ---------- */
  route(/^\/ladder$/, () => {
    const meRow = { p: 'me', pts: 640, w: 6, l: 5 };
    const rows = [...D.LADDER, meRow].sort((a, b) => b.pts - a.pts);
    const myPos = rows.indexOf(meRow);
    onMount(() => { $$('[data-chal]').forEach(b => b.onclick = () => { const p = who(b.dataset.chal); const days = [1, 2, 3, 4, 5, 6].map(i => dayAt(i)); const d2 = sheet(`<h2 class="r-h2 sm">Challenge ${esc(p.n)}</h2><p class="r-lead">Pick a day. ${esc(p.n.split(' ')[0])} gets a message and picks a time on a free padel court.</p><div class="ld-days">${days.map((d, i) => `<button class="bk-day" data-cd="${key(d)}" aria-pressed="${i === 0}"><small>${D.DAYS[d.getDay()]}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString('en-GB', { month: 'short' })}</small></button>`).join('')}</div><button class="r-btn big r-b-amber wide" data-cok>Send the challenge</button>`);
      let dk = key(days[0]); $$('[data-cd]', d2).forEach(x => x.onclick = () => { dk = x.dataset.cd; $$('[data-cd]', d2).forEach(y => y.setAttribute('aria-pressed', y === x)); });
      $('[data-cok]', d2).onclick = () => { S.chal.unshift({ id: uid('c'), p: p.id, date: dk, at: Date.now() }); save(); closeSheet(); window.RB.render(); toast(`Challenge sent to ${esc(p.n)}`); }; }); });
    return {
      title: 'Padel ladder', nav: 'ladder', html: `
      <section class="ld r-wrap">
        <h1 class="r-h1">Padel ladder</h1><p class="r-lead">Challenge anyone up to three places above you. Win and you swap places; play a challenge within a week or it lapses. This round ends on ${dateTxt(new Date(today().getFullYear(), Math.floor(today().getMonth() / 3) * 3 + 3, 0), { day: 'numeric', month: 'long' })}.</p>
        <ol class="ld-list">${rows.map((r, i) => { const p = who(r.p), sent = S.chal.some(c => c.p === r.p), can = r.p !== 'me' && i < myPos && i >= myPos - 3; return `<li class="${r.p === 'me' ? 'me' : ''}" style="--i:${i}"><span class="lr-pos">${i + 1}</span>${av(p)}<span class="lr-n">${esc(p.n)}<small>Level ${lvTxt(p.lv)}, ${r.w} won, ${r.l} lost</small></span><span class="lr-s"><b>${r.pts}</b> points</span>${can ? (sent ? '<em class="pl-tag in">Challenged</em>' : `<button class="r-btn sm r-b-dark" data-chal="${r.p}">Challenge</button>`) : '<span></span>'}</li>`; }).join('')}</ol>
      </section>`
    };
  });
})();
