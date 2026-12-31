// Ebb prototype, part 1: shell, Home, pots, Plan, paying in the UK, Card.
// Everything reads the ledger in data.js, so every screen agrees. more.js adds the other journeys and starts the app.
const { $, $$, esc, S } = Kit;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = () => innerWidth >= 1000;

const P = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  phone: 'M8 2h8a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2',
  mount: 'M3 20 9.5 8l4 7 2.5-4L21 20z', key: 'M14.5 9.5a4.5 4.5 0 1 1-1.3-3.2M13.2 6.3 21 14l-2 2-1.5-1.5L16 16l-1.5-1.5',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7z', play: 'M6 4l14 8-14 8z', shield: 'M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5z',
  drop: 'M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12z', wifi: 'M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01',
  in: 'M17 7 7 17M7 9v8h8', out: 'M7 17 17 7M9 7h8v8', cup: 'M4 8h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 10h2a2 2 0 0 1 0 4h-2', bag: 'M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2',
  pot: 'M6 9h12l-1 11H7zM9 9V6h6v3M4 9h16', train: 'M7 3h10a2 2 0 0 1 2 2v10a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2zM5 11h14M8 21l2-3M16 21l-2-3',
  lock: 'M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', grip: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
  chev: 'M9 6l6 6-6 6', back: 'M15 6l-6 6 6 6', down: 'M6 9l6 6 6-6', x: 'M6 6l12 12M18 6 6 18', check: 'M5 12.5l4.5 4.5L19 7',
  alert: 'M12 3 2 20h20zM12 10v4M12 17h.01', ask: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01',
  snow: 'M12 2v20M4 6l16 12M20 6 4 18M9 3.5 12 6l3-2.5M9 20.5l3-2.5 3 2.5', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14',
  send: 'M4 12h15M13 6l6 6-6 6', card: 'M2.5 5h19v14h-19zM2.5 10h19', tag: 'M3 12V4h8l10 10-8 8zM7.5 8h.01',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4', globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z',
  help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01', users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M18 14a6 6 0 0 1 4 7',
  split: 'M6 3v6a6 6 0 0 0 6 6 6 6 0 0 0 6-6V3M12 15v6', flag: 'M5 21V4M5 4h11l-2 4 2 4H5', desk: 'M3 5h18v11H3zM8 20h8M12 16v4', doc: 'M6 2h8l4 4v16H6zM14 2v4h4M9 13h6M9 17h6',
  chat: 'M4 5h16v11H9l-5 4z', redo: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
};
const ic = (n, c = 'i') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || ''}"/></svg>`;
const initials = n => n.split(' ').map(w => w[0]).join('').slice(0, 2);
const nowT = () => new Date().toTimeString().slice(0, 5);
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

/* ---------- state helpers ---------- */
const st = () => S;
const addToday = x => { S.today = [...(S.today || []), { id: x.id || uid('n'), t: nowT(), ...x }]; };
const refresh = () => { Kit.paint(true); };
const commit = (o = {}) => { Kit.set(o, false); refresh(); };
const note = (text, href) => { S.notes = [...(S.notes || []), { id: uid('m'), text, href, seen: false }]; Kit.save(); };
let lastFree = null;

const tween = (el, from, to) => {
  if (!el) return;
  if (RM || from == null || from === to) { el.textContent = money(to); return; }
  const t0 = performance.now(), D = 620;
  const step = t => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 4); el.textContent = money(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
};

/* ---------- small pieces ---------- */
const spark = (s, w = 300, h = 60, gid = 'sg') => {
  const p = path(s), cap = 2200, x = i => (i / (p.length - 1)) * w, y = v => h - 4 - Math.max(0, Math.min(v, cap)) / cap * (h - 8);
  let d = `M0 ${y(p[0].b)}`; p.forEach((q, i) => { if (i) d += `H${x(i)}V${y(q.b)}`; });
  const lo = lowest(s), li = p.findIndex(q => q.d === lo.d), pi = p.findIndex(q => q.d === PAYDAY);
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f3ede6" stop-opacity=".16"/><stop offset="1" stop-color="#f3ede6" stop-opacity="0"/></linearGradient></defs>
    <path class="ar" d="${d}H${w}V${h}H0Z" style="fill:url(#${gid})"/><path d="${d}H${w}"/><line x1="${x(pi)}" x2="${x(pi)}" y1="0" y2="${h}"/><path class="pd" d="M${x(li)} ${y(lo.b)}h0"/></svg>`;
};
const catIc = c => (CATS[c] || CATS.shopping).ic;
const howTxt = x => x.how === 'debit' ? 'Direct debit' : x.how === 'online' ? 'Card, online' : x.how === 'move' ? 'Between your accounts' : x.how === 'in' ? 'Bank transfer in' : x.how === 'out' ? 'Bank transfer' : x.how === 'refund' ? 'Refund' : 'Card, in person';
const txRow = x => `<li><a class="ac tap" href="#tx/${x.id}"><span class="dot${x.odd ? ' odd' : ''}">${ic(catIc(x.cat))}</span><span class="nm"><b>${esc(x.name)}</b><small>${dlabel(x.d, x.m)}, ${esc(x.t)}${disputeOf(x.id) ? ' <span class="tag2">Disputed</span>' : ''}</small></span><span class="am${x.amt > 0 ? ' pos' : ''}">${signed(x.amt)}</span></a></li>`;
const billRow = (e, s) => `<li class="ac"><span class="dot">${ic(e.ic)}</span><span class="nm"><b>${esc(e.name)}</b><small>${dlabel(e.day)}${(s.moved || {})[e.id] ? ', moved' : ''}</small></span><span class="am${e.amt > 0 ? ' pos' : ''}">${signed(e.amt)}</span></li>`;
const disputeOf = txid => (S.cases || []).find(c => c.tx === txid);
const barCls = (v, b) => v > b ? ' over' : v > b * .85 ? ' warn' : '';
const budRow = (s, c, tag = 'a') => { const v = spentBy(s, c), b = budgetOf(s, c), pc = Math.min(100, Math.round(v / b * 100)); return `<${tag} class="bd" ${tag === 'a' ? `href="#act/${c}"` : `data-bud="${c}"`}><span class="r1"><span>${CATS[c].name}</span><span>${money(v, false)} of ${money(b, false)}</span></span><span class="bar${barCls(v, b)}"><i style="width:${pc}%"></i></span></${tag}>`; };
const budCats = () => Object.keys(CATS).filter(c => CATS[c].budget);

/* ---------- views ---------- */
const V = {
  home: () => {
    const s = st(), free = freeToSpend(s), lo = lowest(s), up = upcoming(s).slice(0, 3), j = jointOn(s);
    const fresh = (s.notes || []).filter(n => !n.seen).slice(-1)[0];
    const near = budCats().sort((a, b) => spentBy(s, b) / budgetOf(s, b) - spentBy(s, a) / budgetOf(s, a)).slice(0, 5);
    return `<div class="hm">
      ${fresh ? `<div class="banner" role="status">${ic('check')}<span>${esc(fresh.text)}</span><a class="lk" href="${fresh.href}" data-seen="${fresh.id}">Open ${ic('chev', 'i sm')}</a></div>` : ''}
      <section class="gl ev" aria-labelledby="h-free">
        <span class="lab" id="h-free">Free to spend until payday</span>
        <b class="big" data-free>${money(free)}</b>
        <p class="sub">About ${money(perDay(s), false)} a day for ${daysToPayday()} days. The bills still to come before payday are already taken off.</p>
        ${spark(s)}
        <div class="accts">
          <a class="acct" href="#act"><span>Everyday</span><b>${money(balanceNow(s))}</b></a>
          <a class="acct" href="#pot/sea"><span>In pots</span><b>${money(potsTotal(s), false)}</b></a>
          <a class="acct${j ? '' : ' lo'}" href="#joint"><span>Flat 3B, joint</span><b>${j ? money(jointTotal(s), false) : 'Set up'}</b></a>
        </div>
      </section>
      <div class="side">
        <section class="gl pnl"><div class="hd"><h2>Coming up</h2><a class="lk" href="#plan">Plan to payday ${ic('chev', 'i sm')}</a></div>
          <ul class="list">${up.map(e => billRow(e, s)).join('')}</ul>
          <p class="fine">Your tightest day is ${dlabel(lo.d)}, at ${money(lo.b, false)}. Payday is Fri ${PAYDAY} Dec.</p></section>
        <a class="joint" href="#joint"><img src="img/flat.webp" alt="" loading="lazy" style="object-position:50% 40%">
          <span class="pcap"><b>${j ? 'Flat 3B with Sam' : 'Share the bills with Sam'}${ic('chev', 'i sm')}</b><span>${j ? `${jointBills(s).length} bills come out of the joint account. Your share is ${money(myShare(s))}.` : 'Open a joint account for rent and bills, and choose how you split them.'}</span></span></a>
      </div>
      <section class="potsw" aria-labelledby="h-pots"><div class="hd"><h2 id="h-pots">Pots</h2><span class="fine">Money in pots is never counted as free to spend.</span></div>
        <div class="pots">${POTS.map((p, i) => { const v = potSaved(s, p), pc = p.goal ? Math.min(100, Math.round(v / p.goal * 100)) : 0; return `<a class="pt" href="#pot/${p.id}" data-pot="${p.id}"><img src="img/${p.img}.webp" alt="" style="object-position:${p.pos}" loading="${i > 1 ? 'lazy' : 'eager'}" draggable="false"><span class="pcap"><b>${esc(p.name)}</b><span>${money(v, false)}${p.goal ? ` of ${money(p.goal, false)}` : ', no goal'}</span>${p.goal ? `<span class="bar"><i style="width:${pc}%"></i></span>` : ''}</span></a>`; }).join('')}</div></section>
      <section class="gl pnl lat"><div class="hd"><h2>Latest</h2><a class="lk" href="#act">All activity ${ic('chev', 'i sm')}</a></div><ul class="list">${allTx(s).slice(0, 5).map(txRow).join('')}</ul></section>
      <section class="gl pnl bmini"><div class="hd"><h2>Budgets</h2><a class="lk" href="#act/budgets">All budgets ${ic('chev', 'i sm')}</a></div>
        <p class="fine" style="margin-bottom:14px">${CYCLE}. These are guides; free to spend is the number that counts.</p><div class="bud">${near.map(c => budRow(s, c)).join('')}</div></section>
    </div>`;
  },

  pot: a => {
    const s = st(), p = POTS.find(x => x.id === a) || POTS[0], v = potSaved(s, p), pc = p.goal ? Math.min(100, Math.round(v / p.goal * 100)) : 0;
    const left = p.goal ? Math.max(0, p.goal - v) : 0, top = (s.topups || {})[p.id] || 0;
    const need = p.goal && left ? Math.ceil(left / p.months) : 0;
    return `<article class="potv">
      <figure class="hero"><img src="img/${p.img}.webp" alt="${esc(p.name)}" style="object-position:${p.pos}" data-hero="${p.id}"><a class="bk" href="#home" aria-label="Back to home">${ic('back')}</a>
        <figcaption class="pcap"><h1>${esc(p.name)}</h1><span>${esc(p.note)}</span></figcaption></figure>
      <div class="gl pnl">
        <div class="pnum"><b data-pv>${money(v)}</b><span>${p.goal ? `saved of ${money(p.goal, false)}` : 'set aside'}</span></div>
        ${p.goal ? `<div class="bar lg"><i style="width:${pc}%"></i></div><p class="fine">${left ? `${money(left, false)} to go by ${esc(p.by)}. About ${money(need, false)} a month gets you there.` : 'Goal reached.'}</p>` : `<p class="fine">Money here stays out of your free to spend, so it’s there when something breaks.</p>`}
        <div class="acts"><button class="bt pri" data-move="in" data-id="${p.id}">${ic('plus')}Add money</button><button class="bt" data-move="out" data-id="${p.id}"${v <= 0 ? ' disabled' : ''}>${ic('minus')}Take out</button></div>
        <h2 class="h2s">Top up every payday</h2>
        <div class="chips" role="group" aria-label="Amount each payday">${[0, 50, 100, 150, need].filter((x, i, l) => x >= 0 && l.indexOf(x) === i).sort((a, b) => a - b).map(x => `<button class="chip" aria-pressed="${top === x}" data-top="${x}" data-id="${p.id}">${x ? money(x, false) : 'Off'}${x && x === need && p.goal ? ', on track' : ''}</button>`).join('')}</div>
        <p class="fine" style="margin-top:10px">${top ? `${money(top, false)} moves here on payday, Fri ${PAYDAY} Dec. It shows in your plan, and you can move the date there.` : 'Nothing moves here automatically.'}</p>
        <h2 class="h2s">Other pots</h2>
        <div class="minis">${POTS.filter(x => x.id !== p.id).map(x => `<a class="mini" href="#pot/${x.id}"><img src="img/${x.img}.webp" alt="" style="object-position:${x.pos}" loading="lazy"><span>${esc(x.name)}<b>${money(potSaved(s, x), false)}</b></span></a>`).join('')}</div>
      </div></article>`;
  },

  plan: () => {
    const s = st(), lo = lowest(s), free = freeToSpend(s), mv = Object.keys(s.moved || {}).length;
    return `<section class="planv">
      <div class="gl pnl">
        <div class="phd"><div><span class="lab">Free to spend until payday</span><b class="big dk" data-pfree>${money(free)}</b>
          <p class="sub" data-plo>Lowest point ${money(lo.b)} at the end of ${dlabel(lo.d)}.</p></div>
          ${mv ? `<button class="bt sm" data-reset>${ic('redo', 'i sm')}Put bills back</button>` : ''}</div>
        <div class="chart" id="chart" aria-hidden="true"></div>
      </div>
      <p class="hint">${ic('grip', 'i sm')}<span>Drag a bill to another day, or tap it to move it with buttons. Bills with a lock keep their date.</span></p>
      <div class="cal" id="cal">${calendar(s)}</div>
    </section>`;
  },

  pay: a => {
    const s = st(), f = s.pay || {}, step = a || 'who';
    const pe = PAYEES.find(x => x.id === f.to);
    if (step === 'who' || !pe || (step !== 'amt' && !(f.amt > 0))) return `<section class="payv"><h1 class="ttl">Pay someone</h1>
      <div class="seg" role="tablist"><a class="on" href="#pay" role="tab" aria-selected="true">In the UK</a><a href="#abroad" role="tab" aria-selected="false">Abroad</a></div>
      <div class="gl pnl"><ul class="list">${PAYEES.map(x => `<li><button class="ac tap" data-payee="${x.id}"><span class="av2">${initials(x.saved)}</span><span class="nm"><b>${esc(x.saved)}</b><small>Account ending ${x.end}</small></span>${ic('chev', 'i sm')}</button></li>`).join('')}</ul></div>
      <p class="fine" style="margin-top:12px">Saved payees only. Typing in new account details is left out of this concept.</p>
      ${sendsList(s)}${reqList(s)}</section>`;
    if (step === 'amt') return `<section class="payv"><a class="bkl" href="#pay">${ic('back', 'i sm')}Payees</a><h1 class="ttl">How much to ${esc(pe.saved.split(' ')[0])}?</h1>
      <form class="gl pnl" data-amtf><label class="amt"><span>£</span><input id="amt" inputmode="decimal" autocomplete="off" placeholder="0.00" value="${f.amt || ''}" aria-label="Amount in pounds"></label>
      <div class="chips" style="margin-top:14px">${[10, 25, 45, 120].map(v => `<button type="button" class="chip" data-chip="${v}">£${v}</button>`).join('')}</div>
      <label class="fld"><span>Reference</span><input id="ref" maxlength="18" value="${esc(f.ref || '')}" placeholder="What it’s for"></label>
      <p class="effect" data-eff></p>
      <button class="bt pri wide" data-next>Check the name ${ic('chev', 'i sm')}</button></form></section>`;
    if (step === 'check') {
      const r = f.fixed ? 'match' : pe.res, nm = f.fixed ? pe.rec : pe.saved;
      const box = r === 'match' ? `<div class="res ok">${ic('check')}<div><b>Name matches</b><p>${esc(pe.rec)}’s bank confirms the account ending ${pe.end} is in that name.</p></div></div>`
        : r === 'close' ? `<div class="res warn">${ic('ask')}<div><b>Close match</b><p>The account ending ${pe.end} is in the name of <strong>${esc(pe.rec)}</strong>, not ${esc(pe.saved)}.</p></div></div>`
        : `<div class="res stop">${ic('alert')}<div><b>No match</b><p>We couldn’t confirm who owns the account ending ${pe.end}. If a message or email asked you to pay it, stop and call them on a number you already trust.</p></div></div>`;
      const btns = r === 'match' ? `<button class="bt pri wide" data-go="pay/review">Review payment ${ic('chev', 'i sm')}</button>`
        : r === 'close' ? `<button class="bt pri wide" data-fixname>Use ${esc(pe.rec)} and continue</button><button class="bt wide" data-cancelpay>Cancel this payment</button>`
        : `<button class="bt pri wide" data-cancelpay>Cancel this payment</button><label class="tick"><input type="checkbox" id="trust"><span>I know this person and trust this account</span></label><button class="bt wide" data-go="pay/review" data-need="trust" disabled>Continue anyway</button>`;
      return `<section class="payv"><a class="bkl" href="#pay/amt">${ic('back', 'i sm')}Amount</a><h1 class="ttl">Checking the name</h1>
        <div class="gl pnl"><div class="who2" style="margin-top:0"><span class="av2">${initials(nm)}</span><span><b>${esc(nm)}</b><small>Account ending ${pe.end}</small></span><b class="am">${money(f.amt || 0)}</b></div>
        ${box}<div class="stackb">${btns}</div></div></section>`;
    }
    if (step === 'review') {
      const after = { ...s, today: [...(s.today || []), { amt: -f.amt }] }, lo = lowest(after);
      return `<section class="payv"><a class="bkl" href="#pay/check">${ic('back', 'i sm')}Name check</a><h1 class="ttl">Send ${money(f.amt)}?</h1>
        <div class="gl pnl"><dl class="dl" style="margin-top:0"><div><dt>To</dt><dd>${esc(f.fixed ? pe.rec : pe.saved)}, ending ${pe.end}</dd></div><div><dt>Reference</dt><dd>${esc(f.ref || 'None')}</dd></div><div><dt>Arrives</dt><dd>Within a few minutes</dd></div>
        <div><dt>Free to spend</dt><dd>${money(freeToSpend(s))} → <b>${money(Math.max(0, lo.b))}</b></dd></div></dl>
        ${lo.b < 0 ? `<div class="res warn">${ic('alert')}<div><b>Your bills won’t fit</b><p>After this, you’d be ${money(-lo.b)} short at the end of ${dlabel(lo.d)}.</p></div></div>` : ''}
        <p class="fine" style="margin:14px 0">You can stop it for ${CANCEL_S} seconds after sending.</p>
        <button class="bt pri wide" data-send>${ic('send')}Send ${money(f.amt)}</button></div></section>`;
    }
    return V.pay('who');
  },

  sent: a => {
    const s = st(), x = (s.sends || []).find(y => y.id === a);
    if (!x) return V.pay('who');
    const left = Math.max(0, CANCEL_S - Math.floor((Date.now() - x.t0) / 1000));
    const state = x.st === 'stopped' ? 'stopped' : left > 0 ? 'live' : 'gone';
    return `<section class="payv sentv" data-sent="${x.id}"><div class="gl pnl">
      <div class="ring ${state}" style="--left:${left}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="run" cx="60" cy="60" r="52" pathLength="100"/></svg>${ic(state === 'stopped' ? 'x' : 'check', 'i big')}</div>
      <h1 class="ttl">${state === 'stopped' ? 'Payment stopped' : `${money(x.amt)} sent to ${esc(x.to)}`}</h1>
      ${x.fx ? `<p class="sub" style="margin-top:8px">${esc(x.to.split(' ')[0])} gets ${x.fx}, ${esc(x.arrive)}. The fee was ${money(x.fee)}.</p>` : ''}
      <p class="sub" data-left aria-live="polite" style="margin-top:8px">${state === 'stopped' ? `${money(x.amt + (x.fee || 0))} is back in your account.` : state === 'live' ? `You can stop it for ${left} more seconds.` : `It has left your account. To get it back, ask ${esc(x.to.split(' ')[0])}.`}</p>
      ${state === 'live' ? `<button class="bt wide" data-stop="${x.id}">${ic('x')}Stop this payment</button>` : ''}
      <a class="bt pri wide" href="#home">Done</a></div></section>`;
  },

  card: () => {
    const s = st(), c = s.card, rep = s.repl;
    return `<section class="cardv">
      <div class="cl"><h1 class="ttl" style="margin:8px 0 16px">Card</h1>
        <div class="cards">
          <div class="plast${c.frozen ? ' frz' : ''}"><span class="logo2"><span class="mk" aria-hidden="true"><i></i><i></i><i></i></span>ebb</span><span class="chip2" aria-hidden="true"></span><span class="nm2">Rosa Hale</span><span class="num">•• ${rep ? rep.end : '2209'}</span><span class="frost">${ic('snow')}Frozen</span></div>
          <div class="plast virt"><span class="logo2"><span class="mk" aria-hidden="true"><i></i><i></i><i></i></span>ebb virtual</span><span class="nm2" style="align-self:end">For online shops</span><span class="num">•• 7730</span></div>
        </div>
        ${rep ? `<div class="res ok">${ic('check')}<div><b>New card on its way</b><p>Arrives by ${esc(rep.by)}. The old card ending 2209 is cancelled. Use the virtual card online until then.</p></div></div>` : ''}
      </div>
      <div class="cr"><div class="gl pnl"><div class="set">
        <label class="sw"><span><b>Freeze card</b><small>${c.frozen ? 'Payments are declined until you turn this off.' : 'Stops new card payments. Bills on the account still go out.'}</small></span><input type="checkbox" id="frz" role="switch"${c.frozen ? ' checked' : ''}><i aria-hidden="true"></i></label>
        <label class="rg"><span><b>Online, per payment</b><output id="o-on">${money(c.online, false)}</output></span><input type="range" id="lim-on" min="50" max="1000" step="50" value="${c.online}"></label>
        <label class="rg" style="border:0"><span><b>Cash, per day</b><output id="o-cash">${money(c.cash, false)}</output></span><input type="range" id="lim-cash" min="0" max="500" step="20" value="${c.cash}"></label>
      </div>
      <a class="rowb dng" href="#replace" style="border-top:1px solid var(--line);margin-top:4px">${ic('alert')}<span>Lost, stolen or damaged<small>Cancel this card and get a new one</small></span>${ic('chev', 'i sm')}</a></div>
      <h2 class="h2s">Payments that repeat</h2>
      <div class="gl pnl"><ul class="list">${SUBS.map(x => { const off = (s.blocked || {})[x.id]; return `<li class="ac"><span class="dot">${ic(off ? 'lock' : 'redo')}</span><span class="nm"><b>${esc(x.name)}</b><small>${off ? 'Blocked. Future payments will be declined.' : `${esc(x.note)}, next on ${dlabel(x.next)}`}</small></span><span class="am">${money(x.amt)}</span><button class="bt sm" data-block="${x.id}">${off ? 'Allow' : 'Block'}</button></li>`; }).join('')}</ul>
      <p class="fine" style="margin-top:8px">Blocking stops the card being charged. It doesn’t cancel the subscription with the company.</p></div>
      <h2 class="h2s">Try a sample payment</h2>
      <div class="gl pnl"><ul class="list">${TRIES.map(t => { const r = (s.tries || {})[t.id]; return `<li><button class="ac tap" data-try="${t.id}"><span class="dot">${ic(t.online ? 'wifi' : 'bag')}</span><span class="nm"><b>${esc(t.name)}</b><small>${r ? esc(r) : t.online ? 'Online' : 'In person'}</small></span><span class="am">${money(t.amt)}</span></button></li>`; }).join('')}</ul>
      <p class="fine" style="margin-top:8px">Approved ones show in Activity and lower your free to spend.</p></div></div>
    </section>`;
  },
};

const sendsList = s => { const l = (s.sends || []).slice().reverse(); return l.length ? `<h2 class="h2s">Sent today</h2><div class="gl pnl"><ul class="list">${l.map(x => `<li><a class="ac tap" href="#sent/${x.id}"><span class="dot">${ic(x.st === 'stopped' ? 'x' : x.fx ? 'globe' : 'send')}</span><span class="nm"><b>${esc(x.to)}</b><small>${x.st === 'stopped' ? 'Stopped' : 'Sent'}, ${esc(x.t)}</small></span><span class="am">${money(-x.amt - (x.fee || 0))}</span></a></li>`).join('')}</ul></div>` : ''; };
const reqList = s => { const l = (s.reqs || []).slice().reverse(); return l.length ? `<h2 class="h2s">Asked for</h2><div class="gl pnl"><ul class="list">${l.map(x => `<li class="ac"><span class="dot">${ic('split')}</span><span class="nm"><b>${money(x.amt)} from ${esc(x.who)}</b><small>Half of ${esc(x.what)}. Waiting for Sam.</small></span></li>`).join('')}</ul></div>` : ''; };

/* ---------- plan: calendar and chart ---------- */
const calendar = (s, prev) => {
  const p = path(prev || s), lo = lowest(prev || s), first = new Date(YEAR, MONTH, 1).getDay(), lead = (first + 6) % 7;
  let h = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<span class="wk">${d}</span>`).join('');
  for (let i = 0; i < lead; i++) h += `<span class="cell no"></span>`;
  for (let d = 1; d <= LAST; d++) {
    const past = d < TODAY, q = p.find(x => x.d === d), bills = past ? [] : billsOn(prev || s, d);
    h += `<div class="cell${past ? ' past' : ''}${d === TODAY ? ' now' : ''}${d === PAYDAY ? ' pay' : ''}${d === lo.d ? ' low' : ''}" ${past || d === TODAY ? '' : `data-day="${d}"`}>
      <span class="dn"><span>${wd(d)} </span>${d}${d === TODAY ? '<em>Today</em>' : d === PAYDAY ? '<em>Payday</em>' : d === lo.d ? '<em>Lowest</em>' : ''}</span>
      <span class="bl">${bills.map(e => chip(e, s)).join('')}</span>
      ${q ? `<span class="eb">${money(q.b, false)}</span>` : ''}</div>`;
  }
  return h;
};
const chip = (e, s) => `<button class="bill${e.fixed ? ' fx' : ''}${e.amt > 0 ? ' inc' : ''}${e.top ? ' top' : ''}${(s.moved || {})[e.id] ? ' mv' : ''}" data-bill="${e.id}" aria-label="${esc(e.name)}, ${signed(e.amt)}${e.fixed ? ', fixed date' : ', tap to move'}">${e.fixed ? ic('lock', 'i xs') : `<span class="grip">${ic('grip', 'i xs')}</span>`}<span class="bn">${esc(e.name)}</span><b>${signed(e.amt).replace('.00', '')}</b></button>`;

const chart = (s, ghost) => {
  const el = $('#chart'); if (!el) return;
  const W = el.clientWidth || 600, H = wide() ? 230 : 170, padT = 26, padB = 22, cap = 2400;
  const p = path(s), n = p.length, x = i => 8 + i / (n - 1) * (W - 16), y = v => padT + (1 - Math.max(-200, Math.min(v, cap)) / cap) * (H - padT - padB);
  let d = `M${x(0)} ${y(p[0].b)}`; p.forEach((q, i) => { if (i) d += `H${x(i)}V${y(q.b)}`; });
  const lo = lowest(s), li = p.findIndex(q => q.d === lo.d), pi = p.findIndex(q => q.d === PAYDAY);
  const g = ghost ? (() => { const gp = path(ghost); let gd = `M${x(0)} ${y(gp[0].b)}`; gp.forEach((q, i) => { if (i) gd += `H${x(i)}V${y(q.b)}`; }); return gd; })() : '';
  const lx = Math.min(Math.max(x(li), 70), W - 90);
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <line class="zero" x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}"/>
    <rect class="after" x="${x(pi)}" y="0" width="${W - x(pi)}" height="${H}" rx="10"/>
    <text class="tx" x="${x(pi) + 8}" y="16">Payday, +${money(2450, false)}</text>
    ${g ? `<path class="ln was" d="${g}"/>` : ''}
    <path class="ln" d="${d}"/>
    <line class="lol" x1="0" x2="${x(pi)}" y1="${y(lo.b)}" y2="${y(lo.b)}"/>
    <g class="lom" style="transform:translate(${x(li)}px,${y(lo.b)}px)"><circle r="6"/></g>
    <text class="tx b" x="${lx}" y="${Math.min(y(lo.b) + 22, H - 6)}" text-anchor="middle">Lowest ${money(lo.b, false)}</text>
    ${p.filter(q => [TODAY, 10, PAYDAY, 25, LAST].includes(q.d)).map(q => `<text class="tx dd" x="${x(p.indexOf(q))}" y="${H - 5}" text-anchor="middle">${q.d}</text>`).join('')}
  </svg>`;
};

const planNumbers = s => {
  const lo = lowest(s), f = $('[data-pfree]'), l = $('[data-plo]');
  if (f) f.textContent = money(freeToSpend(s));
  if (l) l.textContent = `Lowest point ${money(lo.b)} at the end of ${dlabel(lo.d)}.`;
};

// drag a bill to another day; the chart and numbers follow the finger before you let go
let dr = null, suppress = false, dragBound = false;
const dragBills = () => {
  const cal = $('#cal'); if (!cal) return;
  cal.addEventListener('pointerdown', e => {
    const b = e.target.closest('.bill'); if (!b || b.classList.contains('fx')) return;
    if (e.pointerType !== 'mouse' && !e.target.closest('.grip')) return;
    dr = { id: b.dataset.bill, b, x0: e.clientX, y0: e.clientY, on: false, day: null, pid: e.pointerId };
    if (e.pointerType !== 'mouse') e.preventDefault();
  });
  if (dragBound) return; dragBound = true;
  addEventListener('pointermove', e => {
    const cal = $('#cal'); if (!cal || !dr || e.pointerId !== dr.pid) return;
    const dx = e.clientX - dr.x0, dy = e.clientY - dr.y0;
    if (!dr.on) { if (Math.hypot(dx, dy) < 6) return; dr.on = true; dr.b.classList.add('drag'); document.body.classList.add('dragging'); }
    dr.b.style.transform = `translate(${dx}px,${dy}px) rotate(-2deg)`;
    dr.b.style.pointerEvents = 'none';
    const cell = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-day]');
    $$('.cell.tgt', cal).forEach(c => c !== cell && c.classList.remove('tgt'));
    const d = cell ? +cell.dataset.day : null;
    if (d !== dr.day) {
      dr.day = d; cell?.classList.add('tgt');
      const e0 = evs(S).find(x => x.id === dr.id), mv = { ...(S.moved || {}) };
      if (d) { if (d === e0.day) delete mv[dr.id]; else mv[dr.id] = d; }
      const prev = { ...S, moved: mv };
      chart(prev, S); planNumbers(prev);
    }
  });
  const end = e => {
    if (!dr || e.pointerId !== dr.pid) return;
    const was = dr; dr = null; document.body.classList.remove('dragging');
    if (!was.on) return;
    was.b.style.pointerEvents = ''; was.b.classList.remove('drag');
    $$('#cal .cell.tgt').forEach(c => c.classList.remove('tgt'));
    if (was.day) moveBill(was.id, was.day);
    else { was.b.animate?.([{ transform: was.b.style.transform }, { transform: 'none' }], { duration: RM ? 0 : 260, easing: 'cubic-bezier(.2,.8,.2,1)' }); was.b.style.transform = ''; chart(S); planNumbers(S); }
    suppress = true; setTimeout(() => suppress = false, 50);
  };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
};

let lastPlanFree = null;
const moveBill = (id, d) => {
  const e0 = evs(S).find(x => x.id === id); if (!e0 || e0.fixed) return;
  const before = freeToSpend(S), mv = { ...(S.moved || {}) };
  if (d === e0.day) delete mv[id]; else mv[id] = d;
  Kit.set({ moved: mv }, false);
  const after = freeToSpend(S);
  lastPlanFree = before; refresh();
  Kit.toast(`${e0.name} now on ${dlabel(d)}. Free to spend ${after === before ? 'stays at' : after > before ? 'goes up to' : 'goes down to'} ${money(after)}.`, 3200);
};

/* ---------- sheets ---------- */
let lastFocus = null;
const openSheet = (html) => {
  const sh = $('#sheet'), pane = $('.pane', sh);
  lastFocus = document.activeElement;
  pane.innerHTML = `<button class="shx" data-close aria-label="Close">${ic('x')}</button>${html}`;
  sh.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => sh.classList.add('on')));
  setTimeout(() => (pane.querySelector('[autofocus]') || pane.querySelector('button:not(.shx), input') || pane).focus?.(), 60);
};
const closeSheet = () => {
  const sh = $('#sheet'); if (sh.hidden) return;
  sh.classList.remove('on'); setTimeout(() => { sh.hidden = true; $('.pane', sh).innerHTML = ''; lastFocus?.focus?.(); }, RM ? 0 : 300);
};

addEventListener('hashchange', () => closeSheet());

const billSheet = id => {
  const e0 = evs(S).find(x => x.id === id); if (!e0) return;
  const cur = dayOf(S, e0);
  if (e0.fixed) return openSheet(`<h2 id="sh-t">${esc(e0.name)}</h2><p class="sm2">${esc(e0.who)}, ${signed(e0.amt)}, ${dlabel(cur)}</p><div class="res">${ic('lock')}<div><b>This date stays</b><p>${esc(e0.why || '')}</p></div></div>`);
  const days = []; for (let d = TODAY + 1; d <= LAST; d++) days.push(d);
  const eff = d => { const mv = { ...(S.moved || {}) }; if (d === e0.day) delete mv[id]; else mv[id] = d; return freeToSpend({ ...S, moved: mv }); };
  openSheet(`<h2 id="sh-t">Move ${esc(e0.name.charAt(0).toLowerCase() + e0.name.slice(1))}</h2><p class="sm2">${esc(e0.who)}, ${money(-e0.amt)}. Now on ${dlabel(cur)}${cur !== e0.day ? `, usually the ${e0.day}th` : ''}.</p>
    <div class="days" role="radiogroup" aria-label="New date">${days.map(d => `<button role="radio" aria-checked="${d === cur}" class="dy${d === cur ? ' on' : ''}${d === PAYDAY ? ' pd' : ''}" data-dy="${d}"><small>${wd(d)}</small>${d}</button>`).join('')}</div>
    <div class="stepb"><button class="bt sm" data-nudge="-1">${ic('back', 'i sm')}A day earlier</button><button class="bt sm" data-nudge="1">A day later${ic('chev', 'i sm')}</button></div>
    <p class="effect big2" data-sheff></p>
    <button class="bt pri wide" data-domove="${id}">Move it</button>
    <p class="fine" style="margin-top:12px">${e0.top ? 'This is your own top-up, so it moves straight away.' : `Ebb asks ${esc(e0.who)} to take it on the new date. Some companies need a few days to agree.`}</p>`);
  const pane = $('#sheet .pane'); let pick = cur, first = true;
  const upd = () => {
    $$('.dy', pane).forEach(b => { const on = +b.dataset.dy === pick; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    const now = freeToSpend(S), nx = eff(pick);
    $('[data-sheff]', pane).innerHTML = pick === cur ? `Pick a day. Free to spend is ${money(now)}.` : `Free to spend ${money(now)} → <b>${money(nx)}</b>${pick >= PAYDAY && e0.amt < 0 ? '. It comes out of next month’s pay instead.' : ''}`;
    $('[data-domove]', pane).textContent = pick === cur ? 'Keep this date' : `Move to ${dlabel(pick)}`;
    const row = $('.days', pane), b = pane.querySelector(`.dy[data-dy="${pick}"]`);
    if (row && b) row.scrollTo({ left: b.offsetLeft - row.clientWidth / 2 + b.offsetWidth / 2, behavior: first || RM ? 'auto' : 'smooth' });
    first = false;
  };
  pane.onclick = ev => {
    const b = ev.target.closest('[data-dy]'); if (b) { pick = +b.dataset.dy; upd(); return; }
    const n = ev.target.closest('[data-nudge]'); if (n) { pick = Math.min(LAST, Math.max(TODAY + 1, pick + +n.dataset.nudge)); upd(); return; }
    if (ev.target.closest('[data-domove]')) { closeSheet(); if (pick !== cur) moveBill(id, pick); }
  };
  upd();
};

const potSheet = (dir, id) => {
  const p = POTS.find(x => x.id === id), v = potSaved(S, p), bal = balanceNow(S);
  const max = dir === 'in' ? Math.floor(bal) : v;
  openSheet(`<h2 id="sh-t">${dir === 'in' ? 'Add to' : 'Take from'} ${esc(p.name)}</h2>
    <p class="sm2">${dir === 'in' ? `From your everyday account, ${money(bal)} now.` : `${money(v)} in this pot.`}</p>
    <label class="amt lt"><span>£</span><input id="pamt" inputmode="decimal" autocomplete="off" placeholder="0" autofocus aria-label="Amount in pounds"></label>
    <div class="chips" style="margin-top:12px">${[10, 25, 50, 100].filter(c => c <= max).map(c => `<button class="chip" data-pc="${c}">£${c}</button>`).join('')}</div>
    <p class="effect big2" data-peff>Free to spend is ${money(freeToSpend(S))}.</p>
    <button class="bt pri wide" data-dopot disabled>${dir === 'in' ? 'Add money' : 'Take out'}</button>`);
  const pane = $('#sheet .pane'), inp = $('#pamt', pane), btn = $('[data-dopot]', pane);
  const val = () => Math.round(parseFloat((inp.value || '').replace(/[^\d.]/g, '')) * 100) / 100 || 0;
  const upd = () => {
    const a = val(), ok = a > 0 && a <= max, d = dir === 'in' ? -a : a;
    const nx = freeToSpend({ ...S, today: [...(S.today || []), { amt: d }] });
    $('[data-peff]', pane).innerHTML = !a ? `Free to spend is ${money(freeToSpend(S))}.` : !ok ? `That’s more than the ${money(max)} ${dir === 'in' ? 'in your account' : 'in this pot'}.` : `Free to spend ${money(freeToSpend(S))} → <b>${money(nx)}</b>`;
    btn.disabled = !ok; btn.textContent = ok ? `${dir === 'in' ? 'Add' : 'Take out'} ${money(a)}` : (dir === 'in' ? 'Add money' : 'Take out');
  };
  inp.oninput = upd;
  pane.onclick = ev => {
    const c = ev.target.closest('[data-pc]'); if (c) { inp.value = c.dataset.pc; upd(); return; }
    if (ev.target.closest('[data-dopot]')) {
      const a = val(); if (!(a > 0 && a <= max)) return;
      addToday({ amt: dir === 'in' ? -a : a, name: dir === 'in' ? `Into ${p.name}` : `From ${p.name}`, cat: 'pots', how: 'move' });
      S.pots = { ...(S.pots || {}), [p.id]: Math.round((v + (dir === 'in' ? a : -a)) * 100) / 100 };
      closeSheet(); commit();
      Kit.toast(`${money(a)} ${dir === 'in' ? 'added to' : 'taken from'} ${p.name}. Free to spend is now ${money(freeToSpend(S))}.`, 3200);
    }
  };
};

/* ---------- mounts shared by every view ---------- */
let lastKey = '';
const TABOF = { pot: 'home', joint: 'home', tx: 'act', sent: 'pay', abroad: 'pay', replace: 'card', help: '', case: '', dispute: 'act' };
const after = () => {
  const k = Kit.view, root = $('#app');
  document.body.dataset.v = k; document.body.classList.toggle('desk', k === 'desk');
  const tab = k in TABOF ? TABOF[k] : k;
  $$('.tabs a').forEach(a => { const on = a.dataset.tab === tab; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  const key = location.hash.split('!')[0];
  if (key !== lastKey) { root.classList.remove('enter'); void root.offsetWidth; root.classList.add('enter'); lastKey = key; }
  const unseen = (S.notes || []).some(n => !n.seen); $('#av').classList.toggle('dot', unseen);
  (S.notes || []).forEach(n => { if (!n.seen && location.hash.startsWith(n.href)) { n.seen = true; Kit.save(); } });
  const f = $('[data-free]'); if (f) { tween(f, lastFree, freeToSpend(S)); } lastFree = freeToSpend(S);
};
let ticker = 0;
const M = {
  home: after,
  pot: a => { after(); flip(a); },
  plan: () => {
    after(); chart(S);
    const f = $('[data-pfree]'); if (lastPlanFree != null) { tween(f, lastPlanFree, freeToSpend(S)); lastPlanFree = null; }
    dragBills();
  },
  pay: () => {
    after();
    const f = $('[data-amtf]');
    if (f) {
      const inp = $('#amt'), eff = $('[data-eff]'), btn = $('[data-next]');
      const upd = () => {
        const v = Math.round(parseFloat((inp.value || '').replace(/[^\d.]/g, '')) * 100) / 100 || 0, bal = balanceNow(S);
        const lo = lowest({ ...S, today: [...(S.today || []), { amt: -v }] });
        btn.disabled = !(v > 0 && v <= bal);
        eff.innerHTML = !v ? `Free to spend is ${money(freeToSpend(S))}.` : v > bal ? `${ic('alert', 'i sm')}That’s more than the ${money(bal)} in your account.` : lo.b < 0 ? `${ic('alert', 'i sm')}This leaves your bills ${money(-lo.b)} short on ${dlabel(lo.d)}.` : `Free to spend after this: <b>${money(lo.b)}</b>`;
      };
      inp.oninput = upd; upd();
      f.onclick = e => { const c = e.target.closest('[data-chip]'); if (c) { inp.value = c.dataset.chip; upd(); } };
      f.onsubmit = e => { e.preventDefault(); const v = Math.round(parseFloat(inp.value.replace(/[^\d.]/g, '')) * 100) / 100; if (!(v > 0 && v <= balanceNow(S))) return; Kit.set({ pay: { ...S.pay, amt: v, ref: $('#ref').value.trim() } }, false); Kit.go('pay/check'); };
    }
    const t = $('#trust'); if (t) t.onchange = () => { $('[data-need="trust"]').disabled = !t.checked; };
  },
  sent: a => {
    after(); clearInterval(ticker);
    const x = (S.sends || []).find(y => y.id === a); if (!x || x.st === 'stopped') return;
    ticker = setInterval(() => {
      if (Kit.view !== 'sent') return clearInterval(ticker);
      const left = Math.max(0, CANCEL_S - Math.floor((Date.now() - x.t0) / 1000)), el = $('[data-left]');
      if (left <= 0) { clearInterval(ticker); refresh(); return; }
      if (el) el.textContent = `You can stop it for ${left} more second${left === 1 ? '' : 's'}.`;
    }, 1000);
  },
  card: () => {
    after();
    const c = () => ({ ...S.card });
    $('#frz').onchange = e => { Kit.set({ card: { ...c(), frozen: e.target.checked } }, false); refresh(); Kit.toast(e.target.checked ? 'Card frozen. Try a sample payment to see it declined.' : 'Card working again'); };
    [['lim-on', 'online', 'o-on'], ['lim-cash', 'cash', 'o-cash']].forEach(([i, k, o]) => {
      const r = $('#' + i); r.oninput = () => { $('#' + o).textContent = money(+r.value, false); }; r.onchange = () => { Kit.set({ card: { ...c(), [k]: +r.value } }, false); };
    });
  },
};

// the pot photo travels from its card on Home to the top of the pot screen
let fromRect = null;
const flip = id => {
  const hero = $(`[data-hero="${id}"]`); if (!hero || !fromRect || RM) { fromRect = null; return; }
  const r0 = fromRect, r1 = hero.getBoundingClientRect(); fromRect = null;
  if (!r1.width) return;
  hero.style.transformOrigin = '0 0';
  hero.animate([{ transform: `translate(${r0.left - r1.left}px,${r0.top - r1.top}px) scale(${r0.width / r1.width},${r0.height / r1.height})` }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.2,.8,.2,1)' });
};

/* ---------- clicks for part 1 ---------- */
document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('[data-close]')) return closeSheet();
  const pot = t.closest('[data-pot]');
  if (pot && !e.metaKey && !e.ctrlKey) {
    e.preventDefault();
    fromRect = pot.querySelector('img').getBoundingClientRect();
    const h = '#pot/' + pot.dataset.pot;
    if (location.hash !== h) { history.pushState(null, '', h); Kit.paint(true); scrollTo(0, 0); }
    return;
  }
  const bill = t.closest('[data-bill]'); if (bill) { if (suppress) return; return billSheet(bill.dataset.bill); }
  const mv = t.closest('[data-move]'); if (mv) return potSheet(mv.dataset.move, mv.dataset.id);
  const tp = t.closest('[data-top]');
  if (tp) { const a = +tp.dataset.top, id = tp.dataset.id, p = POTS.find(x => x.id === id); S.topups = { ...(S.topups || {}), [id]: a }; if (!a) { const m = { ...(S.moved || {}) }; delete m['top-' + id]; S.moved = m; } commit(); return Kit.toast(a ? `${money(a, false)} moves into ${p.name} every payday.` : `Payday top-up for ${p.name} is off.`); }
  if (t.closest('[data-reset]')) { lastPlanFree = freeToSpend(S); Kit.set({ moved: {} }, false); refresh(); return Kit.toast('Every bill is back on its usual date'); }
  const pe = t.closest('[data-payee]'); if (pe) { Kit.set({ pay: { to: pe.dataset.payee } }, false); return Kit.go('pay/amt'); }
  if (t.closest('[data-fixname]')) { Kit.set({ pay: { ...S.pay, fixed: true } }, false); return refresh(); }
  if (t.closest('[data-cancelpay]')) { Kit.set({ pay: {} }, false); Kit.toast('Payment cancelled. Nothing was sent.'); return Kit.go('pay'); }
  if (t.closest('[data-send]')) {
    const f = S.pay, pe2 = PAYEES.find(x => x.id === f.to); if (!pe2 || !(f.amt > 0)) return Kit.go('pay');
    const id = uid('s'), to = f.fixed ? pe2.rec : pe2.saved, tm = nowT();
    addToday({ id, amt: -f.amt, name: `To ${to}`, cat: 'transfers', how: 'out' });
    S.sends = [...(S.sends || []), { id, to, amt: f.amt, t0: Date.now(), t: tm, st: 'sent' }];
    Kit.set({ pay: {} }, false); return Kit.go('sent/' + id);
  }
  const stop = t.closest('[data-stop]');
  if (stop) {
    const x = (S.sends || []).find(y => y.id === stop.dataset.stop);
    if (x && Date.now() - x.t0 < CANCEL_S * 1000) { S.today = (S.today || []).filter(y => y.id !== x.id); x.st = 'stopped'; commit(); Kit.toast(`Stopped. ${money(x.amt + (x.fee || 0))} is back in your account.`); }
    else refresh();
    return;
  }
  const bk = t.closest('[data-block]');
  if (bk) { const id = bk.dataset.block, on = !(S.blocked || {})[id]; S.blocked = { ...(S.blocked || {}), [id]: on }; commit(); return Kit.toast(on ? `${SUBS.find(x => x.id === id).name} is blocked on this card.` : 'Payments allowed again.'); }
  const tr = t.closest('[data-try]');
  if (tr) {
    const x = TRIES.find(y => y.id === tr.dataset.try), c = S.card;
    let r;
    if (S.repl && !x.online) r = 'Declined, this card was cancelled. Your new one is on its way';
    else if (c.frozen) r = 'Declined, card is frozen';
    else if (x.online && x.amt > c.online) r = `Declined, over your ${money(c.online, false)} online limit`;
    else if (x.amt > balanceNow(S)) r = 'Declined, not enough in the account';
    else { r = 'Approved, just now'; addToday({ amt: -x.amt, name: x.name, cat: x.online ? 'shopping' : 'eating', how: x.online ? 'online' : 'card' }); }
    S.tries = { ...(S.tries || {}), [x.id]: r }; commit();
    Kit.toast(r.startsWith('Approved') ? `${x.name}, ${money(x.amt)} approved. Free to spend is now ${money(freeToSpend(S))}.` : r);
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (Kit.view === 'plan') chart(S); }, 120); });
addEventListener('scroll', () => $('.top').classList.toggle('sc', scrollY > 8), { passive: true });
