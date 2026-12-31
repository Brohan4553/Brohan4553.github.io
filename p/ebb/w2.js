// Ebb wallet, part 2: motion for each screen, actions, sheets, menu, start, opening.

/* ---------- sheets ---------- */
let lastFocus = null;
const openSheet = html => {
  const sh = $('#sheet'), pane = $('.pane', sh); lastFocus = document.activeElement;
  pane.innerHTML = `<button class="shx" data-close aria-label="Close">${ic('x')}</button>${html}`;
  sh.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => sh.classList.add('on')));
  setTimeout(() => (pane.querySelector('[autofocus]') || pane.querySelector('button:not(.shx), input') || pane).focus?.(), 60);
};
const closeSheet = () => { const sh = $('#sheet'); if (sh.hidden) return; sh.classList.remove('on'); setTimeout(() => { sh.hidden = true; $('.pane', sh).innerHTML = ''; lastFocus?.focus?.(); }, RM ? 0 : 300); };
addEventListener('hashchange', closeSheet);

/* ---------- motion, one idea per screen ---------- */
let lastTot = null;
const drawLine = (el, ms = 1400, d = 0) => { if (!el || RM) return; el.style.strokeDasharray = ''; const a = A(el, [{ clipPath: 'inset(-20% 100% -20% 0)' }, { clipPath: 'inset(-20% 0% -20% 0)' }], { duration: ms, delay: d, easing: 'cubic-bezier(.45,0,.2,1)' }); if (a) a.finished.then(() => { el.style.clipPath = ''; }).catch(() => {}); };
const scrub = root => {
  const box = $('[data-scrub]', root); if (!box) return;
  const svg = $('svg', box), cur = $('.cur', box), pt = $('.pt', box), big = $('[data-tot]', root), sub = $('[data-scrub-t]', root), data = series(), lo = Math.min(...data), hi = Math.max(...data);
  const subHTML = sub.innerHTML, n = data.length;
  const yAt = i => 6 + (1 - (data[i] - lo) / (hi - lo || 1)) * 138;
  const show = i => { const x = i / (n - 1) * 600; cur.setAttribute('x1', x); cur.setAttribute('x2', x); pt.setAttribute('cx', x); pt.setAttribute('cy', yAt(i)); box.classList.add('on'); big.textContent = gbp(data[i]); const d = data[i] - data[0]; sub.innerHTML = i === n - 1 ? subHTML : `${dateAt(i)}, ${d >= 0 ? 'up' : 'down'} ${gbp(Math.abs(d), 0)} from ${dateAt(0)}`; };
  const reset = () => { box.classList.remove('on'); pt.setAttribute('cx', 600); pt.setAttribute('cy', yAt(n - 1)); big.textContent = gbp(total()); sub.innerHTML = subHTML; idx = n - 1; };
  let idx = n - 1; pt.setAttribute('cy', yAt(n - 1));
  const at = e => { const r = svg.getBoundingClientRect(); return Math.max(0, Math.min(n - 1, Math.round((e.clientX - r.left) / r.width * (n - 1)))); };
  box.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) show(idx = at(e)); });
  box.addEventListener('pointerdown', e => show(idx = at(e)));
  box.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') reset(); });
  box.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') setTimeout(reset, 1400); });
  box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); idx = Math.max(0, Math.min(n - 1, idx + (e.key === 'ArrowLeft' ? -1 : 1))); show(idx); } if (e.key === 'Escape') reset(); });
  box.addEventListener('blur', reset);
};
const enterRows = root => { if (RM) return; $$('.arow', root).forEach((r, i) => A(r, [{ opacity: 0, transform: `translateX(${r.dataset.dir === 'in' ? -28 : 28}px)` }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 60 + i * 45 })); };

const M = {
  home: (a, root) => {
    scrub(root); drawLine($('.ln', root), 1600, 150);
    A($('.ar', root) && $('[data-scrub] .ar', root), [{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 900 });
    $$('.alloc i', root).forEach((s, i) => A(s, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 700, delay: 300 + i * 140 }));
    $$('.msp path', root).forEach((p, i) => drawLine(p, 900, 500 + i * 120));
    const t = total(); if (lastTot != null && lastTot !== t) tween($('[data-tot]', root), lastTot, t, gbp, 900); lastTot = t;
    enterRows($('.wlast', root));
  },
  coin: (a, root) => { drawLine($('[data-cl]', root), 1100); enterRows(root); },
  send: (a, root) => {
    const step = a || 'who';
    if (step === 'who') { const lk = $('.lka', root); if (lk) playLook(lk); }
    if (step === 'amt') amtForm(root);
    if (step === 'net') { const sh = $('[data-shake]', root); if (sh && !RM) sh.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(-4px)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); }
    if (step === 'check') holdBtn($('[data-hold]', root));
  },
  sent: (a, root) => travel(root, a),
  swap: (a, root) => swapForm(root),
  recv: (a, root) => { if (RM) return; $$('.code i', root).forEach(c => A(c, [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: +c.style.getPropertyValue('--d') * 70 })); },
  apps: (a, root) => { if (RM) return; $$('.apr', root).forEach((r, i) => { A($('.l1', r), [{ strokeDashoffset: 50 }, { strokeDashoffset: 0 }], { duration: 500, delay: 200 + i * 120 }); A($('.l2', r), [{ strokeDashoffset: -50 }, { strokeDashoffset: 0 }], { duration: 500, delay: 200 + i * 120 }); }); },
  earn: (a, root) => earnForm(root),
  safe: (a, root) => { const r = $('[data-ring]', root), to = safeScore(), from = M._safe ?? 0; M._safe = to; if (RM) return; const t0 = performance.now(); const f = t => { const k = Math.min(1, (t - t0) / 900), e = 1 - (1 - k) ** 3; r.style.setProperty('--p', from + (to - from) * e); if (k < 1) requestAnimationFrame(f); }; r.style.setProperty('--p', from); requestAnimationFrame(f); $$('.safel li', root).forEach((l, i) => A(l, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 120 + i * 70 })); },
  act: (a, root) => { if (RM) return; $$('.day', root).forEach((d, i) => A($('h3', d), [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: i * 90 })); enterRows(root); },
  tx: (a, root) => { if (RM) return; $$('.tl li', root).forEach((l, i) => A(l, [{ opacity: 0, transform: 'translateX(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 450, delay: 150 + i * 260 })); },
  card: (a, root) => {
    $('#frz').onchange = e => { S.card = { ...(S.card || { online: 250 }), frozen: e.target.checked }; commit(); Kit.toast(e.target.checked ? 'Card frozen.' : 'Card working again.'); };
    const r = $('#lim-on'); r.oninput = () => $('#o-on').textContent = gbp(+r.value, 0); r.onchange = () => { S.card = { ...(S.card || { frozen: false }), online: +r.value }; Kit.save(); };
  },
};

/* lookalike: the two addresses lay out tile by tile, then the wrong tiles shake */
const playLook = lk => { if (RM) return; const tiles = $$('.chs i', lk); tiles.forEach(t => A(t, [{ opacity: 0, transform: 'translateY(6px) rotateX(70deg)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: +t.style.getPropertyValue('--i') * 18 })); setTimeout(() => $$('.chs i.df', lk).forEach(t => t.animate([{ transform: 'none' }, { transform: 'translateY(-4px) rotate(-6deg)' }, { transform: 'translateY(0) rotate(5deg)' }, { transform: 'none' }], { duration: 480, easing: 'ease-out' })), 900); };

/* amount: big pounds, coin underneath */
const amtForm = root => {
  const f = S.snd, inp = $('#samt', root), eq = $('[data-eq]', root), msg = $('[data-amsg]', root), btn = $('[data-anext]', root); if (!inp) return;
  const k = () => coin(S.snd.coin || 'eth');
  const upd = () => { const v = parseFloat(inp.value.replace(/[^\d.]/g, '')) || 0, c = k(), u = v / c.price; eq.textContent = units(u, c.id); const over = u > hold(c.id); btn.disabled = !(v > 0) || over || v > (S.lim || 1500); msg.innerHTML = over ? `${ic('alert', 'i sm')}That’s more than the ${units(hold(c.id), c.id)} you have.` : v > (S.lim || 1500) ? `${ic('alert', 'i sm')}Above your daily limit of ${gbp(S.lim || 1500, 0)}. Change it in Safety.` : `You have ${units(hold(c.id), c.id)}, about ${gbp(hold(c.id) * c.price)}.`; msg.classList.toggle('bad', over); f.gbp = inp.value; Kit.save(); };
  inp.oninput = upd; upd();
  root.addEventListener('click', e => {
    const ch = e.target.closest('[data-chipv]'); if (ch) { inp.value = ch.dataset.chipv; upd(); if (!RM) inp.animate([{ transform: 'scale(.94)' }, { transform: 'none' }], { duration: 260, easing: EO }); }
    if (e.target.closest('[data-max]')) { const c = k(); inp.value = (hold(c.id) * c.price - (NETS[c.nets[0]].coin === c.id ? NETS[c.nets[0]].fee : 0)).toFixed(2); upd(); }
    const sc = e.target.closest('[data-scoin]'); if (sc) { S.snd.coin = sc.dataset.scoin; S.snd.net = null; Kit.save(); $$('[data-scoin]', root).forEach(b => b.setAttribute('aria-checked', b === sc)); upd(); if (!RM) eq.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: EO }); }
  });
  $('[data-amtf]', root).onsubmit = e => { e.preventDefault(); if (btn.disabled) return; const c = k(), v = parseFloat(inp.value.replace(/[^\d.]/g, '')); S.snd = { ...S.snd, coin: c.id, u: +(v / c.price).toFixed(c.dp + 2), gbp: inp.value, net: null }; Kit.save(); Kit.go('send/net'); };
};

/* hold to send: the ring fills while held; letting go early runs it back */
const holdBtn = b => {
  if (!b) return; const ring = $('.hp', b); let an = null, done = false;
  const start = () => { if (done) return; b.classList.add('on'); if (RM) { an = setTimeout(fire, 900); return; } an = ring.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1300, easing: 'linear', fill: 'forwards' }); an.onfinish = fire; };
  const stop = () => { if (done || !an) return; b.classList.remove('on'); if (RM) { clearTimeout(an); an = null; return; } const p = an.currentTime / 1300; an.cancel(); ring.animate([{ strokeDashoffset: 1 - p }, { strokeDashoffset: 1 }], { duration: 220 + p * 200, easing: EO }); an = null; };
  const fire = () => { done = true; b.classList.add('fired'); doSend(); };
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); start(); });
  b.addEventListener('pointerup', stop); b.addEventListener('pointercancel', stop); b.addEventListener('lostpointercapture', stop);
  b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } });
  b.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') stop(); });
  b.addEventListener('contextmenu', e => e.preventDefault());
};
const doSend = () => {
  const f = S.snd, to = CONTACTS.find(c => c.addr === f.to) || { name: 'a new address', addr: f.to }, c = coin(f.coin), fc = NETS[f.net].coin, id = uid('s');
  const h = { ...(S.h || {}) }; h[c.id] = +(hold(c.id) - f.u).toFixed(8); h[fc] = +((h[fc] ?? hold(fc)) - feeUnits(f.net)).toFixed(8);
  S.act = [{ id, k: 'out', coin: c.id, amt: -f.u, who: to.name, d: 'Today', t: nowT(), net: f.net }, ...(S.act || [])];
  Kit.set({ h, snd: {} }, false); setTimeout(() => Kit.go('sent/' + id), RM ? 0 : 260);
};

/* sent: the coin travels the arc from you to them, then lands */
const travel = (root, id) => {
  const p = $('.rt', root), tok = $('.tok', root), st = $('[data-st]', root), x = acts().find(y => y.id === id); if (!p || !x) return;
  const land = () => { tok.setAttribute('cx', 290); tok.setAttribute('cy', 90); $('.th', root).classList.add('lit'); st.textContent = 'Arrived'; };
  if (RM) return land();
  const L = p.getTotalLength(), D = 1600, t0 = performance.now() + 300;
  const f = t => { const k = Math.max(0, Math.min(1, (t - t0) / D)), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2, q = p.getPointAtLength(L * e); tok.setAttribute('cx', q.x); tok.setAttribute('cy', q.y); if (k < 1) requestAnimationFrame(f); else { land(); $('.th', root).animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 500, easing: EO }); } };
  requestAnimationFrame(f);
};

/* swap: live quote; the flip button turns the two coins over */
const swapForm = root => {
  const inp = $('#swu', root); if (!inp) return;
  S.swp = S.swp || { from: 'sol', to: 'usdc', u: '' };
  const upd = () => { S.swp.u = inp.value; Kit.save(); const q = quote(S.swp), B = coin(S.swp.to); $('[data-swout]', root).textContent = q.out ? units(q.out, B.id).replace(' ' + B.sym, '') : '0'; $('[data-swval]', root).textContent = q.out ? gbp(q.out * B.price) : 'Enter an amount'; $('[data-swq]', root).innerHTML = quoteDl(S.swp, q); $('[data-swmsg]', root).textContent = q.err || ''; $('[data-swgo]', root).disabled = !q.ok; };
  inp.oninput = upd;
};
const flipSwap = () => {
  const root = $('#app'), box = $('[data-swbox]', root), sides = $$('.sf', box), fb = $('[data-flip]', box);
  const q = quote(S.swp); S.swp = { from: S.swp.to, to: S.swp.from, u: q.out ? (+q.out.toFixed(coin(S.swp.to).dp)).toString() : '' }; Kit.save();
  if (RM) return Kit.paint(true);
  const h = sides[1].getBoundingClientRect().top - sides[0].getBoundingClientRect().top;
  fb.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(180deg)' }], { duration: 420, easing: EO });
  sides[0].animate([{ transform: 'none' }, { transform: `translateY(${h}px)` }], { duration: 380, easing: 'cubic-bezier(.65,0,.35,1)' });
  sides[1].animate([{ transform: 'none' }, { transform: `translateY(${-h}px)` }], { duration: 380, easing: 'cubic-bezier(.65,0,.35,1)' }).onfinish = () => Kit.paint(true);
};
const doSwap = () => {
  const f = S.swp, q = quote(f); if (!q.ok) return; const h = { ...(S.h || {}) };
  h[f.from] = +(hold(f.from) - q.u).toFixed(8); h[f.to] = +(hold(f.to) + q.out).toFixed(8);
  S.act = [{ id: uid('w'), k: 'swap', coin: f.from, amt: -q.u, to: f.to, amt2: +q.out.toFixed(coin(f.to).dp), d: 'Today', t: nowT() }, ...(S.act || [])];
  Kit.set({ h, swp: { from: f.from, to: f.to, u: '' } }, false); closeSheet(); Kit.go('swap/done');
};

/* earn: the slider grows twelve months of bars */
const earnForm = root => {
  const r = $('#eamt', root); if (!r) return; const e = EARN.find(x => x.id === S.eo) || EARN[0], c = coin(e.coin), bars = $$('[data-bars] i', root), yr = $('[data-eyr]', root); let last = +r.value * c.price * e.rate / 100;
  const paint = v => { const y = v * c.price * e.rate / 100; $('#eo-u', root).textContent = units(v, c.id); tween(yr, last, y, gbp, 400); last = y; const mx = hold(c.id) * c.price * e.rate / 100 || 1; bars.forEach((b, i) => b.style.transform = `scaleY(${Math.max(.04, (y / 12 * (i + 1)) / mx)})`); };
  r.oninput = () => paint(+r.value); paint(+r.value);
  if (!RM) bars.forEach((b, i) => A(b, [{ transform: 'scaleY(0)' }, { transform: b.style.transform }], { duration: 600, delay: 100 + i * 45 }));
};

/* ---------- actions ---------- */
document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('#avb')) return menuOpen($('#menu').hidden);
  if (!t.closest('#menu')) menuOpen(false); else if (t.closest('a,button')) setTimeout(() => menuOpen(false));
  if (t.closest('[data-close]')) return closeSheet();
  if (t.closest('[data-intro]')) { try { sessionStorage.removeItem('ebbw-open'); } catch (er) { } location.hash = ''; return location.reload(); }
  if (t.closest('[data-restart]')) { try { sessionStorage.removeItem(KEY); } catch (er) { } location.hash = '#home'; return location.reload(); }
  const pre = t.closest('[data-pre]'); if (pre) { S.snd = { coin: pre.dataset.pre }; Kit.save(); }
  const sf = t.closest('[data-swfrom]'); if (sf) { S.swp = { from: sf.dataset.swfrom, to: sf.dataset.swfrom === 'usdc' ? 'eth' : 'usdc', u: '' }; Kit.save(); }
  const stt = t.closest('[data-swto]'); if (stt) { S.swp = { from: 'sol', to: 'usdc', u: '' }; Kit.save(); }
  // send
  const to = t.closest('[data-to]'); if (to) { const n = netOfAddr(to.dataset.to), keep = S.snd?.coin; S.snd = { to: to.dataset.to, coin: keep && coin(keep).nets.includes(n) ? keep : n === 'btc' ? 'btc' : n === 'sol' ? 'sol' : 'eth' }; Kit.save(); return Kit.go('send/amt'); }
  const ps = t.closest('[data-paste]'); if (ps) { S.snd = { ...(S.snd || {}), paste: ps.dataset.paste }; Kit.save(); $('#padr').value = ps.dataset.paste; return pasteUpd(); }
  const nt = t.closest('[data-net]'); if (nt) { S.snd.net = nt.dataset.net; Kit.save(); return Kit.paint(true); }
  // coin range
  const rg = t.closest('[data-rng]'); if (rg) return setRange(rg.dataset.rng);
  // swap
  if (t.closest('[data-flip]')) return flipSwap();
  if (t.closest('[data-swmax]')) { const i = $('#swu'); i.value = (+hold(S.swp.from).toFixed(coin(S.swp.from).dp)).toString(); return i.dispatchEvent(new Event('input')); }
  const cs = t.closest('[data-csel]'); if (cs) { const side = cs.dataset.csel; return openSheet(`<h2 id="sh-t">${side === 'from' ? 'Give which coin?' : 'Get which coin?'}</h2><ul class="list" style="margin-top:12px">${COINS.filter(c => c.id !== S.swp[side === 'from' ? 'to' : 'from']).map(c => `<li><button class="ac tap" data-cpick="${side}:${c.id}">${mark(c.id)}<span class="nm"><b>${c.name}</b><small>You have ${units(hold(c.id), c.id)}</small></span>${S.swp[side] === c.id ? ic('check', 'i sm') : ''}</button></li>`).join('')}</ul>`); }
  const cp = t.closest('[data-cpick]'); if (cp) { const [side, id] = cp.dataset.cpick.split(':'); S.swp[side] = id; if (side === 'from') S.swp.u = ''; Kit.save(); closeSheet(); return Kit.paint(true); }
  if (t.closest('[data-swgo]')) { const f = S.swp, q = quote(f); if (!q.ok) return; return openSheet(`<h2 id="sh-t">Swap ${coin(f.from).name} for ${coin(f.to).name}?</h2><p class="say" style="margin:12px 0">You give <b>${units(q.u, f.from)}</b> and get about <b>${units(q.out, f.to)}</b>. Ebb’s fee is ${gbp(q.fee)}, already taken off. If the price moves more than 0.5% before it lands, the swap stops and nothing changes.</p><button class="bt pri wide" data-doswap>Swap now</button>`); }
  if (t.closest('[data-doswap]')) return doSwap();
  // receive
  const rn = t.closest('[data-rnet]'); if (rn) { S.rn = rn.dataset.rnet; Kit.save(); return Kit.paint(true); }
  const cpy = t.closest('[data-copy]'); if (cpy) { navigator.clipboard?.writeText(cpy.dataset.copy).catch(() => { }); cpy.innerHTML = `${ic('check', 'i sm')}Copied`; setTimeout(() => cpy.isConnected && (cpy.innerHTML = `${ic('copy', 'i sm')}Copy address`), 1800); return; }
  // approvals
  const rv = t.closest('[data-revoke]'); if (rv) { const x = APPROVALS.find(y => y.id === rv.dataset.revoke); return openSheet(`<h2 id="sh-t">Stop ${esc(x.site)}?</h2><p class="say" style="margin:12px 0">${esc(x.site)} won’t be able to move your ${coin(x.coin).name} any more. If you use it again, it will ask first. Stopping it is a small transaction, about ${gbp(NETS.eth.fee)} on the Ether network.</p><button class="bt pri wide" data-dorevoke="${x.id}">Stop it</button>`); }
  const dr = t.closest('[data-dorevoke]'); if (dr) return doRevoke(dr.dataset.dorevoke);
  // earn
  const eo = t.closest('[data-eo]'); if (eo) { S.eo = eo.dataset.eo; Kit.save(); return Kit.paint(true); }
  if (t.closest('[data-estart]')) { const ex = EARN.find(x => x.id === S.eo) || EARN[0], c = coin(ex.coin), v = +$('#eamt').value; if (!(v > 0)) return Kit.toast('Move the slider to pick an amount.'); const h = { ...(S.h || {}) }, sk = { ...(S.stk || {}) }; h[c.id] = +(hold(c.id) - v).toFixed(8); sk[c.id] = +(staked(c.id) + v).toFixed(8); S.act = [{ id: uid('e'), k: 'stake', coin: c.id, amt: -v, who: ex.name, d: 'Today', t: nowT() }, ...(S.act || [])]; commit({ h, stk: sk }); return Kit.toast(`${units(v, c.id)} is now earning. It still counts in your total.`); }
  if (t.closest('[data-estop]')) { const ex = EARN.find(x => x.id === S.eo) || EARN[0], c = coin(ex.coin), h = { ...(S.h || {}) }, sk = { ...(S.stk || {}) }; h[c.id] = +(hold(c.id) + staked(c.id)).toFixed(8); delete sk[c.id]; commit({ h, stk: sk }); return Kit.toast(`${c.name} is back in your wallet. ${ex.out}.`); }
  // safety
  const sa = t.closest('[data-safe]'); if (sa) { if (sa.dataset.safe === 'apps') return Kit.go('apps'); if (sa.dataset.safe === 'phrase') return openSheet(`<h2 id="sh-t">Written on paper?</h2><p class="say" style="margin:12px 0">In the real app, Ebb would show your 12 words once, on this phone only. This concept never shows real words. Keep them off screenshots, notes and cloud drives, and never type them into a website.</p><button class="bt pri wide" data-safe2="phrase">Yes, it’s on paper</button>`); S.safe = { ...(S.safe || {}), [sa.dataset.safe]: true }; commit(); return Kit.toast('Done.'); }
  const s2 = t.closest('[data-safe2]'); if (s2) { S.safe = { ...(S.safe || {}), [s2.dataset.safe2]: true }; closeSheet(); return commit(); }
  // card
  if (t.closest('[data-cflip]')) { S.cflip = !S.cflip; Kit.save(); const b = $('[data-cflip]'); b.classList.toggle('fl', S.cflip); b.setAttribute('aria-label', S.cflip ? 'Show the front of the card' : 'Show the back of the card'); return; }
});
document.addEventListener('input', e => {
  if (e.target.id === 'padr') { S.snd = { ...(S.snd || {}), paste: e.target.value.trim().toUpperCase().replace(/^EB([BXS])1/, 'eb$11') }; Kit.save(); pasteUpd(); }
  if (e.target.id === 'lim') { $('#o-lim').textContent = gbp(+e.target.value, 0); S.lim = +e.target.value; Kit.save(); }
});
document.addEventListener('change', e => { if (e.target.id === 'newchk') { S.newchk = e.target.checked; Kit.save(); } });
const pasteUpd = () => { const a = S.snd.paste, box = $('[data-pres]'); if (!box) return; box.innerHTML = pasteResult(a, a ? lookalike(a) : null); const lk = $('.lka', box); if (lk) playLook(lk); else if (box.firstElementChild) A(box.firstElementChild, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 360 }); };
const setRange = r => {
  const root = $('#app'), path = $('[data-cl]', root), c = coin(location.hash.split('/')[1]?.split('!')[0]); if (!path) return;
  const from = S.rng || '1M'; S.rng = r; Kit.save();
  const get = x => resample(HIST[c.id].slice(-{ '1W': 7, '1M': 30, '3M': 91 }[x]), 60);
  const a0 = get(from), a1 = get(r), p = pct(c.price, a1[0]);
  $$('[data-rng]', root).forEach(b => { const on = b.dataset.rng === r; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
  $('[data-cc]', root).innerHTML = `<span class="chg ${p >= 0 ? 'up' : 'dn'}">${p >= 0 ? '+' : '−'}${Math.abs(p).toFixed(2)}%</span> over ${{ '1W': 'the week', '1M': 'the month', '3M': 'three months' }[r]}`;
  path.style.strokeDasharray = ''; if (RM) return path.setAttribute('d', pathOf(a1, 600, 180));
  const n0 = a0.map(v => (v - Math.min(...a0)) / (Math.max(...a0) - Math.min(...a0) || 1)), n1 = a1.map(v => (v - Math.min(...a1)) / (Math.max(...a1) - Math.min(...a1) || 1)), t0 = performance.now();
  const f = t => { const k = Math.min(1, (t - t0) / 520), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; path.setAttribute('d', n0.map((v, i) => `${i ? 'L' : 'M'}${(i / 59 * 600).toFixed(1)} ${(6 + (1 - (v + (n1[i] - v) * e)) * 168).toFixed(1)}`).join('')); if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
};
const doRevoke = id => {
  const x = APPROVALS.find(y => y.id === id), row = $(`[data-apr="${id}"]`); closeSheet();
  const fin = () => { S.rev = { ...(S.rev || {}), [id]: true }; S.revd = [id, ...(S.revd || [])]; const h = { ...(S.h || {}) }; h.eth = +(hold('eth') - feeUnits('eth')).toFixed(8); S.act = [{ id: uid('r'), k: 'revoke', coin: x.coin, who: x.site, d: 'Today', t: nowT() }, ...(S.act || [])]; commit({ h }); Kit.toast(`${x.site} can no longer spend your ${coin(x.coin).name}.`); };
  if (RM || !row) return fin();
  row.classList.add('cut');
  $('.l1', row).animate([{ transform: 'none' }, { transform: 'translate(-6px, 8px) rotate(-14deg)', opacity: 0 }], { duration: 520, delay: 160, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
  $('.l2', row).animate([{ transform: 'none' }, { transform: 'translate(6px, 8px) rotate(14deg)', opacity: 0 }], { duration: 520, delay: 160, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
  row.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(24px)' }], { duration: 360, delay: 700, easing: 'ease-in', fill: 'forwards' }).onfinish = fin;
};

/* ---------- menu ---------- */
const menu = () => {
  const r = risky().length;
  $('#menu').innerHTML = `<a href="#apps">${ic('link')}<span>What sites can spend<small>${r ? `${r} needs a look` : `${apprs().length} allowed`}</small></span></a>
    <a href="#recv">${ic('qr')}<span>Receive<small>Your addresses</small></span></a>
    <a href="#earn">${ic('leaf')}<span>Earn<small>Sample rates</small></span></a>
    <a href="#safe">${ic('shield')}<span>Safety and recovery<small>${safeLeft()} left to do</small></span></a><hr>
    <button data-intro>${ic('play')}<span>Show the introduction</span></button>
    <button data-restart>${ic('redo')}<span>Start the sample again<small>Clears what you changed</small></span></button>`;
};
const menuOpen = on => { const m = $('#menu'), b = $('#avb'); if (on) menu(); m.hidden = !on; b.setAttribute('aria-expanded', on); $('#av').classList.toggle('dot', risky().length > 0); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') { menuOpen(false); closeSheet(); } });
addEventListener('scroll', () => $('.top').classList.toggle('sc', scrollY > 8), { passive: true });
const tabsOn = () => { const v = Kit.view, map = { coin: 'home', sent: 'send', tx: 'act', recv: 'send' }; $$('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === (map[v] || v))); $$('.tabs a').forEach(a => a.classList.contains('on') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); $('#av').classList.toggle('dot', risky().length > 0); };
addEventListener('hashchange', () => setTimeout(tabsOn, 130));

/* ---------- start ---------- */
const KEY = 'ebb-wallet-1';
Kit.init({
  name: 'Ebb', key: KEY, start: 'home',
  titles: { home: 'Wallet', coin: 'Coin', send: 'Send', sent: 'Sent', swap: 'Swap', recv: 'Receive', apps: 'What sites can spend', earn: 'Earn', safe: 'Safety and recovery', act: 'Activity', tx: 'Transaction', card: 'Card' },
  state: { h: {}, stk: { sol: 4 }, act: [], rev: {}, revd: [], snd: {}, swp: { from: 'sol', to: 'usdc', u: '' }, safe: { pk: true }, card: { frozen: false, online: 250 }, lim: 1500 },
  views: V, mount: M,
});
tabsOn();

/* ---------- opening: once a session, with no address ----------
   The thing Ebb exists for, played once: an address from a message is laid against the saved one,
   tile by tile, and the three characters that differ lift out before anything can be sent. */
(() => {
  if (location.hash.length > 1) return;
  try { if (sessionStorage.getItem('ebbw-open')) return; } catch (e) { }
  const app = $('#app'), kai = CONTACTS.find(c => c.id === 'kai'), bad = PASTES.find(p => p.id === 'poison').addr;
  const o = document.createElement('section'); o.className = 'eo'; o.setAttribute('aria-labelledby', 'eo-h');
  const words = 'Know what you sign before you sign it.'.split(' ');
  const row = (a, ref) => a.split('-').map((g, gi) => `<span class="eo-g">${[...g].map((ch, ci) => { const k = gi * 5 + ci, df = ref && ref[k] !== ch; return `<i class="${df ? 'df' : ''}" style="--k:${k}">${ch}</i>`; }).join('')}</span>`).join('');
  o.innerHTML = `<header class="eo-top"><span class="logo"><span class="mk" aria-hidden="true"><i></i><i></i><i></i></span>ebb</span><span class="eo-note">Concept, sample data</span></header>
  <div class="eo-body"><div class="eo-tx"><h1 id="eo-h">${words.map(w => `<span class="eo-w"><span>${w}</span></span>`).join(' ')}</h1>
    <p class="eo-p">Ebb is a concept crypto wallet. Before anything leaves, it says in plain words where your coins are going, stops an address that only looks right, and shows which sites can still spend your coins.</p>
    <button class="eo-go" type="button">Open Ebb${ic('chev', 'i sm')}</button></div>
  <div class="eo-st" role="img" aria-label="Ebb lays the address from Kai's last message against Kai's saved address. Three characters in the middle differ, so Ebb offers the saved address instead.">
    <div class="eo-msg"><span class="av2" aria-hidden="true">KM</span><div><b>Kai Mensah</b><p>here’s my address for the rent split</p><span class="eo-adr">${bad}</span></div></div>
    <div class="eo-chk"><span class="lab">Ebb checks it against Kai’s saved address</span>
      <div class="eo-rows"><span class="eo-lb">Saved</span><div class="eo-ln" data-a>${row(kai.addr)}</div><span class="eo-lb">Pasted</span><div class="eo-ln" data-b>${row(bad, kai.addr)}</div><span class="eo-scan" aria-hidden="true"></span></div>
      <div class="eo-say"><span class="eo-ic">${ic('alert', 'i sm')}</span><div><b>This only looks like Kai’s address</b><p>Start and end match. ${diffCount(bad, kai.addr)} characters in the middle don’t.</p><span class="eo-fix">${ic('check', 'i sm')}Send to Kai’s saved address</span></div></div></div></div></div>`;
  document.body.append(o); app.inert = true; document.documentElement.classList.add('eo-on');
  const go = $('.eo-go', o), msg = $('.eo-msg', o), chk = $('.eo-chk', o), scan = $('.eo-scan', o), say = $('.eo-say', o), fix = $('.eo-fix', o), rows = $('.eo-rows', o);
  const Q = (el, k, ms, d = 0, e = EO, fill = 'both') => el && el.animate(k, { duration: ms, delay: d, easing: e, fill });
  const T = [], wait = ms => new Promise(res => T.push(setTimeout(res, ms))); let live = true;
  const settle = () => { o.classList.add('eo-done'); };
  const play = async () => {
    if (RM) return settle();
    Q(msg, [{ opacity: 0, transform: 'translateY(24px) scale(.96)' }, { opacity: 1, transform: 'none' }], 700, 500);
    Q(chk, [{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], 800, 900);
    $$('.eo-ln i', o).forEach(t => Q(t, [{ opacity: 0, transform: 'translateY(10px) rotateX(80deg)' }, { opacity: 1, transform: 'none' }], 420, 1200 + +t.style.getPropertyValue('--k') * 22 + (t.closest('[data-b]') ? 120 : 0), EO, 'backwards'));
    await wait(2100); if (!live) return;
    const w = rows.clientWidth; o.classList.add('eo-scanning');
    await Q(scan, [{ transform: 'translateX(0)', opacity: 1 }, { transform: `translateX(${w - 4}px)`, opacity: 1 }], 1300, 0, 'cubic-bezier(.45,0,.55,1)', 'none').finished.catch(() => { });
    if (!live) return; o.classList.remove('eo-scanning'); settle();
    $$('[data-b] i.df', o).forEach((t, i) => Q(t, [{ transform: 'none' }, { transform: 'translateY(-9px) scale(1.25)' }, { transform: 'translateY(-4px) scale(1.12)' }], 520, i * 90, 'cubic-bezier(.34,1.56,.64,1)', 'forwards'));
    Q(say, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], 600, 260);
    Q(fix, [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], 500, 900);
  };
  if (!RM) {
    $$('.eo-w > span', o).forEach((w, i) => Q(w, [{ transform: 'translateY(108%)' }, { transform: 'none' }], 900, 100 + i * 60));
    Q($('.eo-p', o), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], 700, 620);
    Q(go, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], 700, 720);
  }
  play();
  const open = () => {
    if (o.dataset.out) return; o.dataset.out = 1; live = false; T.forEach(clearTimeout);
    try { sessionStorage.setItem('ebbw-open', 1); } catch (e) { }
    app.inert = false;
    const end = () => { document.removeEventListener('keydown', onEsc); o.remove(); document.documentElement.classList.remove('eo-on'); app.focus({ preventScroll: true }); lastTot = null; Kit.paint(true); };
    if (RM) return end();
    Q($('.eo-body', o), [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-50px) scale(.97)', opacity: 0 }], 520, 0, 'cubic-bezier(.5,0,.75,0)');
    Q(o, [{ clipPath: 'inset(0 0 0 0 round 0)' }, { clipPath: 'inset(0 0 100% 0 round 0 0 28px 28px)' }], 820, 240, 'cubic-bezier(.7,0,.2,1)').onfinish = end;
  };
  go.addEventListener('click', open);
  const onEsc = e => { if (e.key === 'Escape') open(); }; document.addEventListener('keydown', onEsc);
  addEventListener('hashchange', () => { if (o.isConnected) open(); }, { once: true });
})();
