/* Rally booking: pick a day, a length and a time, then a court; check out with hours or card; manage the booking. */
(() => {
  const { D, S, save, $, $$, esc, money, hrs, reduced, uid, today, dayAt, key, fromKey, rel, dateTxt, clock, span, isPeak, courtPrice, hourCost, wallet, spend, refund, isFree, toast, sheet, closeSheet, ic, av, who, sportTxt, lvTxt, route, onMount, go, meter, plan } = window.RB;
  const N = (D.CLOSE - D.OPEN) * 2;
  const ahead = () => (plan().id ? 14 : 7);
  const link = (q, o) => '#/book?' + new URLSearchParams(Object.assign({}, q, o)).toString();
  const freeCourts = (sport, surf, dk, t, len) => D.COURTS.filter(c => c.sport === sport && (!surf || surf === 'any' || c.surf === surf) && isFree(c.id, dk, t, len));
  const nowT = () => { const n = new Date(); return Math.ceil(((n.getHours() * 60 + n.getMinutes()) - D.OPEN * 60) / 30); };
  const lenTxt = l => l === 2 ? '1 hour' : l === 3 ? '1.5 hours' : l === 4 ? '2 hours' : hrs(l / 2);
  window.RB.lenTxt = lenTxt;

  /* ---------- #/book ---------- */
  route(/^\/book$/, (m, q) => {
    const sport = q.sport === 'tennis' ? 'tennis' : 'padel';
    const di = Math.max(0, Math.min(ahead() - 1, +(q.day || 0)));
    const len = +(q.len || (sport === 'padel' ? 3 : 2));
    const surf = sport === 'tennis' ? (q.surf || 'any') : 'glass';
    const d = dayAt(di), dk = key(d);
    const start = di === 0 ? Math.max(0, nowT()) : 0;
    const times = []; for (let t = start; t <= N - len; t++) times.push([t, freeCourts(sport, surf, dk, t, len).length]);
    let t = q.t != null ? +q.t : (times.find(x => x[1] > 0) || [start])[0];
    if (!times.some(x => x[0] === t)) t = (times.find(x => x[1] > 0) || times[0] || [start])[0];
    const courts = times.length ? freeCourts(sport, surf, dk, t, len) : [];
    const near = courts.length ? [] : times.filter(x => x[1] > 0).sort((a, b) => Math.abs(a[0] - t) - Math.abs(b[0] - t)).slice(0, 4).sort((a, b) => a[0] - b[0]);
    const w = wallet();
    onMount(() => {
      const strip = $('.bk-times'), on = $('.bk-time[aria-pressed="true"]', strip);
      if (on) { strip.scrollLeft = on.offsetLeft - strip.clientWidth / 2 + on.clientWidth / 2; const ind = $('.bk-ind', strip); ind.style.width = on.offsetWidth + 'px'; ind.style.transform = `translateX(${on.offsetLeft}px)`; }
      const ds = $('.bk-days'), dOn = $('[aria-current="date"]', ds); if (dOn) ds.scrollLeft = dOn.offsetLeft - 20;
    });
    return {
      title: 'Book a court', nav: 'book', page: 'book', html: `
      <section class="bk r-wrap">
        <div class="bk-head"><h1 class="r-h1">Book a court</h1>
          <div class="r-seg bk-sport" role="group" aria-label="Sport">${['padel', 'tennis'].map(s => `<a role="button" href="${link({}, { sport: s, day: di })}" aria-pressed="${s === sport}">${sportTxt(s)}</a>`).join('')}</div></div>
        <div class="bk-days" role="list" aria-label="Day">${Array.from({ length: ahead() }, (_, i) => { const x = dayAt(i); return `<a role="listitem" href="${link(q, { day: i, t: '' })}" class="bk-day ${i === di ? 'on' : ''}" ${i === di ? 'aria-current="date"' : ''}><small>${i === 0 ? 'Today' : i === 1 ? 'Tmrw' : D.DAYS[x.getDay()]}</small><b>${x.getDate()}</b><small>${x.toLocaleDateString('en-GB', { month: 'short' })}</small></a>`; }).join('')}</div>
        <div class="bk-opts">
          <div class="bk-opt"><span class="bk-l">How long</span><div class="bk-chips">${[2, 3, 4].map(l => `<a class="bk-chip ${l === len ? 'on' : ''}" href="${link(q, { len: l })}">${lenTxt(l)}</a>`).join('')}</div></div>
          ${sport === 'tennis' ? `<div class="bk-opt"><span class="bk-l">Surface</span><div class="bk-chips">${[['any', 'Any'], ['clay', 'Clay'], ['hard', 'Hard']].map(([v, n]) => `<a class="bk-chip ${v === surf ? 'on' : ''}" href="${link(q, { surf: v })}">${n}</a>`).join('')}</div></div>` : ''}
        </div>
        <div class="bk-tl"><span class="bk-l">Start time on ${rel(d)}</span><span class="bk-key"><i class="k-pk"></i>Peak, from 5pm and weekends</span></div>
        ${times.length ? `<div class="bk-times" role="list">${times.map(([x, n]) => `<a role="listitem" class="bk-time ${n ? '' : 'none'} ${isPeak(d, x) ? 'pk' : ''}" href="${link(q, { t: x })}" aria-pressed="${x === t}"><b>${clock(x)}</b><small>${n ? n + ' free' : 'Full'}</small></a>`).join('')}<i class="bk-ind" aria-hidden="true"></i></div>` : `<p class="bk-none">The club has closed for today. <a class="r-lnk" href="${link(q, { day: 1, t: '' })}">See tomorrow ${ic('chev')}</a></p>`}
        <div class="bk-res">
          <h2 class="bk-rh">${courts.length ? `${courts.length} ${courts.length === 1 ? 'court' : 'courts'} free, ${span(t, len)}` : times.length ? `Nothing free at ${clock(t)} for ${lenTxt(len)}` : ''}</h2>
          ${courts.length ? `<div class="bk-courts">${courts.map((c, i) => { const p = courtPrice(c, d, t, len), h = hourCost(d, t, len); return `<a class="bk-c" href="#/checkout/${c.id}/${di}/${t}/${len}" style="--i:${i}">
            <img src="img/${c.img}.webp" alt="" loading="lazy"><span class="bk-cb"><b>${c.n}</b><span>${c.where}${c.surf === 'clay' ? ', red clay' : c.surf === 'hard' ? ', acrylic' : ''}</span></span>
            <span class="bk-cp"><b>${money(p)}</b><small>or ${hrs(h)}${isPeak(d, t) ? ', peak' : ''}</small></span>${ic('chev')}</a>`; }).join('')}</div>`
          : near.length ? `<p class="r-lead">Nearest times with a free court:</p><div class="bk-near">${near.map(([x, n]) => `<a class="r-btn r-b-ghost" href="${link(q, { t: x })}">${clock(x)}, ${n} free</a>`).join('')}</div>` : times.length ? `<p class="r-lead">No free courts for ${lenTxt(len)} on ${window.RB.relL(d)}. Try a shorter time or another day.</p>` : ''}
        </div>
        <aside class="bk-side r-light"><span class="bk-l">Your hours</span><b class="bk-sh">${hrs(w.total)}</b>${meter('sm')}<a class="r-lnk" href="#/hours">How hours work ${ic('chev')}</a></aside>
      </section>`
    };
  });

  /* ---------- #/checkout/:court/:day/:t/:len ---------- */
  const extras = c => [['racket', 'Borrow rackets', 0, 'Free for your first three visits'], ['balls', c.sport === 'padel' ? 'A tube of padel balls' : 'A tube of tennis balls', 1800, ''], ...(c.id === 'h6' ? [['machine', 'Ball machine', 2500, 'Set up on the court before you arrive']] : [])];
  route(/^\/checkout\/(\w+)\/(\d+)\/(\d+)\/(\d+)$/, m => {
    const c = D.byCourt[m[1]], di = +m[2], t = +m[3], len = +m[4]; if (!c) return null;
    const d = dayAt(di), dk = key(d), price = courtPrice(c, d, t, len), h = hourCost(d, t, len), w = wallet();
    const cap = c.sport === 'padel' ? 3 : 3;
    const draft = JSON.parse(sessionStorage.getItem('r-co') || '{}'); if (draft.k !== m[0]) { Object.assign(draft, { k: m[0], with: [], pay: w.total >= h && (plan().peak || !isPeak(d, t)) ? 'hours' : 'card', split: true, ex: [] }); }
    const keep = () => sessionStorage.setItem('r-co', JSON.stringify(draft));
    const canHours = w.total >= h && (plan().peak || !isPeak(d, t));
    const exTotal = extras(c).filter(e => draft.ex.includes(e[0])).reduce((a, e) => a + e[2], 0);
    const people = 1 + draft.with.length;
    const free = isFree(c.id, dk, t, len);
    const recent = D.PLAYERS.filter(p => p.sport === c.sport || p.sport === 'both').slice(0, 10);
    onMount(() => {
      $$('[data-pay]').forEach(b => b.onclick = () => { if (b.disabled) return; draft.pay = b.dataset.pay; keep(); window.RB.render(); });
      $$('[data-ex]').forEach(b => b.onchange = () => { draft.ex = b.checked ? [...draft.ex, b.dataset.ex] : draft.ex.filter(x => x !== b.dataset.ex); keep(); window.RB.render(); });
      const sp = $('[data-split]'); if (sp) sp.onchange = () => { draft.split = sp.checked; keep(); window.RB.render(); };
      $$('[data-rm]').forEach(b => b.onclick = () => { draft.with = draft.with.filter(x => x !== b.dataset.rm); keep(); window.RB.render(); });
      const add = $('[data-addp]'); if (add) add.onclick = () => { const d2 = sheet(`<h2 class="r-h2 sm">Who's playing?</h2><p class="r-muted">People you've played with. They get the booking and can see the court.</p><div class="co-pick">${recent.map(p => `<button class="co-p" data-p="${p.id}" aria-pressed="${draft.with.includes(p.id)}">${av(p)}<span><b>${esc(p.n)}</b><small>Level ${lvTxt(p.lv)}, ${sportTxt(p.sport).toLowerCase()}</small></span><i>${ic('check')}</i></button>`).join('')}</div><button class="r-btn big r-b-dark wide" data-close>Done</button>`);
        $$('[data-p]', d2).forEach(b => b.onclick = () => { const id = b.dataset.p; if (draft.with.includes(id)) draft.with = draft.with.filter(x => x !== id); else if (draft.with.length < cap) draft.with.push(id); else { toast(`A court takes ${cap + 1} players at most.`); return; } b.setAttribute('aria-pressed', draft.with.includes(id)); keep(); });
        d2.addEventListener('close', () => window.RB.render(), { once: true }); };
      const cf = $('[data-confirm]'); if (cf) cf.onclick = () => {
        if (!isFree(c.id, dk, t, len)) { toast('Someone just took this court. Pick another time.'); return go(`#/book?sport=${c.sport}&day=${di}`); }
        const b = { id: uid('b'), court: c.id, date: dk, t, len, pay: draft.pay, with: draft.with.slice(), ex: draft.ex.slice(), price, h, exTotal, split: draft.split, made: Date.now() };
        if (draft.pay === 'hours') { b.parts = spend(h); } 
        S.bk.unshift(b); S.log.unshift({ at: Date.now(), txt: `${c.n}, ${dateTxt(d)} ${clock(t)}`, h: draft.pay === 'hours' ? -h : 0, money: draft.pay === 'card' ? price + exTotal : exTotal }); save(); sessionStorage.removeItem('r-co'); go('#/booking/' + b.id + '?new=1');
      };
    });
    const payNow = draft.pay === 'card' ? price + exTotal : exTotal;
    return {
      title: 'Check and book', nav: 'book', page: 'flow', html: `
      <section class="co r-wrap">
        <a class="r-back" href="#/book?sport=${c.sport}&day=${di}&t=${t}&len=${len}">${ic('back')}Change time</a>
        <div class="co-grid">
          <div class="co-main">
            <div class="co-hero"><img src="img/${c.img}.webp" alt=""><div><h1 class="r-h1 co-h">${c.n}</h1><p>${rel(d)}, ${span(t, len)}</p></div></div>
            ${free ? '' : '<p class="co-warn">This court has been taken since you picked it. Go back and choose another time.</p>'}
            <section class="co-s"><h2 class="co-sh">Who's playing</h2>
              <div class="co-ppl">${av(who('me'))}${draft.with.map(id => { const p = who(id); return `<span class="co-in">${av(p)}<span>${esc(p.n)}</span><button class="co-rm" data-rm="${id}" aria-label="Remove ${esc(p.n)}">${ic('x')}</button></span>`; }).join('')}
              ${draft.with.length < cap ? `<button class="co-add" data-addp>${ic('plus')}Add a player</button>` : ''}</div>
              <p class="r-muted">${c.sport === 'padel' ? 'Padel is played two against two. You can book now and add players later.' : 'Singles or doubles. You can add players later.'}</p></section>
            <section class="co-s"><h2 class="co-sh">Pay with</h2>
              <div class="co-pay">
                <button class="co-opt" data-pay="hours" aria-pressed="${draft.pay === 'hours'}" ${canHours ? '' : 'disabled'}><b>Your hours</b><span>${hrs(h)}</span><small>${canHours ? `${isPeak(d, t) ? 'Peak, so each hour counts as one and a half. ' : ''}${hrs(w.total - h)} left after this` : (!plan().peak && isPeak(d, t) ? 'Your Daytime plan doesn\u2019t cover peak times' : `You have ${hrs(w.total)}`)}</small></button>
                <button class="co-opt" data-pay="card" aria-pressed="${draft.pay === 'card'}"><b>Card</b><span>${money(price)}</span><small>${draft.split && people > 1 ? `${money(price / people)} each if split ${people} ways` : 'Paid at the desk in this concept'}</small></button>
              </div>
              ${draft.pay === 'card' && people > 1 ? `<label class="co-tg"><input type="checkbox" data-split ${draft.split ? 'checked' : ''}><span>Split the court between the ${people} of you</span></label>` : ''}</section>
            <section class="co-s"><h2 class="co-sh">Add to the booking</h2>
              ${extras(c).map(([k, n, p, note]) => `<label class="co-ex"><input type="checkbox" data-ex="${k}" ${draft.ex.includes(k) ? 'checked' : ''}><span><b>${n}</b>${note ? `<small>${note}</small>` : ''}</span><em>${p ? money(p) : 'Free'}</em></label>`).join('')}</section>
          </div>
          <aside class="co-sum">
            <h2 class="co-sh">Summary</h2>
            <dl class="co-dl"><div><dt>Court</dt><dd>${c.n}, ${c.where.toLowerCase()}</dd></div><div><dt>When</dt><dd>${dateTxt(d)}, ${span(t, len)}</dd></div><div><dt>Court</dt><dd>${draft.pay === 'hours' ? hrs(h) : money(price)}</dd></div>${exTotal ? `<div><dt>Extras</dt><dd>${money(exTotal)}</dd></div>` : ''}<div class="tot"><dt>${draft.pay === 'hours' ? 'Hours used' : 'To pay'}</dt><dd>${draft.pay === 'hours' ? hrs(h) + (exTotal ? ` and ${money(exTotal)}` : '') : money(payNow)}</dd></div></dl>
            <p class="r-muted">Free to cancel until ${dateTxt(new Date(fromKey(dk).getTime() + (D.OPEN * 60 + t * 30) * 6e4 - 864e5), { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}. Nothing is charged in this concept.</p>
            <button class="r-btn big r-b-amber wide" data-confirm ${free ? '' : 'disabled'}>Book ${c.n}</button>
          </aside>
        </div>
      </section>`
    };
  });

  /* ---------- #/booking/:id ---------- */
  const startDate = b => new Date(fromKey(b.date).getTime() + (D.OPEN * 60 + b.t * 30) * 6e4);
  window.RB.startDate = startDate;
  const ics = b => { const c = D.byCourt[b.court], s = startDate(b), e = new Date(s.getTime() + b.len * 30 * 6e4); const f = x => x.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''); return `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Rally concept//EN\r\nBEGIN:VEVENT\r\nUID:${b.id}@rally.example\r\nDTSTAMP:${f(new Date())}\r\nDTSTART:${f(s)}\r\nDTEND:${f(e)}\r\nSUMMARY:${c.n} at Rally\r\nLOCATION:Rally, Karachi\r\nEND:VEVENT\r\nEND:VCALENDAR`; };
  route(/^\/booking\/(\w+)$/, (m, q) => {
    const b = S.bk.find(x => x.id === m[1]); if (!b) return { title: 'Booking', html: `<section class="r-wrap r-empty"><h1 class="r-h1">That booking isn't on this device.</h1><a class="r-btn r-b-amber" href="#/me">My bookings</a></section>` };
    const c = D.byCourt[b.court], d = fromKey(b.date), s = startDate(b), hoursTo = (s - Date.now()) / 36e5, past = hoursTo < 0;
    const late = hoursTo < 24;
    onMount(() => {
      const x = $('[data-cancel]'); if (x) x.onclick = () => { const d2 = sheet(`<h2 class="r-h2 sm">Cancel ${c.n}?</h2><p class="r-lead">${late ? `It starts in under 24 hours, so ${b.pay === 'hours' ? 'your ' + hrs(b.h) + ' come back only if someone else books the court.' : 'the desk keeps the fee unless someone else books the court.'}` : b.pay === 'hours' ? `${hrs(b.h)} go back to your balance.` : 'Nothing is charged.'}</p><div class="r-row"><button class="r-btn big r-b-ghost" data-close>Keep it</button><button class="r-btn big r-b-dark" data-yes>Cancel booking</button></div>`);
        $('[data-yes]', d2).onclick = () => { b.x = true; if (b.pay === 'hours' && !late && b.parts) refund(b.parts); save(); closeSheet(); go('#/me'); toast(`${c.n} cancelled`, () => { b.x = false; if (b.pay === 'hours' && !late && b.parts) spend(b.h); save(); go('#/booking/' + b.id); }); }; };
      const sh = $('[data-share]'); if (sh) sh.onclick = async () => { const txt = `${c.n} at Rally, ${dateTxt(d)} ${span(b.t, b.len)}`; try { if (navigator.share) await navigator.share({ text: txt }); else { await navigator.clipboard.writeText(txt); toast('Copied. Paste it to whoever is playing.'); } } catch {} };
      const cal = $('[data-cal]'); if (cal) cal.onclick = () => { const u = URL.createObjectURL(new Blob([ics(b)], { type: 'text/calendar' })); const a = document.createElement('a'); a.href = u; a.download = `rally-${b.date}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); };
    });
    return {
      title: c.n + ' booked', nav: 'me', page: 'flow', html: `
      <section class="bd r-wrap">
        ${q.new ? `<div class="bd-ok"><svg class="bd-court" viewBox="0 0 120 70" aria-hidden="true"><rect x="4" y="4" width="112" height="62" rx="3" pathLength="1"/><path d="M60 4v62M4 35h112M30 4v62M90 4v62" pathLength="1"/></svg><div><h1 class="r-h1">${b.x ? 'Cancelled' : 'Booked.'}</h1><p>${c.n}, ${rel(d)}, ${span(b.t, b.len)}.${b.pay === 'hours' ? ` ${hrs(b.h)} came off your balance.` : ''}</p></div></div>` : `<a class="r-back" href="#/me">${ic('back')}My bookings</a><h1 class="r-h1">${c.n}</h1>`}
        <div class="bd-grid">
          <div class="bd-card">
            <img src="img/${c.img}.webp" alt="">
            <dl class="co-dl"><div><dt>When</dt><dd>${dateTxt(d, { weekday: 'long', day: 'numeric', month: 'long' })}, ${span(b.t, b.len)}</dd></div><div><dt>Court</dt><dd>${c.n}, ${c.where.toLowerCase()}</dd></div><div><dt>Paid with</dt><dd>${b.pay === 'hours' ? hrs(b.h) + ' of your hours' : money(b.price) + ' by card' + (b.split && b.with.length ? `, split ${b.with.length + 1} ways` : '')}</dd></div>${b.ex.length ? `<div><dt>Extras</dt><dd>${b.ex.map(e => ({ racket: 'Rackets', balls: 'Balls', machine: 'Ball machine' }[e])).join(', ')}</dd></div>` : ''}<div><dt>Status</dt><dd>${b.x ? 'Cancelled' : past ? 'Played' : 'Booked'}</dd></div></dl>
          </div>
          <div class="bd-side">
            <h2 class="co-sh">Players</h2>
            <div class="bd-ppl">${['me', ...b.with].map(id => { const p = who(id); return `<span>${av(p)}<b>${esc(p.n)}</b></span>`; }).join('')}</div>
            ${!b.x && !past ? `<div class="bd-acts"><button class="r-btn r-b-dark" data-share>${ic('share')}Send to players</button><button class="r-btn r-b-ghost" data-cal>Add to calendar</button><a class="r-btn r-b-ghost" href="#/play/new?b=${b.id}">Open it to players</a></div>
            <p class="r-muted">${late ? 'It starts in under 24 hours, so cancelling now may not return your hours.' : 'Free to cancel until 24 hours before.'}</p><button class="r-lnk co-cx" data-cancel>Cancel this booking</button>` : ''}
            <p class="bd-note">${esc(c.note)}</p>
          </div>
        </div>
      </section>`
    };
  });
})();
