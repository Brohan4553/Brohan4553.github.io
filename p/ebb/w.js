// Ebb wallet: shell, helpers, views. Reads wdata.js. Kit (../kit.js) does routing and saved state.
const { $, $$, esc, S } = Kit;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EO = 'cubic-bezier(.16,1,.3,1)';

const P = {
  chev: 'M9 6l6 6-6 6', back: 'M15 6l-6 6 6 6', x: 'M6 6l12 12M18 6 6 18', check: 'M5 12.5l4.5 4.5L19 7',
  alert: 'M12 3 2 20h20zM12 10v4M12 17h.01', in: 'M17 7 7 17M7 9v8h8', out: 'M7 17 17 7M9 7h8v8',
  swap: 'M7 4v14M7 4 3 8M7 4l4 4M17 20V6M17 20l-4-4M17 20l4-4', lock: 'M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  key: 'M14.5 9.5a4.5 4.5 0 1 1-1.3-3.2M13.2 6.3 21 14l-2 2-1.5-1.5L16 16l-1.5-1.5', shield: 'M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5z',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1', cut: 'M6 6l12 12M9 4l1 3M4 9l3 1M15 20l-1-3M20 15l-3-1',
  card: 'M2.5 5h19v14h-19zM2.5 10h19', leaf: 'M5 19c0-8 6-14 15-14 0 9-6 15-14 15M5 19l7-7', snow: 'M12 2v20M4 6l16 12M20 6 4 18',
  copy: 'M8 8h12v12H8zM4 16V4h12', users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M18 14a6 6 0 0 1 4 7',
  redo: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7', play: 'M6 4l14 8-14 8z', qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2', paste: 'M9 4h6v3H9zM7 5H5v16h14V5h-2',
  bag: 'M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2', spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6',
};
const ic = (n, c = 'i') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || ''}"/></svg>`;

/* ---------- numbers ---------- */
const gbp = (v, dp = 2) => (v < 0 ? '−' : '') + '£' + Math.abs(v).toLocaleString('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp });
const units = (v, c) => { const k = coin(c); const a = Math.abs(v); return (v < 0 ? '−' : '') + a.toLocaleString('en-GB', { maximumFractionDigits: k.dp, minimumFractionDigits: a && a < 1 ? Math.min(k.dp, 4) : 0 }) + ' ' + k.sym; };
const hold = id => (S.h || {})[id] ?? coin(id).hold;
const staked = id => (S.stk || {})[id] || 0;
const valueOf = id => (hold(id) + staked(id)) * coin(id).price;
const total = () => COINS.reduce((a, c) => a + valueOf(c.id), 0);
const day1 = id => HIST[id][DAYS - 2];
const pct = (a, b) => (a - b) / b * 100;
const change = () => { const now = total(), was = COINS.reduce((a, c) => a + (hold(c.id) + staked(c.id)) * day1(c.id), 0); return [now - was, pct(now, was)]; };
const series = () => Array.from({ length: DAYS }, (_, i) => COINS.reduce((a, c) => a + (hold(c.id) + staked(c.id)) * HIST[c.id][i], 0));
const dateAt = i => { const d = new Date(2026, 11, 31); d.setDate(d.getDate() - (DAYS - 1 - i)); return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
const resample = (arr, n) => Array.from({ length: n }, (_, i) => { const x = i / (n - 1) * (arr.length - 1), a = Math.floor(x), b = Math.min(arr.length - 1, a + 1); return arr[a] + (arr[b] - arr[a]) * (x - a); });
const pathOf = (arr, w, h, pad = 6) => { const lo = Math.min(...arr), hi = Math.max(...arr), sp = hi - lo || 1; return arr.map((v, i) => `${i ? 'L' : 'M'}${(i / (arr.length - 1) * w).toFixed(1)} ${(pad + (1 - (v - lo) / sp) * (h - pad * 2)).toFixed(1)}`).join(''); };
const mark = (id, cls = 'cm') => { const k = coin(id); return `<span class="${cls}" style="--c:${k.c}" aria-hidden="true">${k.sym[0]}</span>`; };
const nowT = () => new Date().toTimeString().slice(0, 5);
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const acts = () => [...(S.act || []), ...ACT0];
const apprs = () => APPROVALS.filter(a => !(S.rev || {})[a.id]);
const risky = () => apprs().filter(a => a.risk);
const netName = n => NETS[n].name;
const feeUnits = n => NETS[n].fee / coin(NETS[n].coin).price;
const short = a => a.slice(0, 9) + '…' + a.slice(-4);
const isAddr = a => /^eb[bxs]1(-[A-Z0-9]{4}){5}$/.test(a);
const netOfAddr = a => ({ ebb1: 'btc', ebx1: 'eth', ebs1: 'sol' })[a.slice(0, 4)];
const lookalike = a => CONTACTS.find(c => c.addr !== a && c.addr.slice(0, 9) === a.slice(0, 9) && c.addr.slice(-4) === a.slice(-4));
const commit = (o = {}) => { Kit.set(o, false); Kit.paint(true); };
const tween = (el, from, to, fmt, ms = 650) => { if (!el) return; if (RM || from === to) { el.textContent = fmt(to); return; } const t0 = performance.now(); const f = t => { const k = Math.min(1, (t - t0) / ms), e = 1 - (1 - k) ** 4; el.textContent = fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
const A = (el, k, o) => el && !RM && el.animate ? el.animate(k, { easing: EO, fill: 'backwards', ...o }) : null;

/* ---------- pieces ---------- */
const spark = (id, w = 86, h = 30) => `<svg class="msp" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true" style="--c:${coin(id).c}"><path pathLength="1" d="${pathOf(resample(HIST[id].slice(-30), 30), w, h, 3)}"/></svg>`;
const chg = (v, p) => `<span class="chg ${v >= 0 ? 'up' : 'dn'}">${v >= 0 ? '+' : '−'}${gbp(Math.abs(v)).slice(v < 0 ? 1 : 0)} (${Math.abs(p).toFixed(2)}%)</span>`;
const actRow = x => {
  const t = x.k === 'in' ? `From ${x.who}` : x.k === 'out' ? `To ${x.who}` : x.k === 'swap' ? `${coin(x.coin).name} to ${coin(x.to).name}` : x.k === 'appr' ? x.who : x.k === 'earn' ? x.who : x.k === 'revoke' ? `Stopped ${x.who}` : x.k === 'stake' ? `Started earning on ${coin(x.coin).name}` : x.who;
  const sub = x.k === 'appr' ? x.note : x.k === 'revoke' ? 'Can no longer spend your coins' : x.k === 'card' ? 'Card payment' : x.k === 'swap' ? `${units(x.amt, x.coin)} for ${units(x.amt2, x.to)}` : x.net ? netName(x.net) : x.k === 'stake' ? 'Moved to earning' : 'Paid into your wallet';
  const ico = { in: 'in', out: 'out', swap: 'swap', appr: 'link', revoke: 'cut', earn: 'leaf', stake: 'leaf', card: 'card' }[x.k];
  const am = x.k === 'appr' || x.k === 'revoke' ? '' : x.k === 'swap' ? `+${units(x.amt2, x.to)}` : (x.amt > 0 ? '+' : '') + units(x.amt, x.coin);
  return `<li><a class="ac tap arow ${x.k}" href="#tx/${x.id}" data-dir="${x.amt > 0 || x.k === 'swap' ? 'in' : 'out'}"><span class="dot">${ic(ico)}</span><span class="nm"><b>${esc(t)}</b><small>${esc(sub)}, ${esc(x.d === 'Today' ? x.t : x.d)}</small></span><span class="am${x.amt > 0 || x.k === 'swap' ? ' pos' : ''}">${am}</span></a></li>`;
};
const crumbs = (cur, steps) => `<ol class="stp" aria-label="Steps">${steps.map((s, i) => `<li class="${i < cur ? 'd' : i === cur ? 'on' : ''}"${i === cur ? ' aria-current="step"' : ''}><span>${s}</span></li>`).join('')}</ol>`;

/* ---------- views ---------- */
const V = {
  home: () => {
    const [cv, cp] = change(), r = risky(), tot = total(), last = acts().slice(0, 4);
    return `<div class="wh">
      ${r.length ? `<a class="gl nlook" href="#apps"><span class="pulse">${ic('alert')}</span><span><b>${esc(r[0].site)} can still spend all your ${coin(r[0].coin).name}</b><small>You last used it in ${esc(r[0].used)}. Check it</small></span>${ic('chev', 'i sm')}</a>` : ''}
      <section class="gl ev wtot" aria-labelledby="h-tot">
        <span class="lab" id="h-tot">Everything in Ebb</span>
        <b class="big" data-tot>${gbp(tot)}</b>
        <p class="sub" data-scrub-t>${chg(cv, cp)} since yesterday</p>
        <div class="scrub" data-scrub tabindex="0" role="img" aria-label="Value over the last 90 days, from ${gbp(series()[0], 0)} to ${gbp(tot, 0)}. Drag or use arrow keys to read a day.">
          <svg viewBox="0 0 600 150" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="wg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f3ede6" stop-opacity=".18"/><stop offset="1" stop-color="#f3ede6" stop-opacity="0"/></linearGradient></defs>
          <path class="ar" d="${pathOf(series(), 600, 150)}L600 150L0 150Z" fill="url(#wg)"/><path class="ln" pathLength="1" d="${pathOf(series(), 600, 150)}"/><line class="cur" x1="600" x2="600" y1="0" y2="150"/><circle class="pt" r="5" cx="600" cy="0"/></svg>
        </div>
        <div class="rng"><span>${dateAt(0)}</span><span>Today</span></div>
        <div class="qa"><a class="bt pri" href="#send">${ic('out', 'i sm')}Send</a><a class="bt" href="#recv">${ic('in', 'i sm')}Receive</a><a class="bt" href="#swap">${ic('swap', 'i sm')}Swap</a></div>
      </section>
      <section class="gl pnl wcoins" aria-labelledby="h-coins"><div class="hd"><h2 id="h-coins">Your coins</h2><span class="fine">Sample prices</span></div>
        <div class="alloc" aria-hidden="true">${COINS.map(c => `<i style="--c:${c.c};flex:${valueOf(c.id).toFixed(0)}"></i>`).join('')}</div>
        <ul class="list">${COINS.map(c => { const v = valueOf(c.id), p = pct(c.price, day1(c.id)); return `<li><a class="ac tap crow" href="#coin/${c.id}">${mark(c.id)}<span class="nm"><b>${c.name}</b><small>${units(hold(c.id) + staked(c.id), c.id)}${staked(c.id) ? `, ${units(staked(c.id), c.id)} earning` : ''}</small></span>${spark(c.id)}<span class="am"><b>${gbp(v)}</b><small class="${p >= 0 ? 'up' : 'dn'}">${p >= 0 ? '+' : '−'}${Math.abs(p).toFixed(2)}%</small></span></a></li>`; }).join('')}</ul>
      </section>
      <section class="gl pnl wlast"><div class="hd"><h2>Latest</h2><a class="lk" href="#act">All activity ${ic('chev', 'i sm')}</a></div><ul class="list">${last.map(actRow).join('')}</ul></section>
      <a class="gl wearn" href="#earn"><span class="lf">${ic('leaf')}</span><span><b>Put idle coins to work</b><small>Lend USD Coin or stake Solana and Ether. Every rate here is a sample.</small></span>${ic('chev', 'i sm')}</a>
      <a class="gl wsafe" href="#safe"><span class="mini-ring" style="--p:${safeScore()}"><b>${Math.round(safeScore() * 100)}%</b></span><span><b>Safety and recovery</b><small>${safeLeft()} left to do so you can always get back in</small></span>${ic('chev', 'i sm')}</a>
    </div>`;
  },

  coin: a => {
    const c = coin(a), r = S.rng || '1M', n = { '1W': 7, '1M': 30, '3M': 91 }[r], arr = HIST[c.id].slice(-n), p = pct(c.price, arr[0]);
    const mine = acts().filter(x => x.coin === c.id || x.to === c.id).slice(0, 5), earn = EARN.find(e => e.coin === c.id);
    return `<section class="cv">
      <a class="bkl" href="#home">${ic('back', 'i sm')}Home</a>
      <div class="gl pnl chd" style="--c:${c.c}">
        <div class="ctop">${mark(c.id, 'cm lg')}<div><h1 class="ttl">${c.name}</h1><span class="fine">${c.sym}, sample price</span></div></div>
        <b class="big" data-cp>${gbp(c.price, c.price < 10 ? 4 : 2)}</b>
        <p class="sub" data-cc><span class="chg ${p >= 0 ? 'up' : 'dn'}">${p >= 0 ? '+' : '−'}${Math.abs(p).toFixed(2)}%</span> over ${{ '1W': 'the week', '1M': 'the month', '3M': 'three months' }[r]}</p>
        <div class="cchart"><svg viewBox="0 0 600 180" preserveAspectRatio="none" aria-hidden="true"><path class="ln" data-cl d="${pathOf(resample(arr, 60), 600, 180)}"/></svg></div>
        <div class="seg" role="tablist" aria-label="Time range">${['1W', '1M', '3M'].map(x => `<button role="tab" aria-selected="${x === r}" class="${x === r ? 'on' : ''}" data-rng="${x}">${{ '1W': 'Week', '1M': 'Month', '3M': '3 months' }[x]}</button>`).join('')}</div>
      </div>
      <div class="cgrid">
        <div class="gl pnl"><span class="lab">You hold</span><b class="mid">${units(hold(c.id), c.id)}</b><p class="fine">${gbp(hold(c.id) * c.price)}${staked(c.id) ? `, plus ${units(staked(c.id), c.id)} earning` : ''}</p>
          <div class="qa"><a class="bt pri" href="#send" data-pre="${c.id}">${ic('out', 'i sm')}Send</a><a class="bt" href="#recv/${c.id}">${ic('in', 'i sm')}Receive</a><a class="bt" href="#swap" data-swfrom="${c.id}">${ic('swap', 'i sm')}Swap</a></div></div>
        <div class="gl pnl"><span class="lab">In plain words</span><p class="ab">${esc(c.about)}</p><p class="fine">Networks: ${c.nets.map(netName).join(', ')}.</p>${earn ? `<a class="lk" href="#earn" style="margin-top:10px;display:inline-flex">${esc(earn.name)}, sample ${earn.rate}% a year ${ic('chev', 'i sm')}</a>` : ''}</div>
      </div>
      <div class="gl pnl"><div class="hd"><h2>${c.name} activity</h2></div>${mine.length ? `<ul class="list">${mine.map(actRow).join('')}</ul>` : '<p class="fine">Nothing yet.</p>'}</div>
    </section>`;
  },

  send: a => {
    const f = S.snd || {}, step = a || 'who';
    const to = f.to ? (CONTACTS.find(c => c.addr === f.to) || { name: 'New address', addr: f.to, net: netOfAddr(f.to), fresh: true }) : null;
    const steps = ['Who', 'How much', 'Network', 'Check'];
    if (step === 'who' || !to) {
      const lk = f.paste ? lookalike(f.paste) : null;
      return `<section class="sv"><h1 class="ttl">Send</h1>${crumbs(0, steps)}
        <div class="sgrid"><div class="gl pnl"><h2 class="h2s" style="margin-top:0">Saved people</h2><ul class="list">${CONTACTS.map(c => `<li><button class="ac tap" data-to="${c.addr}"><span class="av2">${c.name.split(' ').map(w => w[0]).join('').slice(0, 2)}</span><span class="nm"><b>${esc(c.name)}</b><small>${esc(c.note)}, ${netName(c.net)}</small></span>${ic('chev', 'i sm')}</button></li>`).join('')}</ul></div>
        <div class="gl pnl paste"><h2 class="h2s" style="margin-top:0">Or paste an address</h2>
          <label class="fld"><span>Address</span><textarea id="padr" rows="2" spellcheck="false" autocomplete="off" placeholder="ebx1-…">${esc(f.paste || '')}</textarea></label>
          <div class="chips" style="margin-top:10px">${PASTES.map(p => `<button class="chip" data-paste="${p.addr}">${ic('paste', 'i sm')}${esc(p.label)}</button>`).join('')}</div>
          <div data-pres>${pasteResult(f.paste, lk)}</div></div></div>
        <p class="fine" style="margin-top:12px">Sample addresses in a made-up format. Nothing here can reach a real wallet.</p></section>`;
    }
    const k = coin(f.coin || (to.net === 'btc' ? 'btc' : to.net === 'sol' ? 'sol' : 'eth'));
    if (step === 'amt') {
      const opts = COINS;
      return `<section class="sv"><a class="bkl" href="#send">${ic('back', 'i sm')}Who</a><h1 class="ttl">How much to ${esc(to.name.split(' ')[0])}?</h1>${crumbs(1, steps)}
        <form class="gl pnl samt" data-amtf>
          <div class="cpick" role="radiogroup" aria-label="Coin">${opts.map(c => `<button type="button" role="radio" aria-checked="${c.id === k.id}" data-scoin="${c.id}">${mark(c.id)}<span>${c.name}<small>${units(hold(c.id), c.id)}</small></span></button>`).join('')}</div>
          <label class="bign"><span class="cur">£</span><input id="samt" inputmode="decimal" autocomplete="off" placeholder="0" value="${f.gbp || ''}" aria-label="Amount in pounds"></label>
          <p class="eq" data-eq>${units(0, k.id)}</p>
          <div class="chips">${[10, 25, 50, 100].map(v => `<button type="button" class="chip" data-chipv="${v}">£${v}</button>`).join('')}<button type="button" class="chip" data-max>All of it</button></div>
          <p class="fine" data-amsg aria-live="polite">You have ${units(hold(k.id), k.id)}, about ${gbp(hold(k.id) * k.price)}.</p>
          <button class="bt pri wide" data-anext disabled>Continue${ic('chev', 'i sm')}</button>
        </form></section>`;
    }
    if (step === 'net') {
      const n = f.net, ok = n && n === to.net;
      return `<section class="sv"><a class="bkl" href="#send/amt">${ic('back', 'i sm')}How much</a><h1 class="ttl">Which network?</h1>${crumbs(2, steps)}
        <div class="gl pnl"><p class="sub" style="margin-bottom:14px">${esc(to.name)}’s address starts <b class="mono">${esc(to.addr.slice(0, 4))}</b>, which is the ${netName(to.net)}. The coins have to travel on the same network, or they can be lost.</p>
        <div class="nets" role="radiogroup" aria-label="Network">${k.nets.map(x => `<button class="net${n === x ? (x === to.net ? ' ok' : ' bad') : ''}" role="radio" aria-checked="${n === x}" data-net="${x}"><b>${netName(x)}</b><small>Fee about ${gbp(NETS[x].fee)}, arrives in ${NETS[x].wait}</small>${n === x ? ic(x === to.net ? 'check' : 'alert', 'i sm') : ''}</button>`).join('')}</div>
        ${!k.nets.includes(to.net) ? `<div class="res stop">${ic('alert')}<div><b>${k.name} can’t go to this address</b><p>${esc(to.name)} is on the ${netName(to.net)}, and ${k.name} doesn’t travel there. Go back and pick a coin that does.</p></div></div>` : n && !ok ? `<div class="res stop" data-shake>${ic('alert')}<div><b>Stop: wrong network</b><p>Sent on the ${netName(n)}, this ${k.name} would go to an address ${esc(to.name)} can’t open. Most wallets can’t get it back. Pick the ${netName(to.net)}.</p></div></div>` : ''}
        <button class="bt pri wide" data-go="send/check"${ok ? '' : ' disabled'} style="margin-top:14px">Check it${ic('chev', 'i sm')}</button></div></section>`;
    }
    if (step === 'check') {
      if (!(f.u > 0) || f.net !== to.net) { setTimeout(() => Kit.go('send/amt')); return ''; }
      const fee = NETS[f.net].fee, fu = feeUnits(f.net), fc = NETS[f.net].coin;
      return `<section class="sv"><a class="bkl" href="#send/net">${ic('back', 'i sm')}Network</a><h1 class="ttl">Check before it goes</h1>${crumbs(3, steps)}
        <div class="gl pnl rv">
          <p class="say">You’re sending <b>${units(f.u, k.id)}</b>, about <b>${gbp(f.u * k.price)}</b>, to <b>${esc(to.name)}</b> on the <b>${netName(f.net)}</b>.</p>
          <dl class="dl"><div><dt>To</dt><dd class="mono">${esc(to.addr)}</dd></div><div><dt>Network fee</dt><dd>${units(fu, fc)}, about ${gbp(fee)}</dd></div><div><dt>Arrives in</dt><dd>${NETS[f.net].wait}</dd></div><div class="tot"><dt>Leaves your wallet</dt><dd>${units(f.u, k.id)}${fc === k.id ? ` + fee` : ` and ${units(fu, fc)}`}</dd></div></dl>
          ${to.fresh ? `<div class="res">${ic('alert')}<div><b>First time to this address</b><p>Check it with ${'the person'} another way, like a call, or send a small amount first.</p></div></div>` : `<div class="res ok">${ic('check')}<div><b>Matches ${esc(to.name)}’s saved address</b><p>Every character, not just the start and end.</p></div></div>`}
          <p class="fine">Once it’s sent, nobody can pull it back, Ebb included.</p>
          <button class="hold" data-hold><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle class="hp" cx="50" cy="50" r="46" pathLength="1"/></svg><span>Hold to send</span></button>
          <p class="fine" style="text-align:center">Press and hold, or hold Space. Let go to stop.</p>
        </div></section>`;
    }
    return '';
  },

  sent: a => {
    const x = acts().find(y => y.id === a); if (!x) return V.home();
    return `<section class="sv done"><div class="gl pnl travel">
      <svg class="trv" viewBox="0 0 320 120" aria-hidden="true"><path class="rt" d="M30 90 C 110 -10, 210 -10, 290 90"/><circle class="me" cx="30" cy="90" r="16"/><circle class="th" cx="290" cy="90" r="16"/><circle class="tok" r="7" cx="30" cy="90" style="fill:${coin(x.coin).c}"/></svg>
      <h1 class="ttl" data-st>On its way</h1><p class="sub" data-sts>${units(-x.amt, x.coin)} to ${esc(x.who)} on the ${netName(x.net)}. ${NETS[x.net].wait === 'a few seconds' ? 'It usually lands in seconds.' : `Usually ${NETS[x.net].wait}.`}</p>
      <div class="qa" style="justify-content:center"><a class="bt" href="#tx/${x.id}">See the details</a><a class="bt pri" href="#home">Done</a></div></div></section>`;
  },

  swap: a => {
    const f = S.swp || { from: 'sol', to: 'usdc', u: '' }, A1 = coin(f.from), B = coin(f.to), q = quote(f);
    if (a === 'done') { const x = acts().find(y => y.k === 'swap' && S.act?.includes(y)); return `<section class="sv done"><div class="gl pnl"><div class="sdone">${mark(x?.coin || f.from, 'cm lg')}${ic('chev')}${mark(x?.to || f.to, 'cm lg')}</div><h1 class="ttl">Swapped</h1><p class="sub">${x ? `${units(-x.amt, x.coin)} became ${units(x.amt2, x.to)}.` : ''} Both balances have changed.</p><div class="qa" style="justify-content:center"><a class="bt" href="#swap">Swap again</a><a class="bt pri" href="#home">Done</a></div></div></section>`; }
    return `<section class="sv swv"><h1 class="ttl">Swap</h1><p class="sub">Change one coin for another inside your wallet. Prices and the fee are samples.</p>
      <div class="gl pnl">
        <div class="sw2" data-swbox>
          <div class="sf" data-side="from"><span class="lab">You give</span><div class="sfr"><input id="swu" inputmode="decimal" autocomplete="off" placeholder="0" value="${f.u || ''}" aria-label="Amount of ${A1.name} to give"><button class="csel" data-csel="from">${mark(A1.id)}${A1.sym}${ic('chev', 'i sm')}</button></div><small>You have ${units(hold(A1.id), A1.id)}. <button class="lnk" data-swmax>Use all</button></small></div>
          <button class="flip" data-flip aria-label="Swap the two coins">${ic('swap')}</button>
          <div class="sf" data-side="to"><span class="lab">You get, about</span><div class="sfr"><b class="out" data-swout>${q.out ? units(q.out, B.id).replace(' ' + B.sym, '') : '0'}</b><button class="csel" data-csel="to">${mark(B.id)}${B.sym}${ic('chev', 'i sm')}</button></div><small data-swval>${q.out ? gbp(q.out * B.price) : 'Enter an amount'}</small></div>
        </div>
        <dl class="dl" data-swq>${quoteDl(f, q)}</dl>
        <p class="fine" data-swmsg aria-live="polite">${q.err || ''}</p>
        <button class="bt pri wide" data-swgo${q.ok ? '' : ' disabled'}>Swap ${A1.name} for ${B.name}</button>
      </div></section>`;
  },

  recv: a => {
    const c = coin(a || S.rc || 'usdc'), n = (S.rn && c.nets.includes(S.rn)) ? S.rn : c.nets[0], addr = myAddr(n);
    return `<section class="sv rcv"><h1 class="ttl">Receive</h1><p class="sub">Share this so people can send you ${c.name}.</p>
      <div class="cpick" role="radiogroup" aria-label="Coin">${COINS.map(k => `<a role="radio" aria-checked="${k.id === c.id}" href="#recv/${k.id}">${mark(k.id)}<span>${k.name}</span></a>`).join('')}</div>
      <div class="gl pnl rgrid">
        <div class="code" data-code aria-label="Sample code, it can't be scanned" role="img">${codeCells(addr)}<span class="smp">Sample</span></div>
        <div><span class="lab">Your ${c.name} address on the ${netName(n)}</span><p class="adr mono" data-adr>${addr.match(/.{1,5}/g).join('<wbr>')}</p>
          ${c.nets.length > 1 ? `<div class="seg" role="tablist" aria-label="Network" style="margin:12px 0">${c.nets.map(x => `<button role="tab" aria-selected="${x === n}" class="${x === n ? 'on' : ''}" data-rnet="${x}">${netName(x)}</button>`).join('')}</div>` : ''}
          <button class="bt" data-copy="${addr}">${ic('copy', 'i sm')}Copy address</button>
          <div class="res" style="margin-top:14px">${ic('alert')}<div><b>Only ${c.name} on the ${netName(n)}</b><p>Ask the sender to pick this network. Anything else sent here can be lost. This is a sample address, so nothing can arrive.</p></div></div></div>
      </div></section>`;
  },

  apps: () => {
    const L = apprs();
    return `<section class="sv apv"><h1 class="ttl">What sites can spend</h1><p class="sub">When you use a swap, market or lending site, you give it permission to move a coin. These stay on until you stop them, even if you never go back.</p>
      ${L.length ? `<div class="gl pnl"><ul class="aps">${L.map(x => `<li class="apr${x.risk ? ' risk' : ''}" data-apr="${x.id}">
        <div class="lnk2"><span class="site">${esc(x.site.split(' ').map(w => w[0]).join(''))}</span><svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path class="l1" d="M0 10H50"/><path class="l2" d="M50 10H100"/></svg>${mark(x.coin)}</div>
        <div class="nm"><b>${esc(x.site)}</b><small>${x.lim === 'all' ? `Can spend <b>all</b> your ${coin(x.coin).name}` : `Can spend up to ${x.lim} ${coin(x.coin).sym}`}. Allowed ${esc(x.since)}, last used ${esc(x.used)}.</small><p class="why">${esc(x.why)}</p></div>
        <button class="bt sm${x.risk ? ' pri' : ''}" data-revoke="${x.id}">Stop it</button></li>`).join('')}</ul></div>` : `<div class="gl pnl empty"><b>No site can spend your coins</b><p class="fine">When you allow one, it shows here.</p></div>`}
      ${(S.revd || []).length ? `<h2 class="h2s">Stopped</h2><div class="gl pnl"><ul class="list">${S.revd.map(id => { const x = APPROVALS.find(y => y.id === id); return `<li class="ac"><span class="dot">${ic('cut')}</span><span class="nm"><b>${esc(x.site)}</b><small>Can no longer spend your ${coin(x.coin).name}</small></span></li>`; }).join('')}</ul></div>` : ''}
    </section>`;
  },

  earn: () => {
    const e = EARN.find(x => x.id === S.eo) || EARN[0], c = coin(e.coin);
    return `<section class="sv erv"><h1 class="ttl">Earn</h1><p class="sub">Lend or stake coins you aren’t using. The rates are samples: real ones change daily, and none are promised.</p>
      <div class="eopts" role="radiogroup" aria-label="Way to earn">${EARN.map(x => `<button class="gl eo2${x.id === e.id ? ' on' : ''}" role="radio" aria-checked="${x.id === e.id}" data-eo="${x.id}">${mark(x.coin)}<b>${esc(x.name)}</b><span class="rate">${x.rate}%<small> a year, sample</small></span>${staked(x.coin) ? `<small class="on2">${units(staked(x.coin), x.coin)} earning</small>` : ''}</button>`).join('')}</div>
      <div class="gl pnl egrid">
        <div><span class="lab">How much ${c.name}?</span>
          <label class="rg2"><input type="range" id="eamt" min="0" max="${hold(c.id).toFixed(c.dp)}" step="${c.id === 'btc' ? .0001 : c.id === 'eth' ? .01 : 1}" value="${(hold(c.id) / 2).toFixed(c.dp)}"><output id="eo-u">${units(hold(c.id) / 2, c.id)}</output></label>
          <p class="yr">About <b data-eyr>${gbp(hold(c.id) / 2 * c.price * e.rate / 100)}</b> a year at today’s sample price</p>
          <div class="bars" data-bars aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>
          <div class="rng"><span>Jan</span><span>Dec</span></div></div>
        <div><dl class="dl"><div><dt>Taking it out</dt><dd>${esc(e.out)}</dd></div><div><dt>What could go wrong</dt><dd>${esc(e.risk)}</dd></div></dl>
          <button class="bt pri wide" data-estart style="margin-top:16px">Start earning</button>
          ${staked(c.id) ? `<button class="bt wide" data-estop style="margin-top:8px">Stop and take ${units(staked(c.id), c.id)} back</button>` : ''}</div>
      </div></section>`;
  },

  safe: () => {
    const s = S.safe || {}, items = SAFE.map(x => ({ ...x, on: x.id === 'apps' ? !apprs().some(p => p.lim === 'all') : !!s[x.id] }));
    return `<section class="sv sfv"><h1 class="ttl">Safety and recovery</h1>
      <div class="gl pnl shead"><span class="ring2" style="--p:${safeScore()}" data-ring><b>${items.filter(x => x.on).length} of ${items.length}</b></span><p class="sub">If you lose this phone, these are how you get back in. Ebb never asks for your recovery phrase in the app, by email or by message. Anyone who does is trying to take your coins.</p></div>
      <div class="gl pnl"><ul class="safel">${items.map(x => `<li class="${x.on ? 'on' : ''}"><span class="tk">${ic(x.on ? 'check' : x.ic)}</span><span class="nm"><b>${esc(x.name)}</b><small>${esc(x.on ? x.done : x.todo)}</small></span>${x.on ? '' : `<button class="bt sm" data-safe="${x.id}">${esc(x.act)}</button>`}</li>`).join('')}</ul></div>
      <div class="gl pnl"><div class="set">
        <label class="sw"><span><b>Ask again for new addresses</b><small>A second check, with the address read back in groups, the first time you send somewhere.</small></span><input type="checkbox" id="newchk" role="switch"${S.newchk !== false ? ' checked' : ''}><i aria-hidden="true"></i></label>
        <label class="rg" style="border:0"><span><b>Most you can send in a day</b><output id="o-lim">${gbp(S.lim || 1500, 0)}</output></span><input type="range" id="lim" min="100" max="5000" step="100" value="${S.lim || 1500}"></label>
      </div></div></section>`;
  },

  act: a => {
    const f = a || 'all', L = acts().filter(x => f === 'all' || (f === 'swap' ? x.k === 'swap' : f === 'appr' ? (x.k === 'appr' || x.k === 'revoke') : f === 'earn' ? (x.k === 'earn' || x.k === 'stake') : x.k === f));
    const days = [...new Set(L.map(x => x.d))];
    return `<section class="sv avv"><h1 class="ttl">Activity</h1>
      <div class="chips scroll" role="tablist" aria-label="Show">${[['all', 'Everything'], ['in', 'Received'], ['out', 'Sent'], ['swap', 'Swaps'], ['appr', 'Permissions'], ['earn', 'Earning'], ['card', 'Card']].map(([k, n]) => `<a class="chip${k === f ? ' on' : ''}" role="tab" aria-selected="${k === f}" href="#act/${k}">${n}</a>`).join('')}</div>
      <div class="gl pnl">${L.length ? days.map(d => `<div class="day"><h3>${esc(d)}</h3><ul class="list">${L.filter(x => x.d === d).map(actRow).join('')}</ul></div>`).join('') : '<p class="fine">Nothing here yet.</p>'}</div></section>`;
  },

  tx: a => {
    const x = acts().find(y => y.id === a); if (!x) return V.act();
    const said = x.k === 'out' ? `You sent ${units(-x.amt, x.coin)} to ${x.who} on the ${netName(x.net)}.` : x.k === 'in' ? `${x.who} sent you ${units(x.amt, x.coin)} on the ${netName(x.net)}.` : x.k === 'swap' ? `You changed ${units(-x.amt, x.coin)} into ${units(x.amt2, x.to)}.` : x.k === 'appr' ? `You let ${x.who} move your ${coin(x.coin).name}. ${x.note}.` : x.k === 'revoke' ? `You stopped ${x.who} from moving your ${coin(x.coin).name}.` : x.k === 'card' ? `Your card paid ${x.who}, taken from your USD Coin.` : x.k === 'stake' ? `You moved ${units(-x.amt, x.coin)} into earning.` : `You were paid ${units(x.amt, x.coin)} for staking.`;
    return `<section class="sv txv"><a class="bkl" href="#act">${ic('back', 'i sm')}Activity</a>
      <div class="gl pnl"><div class="ctop">${mark(x.coin, 'cm lg')}<div><span class="lab">${esc(x.d)}, ${esc(x.t)}</span><h1 class="ttl" style="font-size:clamp(26px,5vw,36px)">${esc(said)}</h1></div></div>
      <ol class="tl">${['Signed in Ebb', 'Picked up by the network', 'Confirmed'].map(s => `<li class="on"><b>${s}</b></li>`).join('')}</ol>
      <dl class="dl">${x.net ? `<div><dt>Network</dt><dd>${netName(x.net)}</dd></div><div><dt>Fee</dt><dd>${gbp(NETS[x.net].fee)}</dd></div>` : ''}<div><dt>Reference</dt><dd class="mono">sample-${esc(x.id)}</dd></div></dl>
      ${x.k === 'appr' && apprs().some(p => p.site === x.who) ? `<a class="bt" href="#apps" style="margin-top:12px">Review what ${esc(x.who)} can spend</a>` : ''}</div></section>`;
  },

  card: () => {
    const c = S.card || { frozen: false, online: 250 };
    return `<section class="cardv"><div class="cl"><h1 class="ttl" style="margin:8px 0 16px">Card</h1>
      <button class="flipc${S.cflip ? ' fl' : ''}" data-cflip aria-label="${S.cflip ? 'Show the front of the card' : 'Show the back of the card'}"><span class="plast${c.frozen ? ' frz' : ''}"><span class="logo2"><span class="mk" aria-hidden="true"><i></i><i></i><i></i></span>ebb</span><span class="chip2" aria-hidden="true"></span><span class="nm2">Spends USD Coin</span><span class="num">•• 4417</span><span class="frost">${ic('snow')}Frozen</span></span>
        <span class="plast back"><span class="strip" aria-hidden="true"></span><span class="nm2">Sample card, not a real number</span><span class="num">0000 0000 0000 4417</span></span></button>
      <p class="fine" style="margin-top:10px">Tap the card to turn it over. Each payment takes USD Coin at the moment you pay.</p>
      <div class="gl pnl" style="margin-top:14px"><span class="lab">Spendable on the card</span><b class="mid">${gbp(hold('usdc') * coin('usdc').price)}</b><p class="fine">${units(hold('usdc'), 'usdc')}. Swap other coins into USD Coin to top up.</p><a class="bt" href="#swap" data-swto="usdc" style="margin-top:10px">${ic('swap', 'i sm')}Top up with a swap</a></div></div>
      <div class="cr"><div class="gl pnl"><div class="set">
        <label class="sw"><span><b>Freeze card</b><small>${c.frozen ? 'Payments are declined until you turn this off.' : 'Stops new card payments straight away.'}</small></span><input type="checkbox" id="frz" role="switch"${c.frozen ? ' checked' : ''}><i aria-hidden="true"></i></label>
        <label class="rg" style="border:0"><span><b>Online, per payment</b><output id="o-on">${gbp(c.online, 0)}</output></span><input type="range" id="lim-on" min="50" max="1000" step="50" value="${c.online}"></label></div></div>
      <h2 class="h2s">Recent card payments</h2>
      <div class="gl pnl"><ul class="list">${CARDPAY.map(p => `<li class="ac"><span class="dot">${ic('bag')}</span><span class="nm"><b>${esc(p.who)}</b><small>${esc(p.d)}, ${units(-(p.gbp / coin('usdc').price), 'usdc')}</small></span><span class="am">${gbp(-p.gbp)}</span></li>`).join('')}</ul></div></div>
    </section>`;
  },
};

/* ---------- logic used by views ---------- */
const pasteResult = (a, lk) => {
  if (!a) return '';
  if (!isAddr(a)) return `<div class="res stop">${ic('alert')}<div><b>That isn’t a whole address</b><p>Addresses here look like ebx1- then five groups of four. Paste it again, all of it.</p></div></div>`;
  const known = CONTACTS.find(c => c.addr === a);
  if (known) return `<div class="res ok">${ic('check')}<div><b>That’s ${esc(known.name)}</b><p>It matches the saved address exactly.</p></div><button class="bt sm" data-to="${a}">Use it</button></div>`;
  if (lk) return `<div class="res stop lka">${ic('alert')}<div><b>This only looks like ${esc(lk.name)}’s address</b><p>The start and the end match, but ${diffCount(a, lk.addr)} characters in the middle don’t. Scammers send tiny payments from lookalike addresses so they show up in your history, hoping you copy the wrong one.</p>
    <div class="cmpa" aria-label="Comparison">${cmpRow(lk.addr, a, 'Saved')}${cmpRow(a, lk.addr, 'Pasted')}</div>
    <button class="bt sm pri" data-to="${lk.addr}">Send to ${esc(lk.name)}’s saved address instead</button></div></div>`;
  return `<div class="res">${ic('alert')}<div><b>A new address on the ${netName(netOfAddr(a))}</b><p>Nobody you’ve saved. Fine if you expected it, but check it with the person another way first.</p></div><button class="bt sm" data-to="${a}">Use it</button></div>`;
};
const diffCount = (a, b) => [...a].filter((ch, i) => ch !== b[i]).length;
const cmpRow = (a, b, lab) => { let k = 0; return `<div class="cr2"><span class="cl2">${lab}</span><span class="chs">${a.split('-').map(g => `<span class="g">${[...g].map(ch => { const i = k++; return `<i class="${ch !== b[i] ? 'df' : ''}" style="--i:${i}">${ch}</i>`; }).join('')}</span>${(k++, '')}`).join('')}</span></div>`; };
const quote = f => {
  const A1 = coin(f.from), B = coin(f.to), u = parseFloat(String(f.u || '').replace(/[^\d.]/g, '')) || 0;
  if (!u) return { ok: false, out: 0 };
  if (u > hold(A1.id)) return { ok: false, out: 0, err: `That’s more than the ${units(hold(A1.id), A1.id)} you have.` };
  const gv = u * A1.price, fee = gv * .006, out = (gv - fee) / B.price;
  return { ok: true, u, gv, fee, out, rate: A1.price / B.price };
};
const quoteDl = (f, q) => q.ok ? `<div><dt>Rate</dt><dd>1 ${coin(f.from).sym} = ${q.rate.toLocaleString('en-GB', { maximumFractionDigits: coin(f.to).dp })} ${coin(f.to).sym}</dd></div><div><dt>Ebb’s fee, 0.6%</dt><dd>${gbp(q.fee)}</dd></div><div><dt>Price may move by</dt><dd>Up to 0.5% before it lands</dd></div>` : `<div><dt>Rate</dt><dd>1 ${coin(f.from).sym} = ${(coin(f.from).price / coin(f.to).price).toLocaleString('en-GB', { maximumFractionDigits: coin(f.to).dp })} ${coin(f.to).sym}</dd></div><div><dt>Ebb’s fee</dt><dd>0.6%, sample</dd></div>`;
const myAddr = n => NETS[n].pre + '-' + ({ btc: 'R0SA-7HQE-K2LM-WB4T-9DNC', eth: 'R0SA-PX3V-6TQA-MN8E-2KWY', sol: 'R0SA-ZE5G-H7DQ-41PB-XC9M' })[n];
const codeCells = a => { const r = rng([...a].reduce((s, ch) => s * 31 + ch.charCodeAt(0) | 0, 7)), N = 21, out = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const cx = x - 10, cy = y - 10, d = Math.hypot(cx, cy); if (d > 10.4) continue; if (Math.abs(cx) < 4 && Math.abs(cy) < 2) continue; if (r() < .52) out.push(`<i style="--x:${x};--y:${y};--d:${(Math.atan2(cy, cx) + Math.PI + d * .9).toFixed(2)}"></i>`); } return out.join(''); };
const SAFE = [
  { id: 'pk', name: 'Passkey on this phone', ic: 'key', todo: 'Sign in with your face or fingerprint instead of a password.', done: 'On. Your face or fingerprint opens Ebb.', act: 'Turn on' },
  { id: 'phrase', name: 'Recovery phrase written down', ic: 'lock', todo: '12 words that bring your wallet back on a new phone. Write them on paper, never in a screenshot or a note app.', done: 'You said you wrote it on paper. Ebb never shows or asks for it here.', act: 'I’ve written it down' },
  { id: 'friends', name: 'Two people who can vouch for you', ic: 'users', todo: 'If you lose the phrase, two of them together can help you back in. They can’t touch your coins.', done: 'Kai and Ada can help you recover. Neither can move your coins.', act: 'Pick two' },
  { id: 'apps', name: 'No site can spend everything', ic: 'link', todo: 'One or more sites can still spend all of a coin.', done: 'Every site is either stopped or capped.', act: 'Review' },
];
const safeScore = () => { const s = S.safe || {}; const n = SAFE.filter(x => x.id === 'apps' ? !apprs().some(a => a.lim === 'all') : s[x.id]).length; return n / SAFE.length; };
const safeLeft = () => { const n = Math.round((1 - safeScore()) * SAFE.length); return n ? `${n} thing${n > 1 ? 's' : ''}` : 'Nothing'; };
