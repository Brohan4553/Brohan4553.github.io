const { $, $$, esc } = Kit;
const S = Kit.S, clone = o => JSON.parse(JSON.stringify(o));
const I = { home: 'M4 11l8-7 8 7v9h-5v-6h-6v6H4z', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', go: 'M9 5l7 7-7 7', back: 'M15 5l-7 7 7 7', ask: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5', doc: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5', src: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6', hist: 'M12 7v5l3 2M3.5 12a8.5 8.5 0 1 0 2.5-6M3 4v4h4', down: 'M6 9l6 6 6-6', x: 'M6 6l12 12M18 6 6 18', plus: 'M12 5v14M5 12h14', send: 'M5 12h13M13 6l6 6-6 6', stop: 'M7 7h10v10H7z', redo: 'M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5', copy: 'M8 8h12v12H8zM4 16V4h12', pin: 'M9 4h6l-1 6 3 3H7l3-3zM12 13v7', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', short: 'M4 7h16M4 12h10M4 17h6', long: 'M4 7h16M4 12h16M4 17h16', check: 'M5 12l5 5 9-10', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4', up: 'M12 19V5M6 11l6-6 6 6', ver: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', warn: 'M12 3 2 20h20zM12 10v4M12 17h.01', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6', book: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14' };
const ic = (k, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`;
const KI = { int: 'user', doc: 'doc', sheet: 'src', note: 'ask', file: 'doc', text: 'edit', visit: 'search' };
const SW = ['#E8A33B', '#7E8F72', '#6F7C9B', '#A97A6C'];
const uid = p => p + Math.random().toString(36).slice(2, 7);
const now = () => { const d = new Date(); return `Today, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` };
const phone = () => matchMedia('(max-width: 819px)').matches;
// !f in the address writes answers instantly (for screenshots); !n starts from the sample data
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || location.hash.includes('!f');
if (location.hash.includes('!n')) try { sessionStorage.removeItem('mindspace2') } catch (e) { }

/* ---------- workspace model ---------- */
const src = id => S.sources.find(s => s.id === id);
const pas = c => src(c.slice(0, -1))?.p?.[c.slice(-1)];
const sp = () => S.spaces.find(s => s.id === S.space) || S.spaces[0];
const inSpace = () => sp().src.filter(id => src(id) && !src(id).indexing);
const scope = () => { const all = inSpace(); if (!S.scope[sp().id]) S.scope[sp().id] = all.slice(); return S.scope[sp().id].filter(id => all.includes(id)) };
const sid = c => c.slice(0, -1);
const fits = (p, sc) => p[1].every(c => sc.includes(sid(c))) && (p[2] || []).every(x => sc.includes(x)) && !(p[3] || []).some(x => sc.includes(x));
const build = (a, v, sc) => { const L = v && a.alt ? a.alt : a.parts, k = L.filter(p => fits(p, sc)); if (!k.some(p => p[1].length)) return null; return { k, out: L.length - k.length, miss: [...new Set(L.filter(p => !fits(p, sc)).flatMap(p => [...p[1].map(sid), ...(p[2] || [])]).filter(x => !sc.includes(x) && src(x)))] } };
const ANS = id => ANSWERS.find(a => a.id === id);
const has = (t, k) => k === '€' ? t.includes('€') : new RegExp('(^|[^a-z])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(t);
const match = q => { const t = q.toLowerCase(); let best = null, bs = 0; ANSWERS.forEach(a => { const n = a.keys.filter(k => has(t, k)).length; if (n > bs) { bs = n; best = a } }); return best };
const STOP = new Set('the a an and or of to in on for with what when where who why how does did do is are was were it its this that they them riders rider about from have has our your can will would should could there their any some more most than then into over just also very much many'.split(' '));
const near = (q, sc) => { const w = q.toLowerCase().match(/[a-z€0-9]{4,}/g)?.filter(x => !STOP.has(x)) || []; if (!w.length) return []; const R = []; sc.forEach(id => Object.entries(src(id).p || {}).forEach(([k, t]) => { const n = w.filter(x => t.toLowerCase().includes(x.replace(/s$/, ''))).length; if (n) R.push([id + k, n]) })); return R.sort((a, b) => b[1] - a[1]).slice(0, 3).map(r => r[0]) };
const thr = id => S.threads.find(t => t.id === id);
const docBy = id => S.docs.find(d => d.id === id);
const curThread = () => { const t = thr(S.cur[S.space]); return t && t.space === S.space ? t : null };

/* the answer for one AI message, worked out from the sources that were on when it was asked */
const answerOf = m => {
  if (m.doc) return { doc: true };
  const sc = m.src.filter(src);
  if (m.a) { const b = build(ANS(m.a), m.v, sc); if (b) return b }
  const n = near(m.q || '', sc); if (n.length) return { k: [['No written answer matches that question, so here are the closest passages in your sources.', [], []], ...n.map(c => [`“${pas(c)}”`, [c]])], out: 0, miss: [], near: true };
  return null;
};

/* ---------- chrome ---------- */
const NAV = [['home', 'Home', 'home'], ['ask', 'Ask', 'ask'], ['themes', 'Themes', 'grid'], ['docs', 'Documents', 'doc'], ['sources', 'Sources', 'src'], ['history', 'History', 'hist']];
const rail = k => `<nav class="rail" aria-label="Main"><a class="mark" href="#ask" aria-label="Mindspace, ask">${ic('book')}</a>${NAV.map(([h, t, i]) => `<a href="#${h}" ${k === h ? 'aria-current="page"' : ''}>${ic(i)}<span>${t}</span></a>`).join('')}<span class="me" title="${ME.name}, ${ME.role}">${ME.short}</span></nav>`;
const spaceBtn = () => `<button class="spb" data-menu="space" aria-haspopup="true" aria-expanded="false"><i class="sw2" style="background:${SW[S.spaces.indexOf(sp()) % 4]}"></i><b>${esc(sp().name)}</b>${ic('down', 'cv')}</button>`;
const topbar = (k, extra = '') => `<header class="top"><a class="mark sm" href="#ask" aria-label="Mindspace">${ic('book')}</a>${spaceBtn()}<span class="gap"></span>${extra}</header>`;
const shell = (k, body, extra) => `${rail(k)}<div class="main">${topbar(k, extra)}${body}</div>${menus()}`;
const menus = () => `<div class="pop" id="pop-space" role="menu" hidden>${S.spaces.map((s, i) => `<button role="menuitemradio" aria-checked="${s.id === S.space}" data-space="${s.id}"><i class="sw2" style="background:${SW[i % 4]}"></i><span><b>${esc(s.name)}</b><small>${s.src.length} sources</small></span>${s.id === S.space ? ic('check') : ''}</button>`).join('')}<hr><button role="menuitem" data-dlg="space">${ic('plus')}<span><b>New space</b></span></button></div>`;

/* ---------- citations ---------- */
const numberer = () => { const N = new Map(); return c => { if (!N.has(c)) N.set(c, N.size + 1); return N.get(c) } };
const chips = (cs, num) => cs.length ? `<span class="cts">${cs.map(c => `<button class="ct" data-cite="${c}" aria-label="Source ${num(c)}: ${esc(src(sid(c))?.name || '')}">${num(c)}</button>`).join('')}</span>` : '';
const sentence = (p, num, cls = '') => `<span class="sn ${p[1].length ? '' : 'nc'} ${cls}" data-c="${p[1].join(' ')}" ${p[1].length ? 'tabindex="0"' : ''}>${esc(p[0])}${chips(p[1], num)}</span> `;

/* ---------- ask ---------- */
const V = {}, M = {};
const evidence = (cited, num, sc) => { const by = {}; cited.forEach(c => (by[sid(c)] ||= []).push(c));
  return `<aside class="ev" id="ev" aria-label="Evidence"><div class="evh"><h2>Evidence</h2><button class="ib only-p" data-close-ev aria-label="Close">${ic('x')}</button></div>
  ${cited.length ? `<p class="mu sm">Every numbered sentence comes from a passage below. Select a passage to see where it was used.</p><div class="pl">${Object.entries(by).map(([id, cs]) => { const s = src(id); return `<section class="sc2"><h3>${face(id, 'sm')}<a class="srl" href="#source/${id}.${cs[0].slice(-1)}">${esc(hide(s.name))}</a></h3><small class="mu">${KIND[s.kind] || 'File'}, ${esc(s.by)}, ${s.date}</small>${cs.map(c => `<blockquote class="ps" data-p="${c}" tabindex="0"><b>${num(c)}</b><span>${esc(pas(c))}</span></blockquote>`).join('')}</section>` }).join('')}</div>` : `<p class="mu sm">Ask something and the passages behind each sentence show up here.</p>`}
  <details class="scope" ${cited.length ? '' : 'open'}><summary><span>Sources on</span><b id="scn">${sc.length} of ${inSpace().length}</b>${ic('down', 'cv')}</summary><ul>${inSpace().map(id => { const s = src(id); return `<li><label><input type="checkbox" data-scope="${id}" ${sc.includes(id) ? 'checked' : ''}><span>${esc(s.name)}<small>${KIND[s.kind] || 'File'}</small></span></label></li>` }).join('')}</ul><a class="lk" href="#sources">Add or remove sources</a></details></aside>` };
const ansBlock = (m, i, num) => { const r = answerOf(m);
  if (m.doc) { const d = docBy(m.doc); return `<div class="ai"><p class="lead">I started a ${TEMPLATES[m.tpl].name.toLowerCase()} from ${m.src.length} sources. Each section is written from them, and anything without a source is marked.</p>${d ? `<a class="dcard" href="#doc/${d.id}">${ic('doc')}<span><b>${esc(GEN[d.tpl].title)}</b><small>${TEMPLATES[d.tpl].name}, ${esc(sp().name)}</small></span>${ic('send', 'cv')}</a>` : '<p class="mu sm">That document was deleted.</p>'}</div>` }
  if (!r) return `<div class="ai none" data-m="${i}"><p class="lead">None of the ${m.src.length} sources on in this space mention that.</p><p class="mu sm">Mindspace only answers from your own sources, so it won’t guess. Turn on more sources, or add one that covers it.</p><div class="acts"><a class="bt sm" href="#sources">${ic('plus')}Add a source</a>${m.src.length < inSpace().length ? `<button class="bt sm" data-allon="${i}">Turn on all ${inSpace().length} sources and ask again</button>` : ''}</div></div>`;
  const L = m.cut != null ? r.k.slice(0, m.cut) : r.k;
  return `<div class="ai" data-m="${i}"><p class="ans ${r.near ? 'near' : ''}" data-ans="${i}">${m.stream ? '' : L.map(p => sentence(p, num)).join('')}</p>${m.stream ? `<p class="think" role="status"><i></i><span>Reading ${m.src.length} sources</span></p>` : foot(m, r, i)}</div>` };
const foot = (m, r, i) => `<div class="ft">${m.cut != null ? `<p class="mu sm">Stopped after ${m.cut} of ${r.k.length} sentences.</p>` : ''}<p class="mu sm">From ${new Set(r.k.flatMap(p => p[1].map(sid))).size} of the ${m.src.length} sources that were on.${r.out ? ` ${r.out} ${r.out > 1 ? 'statements were' : 'statement was'} left out because ${r.miss.length > 1 ? 'their sources were' : 'its source was'} off.` : ''}</p>${r.out && r.miss.length ? `<button class="lk sm" data-turnon="${r.miss.join(',')}" data-again="${i}">Turn on ${r.miss.map(x => esc(src(x).name)).join(' and ')}, and ask again</button>` : ''}<div class="acts"><button class="bt sm" data-copy="${i}">${ic('copy')}Copy</button><button class="bt sm" data-retry="${i}">${ic('redo')}Try another wording</button>${m.a ? `<button class="bt sm" data-mkdoc="${i}">${ic('doc')}Draft a brief from this</button>` : ''}</div>${m.a && i === lastAi() ? `<div class="fu">${ANS(m.a).follow.filter(f => f !== 'brief').map(f => `<button class="chip" data-q="${esc(ANS(f).q)}">${esc(ANS(f).q)}</button>`).join('')}<button class="chip" data-q="Draft a brief for the pause test">Draft a brief for the pause test</button></div>` : ''}</div>`;
let lastAiIdx = -1; const lastAi = () => lastAiIdx;
V.ask = () => { const t = curThread(), sc = scope(), num = numberer(), msgs = t?.msgs || [];
  lastAiIdx = msgs.map(m => m.who).lastIndexOf('ai');
  const conv = msgs.map((m, i) => m.who === 'me' ? `<div class="me2"><p>${esc(m.text)}</p></div>` : ansBlock(m, i, num)).join('');
  const cited = []; msgs.forEach(m => { if (m.who !== 'ai' || m.stream) return; const r = answerOf(m); if (r && r.k) (m.cut != null ? r.k.slice(0, m.cut) : r.k).forEach(p => p[1].forEach(c => cited.includes(c) || cited.push(c))) });
  const changed = msgs.length && lastAiIdx > -1 && !msgs[lastAiIdx].doc && msgs[lastAiIdx].src.join() !== sc.join();
  const body = `<div class="ask ${msgs.length ? '' : 'empty'}"><section class="conv" aria-label="Conversation">${msgs.length ? `<div class="th"><h1>${esc(t.title)}</h1><button class="bt sm ghost" data-new>${ic('plus')}New question</button></div>${conv}` : `<div class="hello"><h1>Ask ${esc(sp().name)}</h1><p class="mu">Answers come only from the ${inSpace().length} sources in this space, and every sentence shows where it came from.</p><div class="sug">${sp().ask.map(a => `<button class="chip lg" data-q="${esc(ANS(a).q)}">${esc(ANS(a).q)}</button>`).join('')}<button class="chip lg" data-q="Draft a brief for the pause test">Draft a brief for the pause test</button></div></div>`}
    <form class="cmp" data-cmp><div class="chg" ${changed ? '' : 'hidden'}><span>Sources changed since the last answer.</span><button type="button" class="lk sm" data-again="${lastAiIdx}">Ask again with ${sc.length}</button></div><label class="vh" for="q">Ask a question</label><textarea id="q" name="q" rows="1" placeholder="Ask about your interviews, tickets and notes" ${sc.length ? '' : 'disabled'}>${esc(S.draft || '')}</textarea><div class="cb"><button type="button" class="srcs" data-open-ev>${ic('src')}<span id="scn2">${sc.length} of ${inSpace().length} sources on</span></button>${msgs.some(m => m.stream) ? `<button type="button" class="go stop" data-stop aria-label="Stop">${ic('stop')}</button>` : `<button class="go" aria-label="Send" ${sc.length ? '' : 'disabled'}>${ic('up')}</button>`}</div>${sc.length ? '' : '<p class="err">All sources are off. Turn at least one on to ask.</p>'}</form></section>${evidence(cited, num, sc)}<div class="scrim" data-close-ev></div></div>`;
  return shell('ask', body, `<button class="ib only-p" data-new aria-label="New question">${ic('plus')}</button>`) };

let TM = null, RUN = null;
// keep the line being written above the composer, unless the reader has scrolled up to read something else
const follow = el => { const r = el.getBoundingClientRect(), lim = innerHeight - ($('.cmp')?.offsetHeight || 0) - parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tab') || 0) - 16; if (r.bottom > lim && r.bottom < lim + 160) scrollBy(0, r.bottom - lim) };
const halt = () => { clearTimeout(TM); TM = null; RUN = null };
// leaving a view finishes whatever it was writing, so you come back to a whole answer
addEventListener('hashchange', () => { if (RUN?.t) { const m = thr(RUN.t)?.msgs[RUN.i]; if (m) m.stream = false } if (RUN?.d) { const d = docBy(RUN.d); if (d) d.gen = d.redo = null } halt(); Kit.save() });
const stream = (t, i, r) => { halt(); const m = t.msgs[i], box = $(`[data-ans="${i}"]`), think = box?.nextElementSibling; if (!box) return; const num = numberer();
  // number citations the way the finished view will: earlier answers first
  t.msgs.slice(0, i).forEach(x => { if (x.who === 'ai' && !x.doc) { const rr = answerOf(x); rr?.k && (x.cut != null ? rr.k.slice(0, x.cut) : rr.k).forEach(p => p[1].forEach(num)) } });
  const found = new Set(r.k.flatMap(p => p[1])).size, steps = [`Reading ${m.src.length} sources`, `Found ${found} passage${found === 1 ? '' : 's'}`];
  let s = 0, w = 0, el = null; RUN = { t: t.id, i };
  const done = () => { m.stream = false; S.focus = 1; Kit.save(); halt(); Kit.paint(true) };
  const tick = () => {
    if (s === 0 && w === 0 && steps.length) { think.querySelector('span').textContent = steps.shift(); TM = setTimeout(tick, calm() ? 0 : 520); return }
    if (s >= r.k.length) return done();
    const p = r.k[s]; if (!el) { el = document.createElement('span'); el.className = 'sn' + (p[1].length ? '' : ' nc'); el.dataset.c = p[1].join(' '); box.append(el, ' '); think.hidden = true }
    const words = p[0].split(' ');
    if (w < words.length) { el.append((w ? ' ' : '') + words[w]); w++; follow(el); TM = setTimeout(tick, calm() ? 0 : 26 + Math.random() * 30); return }
    el.insertAdjacentHTML('beforeend', chips(p[1], num)); el.tabIndex = p[1].length ? 0 : -1; m.shown = s + 1;
    s++; w = 0; el = null; TM = setTimeout(tick, calm() ? 0 : 140);
  };
  tick();
};
M.ask = (_, root) => { const t = curThread(); const ta = $('#q', root);
  if (ta) { const fit = () => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight + 2, 180) + 'px'; ta.style.overflowY = ta.scrollHeight > 178 ? 'auto' : 'hidden' }; fit(); ta.addEventListener('input', () => { S.draft = ta.value; Kit.save(); fit() }); ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('[data-cmp]', root).requestSubmit() } }); if (S.focus && !phone()) { ta.focus({ preventScroll: true }) } S.focus = 0 }
  $('[data-cmp]', root).addEventListener('submit', e => { e.preventDefault(); const q = ta.value.trim(); if (!q || !scope().length) return; ask(q) });
  const i = t?.msgs.findIndex(m => m.stream); if (t && i > -1) { const r = answerOf(t.msgs[i]); if (r?.k) stream(t, i, r); else { t.msgs[i].stream = false; Kit.save(); Kit.paint(true) } }
  if (t?.msgs.length && !RUN) $('.conv', root).lastElementChild?.previousElementSibling?.scrollIntoView?.({ block: 'nearest' });
  if (S.act) light(S.act, false);
};
const ask = q => { halt(); S.threads.forEach(x => x.msgs.forEach(m => { if (m.stream) m.stream = false })); let t = curThread(); const sc = scope().slice();
  if (!t || t.msgs.length >= 12) { t = { id: uid('t'), space: S.space, title: '', when: now(), msgs: [] }; S.threads.unshift(t); S.cur[S.space] = t.id }
  if (!t.title) t.title = q.replace(/\?$/, '').slice(0, 60);
  t.when = now(); t.msgs.push({ who: 'me', text: q });
  const tpl = pickTemplate(q);
  if (tpl) { const d = newDoc(tpl, sc); t.msgs.push({ who: 'ai', doc: d.id, tpl, src: sc }) }
  else { const a = match(q); t.msgs.push({ who: 'ai', a: a && a.id, q, v: 0, src: sc, stream: true }) }
  S.draft = ''; S.act = null; Kit.set({}) };
const again = i => { const t = curThread(), m = t.msgs[i]; if (!m) return; m.src = scope().slice(); m.stream = true; delete m.cut; S.act = null; Kit.set({}) };

/* cite ↔ passage trace */
const light = (c, open = true) => { const r = $('#app'); S.act = c; Kit.save();
  $$('.ct', r).forEach(b => b.classList.toggle('on', b.dataset.cite === c)); $$('.sn', r).forEach(s => s.classList.toggle('on', s.dataset.c.split(' ').includes(c)));
  $$('.ps', r).forEach(p => p.classList.toggle('on', p.dataset.p === c));
  const p = $(`.ps[data-p="${c}"]`, r); if (open) { if (phone() || matchMedia('(max-width: 1099px)').matches) openEv(); p?.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }) } };
const trace = (cs, on) => $$('.ps', $('#app')).forEach(p => p.classList.toggle('tr', on && cs.includes(p.dataset.p)));
const openEv = () => { $('.ask')?.classList.add('evo'); setTimeout(() => $('#ev .ib')?.focus({ preventScroll: true }), 30) };
const closeEv = () => $('.ask')?.classList.remove('evo');

/* ---------- documents ---------- */
const newDoc = (tpl, sc) => { const d = { id: uid('d'), space: S.space, tpl, by: ME.name, when: now(), src: sc.slice(), gen: 0, secs: secsFor(tpl, sc), vers: [] }; S.docs.unshift(d); return d };
const secsFor = (tpl, sc) => GEN[tpl].sections.map(([h, L, short]) => ({ h, s: L.filter(p => p[1].every(c => sc.includes(sid(c)))), all: L.length, short, mode: 'full', html: null }));
const snap = (d, label) => { d.vers.unshift({ t: now().replace('Today, ', ''), label, secs: clone(d.secs) }); if (d.vers.length > 12) d.vers.pop() };
V.docs = () => { const L = S.docs.filter(d => d.space === S.space);
  return shell('docs', `<div class="pg"><div class="hd"><div><h1>Documents</h1><p class="mu">Drafts written from the sources in ${esc(sp().name)}. Pick a template to start one.</p></div></div>
  <div class="tpls">${Object.entries(TEMPLATES).map(([k, t], i) => `<button class="tpl t${i}" data-tpl="${k}"><span class="mini" aria-hidden="true">${GEN[k].sections.slice(0, 4).map(s => `<i><b>${esc(s[0])}</b><em></em><em></em></i>`).join('')}</span><span class="tx"><b>${t.name}</b><small>${t.line}</small></span><span class="go2">${ic('plus')}Start</span></button>`).join('')}</div>
  <h2 class="h2">In this space</h2>${L.length ? `<ul class="dl">${L.map(d => `<li><a href="#doc/${d.id}">${ic('doc')}<span><b>${esc(d.title || GEN[d.tpl].title)}</b><small>${TEMPLATES[d.tpl].name}, ${esc(d.by)}, ${esc(d.when)}</small></span><em>${d.secs.reduce((n, s) => n + s.s.filter(p => !p[1].length).length, 0) ? `${ic('warn')}Needs a check` : ''}</em></a></li>`).join('')}</ul>` : `<div class="empty"><p><b>No documents in this space yet.</b> Start one from a template above, or ask for a draft in Ask.</p></div>`}</div>`) };
const secHtml = (d, s, j, num) => { const body = s.html != null ? s.html : s.mode === 'short' ? `<p><span class="sn nc" data-c="">${esc(s.short)}</span></p>` : s.s.length ? `<p>${s.s.map(p => sentence(p, num)).join('')}</p>` : `<p class="gapx">No source in this space covers this section. Write it yourself, or add a source and redo it.</p>`;
  return `<section class="sec" data-sec="${j}"><div class="sh2"><h2>${esc(s.h)}</h2><div class="tools" role="group" aria-label="${esc(s.h)}"><button class="tb2" data-mode="${j}" ${!s.s.length ? 'disabled' : ''}>${ic(s.mode === 'short' ? 'long' : 'short')}${s.mode === 'short' ? 'Longer' : 'Shorter'}</button><button class="tb2" data-redo="${j}">${ic('redo')}Redo</button><button class="tb2" data-edit="${j}" aria-pressed="false">${ic('edit')}Edit</button></div></div><div class="sb" data-body="${j}">${(d.gen != null && j >= d.gen) || d.redo === j ? '' : body}</div>${s.all > s.s.length && s.s.length ? `<p class="mu xs">${s.all - s.s.length} sentence${s.all - s.s.length > 1 ? 's' : ''} left out, their sources aren’t in this space.</p>` : ''}</section>` };
V.doc = id => { const d = docBy(id); if (!d) return shell('docs', `<div class="pg"><div class="empty"><p><b>This document was deleted.</b></p><a class="bt" href="#docs">All documents</a></div></div>`);
  if (d.space !== S.space) { S.space = d.space; Kit.save() }
  const num = numberer(), cited = [], nc = d.secs.reduce((n, s) => n + (s.mode === 'full' && s.html == null ? s.s.filter(p => !p[1].length).length : 0), 0);
  const secs = d.secs.map((s, j) => secHtml(d, s, j, num)).join(''); d.secs.forEach(s => s.mode === 'full' && s.html == null && s.s.forEach(p => p[1].forEach(c => cited.includes(c) || cited.push(c))));
  return shell('docs', `<div class="dv"><article class="paper" aria-label="Document"><a class="back" href="#docs">${ic('down', 'l')}Documents</a><input class="dt" value="${esc(d.title || GEN[d.tpl].title)}" aria-label="Title" data-title><p class="mu sm">${TEMPLATES[d.tpl].name}, from ${d.src.length} sources in ${esc(sp().name)}. ${esc(d.by)}, ${esc(d.when)}.</p>
    ${d.gen != null || d.redo != null ? `<p class="think" role="status"><i></i><span>Writing ${esc(d.secs[d.gen ?? d.redo]?.h || '')}</span></p>` : nc ? `<button class="chk" data-firstnc>${ic('warn')}<span><b>${nc} sentence${nc > 1 ? 's have' : ' has'} no source.</b> They’re underlined. Check them before you share.</span></button>` : ''}
    ${secs}<div class="dfoot"><button class="bt sm" data-copydoc>${ic('copy')}Copy as text</button><button class="bt sm" data-vers aria-expanded="false">${ic('ver')}Versions<span class="n">${d.vers.length}</span></button><button class="bt sm ghost" data-deldoc>${ic('trash')}Delete</button></div></article>
    <aside class="ev dev" id="ev" aria-label="Sources used"><div class="evh"><h2>Sources used</h2><button class="ib only-p" data-close-ev aria-label="Close">${ic('x')}</button></div>${cited.length ? `<div class="pl">${cited.map(c => `<blockquote class="ps" data-p="${c}" tabindex="0"><b>${num(c)}</b><span>${esc(pas(c))}<small>${esc(src(sid(c)).name)}</small></span></blockquote>`).join('')}</div>` : '<p class="mu sm">Sources appear here once sections are written.</p>'}
    <div class="vers" id="vers" hidden><h3>Versions</h3><ul>${d.vers.map((v, k) => `<li><span><b>${esc(v.label)}</b><small>${v.t}</small></span>${k ? `<button class="bt sm" data-restore="${k}">Restore</button>` : '<em class="mu sm">Current</em>'}</li>`).join('') || '<li class="mu sm">No versions yet.</li>'}</ul></div></aside><div class="scrim" data-close-ev></div></div>`, `<button class="bt sm only-p" data-open-ev>${ic('src')}Sources</button>`) };
M.doc = id => { const d = docBy(id); if (!d) return; const r = $('#app');
  $('[data-title]', r)?.addEventListener('change', e => { d.title = e.target.value.trim() || GEN[d.tpl].title; snap(d, 'Renamed'); Kit.save() });
  halt(); if (d.redo != null) return redoOne(d, d.redo, r);
  if (d.gen != null) { RUN = { d: d.id }; const num = numberer(); let j = d.gen, s = 0, w = 0, el = null, box = null;
    const tick = () => { const sec = d.secs[j]; if (!sec) { d.gen = null; snap(d, 'Written'); Kit.save(); halt(); return Kit.paint(true) }
      if (!box) { box = $(`[data-body="${j}"]`, r); box.innerHTML = '<p></p>'; $('.think span', r).textContent = 'Writing ' + sec.h; if (!sec.s.length) { box.innerHTML = '<p class="gapx">No source in this space covers this section. Write it yourself, or add a source and redo it.</p>'; j++; d.gen = j; box = null; TM = setTimeout(tick, 200); return } }
      const p = sec.s[s]; if (!p) { j++; d.gen = j; s = 0; box = null; Kit.save(); TM = setTimeout(tick, calm() ? 0 : 260); return }
      if (!el) { el = document.createElement('span'); el.className = 'sn' + (p[1].length ? '' : ' nc'); el.dataset.c = p[1].join(' '); box.firstChild.append(el, ' ') }
      const words = p[0].split(' '); if (w < words.length) { el.append((w ? ' ' : '') + words[w]); w++; TM = setTimeout(tick, calm() ? 0 : 22 + Math.random() * 24); return }
      el.insertAdjacentHTML('beforeend', chips(p[1], num)); s++; w = 0; el = null; TM = setTimeout(tick, calm() ? 0 : 110) };
    d.secs.slice(0, j).forEach(sec => sec.s.forEach(p => p[1].forEach(num))); TM = setTimeout(tick, calm() ? 0 : 400) }
  if (S.act) light(S.act, false);
};
const editSec = (b, j) => { const d = curDoc(), body = $(`[data-body="${j}"]`), on = b.getAttribute('aria-pressed') !== 'true';
  b.setAttribute('aria-pressed', on); b.innerHTML = ic(on ? 'check' : 'edit') + (on ? 'Done' : 'Edit'); body.contentEditable = on; body.classList.toggle('ed', on);
  if (on) { body.focus(); const sel = getSelection(); sel.selectAllChildren(body); sel.collapseToEnd() } else { d.secs[j].html = body.innerHTML.replace(/<button[^>]*class="ct"[^>]*>(\d+)<\/button>/g, '<sup>$1</sup>'); snap(d, 'Edited ' + d.secs[j].h); Kit.set({}) } };

/* ---------- sources & people ---------- */
V.sources = () => { const s = sp(), mine = S.team.filter(m => m[2].includes(s.id));
  return shell('sources', `<div class="pg"><div class="hd"><div><label class="vh" for="spn">Space name</label><input id="spn" class="h1i" value="${esc(s.name)}" data-rename-space><p class="mu">Everything Mindspace can read in this space, and who can use it.</p></div><button class="bt pr" data-dlg="add">${ic('plus')}Add a source</button></div>
  <section class="blk"><div class="bh"><h2>Sources</h2><span class="mu sm">${s.src.length} in this space, ${S.sources.length} in the workspace</span></div><div class="tw"><table class="st"><thead><tr><th>In this space</th><th>Name</th><th>Type</th><th>Added</th><th>Size</th><th><span class="vh">Remove</span></th></tr></thead><tbody>${S.sources.map(x => `<tr class="${x.indexing ? 'ix' : ''}"><td><label class="tg2"><input type="checkbox" data-insp="${x.id}" ${s.src.includes(x.id) ? 'checked' : ''} aria-label="Use ${esc(x.name)} in ${esc(s.name)}"><i></i></label></td><td><a class="srl" href="#source/${x.id}">${x.indexing ? '' : face(x.id, 'xs')}<b>${esc(hide(x.name))}</b></a><small class="pm">${KIND[x.kind] || 'File'}, ${x.words.toLocaleString('en')} words, ${esc(x.by)}</small>${x.indexing ? '<span class="bar" role="progressbar" aria-label="Reading the file"><i></i></span><small>Reading the file…</small>' : ''}</td><td>${KIND[x.kind] || 'File'}</td><td>${esc(x.by)}<small>${x.date}</small></td><td>${x.words.toLocaleString('en')} words</td><td><button class="ib" data-delsrc="${x.id}" aria-label="Remove ${esc(x.name)} from the workspace">${ic('trash')}</button></td></tr>`).join('')}</tbody></table></div></section>
  <section class="blk"><div class="bh"><h2>People in ${esc(s.name)}</h2></div><ul class="ppl">${mine.map((m, mi) => `<li><span class="av">${m[0].split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase()}</span><span><b>${esc(m[0])}</b><small>${m[3] ? 'Invite sent' : m[2].length + ' space' + (m[2].length > 1 ? 's' : '')}</small></span>${m[1] === 'Owner' ? '<em class="mu sm">Owner</em>' : `<label class="vh" for="r-${mi}">Role for ${esc(m[0])}</label><select id="r-${mi}" data-role="${esc(m[0])}">${['Editor', 'Viewer'].map(r => `<option ${m[1] === r ? 'selected' : ''}>${r}</option>`).join('')}</select><button class="ib" data-rmp="${esc(m[0])}" aria-label="Remove ${esc(m[0])}">${ic('x')}</button>`}</li>`).join('')}</ul>
  <form class="inv" data-inv novalidate><label for="ie">Invite by email</label><div class="row2"><input id="ie" type="email" name="e" placeholder="name@ridgeway.example" autocomplete="off"><select name="r" aria-label="Role"><option>Editor</option><option>Viewer</option></select><button class="bt">Invite</button></div><p class="err" hidden></p><p class="mu xs">Editors can ask and write documents. Viewers can read answers and documents.</p></form></section></div>`) };
M.sources = (_, r) => { S.sources.filter(x => x.indexing).forEach(x => setTimeout(() => { x.indexing = false; Kit.save(); if (Kit.view === 'sources') Kit.paint(true) }, calm() ? 50 : 1800)) };

/* ---------- history ---------- */
V.history = () => { const q = (S.hq || '').toLowerCase(), items = [...S.threads.map(t => ({ k: 't', id: t.id, title: t.title, space: t.space, when: t.when, pin: t.pin, n: t.msgs.filter(m => m.who === 'me').length })), ...S.docs.map(d => ({ k: 'd', id: d.id, title: d.title || GEN[d.tpl].title, space: d.space, when: d.when, pin: d.pin, n: TEMPLATES[d.tpl].name }))].filter(x => x.title && (!q || x.title.toLowerCase().includes(q)));
  const grp = [['Pinned', items.filter(x => x.pin)], ['Recent', items.filter(x => !x.pin)]].filter(g => g[1].length);
  return shell('history', `<div class="pg nar"><div class="hd"><div><h1>History</h1><p class="mu">Questions and documents from every space.</p></div></div><form role="search" class="hs" data-hs><label>${ic('search')}<input name="q" value="${esc(S.hq || '')}" placeholder="Search titles" aria-label="Search history"></label></form>
  ${grp.length ? grp.map(([g, L]) => `<h2 class="h2">${g}</h2><ul class="hl">${L.map(x => `<li data-h="${x.k}:${x.id}"><a href="${x.k === 't' ? '#open/' + x.id : '#doc/' + x.id}">${ic(x.k === 't' ? 'ask' : 'doc')}<span><b data-tt>${esc(x.title)}</b><small>${esc(S.spaces.find(s => s.id === x.space)?.name || '')}, ${esc(x.when)}, ${x.k === 't' ? x.n + ' question' + (x.n === 1 ? '' : 's') : x.n}</small></span></a><div class="ha"><button class="ib" data-ren="${x.k}:${x.id}" aria-label="Rename">${ic('edit')}</button><button class="ib ${x.pin ? 'on' : ''}" data-pin="${x.k}:${x.id}" aria-label="${x.pin ? 'Unpin' : 'Pin'}" aria-pressed="${!!x.pin}">${ic('pin')}</button><button class="ib" data-del="${x.k}:${x.id}" aria-label="Delete">${ic('trash')}</button></div></li>`).join('')}</ul>`).join('') : `<div class="empty"><p><b>${q ? 'Nothing matches “' + esc(S.hq) + '”.' : 'No history yet.'}</b> ${q ? 'Try a shorter word.' : 'Questions you ask show up here.'}</p></div>`}</div>`) };
M.history = (_, r) => { const f = $('[data-hs] input', r); f.addEventListener('input', () => { S.hq = f.value; Kit.save(); clearTimeout(f._t); f._t = setTimeout(() => { Kit.paint(true); const g = $('[data-hs] input'); g.focus(); g.setSelectionRange(g.value.length, g.value.length) }, 180) }) };
// opening a saved thread: pick it, swap the address to #ask in place and draw Ask straight away (a second hash change raced the first and could leave a blank page)
V.open = id => { const t = thr(id); if (t) { S.space = t.space; S.cur[t.space] = t.id; Kit.save() } const f = location.hash.split('!').slice(1); history.replaceState(history.state, '', '#ask' + (f.length ? '!' + f.join('!') : '')); return V.ask() };
M.open = (a, r) => M.ask(a, r);

/* ---------- dialogs ---------- */
const dlg = (title, body) => { $('#dlg')?.remove(); document.body.insertAdjacentHTML('beforeend', `<dialog id="dlg" aria-labelledby="dlgh"><div class="dh"><h2 id="dlgh">${title}</h2><button class="ib" data-x aria-label="Close">${ic('x')}</button></div>${body}</dialog>`); const d = $('#dlg'); d.showModal(); d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-x]')) d.close() }); return d };
const DLG = {
  space: () => { const d = dlg('New space', `<form method="dialog" data-f><label for="sn">Name</label><input id="sn" name="n" required placeholder="For example, Pricing"><fieldset><legend>Start with these sources</legend>${S.sources.filter(x => !x.indexing).map(x => `<label class="ck2"><input type="checkbox" name="s" value="${x.id}"><span>${esc(x.name)}</span></label>`).join('')}</fieldset><p class="err" hidden>Give the space a name.</p><div class="db"><button class="bt pr">Create space</button></div></form>`);
    $('[data-f]', d).addEventListener('submit', e => { const f = new FormData(e.target), n = (f.get('n') || '').trim(); if (!n) { e.preventDefault(); $('.err', d).hidden = false; return } const s = { id: uid('sp'), name: n, src: f.getAll('s'), ask: ['cancel', 'swap'] }; S.spaces.push(s); S.space = s.id; S.team[0][2].push(s.id); Kit.save(); toast(`Created ${n}`); Kit.go('sources'); Kit.paint(true) }) },
  add: () => { const d = dlg('Add a source', `<div class="seg2" role="tablist"><button role="tab" aria-selected="true" data-tab2="f">Upload a file</button><button role="tab" aria-selected="false" data-tab2="t">Paste text</button></div>
    <form method="dialog" data-f><div data-pane="f"><label class="drop"><input type="file" name="file" accept=".pdf,.doc,.docx,.txt,.csv,.md"><span>${ic('up')}<b>Choose a file</b><small>PDF, Word, text or CSV. It stays in this workspace.</small></span></label><p class="fn mu sm" hidden></p></div>
    <div data-pane="t" hidden><label for="tt">Title</label><input id="tt" name="t" placeholder="For example, Interview: Ana, courier"><label for="tx">Text</label><textarea id="tx" name="x" rows="6" placeholder="Paste notes or a transcript. Each sentence becomes a passage Mindspace can quote."></textarea></div>
    <p class="err" hidden></p><label class="ck2"><input type="checkbox" name="here" checked><span>Use it in ${esc(sp().name)}</span></label><div class="db"><button class="bt pr">Add source</button></div></form>`);
    let tab = 'f'; $$('[data-tab2]', d).forEach(b => b.addEventListener('click', () => { tab = b.dataset.tab2; $$('[data-tab2]', d).forEach(x => x.setAttribute('aria-selected', x === b)); $$('[data-pane]', d).forEach(p => p.hidden = p.dataset.pane !== tab) }));
    $('input[type=file]', d).addEventListener('change', e => { const f = e.target.files[0], p = $('.fn', d); p.hidden = !f; if (f) p.textContent = `${f.name}, ${Math.max(1, Math.round(f.size / 1024))} KB` });
    $('[data-f]', d).addEventListener('submit', async e => { e.preventDefault(); const f = new FormData(e.target), er = $('.err', d); let x;
      if (tab === 'f') { const file = f.get('file'); if (!file || !file.name) { er.textContent = 'Choose a file first.'; er.hidden = false; return } let p = {}, words = Math.max(200, Math.round(file.size / 6)); if (/\.(txt|md|csv)$/i.test(file.name) && file.size < 400000) { const txt = await file.text(); p = toPassages(txt); words = txt.split(/\s+/).length } x = { id: uid('s'), name: file.name.replace(/\.[^.]+$/, ''), kind: 'file', date: 'Today', by: ME.name, words, p, indexing: true } }
      else { const t = (f.get('t') || '').trim(), tx = (f.get('x') || '').trim(); if (!t || tx.length < 20) { er.textContent = !t ? 'Give the text a title.' : 'Paste at least a sentence or two.'; er.hidden = false; return } x = { id: uid('s'), name: t, kind: 'text', date: 'Today', by: ME.name, words: tx.split(/\s+/).length, p: toPassages(tx), indexing: true } }
      S.sources.unshift(x); if (f.get('here')) sp().src.push(x.id), (S.scope[sp().id] ||= []).push(x.id); Kit.save(); d.close(); toast(`Added ${x.name}. Reading it now.`); Kit.view === 'sources' ? Kit.paint(true) : Kit.go('sources') }) },
};
const toPassages = t => { const P = {}; (t.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+/g) || [t]).slice(0, 26).forEach((x, i) => P[String.fromCharCode(97 + i)] = x.trim()); return P };

/* toast with undo */
const toast = (t, undo) => { let el = $('#tst'); if (!el) { el = document.createElement('div'); el.id = 'tst'; el.setAttribute('role', 'status'); document.body.append(el) } el.innerHTML = `<span>${esc(t)}</span>${undo ? '<button class="lk">Undo</button>' : ''}`; if (undo) $('button', el).onclick = () => { undo(); el.classList.remove('on') }; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), undo ? 6000 : 2600) };

/* ---------- one listener for everything ---------- */
document.addEventListener('click', async e => { const g = (s) => e.target.closest(s); let b;
  const up = $('#upop'); if (up && !up.hidden && !g('#upop') && !g('.hp')) up.hidden = true;
  if (b = g('a[href^="#source/"]')) { const v = Kit.view; if (v !== 'source') { S.ret = { h: location.hash || '#home', y: scrollY, label: RETL[v] || 'the last page' }; Kit.save() } }
  if (g('[data-ret]')) { const r = S.ret; S.ret = null; S.retY = r ? r.y : null; Kit.save(); location.hash = r ? r.h.slice(1) : 'sources'; return }
  if (b = g('.hp')) { showUse(b); return }
  if (g('[data-upx]')) { $('#upop').hidden = true; return }
  if (b = g('[data-tp]')) { if (g('a')) return; S.sel = S.sel === b.dataset.tp ? null : b.dataset.tp; Kit.save(); $$('.tpc').forEach(x => x.setAttribute('aria-pressed', x.dataset.tp === S.sel)); const mv = $('#mv'); mv.hidden = !S.sel; mv.innerHTML = S.sel ? mvBar(S.sel) : ''; if (S.sel && !calm()) A2(mv, [{ transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 280); return }
  if (b = g('[data-mvto]')) { moveP(S.sel, b.dataset.mvto); return }
  if (g('[data-mvx]')) { S.sel = null; Kit.save(); $('#mv').hidden = true; $$('.tpc').forEach(x => x.setAttribute('aria-pressed', false)); return }
  if (g('[data-newth]')) { const t = { id: uid('th'), name: 'New theme', ps: [] }; S.themes.push(t); Kit.set({}); const i = $(`[data-thn="${t.id}"]`); i?.scrollIntoView({ block: 'center' }); i?.focus(); i?.select(); return }
  if (b = g('[data-odone]')) { oDone(b.dataset.odone); return }
  if (g('[data-oreset]')) { S.open.forEach(o => o.done = false); Kit.set({}); return }
  const pop = $('#pop-space'); if (pop && !pop.hidden && !g('#pop-space') && !g('[data-menu]')) closePop();
  if (b = g('[data-menu]')) { const p = $('#pop-space'), open = p.hidden; closePop(); if (open) { const r = b.getBoundingClientRect(); p.style.left = Math.max(8, r.left) + 'px'; p.style.top = r.bottom + 6 + 'px'; p.hidden = false; b.setAttribute('aria-expanded', true); $('[aria-checked=true]', p)?.focus() } return }
  if (b = g('[data-space]')) { closePop(); S.space = b.dataset.space; S.act = null; Kit.save(); const v = Kit.view; v === 'doc' ? Kit.go('docs') : Kit.paint(true); toast(`Switched to ${sp().name}`); return }
  if (b = g('[data-dlg]')) { closePop(); DLG[b.dataset.dlg](); return }
  if (b = g('[data-q]')) { const v = Kit.view; if (v !== 'ask') S.cur[S.space] = null; ask(b.dataset.q); if (v !== 'ask') Kit.go('ask'); return }
  if (g('[data-new]')) { S.cur[S.space] = null; S.act = null; S.focus = 1; Kit.save(); Kit.view === 'ask' ? Kit.paint(true) : Kit.go('ask'); return }
  if (g('[data-stop]')) { const t = curThread(), m = RUN && t.msgs[RUN.i]; halt(); if (m) { m.stream = false; m.cut = m.shown || 0 } Kit.set({}); return }
  if (b = g('[data-retry]')) { const t = curThread(), m = t.msgs[+b.dataset.retry]; m.v = m.v ? 0 : 1; again(+b.dataset.retry); return }
  if (b = g('[data-again]')) { if (b.dataset.turnon) b.dataset.turnon.split(',').forEach(id => scope().includes(id) || S.scope[sp().id].push(id)); again(+b.dataset.again); return }
  if (b = g('[data-allon]')) { S.scope[sp().id] = inSpace().slice(); again(+b.dataset.allon); return }
  if (b = g('[data-copy]')) { const box = $(`[data-ans="${b.dataset.copy}"]`); const txt = [...box.querySelectorAll('.sn')].map(s => s.firstChild.textContent + [...s.querySelectorAll('.ct')].map(c => `[${c.textContent}]`).join('')).join(' '); try { await navigator.clipboard.writeText(txt); toast('Copied, with source numbers') } catch (x) { toast('Copy isn’t allowed here') } return }
  if (b = g('[data-mkdoc]')) { ask('Draft a brief for the pause test'); return }
  if (b = g('.ct')) { e.preventDefault(); light(b.dataset.cite); return }
  if (b = g('.ps')) { const c = b.dataset.p; light(c, false); const s = $(`.sn.on`); s?.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); if (phone()) closeEv(); return }
  if (g('[data-open-ev]')) { openEv(); return }
  if (g('[data-close-ev]')) { closeEv(); return }
  if (b = g('[data-tpl]')) { const d = newDoc(b.dataset.tpl, scope()); Kit.save(); Kit.go('doc/' + d.id); return }
  if (b = g('[data-mode]')) { const d = curDoc(), s = d.secs[+b.dataset.mode]; s.mode = s.mode === 'short' ? 'full' : 'short'; s.html = null; snap(d, (s.mode === 'short' ? 'Shortened ' : 'Expanded ') + s.h); Kit.set({}); return }
  if (b = g('[data-redo]')) { const d = curDoc(), j = +b.dataset.redo; d.secs[j] = secsFor(d.tpl, scope())[j]; d.redo = j; Kit.set({}); return }
  if (b = g('[data-edit]')) { editSec(b, +b.dataset.edit); return }
  if (g('[data-firstnc]')) { const n = $('.paper .sn.nc'); n?.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); n?.classList.add('flash'); setTimeout(() => n?.classList.remove('flash'), 1400); return }
  if (g('[data-copydoc]')) { const d = curDoc(); const txt = (d.title || GEN[d.tpl].title) + '\n\n' + $$('.sec').map(s => s.querySelector('h2').textContent + '\n' + s.querySelector('.sb').innerText.replace(/\s*\d+(?=\s|$)/g, '')).join('\n\n'); try { await navigator.clipboard.writeText(txt); toast('Copied the document as text') } catch (x) { toast('Copy isn’t allowed here') } return }
  if (b = g('[data-vers]')) { const v = $('#vers'), on = v.hidden; v.hidden = !on; b.setAttribute('aria-expanded', on); if (on) { openEv(); v.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }) } return }
  if (b = g('[data-restore]')) { const d = curDoc(), v = d.vers[+b.dataset.restore]; snap(d, 'Restored ' + v.label.toLowerCase() + ' from ' + v.t); d.secs = clone(v.secs); Kit.set({}); toast('Restored. The version before is kept too.'); return }
  if (g('[data-deldoc]')) { const d = curDoc(), i = S.docs.indexOf(d); S.docs.splice(i, 1); Kit.save(); Kit.go('docs'); toast('Deleted the document', () => { S.docs.splice(i, 0, d); Kit.save(); Kit.paint(true) }); return }
  if (b = g('[data-delsrc]')) { const id = b.dataset.delsrc, i = S.sources.findIndex(x => x.id === id), x = S.sources[i], had = S.spaces.filter(s => s.src.includes(id)).map(s => s.id); S.sources.splice(i, 1); S.spaces.forEach(s => s.src = s.src.filter(y => y !== id)); Kit.set({}); toast(`Removed ${x.name}`, () => { S.sources.splice(i, 0, x); had.forEach(h => S.spaces.find(s => s.id === h)?.src.push(id)); Kit.set({}) }); return }
  if (b = g('[data-rmp]')) { const n = b.dataset.rmp, m = S.team.find(x => x[0] === n), was = m[2].slice(); m[2] = m[2].filter(x => x !== sp().id); if (m[3]) S.team.splice(S.team.indexOf(m), 1); Kit.set({}); toast(`Removed ${n} from ${sp().name}`, () => { m[2] = was; S.team.includes(m) || S.team.push(m); Kit.set({}) }); return }
  if (b = g('[data-pin]')) { const o = hItem(b.dataset.pin); o.pin = !o.pin; Kit.set({}); return }
  if (b = g('[data-del]')) { const [k, id] = b.dataset.del.split(':'), L = k === 't' ? S.threads : S.docs, i = L.findIndex(x => x.id === id), o = L[i]; L.splice(i, 1); Kit.set({}); toast('Deleted', () => { L.splice(i, 0, o); Kit.set({}) }); return }
  if (b = g('[data-ren]')) { const li = b.closest('li'), tt = $('[data-tt]', li), o = hItem(b.dataset.ren); const inp = document.createElement('input'); inp.className = 'ren'; inp.value = tt.textContent; inp.setAttribute('aria-label', 'New title'); tt.replaceWith(inp); inp.focus(); inp.select(); const fin = ok => { if (ok && inp.value.trim()) o.title = inp.value.trim(); Kit.set({}) }; inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); fin(1) } if (ev.key === 'Escape') fin(0) }); inp.addEventListener('blur', () => fin(1)); inp.addEventListener('click', ev => ev.preventDefault()); return }
});
const hItem = k => { const [t, id] = k.split(':'); return t === 't' ? thr(id) : docBy(id) };
const curDoc = () => docBy(location.hash.split('/')[1]?.split('!')[0]);
const closePop = () => { const p = $('#pop-space'); if (p) p.hidden = true; $$('[data-menu]').forEach(b => b.setAttribute('aria-expanded', false)) };
const redoOne = (d, j, r) => { RUN = { d: d.id }; const sec = d.secs[j], box = $(`[data-body="${j}"]`, r); if (!box) return;
  // numbering in the finished view follows document order, so count earlier sections first
  const pre = numberer(); d.secs.slice(0, j).forEach(s => s.mode === 'full' && s.html == null && s.s.forEach(p => p[1].forEach(pre)));
  box.innerHTML = sec.s.length ? '<p></p>' : '<p class="gapx">No source in this space covers this section. Write it yourself, or add a source and redo it.</p>'; let s = 0, w = 0, el = null;
  const tick = () => { const p = sec.s[s]; if (!p) { d.redo = null; snap(d, 'Redid ' + sec.h); Kit.save(); halt(); return Kit.paint(true) }
    if (!el) { el = document.createElement('span'); el.className = 'sn' + (p[1].length ? '' : ' nc'); box.firstChild.append(el, ' ') }
    const words = p[0].split(' '); if (w < words.length) { el.append((w ? ' ' : '') + words[w]); w++; TM = setTimeout(tick, calm() ? 0 : 24); return }
    el.insertAdjacentHTML('beforeend', chips(p[1], pre)); s++; w = 0; el = null; TM = setTimeout(tick, calm() ? 0 : 110) };
  TM = setTimeout(tick, calm() ? 0 : 200) };
document.addEventListener('change', e => { const t = e.target;
  if (t.dataset.priv != null) { S.priv = t.checked; Kit.set({}); toast(t.checked ? 'Names and places are hidden' : 'Showing names and places'); return }
  if (t.dataset.thn) { const th = S.themes.find(x => x.id === t.dataset.thn), v = t.value.trim(); if (th && v) { th.name = v; Kit.save(); toast('Renamed the theme') } else if (th) t.value = th.name; return }
  if (t.dataset.scope) { const L = S.scope[sp().id] ||= inSpace().slice(); if (t.checked) L.includes(t.dataset.scope) || L.push(t.dataset.scope); else L.splice(L.indexOf(t.dataset.scope), 1); S.scope[sp().id] = inSpace().filter(id => L.includes(id)); Kit.save(); const n = scope().length, all = inSpace().length; $('#scn') && ($('#scn').textContent = `${n} of ${all}`); $('#scn2') && ($('#scn2').textContent = `${n} of ${all} sources on`); const tq = curThread(), li = tq ? tq.msgs.map(m => m.who).lastIndexOf('ai') : -1, chg = $('.chg'); if (chg && li > -1 && !tq.msgs[li].doc) { chg.hidden = tq.msgs[li].src.join() === scope().join(); $('button', chg).textContent = `Ask again with ${n}` } const q = $('#q'), go = $('.go:not(.stop)'); if (q) q.disabled = !n; if (go) go.disabled = !n; return }
  if (t.dataset.insp) { const s = sp(), id = t.dataset.insp; if (t.checked) { s.src.push(id); (S.scope[s.id] ||= []).push(id) } else s.src = s.src.filter(x => x !== id); Kit.save(); toast(t.checked ? `Using it in ${s.name}` : `No longer used in ${s.name}`); return }
  if (t.dataset.role) { const m = S.team.find(x => x[0] === t.dataset.role); m[1] = t.value; Kit.save(); toast(`${m[0]} is now ${t.value === 'Editor' ? 'an editor' : 'a viewer'}`); return }
  if (t.dataset.renameSpace != null) { const v = t.value.trim(); if (v) { sp().name = v; Kit.save(); Kit.paint(true); toast('Renamed the space') } else t.value = sp().name; return }
});
document.addEventListener('submit', e => { const h = e.target.closest('[data-hask]'); if (!h) return; e.preventDefault(); const q = h.q.value.trim(); if (!q) { h.q.focus(); return } S.cur[S.space] = null; ask(q); Kit.go('ask') });
document.addEventListener('submit', e => { const f = e.target.closest('[data-inv]'); if (!f) return; e.preventDefault(); const v = f.e.value.trim(), er = $('.err', f);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { er.textContent = v ? 'That email address is missing something. Check it and try again.' : 'Enter an email address.'; er.hidden = false; f.e.focus(); return }
  if (S.team.some(m => m[0] === v)) { er.textContent = 'That person is already invited.'; er.hidden = false; return }
  S.team.push([v, f.r.value, [sp().id], 1]); Kit.set({}); toast(`Invite sent to ${v}`) });
document.addEventListener('mouseover', e => { const s = e.target.closest('.sn[data-c]'); if (s && s.dataset.c) trace(s.dataset.c.split(' '), true) });
document.addEventListener('mouseout', e => { const s = e.target.closest('.sn[data-c]'); if (s) trace([], false) });
document.addEventListener('focusin', e => { const s = e.target.closest('.sn[data-c]'); trace(s && s.dataset.c ? s.dataset.c.split(' ') : [], !!s) });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.thn')) { e.preventDefault(); e.target.blur(); return } if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.hp, .tpc')) { e.preventDefault(); e.target.click(); return } if (e.key === 'Escape') { closePop(); closeEv(); const u = $('#upop'); if (u) u.hidden = true; if (S.sel) { S.sel = null; Kit.save(); const m = $('#mv'); if (m) m.hidden = true } } if (e.key === 'Enter' && e.target.matches('.ps')) e.target.click(); if (e.key === 'Enter' && e.target.matches('.sn[data-c]') && e.target.dataset.c) light(e.target.dataset.c.split(' ')[0]) });

/* ---------- grown 31 Dec: home, source reader, themes ---------- */
const IMG = n => `../../img/${n}.webp`;
const SC9 = ['#E8A33B', '#7E8F72', '#6F7C9B', '#A97A6C', '#C9772B', '#3A3734', '#B9A27A', '#5D6B5A', '#D16F4E'];
const scol = id => SC9[Math.max(0, S.sources.findIndex(x => x.id === id)) % SC9.length];
const face = (id, c = '') => { const P = PEOPLE[id], s = src(id); if (P && S.priv && id !== 's9') return `<span class="fc tile ${c}" style="--sc:${scol(id)}">${ic('user')}</span>`; return P ? `<img class="fc ${c}" src="${IMG(P.img)}" alt="" loading="lazy" decoding="async">` : `<span class="fc tile ${c}" style="--sc:${scol(id)}">${ic(KI[s?.kind] || 'doc')}</span>` };
const hide = t => S.priv ? PRIVATE.reduce((x, [a, b]) => x.split(a).join(b), String(t)) : String(t);
let FRESH = true; addEventListener('hashchange', () => { FRESH = true });
const fresh = () => { const f = FRESH; FRESH = false; return f && !calm() };
// where a passage is quoted: answers, as they were asked, and documents
const usedIn = c => { const L = [];
  S.threads.forEach(t => { if (t.msgs.some(m => { if (m.who !== 'ai' || m.doc) return false; const r = answerOf(m); return !!r?.k?.some(p => p[1].includes(c)) })) L.push({ href: '#open/' + t.id, t: t.title, k: 'ask', sub: (S.spaces.find(s => s.id === t.space)?.name || '') + ', ' + t.when }) });
  S.docs.forEach(d => { if (d.secs.some(s => (s.s || []).some(p => p[1].includes(c)))) L.push({ href: '#doc/' + d.id, t: d.title || GEN[d.tpl].title, k: 'doc', sub: TEMPLATES[d.tpl].name + ', ' + d.when }) });
  return L };
const useRow = u => `<li><a href="${u.href}">${ic(u.k)}<span><b>${esc(u.t)}</b><small>${esc(u.sub)}</small></span>${ic('go', 'cv')}</a></li>`;
const back2 = () => S.ret ? `<button class="bk2" data-ret>${ic('back')}Back to ${esc(S.ret.label)}</button>` : `<a class="bk2" href="#sources">${ic('back')}All sources</a>`;
const RETL = { ask: 'the answer', doc: 'the document', themes: 'Themes', home: 'Home', sources: 'Sources', history: 'History' };
const restoreY = () => { if (S.retY == null) return; const y = S.retY; S.retY = null; Kit.save(); requestAnimationFrame(() => scrollTo(0, y)) };

/* source reader: the excerpt, every quotable passage marked, and where each one is used */
V.source = a => { const [id, pk] = (a || '').split('.'), s = src(id);
  if (!s) return shell('sources', `<div class="pg nar">${back2()}<div class="empty"><p><b>This source was deleted.</b></p><p class="mu sm">Answers that quoted it keep their wording, but its passages are gone.</p><a class="bt" href="#sources">All sources</a></div></div>`);
  if (s.indexing) return shell('sources', `<div class="pg nar">${back2()}<div class="empty"><p><b>Still reading ${esc(s.name)}.</b></p><span class="bar" role="progressbar" aria-label="Reading the file"><i></i></span><p class="mu sm">It will show here in a moment.</p></div></div>`);
  const P = PEOPLE[id], X = EXCERPT[id] || Object.keys(s.p || {}).map(k => ({ p: k })), keys = Object.keys(s.p || {});
  const hrefs = new Map(); keys.forEach(k => usedIn(id + k).forEach(u => hrefs.set(u.href, u)));
  const mk = k => { const c = id + k, n = usedIn(c).length; return `<mark class="hp ${n ? '' : 'idle'} ${k === pk ? 'tgt' : ''}" data-hp="${c}" tabindex="0" role="button" aria-label="${n ? `Used in ${n}` : 'Not used yet'}. Show where">${esc(hide(s.p[k]))}<b class="uc" aria-hidden="true">${n || ''}</b></mark>` };
  const QS = ['Sam', 'Iris', 'Leo', 'Tomás'];
  let body = '', rows = [];
  const flush = () => { if (rows.length) { body += `<div class="rtw"><table class="rt2">${rows.join('')}</table></div>`; rows = [] } };
  X.forEach(l => {
    if (l.head) { flush(); rows.push(`<thead><tr>${l.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>`); return }
    if (l.row) { rows.push(`<tr>${l.row.map(c => `<td>${esc(hide(c))}</td>`).join('')}</tr>`); return }
    flush();
    if (l.who) { body += `<div class="tl ${QS.includes(l.who) ? 'q' : 'a'}"><span class="tt">${l.t}</span><div><b class="spk">${esc(hide(l.who))}</b><p>${l.p ? mk(l.p) : esc(hide(l.text))}</p></div></div>`; return }
    if (l.photo) body += `<figure class="rfig"><img src="${IMG(l.photo)}" alt="Bike docks under a bridge at Alameda, two showing a red light" loading="lazy"><figcaption>${esc(hide(l.text))}</figcaption></figure>`;
    else body += l.p ? `<p class="tp">${mk(l.p)}</p>` : `<p class="tp note">${esc(hide(l.text))}</p>`;
  }); flush();
  const inSp = inSpace().includes(id), on = scope().includes(id);
  const side = `<aside class="rs">${P && S.priv && id !== 's9' ? `<div class="rtile" style="--sc:${scol(id)}">${ic('user')}<small>Photo hidden with personal details</small></div>` : P ? `<figure class="rph"><img src="${IMG(P.img)}" alt="${P.img === 'ms-station' ? 'Bike docks under a bridge, two showing a red light' : 'Portrait of ' + esc(hide(P.name))}"></figure>` : `<div class="rtile" style="--sc:${scol(id)}">${ic(KI[s.kind] || 'doc')}</div>`}
    <div class="rmeta"><h1 tabindex="-1">${esc(hide(s.name))}</h1>${P ? `<p class="who2">${esc(hide(P.line))}</p>` : ''}<p class="mu sm">${KIND[s.kind] || 'File'} by ${esc(s.by)}, ${s.date}. ${s.words.toLocaleString('en')} words.</p>
    <p class="mu xs">${inSp ? `${on ? 'On' : 'Off'} for answers in ${esc(sp().name)}.` : `Not in ${esc(sp().name)}.`}</p>
    <label class="tgl"><input type="checkbox" data-priv ${S.priv ? 'checked' : ''}><i aria-hidden="true"></i><span>Hide personal details</span></label></div>
    <section class="ui"><h2>Used in ${hrefs.size ? hrefs.size : ''}</h2>${hrefs.size ? `<ul class="ul2">${[...hrefs.values()].map(useRow).join('')}</ul>` : `<p class="mu sm">Nothing quotes this source yet. Ask a question with it turned on.</p>`}</section></aside>`;
  return shell('sources', `<div class="pg rdr">${back2()}<div class="rgrid">${side}<article class="rd"><p class="exn">An excerpt of the ${KIND[s.kind] ? KIND[s.kind].toLowerCase() : 'file'}. Marked lines are the passages Mindspace can quote. The small number is how many answers and documents use each one.</p>${body}<div class="upop" id="upop" role="dialog" aria-label="Where this passage is used" hidden></div></article></div></div>`) };
M.source = (a, r) => { const marks = $$('.hp', r), tgt = $('.hp.tgt', r);
  if (calm()) { marks.forEach(m => m.classList.add('in')); if (tgt) tgt.scrollIntoView({ block: 'center' }); return }
  let k = 0; const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const d = Math.min(k++, 4) * 140; setTimeout(() => e.target.classList.add('in'), d) }), { rootMargin: '0px 0px -12% 0px' });
  marks.forEach(m => io.observe(m));
  if (tgt) setTimeout(() => { tgt.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(() => tgt.classList.add('in', 'ping'), 450) }, 300);
  $$('.rph img, .rfig img', r).forEach(im => A2(im, [{ transform: 'scale(1.12)', clipPath: 'inset(0 0 100% 0 round 18px)' }, { transform: 'none', clipPath: 'inset(0 0 0 0 round 18px)' }], 1000, 60));
};
const A2 = (el, k, ms, d = 0, e = 'cubic-bezier(.2,.8,.2,1)') => el && el.animate ? el.animate(k, { duration: ms, delay: d, easing: e, fill: 'backwards' }) : null;
const showUse = m => { const pop = $('#upop'), c = m.dataset.hp, L = usedIn(c), box = m.closest('.rd');
  if (!pop.hidden && pop.dataset.c === c) { pop.hidden = true; m.setAttribute('aria-expanded', false); return }
  $$('.hp[aria-expanded="true"]').forEach(x => x.setAttribute('aria-expanded', false)); m.setAttribute('aria-expanded', true);
  pop.dataset.c = c; pop.innerHTML = `<div class="uph"><b>${L.length ? `Used in ${L.length}` : 'Not used yet'}</b><button class="ib" data-upx aria-label="Close">${ic('x')}</button></div>${L.length ? `<ul class="ul2">${L.map(useRow).join('')}</ul>` : `<p class="mu sm">No answer or document quotes this passage. It still counts when you ask with this source on.</p>`}`;
  const R = box.getBoundingClientRect(), mr = m.getClientRects(), last = mr[mr.length - 1];
  pop.hidden = false; pop.style.top = (last.bottom - R.top + 8) + 'px'; pop.style.left = Math.max(0, Math.min(last.left - R.left, R.width - pop.offsetWidth)) + 'px';
  if (!calm()) A2(pop, [{ opacity: 0, transform: 'translateY(-6px) scale(.98)' }, { opacity: 1, transform: 'none' }], 200);
};

/* themes: passages from different sources grouped into findings */
const thOn = () => { const sc = scope(); return S.themes.map(t => ({ ...t, vis: t.ps.filter(c => sc.includes(sid(c)) && pas(c)) })) };
const loose = () => { const sc = scope(), inT = new Set(S.themes.flatMap(t => t.ps)); return sc.flatMap(id => Object.keys(src(id)?.p || {}).map(k => id + k)).filter(c => !inT.has(c)) };
const tCard = c => { const id = sid(c), s = src(id); return `<li class="tpc" draggable="true" data-tp="${c}" tabindex="0" role="button" aria-pressed="${S.sel === c}" style="--sc:${scol(id)}"><span class="tq">${esc(hide(pas(c)))}</span><span class="tsr">${face(id, 'sm')}<b>${esc(hide(s.name))}</b></span></li>` };
let MOVED = null;
V.themes = () => { const T = thOn(), lo = loose(), sc = scope(), srcs = sc.filter(id => src(id));
  const thc = t => { const ids = [...new Set(t.vis.map(sid))]; return `<section class="thc" data-th="${t.id}"><header><label class="vh" for="tn-${t.id}">Theme name</label><textarea id="tn-${t.id}" class="thn" rows="1" data-thn="${t.id}">${esc(t.name)}</textarea><p class="mu sm">${t.vis.length ? `${t.vis.length} passage${t.vis.length > 1 ? 's' : ''} from ${ids.length} source${ids.length > 1 ? 's' : ''}` : 'No passages yet. Move one here.'}</p><span class="fst">${ids.map(id => face(id, 'xs')).join('')}</span></header><ol class="tps">${t.vis.map(tCard).join('')}</ol>${t.q && t.vis.length ? `<button class="bt sm ghost tq2" data-q="${esc(t.q)}">${ic('ask')}Ask about this</button>` : ''}</section>` };
  return shell('themes', `<div class="pg wide"><div class="hd"><div><h1>Themes in ${esc(sp().name)}</h1><p class="mu">Passages that say the same thing, from different people and files. Tap a passage to move it, or drag it on a computer. Only sources that are on count.</p></div><button class="bt" data-newth>${ic('plus')}New theme</button></div>
  <div class="tstrip" aria-label="Sources on"><span class="mu sm">From</span>${srcs.map(id => `<a class="tsi" href="#source/${id}" data-fs="${id}" title="${esc(hide(src(id).name))}">${face(id, 'sm')}<span>${esc(hide(PEOPLE[id]?.name || src(id).name))}</span></a>`).join('')}</div>
  ${sc.length ? `<div class="thg">${T.map(thc).join('')}</div>` : `<div class="empty"><p><b>No sources are on.</b></p><a class="bt" href="#ask">Turn some on in Ask</a></div>`}
  ${lo.length ? `<section class="loose" data-th=""><h2>Not grouped yet <span class="mu">${lo.length}</span></h2><ol class="tps lp">${lo.slice(0, 14).map(tCard).join('')}</ol>${lo.length > 14 ? `<p class="mu sm">And ${lo.length - 14} more from files you added.</p>` : ''}</section>` : ''}
  <div class="mvbar" id="mv" ${S.sel && pas(S.sel) ? '' : 'hidden'}>${S.sel && pas(S.sel) ? mvBar(S.sel) : ''}</div></div>`) };
const mvBar = c => { const cur = S.themes.find(t => t.ps.includes(c)); return `<p class="sm"><b>Move</b> “${esc(hide(pas(c)).slice(0, 54))}${pas(c).length > 54 ? '…' : ''}” to</p><div class="mvb">${S.themes.filter(t => t !== cur).map(t => `<button class="bt sm" data-mvto="${t.id}">${esc(t.name)}</button>`).join('')}${cur ? `<button class="bt sm ghost" data-mvto="">Not grouped</button>` : ''}<a class="bt sm ghost" href="#source/${sid(c)}.${c.slice(-1)}">${ic('doc')}Read it in the source</a></div><button class="ib mvx" data-mvx aria-label="Close">${ic('x')}</button>` };
M.themes = (_, r) => {
  // a passage picked in another space, or one whose source is now off, leaves no bar behind
  if (S.sel && !$(`[data-tp="${S.sel}"]`, r)) { S.sel = null; Kit.save(); const mv = $('#mv', r); if (mv) { mv.hidden = true; mv.innerHTML = '' } }
  $$('.tpc', r).forEach(li => { li.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', li.dataset.tp); e.dataTransfer.effectAllowed = 'move'; li.classList.add('drg') }); li.addEventListener('dragend', () => li.classList.remove('drg')) });
  $$('[data-th]', r).forEach(z => { z.addEventListener('dragover', e => { e.preventDefault(); z.classList.add('ov') }); z.addEventListener('dragleave', e => { if (!z.contains(e.relatedTarget)) z.classList.remove('ov') }); z.addEventListener('drop', e => { e.preventDefault(); z.classList.remove('ov'); const c = e.dataTransfer.getData('text/plain'); if (c) moveP(c, z.dataset.th) }) });
  if (MOVED) { const { c, rect } = MOVED, el = $(`[data-tp="${c}"]`, r); MOVED = null; if (el && !calm()) { const n = el.getBoundingClientRect(); A2(el, [{ transform: `translate(${rect.left - n.left}px,${rect.top - n.top}px) scale(.96)`, boxShadow: '0 24px 40px -20px #0006' }, { transform: 'none', boxShadow: '0 0 0 2px var(--amb)' }], 560, 0, 'cubic-bezier(.65,0,.35,1)'); el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) } return }
  if (!fresh()) return;
  // each passage flies out of the source it came from into its group
  const from = {}; $$('[data-fs]', r).forEach(a => from[a.dataset.fs] = a.getBoundingClientRect());
  $$('.tsi', r).forEach((a, i) => A2(a, [{ opacity: 0, transform: 'translateY(10px) scale(.9)' }, { opacity: 1, transform: 'none' }], 420, i * 50));
  $$('.tpc', r).forEach((li, i) => { const f = from[sid(li.dataset.tp)], n = li.getBoundingClientRect(); if (!f || n.top > innerHeight * 1.6) return; const dx = f.left + f.width / 2 - (n.left + n.width / 2), dy = f.top + f.height / 2 - (n.top + n.height / 2);
    A2(li, [{ transform: `translate(${dx}px,${dy}px) scale(.18)`, opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }], 900, 250 + i * 55, 'cubic-bezier(.3,.7,.1,1)') });
  $$('.thc header', r).forEach((h, i) => A2(h, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 500, 120 + i * 80));
};
const moveP = (c, to) => { const el = $(`[data-tp="${c}"]`), was = S.themes.find(t => t.ps.includes(c)), dest = to ? S.themes.find(t => t.id === to) : null;
  if (was === dest) return; MOVED = el ? { c, rect: el.getBoundingClientRect() } : null;
  S.themes.forEach(t => t.ps = t.ps.filter(x => x !== c)); if (dest) dest.ps.push(c); S.sel = null; Kit.set({});
  toast(dest ? `Moved to ${dest.name}` : 'Moved to Not grouped', () => { S.themes.forEach(t => t.ps = t.ps.filter(x => x !== c)); if (was) was.ps.push(c); Kit.set({}) }) };

/* home */
V.home = () => { const s = sp(), ins = inSpace(), ppl = ins.filter(id => PEOPLE[id]), T = thOn().filter(t => t.vis.length);
  const recent = S.threads.filter(t => t.space === S.space).slice(0, 3), op = S.open.filter(o => !o.done && ins.includes(sid(o.from))), done = S.open.filter(o => o.done && ins.includes(sid(o.from)));
  const dt = x => /today/i.test(x.date) ? 1e13 : Date.parse(x.date + ' 2026') || 0, news = ins.map(src).filter(Boolean).sort((a, b) => dt(b) - dt(a)).slice(0, 3);
  const pc = (id, i) => { const P = PEOPLE[id]; return `<li style="--i:${i}"><a class="pcard" href="#source/${id}.${P.say}"><span class="pim${S.priv && id !== 's9' ? ' hid' : ''}"><img src="${IMG(P.img)}" alt="" loading="lazy"></span><span class="pt"><b>${esc(hide(P.name))}</b><small>${esc(hide(P.line))}</small><q><span>${esc(hide(src(id).p[P.say]))}</span></q></span></a></li>` };
  return shell('home', `<div class="pg hm">
  <header class="hm-h"><h1><span>${esc(s.name)}</span></h1><p class="mu">What your ${ins.length} sources say, and what they can’t tell you yet.</p><form class="hm-ask" data-hask><label class="vh" for="hq">Ask a question</label><input id="hq" name="q" autocomplete="off" placeholder="Ask ${esc(s.name)} a question"><button class="bt pr">Ask</button></form></header>
  ${ppl.length ? `<section class="hm-s hm-p"><div class="hm-t"><h2>Who you’re hearing from</h2><a class="lk sm" href="#sources">All ${ins.length} sources</a></div><ul class="ppl2">${ppl.map(pc).join('')}</ul></section>` : ''}
  <div class="hm-g"><div>
  ${T.length ? `<section class="hm-s hm-th"><div class="hm-t"><h2>Themes forming</h2><a class="lk sm" href="#themes">Open themes</a></div><ul class="thl">${T.map(t => { const ids = [...new Set(t.vis.map(sid))]; return `<li><a href="#themes"><b>${esc(t.name)}</b><span class="tbar" aria-hidden="true">${t.vis.map(c => `<i style="--sc:${scol(sid(c))}"></i>`).join('')}</span><small>${t.vis.length} passage${t.vis.length > 1 ? 's' : ''} from ${ids.length} source${ids.length > 1 ? 's' : ''}</small></a></li>` }).join('')}</ul></section>` : ''}
  <section class="hm-s hm-r"><div class="hm-t"><h2>Recent answers</h2><a class="lk sm" href="#history">All history</a></div>${recent.length ? `<ul class="rl">${recent.map(t => `<li><a href="#open/${t.id}">${ic('ask')}<span><b>${esc(t.title)}</b><small>${t.when}, ${t.msgs.filter(m => m.who === 'me').length} question${t.msgs.filter(m => m.who === 'me').length > 1 ? 's' : ''}</small></span>${ic('go', 'cv')}</a></li>`).join('')}</ul>` : `<p class="mu sm">Nothing asked in ${esc(s.name)} yet.</p>`}</section>
  </div><div>
  <section class="hm-s hm-o"><div class="hm-t"><h2>What the files can’t answer</h2></div>${op.length ? `<ul class="ol">${op.map(o => `<li data-o="${o.id}"><div class="oi"><b class="oq">${esc(hide(o.q))}</b><small>${esc(hide(o.why))}</small><div class="oa"><button class="bt sm" data-q="${esc(o.q)}">Ask anyway</button><button class="bt sm ghost" data-dlg="add">${ic('plus')}Add a source</button><button class="bt sm ghost" data-odone="${o.id}">${ic('check')}Answered</button></div></div></li>`).join('')}</ul>` : `<p class="mu sm">Nothing open. When a source raises a question no file answers, it shows here.</p>`}${done.length ? `<p class="mu xs">${done.length} marked answered. <button class="lk xs" data-oreset>Show again</button></p>` : ''}</section>
  <section class="hm-s hm-n"><div class="hm-t"><h2>Newest sources</h2></div><ul class="nl">${news.map(x => `<li><a href="#source/${x.id}">${face(x.id, 'sm')}<span><b>${esc(hide(x.name))}</b><small>${KIND[x.kind] || 'File'}, ${esc(x.by)}, ${x.date}</small></span></a></li>`).join('')}</ul></section>
  </div></div>
  <footer class="hm-f"><p>Ridgeway is a made-up e-bike company. The people, quotes and numbers are invented, and answers are written in advance. Photos from Unsplash.</p></footer></div>`) };
M.home = (_, r) => { if (!fresh()) return;
  A2($('.hm-h h1 span', r), [{ transform: 'translateY(105%)' }, { transform: 'none' }], 800);
  // portraits unmask from the bottom, the photo settling as it opens
  $$('.pcard', r).forEach((c, i) => { A2($('.pim', c), [{ clipPath: 'inset(100% 0 0 0 round 16px)' }, { clipPath: 'inset(0 0 0 0 round 16px)' }], 900, 150 + i * 110, 'cubic-bezier(.7,0,.2,1)'); A2($('.pim img', c), [{ transform: 'scale(1.25) translateY(6%)' }, { transform: 'none' }], 1300, 150 + i * 110); A2($('.pt', c), [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], 600, 550 + i * 110) });
  const seen = (sel, fn) => { const el = $(sel, r); if (!el) return; const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); fn(el) } }, { rootMargin: '0px 0px -10% 0px' }); io.observe(el) };
  // theme bars fill one source at a time
  seen('.hm-th', el => $$('.thl li', el).forEach((li, i) => $$('.tbar i', li).forEach((s, j) => A2(s, [{ transform: 'scaleX(0)' }, { transform: 'none' }], 380, i * 160 + j * 90, 'cubic-bezier(.3,.7,.1,1)'))));
  // recent answers flip down like index cards
  seen('.hm-r', el => $$('.rl li', el).forEach((li, i) => A2(li, [{ transform: 'perspective(700px) rotateX(-75deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 700, i * 110, 'cubic-bezier(.2,.9,.3,1.15)')));
  // open questions: an amber rule runs down beside each one
  seen('.hm-o', el => $$('.ol li', el).forEach((li, i) => { A2(li, [{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], 600, i * 140); li.style.setProperty('--d', i * 140 + 120 + 'ms'); li.classList.add('rl-on') }));
  // newest sources: a reading light sweeps each row once
  seen('.hm-n', el => $$('.nl a', el).forEach((a, i) => setTimeout(() => a.classList.add('scan'), i * 220)));
};
const oDone = id => { const li = $(`[data-o="${id}"]`), o = S.open.find(x => x.id === id); if (!o) return; o.done = true; Kit.save();
  const after = () => { Kit.paint(true); toast('Marked answered', () => { o.done = false; Kit.set({}) }) };
  if (!li || calm()) return after(); li.classList.add('strike'); setTimeout(() => { li.classList.add('fold'); setTimeout(after, 380) }, 420) };

['home', 'ask', 'themes', 'docs', 'doc', 'sources', 'source', 'history'].forEach(k => { const f = M[k]; M[k] = (a, r) => { f && f(a, r); restoreY() } });
Kit.init({ name: 'Mindspace', key: 'mindspace2', start: 'home', titles: { home: 'Home', ask: 'Ask', open: 'Ask', themes: 'Themes', docs: 'Documents', doc: 'Document', sources: 'Sources', source: 'Source', history: 'History' }, views: V, mount: M,
  state: { themes: clone(THEMES), open: clone(OPEN), priv: false, ret: null, retY: null, sel: null, space: 'product', spaces: clone(SPACES), sources: clone(SOURCES), threads: clone(THREADS), team: clone(TEAM), scope: {}, cur: { product: 't1', support: 't4', research: 't3' }, draft: '', act: null,
    docs: DOCS.map(d => ({ ...d, src: SPACES.find(s => s.id === d.space).src.slice(), secs: secsFor(d.tpl, SPACES.find(s => s.id === d.space).src), gen: null, vers: [{ t: '10:40', label: 'Written', secs: secsFor(d.tpl, SPACES.find(s => s.id === d.space).src) }] })) } });

/* ---------- opening: an answer writes itself and every sentence draws a line to its source ----------
   Shown once a session when Mindspace opens with no address. Question, sentences and passages come from data.js. */
(() => {
  if (location.hash.length > 1) return;
  try { if (sessionStorage.getItem('mindspace-open')) return } catch (e) { }
  const A0 = ANSWERS.find(a => a.id === 'cancel'); if (!A0) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, app = $('#app');
  const parts = A0.parts.filter(p => p[1].length), num = {}, srcs = [];
  parts.forEach(p => p[1].forEach(c => { const s = c.slice(0, -1); if (!(s in num)) { num[s] = srcs.length + 1; srcs.push(s) } }));
  const SRC = id => SOURCES.find(s => s.id === id), pass = c => SRC(c.slice(0, -1)).p[c.slice(-1)];
  const used = id => [...new Set(parts.flatMap(p => p[1]).filter(c => c.startsWith(id) && c.length === id.length + 1))];
  const o = document.createElement('section'); o.className = 'mo'; o.setAttribute('aria-labelledby', 'mo-h');
  const words = 'Every sentence shows where it came from.'.split(' ');
  o.innerHTML = `<header class="mo-top"><span class="mo-lg">${ic('book')}<b>Mindspace</b></span><span class="mo-note">A made-up company, invented interviews</span></header>
  <div class="mo-tx"><h1 id="mo-h">${words.map(w => `<span class="mo-w"><span>${w}</span></span>`).join(' ')}</h1>
    <p class="mo-p">A research workspace for product teams. Ask a question, and each sentence of the answer points to the interview, ticket or meeting note behind it.</p>
    <button class="mo-go" type="button">Open the workspace</button></div>
  <div class="mo-desk" aria-hidden="true"><svg class="mo-ln"></svg>
    <div class="mo-ans"><div class="mo-q">${ic('ask')}<span></span></div><div class="mo-a">${parts.map((p, i) => `<span class="mo-sn" data-i="${i}">${p[0].split(' ').map(w => `<i>${w} </i>`).join('')}${[...new Set(p[1].map(c => num[c.slice(0, -1)]))].map(n => `<b class="mo-ct" data-n="${n}">${n}</b>`).join('')}</span> `).join('')}</div></div>
    <div class="mo-src">${srcs.map(id => { const s = SRC(id); return `<article class="mo-card ${PEOPLE[id] ? 'ph' : ''}" data-n="${num[id]}">${PEOPLE[id] ? `<img class="mo-im" src="${IMG(PEOPLE[id].img)}" alt="">` : ''}<header><b>${num[id]}</b><span>${esc(s.name)}</span><small>${KIND[s.kind]}, ${s.date}</small></header>${used(id).map(c => `<p data-c="${c}"><span>${esc(pass(c))}</span></p>`).join('')}</article>` }).join('')}</div></div>`;
  document.body.append(o); app.inert = true; document.documentElement.classList.add('mo-on');
  const desk = $('.mo-desk', o), svg = $('.mo-ln', o), go = $('.mo-go', o), qEl = $('.mo-q span', o);
  const E = 'cubic-bezier(.2,.8,.2,1)', A = (el, k, ms, d = 0, e = E, fill = 'both') => el && el.animate(k, { duration: ms, delay: d, easing: e, fill });
  /* a line from a citation number to its card, redrawn on resize */
  const drawn = [];
  const ans = $('.mo-ans', o);
  const curve = (ct, card) => { const D = desk.getBoundingClientRect(), R = ans.getBoundingClientRect(), a = ct.getBoundingClientRect(), b = card.getBoundingClientRect();
    const x1 = R.right - D.left, y1 = a.top + a.height / 2 - D.top, x2 = b.left - D.left, y2 = b.top + 23 - D.top, m = (x2 - x1) / 2;
    return `M${x1} ${y1}C${x1 + m} ${y1} ${x2 - m} ${y2} ${x2} ${y2}` };
  const redraw = () => { const D = desk.getBoundingClientRect(); svg.setAttribute('viewBox', `0 0 ${D.width} ${D.height}`); svg.setAttribute('width', D.width); svg.setAttribute('height', D.height); drawn.forEach(([p, ct, card]) => p.setAttribute('d', curve(ct, card))) };
  const link = (ct, instant) => { const card = $(`.mo-card[data-n="${ct.dataset.n}"]`, o), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); svg.append(p); drawn.push([p, ct, card]); p.setAttribute('d', curve(ct, card)); p.setAttribute('pathLength', 1);
    ct.classList.add('on'); card.classList.add('on'); if (instant) return; A(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 650, 0, 'cubic-bezier(.65,0,.35,1)'); A(card, [{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'none' }], 700, 300, E, 'none') };
  const mark = (i, instant) => { parts[i][1].forEach(c => { const e = $(`.mo-card p[data-c="${c}"]`, o); if (e) setTimeout(() => e.classList.add('hl'), instant ? 0 : 520) }) };
  redraw(); addEventListener('resize', redraw);
  let live = true; const T = [], wait = ms => new Promise(r => T.push(setTimeout(r, ms)));
  const play = async () => {
    if (calm) { qEl.textContent = A0.q; $$('.mo-sn', o).forEach((s, i) => { s.classList.add('in'); $$('.mo-ct', s).forEach(ct => link(ct, true)); mark(i, true) }); redraw(); return }
    await wait(250); for (const ch of A0.q) { if (!live) return; qEl.textContent += ch; await wait(20) }
    await wait(200);
    for (const [i, s] of $$('.mo-sn', o).entries()) { if (!live) return; s.classList.add('in');
      $$('i', s).forEach((w, j) => A(w, [{ opacity: 0, filter: 'blur(3px)' }, { opacity: 1, filter: 'blur(0)' }], 380, j * 28, 'ease-out', 'backwards'));
      await wait(s.querySelectorAll('i').length * 28 + 250); if (!live) return;
      $$('.mo-ct', s).forEach((ct, k) => { A(ct, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], 380, k * 90, 'cubic-bezier(.34,1.5,.64,1)', 'backwards'); link(ct) }); mark(i);
      await wait(900) }
  };
  if (!calm) {
    $$('.mo-w > span', o).forEach((s, i) => A(s, [{ transform: 'translateY(108%)' }, { transform: 'none' }], 850, 100 + i * 60));
    A($('.mo-p', o), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], 700, 560);
    A(go, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], 700, 660);
    A($('.mo-top', o), [{ opacity: 0 }, { opacity: 1 }], 600, 600);
    A($('.mo-ans', o), [{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], 900, 300, E, 'backwards');
    $$('.mo-card', o).forEach((c, i) => A(c, [{ opacity: 0, transform: 'translate(30px,10px) rotate(2deg)' }, { opacity: 1, transform: 'none' }], 800, 450 + i * 110, E, 'backwards'));
  }
  play();
  const open = () => {
    if (o.dataset.out) return; o.dataset.out = 1; live = false; T.forEach(clearTimeout); removeEventListener('resize', redraw);
    try { sessionStorage.setItem('mindspace-open', 1) } catch (e) { }
    app.inert = false;
    const end = () => { document.removeEventListener('keydown', onEsc); o.remove(); document.documentElement.classList.remove('mo-on'); const h = $('#app h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) } };
    if (calm) return end();
    A(desk, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-60px) scale(.97)', opacity: 0 }], 520, 0, 'cubic-bezier(.5,0,.75,0)');
    A($('.mo-tx', o), [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-40px)', opacity: 0 }], 480, 0, 'cubic-bezier(.5,0,.75,0)');
    A(app, [{ transform: 'translateY(40px) scale(.985)', opacity: .4 }, { transform: 'none', opacity: 1 }], 900, 320, E, 'backwards');
    A(o, [{ clipPath: 'inset(0 0 0 0 round 0)' }, { clipPath: 'inset(0 0 100% 0 round 0 0 28px 28px)' }], 820, 240, 'cubic-bezier(.7,0,.2,1)').onfinish = end;
  };
  go.addEventListener('click', open);
  const onEsc = e => { if (e.key === 'Escape') open() }; document.addEventListener('keydown', onEsc);
  addEventListener('hashchange', () => { if (o.isConnected) open() }, { once: true });
})();
