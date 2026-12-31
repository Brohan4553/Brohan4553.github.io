// Ebb prototype, part 2: Activity and budgets, a transaction, the joint account, sending abroad, replacing a card,
// Help, the dispute journey and the support desk (a second role in the same tab). Starts the app at the end.

/* ---------- activity ---------- */
let q = '';
const matches = (x, cat) => (!cat || cat === 'budgets' || x.cat === cat) && (!q || (x.name + ' ' + CATS[x.cat]?.name + ' ' + Math.abs(x.amt).toFixed(2)).toLowerCase().includes(q.toLowerCase()));
const listHTML = cat => {
  const rows = allTx(S).filter(x => matches(x, cat));
  if (!rows.length) return `<div class="empty"><b>Nothing found</b>${q ? `No payments match “${esc(q)}”. Try a shop name or an amount.` : 'No payments in this group yet.'}</div>`;
  const by = []; rows.forEach(x => { const k = x.m + '-' + x.d, g = by.find(y => y.k === k); g ? g.r.push(x) : by.push({ k, m: x.m, d: x.d, r: [x] }); });
  return by.map(g => `<div class="day"><h3><span>${dlabel(g.d, g.m)}</span><span>${signed(g.r.reduce((s, x) => s + x.amt, 0))}</span></h3><ul class="list">${g.r.map(txRow).join('')}</ul></div>`).join('');
};
Object.assign(V, {
  act: a => {
    const s = st(), cat = CATS[a] ? a : '', pane = a === 'budgets' ? 'b' : 'l';
    return `<section class="actv" data-pane="${pane}">
      <div class="ahead"><h1 class="ttl" style="margin:8px 0 14px">Activity</h1>
        <div class="seg only-m" role="tablist" style="margin-bottom:14px"><a href="#act" class="${pane === 'l' ? 'on' : ''}" role="tab" aria-selected="${pane === 'l'}">Payments</a><a href="#act/budgets" class="${pane === 'b' ? 'on' : ''}" role="tab" aria-selected="${pane === 'b'}">Budgets</a></div>
        <div class="tools lt-tools"><label class="srch"><span class="vh">Search payments</span>${ic('search')}<input id="q" type="search" placeholder="Search shops, groups or amounts" value="${esc(q)}" autocomplete="off"></label>
        <div class="chips scroll" role="group" aria-label="Filter by group"><a class="chip${!cat ? ' on' : ''}" href="#act" style="display:inline-flex;align-items:center">Everything</a>${Object.keys(CATS).map(c => `<a class="chip${cat === c ? ' on' : ''}" href="#act/${c}" style="display:inline-flex;align-items:center">${CATS[c].name}</a>`).join('')}</div></div></div>
      <div class="gl pnl lst" id="lst">${listHTML(cat)}</div>
      <aside class="gl pnl bpan"><div class="hd"><h2>Budgets</h2></div><p class="fine" style="margin-bottom:16px">${CYCLE}. Tap one to change it. Refunds come off the group they belong to.</p>
        <div class="bud">${budCats().map(c => budRow(s, c, 'button')).join('')}</div>
        <p class="fine" style="margin-top:16px">Budgets are guides. Free to spend, ${money(freeToSpend(s))}, is the number that counts.</p></aside>
    </section>`;
  },

  tx: a => {
    const s = st(), x = allTx(s).find(y => y.id === a);
    if (!x) return V.act('');
    const cs = disputeOf(x.id), out = x.amt < 0, cardPay = ['card', 'online'].includes(x.how), sharable = out && !['pots', 'bills', 'income', 'transfers'].includes(x.cat);
    const req = (s.reqs || []).find(r => r.tx === x.id);
    return `<section class="txv"><a class="bkl" href="#act">${ic('back', 'i sm')}Activity</a>
      <div class="gl txh"><span class="dot${x.odd ? ' odd' : ''}">${esc(x.name.replace(/[^A-Za-z]/g, '').charAt(0))}</span><h1 style="font-size:19px;font-weight:600">${esc(x.name)}</h1>
        <b class="big${x.amt > 0 ? ' pos' : ''}">${signed(x.amt)}</b><span class="fine">${dlabel(x.d, x.m)} at ${esc(x.t)}, ${howTxt(x)}${cardPay ? ', card ending 2209' : ''}</span></div>
      ${x.odd && !cs ? `<div class="res warn">${ic('ask')}<div><b>First payment to this shop</b><p>Made online at ${esc(x.t)}. If you don’t know it, tell us. Freezing your card stops any more payments while we look.</p></div></div>` : ''}
      <div class="gl pnl" style="margin-top:14px">
        ${x.fresh ? `<div class="rowb">${ic(catIc(x.cat))}<span>Group<small>${CATS[x.cat]?.name || 'Other'}</small></span></div>` : `<button class="rowb" data-catx="${x.id}">${ic(catIc(x.cat))}<span>Group<small>${CATS[x.cat]?.name || 'Other'}</small></span>${ic('chev', 'i sm')}</button>`}
        ${sharable ? (req ? `<div class="rowb">${ic('split')}<span>Asked Sam for ${money(req.amt)}<small>Waiting for Sam</small></span></div>` : `<button class="rowb" data-splitx="${x.id}">${ic('split')}<span>Split with Sam<small>Ask for half, ${money(-x.amt / 2)}</small></span>${ic('chev', 'i sm')}</button>`) : ''}
        ${cs ? `<a class="rowb" href="#case/${cs.id}">${ic('flag')}<span>You reported this payment<small>${esc(statusTxt(cs))}</small></span>${ic('chev', 'i sm')}</a>`
        : out && cardPay ? `<a class="rowb dng" href="#dispute/${x.id}">${ic('flag')}<span>I don’t recognise this payment<small>Tell us and we’ll look into it</small></span>${ic('chev', 'i sm')}</a>` : ''}
        <a class="rowb" href="#help">${ic('help')}<span>Something else about this payment<small>Help and contact</small></span>${ic('chev', 'i sm')}</a>
      </div></section>`;
  },
});

const budSheet = c => {
  const v = spentBy(S, c), b = budgetOf(S, c);
  openSheet(`<h2 id="sh-t">${CATS[c].name}</h2><p class="sm2">${money(v)} spent since payday.</p>
    <div class="split"><label class="ends"><span>Budget until 17 Dec</span><b data-bv>${money(b, false)}</b></label><input type="range" id="bud" min="0" max="600" step="10" value="${b}" aria-label="Budget"></div>
    <p class="effect" data-be></p><button class="bt pri wide" data-savebud="${c}">Save budget</button>`);
  const pane = $('#sheet .pane'), r = $('#bud', pane);
  const upd = () => { const nb = +r.value; $('[data-bv]', pane).textContent = money(nb, false); $('[data-be]', pane).textContent = nb >= v ? `${money(nb - v, false)} left for ${daysToPayday()} days.` : `That’s ${money(v - nb, false)} less than you’ve already spent.`; };
  r.oninput = upd; upd();
  pane.onclick = e => { if (e.target.closest('[data-savebud]')) { S.budgets = { ...(S.budgets || {}), [c]: +r.value }; closeSheet(); commit(); Kit.toast(`${CATS[c].name} budget is ${money(+r.value, false)}.`); } };
};
const catSheet = id => {
  const x = TX.find(y => y.id === id); if (!x) return;
  const cur = (S.cats || {})[id] || x.cat;
  openSheet(`<h2 id="sh-t">Move to another group</h2><p class="sm2">${esc(x.name)}, ${signed(x.amt)}</p>
    <div class="opts">${Object.keys(CATS).filter(c => !['income', 'pots', 'transfers'].includes(c)).map(c => `<button class="opt" data-setcat="${c}" aria-pressed="${c === cur}">${ic(CATS[c].ic)}${CATS[c].name}${c === cur ? ic('check') : ''}</button>`).join('')}</div>`);
  $('#sheet .pane').onclick = e => { const b = e.target.closest('[data-setcat]'); if (b) { S.cats = { ...(S.cats || {}), [id]: b.dataset.setcat }; closeSheet(); commit(); Kit.toast(`Moved to ${CATS[b.dataset.setcat].name}. Budgets updated.`); } };
};
const splitSheet = id => {
  const x = allTx(S).find(y => y.id === id); if (!x) return;
  const half = Math.round(-x.amt / 2 * 100) / 100;
  openSheet(`<h2 id="sh-t">Ask Sam for half</h2><p class="sm2">${esc(x.name)}, ${money(-x.amt)}</p>
    <div class="who2"><span class="av2">SO</span><span><b>Sam Okafor</b><small>Gets a request in his banking app</small></span><b class="am">${money(half)}</b></div>
    <label class="fld"><span>Note for Sam</span><input id="rnote" maxlength="60" value="${esc(x.name)}"></label>
    <p class="fine" style="margin:12px 0 16px">Nothing changes in your account until Sam pays.</p>
    <button class="bt pri wide" data-dosplit>Send request for ${money(half)}</button>`);
  $('#sheet .pane').onclick = e => { if (e.target.closest('[data-dosplit]')) { S.reqs = [...(S.reqs || []), { id: uid('r'), tx: id, who: 'Sam Okafor', amt: half, what: $('#rnote').value.trim() || x.name }]; closeSheet(); commit(); Kit.toast(`Asked Sam for ${money(half)}.`); } };
};

/* ---------- joint account ---------- */
const JSTEPS = ['start', 'bills', 'split', 'review'];
Object.assign(V, {
  joint: a => {
    const s = st();
    if (jointOn(s) && (!a || ['start', 'bills', 'split', 'review'].includes(a))) {
      const B = jointBills(s), jp = jointPath(s), sp = s.joint.split;
      return `<section class="jv"><div class="hero"><img src="img/flat.webp" alt="A brick block of flats with balconies" style="object-position:50% 40%"><span class="pcap"><b>Flat 3B, joint account</b><span>Rosa Hale and Sam Okafor</span></span></div>
        <div><div class="gl pnl"><span class="lab">In the joint account</span><b class="big dk">${money(jp[0].b)}</b>
          <p class="sub">Both shares arrive tomorrow, ${money(jointTotal(s))} in all. Each bill then leaves on its usual date.</p>
          <div class="cmp"><div><small>You pay in</small><b>${money(myShare(s))}</b><small>${Math.round(sp * 100)}%</small></div><div><small>Sam pays in</small><b>${money(jointTotal(s) - myShare(s))}</b><small>${100 - Math.round(sp * 100)}%</small></div></div>
          <div class="acts"><a class="bt" href="#joint/split">Change the split</a><button class="bt warnb" data-jclose>Close joint account</button></div></div>
        <h2 class="h2s">Bills it pays</h2><div class="gl pnl"><ul class="list">${B.map(e => billRow(e, s)).join('')}</ul></div>
        <p class="fine" style="margin-top:12px">Your free to spend is now ${money(freeToSpend(s))}, because only your share leaves your account.</p></div></section>`;
    }
    const d = s.jd || { bills: EVENTS.filter(e => e.share).map(e => e.id), split: .5 }, step = JSTEPS.includes(a) ? a : 'start', n = JSTEPS.indexOf(step);
    if (!S.jd) S.jd = d;
    const bar = `<div class="steps" aria-label="Step ${n + 1} of 4">${JSTEPS.map((x, i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>`;
    const back = n ? `<a class="bkl" href="#joint/${JSTEPS[n - 1]}">${ic('back', 'i sm')}Back</a>` : `<a class="bkl" href="#home">${ic('back', 'i sm')}Home</a>`;
    let body = '';
    if (step === 'start') body = `<h1 class="ttl">Share the bills with Sam</h1><p class="sub" style="margin:10px 0 16px">A joint account pays the bills you share. You each pay your part in once a month, so you stop covering Sam’s half and waiting for it back.</p>
      <div class="who2"><span class="av2">SO</span><span><b>Sam Okafor</b><small>Your saved payee, account ending 2265</small></span></div>
      <p class="fine" style="margin:14px 0 18px">Sam gets an invite in his own banking app and has to accept. In this concept he accepts straight away.</p>
      <a class="bt pri wide" href="#joint/bills">Choose the bills ${ic('chev', 'i sm')}</a>`;
    if (step === 'bills') body = `<h1 class="ttl">Which bills move?</h1><p class="sub" style="margin:10px 0 16px">These leave the joint account instead of yours, on the same dates.</p>
      <div class="pick">${EVENTS.filter(e => e.share).map(e => `<label class="pk"><input type="checkbox" data-jb="${e.id}"${d.bills.includes(e.id) ? ' checked' : ''}><span class="dot">${ic(e.ic)}</span><span class="nm"><b>${esc(e.name)}</b><small>${esc(e.who)}, the ${e.day}th</small></span><span class="am">${money(-e.amt, false)}</span></label>`).join('')}</div>
      <p class="effect" data-jt></p><a class="bt pri wide" href="#joint/split" data-jnext>Set the split ${ic('chev', 'i sm')}</a>`;
    if (step === 'split') body = `<h1 class="ttl">How do you split it?</h1><p class="sub" style="margin:10px 0 16px">Half each is the usual. Some people split it by what they earn.</p>
      <div class="split"><div class="ends"><span>You<b data-jy></b></span><span style="text-align:right">Sam<b data-js></b></span></div><input type="range" id="jsplit" min="30" max="70" step="5" value="${Math.round(d.split * 100)}" aria-label="Your share in percent"></div>
      <div class="chips" style="margin:6px 0 18px">${[50, 60, 40].map(v => `<button class="chip" data-jq="${v}">${v === 50 ? 'Half each' : `${v}% you`}</button>`).join('')}</div>
      <a class="bt pri wide" href="#joint/review">Check what changes ${ic('chev', 'i sm')}</a>`;
    if (step === 'review') {
      const after = { ...s, joint: { on: true, bills: d.bills, split: d.split } }, mine = myShare(after), rent = d.bills.includes('rent');
      body = `<h1 class="ttl">What changes</h1>
        <div class="cmp"><div><small>Free to spend now</small><b>${money(freeToSpend(s), false)}</b></div><div class="now"><small>With the joint account</small><b>${money(freeToSpend(after), false)}</b></div></div>
        <dl class="dl"><div><dt>Your share</dt><dd>${money(mine)}, tomorrow</dd></div><div><dt>Sam’s share</dt><dd>${money(jointTotal(after) - mine)}, tomorrow</dd></div><div><dt>Bills moving</dt><dd>${d.bills.length} of ${EVENTS.filter(e => e.share).length}</dd></div>
        ${rent ? `<div><dt>Sam’s rent transfer</dt><dd>Stops, rent is paid from the joint account</dd></div>` : ''}</dl>
        <p class="fine" style="margin-bottom:16px">Free to spend goes ${freeToSpend(after) >= freeToSpend(s) ? 'up' : 'down'} because you no longer pay the shared bills in full and wait for Sam’s part.</p>
        <button class="bt pri wide" data-jopen ${d.bills.length ? '' : 'disabled'}>Open the joint account</button>`;
    }
    return `<section class="jv"><div class="hero"><img src="img/flat.webp" alt="A brick block of flats with balconies" style="object-position:50% 40%"><span class="pcap"><b>Flat 3B</b><span>Rosa Hale and Sam Okafor</span></span></div>
      <div>${back}${bar}<div class="gl pnl">${body}</div></div></section>`;
  },
});
const jUpd = () => {
  const d = S.jd; if (!d) return;
  const t = $('[data-jt]'); if (t) { const tot = jointTotal(S, d.bills); t.innerHTML = d.bills.length ? `Shared bills: <b>${money(tot)}</b> a month` : 'Pick at least one bill.'; const n = $('[data-jnext]'); n.classList.toggle('dis', !d.bills.length); n.style.pointerEvents = d.bills.length ? '' : 'none'; n.style.opacity = d.bills.length ? '' : '.4'; }
  const r = $('#jsplit'); if (r) { const tot = jointTotal(S, d.bills), m = Math.round(tot * d.split * 100) / 100; $('[data-jy]').textContent = `${money(m)}, ${Math.round(d.split * 100)}%`; $('[data-js]').textContent = `${money(tot - m)}, ${100 - Math.round(d.split * 100)}%`; }
};

/* ---------- sending abroad ---------- */
Object.assign(V, {
  abroad: a => {
    const s = st(), f = s.ab || {}, r = ABROAD.find(x => x.id === f.to), step = a || 'who';
    if (step === 'who' || !r || (step === 'review' && !(f.gbp > 0))) return `<section class="payv"><h1 class="ttl">Pay someone</h1>
      <div class="seg" role="tablist"><a href="#pay" role="tab" aria-selected="false">In the UK</a><a class="on" href="#abroad" role="tab" aria-selected="true">Abroad</a></div>
      <div class="gl pnl"><ul class="list">${ABROAD.map(x => `<li><button class="ac tap" data-abto="${x.id}"><span class="av2">${initials(x.name)}</span><span class="nm"><b>${esc(x.name)}</b><small>${esc(x.where)}, ${x.cur}</small></span>${ic('chev', 'i sm')}</button></li>`).join('')}</ul></div>
      <p class="fine" style="margin-top:12px">The fee is 0.45%, at least 60p, and you see it before you send. ${FX_AT}.</p>${sendsList(s)}</section>`;
    const fx = FX[r.cur];
    if (step === 'amt') return `<section class="payv"><a class="bkl" href="#abroad">${ic('back', 'i sm')}Abroad</a><h1 class="ttl">How much to ${esc(r.name.split(' ')[0])}?</h1>
      <form class="gl pnl" data-abf><label class="amt"><span>£</span><input id="gbp" inputmode="decimal" autocomplete="off" placeholder="0.00" value="${f.gbp || ''}" aria-label="Amount in pounds"></label>
      <div class="qt" style="padding:6px 0 0"><dl class="dl" data-q></dl></div>
      <p class="effect" data-abe></p>
      <button class="bt pri wide" data-abnext>Review ${ic('chev', 'i sm')}</button></form>
      <p class="fine" style="margin-top:12px">${FX_AT}. ${esc(r.name.split(' ')[0])} gets ${fx.name}, ${fx.arrive}.</p></section>`;
    const qu = quote(f.gbp, r.cur), after = { ...s, today: [...(s.today || []), { amt: -qu.total }] }, lo = lowest(after);
    return `<section class="payv"><a class="bkl" href="#abroad/amt">${ic('back', 'i sm')}Amount</a><h1 class="ttl">Send ${fxm(qu.out, qu.sym)}?</h1>
      <div class="gl pnl"><dl class="dl" style="margin-top:0"><div><dt>To</dt><dd>${esc(r.name)}, ${esc(r.end)}</dd></div><div><dt>${esc(r.name.split(' ')[0])} gets</dt><dd>${fxm(qu.out, qu.sym)}</dd></div>
      <div><dt>Rate</dt><dd>£1 = ${qu.sym}${qu.rate.toFixed(4)}</dd></div><div><dt>Fee</dt><dd>${money(qu.fee)}</dd></div><div class="tot"><dt>Leaves your account</dt><dd>${money(qu.total)}</dd></div>
      <div><dt>Arrives</dt><dd>${esc(qu.arrive)}</dd></div><div><dt>Free to spend</dt><dd>${money(freeToSpend(s))} → <b>${money(Math.max(0, lo.b))}</b></dd></div></dl>
      ${lo.b < 0 ? `<div class="res warn">${ic('alert')}<div><b>Your bills won’t fit</b><p>After this, you’d be ${money(-lo.b)} short at the end of ${dlabel(lo.d)}.</p></div></div>` : ''}
      <p class="fine" style="margin:14px 0">You can stop it for ${CANCEL_S} seconds after sending.</p>
      <button class="bt pri wide" data-absend>${ic('send')}Send ${money(qu.total)}</button></div></section>`;
  },

  /* ---------- replacing a card ---------- */
  replace: a => {
    const s = st(), w = s.rw || '', step = a || 'why';
    if (s.repl && step !== 'done') return V.card();
    if (step === 'why' || !w) return `<section class="payv"><a class="bkl" href="#card">${ic('back', 'i sm')}Card</a><h1 class="ttl">What happened to your card?</h1>
      <div class="opts">${[['lost', 'I’ve lost it'], ['stolen', 'It was stolen'], ['damaged', 'It’s damaged or doesn’t work']].map(([k, t]) => `<button class="opt" data-rw="${k}">${ic(k === 'damaged' ? 'card' : 'alert')}${t}${ic('chev', 'i sm')}</button>`).join('')}</div>
      <p class="fine" style="margin-top:14px">Think it’s just misplaced? <button class="lk" data-frzq style="text-decoration:underline">Freeze it instead</button> and unfreeze it when it turns up.</p></section>`;
    if (step === 'confirm') { const keep = w === 'damaged'; return `<section class="payv"><a class="bkl" href="#replace">${ic('back', 'i sm')}Back</a><h1 class="ttl">${keep ? 'Order a new card' : 'Cancel and replace'}</h1>
      <div class="gl pnl"><dl class="dl" style="margin-top:0">
        <div><dt>Card ending 2209</dt><dd>${keep ? 'Keeps working until the new one arrives' : 'Cancelled as soon as you confirm'}</dd></div>
        <div><dt>New card</dt><dd>${keep ? 'Same number' : 'New number'}, by Tue 8 Dec</dd></div>
        <div><dt>Sent to</dt><dd>Flat 3B, the address we hold</dd></div>
        <div><dt>Until then</dt><dd>Your virtual card works online</dd></div></dl>
        ${keep ? '' : `<p class="fine" style="margin-bottom:14px">Companies that charge this card, like Reel and Tonal music, will need the new number.</p>`}
        <button class="bt pri wide" data-rdo>${keep ? 'Order new card' : 'Cancel card and order a new one'}</button></div></section>`; }
    return `<section class="payv sentv"><div class="gl pnl"><div class="ring stopped" style="--left:0">${ic('check', 'i big')}</div><h1 class="ttl">New card ordered</h1>
      <p class="sub" style="margin-top:8px">${s.repl?.keep ? 'Keep using your current card until it arrives' : 'Your old card is cancelled'}. The new one arrives by Tue 8 Dec.</p><a class="bt pri wide" href="#card">Back to card</a></div></section>`;
  },
});

/* ---------- help, cases and disputes ---------- */
const statusTxt = c => ({ new: 'With our team. Opened today', ask: 'We asked you a question', replied: 'With our team. You replied', refunded: 'Money back while we check', closed: 'Closed' })[c.status] || 'Open';
const FAQ = [
  ['What is free to spend?', 'Your balance, minus every bill still to come before payday. Money in pots is left out. It’s the lowest your account will get before you’re paid, so you can spend up to it without a bill bouncing.'],
  ['Why does a bill have a lock?', 'Some dates are set by someone else, like rent or council tax. Others, like your phone or energy, can be asked to move. Ebb asks the company for you.'],
  ['How does the joint account work?', 'You and Sam each pay a share in once a month. The shared bills leave from there, so neither of you covers the other and waits to be paid back.'],
  ['What does sending abroad cost?', `0.45% of the amount, at least 60p, at the rate shown before you send. ${FX_AT}.`],
  ['I don’t recognise a payment', 'Open the payment in Activity and choose “I don’t recognise this payment”. You can freeze your card at the same time.'],
  ['Someone is asking me to move money', 'Stop. Ebb will never ask you to move money to keep it safe. Hang up, and call us using the number on the back of your card.'],
];
Object.assign(V, {
  help: () => {
    const s = st(), cs = (s.cases || []).slice().reverse();
    return `<section class="hv"><h1 class="ttl" style="margin-top:8px">Help</h1>
      ${cs.length ? `<div class="gl pnl"><div class="hd"><h2>Your cases</h2></div><ul class="list">${cs.map(c => `<li><a class="ac tap" href="#case/${c.id}"><span class="dot">${ic('flag')}</span><span class="nm"><b>${esc(c.title)}</b><small>${esc(c.id)}, ${esc(statusTxt(c))}</small></span>${ic('chev', 'i sm')}</a></li>`).join('')}</ul></div>` : ''}
      <div class="res stop">${ic('alert')}<div><b>Being rushed to move money?</b><p>That’s how scams work. Ebb will never ask you to move money to keep it safe. Freeze your card if you’re unsure.</p><button class="bt sm" data-frzq style="margin-top:10px">${ic('snow', 'i sm')}Freeze card</button></div></div>
      <div class="gl pnl faq"><div class="hd"><h2>Common questions</h2></div>${FAQ.map(([qq, a]) => `<details><summary>${esc(qq)}${ic('chev', 'i sm')}</summary><p>${esc(a)}</p></details>`).join('')}</div>
      <div class="gl pnl"><div class="hd"><h2>Write to us</h2></div><p class="fine" style="margin-bottom:12px">A person on the team reads it and replies here.</p><button class="bt" data-write>${ic('chat', 'i sm')}Start a message</button></div>
    </section>`;
  },

  case: a => {
    const s = st(), c = (s.cases || []).find(x => x.id === a);
    if (!c) return V.help();
    const steps = [['Opened', c.log[0]?.at], ['With our team', ['new', 'ask', 'replied', 'refunded', 'closed'].includes(c.status) ? 'Now' : ''], ['Decision', ['refunded', 'closed'].includes(c.status) ? 'Today' : '']];
    const on = c.status === 'refunded' || c.status === 'closed' ? 2 : 1;
    return `<section class="hv"><a class="bkl" href="#help">${ic('back', 'i sm')}Help</a>
      <div class="gl pnl"><span class="lab">${esc(c.id)}</span><h1 class="ttl" style="font-size:clamp(26px,5vw,34px);margin:4px 0 6px">${esc(c.title)}</h1>
        ${c.tx ? `<p class="sub">${esc(c.name)}, ${money(c.amt)}, ${esc(c.when)}</p>` : ''}
        <ol class="tl" style="margin-top:18px">${steps.map(([t, at], i) => `<li class="${i <= on ? 'on' : ''}"><b>${t}</b>${at ? `<small>${esc(at)}</small>` : ''}</li>`).join('')}</ol>
        ${c.status === 'refunded' ? `<div class="res ok">${ic('check')}<div><b>${money(c.amt)} is back in your account</b><p>We refunded it while we check with the shop. If the shop shows you made the payment, we’ll tell you before anything changes.</p></div></div>` : ''}
        ${c.status === 'closed' ? `<div class="res">${ic('doc')}<div><b>Closed</b><p>${esc(c.reason || '')}</p></div></div>` : ''}
        ${(c.msgs || []).map(m => `<div class="msg${m.me ? ' me' : ''}"><small>${m.me ? 'You' : 'Ebb support'}, ${esc(m.at)}</small>${esc(m.t)}</div>`).join('')}
        ${c.status === 'ask' ? `<label class="fld"><span>Your reply</span><textarea id="rep" placeholder="Write your answer"></textarea></label><button class="bt pri" data-reply="${c.id}" style="margin-top:10px">Send reply</button>` : ''}
      </div>
      <p class="fine">This is a concept. <a class="lk" href="#desk/${c.id}" style="text-decoration:underline">See this case as the support team</a> to answer it.</p></section>`;
  },

  dispute: a => {
    const [txid, step0] = (a || '').split('/'), s = st(), x = allTx(s).find(y => y.id === txid);
    if (!x) return V.act('');
    if (disputeOf(x.id)) return V.tx(x.id);
    const d = s.dsp && s.dsp.tx === txid ? s.dsp : { tx: txid }, step = step0 || 'card';
    if (!s.dsp || s.dsp.tx !== txid) S.dsp = d;
    const n = ['card', 'what', 'more', 'review'].indexOf(step), bar = `<div class="steps">${[0, 1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>`;
    const head = `<a class="bkl" href="${n ? `#dispute/${txid}/${['card', 'what', 'more'][n - 1]}` : `#tx/${txid}`}">${ic('back', 'i sm')}Back</a>${bar}<div class="who2" style="margin:0 0 16px"><span class="av2">${esc(x.name.replace(/[^A-Za-z]/g, '').charAt(0))}</span><span><b>${esc(x.name)}</b><small>${dlabel(x.d, x.m)} at ${esc(x.t)}</small></span><b class="am">${money(-x.amt)}</b></div>`;
    let body = '';
    if (step === 'card') body = `<h1 class="ttl" style="font-size:clamp(26px,5vw,34px)">Do you still have your card?</h1>
      <div class="opts">${[['yes', 'Yes, it’s with me'], ['no', 'No, I can’t find it']].map(([k, t]) => `<button class="opt" data-dcard="${k}" aria-pressed="${d.card === k}">${t}${ic('chev', 'i sm')}</button>`).join('')}</div>
      ${d.card === 'no' ? `<div class="res warn">${ic('snow')}<div><b>${S.card.frozen ? 'Your card is frozen' : 'Freeze your card now?'}</b><p>${S.card.frozen ? 'No new card payments will go through.' : 'It stops new payments straight away. You can replace it afterwards.'}</p>${S.card.frozen ? '' : `<button class="bt sm" data-dfreeze style="margin-top:10px">Freeze card</button>`}</div></div>` : ''}
      ${d.card ? `<a class="bt pri wide" href="#dispute/${txid}/what" style="margin-top:16px">Next ${ic('chev', 'i sm')}</a>` : ''}`;
    if (step === 'what') body = `<h1 class="ttl" style="font-size:clamp(26px,5vw,34px)">What’s wrong with it?</h1>
      <div class="opts">${WHAT.map(([k, t]) => `<button class="opt" data-dwhat="${k}" aria-pressed="${d.what === k}">${t}${d.what === k ? ic('check') : ''}</button>`).join('')}</div>
      ${d.what ? `<a class="bt pri wide" href="#dispute/${txid}/more" style="margin-top:16px">Next ${ic('chev', 'i sm')}</a>` : ''}`;
    if (step === 'more') body = `<h1 class="ttl" style="font-size:clamp(26px,5vw,34px)">Anything else we should know?</h1>
      <label class="fld"><span>Optional</span><textarea id="dmore" placeholder="For example: I was asleep, or I’ve never shopped there">${esc(d.more || '')}</textarea></label>
      <a class="bt pri wide" href="#dispute/${txid}/review" data-dsave style="margin-top:16px">Check and send ${ic('chev', 'i sm')}</a>`;
    if (step === 'review') body = `<h1 class="ttl" style="font-size:clamp(26px,5vw,34px)">Send this to our team?</h1>
      <dl class="dl"><div><dt>Payment</dt><dd>${esc(x.name)}, ${money(-x.amt)}</dd></div><div><dt>Your card</dt><dd>${d.card === 'no' ? 'Missing' : 'With you'}${S.card.frozen ? ', frozen' : ''}</dd></div>
      <div><dt>What’s wrong</dt><dd>${esc((WHAT.find(w => w[0] === d.what) || [, 'Not said'])[1])}</dd></div>${d.more ? `<div><dt>You added</dt><dd>${esc(d.more)}</dd></div>` : ''}</dl>
      <p class="fine" style="margin-bottom:16px">A person on the team reads it. You can follow it in Help, and we may ask you a question there.</p>
      <button class="bt pri wide" data-dsend ${d.card && d.what ? '' : 'disabled'}>Send to Ebb</button>`;
    return `<section class="hv">${head}<div class="gl pnl">${body}</div></section>`;
  },
});
const WHAT = [['unknown', 'I’ve never heard of this shop'], ['twice', 'I was charged more than once'], ['item', 'I paid but nothing arrived'], ['amount', 'The amount is wrong']];

/* ---------- support desk: the second role ---------- */
const deskCases = s => [...(s.cases || []).slice().reverse().map(c => ({ ...c, who: 'Rosa Hale', what: c.title, since: 'Just now', mine: true })), ...CASES.map(c => ({ ...c, status: (s.desk || {})[c.id] || (c.kind === 'item' ? 'ask' : 'new') }))];
const deskSt = c => c.status === 'refunded' || c.status === 'closed' ? ['done', c.status === 'refunded' ? 'Refunded' : 'Closed'] : c.status === 'ask' ? ['', 'Waiting'] : c.status === 'replied' ? ['new', 'Reply in'] : ['new', 'New'];
Object.assign(V, {
  desk: a => {
    const s = st(), L = deskCases(s), c = L.find(x => x.id === a) || L[0];
    const open = L.filter(x => !['refunded', 'closed'].includes(x.status)).length;
    let detail = '';
    if (c) {
      const tx = c.tx ? allTx(s).find(y => y.id === c.tx) : null;
      const signals = c.mine && tx ? [
        tx.odd ? 'First payment Rosa has made to this shop.' : 'Rosa has paid this shop before.',
        `Paid online at ${tx.t}. None of Rosa’s other payments since 1 Nov were made between midnight and 6am.`,
        `Card ${c.card === 'no' ? 'is missing' : 'is with Rosa'}${s.card.frozen ? ', and she froze it' : ''}.`,
      ] : [c.note];
      detail = `<article class="dcase"><p class="meta" style="margin:0 0 2px">${esc(c.id)}</p><h1>${esc(c.what)}</h1><p class="meta">${esc(c.who)}, ${money(c.amt)}, ${c.mine ? 'reported just now' : 'waiting ' + esc(c.since)}</p>
        ${tx ? `<dl class="dl"><div><dt>Payment</dt><dd>${esc(tx.name)}</dd></div><div><dt>When</dt><dd>${dlabel(tx.d, tx.m)}, ${esc(tx.t)}</dd></div><div><dt>How</dt><dd>${howTxt(tx)}, card ending 2209</dd></div><div><dt>Customer says</dt><dd>${esc((WHAT.find(w => w[0] === c.what2) || [, ''])[1])}</dd></div></dl>` : ''}
        <h2 style="font-size:15px;margin-top:16px">What we can see</h2><ul class="sig">${signals.map(t => `<li>${ic('chev', 'i sm')}<span>${esc(t)}</span></li>`).join('')}</ul>
        ${c.more ? `<div class="msg"><small>${esc(c.who.split(' ')[0])} added</small>${esc(c.more)}</div>` : ''}
        ${(c.msgs || []).map(m => `<div class="msg"><small>${m.me ? esc(c.who.split(' ')[0]) : 'You'}, ${esc(m.at)}</small>${esc(m.t)}</div>`).join('')}
        ${['refunded', 'closed'].includes(c.status) ? `<div class="dnote">${c.status === 'refunded' ? `Refunded ${money(c.amt)} while we check.` : 'Closed.'} ${c.mine ? 'Rosa sees it in her app now.' : ''}</div>${c.mine ? `<div class="dacts"><a class="bt pri" href="#case/${c.id}">Switch to Rosa’s app</a></div>` : ''}`
        : `<div id="dform"></div><div class="dacts"><button class="bt pri" data-dk="refund" data-id="${c.id}">Refund while we check</button><button class="bt" data-dk="ask" data-id="${c.id}">Ask a question</button><button class="bt dng" data-dk="close" data-id="${c.id}">Close, no refund</button></div>`}
      </article>`;
    }
    return `<div class="dsk"><header class="dtop"><span class="logo"><span class="mk" aria-hidden="true"><i></i><i></i><i></i></span>ebb</span><span class="role">Support desk<span class="dsm">, sample second role</span></span><a class="bt sm" href="#home">Switch to Rosa’s app</a></header>
      <div class="dgrid"><section class="dq"><h2>Cases <span>${open} open</span></h2>${L.map(x => { const [k, t] = deskSt(x); return `<a class="dr${c && x.id === c.id ? ' on' : ''}" href="#desk/${x.id}"><b>${esc(x.who)}</b><span class="st ${k}">${t}</span><small>${esc(x.what)}, ${money(x.amt)}</small></a>`; }).join('')}</section>${detail}</div></div>`;
  },
});

const deskAct = (kind, id) => {
  const f = $('#dform'), mine = (S.cases || []).find(x => x.id === id);
  if (kind === 'refund') return deskDone(id, 'refunded');
  f.innerHTML = `<label class="fld"><span>${kind === 'ask' ? 'Your question for the customer' : 'Why it’s closed (the customer sees this)'}</span><textarea id="dtext">${kind === 'ask' ? (mine ? 'Did you sign up for a free trial or a new app around 1 or 2 December?' : 'Could you send the order confirmation?') : 'The shop sent proof that the item was delivered to your address.'}</textarea></label><button class="bt pri" data-dsend2="${kind}" data-id="${id}" style="margin-top:10px">${kind === 'ask' ? 'Send question' : 'Close case'}</button>`;
  $('#dtext').focus();
};
const deskDone = (id, status, text) => {
  const c = (S.cases || []).find(x => x.id === id), at = 'Today, ' + nowT();
  if (!c) { S.desk = { ...(S.desk || {}), [id]: status }; commit(); return Kit.toast(`Case ${id} updated.`); }
  c.status = status;
  if (status === 'refunded') { addToday({ amt: c.amt, name: `Refund while we check, ${c.name}`, cat: c.cat || 'shopping', how: 'refund' }); note(`Your dispute: ${money(c.amt)} is back while we check.`, '#case/' + id); }
  if (status === 'ask') { c.msgs = [...(c.msgs || []), { t: text, at }]; note('Ebb support asked you a question about your dispute.', '#case/' + id); }
  if (status === 'closed') { c.reason = text; note('Your dispute has a decision.', '#case/' + id); }
  commit(); Kit.toast(status === 'refunded' ? `Refunded ${money(c.amt)} to Rosa.` : status === 'ask' ? 'Question sent to Rosa.' : 'Case closed.');
};

/* ---------- menu, clicks and inputs for part 2 ---------- */
const menu = () => {
  const m = $('#menu'), b = $('#avb'), cs = (S.cases || []).length;
  m.innerHTML = `<a href="#help">${ic('help')}<span>Help${cs ? `<small>${cs} case${cs > 1 ? 's' : ''}</small>` : '<small>Questions and contact</small>'}</span></a>
    <a href="#joint">${ic('users')}<span>Flat 3B<small>${jointOn(S) ? 'Joint account with Sam' : 'Set up a joint account'}</small></span></a>
    <a href="#desk">${ic('desk')}<span>Support desk<small>Sample second role</small></span></a><hr>
    <button data-intro>${ic('play')}<span>Show the introduction</span></button>
    <button data-restart>${ic('redo')}<span>Start the sample again<small>Clears what you changed</small></span></button>`;
};
const menuOpen = on => { const m = $('#menu'), b = $('#avb'); if (on) menu(); m.hidden = !on; b.setAttribute('aria-expanded', on); };
document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('#avb')) return menuOpen($('#menu').hidden);
  if (!t.closest('#menu')) menuOpen(false); else if (t.closest('a,button')) setTimeout(() => menuOpen(false));
  if (t.closest('[data-intro]')) { try { sessionStorage.removeItem('ebb-open') } catch (er) { } location.hash = ''; return location.reload(); }
  if (t.closest('[data-restart]')) { try { sessionStorage.removeItem(KEY) } catch (er) { } location.hash = '#home'; return location.reload(); }
  const sn = t.closest('[data-seen]'); if (sn) { const n = (S.notes || []).find(x => x.id === sn.dataset.seen); if (n) { n.seen = true; Kit.save(); } }
  const bd = t.closest('[data-bud]'); if (bd) return budSheet(bd.dataset.bud);
  const cx = t.closest('[data-catx]'); if (cx) return catSheet(cx.dataset.catx);
  const sx = t.closest('[data-splitx]'); if (sx) return splitSheet(sx.dataset.splitx);
  // joint
  const jq = t.closest('[data-jq]'); if (jq) { S.jd.split = +jq.dataset.jq / 100; $('#jsplit').value = jq.dataset.jq; Kit.save(); return jUpd(); }
  if (t.closest('[data-jopen]')) { const d = S.jd; S.joint = { on: true, bills: d.bills.slice(), split: d.split }; S.moved = Object.fromEntries(Object.entries(S.moved || {}).filter(([k]) => !d.bills.includes(k))); note('Sam accepted. Flat 3B is open, and your free to spend has changed.', '#joint'); commit(); return Kit.go('joint'); }
  if (t.closest('[data-jclose]')) return openSheet(`<h2 id="sh-t">Close Flat 3B?</h2><p class="sm2">The shared bills go back to your everyday account, and Sam’s rent transfer starts again. Sam has to agree in his app.</p><button class="bt pri wide" data-jclose2>Close joint account</button>`);
  if (t.closest('[data-jclose2]')) { S.joint = { on: false, bills: [], split: .5 }; closeSheet(); commit(); Kit.go('home'); return Kit.toast('Flat 3B is closed. Your bills are back in your account.'); }
  // abroad
  const ab = t.closest('[data-abto]'); if (ab) { Kit.set({ ab: { to: ab.dataset.abto } }, false); return Kit.go('abroad/amt'); }
  if (t.closest('[data-absend]')) {
    const f = S.ab || {}, r = ABROAD.find(x => x.id === f.to); if (!r || !(f.gbp > 0)) return Kit.go('abroad');
    const qu = quote(f.gbp, r.cur), id = uid('s');
    addToday({ id, amt: -qu.total, name: `To ${r.name}, ${r.cur}`, cat: 'transfers', how: 'out' });
    S.sends = [...(S.sends || []), { id, to: r.name, amt: qu.gbp, fee: qu.fee, fx: fxm(qu.out, qu.sym), arrive: qu.arrive, t0: Date.now(), t: nowT(), st: 'sent' }];
    Kit.set({ ab: {} }, false); return Kit.go('sent/' + id);
  }
  // card replacement and quick freeze
  const rw = t.closest('[data-rw]'); if (rw) { Kit.set({ rw: rw.dataset.rw }, false); return Kit.go('replace/confirm'); }
  if (t.closest('[data-rdo]')) { const keep = S.rw === 'damaged'; S.repl = { why: S.rw, end: keep ? '2209' : '5816', by: 'Tue 8 Dec', keep }; if (!keep) S.card = { ...S.card, frozen: false }; commit(); return Kit.go('replace/done'); }
  if (t.closest('[data-frzq]')) { S.card = { ...S.card, frozen: true }; commit(); return Kit.toast('Card frozen. Unfreeze it on the Card screen.'); }
  // help and disputes
  if (t.closest('[data-write]')) return openSheet(`<h2 id="sh-t">Write to us</h2><label class="fld"><span>What can we help with?</span><textarea id="wmsg"></textarea></label><button class="bt pri wide" data-wsend style="margin-top:12px">Send</button>`);
  if (t.closest('[data-wsend]')) { const v = $('#wmsg').value.trim(); if (!v) return $('#wmsg').focus(); const id = 'EB-' + (30418 + (S.cases || []).length); S.cases = [...(S.cases || []), { id, title: 'Message to Ebb', status: 'new', more: v, amt: 0, log: [{ at: 'Today, ' + nowT() }], msgs: [{ me: true, t: v, at: 'Today, ' + nowT() }] }]; closeSheet(); commit(); return Kit.go('case/' + id); }
  const dc = t.closest('[data-dcard]'); if (dc) { S.dsp.card = dc.dataset.dcard; Kit.save(); return refresh(); }
  if (t.closest('[data-dfreeze]')) { S.card = { ...S.card, frozen: true }; commit(); return Kit.toast('Card frozen. No new card payments will go through.'); }
  const dw = t.closest('[data-dwhat]'); if (dw) { S.dsp.what = dw.dataset.dwhat; Kit.save(); return refresh(); }
  if (t.closest('[data-dsave]')) { S.dsp.more = ($('#dmore')?.value || '').trim(); Kit.save(); }
  if (t.closest('[data-dsend]')) {
    const d = S.dsp, x = allTx(S).find(y => y.id === d.tx); if (!x || !d.card || !d.what) return;
    const id = 'EB-' + (30418 + (S.cases || []).length);
    S.cases = [...(S.cases || []), { id, tx: x.id, name: x.name, amt: -x.amt, cat: x.cat, when: `${dlabel(x.d, x.m)} at ${x.t}`, title: 'Payment you don’t recognise', what2: d.what, card: d.card, more: d.more || '', status: 'new', log: [{ at: 'Today, ' + nowT() }], msgs: [] }];
    S.dsp = null; commit(); Kit.toast(`Sent. Your case is ${id}.`); return Kit.go('case/' + id);
  }
  const rp = t.closest('[data-reply]'); if (rp) { const v = $('#rep').value.trim(); if (!v) return $('#rep').focus(); const c = S.cases.find(x => x.id === rp.dataset.reply); c.msgs = [...(c.msgs || []), { me: true, t: v, at: 'Today, ' + nowT() }]; c.status = 'replied'; commit(); return Kit.toast('Reply sent.'); }
  // desk
  const dk = t.closest('[data-dk]'); if (dk) return deskAct(dk.dataset.dk, dk.dataset.id);
  const d2 = t.closest('[data-dsend2]'); if (d2) { const v = $('#dtext').value.trim(); if (!v) return $('#dtext').focus(); return deskDone(d2.dataset.id, d2.dataset.dsend2 === 'ask' ? 'ask' : 'closed', v); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') menuOpen(false); });
document.addEventListener('input', e => {
  if (e.target.id === 'q') { q = e.target.value; const l = $('#lst'); if (l) l.innerHTML = listHTML(CATS[location.hash.split('/')[1]?.split('!')[0]] ? location.hash.split('/')[1].split('!')[0] : ''); }
  if (e.target.id === 'jsplit') { S.jd.split = +e.target.value / 100; Kit.save(); jUpd(); }
  if (e.target.id === 'dmore' && S.dsp) { S.dsp.more = e.target.value; Kit.save(); }
});
document.addEventListener('change', e => {
  const jb = e.target.closest('[data-jb]'); if (jb) { const id = jb.dataset.jb, b = new Set(S.jd.bills); jb.checked ? b.add(id) : b.delete(id); S.jd.bills = EVENTS.filter(x => b.has(x.id)).map(x => x.id); Kit.save(); jUpd(); }
});

Object.assign(M, {
  act: after, tx: after, help: after, case: after, dispute: after, replace: after,
  desk: () => { after(); scrollTo(0, 0); },
  joint: () => { after(); jUpd(); },
  abroad: a => {
    after();
    const f = $('[data-abf]'); if (!f) return;
    const r = ABROAD.find(x => x.id === S.ab.to), inp = $('#gbp'), btn = $('[data-abnext]');
    const upd = () => {
      const v = Math.round(parseFloat((inp.value || '').replace(/[^\d.]/g, '')) * 100) / 100 || 0, qu = quote(v, r.cur), bal = balanceNow(S);
      const lo = lowest({ ...S, today: [...(S.today || []), { amt: -qu.total }] });
      $('[data-q]').innerHTML = `<div><dt>${esc(r.name.split(' ')[0])} gets</dt><dd><b>${fxm(qu.out, qu.sym)}</b></dd></div><div><dt>Fee</dt><dd>${money(qu.fee)}</dd></div><div class="tot"><dt>Leaves your account</dt><dd>${money(qu.total)}</dd></div>`;
      btn.disabled = !(v > 0 && qu.total <= bal);
      $('[data-abe]').innerHTML = !v ? `Free to spend is ${money(freeToSpend(S))}.` : qu.total > bal ? `${ic('alert', 'i sm')}That’s more than the ${money(bal)} in your account.` : lo.b < 0 ? `${ic('alert', 'i sm')}This leaves your bills ${money(-lo.b)} short on ${dlabel(lo.d)}.` : `Free to spend after this: <b>${money(lo.b)}</b>`;
    };
    inp.oninput = upd; upd();
    f.onsubmit = e => { e.preventDefault(); const v = Math.round(parseFloat(inp.value.replace(/[^\d.]/g, '')) * 100) / 100; if (!(v > 0)) return; Kit.set({ ab: { ...S.ab, gbp: v } }, false); Kit.go('abroad/review'); };
  },
});

/* ---------- start ---------- */
const KEY = 'ebb-2';
$('#app').animate = null; // Kit fades the page by default; Ebb moves it instead, because a fade switches the glass off
Kit.init({
  name: 'Ebb', key: KEY, start: 'home',
  titles: { home: 'Home', act: 'Activity', tx: 'Payment', plan: 'Plan to payday', pot: 'Pot', pay: 'Pay', abroad: 'Send abroad', sent: 'Sent', card: 'Card', replace: 'Replace card', joint: 'Joint account', help: 'Help', case: 'Case', dispute: 'Report a payment', desk: 'Support desk' },
  state: { moved: {}, today: [], pots: {}, sends: [], pay: {}, ab: {}, card: { frozen: false, online: 250, cash: 300 }, tries: {}, topups: {}, joint: { on: false, bills: [], split: .5 }, cases: [], notes: [], reqs: [], blocked: {}, budgets: {}, cats: {} },
  views: V, mount: M,
});

/* ---------- opening: shown once a session when Ebb opens with no address ----------
   The pots fan out like a hand, and the balance counts down, bill by bill, to what is free. Every number comes from the ledger. */
(() => {
  if (location.hash.length > 1) return;
  try { if (sessionStorage.getItem('ebb-open')) return } catch (e) { }
  const s = st(), calm = RM, app = $('#app'), now = balanceNow(s), lo = lowest(s), free = freeToSpend(s);
  const bills = upcoming(s).filter(e => e.day <= lo.d);
  const o = document.createElement('section'); o.className = 'eo'; o.setAttribute('aria-labelledby', 'eo-h');
  const words = 'Know what’s free before payday.'.split(' ');
  o.innerHTML = `<header class="eo-top"><span class="logo"><span class="mk" aria-hidden="true"><i></i><i></i><i></i></span>ebb</span><span class="eo-note">Concept, sample data</span></header>
  <div class="eo-body"><div class="eo-tx"><h1 id="eo-h">${words.map(w => `<span class="eo-w"><span>${w}</span></span>`).join(' ')}</h1>
    <p class="eo-p">Ebb is a bank account for people who are paid monthly and share a home. It takes the bills still to come off your balance first, so the number it leads with is money you can spend.</p>
    <button class="eo-go" type="button">Open Ebb${ic('chev', 'i sm')}</button></div>
  <div class="eo-st" aria-hidden="true"><div class="eo-hand">${POTS.map((p, i) => `<div class="eo-pot" style="--i:${i}"><img src="img/${p.img}.webp" alt="" style="object-position:${p.pos}" draggable="false"><span><b>${esc(p.name)}</b><em>${money(potSaved(s, p), false)}</em></span></div>`).join('')}
    <div class="eo-card"><span class="lab">In the account</span><b class="eo-big">${money(now)}</b><span class="eo-bill">&nbsp;</span>${spark(s, 300, 40, 'sg2')}<span class="eo-row"><span>Payday is Fri ${PAYDAY} Dec</span><span>Lowest ${dlabel(lo.d)}</span></span></div></div></div></div>`;
  document.body.append(o); app.inert = true; document.documentElement.classList.add('eo-on');
  const hand = $('.eo-hand', o), card = $('.eo-card', o), big = $('.eo-big', o), lab = $('.lab', card), bill = $('.eo-bill', card), go = $('.eo-go', o), line = $$('.spark path', card)[1];
  const E = 'cubic-bezier(.16,1,.3,1)', A = (el, k, ms, d = 0, e = E, fill = 'both') => el && el.animate(k, { duration: ms, delay: d, easing: e, fill });
  const T = [], wait = ms => new Promise(r => T.push(setTimeout(r, ms))); let live = true;
  const count = (from, to, ms) => new Promise(r => { const t0 = performance.now(); const f = t => { if (!live) return r(); const k = Math.min(1, (t - t0) / ms), e = 1 - (1 - k) ** 3; big.textContent = money(from + (to - from) * e); k < 1 ? requestAnimationFrame(f) : r() }; requestAnimationFrame(f) });
  const settle = () => { lab.textContent = 'Free to spend until payday'; big.textContent = money(free); bill.textContent = `About ${money(perDay(s), false)} a day for ${daysToPayday()} days`; };
  const play = async () => {
    if (calm) return settle();
    line.setAttribute('pathLength', 1); line.style.strokeDasharray = 1; A(line, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 2400, 1700, 'cubic-bezier(.45,0,.35,1)');
    await wait(1700); let b = now; lab.textContent = 'In the account, less the bills before payday';
    for (const e of bills) { if (!live) return; bill.textContent = `${e.name}, ${dlabel(e.day)}  ${money(e.amt)}`; A(bill, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 300, 0, E, 'none'); await count(b, b + e.amt, 520); b += e.amt; await wait(140) }
    if (!live) return; A(big, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-10px)' }], 220, 0, 'ease-in', 'none'); await wait(220); settle();
    A(big, [{ opacity: 0, transform: 'translateY(12px) scale(.96)' }, { opacity: 1, transform: 'none' }], 600, 0, E, 'none');
  };
  if (!calm) {
    $$('.eo-w > span', o).forEach((w, i) => A(w, [{ transform: 'translateY(108%)' }, { transform: 'none' }], 900, 100 + i * 70));
    A($('.eo-p', o), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], 700, 560);
    A(go, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], 700, 660);
    $$('.eo-pot', o).forEach((p, i) => A(p, [{ opacity: 0, transform: 'translateY(120px) rotate(0deg)' }, { opacity: 1, transform: 'translateY(0) rotate(0deg)', offset: .45 }, { opacity: 1, transform: 'rotate(var(--r))' }], 1500, 300 + i * 90, E, 'backwards'));
    A(card, [{ transform: 'translateY(90px) rotateX(30deg) scale(.9)' }, { transform: 'none' }], 1200, 700, E, 'backwards');
  }
  play();
  let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  const tick = () => { cx += (tx - cx) * .08; cy += (ty - cy) * .08; hand.style.transform = `rotateX(${(8 + cy).toFixed(2)}deg) rotateY(${(-10 + cx).toFixed(2)}deg)`; raf = Math.abs(tx - cx) + Math.abs(ty - cy) > .02 ? requestAnimationFrame(tick) : 0 };
  if (!calm) o.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; tx = (e.clientX / innerWidth - .5) * 16; ty = (.5 - e.clientY / innerHeight) * 10; if (!raf) raf = requestAnimationFrame(tick) });
  const open = () => {
    if (o.dataset.out) return; o.dataset.out = 1; live = false; T.forEach(clearTimeout); cancelAnimationFrame(raf);
    try { sessionStorage.setItem('ebb-open', 1) } catch (e) { }
    app.inert = false;
    const end = () => { document.removeEventListener('keydown', onEsc); o.remove(); document.documentElement.classList.remove('eo-on'); app.focus({ preventScroll: true }) };
    if (calm) return end();
    A($('.eo-body', o), [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-50px) scale(.97)', opacity: 0 }], 520, 0, 'cubic-bezier(.5,0,.75,0)');
    A(o, [{ clipPath: 'inset(0 0 0 0 round 0)' }, { clipPath: 'inset(0 0 100% 0 round 0 0 28px 28px)' }], 820, 240, 'cubic-bezier(.7,0,.2,1)').onfinish = end;
  };
  go.addEventListener('click', open);
  const onEsc = e => { if (e.key === 'Escape') open() }; document.addEventListener('keydown', onEsc);
  addEventListener('hashchange', () => { if (o.isConnected) open() }, { once: true });
})();
