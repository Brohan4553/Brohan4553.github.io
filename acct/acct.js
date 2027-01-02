/* Account: sign in with an emailed code, then orders and tracking, returns, help, saved pieces, addresses, cards and profile.
   Logic is shared; every store passes its own look (fonts, colours, its own button classes, layout) and its own words in window.ACCT.
   Everything lives in this browser. */
(() => {
  const C = window.ACCT; if (!C) return;
  const KEY = 'acct-' + C.id, DAY = 864e5, now = Date.now();
  const L = Object.assign({ orders: 'Orders', order: 'Order', ordersEmpty: 'Nothing ordered yet', shopHref: '#', shopWord: 'Start shopping', saved: 'Saved', item: 'piece', items: 'pieces' }, C.words || {});
  const cur = n => C.cur(n);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const dt = (t, o) => new Date(t).toLocaleDateString('en-GB', o || { day: 'numeric', month: 'short' });
  const dtl = t => dt(t, { weekday: 'short', day: 'numeric', month: 'short' });
  const I = {
    x: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    chev: '<svg class="ac-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg>',
    user: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4"/></svg>',
    box: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/></svg>',
    ret: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>',
    heart: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
    card: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18"/></svg>',
    help: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4.5 18.5V7A2.5 2.5 0 0 1 7 4.5h10A2.5 2.5 0 0 1 19.5 7v7a2.5 2.5 0 0 1-2.5 2.5H8z"/></svg>',
    gear: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/></svg>',
    star: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
    mail: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
  };

  /* ---------- state ---------- */
  const P = C.person;
  const fresh = email => {
    const mine = email === P.email;
    const it = C.items, o = (no, days, st, ix, extra) => Object.assign({ no: C.prefix + no, t: now - days * DAY, st, items: ix.map(([i, q, v]) => ({ i, q: q || 1, v: v || it[i].v || '' })), fee: 0, addr: 0, card: 0, carrier: C.carrier, trk: C.trkPrefix + (no * 7919 % 1e8).toString().padStart(8, '0') }, extra || {});
    return {
      email, first: mine ? P.first : '', last: mine ? P.last : '', phone: mine ? P.phone : '',
      prefs: { offers: false, sms: true },
      addrs: mine ? P.addrs.map((a, k) => Object.assign({ def: k === 0 }, a)) : [],
      cards: mine ? P.cards.map((c, k) => Object.assign({ def: k === 0 }, c)) : [],
      orders: mine ? [
        o(10492, 0.1, 'processing', [[0, 1], [3, 1]]),
        o(10461, 2, 'shipped', [[1, 1]]),
        o(10388, 9, 'delivered', [[2, 1], [5, 2]]),
        o(10214, 48, 'delivered', [[4, 1]])
      ] : [],
      rets: [], saved: mine ? [6, 7, 8].filter(i => it[i]) : [], msgs: [], extra: C.extraSeed ? JSON.parse(JSON.stringify(C.extraSeed)) : {}
    };
  };
  let S = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { return {} } })();
  S.users ??= {}; S.cur ??= null; S.known ??= [];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) { } };
  const U = () => S.cur && S.users[S.cur];
  const allO = u => [...(C.ext ? C.ext() : []), ...u.orders];
  const STAGES = ['Ordered', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'];
  const stage = o => o.st === 'cancelled' ? -1 : o.st === 'processing' ? (now - o.t > DAY / 3 ? 1 : 0) : o.st === 'shipped' ? 2 : o.st === 'out' ? 3 : 4;
  const eta = o => o.t + (C.etaDays || 4) * DAY;
  const stageDate = (o, k) => o.t + [0, .3, 1, 3, C.etaDays || 4][k] * DAY;
  const total = o => o.items.reduce((s, x) => s + C.items[x.i].p * x.q, 0) + (o.fee || 0);
  const canReturn = o => o.st === 'delivered' && now - eta(o) < (C.returnDays || 30) * DAY && !S.users[S.cur].rets.some(r => r.no === o.no);
  const stWord = o => ({ processing: stage(o) ? 'Packed, leaving soon' : 'Order received', shipped: 'On the way', out: 'Out for delivery', delivered: 'Delivered ' + dt(eta(o)), cancelled: 'Cancelled', returned: 'Returned' }[o.st]);
  const stTone = o => ({ processing: 'go', shipped: 'go', out: 'go', delivered: 'ok', cancelled: 'mu', returned: 'mu' }[o.st]);

  /* ---------- shell ---------- */
  const root = document.createElement('div');
  root.className = 'acr ac-' + (C.layout || 'drawer') + ' ac-s-' + C.id; root.hidden = true;
  root.innerHTML = `<div class="ac-scrim" data-ac="close"></div><div class="ac-p" role="dialog" aria-modal="true" aria-labelledby="ac-h"><div class="ac-top"><button class="ac-ib ac-bk" type="button" data-ac="back" aria-label="Back" hidden>${I.back}</button><span class="ac-brand">${esc(C.name)}</span><button class="ac-ib" type="button" data-ac="close" aria-label="Close">${I.x}</button></div><div class="ac-b" tabindex="-1"></div></div><div class="ac-toast" role="status" aria-live="polite"></div>`;
  const body = root.querySelector('.ac-b'), bk = root.querySelector('.ac-bk'), toastEl = root.querySelector('.ac-toast');
  let stack = [], lastFocus = null, tT = 0, route = 'home';
  const toast = m => { toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => toastEl.classList.remove('on'), 2600) };
  const pri = C.cls.pri, sec = C.cls.sec;
  const btn = (txt, a, cls, extra) => `<button type="button" class="${cls || pri}" data-ac="${a}"${extra || ''}>${txt}</button>`;
  const head = (h, sub) => `<h2 class="ac-h" id="ac-h" tabindex="-1">${h}</h2>${sub ? `<p class="ac-sub">${sub}</p>` : ''}`;
  const thumb = (i, sz) => `<img class="ac-th${sz ? ' ' + sz : ''}" src="${esc(C.items[i].img)}" alt="" loading="lazy">`;

  const go = (r, push = true) => { if (push && route !== r) stack.push(route); route = r; draw() };
  const back = () => { route = stack.pop() || 'home'; draw() };
  const open = r => {
    lastFocus = document.activeElement; root.hidden = false; document.documentElement.classList.add('ac-lock');
    stack = []; route = U() ? (r || 'home') : 'signin'; if (!U() && r) S.after = r; draw();
    requestAnimationFrame(() => root.classList.add('acr-on'));
  };
  const close = () => { root.classList.remove('acr-on'); document.documentElement.classList.remove('ac-lock'); setTimeout(() => { root.hidden = true; lastFocus && lastFocus.focus && lastFocus.focus() }, 280); syncBtn() };

  /* ---------- views ---------- */
  const V = {};
  let sign = { step: 'email', email: '', code: '', sentAt: 0, err: '' };
  V.signin = () => {
    if (sign.step === 'email') {
      const known = S.known.length ? S.known : [P.email];
      return `${head(C.signinHead || 'Sign in or create an account', 'Enter your email and we’ll send a 6-digit code. No password to remember.')}
      <form class="ac-form" data-form="email" novalidate><label class="ac-lab" for="ac-em">Email</label><input class="ac-in" id="ac-em" type="email" inputmode="email" autocomplete="email" value="${esc(sign.email)}" placeholder="you@example.com" aria-describedby="ac-em-e" ${sign.err ? 'aria-invalid="true"' : ''}><p class="ac-err" id="ac-em-e">${esc(sign.err)}</p><button class="${pri} ac-wide" type="submit">Send code</button></form>
      <div class="ac-recent"><p class="ac-mu">Signed in on this device before</p>${known.map(e => `<button type="button" class="ac-row" data-ac="as" data-em="${esc(e)}"><span class="ac-av">${esc((S.users[e]?.first || (e === P.email ? P.first : e))[0].toUpperCase())}</span><span><b>${esc(S.users[e]?.first ? S.users[e].first + ' ' + S.users[e].last : e === P.email ? P.first + ' ' + P.last : e)}</b><small>${esc(e)}</small></span>${I.chev}</button>`).join('')}</div>
      <p class="ac-fine">New here? The same code creates your account. You can still check out as a guest.</p>`;
    }
    if (sign.step === 'code') {
      const left = Math.max(0, 30 - Math.floor((Date.now() - sign.sentAt) / 1000));
      return `${head('Check your email', `We sent a code to <b>${esc(sign.email)}</b>. It works for 10 minutes.`)}
      <div class="ac-mailnote" aria-live="polite">${I.mail}<span><small>${esc(C.name)} <em>now</em></small><b>Your sign-in code is ${sign.code.slice(0, 3)} ${sign.code.slice(3)}</b></span></div>
      <form class="ac-form" data-form="code" novalidate><label class="ac-lab" for="ac-code">6-digit code</label><input class="ac-in ac-code" id="ac-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" aria-describedby="ac-code-e" ${sign.err ? 'aria-invalid="true"' : ''}><p class="ac-err" id="ac-code-e">${esc(sign.err)}</p><button class="${pri} ac-wide" type="submit">Sign in</button></form>
      <div class="ac-line"><button type="button" class="ac-link" data-ac="resend" ${left ? 'disabled' : ''}>${left ? `Send a new code in ${left}s` : 'Send a new code'}</button><button type="button" class="ac-link" data-ac="otheremail">Use a different email</button></div>`;
    }
    return `${head('Nice to meet you', 'Your account is ready. What should we call you? Your name goes on orders and delivery labels.')}
    <form class="ac-form" data-form="name" novalidate><div class="ac-two"><div><label class="ac-lab" for="ac-fn">First name</label><input class="ac-in" id="ac-fn" autocomplete="given-name" required></div><div><label class="ac-lab" for="ac-ln">Last name</label><input class="ac-in" id="ac-ln" autocomplete="family-name"></div></div><p class="ac-err" id="ac-fn-e">${esc(sign.err)}</p><button class="${pri} ac-wide" type="submit">Continue</button></form>`;
  };

  const track = o => {
    const k = stage(o);
    return `<ol class="ac-trk" aria-label="Delivery progress">${STAGES.map((s, i) => `<li class="${i < k ? 'done' : i === k ? 'now' : ''}"><i></i><b>${s}</b><small>${i <= k ? dtl(stageDate(o, i)) : i === 4 ? 'Expected ' + dtl(eta(o)) : ''}</small></li>`).join('')}</ol>`;
  };
  const ocard = o => `<button type="button" class="ac-oc" data-ac="order" data-no="${o.no}"><span class="ac-stack">${o.items.slice(0, 3).map(x => thumb(x.i)).join('')}</span><span class="ac-oc-t"><b class="ac-st ${stTone(o)}">${stWord(o)}</b><small>${L.order} ${o.no}, ${o.items.reduce((s, x) => s + x.q, 0)} ${o.items.length === 1 && o.items[0].q === 1 ? L.item : L.items}, ${cur(total(o))}</small></span>${I.chev}</button>`;

  V.home = () => {
    const u = U(), live = !C.noOrders && allO(u).find(o => ['processing', 'shipped', 'out'].includes(o.st));
    const tiles = [['orders', I.box, L.orders, allO(u).length ? `${allO(u).length} in total` : 'None yet'], ['returns', I.ret, 'Returns', u.rets.length ? `${u.rets.length} open` : `Free for ${C.returnDays || 30} days`], ['saved', I.heart, L.saved, u.saved.length ? `${u.saved.length} ${u.saved.length === 1 ? L.item : L.items}` : 'Nothing saved'], C.extra ? ['extra', I.star, C.extra.title, C.extra.tile(u)] : null, ['addr', I.pin, 'Addresses', u.addrs.length ? `${u.addrs.length} saved` : 'Add one'], ['pay', I.card, 'Payment', u.cards.length ? `${u.cards.length} ${u.cards.length === 1 ? 'card' : 'cards'}` : 'Added at checkout'], ['help', I.help, 'Help', u.msgs.length ? 'See your messages' : 'Orders, returns, anything'], ['profile', I.gear, 'Details and settings', 'Name, email, updates']].filter(Boolean).filter(t => !(C.noOrders && (t[0] === 'orders' || t[0] === 'returns')));
    return `${head(`Hi ${esc(u.first || 'there')}`, esc(u.email))}
    ${live ? `<div class="ac-card ac-live"><div class="ac-live-h"><span><small>Latest ${L.order.toLowerCase()}</small><b>${stWord(live)}</b></span><button type="button" class="ac-link" data-ac="order" data-no="${live.no}">Track</button></div>${track(live)}</div>` : ''}
    <nav class="ac-tiles" aria-label="Your account">${tiles.map(([r, ic, t, s]) => `<button type="button" class="ac-tile" data-ac="go" data-r="${r}">${ic}<b>${t}</b><small>${s}</small></button>`).join('')}</nav>
    <button type="button" class="ac-link ac-out" data-ac="signout">Sign out</button>`;
  };

  let ofil = 'all';
  V.orders = () => {
    const u = U(), f = { all: () => true, way: o => ['processing', 'shipped', 'out'].includes(o.st), done: o => o.st === 'delivered', other: o => ['cancelled', 'returned'].includes(o.st) };
    const list = allO(u).filter(f[ofil]).sort((a, b) => b.t - a.t);
    if (!allO(u).length) return `${head(L.orders)}<div class="ac-empty">${I.box}<b>${L.ordersEmpty}</b><p>When you ${C.buyWord || 'order'}, you can follow it here, change the address before it ships and start a return.</p><a class="${pri}" href="${C.shopHref || '#'}" data-ac="close">${L.shopWord}</a></div>`;
    return `${head(L.orders)}<div class="ac-seg" role="group" aria-label="Show">${[['all', 'All'], ['way', 'On the way'], ['done', 'Delivered'], ['other', 'Cancelled and returned']].map(([k, t]) => `<button type="button" data-ac="ofil" data-k="${k}" aria-pressed="${ofil === k}">${t}</button>`).join('')}</div>
    ${list.length ? `<div class="ac-list">${list.map(ocard).join('')}</div>` : `<div class="ac-empty sm"><b>Nothing here</b><p>No ${ofil === 'way' ? 'orders on the way' : ofil === 'done' ? 'delivered orders' : 'cancelled or returned orders'} right now.</p></div>`}`;
  };

  let curNo = null;
  V.order = () => {
    const u = U(), o = allO(u).find(x => x.no === curNo); if (!o) return V.orders();
    const a = u.addrs[o.addr] || u.addrs[0], c = u.cards[o.card] || u.cards[0], k = stage(o);
    return `${head(`${L.order} ${o.no}`, `Placed ${dt(o.t, { day: 'numeric', month: 'long', year: 'numeric' })}`)}
    <div class="ac-card"><b class="ac-st big ${stTone(o)}">${stWord(o)}</b>${o.st === 'cancelled' ? '<p class="ac-mu">Cancelled before it left. The money is back on your card within 3 working days.</p>' : o.st === 'returned' ? '<p class="ac-mu">Refunded to your card.</p>' : track(o)}
    ${k >= 2 && o.st !== 'cancelled' ? `<div class="ac-carrier"><span><small>${esc(o.carrier)} tracking number</small><b>${o.trk}</b></span><button type="button" class="ac-ib" data-ac="copy" data-v="${o.trk}" aria-label="Copy tracking number">${I.copy}</button></div>` : ''}</div>
    <h3 class="ac-h3">In this ${L.order.toLowerCase()}</h3><div class="ac-list">${o.items.map(x => { const it = C.items[x.i]; return `<div class="ac-it">${thumb(x.i, 'lg')}<span><b>${esc(it.n)}</b><small>${esc(x.v)}${x.q > 1 ? `, ${x.q} of them` : ''}</small><small>${cur(it.p * x.q)}</small></span>${it.href ? `<a class="ac-link" href="${esc(it.href)}" data-ac="close">Buy again</a>` : ''}</div>` }).join('')}</div>
    <div class="ac-card ac-sum"><div><span>${L.items[0].toUpperCase() + L.items.slice(1)}</span><span>${cur(total(o) - (o.fee || 0))}</span></div><div><span>Delivery</span><span>${o.fee ? cur(o.fee) : 'Free'}</span></div><div class="tot"><span>Paid${c ? ` with ${esc(c.brand)} ending ${esc(c.last4)}` : ''}</span><span>${cur(total(o))}</span></div></div>
    ${a ? `<div class="ac-card"><small class="ac-mu">Delivering to</small><p class="ac-addr">${esc(a.name)}<br>${esc(a.line)}<br>${esc(a.city)} ${esc(a.post)}</p>${o.st === 'processing' ? btn('Change address', 'chaddr', sec) : ''}</div>` : ''}
    <div class="ac-acts">${canReturn(o) ? btn('Start a return', 'startret') : ''}${o.st === 'processing' ? btn('Cancel order', 'cancel', sec) : ''}${btn('Get help with this order', 'helpon', sec)}</div>
    ${o.st === 'delivered' && !canReturn(o) && !u.rets.some(r => r.no === o.no) ? `<p class="ac-fine">The ${C.returnDays || 30}-day return window for this ${L.order.toLowerCase()} closed on ${dt(eta(o) + (C.returnDays || 30) * DAY, { day: 'numeric', month: 'long' })}. Help can still look at faults.</p>` : ''}`;
  };

  let rt = null;
  V.startret = () => {
    const u = U(), o = allO(u).find(x => x.no === curNo);
    rt ??= { pick: {}, why: {}, how: 'drop', refund: 'card', err: '' };
    const step = rt.step || 1;
    const steps = `<ol class="ac-steps" aria-label="Return steps">${['What', 'How', 'Check'].map((s, i) => `<li class="${i + 1 < step ? 'done' : i + 1 === step ? 'now' : ''}" ${i + 1 === step ? 'aria-current="step"' : ''}>${s}</li>`).join('')}</ol>`;
    if (step === 1) return `${head('What are you sending back?', `From ${L.order.toLowerCase()} ${o.no}. Free within ${C.returnDays || 30} days.`)}${steps}
      <div class="ac-list">${o.items.map((x, k) => `<div class="ac-pick ${rt.pick[k] ? 'on' : ''}"><label class="ac-chk"><input type="checkbox" data-ac="pick" data-k="${k}" ${rt.pick[k] ? 'checked' : ''}>${thumb(x.i)}<span><b>${esc(C.items[x.i].n)}</b><small>${esc(x.v)}</small></span></label>${rt.pick[k] ? `<label class="ac-lab" for="why${k}">Why is it going back?</label><select class="ac-in" id="why${k}" data-ac="why" data-k="${k}">${['', ...(C.reasons || ['Too small', 'Too big', 'Not as pictured', 'Arrived damaged', 'Changed my mind'])].map(r => `<option value="${esc(r)}" ${rt.why[k] === r ? 'selected' : ''}>${r || 'Choose a reason'}</option>`).join('')}</select>` : ''}</div>`).join('')}</div>
      <p class="ac-err">${esc(rt.err)}</p>${btn('Continue', 'retnext', pri + ' ac-wide')}`;
    if (step === 2) {
      const sizeish = Object.values(rt.why).some(w => /small|big|fit/i.test(w || ''));
      const R = [['card', 'Refund to your card', 'Back on your card 3 to 5 days after it reaches us'], ...(C.exchange !== false && sizeish ? [['swap', 'Swap for another size', 'We send the new size now, before yours comes back']] : []), ['credit', 'Store credit', 'Ready as soon as we scan the parcel, no waiting']];
      if (!R.some(r => r[0] === rt.refund)) rt.refund = 'card';
      const H = [['drop', 'Drop off', `Free at any ${C.dropWord || 'drop-off point'}. Show the code, no printing`], ['pick', 'Collect from my door', `${cur(C.pickFee || 4)} taken from the refund`]];
      const opt = (g, [k, t, s]) => `<label class="ac-opt ${rt[g] === k ? 'on' : ''}"><input type="radio" name="${g}" value="${k}" data-ac="opt" data-g="${g}" ${rt[g] === k ? 'checked' : ''}><span><b>${t}</b><small>${s}</small></span></label>`;
      return `${head('How should it go back?')}${steps}<fieldset class="ac-fs"><legend class="ac-h3">Sending it</legend>${H.map(h => opt('how', h)).join('')}</fieldset><fieldset class="ac-fs"><legend class="ac-h3">Getting your money</legend>${R.map(r => opt('refund', r)).join('')}</fieldset>${btn('Continue', 'retnext', pri + ' ac-wide')}`;
    }
    const picked = o.items.filter((x, k) => rt.pick[k]), amt = picked.reduce((s, x) => s + C.items[x.i].p * x.q, 0) - (rt.how === 'pick' ? (C.pickFee || 4) : 0);
    return `${head('Check your return')}${steps}<div class="ac-card">${picked.map(x => `<div class="ac-it sm">${thumb(x.i)}<span><b>${esc(C.items[x.i].n)}</b><small>${esc(rt.why[o.items.indexOf(x)])}</small></span></div>`).join('')}</div>
    <div class="ac-card ac-sum"><div><span>${rt.how === 'drop' ? 'Drop off' : 'Collected from your door'}</span><span>${rt.how === 'drop' ? 'Free' : '−' + cur(C.pickFee || 4)}</span></div><div class="tot"><span>${rt.refund === 'swap' ? 'Swap, new size sent today' : rt.refund === 'credit' ? 'Store credit' : 'Refund to your card'}</span><span>${rt.refund === 'swap' ? cur(0) : cur(amt)}</span></div></div>
    ${btn('Confirm return', 'retdone', pri + ' ac-wide')}`;
  };

  const qr = seed => { let s = 0; for (const ch of seed) s = (s * 31 + ch.charCodeAt(0)) >>> 0; const n = 21, cells = []; const rnd = () => (s = (s * 1103515245 + 12345) >>> 0) / 4294967296; const fin = (x, y) => (x < 7 && y < 7) || (x > n - 8 && y < 7) || (x < 7 && y > n - 8); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (fin(x, y)) continue; if (rnd() > .52) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`) } const f = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="none" stroke="currentColor" stroke-width="1" transform="translate(.5 .5) scale(.86)"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`; return `<svg class="ac-qr" viewBox="-1 -1 23 23" role="img" aria-label="Return code">${cells.join('')}${f(0, 0)}${f(n - 7, 0)}${f(0, n - 7)}</svg>` };
  V.returns = () => {
    const u = U();
    if (!u.rets.length) return `${head('Returns', `Free within ${C.returnDays || 30} days of delivery.`)}<div class="ac-empty">${I.ret}<b>No returns</b><p>Start one from the ${L.order.toLowerCase()} it came in. You’ll get a code to show at the ${C.dropWord || 'drop-off point'}, no printing.</p>${btn('Go to ' + L.orders.toLowerCase(), 'go', sec, ' data-r="orders"')}</div>`;
    return `${head('Returns')}${u.rets.slice().reverse().map(r => { const k = Math.min(3, Math.floor((Date.now() - r.t) / (DAY * 2))); return `<div class="ac-card"><div class="ac-ret-h"><span><b>Return for ${r.no}</b><small>${r.how === 'drop' ? 'Drop off by ' + dt(r.t + 14 * DAY, { day: 'numeric', month: 'long' }) : 'Courier collects on ' + dtl(r.t + DAY)}</small></span>${r.how === 'drop' && k === 0 ? qr(r.id) : ''}</div><ol class="ac-trk sm">${['Return started', r.how === 'drop' ? 'Dropped off' : 'Collected', 'Checked at our warehouse', r.refund === 'swap' ? 'Swap sent' : r.refund === 'credit' ? 'Credit added' : 'Refunded'].map((s, i) => `<li class="${i < k ? 'done' : i === k ? 'now' : ''}"><i></i><b>${s}</b></li>`).join('')}</ol>${k === 0 ? `<p class="ac-fine">Show this code at ${C.dropWord ? 'any ' + C.dropWord : 'the drop-off point'}. Code ${r.id}.</p>` : ''}</div>` }).join('')}`;
  };

  V.saved = () => {
    const u = U();
    if (!u.saved.length) return `${head(L.saved)}<div class="ac-empty">${I.heart}<b>Nothing saved yet</b><p>Tap the heart on any ${L.item} to keep it here. We’ll tell you if the price drops.</p><a class="${pri}" href="${C.shopHref || '#'}" data-ac="close">${L.shopWord}</a></div>`;
    return `${head(L.saved, `${u.saved.length} ${u.saved.length === 1 ? L.item : L.items}`)}<div class="ac-grid">${u.saved.map(i => `<div class="ac-sv">${thumb(i, 'sq')}<b>${esc(C.items[i].n)}</b>${C.items[i].p ? `<small>${cur(C.items[i].p)}</small>` : C.items[i].v ? `<small>${esc(C.items[i].v)}</small>` : ''}<div class="ac-line">${C.items[i].href ? `<a class="ac-link" href="${esc(C.items[i].href)}" data-ac="close">View</a>` : ''}<button type="button" class="ac-link" data-ac="unsave" data-i="${i}">Remove</button></div></div>`).join('')}</div>`;
  };

  let editA = null;
  V.addr = () => {
    const u = U();
    if (editA !== null) {
      const a = u.addrs[editA] || { name: `${u.first} ${u.last}`.trim(), line: '', city: '', post: '', phone: u.phone || '' };
      const f = (id, lab, v, ac, extra) => `<div><label class="ac-lab" for="af-${id}">${lab}</label><input class="ac-in" id="af-${id}" value="${esc(v)}" autocomplete="${ac}" ${extra || ''} aria-describedby="af-${id}-e"><p class="ac-err" id="af-${id}-e"></p></div>`;
      return `${head(u.addrs[editA] ? 'Edit address' : 'New address')}<form class="ac-form" data-form="addr" novalidate>${f('name', 'Full name', a.name, 'name')}${f('line', 'Street and number', a.line, 'street-address')}<div class="ac-two">${f('city', 'City', a.city, 'address-level2')}${f('post', 'Postcode', a.post, 'postal-code')}</div>${f('phone', 'Phone, for the courier', a.phone, 'tel', 'type="tel" inputmode="tel"')}<button class="${pri} ac-wide" type="submit">Save address</button>${u.addrs[editA] && u.addrs.length > 1 ? btn('Delete this address', 'adel', sec + ' ac-wide') : ''}</form>`;
    }
    return `${head('Addresses', 'Used at checkout. The default is picked for you.')}${u.addrs.length ? `<div class="ac-list">${u.addrs.map((a, k) => `<div class="ac-card ac-ad"><p class="ac-addr"><b>${esc(a.name)}</b>${a.def ? ' <span class="ac-tag">Default</span>' : ''}<br>${esc(a.line)}<br>${esc(a.city)} ${esc(a.post)}</p><div class="ac-line"><button type="button" class="ac-link" data-ac="aedit" data-k="${k}">Edit</button>${a.def ? '' : `<button type="button" class="ac-link" data-ac="adef" data-k="${k}">Make default</button>`}</div></div>`).join('')}</div>` : `<div class="ac-empty sm"><b>No addresses yet</b><p>Add one now, or at your next checkout.</p></div>`}${btn('Add an address', 'aedit', sec + ' ac-wide', ' data-k="-1"')}`;
  };

  V.pay = () => {
    const u = U();
    return `${head('Payment', 'Cards are saved when you tick “Save this card” at checkout. We keep only the last 4 digits here.')}${u.cards.length ? `<div class="ac-list">${u.cards.map((c, k) => `<div class="ac-card ac-cc"><span class="ac-ccb">${esc(c.brand)}</span><span><b>Ending ${esc(c.last4)}</b>${c.def ? ' <span class="ac-tag">Default</span>' : ''}<small>Expires ${esc(c.exp)}</small></span><div class="ac-line">${c.def ? '' : `<button type="button" class="ac-link" data-ac="cdef" data-k="${k}">Make default</button>`}<button type="button" class="ac-link" data-ac="cdel" data-k="${k}">Remove</button></div></div>`).join('')}</div>` : `<div class="ac-empty sm">${I.card}<b>No saved cards</b><p>Tick “Save this card” at your next checkout to pay faster later.</p></div>`}`;
  };

  let helpOrder = null;
  V.help = () => {
    const u = U(), o = helpOrder && allO(u).find(x => x.no === helpOrder);
    const topics = C.faq || [];
    return `${head('Help', `${C.hours || 'We reply within a few hours, 9am to 8pm every day.'}`)}
    ${topics.length ? `<div class="ac-faq">${topics.map(([q, a]) => `<details><summary>${esc(q)}${I.chev}</summary><p>${esc(a)}</p></details>`).join('')}</div>` : ''}
    <h3 class="ac-h3">Message us</h3>
    <div class="ac-chat" aria-live="polite">${u.msgs.length ? u.msgs.map(m => `<div class="ac-msg ${m.me ? 'me' : ''}"><p>${esc(m.txt)}</p><small>${m.me ? 'You' : esc(C.agent || 'Support')}, ${new Date(m.t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</small></div>`).join('') : `<p class="ac-mu">Ask about an ${L.order.toLowerCase()}, a return or anything else. A person answers, not a bot.</p>`}</div>
    <form class="ac-form ac-send" data-form="msg" novalidate>${o ? `<p class="ac-about">About ${L.order.toLowerCase()} ${o.no} <button type="button" class="ac-link" data-ac="unhelp">Remove</button></p>` : ''}<label class="ac-lab" for="ac-msg">Your message</label><textarea class="ac-in" id="ac-msg" rows="3" placeholder="${o ? 'What’s wrong with this ' + L.order.toLowerCase() + '?' : 'Type here'}"></textarea><p class="ac-err" id="ac-msg-e"></p><button class="${pri}" type="submit">Send</button></form>`;
  };

  V.profile = () => {
    const u = U();
    const tg = (k, t, s, lock) => `<label class="ac-tg"><span><b>${t}</b><small>${s}</small></span><input type="checkbox" role="switch" ${lock ? 'checked disabled' : `data-ac="pref" data-k="${k}" ${u.prefs[k] ? 'checked' : ''}`}><i></i></label>`;
    return `${head('Details and settings')}<form class="ac-form" data-form="prof" novalidate><div class="ac-two"><div><label class="ac-lab" for="pf-f">First name</label><input class="ac-in" id="pf-f" value="${esc(u.first)}" autocomplete="given-name"></div><div><label class="ac-lab" for="pf-l">Last name</label><input class="ac-in" id="pf-l" value="${esc(u.last)}" autocomplete="family-name"></div></div><label class="ac-lab" for="pf-e">Email</label><input class="ac-in" id="pf-e" value="${esc(u.email)}" disabled><p class="ac-fine">This is how you sign in. To change it, sign in with the new address and message us to move your ${L.orders.toLowerCase()}.</p><label class="ac-lab" for="pf-p">Phone</label><input class="ac-in" id="pf-p" type="tel" value="${esc(u.phone)}" autocomplete="tel"><button class="${pri}" type="submit">Save details</button></form>
    <h3 class="ac-h3">What we send you</h3><div class="ac-card">${tg('x', 'Order and delivery emails', 'Always on, so you know where your things are', true)}${tg('sms', 'Delivery texts', 'A text on the day it arrives')}${tg('offers', 'New arrivals and offers', 'About twice a month')}</div>
    <h3 class="ac-h3">Your account</h3><div class="ac-acts">${btn('Sign out', 'signout', sec)}${btn('Delete account', 'delask', sec + ' ac-danger')}</div>`;
  };
  V.delask = () => `${head('Delete your account?', `This removes your addresses, saved ${L.items}, cards and messages from this device. ${L.orders} already placed still arrive.`)}<div class="ac-acts">${btn('Delete account', 'delyes', pri + ' ac-danger-fill')}${btn('Keep my account', 'back', sec)}</div>`;
  V.extra = () => C.extra.view(U(), { head, btn, pri, sec, esc, cur, thumb, dt, I });

  const draw = () => {
    if (!U() && route !== 'signin') route = 'signin';
    body.innerHTML = `<div class="ac-v ac-v-${route}">${V[route]()}</div>`;
    bk.hidden = !stack.length || route === 'home' || route === 'signin' && sign.step === 'email';
    root.querySelector('.ac-p').scrollTop = 0; body.scrollTop = 0;
    const h = body.querySelector('[data-autof]') || body.querySelector('.ac-in:not([disabled])') || body.querySelector('.ac-h');
    if (route === 'signin' || route === 'addr' && editA !== null) h && h.focus({ preventScroll: true }); else body.querySelector('.ac-h')?.focus({ preventScroll: true });
    if (route === 'signin' && sign.step === 'code') { clearTimeout(draw.t); const tick = () => { if (route !== 'signin' || sign.step !== 'code' || root.hidden) return; const b = body.querySelector('[data-ac=resend]'), left = Math.max(0, 30 - Math.floor((Date.now() - sign.sentAt) / 1000)); if (b) { b.disabled = !!left; b.textContent = left ? `Send a new code in ${left}s` : 'Send a new code' } if (left) draw.t = setTimeout(tick, 1000) }; draw.t = setTimeout(tick, 1000) }
    syncBtn();
  };

  const sendCode = em => { sign = { step: 'code', email: em, code: String(Math.floor(100000 + Math.random() * 900000)), sentAt: Date.now(), err: '' }; draw() };
  const signedIn = () => {
    const em = sign.email; S.users[em] ??= fresh(em); if (!S.known.includes(em)) S.known.unshift(em); S.cur = em; save();
    if (!S.users[em].first) { sign.step = 'name'; sign.err = ''; draw(); return }
    const r = S.after || 'home'; S.after = null; save(); stack = []; route = r; draw(); toast(`Signed in as ${S.users[em].first}`);
  };

  /* ---------- events ---------- */
  root.addEventListener('submit', e => {
    e.preventDefault(); const f = e.target.dataset.form, u = U(), $ = s => root.querySelector(s);
    if (f === 'email') { const v = $('#ac-em').value.trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { sign.email = v; sign.err = v ? 'That email looks incomplete. Check for a missing @ or ending like .com' : 'Enter your email to get a code'; draw(); return } sendCode(v.toLowerCase()) }
    if (f === 'code') { const v = $('#ac-code').value.replace(/\D/g, ''); if (v.length !== 6) { sign.err = 'Enter all 6 digits from the email'; draw(); return } if (v !== sign.code) { sign.err = 'That code doesn’t match. Check the newest email, or send a new code.'; draw(); return } signedIn() }
    if (f === 'name') { const fn = $('#ac-fn').value.trim(); if (!fn) { sign.err = 'Add your first name so we can put it on your orders'; draw(); return } u.first = fn; u.last = $('#ac-ln').value.trim(); save(); sign = { step: 'email', email: '', err: '' }; const r = S.after || 'home'; S.after = null; save(); stack = []; route = r; draw(); toast(`Welcome, ${fn}`) }
    if (f === 'addr') { const g = k => $('#af-' + k).value.trim(), a = { name: g('name'), line: g('line'), city: g('city'), post: g('post'), phone: g('phone') }; let bad = false; [['name', 'Add the name on the door'], ['line', 'Add the street and number'], ['city', 'Add the city'], ['post', 'Add the postcode']].forEach(([k, m]) => { const el = $('#af-' + k), er = $('#af-' + k + '-e'); if (!a[k]) { bad = true; el.setAttribute('aria-invalid', 'true'); er.textContent = m } else { el.removeAttribute('aria-invalid'); er.textContent = '' } }); if (bad) { root.querySelector('[aria-invalid=true]').focus(); return } if (u.addrs[editA]) Object.assign(u.addrs[editA], a); else u.addrs.push(Object.assign(a, { def: !u.addrs.length })); editA = null; save(); draw(); toast('Address saved') }
    if (f === 'prof') { u.first = $('#pf-f').value.trim() || u.first; u.last = $('#pf-l').value.trim(); u.phone = $('#pf-p').value.trim(); save(); toast('Details saved') }
    if (f === 'msg') { const ta = $('#ac-msg'), v = ta.value.trim(); if (!v) { $('#ac-msg-e').textContent = 'Write a message first'; ta.focus(); return } const o = helpOrder && allO(u).find(x => x.no === helpOrder); u.msgs.push({ me: true, t: Date.now(), txt: (o ? `[${L.order} ${o.no}] ` : '') + v }); save(); draw(); setTimeout(() => { if (!U()) return; const low = v.toLowerCase(), live = o || allO(u).find(x => ['processing', 'shipped', 'out'].includes(x.st)); const txt = /where|late|track|arriv|deliver/.test(low) && live ? `Hi ${u.first}, ${C.agent || 'Sam'} here. ${L.order} ${live.no} is ${({ processing: 'being packed', shipped: 'on the way', out: 'out for delivery', delivered: 'delivered' })[live.st] || 'on its way'} and should be with you ${dtl(eta(live))}. If it isn’t, reply here and I’ll send a replacement the same day.` : /return|refund|swap|exchange/.test(low) ? `Hi ${u.first}, returns are free for ${C.returnDays || 30} days. Open the ${L.order.toLowerCase()} and tap “Start a return”, then show the code at ${C.dropWord ? 'any ' + C.dropWord : 'a drop-off point'}. Refunds land 3 to 5 days after it reaches us.` : /cancel|change|address/.test(low) ? `Hi ${u.first}, you can change the address or cancel from the ${L.order.toLowerCase()} page until it’s packed. After that, message me and I’ll ask the courier to redirect it.` : `Thanks ${u.first}, ${C.agent || 'Sam'} here. I’ve got your message and I’ll look into it now. You’ll get the answer here and by email.`; U().msgs.push({ me: false, t: Date.now(), txt }); save(); if (route === 'help' && !root.hidden) draw() }, 1400) }
  });
  root.addEventListener('change', e => {
    const a = e.target.dataset.ac, u = U(); if (!a) return;
    if (a === 'pick') { rt.pick[e.target.dataset.k] = e.target.checked; rt.err = ''; draw() }
    if (a === 'why') { rt.why[e.target.dataset.k] = e.target.value; rt.err = '' }
    if (a === 'opt') { rt[e.target.dataset.g] = e.target.value; draw() }
    if (a === 'pref') { u.prefs[e.target.dataset.k] = e.target.checked; save(); toast(e.target.checked ? 'Turned on' : 'Turned off') }
  });
  root.addEventListener('click', e => {
    const t = e.target.closest('[data-ac]'); if (!t || t.tagName === 'INPUT' || t.tagName === 'SELECT') return;
    const a = t.dataset.ac, u = U();
    if (a === 'close') { if (t.tagName === 'A') { close(); return } close(); return }
    if (a === 'back') { if (route === 'addr' && editA !== null) { editA = null; draw(); return } if (route === 'startret' && rt && rt.step > 1) { rt.step--; draw(); return } if (route === 'signin') { sign.step = 'email'; sign.err = ''; stack = []; draw(); return } back(); return }
    if (a === 'as') { sendCode(t.dataset.em) }
    if (a === 'resend') sendCode(sign.email);
    if (a === 'otheremail') { sign = { step: 'email', email: '', err: '' }; draw() }
    if (a === 'go') { if (t.dataset.r === 'addr') editA = null; if (t.dataset.r === 'help') helpOrder = null; go(t.dataset.r) }
    if (a === 'ofil') { ofil = t.dataset.k; draw() }
    if (a === 'order') { curNo = t.dataset.no; go('order') }
    if (a === 'copy') { navigator.clipboard?.writeText(t.dataset.v).catch(() => { }); toast('Tracking number copied') }
    if (a === 'cancel') { const o = allO(u).find(x => x.no === curNo); o.st = 'cancelled'; save(); draw(); toast(`${L.order} ${o.no} cancelled`) }
    if (a === 'chaddr') { editA = null; go('addr') }
    if (a === 'helpon') { helpOrder = curNo; go('help') }
    if (a === 'unhelp') { helpOrder = null; draw() }
    if (a === 'startret') { rt = null; go('startret') }
    if (a === 'retnext') { if ((rt.step || 1) === 1) { const ks = Object.keys(rt.pick).filter(k => rt.pick[k]); if (!ks.length) { rt.err = 'Tick at least one ' + L.item + ' to send back'; draw(); return } if (ks.some(k => !rt.why[k])) { rt.err = 'Choose a reason for each ' + L.item + '. It helps us fix sizes and photos.'; draw(); return } } rt.step = (rt.step || 1) + 1; draw() }
    if (a === 'retdone') { const id = 'R' + String(Date.now()).slice(-6); u.rets.push({ id, no: curNo, t: Date.now(), how: rt.how, refund: rt.refund }); save(); rt = null; stack = ['home']; route = 'returns'; draw(); toast('Return started') }
    if (a === 'unsave') { u.saved = u.saved.filter(i => i !== +t.dataset.i); save(); draw(); toast('Removed from ' + L.saved.toLowerCase()) }
    if (a === 'aedit') { editA = +t.dataset.k < 0 ? u.addrs.length : +t.dataset.k; draw() }
    if (a === 'adef') { u.addrs.forEach((x, k) => x.def = k === +t.dataset.k); save(); draw(); toast('Default address changed') }
    if (a === 'adel') { const was = u.addrs[editA].def; u.addrs.splice(editA, 1); if (was && u.addrs[0]) u.addrs[0].def = true; editA = null; save(); draw(); toast('Address deleted') }
    if (a === 'cdef') { u.cards.forEach((x, k) => x.def = k === +t.dataset.k); save(); draw(); toast('Default card changed') }
    if (a === 'cdel') { const c = u.cards.splice(+t.dataset.k, 1)[0]; if (c.def && u.cards[0]) u.cards[0].def = true; save(); draw(); toast(`Card ending ${c.last4} removed`) }
    if (a === 'signout') { S.cur = null; save(); sign = { step: 'email', email: '', err: '' }; stack = []; route = 'signin'; draw(); toast('Signed out') }
    if (a === 'delask') go('delask');
    if (a === 'delyes') { delete S.users[S.cur]; S.known = S.known.filter(x => x !== S.cur); S.cur = null; save(); stack = []; sign = { step: 'email', email: '', err: '' }; route = 'signin'; draw(); toast('Account deleted') }
    if (C.extra && C.extra.click) C.extra.click(a, t, u, { save, draw, toast, go });
  });
  root.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); close(); return }
    if (e.key !== 'Tab') return;
    const f = [...root.querySelectorAll('.ac-p button:not([disabled]):not([hidden]), .ac-p a[href], .ac-p input:not([disabled]), .ac-p select, .ac-p textarea, .ac-p summary')].filter(x => x.offsetParent);
    if (!f.length) return; const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus() } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus() }
  });
  root.addEventListener('input', e => { if (e.target.id === 'ac-code') { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6); if (e.target.value.length === 6 && e.target.value === sign.code) signedIn() } });

  /* ---------- header button ---------- */
  let hb = null;
  const syncBtn = () => { if (!hb) return; const u = U(); hb.innerHTML = u && u.first ? `<span class="ac-hi">${esc(u.first[0].toUpperCase())}</span>` : I.user; hb.setAttribute('aria-label', u ? `Your account, ${u.first || u.email}` : 'Sign in') };
  const mount = () => {
    document.body.appendChild(root);
    const m = C.mount && document.querySelector(C.mount.sel);
    if (m) { hb = document.createElement('button'); hb.type = 'button'; hb.className = 'ac-hb ' + (C.mount.cls || ''); hb.addEventListener('click', () => open()); m.insertAdjacentElement(C.mount.where || 'beforebegin', hb); syncBtn() }
    (C.openers || []).forEach(([sel, r]) => document.addEventListener('click', e => { const t = e.target.closest(sel); if (!t) return; e.preventDefault(); e.stopPropagation(); open(r) }, true));
    window.Acct = { open, close };
    if (location.hash === '#account-open') open();
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', mount) : mount();
})();
