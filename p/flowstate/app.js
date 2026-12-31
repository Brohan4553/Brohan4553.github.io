const { $, $$, esc, toast } = Kit;
const S = Kit.S, clone = o => JSON.parse(JSON.stringify(o));
const P = { trigger: 'M13 3 5 14h6l-1 7 8-11h-6z', wait: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', cond: 'M12 3v7m0 0-6 7m6-7 6 7M6 17v4m12-4v4', email: 'M3 6h18v12H3zM3 7l9 6 9-6', sms: 'M4 5h16v11H9l-5 4z', push: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4', tag: 'M3 12 12 3h9v9l-9 9zM16.5 7.5h.01', end: 'M5 21V4h11l-2 4 2 4H5' };
const ic = (p, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
const UI = { back: 'M15 5l-7 7 7 7', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', undo: 'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3', redo: 'M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3', play: 'M7 4.5 19 12 7 19.5z', pause: 'M8 5v14M16 5v14', again: 'M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4', fit: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', x: 'M6 6l12 12M18 6 6 18', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', copy: 'M8 8h12v12H8zM4 16V4h12', chev: 'M6 9l6 6 6-6', warn: 'M12 3 2 20h20zM12 10v4M12 17h.01', check: 'M4 12l5 5L20 6', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4', dots: 'M5 12h.01M12 12h.01M19 12h.01', list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z', home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z', users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M19 21a7 7 0 0 0-3-5.7', runs: 'M4 6h4v4H4zM10 14h4v4h-4zM16 6h4v4h-4zM6 10v2a2 2 0 0 0 2 2h2M18 10v2a2 2 0 0 1-2 2h-2', cog: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19 12l2-1-1-3-2 .3-1.5-1.6.3-2-3-1-1 2h-2l-1-2-3 1 .3 2L5 7.3 3 7 2 10l2 1v2l-2 1 1 3 2-.3 1.5 1.6-.3 2 3 1 1-2h2l1 2 3-1-.3-2 1.6-1.5 2 .3 1-3-2-1z' };
const u = (k, cls) => ic(UI[k], cls);
const first = p => p.name.split(' ')[0];
const ini = p => p.name.split(' ').map(w => w[0]).join('');
const HUE = { lena: '#3557FF', tom: '#0E93A8', aiko: '#169B6E', ben: '#1E4E79', ella: '#C2410C', noah: '#5E6672', omar: '#A15C00', pia: '#0F766E', jonas: '#1D4ED8', maya: '#B45309', luis: '#15803D', ali: '#0369A1', sofia: '#9F1239', hana: '#4D7C0F' };
const av = (p, cls = '') => `<span class="av ${cls}" style="--h:${HUE[p.id] || '#3557FF'}" aria-hidden="true">${ini(p)}</span>`;
const gd = (k, cls = '') => { const g = GOODS[k]; return g ? `<i class="gd ${cls}" style="--gx:${(g.i % 3) * 50}%;--gy:${(g.i / 3 | 0) * 100}%" role="img" aria-label="${esc(g.name)}"></i>` : '' };
const eur = n => '€' + (Number.isInteger(n) ? n : n.toFixed(2));

/* ---------- reading a journey ---------- */
const flowOf = id => S.flows[id];
const node = (f, id) => f.nodes.find(n => n.id === id);
const ins = (f, id) => f.edges.filter(e => e[2] === id);
const opName = (k, op) => (OPS[FIELDS[k].kind].find(o => o[0] === op) || ['', ''])[1];
const rule = ([k, op, v]) => FIELDS[k].kind === 'bool' ? `${FIELDS[k].name} ${opName(k, op)}` : `${FIELDS[k].name} ${opName(k, op)} ${FIELDS[k].unit || ''}${v || '…'}`;
const sum = n => { const c = n.cfg; switch (n.type) {
  case 'trigger': return `When: ${c.event}`;
  case 'wait': return `${c.n} ${c.n == 1 ? c.unit.replace(/s$/, '') : c.unit}${c.quiet ? ', not at night' : ''}`;
  case 'cond': return c.rules.length ? c.rules.map(rule).join(c.all ? ' and ' : ' or ') : 'No rules yet';
  case 'email': return (c.subject ? `“${c.subject}”` : 'No subject yet') + (c.code ? `, with a ${c.pct}% code` : '');
  case 'sms': return c.text ? c.text.slice(0, 54) + (c.text.length > 54 ? '…' : '') : 'No text yet';
  case 'push': return c.title || 'No title yet';
  case 'tag': return c.tag ? `Tag: ${c.tag}` : 'No tag yet';
  case 'end': return c.reason || 'Finished';
} };
const title = n => n.type === 'cond' ? (n.cfg.label || 'Condition') : TYPES[n.type].name;
const problems = f => { const E = []; const add = (id, m) => E.push({ id, m });
  for (const n of f.nodes) { const t = TYPES[n.type], c = n.cfg;
    if (!t.noIn && !ins(f, n.id).length) add(n.id, 'Nothing leads to this step');
    for (const p of t.ports) if (!f.edges.some(e => e[0] === n.id && e[1] === p)) add(n.id, p === 'out' ? 'No next step. Connect one, or an End' : `The “${p}” path goes nowhere`);
    if (n.type === 'email' && !c.subject.trim()) add(n.id, 'The email has no subject');
    if (n.type === 'tag' && !c.tag.trim()) add(n.id, 'Name the tag');
    if (n.type === 'cond' && !c.rules.length) add(n.id, 'Add at least one rule');
    if (n.type === 'cond' && c.rules.some(r => FIELDS[r[0]].kind !== 'bool' && !String(r[2]).trim())) add(n.id, 'A rule has no value');
    if (n.type === 'sms' && !S.chan.sms) add(n.id, 'SMS was disconnected at 07:30. Reconnect it in Settings');
    if (n.type === 'sms' && (c.text || '').length > 160) add(n.id, 'The text is over 160 characters');
    if (n.type === 'sms' && !(c.text || '').trim()) add(n.id, 'The SMS has no text');
  } return E };
const pass = (n, p) => { const c = n.cfg, res = c.rules.map(([k, op, v]) => { const x = p[k], f = FIELDS[k].kind; let ok = false;
    if (f === 'num') ok = op === 'gt' ? +x > +v : op === 'lt' ? +x < +v : +x === +v;
    else if (f === 'text') { const list = String(v).toUpperCase().split(',').map(s => s.trim()).filter(Boolean), X = String(x).toUpperCase().trim(); ok = op === 'in' ? list.includes(X) : op === 'eq' ? X === list[0] : X !== list[0] }
    else ok = op === 'yes' ? !!x : !x; return ok });
  return { ok: c.all ? res.every(Boolean) : res.some(Boolean), res } };

/* ---------- time: one simulation for the test, the runs, the canvas counts and the cover ---------- */
const DN = ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'Monday'];
const qMin = s => +s.slice(0, 2) * 60 + +s.slice(3);
const hm = t => { const m = ((Math.round(t) % DAY) + DAY) % DAY; return String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0') };
const wk = t => DN[Math.floor(t / DAY) % 7].slice(0, 3) + ' ' + hm(t);
const rel = t => { const d = Math.floor(t / DAY); return (d === 2 ? 'Today' : d === 1 ? 'Yesterday' : d === 3 ? 'Tomorrow' : DN[d % 7].slice(0, 3)) + ' ' + hm(t) };
const relIn = t => rel(t).replace(/^(Today|Yesterday|Tomorrow)/, w => w.toLowerCase());
const quiet = (t, qh) => { const m = ((t % DAY) + DAY) % DAY; return m >= qMin(qh[0]) || m < qMin(qh[1]) };
const morning = (t, qh) => { const m = t % DAY; return t - m + (m >= qMin(qh[0]) ? DAY : 0) + qMin(qh[1]) };
const durOf = c => c.n * (c.unit === 'minutes' ? 1 : c.unit === 'hours' ? 60 : DAY);
const fill = (s, p) => String(s || '').replace(/\{first name\}/g, first(p)).replace(/\{first item\}/g, (GOODS[p.items[0]]?.name || 'item').toLowerCase());
const simulate = (f, p, t0, o = {}) => {
  const qh = o.qh || S.qh, smsOk = o.smsOk || (() => S.chan.sms), E = []; let end = 'done';
  const add = (t, n, k, txt, x = {}) => E.push(Object.assign({ t, n: n.id, type: n.type, k, txt }, x));
  let n = f.nodes.find(x => x.type === 'trigger'), t = t0;
  for (let i = 0; i < 60 && n; i++) { const c = n.cfg; let port = 'out';
    if (n.type === 'trigger') add(t, n, 'enter', `${c.event}, ${eur(p.cart)} in the cart`);
    else if (n.type === 'wait') { add(t, n, 'wait', `Waits ${sum(n).replace(', not at night', '')}`); let e = t + durOf(c);
      if (c.quiet && quiet(e, qh)) { add(e, n, 'hold', `The wait ends at ${hm(e)}, in quiet hours. Held until ${qh[1]}`); e = morning(e, qh) }
      if (p.ordered && p.ordered < e) { add(p.ordered, n, 'stop', 'Ordered before the wait ended, so the journey stops'); end = 'stopped'; break }
      t = e; add(t, n, 'woke', 'Wait over') }
    else if (n.type === 'cond') { const v = pass(n, p); port = v.ok ? 'yes' : 'no'; add(t, n, 'branch', `${title(n)} ${v.ok ? 'Yes' : 'No'}`, { port, why: c.rules.map((r, k) => [v.res[k], rule(r)]) }) }
    else if (n.type === 'email') { if (p.bounce) { add(t, n, 'fail', 'Email bounced: the address does not exist'); end = 'stopped'; break } add(t, n, 'send', `Email: “${fill(c.subject, p) || 'No subject'}”`, { ch: 'email' }) }
    else if (n.type === 'sms') { if (!p.phone) add(t, n, 'skip', 'No phone number, so no text'); else if (!smsOk(t)) add(t, n, 'fail', 'Text not sent: SMS was disconnected'); else add(t, n, 'send', 'Text message', { ch: 'sms' }) }
    else if (n.type === 'push') { if (!p.app) add(t, n, 'skip', 'No app, so no push'); else add(t, n, 'send', `Push: “${fill(c.title, p)}”`, { ch: 'push' }) }
    else if (n.type === 'tag') add(t, n, 'tag', `Tagged “${c.tag}”`);
    else if (n.type === 'end') { add(t, n, 'end', `Finished: ${c.reason}`); break }
    const e = f.edges.find(e => e[0] === n.id && e[1] === port);
    if (!e) { add(t, n, 'stuck', `Stops here: nothing is connected to ${port === 'out' ? 'the next step' : 'the “' + port + '” path'}`); end = 'stuck'; break }
    n = node(f, e[2]) }
  return { E, end } };
/* the runs list: what happened to each customer up to now (Thursday 11:20) */
const runSmsOk = t => !(t >= SMS_DOWN && (!S.chan.sms || t < NOW));
const runList = () => { const f = S.flows.cart; if (!f) return [];
  return CUSTOMERS.map(c => { const { E, end } = simulate(f, c, c.start, { smsOk: runSmsOk }); const past = E.filter(e => e.t <= NOW), fut = E.filter(e => e.t > NOW);
    const st = fut.length ? 'waiting' : end === 'done' ? 'done' : 'stopped', last = past[past.length - 1], got = past.filter(e => e.k === 'send');
    const note = st === 'waiting' ? `Waiting until ${relIn(fut[0].t)}` : st === 'stopped' ? last.txt : got.length ? `Got ${got.length === 1 ? 'one message' : got.length + ' messages'}. ${last.txt}` : (past.find(e => e.k === 'skip' || e.k === 'fail') || last).txt.replace(/, so no .*/, ', so got nothing');
    return { c, E, past, fut, st, last, note, at: last ? last.n : null } }).sort((a, b) => b.c.start - a.c.start) };
const counts = R => { const C = {}; R.forEach(r => { const seen = new Set(r.past.map(e => e.n)); seen.forEach(id => { const k = C[id] = C[id] || { thru: 0, wait: 0, skip: 0 }; if (r.st === 'waiting' && r.at === id) k.wait++; else k.thru++ }); r.past.filter(e => e.k === 'skip' || e.k === 'fail').forEach(e => C[e.n].skip++) }); return C };

/* ---------- messages: one renderer for the editor preview, the test phone and the cover ---------- */
const INTRO = { 'Your cart is waiting': 'we kept everything as you left it.', 'Still thinking it over?': 'here is what you picked, in case you want another look.', 'Welcome to the shop': 'thanks for joining Northpine.', 'How was your order?': 'tell us how it went, in one tap.', 'We have missed you': 'here is what is new since your last order.' };
const emailHTML = (c, p) => { const tot = cartOf(p.items), off = c.code ? tot * c.pct / 100 : 0;
  return `<article class="em"><header><span class="em-lg"><i></i>Northpine</span><small>hello@northpine.shop</small></header><h4>${esc(fill(c.subject, p) || 'No subject yet')}</h4><p>Hi ${esc(first(p))}, ${esc(INTRO[c.tpl] || INTRO['Your cart is waiting'])}</p>
  <ul class="em-it">${p.items.map(k => `<li>${gd(k)}<span>${esc(GOODS[k].name)}</span><b>${eur(GOODS[k].price)}</b></li>`).join('')}</ul><p class="em-tot"><span>Cart</span><b>${eur(tot)}</b></p>${c.code ? `<p class="em-cd"><code>BACK${c.pct}</code><span>takes ${eur(off)} off, once, within 48 hours</span></p>` : ''}<span class="em-bt">Back to your cart</span></article>` };
const smsHTML = (c, p) => `<div class="tx"><small>NORTHPINE</small><p>${esc(fill(c.text, p) || 'No text yet')}</p></div>`;
const pushHTML = (c, p) => `<div class="pu"><span class="pu-ic">N</span><div><b>${esc(fill(c.title, p) || 'No title yet')}</b><p>${esc(fill(c.body, p))}</p></div>${gd(p.items[0])}</div>`;
const msgHTML = (n, p) => n.type === 'email' ? emailHTML(n.cfg, p) : n.type === 'sms' ? smsHTML(n.cfg, p) : n.type === 'push' ? pushHTML(n.cfg, p) : '';

/* ---------- shared chrome ---------- */
const STAT = { live: 'Live', draft: 'Draft', paused: 'Paused' };
const pill = s => `<span class="st st-${s}"><i></i>${STAT[s]}</span>`;
const RES = { done: 'Finished', waiting: 'Waiting', stopped: 'Stopped' };
const dot = s => `<span class="rs rs-${s}"><i></i>${RES[s]}</span>`;
const NAV = [['home', 'Journeys', 'home'], ['people', 'Customers', 'users'], ['runs', 'Runs', 'runs'], ['settings', 'Settings', 'cog']];
const topbar = k => `<header class="tp"><a class="lg" href="#home" aria-label="Flowstate, journeys"><b></b>Flowstate</a><nav aria-label="Main">${NAV.map(([h, t]) => `<a href="#${h}" ${k === h ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav><button class="bt pr" data-new>${u('plus')}<span>New journey</span></button></header>
  <nav class="tb" aria-label="Main">${NAV.map(([h, t, i]) => `<a href="#${h}" ${k === h ? 'aria-current="page"' : ''}>${u(i)}<span>${t}</span></a>`).join('')}</nav>`;
const mini = f => { const xs = f.nodes.map(n => n.x), ys = f.nodes.map(n => n.y), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 + 248, h = Math.max(...ys) - y0 + 90;
  return `<svg class="mini" viewBox="${x0 - 20} ${y0 - 20} ${w + 40} ${h + 40}" aria-hidden="true">${f.edges.map(([a, p, b]) => { const A = node(f, a), B = node(f, b); if (!A || !B) return ''; const ax = A.x + 124 + (p === 'yes' ? -54 : p === 'no' ? 54 : 0), ay = A.y + 70, bx = B.x + 124, by = B.y; return `<path pathLength="1" d="M${ax} ${ay}C${ax} ${ay + 40} ${bx} ${by - 40} ${bx} ${by}"/>` }).join('')}${f.nodes.map(n => `<rect x="${n.x}" y="${n.y}" width="248" height="70" rx="14" style="--c:${TYPES[n.type].c}"/>`).join('')}</svg>` };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/* sections play their own entrance once they scroll in */
const reveal = r => { const L = $$('[data-in]', r); if (calm() || !('IntersectionObserver' in window)) return L.forEach(e => e.classList.add('in'));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' }); L.forEach(e => io.observe(e)) };

/* ---------- views ---------- */
const V = {}, M = {};
V.home = () => { const L = Object.entries(S.flows), q = (S.q || '').toLowerCase(), fl = S.filter || 'all', rows = L.filter(([, f]) => (fl === 'all' || f.status === fl) && f.name.toLowerCase().includes(q));
  const R = runList(), cart = S.flows.cart, fails = R.filter(r => r.past.some(e => e.k === 'fail' && e.type === 'sms')), none = R.filter(r => r.st === 'done' && !r.past.some(e => e.k === 'send'));
  const names = L2 => L2.map(r => r.c.name).join(' and ');
  const fix = [];
  if (!S.chan.sms) fix.push({ t: 'SMS has been disconnected since 07:30', d: fails.length ? `${fails.length === 1 ? 'One text' : fails.length + ' texts'} did not send, to ${names(fails)}. More will fail until it is back.` : 'Texts can’t send until it is back.', a: ['settings', 'Reconnect SMS'] });
  if (cart && none.length) fix.push({ t: `${none.length === 1 ? 'One customer' : none.length + ' customers'} without the app got nothing`, d: `${names(none)} went down the No path, so the push was skipped and nothing else follows.`, a: ['editor/cart', 'Open the journey'] });
  L.filter(([, f]) => f.status !== 'live' && problems(f).length).forEach(([id, f]) => { const k = problems(f).length; fix.push({ t: `${f.name} has ${k} ${k === 1 ? 'problem' : 'problems'}`, d: 'It can’t be published until they are fixed.', a: ['editor/' + id, 'Fix them'] }) });
  const next = R.filter(r => r.st === 'waiting').map(r => ({ r, e: r.fut.find(e => ['send', 'fail', 'skip'].includes(e.k)) })).filter(x => x.e).sort((a, b) => a.e.t - b.e.t);
  const inside = R.filter(r => r.st === 'waiting').length;
  return `${topbar('home')}<main class="pg"><div class="ph"><div><h1>Journeys</h1><p class="mu">Northpine, today at 11:20. Messages that go out on their own when a customer does something, or doesn’t.</p></div></div>
  <div class="hx">
   <section class="fx" data-in aria-labelledby="fx-h"><h2 id="fx-h" class="h3">Needs fixing</h2>${fix.length ? `<ul>${fix.map((x, i) => `<li style="--i:${i}"><b>${esc(x.t)}</b><p>${esc(x.d)}</p><a class="bt sm" href="#${x.a[0]}">${x.a[1]}</a></li>`).join('')}</ul>` : `<p class="ok">${u('check')}Nothing needs fixing.</p>`}</section>
   <section class="nx2" data-in aria-labelledby="nx-h"><h2 id="nx-h" class="h3">Sending next</h2>${next.length ? `<ol>${next.map(({ r, e }, i) => { const n = cart && node(cart, e.n); return `<li class="k-${e.k}" style="--i:${i};--c:${n ? TYPES[n.type].c : '#3557FF'}"><time><span>${rel(e.t).split(' ')[0]}</span><b>${hm(e.t)}</b></time><a href="#person/${r.c.id}">${av(r.c)}<span><b>${esc(r.c.name)}</b><small>${e.k === 'send' ? esc(e.txt) : e.k === 'fail' ? 'Text won’t send while SMS is disconnected' : esc(e.txt)}</small></span></a></li>` }).join('')}</ol>` : '<p class="mu">Nothing is due.</p>'}</section>
  </div>
  <h2 class="h2">All journeys</h2>
  <div class="bar"><div class="tabs" role="group" aria-label="Show">${[['all', 'All'], ['live', 'Live'], ['draft', 'Draft'], ['paused', 'Paused']].map(([k, t]) => `<button data-filter="${k}" aria-pressed="${fl === k}">${t}<span>${k === 'all' ? L.length : L.filter(([, f]) => f.status === k).length}</span></button>`).join('')}</div><label class="srch">${u('search')}<input id="q" type="search" placeholder="Find a journey" value="${esc(S.q || '')}" aria-label="Find a journey"></label></div>
  ${rows.length ? `<ul class="jl" data-in>${rows.map(([id, f], i) => { const pr = problems(f).length, trig = f.nodes.find(n => n.type === 'trigger'); return `<li style="--i:${i}"><a class="jr" href="#editor/${id}"><span class="jm">${mini(f)}</span><span class="jn"><b>${esc(f.name)}</b><small>${esc(trig ? trig.cfg.event : '')}, ${f.nodes.length} steps</small></span>${pill(f.status)}<span class="jx"><b>${id === 'cart' ? inside : '–'}</b><small>inside now</small></span><span class="jx"><b>${pr ? `<em class="pb">${u('warn')}${pr}</em>` : 'v' + f.version}</b><small>${pr ? (pr === 1 ? 'problem' : 'problems') : 'Edited ' + f.edited}</small></span></a><button class="ib" data-menu="${id}" aria-label="More for ${esc(f.name)}" aria-expanded="false">${u('dots')}</button><div class="mn" hidden><button data-dup="${id}">${u('copy')}Duplicate</button>${f.status === 'live' ? `<button data-pause="${id}">Pause</button>` : f.status === 'paused' ? `<button data-resume="${id}">Resume</button>` : ''}<button data-del="${id}" class="dg">${u('trash')}Delete</button></div></li>` }).join('')}</ul>` : `<div class="empty"><p><b>No journeys match.</b> Try another word or show all.</p><button class="bt" data-filter="all" data-clear>Show all journeys</button></div>`}
  <h2 class="h2">Start from a template</h2><ul class="tpl" data-in>${[['cart', 'Bring back abandoned carts', 'Remind people who left items, with a discount only where it pays.'], ['welcome', 'Welcome new customers', 'Helpful emails over the first week.'], ['review', 'Ask for a review', 'After delivery, ask once and then stop.']].map(([k, t, d], i) => `<li style="--i:${i}"><span class="tm">${mini(FLOWS[k])}</span><b>${t}</b><p>${d}</p><button class="bt" data-tpl="${k}">Use template</button></li>`).join('')}</ul><p class="fine">Sample shop, journeys and customers for a concept.</p></main>` };
M.home = (_, r) => { reveal(r); const q = $('#q', r); q.addEventListener('input', () => { S.q = q.value; Kit.save(); clearTimeout(q._t); q._t = setTimeout(() => { Kit.paint(true); const n = $('#q'); n.focus(); n.setSelectionRange(n.value.length, n.value.length) }, 160) }) };

const newId = () => 'j' + Math.random().toString(36).slice(2, 7);
const nid = () => 'k' + Math.random().toString(36).slice(2, 7);
const create = (from) => { const id = newId(), f = from ? clone(FLOWS[from]) : { name: 'Untitled journey', nodes: [{ id: nid(), type: 'trigger', x: 300, y: 60, cfg: { event: 'Signed up', note: '' } }], edges: [] }; Object.assign(f, { name: from ? f.name + ' (copy)' : f.name, status: 'draft', version: 1, edited: 'Just now' }); S.flows[id] = f; Kit.save(); Kit.go('editor/' + id) };

/* ---------- the editor ---------- */
const W = 248;
const phoneFirst = () => matchMedia('(max-width: 760px)').matches;
V.editor = id => { const f = flowOf(id); if (!f) return `${topbar('home')}<main class="pg"><div class="empty"><p><b>That journey no longer exists.</b> It may have been deleted.</p><a class="bt" href="#home">Back to journeys</a></div></main>`;
  const mode = S.edView || (phoneFirst() ? 'steps' : 'canvas');
  return `<div class="ed" data-mode="${mode}">
  <header class="et"><a class="ib" href="#home" aria-label="Back to journeys">${u('back')}</a><input class="nm" value="${esc(f.name)}" aria-label="Journey name"><span class="sts"></span><span class="sp"></span>
  <div class="vt" role="group" aria-label="View"><button data-ev="canvas" aria-pressed="${mode === 'canvas'}">${u('grid')}<span>Canvas</span></button><button data-ev="steps" aria-pressed="${mode === 'steps'}">${u('list')}<span>Steps</span></button></div>
  <button class="ib" data-undo aria-label="Undo" title="Undo (Ctrl+Z)">${u('undo')}</button><button class="ib" data-redo aria-label="Redo" title="Redo (Ctrl+Shift+Z)">${u('redo')}</button>
  <button class="bt" data-test>${u('play')}<span>Test journey</span></button><button class="bt pr" data-pub>Publish</button></header>
  <aside class="pal" aria-label="Steps you can add"><h2>Add a step</h2><p class="mu">Drag onto the canvas, or click to add after the selected step.</p><ul>${Object.entries(TYPES).filter(([k]) => k !== 'trigger').map(([k, t]) => `<li><button class="pi" data-add="${k}" style="--c:${t.c}">${ic(P[k])}<span><b>${t.name}</b><small>${t.hint}</small></span></button></li>`).join('')}</ul></aside>
  <div class="cv" aria-label="Journey canvas"><div class="world"><svg class="edges" aria-hidden="true"></svg><div class="nodes"></div><div class="tok" aria-hidden="true" hidden><span></span></div></div>
   <div class="zm"><button class="ib" data-zoom="-1" aria-label="Zoom out">${u('minus')}</button><span class="zv">100%</span><button class="ib" data-zoom="1" aria-label="Zoom in">${u('plus')}</button><button class="ib" data-fit aria-label="Fit the journey on screen">${u('fit')}</button></div>
   <p class="hint">Drag a step to move it. Drag from a dot to connect. Ctrl and scroll to zoom.</p></div>
  <div class="stp" aria-label="Journey as a list of steps"></div>
  <aside class="insp" aria-live="polite"></aside></div>` };

M.editor = (id, r) => { const f = flowOf(id); if (!f) return;
  const ed = $('.ed', r), cv = $('.cv', r), world = $('.world', r), svg = $('.edges', r), box = $('.nodes', r), insp = $('.insp', r), stp = $('.stp', r), tok = $('.tok', r);
  let z = 1, px = 0, py = 0, sel = null, selE = null, mode = 'flow', hist = [], fut = [], drag = null, hits = null, showErr = false, T = null, raf = 0;
  const R = id === 'cart' ? runList() : [], CNT = counts(R);
  const alive = () => cv.isConnected;
  const save = () => { f.edited = 'Just now'; if (f.status === 'live') f.dirty = true; Kit.save(); status() };
  const snap = () => { hist.push(JSON.stringify({ n: f.nodes, e: f.edges })); if (hist.length > 60) hist.shift(); fut = []; btns() };
  const restore = s => { const o = JSON.parse(s); f.nodes = o.n; f.edges = o.e; if (sel && !node(f, sel)) sel = null; selE = null; save(); render() };
  const undo = () => { if (!hist.length) return; fut.push(JSON.stringify({ n: f.nodes, e: f.edges })); restore(hist.pop()); btns(); toast('Undone') };
  const redo = () => { if (!fut.length) return; hist.push(JSON.stringify({ n: f.nodes, e: f.edges })); restore(fut.pop()); btns() };
  const btns = () => { $('[data-undo]', r).disabled = !hist.length; $('[data-redo]', r).disabled = !fut.length };
  const status = () => { const p = problems(f).length; $('.sts', r).innerHTML = `${pill(f.status)}${f.dirty ? '<span class="dirty">Unpublished changes</span>' : ''}${p ? `<button class="pb" data-errs data-n="${p}" aria-label="${p} ${p === 1 ? 'problem' : 'problems'}">${u('warn')}${p} ${p === 1 ? 'problem' : 'problems'}</button>` : ''}` };
  const view = () => { world.style.transform = `translate(${px}px,${py}px) scale(${z})`; cv.style.backgroundPosition = `${px}px ${py}px`; cv.style.backgroundSize = `${24 * z}px ${24 * z}px`; $('.zv', r).textContent = Math.round(z * 100) + '%' };
  const toWorld = (cx, cy) => { const b = cv.getBoundingClientRect(); return [(cx - b.left - px) / z, (cy - b.top - py) / z] };
  const el = id => box.querySelector(`[data-id="${id}"]`);
  const port = (n, p) => { const e = el(n.id), h = e ? e.offsetHeight : 80; return p === 'in' ? [n.x + W / 2, n.y] : [n.x + W * (p === 'yes' ? .28 : p === 'no' ? .72 : .5), n.y + h] };
  const curve = (a, b) => { const d = Math.max(44, Math.abs(b[1] - a[1]) / 2); return `M${a[0]} ${a[1]}C${a[0]} ${a[1] + d} ${b[0]} ${b[1] - d} ${b[0]} ${b[1]}` };
  const errs = () => { const E = problems(f), by = {}; E.forEach(e => (by[e.id] = by[e.id] || []).push(e.m)); return by };
  const drawEdges = (tmp) => { svg.innerHTML = f.edges.map((e, i) => { const A = node(f, e[0]), B = node(f, e[2]); if (!A || !B) return ''; const m = port(A, e[1]), n2 = port(B, 'in'), d = curve(m, n2), on = hits && hits.edges.includes(i), s = selE === i;
      return `<g class="eg ${s ? 'sel' : ''} ${on ? 'hit' : ''} p-${e[1]}" data-e="${i}"><path class="hl" d="${d}"/><path class="ln" d="${d}"/>${e[1] !== 'out' ? `<text x="${(m[0] + n2[0]) / 2}" y="${(m[1] + n2[1]) / 2 - 6}" text-anchor="middle">${e[1] === 'yes' ? 'Yes' : 'No'}</text>` : ''}</g>` }).join('') + (tmp ? `<path class="tmp" d="${tmp}"/>` : '') };
  const chip = n => { const k = CNT[n.id]; if (!k || mode === 'test') return ''; const parts = [k.thru ? ['', `${k.thru} through`] : '', k.wait ? ['w', `${k.wait} waiting`] : '', k.skip ? ['s', `${k.skip} ${n.type === 'sms' ? 'not sent' : 'skipped'}`] : ''].filter(Boolean);
    return `<span class="cc" title="Customers since Tuesday">${parts.map(([c, t]) => `<span class="${c}" data-n="${t.split(' ')[0]}">${t}</span>`).join('')}</span>` };
  const nodeHTML = (n, E) => { const t = TYPES[n.type], e = E[n.id], s = sel === n.id, h = hits && hits.nodes.includes(n.id);
    return `<div class="nd t-${n.type} ${s ? 'sel' : ''} ${e && showErr ? 'bad' : ''} ${h ? 'hit' : ''}" data-id="${n.id}" style="left:${n.x}px;top:${n.y}px;--c:${t.c}" tabindex="0" role="button" aria-pressed="${s}" aria-label="${esc(title(n))}: ${esc(sum(n))}${e ? '. Problem: ' + esc(e.join(', ')) : ''}">
    ${t.noIn ? '' : '<span class="pin" aria-hidden="true"></span>'}${chip(n)}<div class="nh">${ic(P[n.type])}<b>${esc(title(n))}</b>${e ? `<span class="eb" title="${esc(e.join('. '))}">${u('warn')}</span>` : ''}</div><p>${esc(sum(n))}</p>
    ${t.ports.map(p => `<span class="po po-${p} ${f.edges.some(e => e[0] === n.id && e[1] === p) ? 'cn' : ''}" data-port="${p}" title="Drag to connect${p !== 'out' ? ' the ' + p + ' path' : ''}">${p !== 'out' ? `<em>${p === 'yes' ? 'Yes' : 'No'}</em>` : ''}</span>`).join('')}</div>` };
  const canvas = () => { const E = errs(); box.innerHTML = f.nodes.map(n => nodeHTML(n, E)).join(''); drawEdges(); status(); steps(); btns() };
  const render = () => { canvas(); inspector() };
  const fit = () => { const W0 = cv.clientWidth, H0 = cv.clientHeight; if (!W0 || !f.nodes.length) return; const xs = f.nodes.map(n => n.x), ys = f.nodes.map(n => n.y), x0 = Math.min(...xs), y0 = Math.min(...ys), bw = Math.max(...xs) - x0 + W, bh = Math.max(...ys) - y0 + 100; z = Math.max(.35, Math.min(1.05, (W0 - 80) / bw, (H0 - 90) / bh)); px = (W0 - bw * z) / 2 - x0 * z; py = Math.max(28, (H0 - bh * z) / 2) - y0 * z + 10; view() };
  const zoomAt = (k, cx, cy) => { const b = cv.getBoundingClientRect(); cx = cx ?? b.left + b.width / 2; cy = cy ?? b.top + b.height / 2; const [wx, wy] = toWorld(cx, cy); z = Math.max(.3, Math.min(1.8, z * k)); px = cx - b.left - wx * z; py = cy - b.top - wy * z; view() };
  const select = (id, focus) => { if (mode === 'test') stopTest(); sel = id; selE = null; mode = id ? 'node' : 'flow'; $$('.nd', box).forEach(n => { const on = n.dataset.id === id; n.classList.toggle('sel', on); n.setAttribute('aria-pressed', on) }); drawEdges(); inspector(); steps(); if (focus && id) el(id)?.focus({ preventScroll: true }); ed.classList.toggle('sheet', !!id && phoneFirst()) };
  const canConnect = (a, b) => a !== b && !TYPES[node(f, b).type].noIn;
  const connect = (a, p, b) => { if (!canConnect(a, b)) return toast(node(f, b)?.type === 'trigger' ? 'Nothing can lead into the trigger' : 'A step can’t lead to itself'); snap(); f.edges = f.edges.filter(e => !(e[0] === a && e[1] === p)); f.edges.push([a, p, b]); save(); render() };
  const freePort = n => TYPES[n.type].ports.find(p => !f.edges.some(e => e[0] === n.id && e[1] === p));
  const DEF = { wait: { n: 1, unit: 'hours', quiet: true }, cond: { label: 'New condition', all: true, rules: [['cart', 'gt', '50']] }, email: { subject: '', tpl: TEMPLATES[0], code: false, pct: 10 }, sms: { text: '' }, push: { title: '', body: '' }, tag: { tag: '' }, end: { reason: 'Finished' } };
  const add = (type, x, y) => { snap(); const n = { id: nid(), type, x: 0, y: 0, cfg: clone(DEF[type]) }; const from = sel && node(f, sel), fp = from && freePort(from);
    if (x == null && from) { n.x = from.x + (fp === 'yes' ? -150 : fp === 'no' ? 150 : 0); n.y = from.y + (el(from.id)?.offsetHeight || 80) + 70 } else if (x == null) { const [cx, cy] = toWorld(cv.getBoundingClientRect().left + cv.clientWidth / 2, cv.getBoundingClientRect().top + cv.clientHeight / 2); n.x = cx - W / 2; n.y = cy - 40 } else { n.x = x; n.y = y }
    n.x = Math.round(n.x / 8) * 8; n.y = Math.round(n.y / 8) * 8; f.nodes.push(n); if (x == null && from && fp) f.edges.push([from.id, fp, n.id]); save(); sel = n.id; mode = 'node'; render(); toast(`${TYPES[type].name} added${x == null && from && fp ? ', connected after ' + title(from) : ''}`) };
  const remove = id => { const n = node(f, id); if (!n) return; if (n.type === 'trigger') return toast('Every journey needs its trigger. Change it instead.'); snap(); f.nodes = f.nodes.filter(x => x.id !== id); f.edges = f.edges.filter(e => e[0] !== id && e[2] !== id); sel = null; mode = 'flow'; save(); render(); toast(`${title(n)} deleted. Ctrl+Z brings it back.`) };
  const dup = id => { const n = node(f, id); if (!n || n.type === 'trigger') return; snap(); const c = clone(n); c.id = nid(); c.x += 40; c.y += 40; f.nodes.push(c); sel = c.id; save(); render() };

  /* inspector */
  const fld = (k, lab, html) => `<label class="fd"><span>${lab}</span>${html}</label>`;
  const opts = (list, v) => list.map(o => { const [k, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(k)}" ${String(k) === String(v) ? 'selected' : ''}>${esc(t)}</option>` }).join('');
  const pv = () => CUSTOMERS.find(c => c.id === S.pv) || PEOPLE[0];
  const reach = (n, p) => { const { E } = simulate(f, p, at(2, p.test || '12:00')), hit = E.find(e => e.n === n.id), nm = first(p);
    if (!hit) { const br = [...E].reverse().find(e => e.k === 'branch'); return `${nm} wouldn’t get this. ${br ? `“${title(node(f, br.n))}” sends ${nm} down ${br.port === 'yes' ? 'Yes' : 'No'}.` : 'The journey doesn’t reach this step.'}` }
    return hit.k === 'send' ? `${nm} would get this on ${wk(hit.t)}, if the cart was left at ${p.test}.` : hit.txt + '.' };
  const preview = n => `<div class="pvw"><div class="pvh"><h3>Preview</h3><div class="seg" role="group" aria-label="Preview for">${PEOPLE.map(p => `<button data-pv="${p.id}" aria-pressed="${pv().id === p.id}">${esc(first(p))}</button>`).join('')}</div></div><div class="mprev c-${n.type}">${msgHTML(n, pv())}</div><p class="reach">${esc(reach(n, pv()))}</p></div>`;
  const insBtn = (k, txt) => `<button class="bt sm" data-ins="${txt}" data-into="${k}" type="button">${u('plus')}${txt === '{first name}' ? 'First name' : 'First item'}</button>`;
  const inspector = () => { if (mode === 'test') return testPanel(); const n = sel && node(f, sel);
    if (!n) { const E = problems(f); insp.innerHTML = `<div class="ih"><h2>Journey</h2></div><div class="ib2"><dl class="kv"><div><dt>Status</dt><dd>${pill(f.status)}</dd></div><div><dt>Version</dt><dd>${f.version}${f.dirty ? ', with changes' : ''}</dd></div><div><dt>Steps</dt><dd>${f.nodes.length}</dd></div><div><dt>Inside now</dt><dd>${id === 'cart' ? R.filter(x => x.st === 'waiting').length : '–'}</dd></div></dl>
      <button class="bt pr wd" data-test>${u('play')}Test it with a customer</button>
      <h3>${E.length ? `Fix before publishing (${E.length})` : 'Ready to publish'}</h3>${E.length ? `<ul class="pl">${E.map(e => `<li><button data-show="${e.id}">${u('warn')}<span><b>${esc(title(node(f, e.id)))}</b>${esc(e.m)}</span></button></li>`).join('')}</ul>` : `<p class="ok">${u('check')}Every step is connected and filled in.</p>`}
      ${id === 'cart' ? `<h3>Customers in the last three days</h3><p class="mu sm">The numbers on each step. <a class="lk" href="#runs">See every run</a></p>` : ''}
      <h3>History</h3><ol class="hi">${(f.log || [['v' + f.version, f.edited, 'Current version']]).slice().reverse().map(([v, t, d]) => `<li><b>${v}</b><span>${esc(d)}</span><small>${esc(t)}</small></li>`).join('')}</ol><p class="mu sm">Select a step to change it.</p></div>`; return }
    const c = n.cfg, t = TYPES[n.type]; let b = '';
    if (n.type === 'trigger') b = fld('event', 'Starts when', `<select data-k="event">${opts(EVENTS, c.event)}</select>`) + fld('note', 'Who can enter (optional)', `<input data-k="note" value="${esc(c.note)}" placeholder="Everyone">`);
    if (n.type === 'wait') b = `<div class="row2">${fld('n', 'Wait', `<input data-k="n" type="number" min="1" max="90" value="${c.n}">`)}${fld('unit', 'Unit', `<select data-k="unit">${opts(['minutes', 'hours', 'days'], c.unit)}</select>`)}</div><label class="ck"><input type="checkbox" data-k="quiet" ${c.quiet ? 'checked' : ''}><span>Hold until morning if this ends in quiet hours (${S.qh[0]} to ${S.qh[1]})</span></label>`;
    if (n.type === 'cond') b = fld('label', 'Name', `<input data-k="label" value="${esc(c.label)}">`) + `<div class="seg" role="group" aria-label="Match"><button data-all="1" aria-pressed="${c.all}">All rules</button><button data-all="0" aria-pressed="${!c.all}">Any rule</button></div>
      <ul class="rules">${c.rules.map(([k, op, v], i) => `<li><select data-r="${i}" data-rk="0" aria-label="Field">${opts(Object.entries(FIELDS).map(([a, b]) => [a, b.name]), k)}</select><select data-r="${i}" data-rk="1" aria-label="Test">${opts(OPS[FIELDS[k].kind], op)}</select>${FIELDS[k].kind === 'bool' ? '' : `<input data-r="${i}" data-rk="2" value="${esc(v)}" aria-label="Value" ${FIELDS[k].kind === 'num' ? 'inputmode="decimal"' : ''} placeholder="${FIELDS[k].kind === 'text' ? 'DE, FR' : '0'}">`}<button class="ib sm" data-rdel="${i}" aria-label="Remove rule">${u('x')}</button></li>`).join('')}</ul><button class="bt sm" data-radd>${u('plus')}Add rule</button><p class="mu sm">People who match go down <b>Yes</b>. Everyone else goes down <b>No</b>.</p>
      <ul class="who">${PEOPLE.map(p => { const v = pass(n, p); return `<li>${av(p)}<span><b>${esc(first(p))}</b>, ${eur(p.cart)}, ${p.country}</span><em class="${v.ok ? 'y' : 'n'}">${v.ok ? 'Yes' : 'No'}</em></li>` }).join('')}</ul>`;
    if (n.type === 'email') b = fld('subject', 'Subject', `<input data-k="subject" value="${esc(c.subject)}" placeholder="What the customer sees first">`) + `<div class="ins">${insBtn('subject', '{first name}')}</div>` + fld('tpl', 'Template', `<select data-k="tpl">${opts(TEMPLATES, c.tpl)}</select>`) + `<label class="ck"><input type="checkbox" data-k="code" ${c.code ? 'checked' : ''}><span>Include a one-time discount code</span></label>${c.code ? fld('pct', 'Discount', `<select data-k="pct">${opts([[5, '5%'], [10, '10%'], [15, '15%'], [20, '20%']], c.pct)}</select>`) : ''}` + preview(n);
    if (n.type === 'sms') b = fld('text', 'Text', `<textarea data-k="text" rows="4" maxlength="320">${esc(c.text)}</textarea>`) + `<div class="ins">${insBtn('text', '{first name}')}${insBtn('text', '{first item}')}</div><p class="cnt ${(c.text || '').length > 160 ? 'over' : ''}">${(c.text || '').length} / 160</p>${S.chan.sms ? '' : `<p class="wn">${u('warn')}<span>SMS was disconnected at 07:30, so this step can’t send. <a href="#settings">Reconnect SMS in Settings</a></span></p>`}` + preview(n);
    if (n.type === 'push') b = fld('title', 'Title', `<input data-k="title" value="${esc(c.title)}">`) + fld('body', 'Text', `<input data-k="body" value="${esc(c.body || '')}">`) + `<div class="ins">${insBtn('body', '{first item}')}</div><p class="mu sm">Only people with the app get this. Others skip to the next step.</p>` + preview(n);
    if (n.type === 'tag') b = fld('tag', 'Tag name', `<input data-k="tag" value="${esc(c.tag)}" placeholder="e.g. lapsed-regular">`);
    if (n.type === 'end') b = fld('reason', 'Label for reports', `<input data-k="reason" value="${esc(c.reason)}">`);
    const E = errs()[n.id];
    insp.innerHTML = `<div class="ih" style="--c:${t.c}">${ic(P[n.type])}<h2>${esc(t.name)}</h2><button class="ib x" data-desel aria-label="Close">${u('x')}</button></div><div class="ib2">${E ? `<ul class="pl in">${E.map(m => `<li>${u('warn')}<span>${esc(m)}</span></li>`).join('')}</ul>` : ''}${b}
      <div class="nx"><h3>Next</h3>${t.ports.length ? t.ports.map(p => { const e = f.edges.find(e => e[0] === n.id && e[1] === p); return `<p><span>${p === 'out' ? 'Then' : p === 'yes' ? 'If yes' : 'If no'}</span>${e ? `<button class="lk" data-show="${e[2]}">${esc(title(node(f, e[2])))}</button>` : '<em>Not connected. Drag from the dot below this step.</em>'}</p>` }).join('') : '<p class="mu sm">The journey ends here.</p>'}</div>
      ${n.type !== 'trigger' ? `<div class="na"><button class="bt sm" data-dup>${u('copy')}Duplicate</button><button class="bt sm dg" data-rm>${u('trash')}Delete step</button></div>` : '<p class="mu sm">The trigger can be changed but not deleted.</p>'}</div>` };
  const repaintPreview = n => { const m = $('.mprev', insp), rc = $('.reach', insp); if (m) m.innerHTML = msgHTML(n, pv()); if (rc) rc.textContent = reach(n, pv()) };
  let typing = 0; const edit = fn => { if (!typing) snap(); typing = 1; clearTimeout(edit.t); edit.t = setTimeout(() => typing = 0, 700); fn(); save(); const n = node(f, sel), e = el(sel); if (n && e) { $('p', e).textContent = sum(n); $('.nh b', e).textContent = title(n) } const E = errs(); $$('.nd', box).forEach(d => { const bad = !!E[d.dataset.id]; const had = !!$('.eb', d); if (bad !== had) canvas() }); status() };
  insp.addEventListener('input', e => { const t = e.target, n = node(f, sel); if (t.dataset.p != null) return; if (!n) return;
    if (t.dataset.k) { const k = t.dataset.k, v = t.type === 'checkbox' ? t.checked : t.type === 'number' ? Math.max(1, +t.value || 1) : t.value; edit(() => n.cfg[k] = k === 'pct' ? +v : v); if (t.type === 'checkbox' || t.tagName === 'SELECT') { inspector(); $(`[data-k="${k}"]`, insp)?.focus() } else repaintPreview(n); if (k === 'text') { const c = $('.cnt', insp); c.textContent = `${v.length} / 160`; c.classList.toggle('over', v.length > 160) } }
    if (t.dataset.r != null) { const i = +t.dataset.r, k = +t.dataset.rk; edit(() => { n.cfg.rules[i][k] = t.value; if (k === 0) { n.cfg.rules[i][1] = OPS[FIELDS[t.value].kind][0][0]; n.cfg.rules[i][2] = '' } }); if (t.tagName === 'SELECT') { inspector(); $(`[data-r="${i}"][data-rk="${k}"]`, insp)?.focus() } else { const w = $('.who', insp); if (w) w.outerHTML = `<ul class="who">${PEOPLE.map(p => { const v = pass(n, p); return `<li>${av(p)}<span><b>${esc(first(p))}</b>, ${eur(p.cart)}, ${p.country}</span><em class="${v.ok ? 'y' : 'n'}">${v.ok ? 'Yes' : 'No'}</em></li>` }).join('')}</ul>` } } });
  insp.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) { const pi = e.target.closest('[data-open]'); if (pi && T) { T.open = +pi.dataset.open; phone(true) } return } const n = node(f, sel), d = b.dataset;
    if ('desel' in d) select(null); else if (d.show) { select(d.show, true); center(d.show) } else if ('rm' in d) remove(sel); else if ('dup' in d) dup(sel);
    else if (d.all) { snap(); n.cfg.all = d.all === '1'; save(); render() } else if ('radd' in d) { snap(); n.cfg.rules.push(['country', 'in', '']); save(); render(); $$('.rules li', insp).pop()?.querySelector('input')?.focus() } else if (d.rdel) { snap(); n.cfg.rules.splice(+d.rdel, 1); save(); render() }
    else if (d.pv) { S.pv = d.pv; Kit.save(); $$('[data-pv]', insp).forEach(x => x.setAttribute('aria-pressed', x === b)); const m = $('.mprev', insp); if (m && !calm()) m.animate([{ opacity: .2, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }); repaintPreview(n) }
    else if (d.ins) { const inp = $(`[data-k="${d.into}"]`, insp); if (!inp) return; const s = inp.selectionStart ?? inp.value.length, en = inp.selectionEnd ?? s; inp.value = inp.value.slice(0, s) + d.ins + inp.value.slice(en); inp.focus(); inp.setSelectionRange(s + d.ins.length, s + d.ins.length); inp.dispatchEvent(new Event('input', { bubbles: true })) }
    else if ('test' in d) testStart();
    else if (d.person) { testStart(d.person) } else if ('tplay' in d) { T && (T.playing ? pause() : (T.P >= T.N - 1 ? (T.P = 0, T.open = null, T.seen = -1, play()) : play())) } else if ('tagain' in d) { T.P = 0; T.open = null; T.seen = -1; play() }
    else if (d.drop) { T.p.items = T.p.items.filter(k => k !== d.drop); retest() } else if ('pback' in d) { T.open = null; phone(true) } else if (d.jump != null) { pause(); T.P = +d.jump; draw(true) }
    else if ('tclose' in d) { stopTest(); mode = sel ? 'node' : 'flow'; inspector() } });
  const center = id => { const n = node(f, id); if (!n) return; const b = cv.getBoundingClientRect(); if (!b.width) return; const sx = n.x * z + px, sy = n.y * z + py; if (sx < 20 || sx > b.width - 280 || sy < 20 || sy > b.height - 120) { px = b.width / 2 - (n.x + W / 2) * z; py = b.height / 2 - (n.y + 40) * z; world.style.transition = 'transform .45s cubic-bezier(.2,.8,.2,1)'; view(); setTimeout(() => world.style.transition = '', 460) } };

  /* ---------- the timed test: one customer walks the canvas while their phone gets the real messages ---------- */
  const TIMES = ['09:40', '14:05', '19:40', '20:30', '23:15'];
  const testStart = pid => { const c = CUSTOMERS.find(x => x.id === (pid || S.tp)) || PEOPLE[0]; S.tp = c.id; Kit.save(); sel = null; selE = null;
    T = { p: clone(c), when: c.test || hm(c.start), P: 0, playing: false, open: null, seen: -1 }; mode = 'test'; ed.classList.add('testing'); ed.classList.toggle('sheet', phoneFirst()); canvas(); resim(); testPanel(); setTimeout(() => { if (!alive()) return; if (!phoneFirst()) fit(); play() }, 60) };
  const retest = () => { cancelAnimationFrame(raf); raf = 0; T.playing = false; T.p.cart = cartOf(T.p.items); T.P = 0; T.open = null; T.seen = -1; resim(); testPanel(); play() };
  const resim = () => { const s = simulate(f, T.p, at(2, T.when)); T.E = s.E; T.end = s.end; T.N = T.E.length;
    T.dur = T.E.slice(0, -1).map((a, i) => { const b = T.E[i + 1]; return a.n !== b.n ? 680 : b.t > a.t ? (a.k === 'hold' ? 1500 : 1250) : 320 }) };
  const stopTest = () => { cancelAnimationFrame(raf); raf = 0; if (T) T.playing = false; T = null; hits = null; tok.hidden = true; ed.classList.remove('testing'); if (alive()) canvas() };
  const pause = () => { if (!T) return; T.playing = false; cancelAnimationFrame(raf); raf = 0; ctl() };
  const play = () => { if (!T) return; cancelAnimationFrame(raf); raf = 0; if (calm()) { T.P = T.N - 1; T.playing = false; draw(true); return ctl() } T.playing = true; ctl(); let last = performance.now();
    const step = now => { if (!alive() || !T || !T.playing) return; const dt = now - last; last = now; const i = Math.min(T.N - 2, Math.floor(T.P)); T.P = Math.min(T.N - 1, T.P + dt / (T.dur[i] || 400)); draw(); if (T.P >= T.N - 1) { T.playing = false; ctl(); return } raf = requestAnimationFrame(step) };
    raf = requestAnimationFrame(step) };
  const ctl = () => { const b = $('[data-tplay]', insp); if (b) { b.innerHTML = T.playing ? u('pause') : T.P >= T.N - 1 ? u('again') : u('play'); b.setAttribute('aria-label', T.playing ? 'Pause' : T.P >= T.N - 1 ? 'Play again' : 'Play') } };
  const cl = P => Math.max(0, Math.min(T.N - 1, +P || 0));
  const tAt = P => { P = cl(P); const i = Math.min(T.N - 1, Math.floor(P)), a = T.E[i], b = T.E[i + 1]; return !b || a.n !== b.n ? a.t : a.t + (b.t - a.t) * (P - i) };
  const rest = n => [n.x + W / 2, n.y - 8];
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const ease = k => k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
  const tokAt = P => { P = cl(P); const i = Math.min(T.N - 1, Math.floor(P)), a = T.E[i], b = T.E[i + 1], A = node(f, a.n); if (!A) return null; if (!b || a.n === b.n) return rest(A);
    const B = node(f, b.n), ei = f.edges.findIndex(e => e[0] === a.n && e[2] === b.n && (!a.port || e[1] === a.port)), path = svg.querySelector(`[data-e="${ei}"] .ln`), k = ease(P - i), p0 = port(A, ei >= 0 ? f.edges[ei][1] : 'out'), p1 = port(B, 'in');
    if (k < .16) return lerp(rest(A), p0, k / .16); if (k > .84) return lerp(p1, rest(B), (k - .84) / .16);
    if (!path) return lerp(p0, p1, (k - .16) / .68); const L = path.getTotalLength(), pt = path.getPointAtLength((k - .16) / .68 * L); return [pt.x, pt.y] };
  const draw = (force) => { if (!T || !alive() || !T.N) return; T.P = cl(T.P); const i = Math.min(T.N - 1, Math.floor(T.P)), t = tAt(T.P), q = quiet(t, S.qh) && T.E.some((e, k) => k <= i && e.k === 'hold') && T.E[i].k !== 'woke';
    const ck = $('.clk b', insp); if (ck) { ck.textContent = wk(t) } const mn = $('.clk', insp); if (mn) mn.classList.toggle('night', q); const pt = $('.ph-t', insp); if (pt) { pt.textContent = hm(t); $('.ph-d', insp).textContent = DN[Math.floor(t / DAY) % 7] }
    const sc = $('.scr input', insp); if (sc && document.activeElement !== sc) sc.value = Math.round(T.P * 1000);
    const xy = tokAt(T.P); if (xy) { tok.hidden = false; tok.style.transform = `translate(${xy[0]}px,${xy[1]}px)` }
    if (i !== T.seen || force) { const fresh = i > T.seen; T.seen = i; const seenN = new Set(T.E.slice(0, i + 1).map(e => e.n)), edg = [];
      for (let k = 0; k < i; k++) { const a = T.E[k], b = T.E[k + 1]; if (a.n !== b.n) { const ei = f.edges.findIndex(e => e[0] === a.n && e[2] === b.n && (!a.port || e[1] === a.port)); if (ei >= 0) edg.push(ei) } }
      hits = { nodes: [...seenN], edges: edg }; $$('.nd', box).forEach(d => { d.classList.toggle('hit', seenN.has(d.dataset.id)); d.classList.toggle('now', d.dataset.id === T.E[i].n) }); drawEdges();
      $$('.sr', stp).forEach(s => { s.classList.toggle('hit', seenN.has(s.dataset.sel)); s.classList.toggle('now', s.dataset.sel === T.E[i].n) });
      log(i); phone(force, fresh && !force); if (!phoneFirst() && T.playing) center(T.E[i].n) } };
  const KIND = { enter: 'Entered', wait: 'Waiting', hold: 'Quiet hours', woke: 'Wait over', branch: 'Split', send: 'Sent', skip: 'Skipped', fail: 'Not sent', stop: 'Stopped', end: 'Finished', stuck: 'Stuck', tag: 'Tagged' };
  const log = i => { const L = $('.tlog', insp); if (!L) return; L.innerHTML = T.E.slice(0, i + 1).filter(e => e.k !== 'woke').map(e => { const k = T.E.indexOf(e), n = node(f, e.n); return `<li class="k-${e.k}" style="--c:${n ? TYPES[n.type].c : '#3557FF'}"><button data-jump="${k}"><time>${wk(e.t)}</time><span>${esc(e.txt)}${e.why ? `<small>${e.why.map(([ok, s]) => `${ok ? '✓' : '✗'} ${esc(s)}`).join('<br>')}</small>` : ''}</span></button></li>` }).join('');
    const res = $('.tres', insp); if (res) { if (i >= T.N - 1) { const got = T.E.filter(e => e.k === 'send'), nm = first(T.p), miss = T.E.filter(e => e.k === 'skip' || e.k === 'fail');
      res.hidden = false; const good = T.end === 'done' && got.length && !T.E.some(e => e.k === 'fail'); res.className = 'tres ' + (good ? 'ok' : 'bad'); res.innerHTML = `${good ? u('check') : u('warn')}<span><b>${got.length ? `${nm} got ${got.length === 1 ? 'one message' : got.length + ' messages'}${got.length > 1 ? ` over ${Math.max(1, Math.round((got[got.length - 1].t - T.E[0].t) / DAY))} days` : ''}.` : `${nm} got nothing.`}</b> ${miss.length ? esc(miss.map(m => m.txt).join('. ')) + '.' : ''} ${T.end === 'stuck' ? 'The journey is broken here. Connect the step, then test again.' : esc(T.E[T.N - 1].txt) + '.'}${miss.some(m => m.type === 'sms' && m.k === 'fail') ? ' <a href="#settings">Reconnect SMS</a>' : ''}</span>` } else res.hidden = true } };
  const phone = (force, arrive) => { const scr = $('.ph-scr', insp); if (!scr) return; const i = Math.min(T.N - 1, Math.floor(T.P)), L = T.E.map((e, k) => [e, k]).filter(([e, k]) => k <= i && ['send', 'skip', 'fail', 'hold'].includes(e.k)).reverse();
    if (T.open != null && T.E[T.open]) { const e = T.E[T.open], n = node(f, e.n); scr.className = 'ph-scr open'; scr.innerHTML = `<button class="ph-bk" data-pback>${u('back')}<span>${e.ch === 'email' ? 'Inbox' : 'Back'}</span></button><div class="ph-msg">${n ? msgHTML(n, T.p) : ''}</div>`; return }
    scr.className = 'ph-scr'; const t = tAt(T.P);
    scr.innerHTML = `<p class="ph-d">${DN[Math.floor(t / DAY) % 7]}</p><p class="ph-t">${hm(t)}</p><ol class="ph-n">${L.length ? L.map(([e, k], j) => { const n = node(f, e.n), c = n ? n.cfg : {};
      if (e.k === 'hold') return `<li class="nt nt-q" data-k="${k}">${u('moon')}<span>Quiet hours. Nothing sends until ${esc(S.qh[1])}</span></li>`;
      if (e.k !== 'send') return `<li class="nt nt-x" data-k="${k}">${u('warn')}<span>${esc(e.txt)}</span></li>`;
      const head = e.ch === 'email' ? ['Mail', 'Northpine', fill(c.subject, T.p)] : e.ch === 'sms' ? ['Messages', 'NORTHPINE', fill(c.text, T.p)] : ['Northpine', fill(c.title, T.p), fill(c.body, T.p)];
      return `<li class="nt nt-${e.ch}" data-k="${k}" data-open="${k}" role="button" tabindex="0" aria-label="Open the ${e.ch === 'email' ? 'email' : e.ch === 'sms' ? 'text' : 'notice'}"><span class="nt-a"><i style="--c:${TYPES[n.type].c}">${ic(P[n.type])}</i>${esc(head[0])}<time>${hm(e.t)}</time></span><b>${esc(head[1])}</b><p>${esc(head[2])}</p>${e.ch !== 'sms' ? gd(T.p.items[0], 'nt-g') : ''}</li>` }).join('') : `<li class="ph-e">No notifications</li>`}</ol>`;
    if (arrive && !calm()) { const top = $('.nt', scr); if (top && +top.dataset.k === i) top.animate([{ opacity: 0, transform: 'translateY(-26px) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.34,1.4,.64,1)' }) } };
  const testPanel = () => { if (!T) return; const p = T.p, others = Object.keys(GOODS).filter(k => !p.items.includes(k)), nights = [];
    T.E.forEach((e, k) => { if (e.k === 'hold' && T.N > 1) nights.push([k / (T.N - 1) * 100, (k + 1) / (T.N - 1) * 100]) });
    const pick = PEOPLE.some(x => x.id === p.id) ? PEOPLE : PEOPLE.concat(CUSTOMERS.find(x => x.id === p.id));
    insp.innerHTML = `<div class="ih" style="--c:#3557FF">${u('play')}<h2>Test on the real clock</h2><button class="ib x tx2" data-tclose aria-label="Close test">${u('x')}</button></div><div class="ib2 tst">
    <div class="ppl" role="group" aria-label="Customer">${pick.map(x => `<button data-person="${x.id}" aria-pressed="${p.id === x.id}">${av(x)}<span>${esc(first(x))}</span></button>`).join('')}</div>
    <div class="cart"><div class="cart-h"><b>${esc(first(p))}’s cart</b><span>${eur(p.cart)}</span></div><ul>${p.items.map(k => `<li>${gd(k)}<span>${esc(GOODS[k].name)}</span><b>${eur(GOODS[k].price)}</b><button class="ib sm" data-drop="${k}" aria-label="Remove ${esc(GOODS[k].name)}" ${p.items.length < 2 ? 'disabled' : ''}>${u('x')}</button></li>`).join('')}</ul>
     <div class="row2">${others.length ? `<label class="fd"><span>Add to the cart</span><select data-p="add"><option value="">Choose</option>${others.map(k => `<option value="${k}">${esc(GOODS[k].name)}, ${eur(GOODS[k].price)}</option>`).join('')}</select></label>` : '<span></span>'}<label class="fd"><span>Left the cart at</span><select data-p="when">${[...new Set(TIMES.concat(T.when))].sort().map(x => `<option ${x === T.when ? 'selected' : ''}>${x}</option>`).join('')}</select></label></div>
     <div class="flags"><label class="ck"><input type="checkbox" data-p="opened" ${p.opened ? 'checked' : ''}><span>Opens emails</span></label><label class="ck"><input type="checkbox" data-p="app" ${p.app ? 'checked' : ''}><span>Has the app</span></label><label class="ck"><input type="checkbox" data-p="phone" ${p.phone ? 'checked' : ''}><span>Phone number</span></label></div></div>
    <div class="clk"><button class="ib pl2" data-tplay aria-label="Play">${u('play')}</button><b>${wk(T.E[0].t)}</b><span class="qb">${u('moon')}Quiet hours</span></div>
    <div class="scr"><div class="trk">${nights.map(([a, b]) => `<i class="nb" style="left:${a}%;width:${b - a}%"></i>`).join('')}${T.E.map((e, k) => e.k === 'woke' ? '' : `<i class="tk k-${e.k}" style="left:${T.N > 1 ? k / (T.N - 1) * 100 : 0}%;--c:${TYPES[e.type].c}"></i>`).join('')}</div><input type="range" min="0" max="${Math.max(1, (T.N - 1) * 1000)}" value="${Math.round(T.P * 1000)}" aria-label="Scrub through the journey"><div class="ends"><span>${wk(T.E[0].t)}</span><span>${wk(T.E[T.N - 1].t)}</span></div></div>
    <div class="phn" aria-label="${esc(first(p))}’s phone"><div class="ph-scr"></div></div>
    <div class="tres" hidden></div>
    <h3>What happened</h3><ol class="tlog"></ol><p class="mu sm">Nothing is sent to real customers. The clock follows your quiet hours in Settings.</p></div>`;
    $('.scr input', insp).addEventListener('input', e => { pause(); T.P = +e.target.value / 1000; draw() });
    $('span', tok).textContent = ini(p); tok.style.setProperty('--h', HUE[p.id] || '#3557FF');
    T.seen = -1; draw(true); ctl() };
  insp.addEventListener('change', e => { const t = e.target; if (!T || t.dataset.p == null) return; const k = t.dataset.p;
    if (k === 'add') { if (t.value) { T.p.items.push(t.value); retest() } } else if (k === 'when') { T.when = t.value; retest() } else { T.p[k] = t.checked; retest() } });
  insp.addEventListener('keydown', e => { const pi = e.target.closest('[data-open]'); if (pi && T && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); T.open = +pi.dataset.open; phone(true); $('.ph-bk', insp)?.focus() } });

  /* steps view (phones) */
  const steps = () => { const seen = new Set(); const walk = (id, depth) => { if (!id) return ''; const n = node(f, id); if (!n) return ''; if (seen.has(id)) return `<li class="lp">Joins <button class="lk" data-sel="${id}">${esc(title(n))}</button></li>`; seen.add(id); const E = errs()[id], k = CNT[id];
      let h = `<li><button class="sr ${sel === id ? 'on' : ''}" data-sel="${id}" style="--c:${TYPES[n.type].c}">${ic(P[n.type])}<span><b>${esc(title(n))}</b><small>${esc(sum(n))}</small>${k && mode !== 'test' ? `<em class="sc">${k.thru} through${k.wait ? `, ${k.wait} waiting` : ''}${k.skip ? `, ${k.skip} ${n.type === 'sms' ? 'not sent' : 'skipped'}` : ''}</em>` : ''}</span>${E ? u('warn', 'w') : ''}</button></li>`;
      const t = TYPES[n.type]; if (n.type === 'cond') h += `<li class="br"><div><p>If yes</p><ol>${nxt(id, 'yes', depth)}</ol></div><div><p>If no</p><ol>${nxt(id, 'no', depth)}</ol></div></li>`; else if (t.ports.length) h += nxt(id, 'out', depth); return h };
    const nxt = (id, p, d) => { const e = f.edges.find(e => e[0] === id && e[1] === p); return e ? walk(e[2], d + 1) : `<li class="no"><span>Nothing here yet</span><label class="ad"><select data-addafter="${id}" data-port="${p}" aria-label="Add a step here"><option value="">Add a step</option>${Object.entries(TYPES).filter(([k]) => k !== 'trigger').map(([k, t]) => `<option value="${k}">${t.name}</option>`).join('')}</select>${u('plus')}</label></li>` };
    const t = f.nodes.find(n => n.type === 'trigger'); const tree = walk(t?.id, 0), L = f.nodes.filter(n => !seen.has(n.id));
    stp.innerHTML = `<button class="bt pr wd tbtn" data-test>${u('play')}Test it with a customer</button><ol class="tree">${tree}</ol>${L.length ? `<h3>Not connected (${L.length})</h3><ol class="tree">${L.map(n => `<li><button class="sr ${sel === n.id ? 'on' : ''}" data-sel="${n.id}" style="--c:${TYPES[n.type].c}">${ic(P[n.type])}<span><b>${esc(title(n))}</b><small>${esc(sum(n))}</small></span>${u('warn', 'w')}</button></li>`).join('')}</ol>` : ''}` };
  stp.addEventListener('click', e => { if (e.target.closest('[data-test]')) return testStart(); const b = e.target.closest('[data-sel]'); if (b) select(b.dataset.sel) });
  stp.addEventListener('change', e => { const s = e.target.closest('[data-addafter]'); if (!s || !s.value) return; const from = node(f, s.dataset.addafter); snap(); const n = { id: nid(), type: s.value, x: from.x + (s.dataset.port === 'yes' ? -150 : s.dataset.port === 'no' ? 150 : 0), y: from.y + 150, cfg: clone(DEF[s.value]) }; f.nodes.push(n); f.edges.push([from.id, s.dataset.port, n.id]); save(); sel = n.id; mode = 'node'; render(); select(n.id) });

  /* pointer: move, connect, pan */
  const hint = (x, y) => { const t = document.elementFromPoint(x, y); return t && t.closest('.nd') };
  cv.addEventListener('pointerdown', e => { if (e.button > 0 || e.target.closest('.zm')) return; const po = e.target.closest('.po'), nd = e.target.closest('.nd'), eg = e.target.closest('.eg');
    if (mode === 'test' && (po || nd || eg)) { drag = { k: 'pan', sx: e.clientX, sy: e.clientY, ox: px, oy: py }; cv.classList.add('panning'); cv.setPointerCapture(e.pointerId); return }
    if (po) { const id = po.closest('.nd').dataset.id; drag = { k: 'link', id, p: po.dataset.port }; cv.classList.add('linking') }
    else if (nd) { const n = node(f, nd.dataset.id); if (sel !== n.id) select(n.id); drag = { k: 'move', id: n.id, sx: e.clientX, sy: e.clientY, ox: n.x, oy: n.y, moved: false } }
    else if (eg) { selE = +eg.dataset.e; sel = null; mode = 'flow'; $$('.nd.sel', box).forEach(n => n.classList.remove('sel')); drawEdges(); inspector(); toast('Connection selected. Press Delete to remove it.'); return }
    else { if (mode !== 'test' && (sel || selE != null)) select(null); drag = { k: 'pan', sx: e.clientX, sy: e.clientY, ox: px, oy: py }; cv.classList.add('panning') }
    cv.setPointerCapture(e.pointerId) });
  cv.addEventListener('pointermove', e => { if (!drag) return;
    if (drag.k === 'pan') { px = drag.ox + e.clientX - drag.sx; py = drag.oy + e.clientY - drag.sy; view() }
    else if (drag.k === 'move') { const dx = (e.clientX - drag.sx) / z, dy = (e.clientY - drag.sy) / z; if (!drag.moved && Math.hypot(dx, dy) < 3) return; if (!drag.moved) { snap(); drag.moved = true; el(drag.id).classList.add('drag') } const n = node(f, drag.id); n.x = Math.round((drag.ox + dx) / 8) * 8; n.y = Math.round((drag.oy + dy) / 8) * 8; const d = el(n.id); d.style.left = n.x + 'px'; d.style.top = n.y + 'px'; drawEdges() }
    else if (drag.k === 'link') { const A = node(f, drag.id), a = port(A, drag.p), b = toWorld(e.clientX, e.clientY); const t = hint(e.clientX, e.clientY); $$('.nd.target', box).forEach(x => x.classList.remove('target')); if (t && t.dataset.id !== drag.id && canConnect(drag.id, t.dataset.id)) t.classList.add('target'); drawEdges(curve(a, b)) } });
  const up = e => { if (!drag) return; const d = drag; drag = null; cv.classList.remove('panning', 'linking'); $$('.nd.target', box).forEach(x => x.classList.remove('target'));
    if (d.k === 'move' && d.moved) { el(d.id)?.classList.remove('drag'); save() }
    if (d.k === 'link') { const t = e.type === 'pointerup' && hint(e.clientX, e.clientY); if (t && t.dataset.id !== d.id) connect(d.id, d.p, t.dataset.id); else drawEdges() } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoomAt(Math.exp(-e.deltaY * .0025), e.clientX, e.clientY) }, { passive: false });

  /* palette drag */
  const pal = $('.pal', r); let pd = null;
  pal.addEventListener('pointerdown', e => { const b = e.target.closest('[data-add]'); if (!b || e.button > 0) return; pd = { t: b.dataset.add, sx: e.clientX, sy: e.clientY, g: null, b }; b.setPointerCapture(e.pointerId) });
  pal.addEventListener('pointermove', e => { if (!pd) return; if (!pd.g && Math.hypot(e.clientX - pd.sx, e.clientY - pd.sy) > 6) { pd.g = document.createElement('div'); pd.g.className = 'ghost'; pd.g.style.setProperty('--c', TYPES[pd.t].c); pd.g.innerHTML = ic(P[pd.t]) + TYPES[pd.t].name; document.body.append(pd.g) } if (pd.g) pd.g.style.transform = `translate(${e.clientX - 20}px,${e.clientY - 18}px)` });
  pal.addEventListener('pointerup', e => { if (!pd) return; const d = pd; pd = null; if (d.g) { d.g.remove(); const b = cv.getBoundingClientRect(); if (e.clientX > b.left && e.clientX < b.right && e.clientY > b.top && e.clientY < b.bottom) { const [x, y] = toWorld(e.clientX, e.clientY); add(d.t, x - W / 2, y - 30) } } else add(d.t) });
  pal.addEventListener('keydown', e => { const b = e.target.closest('[data-add]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); add(b.dataset.add) } });
  pal.addEventListener('click', e => { if (e.detail === 0) { const b = e.target.closest('[data-add]'); if (b) add(b.dataset.add) } });

  /* top bar and keys */
  const nm = $('.nm', r); nm.addEventListener('change', () => { f.name = nm.value.trim() || 'Untitled journey'; nm.value = f.name; save(); toast('Renamed') });
  r.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || insp.contains(b) || stp.contains(b)) return; const d = b.dataset;
    if ('undo' in d) undo(); else if ('redo' in d) redo(); else if (d.zoom) zoomAt(d.zoom > 0 ? 1.2 : 1 / 1.2); else if ('fit' in d) fit();
    else if ('test' in d) { if (mode === 'test') { stopTest(); mode = 'flow'; inspector() } else testStart() }
    else if ('errs' in d) { if (mode === 'test') stopTest(); showErr = true; select(null); render() }
    else if ('pub' in d) { if (mode === 'test') stopTest(); const E = problems(f); if (E.length) { showErr = true; sel = null; mode = 'flow'; render(); ed.classList.toggle('sheet', phoneFirst()); toast(`Fix ${E.length} ${E.length === 1 ? 'problem' : 'problems'} before publishing`); center(E[0].id) } else { f.version++; f.status = 'live'; f.dirty = false; f.log = (f.log || [['v' + (f.version - 1), 'Earlier', 'Previous version']]).concat([['v' + f.version, 'Just now', 'Published from the editor']]); Kit.save(); mode = 'flow'; render(); toast(`Published. Version ${f.version} is live.`) } }
    else if (d.ev) { S.edView = d.ev; Kit.save(); ed.dataset.mode = d.ev; $$('[data-ev]', r).forEach(x => x.setAttribute('aria-pressed', x === b)); if (d.ev === 'canvas') setTimeout(fit, 60) } });
  ed.addEventListener('click', e => { if (e.target.closest('[data-desel],[data-tclose]')) ed.classList.remove('sheet') });
  const keys = e => { if (Kit.view !== 'editor' || !alive()) return removeEventListener('keydown', keys); const t = e.target, typing2 = t.matches('input, textarea, select');
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !typing2) { e.preventDefault(); e.shiftKey ? redo() : undo(); return }
    if (typing2) return; if (mode === 'test') { if (e.key === 'Escape') { stopTest(); mode = 'flow'; inspector(); ed.classList.remove('sheet') } else if (e.key === ' ' && !t.closest('button')) { e.preventDefault(); T && (T.playing ? pause() : play()) } return }
    if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { e.preventDefault(); remove(sel) } else if ((e.key === 'Delete' || e.key === 'Backspace') && selE != null) { snap(); f.edges.splice(selE, 1); selE = null; save(); render(); toast('Connection removed') }
    else if (e.key === 'Escape') select(null); else if (sel && t.closest?.('.nd') && e.key.startsWith('Arrow')) { e.preventDefault(); const n = node(f, sel), s = e.shiftKey ? 32 : 8; snap(); if (e.key === 'ArrowLeft') n.x -= s; if (e.key === 'ArrowRight') n.x += s; if (e.key === 'ArrowUp') n.y -= s; if (e.key === 'ArrowDown') n.y += s; const d = el(n.id); d.style.left = n.x + 'px'; d.style.top = n.y + 'px'; drawEdges(); save() } else if (t.closest?.('.nd') && e.key === 'Enter') select(t.closest('.nd').dataset.id) };
  addEventListener('keydown', keys);
  box.addEventListener('focusin', e => { const d = e.target.closest('.nd'); if (d && mode !== 'test' && sel !== d.dataset.id && !drag) select(d.dataset.id) });
  /* count chips tick up once */
  const tick = () => { if (calm()) return; $$('.cc span', box).forEach(s => { const to = +s.dataset.n, rest2 = s.textContent.slice(String(to).length), t0 = performance.now(); const st = now => { if (!s.isConnected) return; const k = Math.min(1, (now - t0) / 700); s.textContent = Math.round(to * (1 - (1 - k) ** 3)) + rest2; if (k < 1) requestAnimationFrame(st) }; requestAnimationFrame(st) }) };
  render(); setTimeout(() => { if (!alive()) return; fit(); tick();
    if (S.showPath && S.showPath.f === id) { const p = S.showPath.p; hits = { nodes: p, edges: p.slice(0, -1).map((a, k) => f.edges.findIndex(e => e[0] === a && e[2] === p[k + 1])).filter(i => i >= 0) }; render(); toast('Showing the path one customer took'); S.showPath = null; Kit.save() }
    if (S.testWith) { const w = S.testWith; S.testWith = null; Kit.save(); testStart(w) } }, 30);
  const ro = new ResizeObserver(() => { if (!alive()) return ro.disconnect(); if (!drag) view() }); ro.observe(cv);
};

/* ---------- runs ---------- */
const pathSq = (f, r) => `<span class="dots">${[...new Set(r.past.map(e => e.n))].map((id, k) => { const x = f && node(f, id); return x ? `<i style="--c:${TYPES[x.type].c};--k:${k}" title="${esc(title(x))}"></i>` : '' }).join('')}</span>`;
V.runs = () => { const fl = S.rf || 'all', R = runList(), L = R.filter(x => fl === 'all' || x.st === fl), f = S.flows.cart;
  return `${topbar('runs')}<main class="pg"><div class="ph"><div><h1>Runs</h1><p class="mu">Everyone who entered <a href="#editor/cart">${esc(f ? f.name : 'Abandoned cart recovery')}</a> since Tuesday. It is Thursday, 11:20.</p></div></div>
  <div class="tabs rf" role="group" aria-label="Show">${[['all', 'All'], ['waiting', 'Waiting'], ['done', 'Finished'], ['stopped', 'Stopped']].map(([k, t]) => `<button data-rf="${k}" aria-pressed="${fl === k}">${k !== 'all' ? `<i class="d d-${k}"></i>` : ''}${t}<span>${k === 'all' ? R.length : R.filter(x => x.st === k).length}</span></button>`).join('')}</div>
  ${L.length ? `<div class="tw"><table class="rt"><thead><tr><th>Customer</th><th>Started</th><th>Path</th><th>Result</th><th>What happened</th></tr></thead><tbody>${L.map(r => `<tr data-run="${r.c.id}" tabindex="0"><td><span class="who2">${av(r.c)}<b>${esc(r.c.name)}</b></span></td><td>${rel(r.c.start)}</td><td>${pathSq(f, r)}</td><td>${dot(r.st)}</td><td>${esc(r.note)}</td></tr>`).join('')}</tbody></table></div>
  <ul class="rc">${L.map((r, i) => `<li style="--i:${i}"><a href="#run/${r.c.id}">${av(r.c)}<span class="rc-m"><b>${esc(r.c.name)}</b><small>Started ${relIn(r.c.start)}</small></span>${dot(r.st)}<span class="rc-n">${esc(r.note)}</span>${pathSq(f, r)}</a></li>`).join('')}</ul>` : '<div class="empty"><p><b>No runs with that result.</b></p><button class="bt" data-rf="all">Show all runs</button></div>'}<p class="fine">Invented customers. Each run comes from the same clock the test uses.</p></main>` };
M.runs = (_, r) => { $$('tr[data-run]', r).forEach(tr => { const o = () => Kit.go('run/' + tr.dataset.run); tr.addEventListener('click', o); tr.addEventListener('keydown', e => e.key === 'Enter' && o()) }); reveal(r) };
const timeline = (f, r) => `<ol class="tl" data-in>${r.E.filter(e => e.k !== 'woke').map((e, k) => { const y = node(f, e.n), fu = e.t > NOW; return `<li class="k-${e.k} ${fu ? 'fu' : ''}" style="--c:${y ? TYPES[y.type].c : '#3557FF'};--i:${k}">${y ? ic(P[y.type]) : ''}<div><b>${esc(e.txt)}</b>${e.why ? `<small>${e.why.map(([ok, s]) => `${ok ? 'Yes' : 'No'}: ${esc(s)}`).join('. ')}</small>` : ''}</div><time>${fu ? 'Due ' : ''}${rel(e.t)}</time></li>` }).join('')}</ol>`;
V.run = a => { const R = runList(), r = R.find(x => x.c.id === a), f = S.flows.cart; if (!r || !f) return `${topbar('runs')}<main class="pg"><div class="empty"><p><b>Run not found.</b></p><a class="bt" href="#runs">All runs</a></div></main>`;
  return `${topbar('runs')}<main class="pg nar"><a class="lk bk" href="#runs">${u('back')}All runs</a><div class="ph"><div class="who3">${av(r.c, 'lg2')}<div><h1>${esc(r.c.name)}</h1><p class="mu">Started ${relIn(r.c.start)} in ${esc(f.name)}</p></div></div>${dot(r.st)}</div>${timeline(f, r)}<p class="out ${r.st}">${r.st === 'stopped' ? u('warn') : u('check')}${esc(r.note)}</p><div class="acts"><button class="bt pr" data-path="${a}">Show this path on the canvas</button><a class="bt" href="#person/${a}">${esc(first(r.c))}’s profile</a></div></main>` };
M.run = (_, r) => reveal(r);

/* ---------- customers ---------- */
V.people = () => { const R = runList();
  return `${topbar('people')}<main class="pg"><div class="ph"><div><h1>Customers</h1><p class="mu">Who is in a journey, what they got and what is next.</p></div></div>
  <ul class="cl" data-in>${R.map((r, i) => `<li style="--i:${i}"><a href="#person/${r.c.id}">${av(r.c)}<span class="cl-n"><b>${esc(r.c.name)}</b><small>${r.c.country}, ${r.c.orders ? r.c.orders + (r.c.orders === 1 ? ' order' : ' orders') : 'no orders yet'}</small></span><span class="cl-g">${r.c.items.map(k => gd(k)).join('')}<b>${eur(r.c.cart)}</b></span>${dot(r.st)}<span class="cl-s">${esc(r.note)}</span></a></li>`).join('')}</ul><p class="fine">Invented customers for a concept.</p></main>` };
M.people = (_, r) => reveal(r);
V.person = a => { const R = runList(), r = R.find(x => x.c.id === a), f = S.flows.cart; if (!r || !f) return `${topbar('people')}<main class="pg"><div class="empty"><p><b>Customer not found.</b></p><a class="bt" href="#people">All customers</a></div></main>`; const c = r.c;
  return `${topbar('people')}<main class="pg nar"><a class="lk bk" href="#people">${u('back')}All customers</a>
  <div class="pf"><div class="who3">${av(c, 'lg2')}<div><h1>${esc(c.name)}</h1><p class="mu">${c.country}, ${c.orders ? c.orders + (c.orders === 1 ? ' order' : ' orders') + ' before' : 'first order'}</p></div></div><button class="bt pr" data-testwith="${c.id}">${u('play')}Test the journey with ${esc(first(c))}</button></div>
  <dl class="kv kv4"><div><dt>Opens emails</dt><dd>${c.opened ? 'Yes' : 'No'}</dd></div><div><dt>Has the app</dt><dd>${c.app ? 'Yes' : 'No'}</dd></div><div><dt>Phone number</dt><dd>${c.phone ? 'Yes' : 'No'}</dd></div><div><dt>Email address</dt><dd>${c.bounce ? 'Bounces' : 'Works'}</dd></div></dl>
  <h2 class="h3">Left in the cart</h2><ul class="pc" data-in>${c.items.map((k, i) => `<li style="--i:${i}">${gd(k)}<span>${esc(GOODS[k].name)}</span><b>${eur(GOODS[k].price)}</b></li>`).join('')}<li class="pc-t"><span>Cart</span><b>${eur(c.cart)}</b></li></ul>
  <h2 class="h3">In ${esc(f.name)}</h2>${timeline(f, r)}</main>` };
M.person = (_, r) => reveal(r);

/* ---------- settings ---------- */
V.settings = () => `${topbar('settings')}<main class="pg nar"><div class="ph"><div><h1>Settings</h1><p class="mu">Channels and limits for every journey.</p></div></div>
  <section class="set"><h2>Channels</h2><ul class="ch">${[['email', 'Email', 'From hello@northpine.shop'], ['sms', 'SMS', S.chan.sms ? 'Sender name NORTHPINE' : 'Disconnected today at 07:30. SMS steps can’t send.'], ['push', 'Push notices', 'Northpine app, iOS and Android']].map(([k, n, d]) => `<li><b>${n}</b><span class="${S.chan[k] ? '' : 'bad'}">${d}</span>${S.chan[k] ? dot('done').replace('Finished', 'Connected') : `<button class="bt sm pr" data-connect="${k}" aria-expanded="false">Connect${u('chev')}</button>`}</li>${k === 'sms' && !S.chan.sms ? `<li class="cf" hidden><form data-smsform novalidate><label class="fd"><span>Provider</span><select required><option value="">Choose one</option><option>Textline</option><option>Sendwave</option></select></label><label class="fd"><span>Sender name (up to 11 letters)</span><input required maxlength="11" pattern="[A-Za-z0-9]{3,11}" value="NORTHPINE"></label><p class="er" hidden></p><button class="bt pr">Connect SMS</button></form></li>` : ''}`).join('')}</ul></section>
  <section class="set"><h2>Quiet hours</h2><p class="mu">Waits that end inside these hours hold until morning. The test clock uses them too.</p><div class="row2"><label class="fd"><span>From</span><select id="qf">${['20:00', '21:00', '22:00'].map(x => `<option ${S.qh[0] === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label><label class="fd"><span>To</span><select id="qt">${['07:00', '08:00', '09:00'].map(x => `<option ${S.qh[1] === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label></div></section>
  <section class="set"><h2>Frequency limit</h2><label class="fd"><span>At most this many messages per customer, per week, across all journeys</span><input id="cap" type="number" min="1" max="14" value="${S.cap}"></label></section>
  <button class="bt pr" data-saveset>Save settings</button></main>`;
M.settings = (_, r) => { const fm = $('[data-smsform]', r); if (fm) fm.addEventListener('submit', e => { e.preventDefault(); const er = $('.er', fm), [sl, inp] = $$('select, input', fm); if (!sl.value) { er.hidden = false; er.textContent = 'Choose a provider.'; sl.focus(); return } if (!inp.checkValidity()) { er.hidden = false; er.textContent = 'Sender name: 3 to 11 letters or numbers, no spaces.'; inp.focus(); return } const b = $('button', fm); b.disabled = true; b.textContent = 'Checking…'; setTimeout(() => { S.chan.sms = true; Kit.save(); Kit.paint(true); toast('SMS connected. Texts from now on will send.') }, 900) }) };

/* ---------- global clicks ---------- */
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) { if (!e.target.closest('.mn')) $$('.mn').forEach(m => { m.hidden = true; m.previousElementSibling?.setAttribute('aria-expanded', 'false') }); return } const d = b.dataset;
  if ('new' in d) create(); else if (d.tpl) create(d.tpl); else if (d.filter) { S.filter = d.filter; if ('clear' in d) S.q = ''; Kit.set({}) }
  else if (d.menu) { const m = b.nextElementSibling, open = m.hidden; $$('.mn').forEach(x => { x.hidden = true; x.previousElementSibling?.setAttribute('aria-expanded', 'false') }); m.hidden = !open; b.setAttribute('aria-expanded', open); if (open) m.querySelector('button').focus() }
  else if (d.dup) { const f = clone(S.flows[d.dup]); Object.assign(f, { name: f.name + ' (copy)', status: 'draft', version: 1, edited: 'Just now', dirty: false }); S.flows[newId()] = f; Kit.set({}); toast('Duplicated as a draft') }
  else if (d.pause) { S.flows[d.pause].status = 'paused'; Kit.set({}); toast('Paused. No one new enters; people inside finish.') } else if (d.resume) { S.flows[d.resume].status = 'live'; Kit.set({}); toast('Live again') }
  else if (d.del) { const k = d.del, f = S.flows[k]; delete S.flows[k]; Kit.set({}); toast(`“${f.name}” deleted`, 5000); const t = $('#kit-toast'); t.innerHTML = `“${esc(f.name)}” deleted <button class="lk" id="und">Undo</button>`; $('#und').onclick = () => { S.flows[k] = f; Kit.set({}); toast('Restored') } }
  else if (d.rf) Kit.set({ rf: d.rf }); else if (d.path != null) { const r = runList().find(x => x.c.id === d.path); if (!r) return; S.showPath = { f: 'cart', p: [...new Set(r.past.map(e => e.n))] }; Kit.save(); Kit.go('editor/cart') }
  else if (d.testwith) { if (!S.flows.cart) return toast('The cart journey was deleted'); S.testWith = d.testwith; Kit.save(); Kit.go('editor/cart') }
  else if (d.connect) { const li = b.closest('li').nextElementSibling; if (li && li.classList.contains('cf')) { li.hidden = !li.hidden; b.setAttribute('aria-expanded', !li.hidden); if (!li.hidden) li.querySelector('select').focus() } else { S.chan[d.connect] = true; Kit.set({}) } }
  else if ('saveset' in d) { S.qh = [$('#qf').value, $('#qt').value]; const c = +$('#cap').value; if (!(c >= 1 && c <= 14)) { toast('Frequency limit: choose 1 to 14'); $('#cap').focus(); return } S.cap = c; Kit.save(); toast('Settings saved') } });
addEventListener('keydown', e => { if (e.key === 'Escape') $$('.mn').forEach(m => { if (!m.hidden) { m.hidden = true; m.previousElementSibling.setAttribute('aria-expanded', 'false'); m.previousElementSibling.focus() } }) });

/* lists keep their place when you come back from one of their rows */
const SY = {}, ROW = { runs: 'run', people: 'person', home: 'editor' }; let prevK = '';
addEventListener('scroll', () => { const k = document.querySelector('#app')?.dataset.view; if (k in ROW) SY[k] = scrollY }, { passive: true });
Object.keys(V).forEach(k => { const m = M[k]; M[k] = (a, r) => { m?.(a, r); const from = prevK, y = SY[k]; prevK = k; if (ROW[k] && ROW[k] === from && y) requestAnimationFrame(() => scrollTo(0, y)) } });
Kit.init({ name: 'Flowstate', key: 'flowstate2', start: 'home', views: V, mount: M, titles: { home: 'Journeys', editor: 'Editor', runs: 'Runs', run: 'Run', people: 'Customers', person: 'Customer', settings: 'Settings' }, state: { flows: clone(FLOWS), chan: { email: true, sms: false, push: true }, qh: ['21:00', '08:00'], cap: 4, pv: 'lena' } });

/* ---------- cover: a time ribbon with quiet hours, and a lock screen that gets each message when the playhead reaches it ----------
   Shown once a session when Flowstate opens with no address. The events come from the same simulate() the test uses. */
(() => {
  if (location.hash.length > 1) return;
  try { if (sessionStorage.getItem('flowstate2-open')) return } catch (e) { }
  const f = FLOWS.cart; if (!f) return;
  const still = calm(), app = $('#app'), QH = ['21:00', '08:00'];
  const o = document.createElement('section'); o.className = 'fo'; o.setAttribute('aria-labelledby', 'fo-h');
  const words = 'Test a journey on the real clock.'.split(' ');
  o.innerHTML = `<header class="fo-top"><span class="fo-lg"><i></i>Flowstate</span><span class="fo-note">Sample shop, invented customers</span></header>
  <div class="fo-tx"><h1 id="fo-h">${words.map(w => `<span class="fo-w"><span>${w}</span></span>`).join(' ')}</h1>
    <p class="fo-p">A journey builder for shop messages. Run one customer through it and watch the waits, the quiet hours and every message land on their phone, before a real customer gets one.</p>
    <button class="fo-go" type="button">Open the journeys</button></div>
  <div class="fo-ph" aria-hidden="true"><div class="fo-scr"><p class="fo-d"></p><p class="fo-t"></p><ol class="fo-nt"></ol><p class="fo-none">No notifications</p></div></div>
  <div class="fo-rb" aria-hidden="true"><p class="fo-who"></p><div class="fo-track"><div class="fo-bands"></div><div class="fo-mk"></div><div class="fo-hd"><span></span></div></div><div class="fo-ticks"></div></div>`;
  document.body.append(o); app.inert = true; document.documentElement.classList.add('fo-on');
  const $o = s => $(s, o), track = $o('.fo-track'), bands = $o('.fo-bands'), mk = $o('.fo-mk'), hd = $o('.fo-hd'), hdT = $o('.fo-hd span'), ticks = $o('.fo-ticks'), who = $o('.fo-who'), nt = $o('.fo-nt'), none = $o('.fo-none'), dd = $o('.fo-d'), tt = $o('.fo-t'), go = $o('.fo-go');
  const E2 = 'cubic-bezier(.2,.8,.2,1)', A = (el, k, ms, d = 0, e = E2, fill2 = 'both') => el && !still && el.animate(k, { duration: ms, delay: d, easing: e, fill: fill2 });
  let live = true, T2 = [], raf = 0; const wait = ms => new Promise(r => T2.push(setTimeout(r, ms)));
  const LABEL = { enter: e => `Cart left, ${e.txt.match(/€\d+/)}`, hold: () => 'Held for quiet hours', send: e => e.ch === 'email' ? 'Email arrives' : e.ch === 'sms' ? 'Text arrives' : 'Push arrives', skip: () => 'No app, so nothing is sent', fail: () => 'Not sent', end: e => e.txt.replace('Finished: ', 'Done: ') };
  const run = async p => {
    const { E } = simulate(f, p, at(2, p.test), { qh: QH, smsOk: () => true });
    const show = E.filter(e => LABEL[e.k]), groups = []; show.forEach(e => { const g = groups[groups.length - 1]; if (g && g.t === e.t && e.k !== 'send') return; groups.push({ t: e.t, e }) });
    const a = E[0].t - 50, b = E[E.length - 1].t + 50, span = b - a, X = t => (t - a) / span * 100;
    who.innerHTML = `<b>${esc(p.name)}</b> ${esc(p.country)}, cart ${eur(p.cart)}${p.app ? '' : ', no app'}`;
    let bh = ''; for (let d = Math.floor(a / DAY) - 1; d <= Math.floor(b / DAY); d++) { const s = Math.max(a, d * DAY + qMin(QH[0])), en = Math.min(b, (d + 1) * DAY + qMin(QH[1])); if (en > s) bh += `<i class="fo-n" style="left:${X(s)}%;width:${X(en) - X(s)}%"><span>${u('moon')}${X(en) - X(s) > 14 ? 'Quiet hours' : ''}</span></i>` } bands.innerHTML = bh;
    const step = span > 1800 ? 360 : span > 600 ? 180 : 30; let th = ''; for (let t = Math.ceil(a / step) * step; t <= b; t += step) th += `<span style="left:${X(t)}%">${t % DAY === 0 ? DN[Math.floor(t / DAY) % 7].slice(0, 3) : hm(t)}</span>`; ticks.innerHTML = th;
    mk.innerHTML = groups.map((g, k) => `<span class="fo-m ${k % 2 ? 'dn' : 'up'} ${X(g.t) < 16 ? 'l' : X(g.t) > 84 ? 'r' : ''} k-${g.e.k}" style="left:${X(g.t)}%;--c:${TYPES[g.e.type].c}"><i></i><em>${esc(LABEL[g.e.k](g.e))}</em></span>`).join('');
    nt.innerHTML = ''; none.hidden = false; const M2 = $$('.fo-m', o);
    const place = t => { const w = track.clientWidth, x = X(t) / 100 * w; hd.style.transform = `translateX(${x.toFixed(1)}px)`; hdT.textContent = wk(t); const bw = hdT.offsetWidth, l = Math.max(4, Math.min(w - bw - 4, x - bw / 2)); hdT.style.transform = `translate(${(l - x).toFixed(1)}px,-50%)`; dd.textContent = DN[Math.floor(t / DAY) % 7]; tt.textContent = hm(t) };
    if (!still) A(mk, [{ opacity: 0 }, { opacity: 1 }], 300, 0, E2, 'none');
    place(groups[0].t);
    for (let k = 0; k < groups.length && live; k++) { const g = groups[k], m = M2[k];
      M2.forEach(x => x.classList.remove('cur')); m.classList.add('on', 'cur'); A(m.querySelector('em'), [{ opacity: 0, transform: `translateY(${m.classList.contains('up') ? 10 : -10}px) scale(.92)` }, { opacity: 1, transform: 'none' }], 460, 0, 'cubic-bezier(.34,1.5,.64,1)', 'none');
      A(m.querySelector('i'), [{ transform: 'scale(.2)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], 420, 0, E2, 'none');
      if (g.e.k === 'send') { const n = node(f, g.e.n), c = n.cfg, head = g.e.ch === 'email' ? ['Mail', 'Northpine', fill(c.subject, p)] : g.e.ch === 'sms' ? ['Messages', 'NORTHPINE', fill(c.text, p)] : ['Northpine', fill(c.title, p), fill(c.body, p)];
        none.hidden = true; const li = document.createElement('li'); li.className = 'nt nt-' + g.e.ch; li.innerHTML = `<span class="nt-a"><i style="--c:${TYPES[n.type].c}">${ic(P[n.type])}</i>${head[0]}<time>${hm(g.t)}</time></span><b>${esc(head[1])}</b><p>${esc(head[2])}</p>${g.e.ch !== 'sms' ? gd(p.items[0], 'nt-g') : ''}`; nt.prepend(li);
        A(li, [{ opacity: 0, transform: 'translateY(-30px) scale(.92)' }, { opacity: 1, transform: 'none' }], 620, 0, 'cubic-bezier(.34,1.4,.64,1)', 'none') }
      if (g.e.k === 'skip' && !still) A($o('.fo-scr'), [{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], 380, 0, 'ease-out', 'none');
      const nx = groups[k + 1]; if (!nx) break; if (still) { place(nx.t); continue }
      await wait(g.e.k === 'send' ? 1100 : 520); if (!live) return;
      const t0 = g.t, t1 = nx.t, ms = Math.min(2600, 600 + (t1 - t0) / 60 * 110), s0 = performance.now();
      await new Promise(res => { const fr = now => { if (!live) return res(); const x = Math.min(1, (now - s0) / ms), ez = x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; place(t0 + (t1 - t0) * ez); x < 1 ? raf = requestAnimationFrame(fr) : res() }; raf = requestAnimationFrame(fr) }) } };
  const loop = async () => { const L = ['aiko', 'lena', 'tom'].map(id => PEOPLE.find(p => p.id === id)).filter(Boolean); let i = 0;
    await wait(still ? 0 : 650);
    while (live) { await run(L[i % L.length]); if (still || !live) return; await wait(2200); if (!live) return; A($o('.fo-rb'), [{ opacity: 1 }, { opacity: .25 }, { opacity: 1 }], 700, 0, 'ease-in-out', 'none'); await wait(260); i++ } };
  if (!still) {
    $$('.fo-w > span', o).forEach((s, i) => A(s, [{ transform: 'translateY(108%)' }, { transform: 'none' }], 700, i * 45));
    A($o('.fo-p'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], 560, 240);
    A(go, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], 560, 300);
    A($o('.fo-ph'), [{ opacity: 0, transform: 'translateY(40px) rotate(2deg)' }, { opacity: 1, transform: 'none' }], 820, 80, 'cubic-bezier(.16,1,.3,1)', 'backwards');
    A($o('.fo-track'), [{ clipPath: 'inset(0 100% 0 0 round 16px)' }, { clipPath: 'inset(0 0 0 0 round 16px)' }], 800, 120, 'cubic-bezier(.65,0,.35,1)', 'backwards');
  }
  loop();
  const open = () => {
    if (o.dataset.out) return; o.dataset.out = 1; live = false; T2.forEach(clearTimeout); cancelAnimationFrame(raf);
    try { sessionStorage.setItem('flowstate2-open', 1) } catch (e) { }
    app.inert = false;
    const end = () => { document.removeEventListener('keydown', onEsc); o.remove(); document.documentElement.classList.remove('fo-on'); const h = $('#app h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) } };
    if (still) return end();
    A($o('.fo-ph'), [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-50px) scale(.96)', opacity: 0 }], 480, 0, 'cubic-bezier(.5,0,.75,0)');
    A($o('.fo-tx'), [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-40px)', opacity: 0 }], 460, 0, 'cubic-bezier(.5,0,.75,0)');
    A(app, [{ transform: 'translateY(40px) scale(.985)', opacity: .4 }, { transform: 'none', opacity: 1 }], 900, 320, E2, 'backwards');
    const out = o.animate([{ clipPath: 'inset(0 0 0 0 round 0)' }, { clipPath: 'inset(0 0 100% 0 round 0 0 28px 28px)' }], { duration: 820, delay: 240, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'both' }); out.onfinish = end;
  };
  go.addEventListener('click', open);
  const onEsc = e => { if (e.key === 'Escape') open() }; document.addEventListener('keydown', onEsc);
  addEventListener('hashchange', () => { if (o.isConnected) open() }, { once: true });
})();
