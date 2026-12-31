/* Rally home: the club at a glance. Each section has its own motion. */
(() => {
  const { D, S, $, $$, esc, money, hrs, reduced, today, dayAt, key, clock, isFree, wallet, nextFirst, rollsOver, ic, av, who, lvTxt, route, onMount, go, count, meter, dateTxt } = window.RB;
  const N = (D.CLOSE - D.OPEN) * 2;
  const boardDay = () => (new Date().getHours() >= 21 ? 1 : 0);
  const nowT = () => { const n = new Date(); return Math.max(0, Math.min(N - 2, Math.ceil(((n.getHours() * 60 + n.getMinutes()) - D.OPEN * 60) / 30))); };

  const lanes = di => { const d = dayAt(di), dk = key(d); return D.COURTS.map(c => `<div class="hl-row" data-c="${c.id}"><span class="hl-n">${c.n}</span><div class="hl-lane">${D.busy(c.id, dk).map(([a, l], i) => `<i style="left:${a / N * 100}%;width:${l / N * 100}%;--i:${i}"></i>`).join('')}${S.bk.filter(b => !b.x && b.court === c.id && b.date === dk).map(b => `<i class="mine" style="left:${b.t / N * 100}%;width:${b.len / N * 100}%"></i>`).join('')}</div></div>`).join(''); };

  const surf = [
    ['clay', 'Clay', 'clay06', 'The ball grips and sits up high. Points last longer, so you slide and wait for it.', 'M10 70 Q 60 -20 110 70 Q 150 10 190 70 Q 222 32 252 70 Q 274 48 292 70'],
    ['hard', 'Hard', 'det24', 'A true, quick bounce at about knee height. What most club players learn on.', 'M10 70 Q 70 10 130 70 Q 175 30 220 70 Q 250 48 280 70 Q 290 62 296 70'],
    ['glass', 'Padel glass', 'padel07', 'Low bounce, then the glass: let it come off the back wall and play it again.', 'M10 70 Q 55 30 100 70 Q 150 34 196 70 Q 240 40 288 20 Q 250 30 214 70']
  ];

  route(/^\/$/, () => {
    const w = wallet(), di = boardDay(), d = dayAt(di), nf = nextFirst();
    const games = D.MATCHES.filter(m => m.inn.length < m.n).slice(0, 8);
    const ladder = D.LADDER.slice(0, 6);
    onMount(() => {
      /* hero: lines draw, ticks fill, numbers count */
      const hc = $('[data-hcount]'); if (hc) count(hc, w.total, w.total % 1 ? 1 : 0, 1100);
      /* time ruler: drag the line, rows light where a court is free */
      const sec = $('.h-ruler'), rng = $('#hl-t'), line = $('.hl-cur'), out = $('[data-free]');
      const paint = () => { const t = +rng.value; line.style.left = `calc(var(--lab) + (100% - var(--lab)) * ${(t + .5) / N})`; let n = 0;
        $$('.hl-row', sec).forEach(r => { const ok = isFree(r.dataset.c, key(d), t, r.dataset.c[0] === 'p' ? 3 : 2); r.classList.toggle('free', ok); n += ok; });
        out.innerHTML = `<b>${n}</b> ${n === 1 ? 'court is' : 'courts are'} free at ${clock(t)}${di ? ' tomorrow' : ''}`; rng.setAttribute('aria-valuetext', clock(t)); };
      rng.oninput = paint; paint();
      $$('.hl-row', sec).forEach(r => r.onclick = () => go(`#/book?day=${di}&t=${rng.value}&sport=${r.dataset.c[0] === 'p' ? 'padel' : 'tennis'}`));
      /* the roll-over preview */
      const wb = $('.h-wallet'), btn = $('[data-roll]');
      btn.onclick = () => { const on = wb.classList.toggle('rolled'); btn.setAttribute('aria-pressed', on); btn.textContent = on ? 'Back to today' : `Show ${dateTxt(nf, { day: 'numeric', month: 'long' })}`;
        $('.hw-meter').innerHTML = on ? meter('big', { roll: rollsOver(), plan: w.P.h, packs: w.packs, used: 0 }) : meter('big'); $('[data-rolltxt]').textContent = on ? `On ${dateTxt(nf, { day: 'numeric', month: 'long' })}: ${hrs(rollsOver())} move across, and a fresh ${hrs(w.P.h)} arrive.` : `Today: ${hrs(w.total)} left to use.`; };
      /* ladder: reorder by points or by wins, rows glide to their new place */
      $$('[data-lsort]').forEach(b => b.onclick = () => { const by = b.dataset.lsort; $$('[data-lsort]').forEach(x => x.setAttribute('aria-pressed', x === b)); const list = $('.hl-lad'); const rows = $$('li', list); const first = new Map(rows.map(r => [r, r.getBoundingClientRect().top]));
        rows.sort((a, c) => +c.dataset[by] - +a.dataset[by]).forEach((r, i) => { list.append(r); $('.lr-pos', r).textContent = i + 1; });
        if (!reduced()) rows.forEach(r => { const dy = first.get(r) - r.getBoundingClientRect().top; if (!dy) return; r.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' }); }); });
      /* plans: what a month costs three ways */
      const pr = $('#hp-h'), bars = $('.hp-bars');
      const calc = () => { const h = +pr.value, m = Math.round(h * 4.3 * 2) / 2; const card = m * 5600, pack = m * 4200, fullP = D.PLANS[1], plan = fullP.fee + Math.max(0, m - fullP.h) * 4200;
        const rows = [['Paying by card', card], ['Buying 20-hour packs', pack], ['The Full plan', plan]]; const max = Math.max(...rows.map(r => r[1])); const best = rows.reduce((a, b) => b[1] < a[1] ? b : a);
        $('[data-hph]').textContent = `${h} ${h === 1 ? 'hour' : 'hours'} a week, about ${hrs(m)} a month`;
        bars.innerHTML = rows.map(([n, v]) => `<div class="hp-bar ${n === best[0] ? 'best' : ''}"><span>${n}</span><i style="--w:${(v / max * 100).toFixed(1)}%"></i><b>${money(v)}</b></div>`).join('');
        $('[data-hpbest]').textContent = `${best[0]} costs least at this much play.`; };
      pr.oninput = calc; calc();
    });
    return {
      title: 'Tennis and padel club', nav: 'home', dark: true, html: `
      <section class="h-hero">
        <img class="h-hero-ph" src="img/night08.webp" alt="Floodlit clay and hard courts at night">
        <svg class="h-lines" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M120 560 L330 60 L670 60 L880 560 Z"/><path pathLength="1" d="M170 440 L360 120 L640 120 L830 440"/><path pathLength="1" d="M500 60 V560"/><path pathLength="1" d="M226 310 H774"/></svg>
        <div class="h-hero-in r-wrap">
          <h1 class="h-h1"><span>Book a court.</span><span>Find a game.</span><span>Keep your hours.</span></h1>
          <p class="h-lead">Rally runs three clay courts, three hard courts and six padel courts in Karachi. Book a court in a few taps, join a game at your level, and anything you don't play rolls into next month.</p>
          <div class="h-cta"><a class="r-btn big r-b-amber" href="#/book">Book a court</a><a class="r-btn big r-b-glass" href="#/play">Find a game</a></div>
        </div>
        <a class="h-wal r-wrap-r" href="#/hours" aria-label="Your hours: ${hrs(w.total)} left">
          <span class="h-wal-t">Your hours</span><b class="h-wal-n"><span data-hcount>0</span><small>left</small></b>${meter('sm')}
          <span class="h-wal-s">${hrs(rollsOver())} roll into ${dateTxt(nf, { month: 'long' })} if you don't play them</span>
        </a>
      </section>

      <section class="h-ruler r-wrap" data-in aria-labelledby="hr-h">
        <div class="r-sec-h"><h2 class="r-h2" id="hr-h">Who's on court${di ? ' tomorrow' : ' today'}</h2><p>Drag the line to a time. Courts that are free light up. Tap one to book it.</p></div>
        <div class="hl-box">
          <div class="hl-scale" aria-hidden="true">${[6, 9, 12, 15, 18, 21].map(h => `<span style="left:calc(var(--lab) + (100% - var(--lab)) * ${(h - D.OPEN) * 2 / N})">${clock((h - D.OPEN) * 2)}</span>`).join('')}</div>
          <div class="hl-rows">${lanes(di)}<i class="hl-cur" aria-hidden="true"></i></div>
          <label class="hl-rng"><span class="r-sr">Time</span><input id="hl-t" type="range" min="0" max="${N - 2}" value="${di ? 26 : Math.max(nowT(), 2)}"></label>
          <p class="hl-out" data-free aria-live="polite"></p>
        </div>
      </section>

      <section class="h-wallet r-wrap" data-in aria-labelledby="hw-h">
        <div class="hw-grid">
          <div>
            <h2 class="r-h2" id="hw-h">Hours you don't play aren't lost.</h2>
            <p class="r-lead">Your plan gives you hours each month. Up to 8 you don't use move to the next month on the 1st, and they're used first.</p>
            <ul class="hw-key"><li><i class="m-r"></i>Rolled over from last month, ${hrs(w.roll)}</li><li><i class="m-p"></i>This month's plan, ${hrs(w.plan)} left</li><li><i class="m-k"></i>From packs, ${hrs(w.packs)}</li><li><i class="m-u"></i>Played this month</li></ul>
          </div>
          <div class="hw-card">
            <div class="hw-meter">${meter('big')}</div>
            <p class="hw-txt" data-rolltxt>Today: ${hrs(w.total)} left to use.</p>
            <button class="r-btn r-b-dark" data-roll aria-pressed="false">Show ${dateTxt(nf, { day: 'numeric', month: 'long' })}</button>
          </div>
        </div>
      </section>

      <section class="h-surf r-wrap" aria-labelledby="hs-h">
        <div class="r-sec-h"><h2 class="r-h2" id="hs-h">Three surfaces, three bounces</h2><p>Not sure which court to book? Watch how the ball comes up on each.</p></div>
        <div class="hs-grid">${surf.map(([k, n, img, t, p], i) => `<article class="hs-t hs-${k}" data-in style="--i:${i}">
          <img src="img/${img}.webp" alt="" loading="lazy">
          <div class="hs-play" aria-hidden="true"><svg class="hs-arc" viewBox="0 0 300 80"><path d="${p}" pathLength="1"/><line x1="0" y1="74" x2="300" y2="74"/>${k === 'glass' ? '<line class="hs-wall" x1="292" y1="4" x2="292" y2="74"/>' : ''}</svg><i class="hs-ball" style="offset-path:path('${p}')"></i></div>
          <div class="hs-b"><h3>${n}</h3><p>${t}</p><a class="r-lnk" href="#/book?sport=${k === 'glass' ? 'padel' : 'tennis'}&surf=${k}">Book ${n.toLowerCase()} ${ic('chev')}</a></div></article>`).join('')}</div>
      </section>

      <section class="h-games" aria-labelledby="hg-h">
        <div class="r-wrap r-sec-h"><h2 class="r-h2" id="hg-h">Games looking for players</h2><p>Open games at the club this week, with the levels they want. Join one and the court is already paid between you.</p></div>
        <div class="hg-deal" data-in>${games.map((m, i) => { const c = D.byCourt[m.court], host = who(m.host), dd = dayAt(m.day), left = m.n - m.inn.length; return `<a class="hg-card s-${m.sport}" href="#/match/${m.id}" style="--i:${i};--r:${(i % 2 ? 1 : -1) * (2 + i % 3)}deg">
          <span class="hg-top"><b>${m.kind} ${m.sport}</b><span>${left} ${left === 1 ? 'place' : 'places'} left</span></span>
          <span class="hg-when">${dateTxt(dd, { weekday: 'short' })} ${clock((m.start - D.OPEN) * 2)}</span>
          <span class="hg-c">${c.n}, level ${lvTxt(m.lv[0])} to ${lvTxt(m.lv[1])}</span>
          <span class="hg-ppl">${m.inn.map(id => av(who(id))).join('')}${Array.from({ length: left }, () => '<i class="r-av empty" aria-hidden="true"></i>').join('')}</span>
          <span class="hg-host">Hosted by ${esc(host.n)}</span></a>`; }).join('')}</div>
        <div class="r-wrap"><a class="r-btn r-b-dark" href="#/play">All open games</a></div>
      </section>

      <section class="h-coach r-wrap" aria-labelledby="hc-h">
        <div class="r-sec-h"><h2 class="r-h2" id="hc-h">Learn with a coach</h2><p>Six coaches, from a first hour with borrowed rackets to drills for the league.</p></div>
        <div class="hc-grid">${D.COACHES.map((k, i) => `<a class="hc-card" href="#/coach/${k.id}" data-in style="--i:${i % 3}"><span class="hc-ph"><img src="img/${k.img}.webp" alt="" loading="lazy"></span><span class="hc-b"><b>${k.n}</b><span>${k.sport === 'both' ? 'Tennis and padel' : k.sport === 'tennis' ? 'Tennis' : 'Padel'}, ${money(k.rate)} an hour</span><small>${esc(k.line)}</small></span></a>`).join('')}</div>
      </section>

      <section class="h-lad r-wrap" aria-labelledby="hlad-h">
        <div class="hl2-grid">
          <div><h2 class="r-h2" id="hlad-h">The padel ladder</h2><p class="r-lead">Challenge anyone up to three places above you. Win, and you swap places. The ladder resets every three months.</p>
            <div class="r-seg" role="group" aria-label="Order the ladder"><button data-lsort="pts" aria-pressed="true">By points</button><button data-lsort="w" aria-pressed="false">By wins</button></div>
            <a class="r-lnk" href="#/ladder">See the whole ladder ${ic('chev')}</a></div>
          <ol class="hl-lad" data-in>${ladder.map((r, i) => { const p = who(r.p); return `<li data-pts="${r.pts}" data-w="${r.w}" style="--i:${i}"><span class="lr-pos">${i + 1}</span>${av(p)}<span class="lr-n">${esc(p.n)}<small>Level ${lvTxt(p.lv)}</small></span><span class="lr-s"><b>${r.pts}</b> points</span><span class="lr-s"><b>${r.w}</b> wins</span></li>`; }).join('')}</ol>
        </div>
      </section>

      <section class="h-plans r-wrap" data-in aria-labelledby="hp-hd">
        <div class="r-sec-h"><h2 class="r-h2" id="hp-hd">Pay by the hour, by the pack, or by the month</h2><p>Move the slider to how often you play. The cheapest way lights up.</p></div>
        <div class="hp-box">
          <label class="hp-sl"><span data-hph></span><input id="hp-h" type="range" min="1" max="6" step="1" value="3"></label>
          <div class="hp-bars"></div>
          <p class="hp-best" data-hpbest></p>
          <a class="r-btn r-b-amber" href="#/plans">See plans and packs</a>
        </div>
      </section>

      <section class="h-faq r-wrap" aria-labelledby="hf-h">
        <h2 class="r-h2" id="hf-h">Before you book</h2>
        <div class="r-faq">${D.FAQ.map(([q, a]) => `<details><summary>${q}${ic('down')}</summary><div><p>${a}</p></div></details>`).join('')}</div>
      </section>`
    };
  });
})();
