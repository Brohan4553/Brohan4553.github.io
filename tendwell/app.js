/* Tendwell app: landing, dashboard, editor, approvals, seasons, history, photos and the live site. State lives in localStorage. */
'use strict';
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clone = o => JSON.parse(JSON.stringify(o));
  const KEY = 'tw-1', DAY0 = '2027-02-03';
  const root = $('#app'), live = $('#live');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const ICON = {
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    chev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5l7 7-7 7"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5l-7 7 7 7"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9.5l7 7 7-7"/></svg>',
    up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 14.5l7-7 7 7"/></svg>',
    eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeoff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 5.6A10 10 0 0 1 12 5.5c6.4 0 10 6.5 10 6.5a17 17 0 0 1-3.2 3.9M6.2 6.9C3.6 8.7 2 12 2 12s3.6 6.5 10 6.5a9.7 9.7 0 0 0 4.4-1"/></svg>',
    bin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    undo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
    redo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/></svg>',
    desk: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>'
  };

  /* ---------- state ---------- */
  function tulipDoc(base) {
    const d = clone(base);
    const shop = d.pages.shop.find(b => b.type === 'products');
    shop.items.splice(2, 0, { id: 'i20', name: 'Spring tulips', price: 28, img: 'tulipwrap', out: false }, { id: 'i21', name: 'Tulips in glass', price: 34, img: 'tulipvase', out: false });
    const hw = d.pages.home.find(b => b.type === 'products');
    hw.items[3] = { id: 'i22', name: 'Spring tulips', price: 28, img: 'tulipwrap', out: false };
    d.pages.home[0].text = 'Spring tulips are in. Order by 2pm for delivery the same day.';
    return d;
  }
  function seed() {
    const liveDoc = clone(SEED_DOC), [o1, o2] = olderDocs(liveDoc);
    return {
      v: 2, today: DAY0, role: 'owner', alts: {}, live: liveDoc, draft: clone(liveDoc), parked: clone(liveDoc),
      versions: [
        { id: 'v3', at: '2027-01-28 16:10', by: 'Ada', note: 'New photo of the shop at night', doc: clone(liveDoc) },
        { id: 'v2', at: '2026-12-15 09:30', by: 'Ada', note: 'Christmas wreaths notice', doc: o2 },
        { id: 'v1', at: '2026-11-02 11:05', by: 'Mina', note: 'Delivery across Bristol', doc: o1 }],
      scheduled: [{ id: 's1', name: 'Valentine\u2019s week', start: '2027-02-07', end: '2027-02-15', doc: valentineDoc(liveDoc) }],
      requests: [{ id: 'r1', by: 'staff', at: '2027-02-02 17:40', note: 'Added the spring tulips to the bouquets page and the home page, and changed the notice.', state: 'open', base: clone(liveDoc), doc: tulipDoc(liveDoc) }]
    };
  }
  let S; try { S = JSON.parse(localStorage.getItem(KEY)); } catch { S = null }
  if (!S || S.v !== 2) S = seed();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch { } };
  const applyAlts = () => MEDIA.forEach(m => { if (S.alts[m.id] !== undefined) m.alt = S.alts[m.id] });
  applyAlts();

  const activeSched = () => S.scheduled.find(s => s.start <= S.today && S.today < s.end);
  const liveDoc = () => (activeSched() || {}).doc || S.live;
  const me = () => PEOPLE[S.role];
  const isOwner = () => S.role === 'owner';
  const nowStamp = () => { const d = new Date(); return `${S.today} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` };
  const D = s => new Date(s + 'T12:00:00');
  const fmtDay = s => D(s).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const fmtDate = s => D(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const fmtStamp = s => `${fmtDate(s.slice(0, 10))}, ${s.slice(11)}`;
  const addDays = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10) };
  const uid = p => p + Math.random().toString(36).slice(2, 8);
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const say = t => { live.textContent = ''; setTimeout(() => { live.textContent = t }, 30) };

  /* ---------- toast and dialog ---------- */
  let toastT;
  function toast(msg, act) {
    let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t) }
    t.innerHTML = `<p>${esc(msg)}</p>${act ? `<button type="button" class="btn btn-s btn-ghost" data-toast-act>${esc(act.label)}</button>` : ''}`;
    t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), act ? 7000 : 3600);
    if (act) $('[data-toast-act]', t).onclick = () => { t.classList.remove('on'); act.run() };
  }
  let dlgFrom = null;
  function dialog(title, body, o = {}) {
    let d = $('#dlg'); if (!d) { d = document.createElement('dialog'); d.id = 'dlg'; document.body.append(d); d.addEventListener('close', () => { dlgFrom && dlgFrom.isConnected && dlgFrom.focus() }); d.addEventListener('click', e => { if (e.target === d) d.close() }) }
    dlgFrom = document.activeElement;
    d.className = 'dlg' + (o.wide ? ' wide' : '');
    d.innerHTML = `<div class="dlg-in"><div class="dlg-h"><h2 id="dlg-t">${esc(title)}</h2><button type="button" class="ib" data-close aria-label="Close">${ICON.x}</button></div><div class="dlg-b">${body}</div></div>`;
    d.setAttribute('aria-labelledby', 'dlg-t');
    $('[data-close]', d).onclick = () => d.close();
    if (!d.open) d.showModal();
    const f = $(o.focus || '.dlg-b input, .dlg-b textarea, .dlg-b select, .dlg-b button', d); f && f.focus();
    return d;
  }
  const closeDlg = () => { const d = $('#dlg'); d && d.open && d.close() };

  /* ---------- phone fit: how many lines a headline takes on a 375px screen ---------- */
  let probe;
  function phoneLines(b) {
    if (!probe) { probe = document.createElement('div'); probe.className = 'ws probe'; probe.setAttribute('aria-hidden', 'true'); document.body.append(probe) }
    probe.innerHTML = siteBlock(b, {});
    const h = $('.w-h, .w-h2', probe); if (!h) return 0;
    const lh = parseFloat(getComputedStyle(h).lineHeight) || 1; return Math.round(h.getBoundingClientRect().height / lh);
  }

  /* ---------- routing ---------- */
  let ROUTE = '';
  function go() {
    const raw = location.hash.slice(1);
    if (raw && !raw.startsWith('/')) {
      if (!document.getElementById(raw)) { ROUTE = '/'; document.body.dataset.view = 'home'; root.innerHTML = viewLanding(); document.title = 'Tendwell, a site editor for small shops'; after() }
      const el = document.getElementById(raw); if (el) { el.setAttribute('tabindex', '-1'); el.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); el.focus({ preventScroll: true }) }
      return;
    }
    if (!raw.startsWith('/app/edit')) E.target = 'draft';
    const h = raw || '/'; const [path, qs] = h.split('?'); const q = new URLSearchParams(qs || ''); const seg = path.split('/').filter(Boolean);
    const prev = ROUTE; ROUTE = path;
    document.body.dataset.view = seg[0] || 'home';
    if (!seg.length) return show(viewLanding(), 'Tendwell, a site editor for small shops', prev);
    if (seg[0] === 'site') return show(viewSite(seg[1] || 'home'), `${pageTitle(seg[1] || 'home')}, ${liveDoc().site.name}`, prev);
    if (seg[0] === 'app') {
      const v = seg[1] || 'home';
      if (v === 'edit') return showEditor(seg[2] || 'home', q.get('t') || 'draft', prev);
      const map = { home: viewHome, requests: () => seg[2] ? viewReview(seg[2]) : viewRequests(), seasons: viewSeasons, history: viewHistory, photos: viewPhotos };
      if (map[v]) return show(shell(v, map[v]()), 'Tendwell', prev);
    }
    show(`<main class="nf" id="main" tabindex="-1"><h1>Page not found</h1><p>That address doesn't lead anywhere in Tendwell.</p><a class="btn" href="#/app">Go to your site</a></main>`, 'Not found', prev);
  }
  function show(html, title, prev) {
    root.innerHTML = html; document.title = title;
    const samePlace = prev && prev.split('/').slice(0, 3).join('/') === ROUTE.split('/').slice(0, 3).join('/');
    if (!samePlace) { scrollTo(0, 0); if (prev) { const h = $('h1', root) || $('main', root); h && h.setAttribute('tabindex', '-1'); h && h.focus({ preventScroll: true }) } }
    after();
  }
  function fitAll() { $$('[data-fit]').forEach(f => { const w = +f.dataset.fit, i = $('.fit-in', f); if (!i) return; i.style.width = w + 'px'; i.style.transform = `scale(${f.clientWidth / w})` }) }
  let landed = false;
  function after() {
    $$('[data-live-type]').forEach(i => i.dispatchEvent(new Event('input', { bubbles: true })));
    fitAll();
    /* one orchestrated moment: the landing hero assembles once */
    if (!landed && !calm.matches && $('.lp-hero')) {
      landed = true;
      $$('.lp-copy > *').forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 80 + i * 70, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' }));
      const t = $('.lp-try'); t && t.animate([{ opacity: 0, transform: 'translateY(26px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 260, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' });
      $$('.try-desk, .try-phone').forEach((el, i) => el.animate([{ clipPath: 'inset(0 0 100% 0 round 14px)' }, { clipPath: 'inset(0 0 0% 0 round 14px)' }], { duration: 900, delay: 420 + i * 140, easing: 'cubic-bezier(.77,0,.175,1)', fill: 'backwards' }));
    }
  }

  /* ---------- landing ---------- */
  function viewLanding() {
    const tl = [['Valentine\u2019s week', '2027-02-07', '2027-02-15', 'rose'], ['Mother\u2019s Day', '2027-03-01', '2027-03-08', 'tulip'], ['Wedding season', '2027-04-10', '2027-06-30', 'green']];
    const tlStart = D('2027-02-01'), span = (D('2027-06-30') - tlStart) / 864e5;
    return `<div class="lp">
    <header class="lp-top"><a class="lg" href="#/">Tendwell</a><nav aria-label="Tendwell"><a href="#how">How it works</a><a href="#team">Staff and approval</a><a href="#seasons">Seasons</a></nav><a class="btn btn-s" href="#/app">Open the editor</a></header>
    <main id="main">
      <section class="lp-hero"><div class="lp-glow" aria-hidden="true"></div>
        <div class="lp-copy"><h1>Change your shop\u2019s website yourself, without breaking it.</h1>
          <p>Tendwell lets a small shop edit words, photos and prices inside the design it already has. Staff can suggest changes, you approve them, and every version is kept.</p>
          <div class="acts"><a class="btn" href="#/app">Open the editor</a><a class="btn btn-ghost" href="#/site/home">See the shop\u2019s site</a></div></div>
        <div class="lp-try glass" aria-label="Try it: change the headline">
          <div class="try-f"><label for="try-h">Headline</label><textarea id="try-h" data-live-type rows="2" maxlength="90">Flowers cut this morning, wrapped while you wait.</textarea>
            <p class="try-m" data-try-meter></p>
            <fieldset class="try-ph"><legend>Photo</legend>${['night', 'tulipwrap', 'rosebox'].map((p, i) => `<label><input type="radio" name="try-p" value="${p}"${i ? '' : ' checked'}><img src="${pic(p, 1)}" alt="${esc(altOf(p))}"></label>`).join('')}</fieldset></div>
          <div class="try-v"><div class="try-desk" data-fit="1100" aria-hidden="true"><div class="fit-in ws" data-try></div></div><div class="try-phone" data-fit="375" aria-hidden="true"><div class="fit-in ws" data-try></div></div></div>
        </div>
      </section>
      <section class="lp-sec lp-how" id="how"><div class="lp-h"><h2>You fill in the design. You can\u2019t break it.</h2><p>Your designer builds the blocks once. After that you change what\u2019s in them: the words, the photo, the price, the opening hours. The layout, the type and the spacing stay as they were made.</p></div>
        <div class="how-grid">
          <figure class="how-a glass"><img src="${pic('counter', 1)}" alt=""><figcaption><b>Big photo</b><span>Headline, photo, one button</span></figcaption></figure>
          <figure class="how-b glass"><div class="meter-demo"><p>Headline on phones</p><div class="md-bar"><i style="width:48%"></i></div><p class="ok">Two lines. Fits.</p><div class="md-bar warn"><i style="width:100%"></i></div><p class="warn">Five lines. Shorter reads better on phones.</p></div></figure>
          <figure class="how-c glass"><img src="${pic('arranging', 1)}" alt=""><figcaption><b>Check the phone view with one tap</b><span>Long headlines are flagged as you type</span></figcaption></figure>
        </div></section>
      <section class="lp-sec lp-team" id="team"><div class="lp-h"><h2>Staff suggest. You say yes.</h2><p>Mina can update the bouquets from the shop floor. Her change waits for Ada, who sees each block before and after, then publishes it or asks for a change.</p></div>
        <div class="team-ba"><div class="ba glass"><p class="ba-l">Live now</p><div class="ws ba-ws">${siteBlock(SEED_DOC.pages.home[0])}${siteBlock({ ...SEED_DOC.pages.home[2], items: SEED_DOC.pages.home[2].items.slice(2) })}</div></div><div class="ba-arrow" aria-hidden="true">${ICON.chev}</div><div class="ba glass"><p class="ba-l">Mina\u2019s change</p><div class="ws ba-ws">${siteBlock({ ...SEED_DOC.pages.home[0], text: 'Spring tulips are in. Order by 2pm for delivery the same day.' })}${siteBlock({ ...SEED_DOC.pages.home[2], items: [SEED_DOC.pages.home[2].items[2], { id: 'x', name: 'Spring tulips', price: 28, img: 'tulipwrap' }] })}</div></div></div></section>
      <section class="lp-sec lp-seasons" id="seasons"><div class="lp-h"><h2>Plan the season before it starts.</h2><p>Make the Valentine\u2019s version in January. Pick the week. It goes live on its own and your usual site comes back when it ends.</p></div>
        <div class="tl glass"><div class="tl-m">${['Feb', 'Mar', 'Apr', 'May', 'Jun'].map(m => `<span>${m}</span>`).join('')}</div>${tl.map(t => `<div class="tl-r"><span class="tl-n">${t[0]}</span><div class="tl-track"><i class="tl-bar ${t[3]}" style="left:${(D(t[1]) - tlStart) / 864e5 / span * 100}%;width:${Math.max(3, (D(t[2]) - D(t[1])) / 864e5 / span * 100)}%"></i></div></div>`).join('')}</div></section>
      <section class="lp-band"><img src="${pic('inside')}" alt="${esc(altOf('inside'))}"><div class="lp-band-t glass"><h2>Nothing is lost.</h2><p>Every publish is kept with who did it and why. Bring any old version back into your draft, look it over, then publish it again.</p></div></section>
      <section class="lp-sec lp-end"><h2>Try it on Wren Street Flowers.</h2><p>A made-up florist with four pages, a scheduled Valentine\u2019s week and a change from Mina waiting for approval.</p><a class="btn" href="#/app">Open the editor</a></section>
    </main>
    <footer class="lp-foot"><p class="lg">Tendwell</p><p>Tendwell and Wren Street Flowers are made up for a design portfolio. Photos from Unsplash, used under its free licence.</p></footer></div>`;
  }
  function tryUpdate() {
    const h = $('#try-h'); if (!h) return;
    const p = ($('input[name=try-p]:checked') || {}).value || 'night';
    const b = { ...SEED_DOC.pages.home[1], head: h.value || ' ', img: p };
    const mini = { site: SEED_DOC.site, pages: { home: [SEED_DOC.pages.home[0], b] } };
    $$('[data-try]').forEach(el => { el.innerHTML = renderSite(mini, 'home') }); fitAll();
    const n = phoneLines(b), m = $('[data-try-meter]');
    m.textContent = n > 3 ? `On phones this runs to ${n} lines. Three or fewer reads better.` : `On phones: ${n} line${n === 1 ? '' : 's'}. Fits.`;
    m.classList.toggle('warn', n > 3);
  }

  /* ---------- live site ---------- */
  function viewSite(page) {
    const s = activeSched();
    return `<div class="site-pill"><a href="#/app">${ICON.back}<span>Back to Tendwell</span></a><span class="sp-s">${s ? `Live site, showing ${esc(s.name)} until ${fmtDay(s.end)}` : 'Live site'}</span></div>
    <div class="ws ws-full" id="main">${renderSite(liveDoc(), PAGES.some(p => p.id === page) ? page : 'home')}</div>`;
  }

  /* ---------- the app shell ---------- */
  function shell(active, inner) {
    const open = S.requests.filter(r => r.state === 'open').length;
    const nav = [['home', 'Home', '#/app'], ['edit', 'Edit the site', '#/app/edit/home'], ['requests', isOwner() ? 'Requests' : 'Your requests', '#/app/requests'], ['seasons', 'Seasons', '#/app/seasons'], ['history', 'History', '#/app/history'], ['photos', 'Photos', '#/app/photos']];
    return `<div class="app"><aside class="side"><a class="lg" href="#/">Tendwell</a><p class="side-site">${esc(S.live.site.name)}</p>
      <nav class="side-nav" aria-label="Tendwell">${nav.map(n => `<a href="${n[2]}"${n[0] === active ? ' aria-current="page"' : ''}>${n[1]}${n[0] === 'requests' && open ? `<span class="cnt" aria-label="${open} waiting">${open}</span>` : ''}</a>`).join('')}</nav>
      ${roleSwitch()}</aside>
      <main class="main" id="main">${inner}</main></div>`;
  }
  function roleSwitch() {
    return `<div class="role"><p id="role-l">Viewing as</p><div class="seg" role="radiogroup" aria-labelledby="role-l">${['owner', 'staff'].map(r => `<button type="button" role="radio" aria-checked="${S.role === r}" data-role="${r}">${PEOPLE[r].who}</button>`).join('')}</div><p class="role-n">Switch to see what each person can do.</p></div>`;
  }

  /* ---------- home ---------- */
  function viewHome() {
    const s = activeSched(), next = S.scheduled.filter(x => x.start > S.today).sort((a, b) => a.start < b.start ? -1 : 1)[0];
    const changes = diffDocs(S.live, S.draft).length, open = S.requests.filter(r => r.state === 'open');
    const mine = S.requests.filter(r => r.by === 'staff');
    const notice = S.draft.pages.home.find(b => b.type === 'notice');
    const shopP = S.draft.pages.shop.find(b => b.type === 'products');
    const hours = S.draft.pages.visit.find(b => b.type === 'hours');
    const last = S.versions[0];
    return `<div class="pg-h"><h1>${esc(S.live.site.name)}</h1><p>${s ? `${esc(s.name)} is showing until ${fmtDay(s.end)}. ` : ''}Last published ${last ? `${fmtStamp(last.at)} by ${esc(last.by)}` : 'never'}.</p></div>
    <div class="home-grid">
      <section class="card site-card rv" aria-labelledby="sc-h"><div class="sc-prev" data-fit="1100" aria-hidden="true"><div class="fit-in ws">${renderSite(liveDoc(), 'home')}</div></div>
        <div class="sc-t"><h2 id="sc-h">Your site</h2><p>${changes ? `Your draft has ${changes} change${changes > 1 ? 's' : ''} that ${changes > 1 ? 'aren\u2019t' : 'isn\u2019t'} live yet.` : 'The draft matches the live site.'}</p>
        <div class="acts"><a class="btn" href="#/app/edit/home">Edit the site</a><a class="btn btn-ghost" href="#/site/home">View the live site</a></div></div></section>
      <section class="card rv" aria-labelledby="wq-h"><h2 id="wq-h">${isOwner() ? 'Waiting for you' : 'Your requests'}</h2>
        ${isOwner() ? (open.length ? `<ul class="rq">${open.map(r => `<li><p><b>${PEOPLE[r.by].name}</b> sent a change, ${fmtStamp(r.at)}</p><p class="mu">${esc(r.note)}</p><a class="btn btn-s" href="#/app/requests/${r.id}">Review</a></li>`).join('')}</ul>` : '<p class="mu">Nothing to approve.</p>')
          : (mine.length ? `<ul class="rq">${mine.slice(0, 3).map(r => `<li><p>${esc(r.note)}</p><p class="st st-${r.state}">${stateWord(r)}</p></li>`).join('')}</ul><a class="lnk" href="#/app/requests">All your requests</a>` : '<p class="mu">You haven\u2019t sent anything yet.</p>')}</section>
      <section class="card rv" aria-labelledby="cu-h"><h2 id="cu-h">Coming up</h2>${s ? `<p><b>${esc(s.name)}</b> is live now, until ${fmtDay(s.end)}.</p>` : next ? `<p><b>${esc(next.name)}</b> goes live ${fmtDay(next.start)} and ends ${fmtDay(next.end)}.</p>` : '<p class="mu">No seasonal versions planned.</p>'}<a class="lnk" href="#/app/seasons">Seasons</a></section>
      <section class="card quick rv" aria-labelledby="qc-h"><h2 id="qc-h">Quick changes</h2><p class="mu">These go into your draft. ${isOwner() ? 'Publish when you\u2019re ready.' : 'Send them to Ada when you\u2019re done.'}</p>
        ${notice ? `<div class="qf"><label for="q-notice">Notice at the top of the home page</label><textarea id="q-notice" data-q="notice" rows="2" maxlength="110">${esc(notice.text)}</textarea><label class="sw"><input type="checkbox" data-q="noticeOn"${notice.hidden ? '' : ' checked'}><span>Show the notice</span></label></div>` : ''}
        ${hours ? `<div class="qf"><label for="q-hours">Holiday note under opening hours</label><input id="q-hours" data-q="hours" value="${esc(hours.note)}" maxlength="80"></div>` : ''}
        ${shopP ? `<fieldset class="qf"><legend>Sold out today</legend><div class="so">${shopP.items.map(it => `<label class="sw"><input type="checkbox" data-q="out" data-i="${it.id}"${it.out ? ' checked' : ''}><span>${esc(it.name)}</span></label>`).join('')}</div></fieldset>` : ''}
        <div class="acts">${primaryBtn()}</div></section>
    </div>`;
  }
  const stateWord = r => r.state === 'open' ? 'Waiting for Ada' : r.state === 'approved' ? 'Approved and live' : 'Ada asked for a change';
  function primaryBtn(small) {
    const n = diffDocs(S.live, S.draft).length;
    if (isOwner()) return `<button type="button" class="btn${small ? ' btn-s' : ''}" data-publish${n ? '' : ' disabled'}>${n ? `Publish ${n} change${n > 1 ? 's' : ''}` : 'Nothing to publish'}</button>`;
    const sent = S.requests.some(r => r.by === 'staff' && r.state === 'open' && JSON.stringify(r.doc) === JSON.stringify(S.draft));
    return `<button type="button" class="btn${small ? ' btn-s' : ''}" data-send${n && !sent ? '' : ' disabled'}>${sent ? 'Sent, waiting for Ada' : n ? 'Send to Ada' : 'No changes to send'}</button>`;
  }

  /* ---------- editor ---------- */
  const E = { page: 'home', target: 'draft', sel: null, dev: 'desk', sheet: null };
  const H = {}; // undo stacks per target
  const clearUndo = () => Object.keys(H).forEach(k => delete H[k]);
  const stack = () => (H[E.target] = H[E.target] || { past: [], future: [], last: '', t: 0 });
  const tDoc = () => E.target === 'draft' ? S.draft : (S.scheduled.find(s => s.id === E.target) || {}).doc;
  const tSched = () => S.scheduled.find(s => s.id === E.target);
  const blocks = () => tDoc().pages[E.page];
  const selB = () => blocks().find(b => b.id === E.sel);
  const narrow = () => innerWidth < 1024;

  function change(fn, key) {
    const st = stack(), now = Date.now();
    if (!(key && key === st.last && now - st.t < 1200)) { st.past.push(JSON.stringify(tDoc())); if (st.past.length > 80) st.past.shift(); st.future = [] }
    st.last = key || ''; st.t = now; fn(tDoc()); save();
  }
  function setDoc(json) { const d = JSON.parse(json); if (E.target === 'draft') S.draft = d; else tSched().doc = d; save() }
  function undo() { const st = stack(); if (!st.past.length) return; st.future.push(JSON.stringify(tDoc())); setDoc(st.past.pop()); st.last = ''; if (E.sel && !selB()) E.sel = null; drawEditor(true); say('Undone') }
  function redo() { const st = stack(); if (!st.future.length) return; st.past.push(JSON.stringify(tDoc())); setDoc(st.future.pop()); st.last = ''; drawEditor(true); say('Redone') }

  function showEditor(page, target, prev) {
    if (!isOwner() || !S.scheduled.some(s => s.id === target)) target = 'draft';
    const fresh = !prev || !prev.startsWith('/app/edit') || E.target !== target || E.page !== page;
    if (E.page !== page || E.target !== target) E.sel = null;
    E.page = PAGES.some(p => p.id === page) ? page : 'home'; E.target = target;
    document.title = `Editing ${pageTitle(E.page)}, Tendwell`;
    root.innerHTML = `<div class="ed" data-dev="${narrow() ? 'phone' : E.dev}">${edTop()}<div class="ed-body"><aside class="ed-out glass" aria-label="Blocks on this page" data-out></aside><div class="ed-cv" id="main" data-cv-wrap><div class="cv-frame"><div class="ws cv" data-cv></div></div></div><aside class="ed-ins glass" aria-label="Edit block" data-ins></aside></div>${edBar()}</div>`;
    drawEditor(true);
    if (fresh) { scrollTo(0, 0); const h = $('.ed-top h1'); prev && h && h.focus({ preventScroll: true }) }
  }
  function edTop() {
    const s = tSched();
    return `<header class="ed-top"><a class="ed-back" href="#/app" aria-label="Back to Tendwell home">${ICON.back}<span>Tendwell</span></a>
      <h1 tabindex="-1" class="sr">Editing ${esc(pageTitle(E.page))}${s ? `, ${esc(s.name)}` : ''}</h1>
      <div class="ed-sel"><label class="sr" for="ed-page">Page</label><select id="ed-page" data-ed-page>${PAGES.map(p => `<option value="${p.id}"${p.id === E.page ? ' selected' : ''}>${p.title}</option>`).join('')}</select>
      <label class="sr" for="ed-target">Which version</label><select id="ed-target" data-ed-target><option value="draft"${E.target === 'draft' ? ' selected' : ''}>Draft</option>${(isOwner() ? S.scheduled : []).map(x => `<option value="${x.id}"${x.id === E.target ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
      <div class="ed-tools"><button type="button" class="ib" data-undo aria-label="Undo">${ICON.undo}</button><button type="button" class="ib" data-redo aria-label="Redo">${ICON.redo}</button>
      <div class="seg dev" role="radiogroup" aria-label="Preview size"><button type="button" role="radio" aria-checked="${E.dev === 'desk'}" data-dev="desk" aria-label="Desktop">${ICON.desk}</button><button type="button" role="radio" aria-checked="${E.dev === 'phone'}" data-dev="phone" aria-label="Phone">${ICON.phone}</button></div></div>
      <div class="ed-act" data-ed-act></div></header>`;
  }
  function edBar() { return `<nav class="ed-bar glass" aria-label="Editor"><button type="button" data-sheet="out">${ICON.list}<span>Blocks</span></button><button type="button" data-add>${ICON.plus}<span>Add</span></button><button type="button" data-undo>${ICON.undo}<span>Undo</span></button><span data-ed-act-m></span></nav>` }
  function edAct() {
    const s = tSched();
    if (s) return `<p class="ed-note">${s.start <= S.today && S.today < s.end ? `Live now until ${fmtDay(s.end)}. Changes show on the site as you type.` : `Saved as you type. Goes live ${fmtDay(s.start)}, ends ${fmtDay(s.end)}.`}</p>`;
    return primaryBtn(true);
  }
  function drawEditor(all) {
    const wrap = $('.ed'); if (!wrap) return;
    wrap.dataset.dev = narrow() ? 'phone' : E.dev;
    $('[data-cv]').innerHTML = renderSite(tDoc(), E.page, { edit: true, sel: E.sel });
    $$('[data-ed-act], [data-ed-act-m]').forEach(el => el.innerHTML = edAct());
    const st = stack(); $$('[data-undo]').forEach(b => b.disabled = !st.past.length); $$('[data-redo]').forEach(b => b.disabled = !st.future.length);
    drawOutline();
    if (all) drawIns();
    wrap.classList.toggle('sheet-ins', !!E.sel && narrow()); wrap.classList.toggle('sheet-out', E.sheet === 'out' && narrow());
  }
  function drawOutline() {
    const bl = blocks();
    $('[data-out]').innerHTML = `<div class="out-h"><h2>${esc(pageTitle(E.page))}</h2><button type="button" class="ib sheet-x" data-sheet-x aria-label="Close blocks">${ICON.x}</button></div>
      <ol class="out">${bl.map((b, i) => `<li class="${b.id === E.sel ? 'on' : ''}${b.hidden ? ' off' : ''}"><button type="button" class="out-b" data-pick="${b.id}" aria-current="${b.id === E.sel}"><b>${esc(BLOCKS[b.type].name)}</b><span>${esc(b.head || b.text || '')}</span>${b.hidden ? '<em>Hidden</em>' : ''}</button>
      <div class="out-a"><button type="button" class="ib ib-s" data-mv="${b.id}" data-d="-1" aria-label="Move ${esc(BLOCKS[b.type].name)} up"${i ? '' : ' disabled'}>${ICON.up}</button><button type="button" class="ib ib-s" data-mv="${b.id}" data-d="1" aria-label="Move ${esc(BLOCKS[b.type].name)} down"${i < bl.length - 1 ? '' : ' disabled'}>${ICON.down}</button><button type="button" class="ib ib-s" data-hide="${b.id}" aria-label="${b.hidden ? 'Show' : 'Hide'} ${esc(BLOCKS[b.type].name)}">${b.hidden ? ICON.eyeoff : ICON.eye}</button><button type="button" class="ib ib-s" data-del="${b.id}" aria-label="Remove ${esc(BLOCKS[b.type].name)}">${ICON.bin}</button></div></li>`).join('')}</ol>
      <button type="button" class="btn btn-ghost btn-s out-add" data-add>${ICON.plus}Add a block</button>`;
  }
  const pages = sel => PAGES.map(p => `<option value="${p.id}"${p.id === sel ? ' selected' : ''}>${p.title}</option>`).join('');
  const tf = (b, f, label, o = {}) => `<div class="fd"><label for="f-${f}">${label}</label>${o.area ? `<textarea id="f-${f}" data-f="${f}" rows="${o.rows || 3}" maxlength="${o.max || 300}">${esc(b[f])}</textarea>` : `<input id="f-${f}" data-f="${f}" value="${esc(b[f])}" maxlength="${o.max || 120}">`}${o.meter ? `<p class="meter" data-meter="${f}"></p>` : ''}${o.hint ? `<p class="hint">${o.hint}</p>` : ''}</div>`;
  const imgF = (b, f = 'img') => `<div class="fd"><p class="fl">Photo</p><div class="imf"><img src="${pic(b[f], 1)}" alt=""><div><p>${esc(altOf(b[f])) || '<span class="warn">No description yet</span>'}</p><button type="button" class="btn btn-s btn-ghost" data-pickimg="${f}">Change photo</button></div></div>
      ${b.fx !== undefined ? `<div class="focus"><label for="f-fx">Focus across</label><input type="range" id="f-fx" data-f="fx" min="0" max="100" value="${b.fx}"><label for="f-fy">Focus up and down</label><input type="range" id="f-fy" data-f="fy" min="0" max="100" value="${b.fy}"></div>` : ''}</div>`;
  function drawIns() {
    const el = $('[data-ins]'), b = selB();
    if (!b) { el.innerHTML = `<div class="ins-empty"><h2>Pick a block</h2><p>Click any part of the page, or choose a block from the list, to change what\u2019s in it.</p>${tSched() ? `<p class="mu">You\u2019re editing ${esc(tSched().name)}. It replaces the site from ${fmtDay(tSched().start)} to ${fmtDay(tSched().end)}.</p>` : ''}</div>`; return }
    let f = '';
    const btnF = () => b.type === 'contact' ? tf(b, 'btn', 'Button words', { max: 30, hint: `Calls ${esc(tDoc().site.phone)}. Leave empty for no button.` }) : `<div class="row2">${tf(b, 'btn', 'Button words', { max: 30, hint: 'Leave empty for no button.' })}<div class="fd"><label for="f-to">Button goes to</label><select id="f-to" data-f="to">${pages(b.to)}</select></div></div>`;
    switch (b.type) {
      case 'notice': f = tf(b, 'text', 'Notice', { area: 1, rows: 2, max: 110 }); break;
      case 'hero': f = imgF(b) + tf(b, 'head', 'Headline', { area: 1, rows: 2, max: 90, meter: 1 }) + tf(b, 'sub', 'Line under it', { area: 1, rows: 2, max: 140 }) + btnF(); break;
      case 'split': case 'contact': f = imgF(b) + tf(b, 'head', 'Heading', { max: 60 }) + tf(b, 'body', 'Words', { area: 1, rows: 4, max: 320 }) + btnF(); break;
      case 'gallery': f = tf(b, 'head', 'Heading', { max: 60 }) + `<div class="fd"><p class="fl">Photos, ${b.imgs.length} of 6</p><ul class="gl">${b.imgs.map((m, i) => `<li><img src="${pic(m, 1)}" alt="${esc(altOf(m))}"><div class="gl-a"><button type="button" class="ib ib-s" data-gmv="${i}" data-d="-1" aria-label="Move photo ${i + 1} left"${i ? '' : ' disabled'}>${ICON.back}</button><button type="button" class="ib ib-s" data-gdel="${i}" aria-label="Remove photo ${i + 1}"${b.imgs.length > 3 ? '' : ' disabled'}>${ICON.bin}</button></div></li>`).join('')}</ul>${b.imgs.length < 6 ? '<button type="button" class="btn btn-s btn-ghost" data-pickimg="gallery">Add a photo</button>' : ''}<p class="hint">Three to six photos.</p></div>`; break;
      case 'products': f = tf(b, 'head', 'Heading', { max: 60 }) + `<div class="fd"><p class="fl">Items</p><ol class="it">${b.items.map((it, i) => `<li><img src="${pic(it.img, 1)}" alt=""><div class="it-f"><label class="sr" for="it-n-${i}">Name of item ${i + 1}</label><input id="it-n-${i}" data-f="items.${i}.name" value="${esc(it.name)}" maxlength="40"><div class="it-r"><label for="it-p-${i}">Price, \u00a3</label><input id="it-p-${i}" data-f="items.${i}.price" data-num inputmode="numeric" value="${it.price}" maxlength="4"><label class="sw"><input type="checkbox" data-f="items.${i}.out"${it.out ? ' checked' : ''}><span>Sold out</span></label></div><p class="err" data-err="items.${i}.price" hidden>Enter a price above 0.</p>
          <div class="it-a"><button type="button" class="btn btn-s btn-ghost" data-pickimg="items.${i}.img">Photo</button><button type="button" class="ib ib-s" data-imv="${i}" data-d="-1" aria-label="Move ${esc(it.name)} up"${i ? '' : ' disabled'}>${ICON.up}</button><button type="button" class="ib ib-s" data-imv="${i}" data-d="1" aria-label="Move ${esc(it.name)} down"${i < b.items.length - 1 ? '' : ' disabled'}>${ICON.down}</button><button type="button" class="ib ib-s" data-idel="${i}" aria-label="Remove ${esc(it.name)}"${b.items.length > 1 ? '' : ' disabled'}>${ICON.bin}</button></div></div></li>`).join('')}</ol><button type="button" class="btn btn-s btn-ghost" data-iadd>${ICON.plus}Add an item</button></div>`; break;
      case 'hours': f = tf(b, 'head', 'Heading', { max: 60 }) + `<div class="fd"><p class="fl">Days and times</p><ol class="hr">${b.rows.map((r, i) => `<li><label class="sr" for="hr-d-${i}">Days, row ${i + 1}</label><input id="hr-d-${i}" data-f="rows.${i}.0" value="${esc(r[0])}" maxlength="30"><label class="sr" for="hr-t-${i}">Times, row ${i + 1}</label><input id="hr-t-${i}" data-f="rows.${i}.1" value="${esc(r[1])}" maxlength="30"><button type="button" class="ib ib-s" data-hdel="${i}" aria-label="Remove row ${i + 1}"${b.rows.length > 1 ? '' : ' disabled'}>${ICON.bin}</button></li>`).join('')}</ol><button type="button" class="btn btn-s btn-ghost" data-hadd>${ICON.plus}Add a row</button></div>` + tf(b, 'note', 'Note', { max: 80, hint: 'For holidays and closures.' }); break;
    }
    el.innerHTML = `<div class="ins-h"><h2>${esc(BLOCKS[b.type].name)}</h2><button type="button" class="ib" data-desel aria-label="Close">${ICON.x}</button></div><p class="ins-about">${esc(BLOCKS[b.type].about)}</p>${f}`;
    meters();
  }
  function meters() {
    const b = selB(); if (!b) return;
    $$('[data-meter]').forEach(m => { const n = phoneLines(b); m.textContent = n > 3 ? `On phones this runs to ${n} lines. Three or fewer reads better.` : `On phones: ${n} line${n === 1 ? '' : 's'}. Fits.`; m.classList.toggle('warn', n > 3) });
  }
  function setPath(o, path, v) { const k = path.split('.'); let t = o; for (let i = 0; i < k.length - 1; i++) t = t[isNaN(k[i]) ? k[i] : +k[i]]; t[isNaN(k[k.length - 1]) ? k[k.length - 1] : +k[k.length - 1]] = v }
  function newBlock(type) {
    const id = uid('b'); const D0 = {
      notice: { text: 'Write a short notice.' }, hero: { img: 'inside', fx: 50, fy: 50, head: 'A new headline', sub: '', btn: '', to: 'home' },
      products: { head: 'New bouquets', items: [{ id: uid('i'), name: 'New bouquet', price: 30, img: 'vase', out: false }] },
      split: { img: 'florist', fx: 50, fy: 50, head: 'A heading', body: 'A short paragraph about this.', btn: '', to: 'visit' },
      gallery: { head: 'Photos', imgs: ['buckets', 'inside', 'arranging'] }, hours: { head: 'Opening hours', rows: [['Monday to Saturday', '9am to 5pm']], note: '' },
      contact: { head: 'Get in touch', body: 'Call or come in.', btn: 'Call the shop', to: 'visit', img: 'front', fx: 50, fy: 50 }
    };
    return { id, type, ...clone(D0[type]) };
  }
  function pickImg(field) {
    const d = dialog('Choose a photo', `<ul class="mp">${MEDIA.map(m => `<li><button type="button" data-img="${m.id}"><img src="${pic(m.id, 1)}" alt=""><span>${esc(m.alt) || '<em>No description</em>'}</span></button></li>`).join('')}</ul>`, { wide: 1 });
    $$('[data-img]', d).forEach(bt => bt.onclick = () => {
      const id = bt.dataset.img;
      change(doc => { const b = doc.pages[E.page].find(x => x.id === E.sel); if (field === 'gallery') b.imgs.push(id); else setPath(b, field, id) });
      closeDlg(); drawEditor(true); say('Photo changed');
    });
  }
  function centerSel() {
    const el = E.sel && $(`[data-cv] [data-b="${E.sel}"]`); if (!el) return;
    const w = $('[data-cv-wrap]'); const r = el.getBoundingClientRect(), wr = w.getBoundingClientRect();
    if (w.scrollHeight > w.clientHeight + 4) { if (r.top < wr.top || r.bottom > wr.bottom) w.scrollBy({ top: r.top - wr.top - 40, behavior: calm.matches ? 'auto' : 'smooth' }) }
    else {
      /* phones: the sheet covers the lower 60%, so keep the part you're editing above it. A big photo's words sit at its bottom. */
      const room = innerHeight * .4, top = $('.ed-top').getBoundingClientRect().bottom + 8;
      const b = selB(), want = b && b.type === 'hero' && r.height > room - top ? r.bottom - room + 8 : r.top - top;
      if (Math.abs(want) > 4) scrollBy({ top: want, behavior: calm.matches ? 'auto' : 'smooth' });
    }
  }
  function flipStart() { const m = new Map(); $$('[data-cv] [data-b], [data-out] [data-pick]').forEach(el => m.set((el.dataset.b ? 'c' : 'o') + (el.dataset.b || el.dataset.pick), el.getBoundingClientRect().top)); return m }
  function flipEnd(m) {
    if (calm.matches) return;
    $$('[data-cv] [data-b], [data-out] [data-pick]').forEach(el => {
      const k = (el.dataset.b ? 'c' : 'o') + (el.dataset.b || el.dataset.pick), t0 = m.get(k); if (t0 === undefined) return;
      const dy = t0 - el.getBoundingClientRect().top; if (Math.abs(dy) < 1) return;
      const tgt = el.dataset.pick ? el.closest('li') : el;
      tgt.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.77,0,.175,1)' });
    });
  }
  function select(id, focusIns) {
    E.sel = id; E.sheet = null; drawEditor(true); centerSel();
    if (focusIns) { const f = $('[data-ins] input, [data-ins] textarea, [data-ins] select'); f && f.focus({ preventScroll: true }) }
  }

  /* ---------- publish and send ---------- */
  function checks(doc) {
    const out = [];
    const used = new Set();
    for (const p of PAGES) for (const b of doc.pages[p.id] || []) {
      if (b.hidden) continue;
      if (b.img) used.add(b.img); (b.imgs || []).forEach(i => used.add(i)); (b.items || []).forEach(i => used.add(i.img));
      if (b.type === 'hero') { const n = phoneLines(b); if (n > 3) out.push({ lvl: 'warn', text: `The headline on ${pageTitle(p.id)} runs to ${n} lines on phones.`, page: p.id, b: b.id }); if (!b.head.trim()) out.push({ lvl: 'err', text: `The big photo on ${pageTitle(p.id)} has no headline.`, page: p.id, b: b.id }) }
      if (b.type === 'products') b.items.forEach(it => { if (!(it.price > 0)) out.push({ lvl: 'err', text: `${it.name || 'An item'} on ${pageTitle(p.id)} has no price.`, page: p.id, b: b.id }); if (!it.name.trim()) out.push({ lvl: 'err', text: `An item on ${pageTitle(p.id)} has no name.`, page: p.id, b: b.id }) });
      if ((b.type === 'split' || b.type === 'contact') && !b.head.trim()) out.push({ lvl: 'err', text: `A block on ${pageTitle(p.id)} has no heading.`, page: p.id, b: b.id });
    }
    const noAlt = [...used].filter(i => !altOf(i));
    if (noAlt.length) out.push({ lvl: 'warn', text: `${noAlt.length} photo${noAlt.length > 1 ? 's have' : ' has'} no description for people using screen readers.`, photos: 1 });
    return out;
  }
  const KIND = { added: 'Added', removed: 'Removed', changed: 'Changed', hidden: 'Hidden', shown: 'Shown again', moved: 'Moved' };
  function changeList(a, b) {
    const d = diffDocs(a, b); if (!d.length) return '<p class="mu">No changes.</p>';
    return `<ul class="cl">${d.map(c => `<li><span class="k k-${c.kind}">${KIND[c.kind]}</span><span>${esc(pageTitle(c.page))}: ${esc(blockLabel(c.after || c.before, pageTitle(c.page)))}</span></li>`).join('')}</ul>`;
  }
  function openPublish() {
    const ck = checks(S.draft), err = ck.some(c => c.lvl === 'err'), s = activeSched();
    const d = dialog('Publish your changes', `<h3 class="dh">What changes</h3>${changeList(S.live, S.draft)}
      <h3 class="dh">Before it goes live</h3>${ck.length ? `<ul class="ck">${ck.map((c, i) => `<li class="${c.lvl}"><p>${esc(c.text)}</p>${c.b ? `<button type="button" class="btn btn-s btn-ghost" data-ck="${i}">Show me</button>` : c.photos ? '<a class="btn btn-s btn-ghost" href="#/app/photos" data-close-go>Add descriptions</a>' : ''}</li>`).join('')}</ul>` : '<p class="ok-l">Everything looks right.</p>'}
      ${s ? `<p class="note">${esc(s.name)} is showing until ${fmtDay(s.end)}. This updates your usual site, which comes back after that.</p>` : ''}
      <div class="fd"><label for="p-note">What changed, for the history <span class="mu">(optional)</span></label><input id="p-note" maxlength="80" placeholder="For example: spring tulips added"></div>
      ${err ? '<p class="err">Fix the items marked in red before publishing.</p>' : ''}
      <div class="acts"><button type="button" class="btn" data-pub-go${err ? ' disabled' : ''}>Publish now</button><button type="button" class="btn btn-ghost" data-close2>Keep editing</button></div>`, { focus: '#p-note' });
    $('[data-close2]', d).onclick = closeDlg;
    $$('[data-close-go]', d).forEach(a => a.onclick = closeDlg);
    $$('[data-ck]', d).forEach(bt => bt.onclick = () => { const c = ck[+bt.dataset.ck]; closeDlg(); E.target = 'draft'; location.hash = `#/app/edit/${c.page}`; setTimeout(() => select(c.b, true), 60) });
    $('[data-pub-go]', d).onclick = () => {
      const note = $('#p-note').value.trim() || 'Changes published';
      S.live = clone(S.draft); S.versions.unshift({ id: uid('v'), at: nowStamp(), by: me().name, note, doc: clone(S.draft) }); save(); closeDlg();
      toast('Published. The live site is updated.', { label: 'View live site', run: () => { location.hash = '#/site/home' } }); say('Published');
      refresh();
    };
  }
  function openSend() {
    const d = dialog('Send to Ada', `<h3 class="dh">Your changes</h3>${changeList(S.live, S.draft)}<div class="fd"><label for="s-note">Tell Ada what you changed</label><textarea id="s-note" rows="3" maxlength="200"></textarea><p class="err" data-err-send hidden>Write a line so Ada knows what to look at.</p></div><div class="acts"><button type="button" class="btn" data-send-go>Send</button><button type="button" class="btn btn-ghost" data-close2>Keep editing</button></div>`);
    $('[data-close2]', d).onclick = closeDlg;
    $('[data-send-go]', d).onclick = () => {
      const note = $('#s-note').value.trim(); if (!note) { $('[data-err-send]', d).hidden = false; $('#s-note').setAttribute('aria-invalid', 'true'); $('#s-note').focus(); return }
      S.requests.unshift({ id: uid('r'), by: 'staff', at: nowStamp(), note, state: 'open', base: clone(S.live), doc: clone(S.draft) }); save(); closeDlg();
      toast('Sent to Ada. You\u2019ll see her answer under Your requests.'); refresh();
    };
  }
  function refresh() { if (ROUTE.startsWith('/app/edit')) drawEditor(true); else go() }

  /* ---------- requests ---------- */
  /* put only what changed between base and doc onto target, block by block */
  function applyChanges(target, base, doc) {
    const out = clone(target);
    for (const c of diffDocs(base, doc)) {
      const T = out.pages[c.page], D = doc.pages[c.page], id = (c.after || c.before).id, at = T.findIndex(x => x.id === id);
      if (c.kind === 'removed') { if (at >= 0) T.splice(at, 1); continue }
      if (c.kind === 'changed' || c.kind === 'hidden' || c.kind === 'shown') { if (at >= 0) T[at] = clone(c.after); continue }
      if (at >= 0) T.splice(at, 1);
      const di = D.findIndex(x => x.id === id); let ins = 0;
      for (let k = di - 1; k >= 0; k--) { const p = T.findIndex(x => x.id === D[k].id); if (p >= 0) { ins = p + 1; break } }
      T.splice(ins, 0, clone(c.after));
    }
    return out;
  }
  function viewRequests() {
    const L = isOwner() ? S.requests : S.requests.filter(r => r.by === 'staff');
    return `<div class="pg-h"><h1>${isOwner() ? 'Requests' : 'Your requests'}</h1><p>${isOwner() ? 'Changes from your staff wait here until you look at them.' : 'Changes you sent to Ada, and what she said.'}</p></div>
    ${L.length ? `<ul class="rql">${L.map(r => `<li class="card rv"><div><p class="st st-${r.state}">${stateWord(r)}</p><p class="rql-n">${esc(r.note)}</p><p class="mu">${PEOPLE[r.by].name}, ${fmtStamp(r.at)}. ${plural(diffDocs(r.base, r.doc).length, 'change')}</p>${r.reply ? `<p class="reply"><b>Ada:</b> ${esc(r.reply)}</p>` : ''}</div>
      <div class="acts">${isOwner() && r.state === 'open' ? `<a class="btn btn-s" href="#/app/requests/${r.id}">Review</a>` : `<a class="btn btn-s btn-ghost" href="#/app/requests/${r.id}">See the changes</a>`}${!isOwner() && r.state === 'changes' ? `<button type="button" class="btn btn-s" data-reopen="${r.id}">Open in the editor</button>` : ''}</div></li>`).join('')}</ul>` : '<div class="card empty"><p>Nothing here yet.</p></div>'}`;
  }
  function viewReview(id) {
    const r = S.requests.find(x => x.id === id); if (!r) return '<div class="pg-h"><h1>Request not found</h1><a class="btn" href="#/app/requests">Back to requests</a></div>';
    const d = diffDocs(r.base, r.doc);
    const liveB = c => (S.live.pages[c.page] || []).find(x => x.id === (c.before || c.after).id);
    const moved = c => { const l = liveB(c); return c.before && JSON.stringify(l || null) !== JSON.stringify(c.before) };
    return `<a class="crumb" href="#/app/requests">${ICON.back}${isOwner() ? 'Requests' : 'Your requests'}</a>
    <div class="pg-h"><h1>${esc(PEOPLE[r.by].name)}\u2019s change</h1><p>${fmtStamp(r.at)}. <span class="st st-${r.state}">${stateWord(r)}</span></p></div>
    <blockquote class="card rv-note">${esc(r.note)}</blockquote>
    <ol class="rv-l">${d.map(c => `<li class="card rv"><h2><span class="k k-${c.kind}">${KIND[c.kind]}</span> ${esc(pageTitle(c.page))}: ${esc(BLOCKS[(c.after || c.before).type].name)}</h2><div class="ba-row">
      <div class="ba"><p class="ba-l">${r.state === 'open' ? 'Live now' : 'Before'}</p>${(r.state === 'open' ? liveB(c) : c.before) ? `<div class="ws ba-ws">${siteBlock({ ...(r.state === 'open' ? liveB(c) : c.before), hidden: false }, { doc: S.live })}</div>` : '<p class="mu ba-none">Not on the page.</p>'}${r.state === 'open' && moved(c) ? '<p class="note">Ada changed this block after Mina sent her version. Approving replaces it with Mina\u2019s.</p>' : ''}</div>
      <div class="ba"><p class="ba-l">${esc(PEOPLE[r.by].name)}\u2019s version</p>${c.after && c.kind !== 'removed' ? `<div class="ws ba-ws${c.after.hidden ? ' dim' : ''}">${siteBlock({ ...c.after, hidden: false }, { doc: r.doc })}</div>${c.after.hidden ? '<p class="mu">Hidden from the page</p>' : ''}` : '<p class="mu ba-none">Removed from the page.</p>'}</div></div></li>`).join('')}</ol>
    ${isOwner() && r.state === 'open' ? `<div class="rv-act card"><p>Approving publishes these ${plural(d.length, 'change')} to the live site. Everything else stays as it is, including your own draft.</p><div class="acts"><button type="button" class="btn" data-approve="${r.id}">Approve and publish</button><button type="button" class="btn btn-ghost" data-askchange="${r.id}">Ask for a change</button></div></div>` : ''}`;
  }

  /* ---------- seasons ---------- */
  function viewSeasons() {
    const a = activeSched(), L = [...S.scheduled].sort((x, y) => x.start < y.start ? -1 : 1);
    const t0 = D('2027-02-01'), t1 = D('2027-07-01'), span = (t1 - t0) / 864e5, pos = s => Math.max(0, Math.min(100, (D(s) - t0) / 864e5 / span * 100));
    const stateOf = s => s.end <= S.today ? 'Ended' : s.start <= S.today ? 'Live now' : 'Waiting';
    return `<div class="pg-h"><h1>Seasons</h1><p>A seasonal version replaces your site between two dates, then your usual site comes back on its own.</p></div>
    <section class="card demo-date" aria-labelledby="dd-h"><div><h2 id="dd-h">Demo date: ${fmtDay(S.today)} ${S.today.slice(0, 4)}</h2><p class="mu">The real product uses today\u2019s date. Move it forward to watch a season start and end.</p></div><div class="acts"><button type="button" class="btn btn-s btn-ghost" data-day="1">Forward a day</button><button type="button" class="btn btn-s btn-ghost" data-day="7">Forward a week</button><button type="button" class="btn btn-s btn-ghost" data-day="0">Back to 3 Feb</button></div></section>
    <section class="card tl2 rv" aria-label="Timeline"><div class="tl-m">${['Feb', 'Mar', 'Apr', 'May', 'Jun'].map(m => `<span>${m}</span>`).join('')}</div>${L.map(s => `<div class="tl-r"><span class="tl-n">${esc(s.name)}</span><div class="tl-track"><i class="tl-bar${s === a ? ' now' : ''}" style="left:${pos(s.start)}%;width:${Math.max(1.5, pos(s.end) - pos(s.start))}%"></i></div></div>`).join('') || '<p class="mu">Nothing planned.</p>'}<i class="tl-today" style="--x:${pos(S.today) / 100}" aria-hidden="true"></i></section>
    <div class="ss">${L.map(s => `<article class="card ss-c rv"><div class="ss-ph"><img src="${pic(s.doc.pages.home.find(b => b.type === 'hero')?.img || 'inside', 1)}" alt=""></div><div class="ss-t"><p class="st st-${stateOf(s) === 'Live now' ? 'approved' : stateOf(s) === 'Ended' ? 'ended' : 'open'}">${stateOf(s)}</p><h2>${esc(s.name)}</h2><p>${fmtDay(s.start)} to ${fmtDay(s.end)}</p>
      <div class="acts">${isOwner() ? `<a class="btn btn-s" href="#/app/edit/home?t=${s.id}">Edit</a>` : ''}<button type="button" class="btn btn-s btn-ghost" data-sprev="${s.id}">Preview</button>${isOwner() ? `<button type="button" class="btn btn-s btn-ghost" data-sdates="${s.id}">Change dates</button><button type="button" class="ib ib-s" data-sdel="${s.id}" aria-label="Delete ${esc(s.name)}">${ICON.bin}</button>` : ''}</div></div></article>`).join('')}
      ${isOwner() ? `<button type="button" class="card ss-new" data-snew>${ICON.plus}<span>Plan a seasonal version</span></button>` : ''}</div>${isOwner() ? '' : '<p class="mu" style="margin-top:14px">Seasonal versions go live without a review, so only Ada can plan and change them.</p>'}`;
  }
  function seasonForm(s) {
    const d = dialog(s ? `Change dates for ${s.name}` : 'Plan a seasonal version', `<form class="frm" novalidate data-sform>
      ${s ? '' : '<div class="fd"><label for="sn">Name</label><input id="sn" name="name" maxlength="40" placeholder="For example: Mother\u2019s Day"><p class="err" data-e="name" hidden>Give it a name you\u2019ll recognise.</p></div>'}
      <div class="row2"><div class="fd"><label for="ss1">Starts</label><input id="ss1" name="start" type="date" value="${s ? s.start : addDays(S.today, 7)}"><p class="err" data-e="start" hidden></p></div><div class="fd"><label for="ss2">Ends</label><input id="ss2" name="end" type="date" value="${s ? s.end : addDays(S.today, 14)}"><p class="err" data-e="end" hidden></p></div></div>
      <p class="hint">Your usual site comes back on the end date.</p>
      ${s ? '' : `<fieldset class="fd"><legend>Start from</legend><label class="rd"><input type="radio" name="from" value="live" checked><span>The live site</span></label><label class="rd"><input type="radio" name="from" value="draft"><span>Your draft</span></label></fieldset>`}
      <div class="acts"><button class="btn" type="submit">${s ? 'Save dates' : 'Plan it and start editing'}</button></div></form>`);
    $('[data-sform]', d).onsubmit = e => {
      e.preventDefault(); const f = new FormData(e.target); let ok = true;
      const err = (k, t) => { const p = $(`[data-e="${k}"]`, d); p.textContent = t; p.hidden = !t; const i = $(`[name="${k}"]`, d); i && i.setAttribute('aria-invalid', t ? 'true' : 'false'); if (t && ok) { ok = false; i && i.focus() } };
      const name = s ? s.name : (f.get('name') || '').trim(), st = f.get('start'), en = f.get('end');
      if (!s) err('name', name ? '' : 'Give it a name you\u2019ll recognise.');
      err('start', !st ? 'Pick a start date.' : st <= S.today && !(s && st === s.start) ? 'Pick a date after today.' : '');
      err('end', !en ? 'Pick an end date.' : en <= st ? 'The end has to be after the start.' : '');
      const clash = st && en && S.scheduled.find(x => x !== s && st < x.end && x.start < en);
      if (ok && clash) err('end', `These dates overlap ${clash.name} (${fmtDay(clash.start)} to ${fmtDay(clash.end)}).`);
      if (!ok) return;
      if (s) { s.start = st; s.end = en; save(); closeDlg(); toast('Dates saved.'); go(); return }
      const ns = { id: uid('s'), name, start: st, end: en, doc: clone(f.get('from') === 'draft' ? S.draft : S.live) };
      S.scheduled.push(ns); save(); closeDlg(); toast(`${name} planned. You\u2019re editing it now.`); location.hash = `#/app/edit/home?t=${ns.id}`;
    };
  }
  function previewDoc(title, doc) {
    let pg = 'home';
    const d = dialog(title, `<div class="seg pv-tabs" role="tablist" aria-label="Pages">${PAGES.map(p => `<button type="button" role="tab" aria-selected="${p.id === pg}" data-pv="${p.id}">${p.title}</button>`).join('')}</div><div class="pv-frame"><div class="ws pv-ws" data-pvws>${renderSite(doc, pg)}</div></div><div data-pv-extra></div>`, { wide: 1, focus: '[data-pv]' });
    $$('[data-pv]', d).forEach(t => t.onclick = () => { pg = t.dataset.pv; $$('[data-pv]', d).forEach(x => x.setAttribute('aria-selected', x === t)); $('[data-pvws]', d).innerHTML = renderSite(doc, pg) });
    $('[data-pvws]', d).addEventListener('click', e => { if (e.target.closest('a')) e.preventDefault() });
    return d;
  }

  /* ---------- history ---------- */
  function viewHistory() {
    return `<div class="pg-h"><h1>History</h1><p>Every publish is kept. Restoring puts an old version in your draft. Nothing goes live until you publish it.</p></div>
    <ol class="hist">${S.versions.map((v, i) => `<li class="card rv"><div class="hist-t"><p class="hist-n">${esc(v.note)}</p><p class="mu">${fmtStamp(v.at)}, ${esc(v.by)}${i === 0 ? '. <b>Live now</b>' : ''}</p></div><div class="acts"><button type="button" class="btn btn-s btn-ghost" data-vprev="${v.id}">Preview</button>${i === 0 ? '' : `<button type="button" class="btn btn-s btn-ghost" data-vrestore="${v.id}">Restore to draft</button>`}</div></li>`).join('')}</ol>`;
  }

  /* ---------- photos ---------- */
  const photosIntro = n => `A description tells people using screen readers what a photo shows. ${n ? `<b>${n} photo${n > 1 ? 's need' : ' needs'} one.</b>` : 'Every photo has one.'}`;
  function viewPhotos() {
    const usedOn = id => PAGES.filter(p => (S.draft.pages[p.id] || []).some(b => b.img === id || (b.imgs || []).includes(id) || (b.items || []).some(i => i.img === id))).map(p => p.title);
    const missing = MEDIA.filter(m => !m.alt).length;
    return `<div class="pg-h"><h1>Photos</h1><p data-ph-intro>${photosIntro(missing)}</p></div>
    <ul class="ph-g">${[...MEDIA].sort((a, b) => (!!a.alt) - (!!b.alt)).map(m => `<li class="card${m.alt ? '' : ' need'}"><img src="${pic(m.id, 1)}" alt="" loading="lazy"><div class="fd"><label for="alt-${m.id}">Description</label><textarea id="alt-${m.id}" rows="3" maxlength="140" data-alt="${m.id}">${esc(m.alt)}</textarea>${m.alt ? '' : '<p class="warn-t">No description yet</p>'}</div><p class="mu">${usedOn(m.id).length ? 'Used on ' + usedOn(m.id).join(', ') : 'Not used on the site'}</p></li>`).join('')}</ul>`;
  }

  /* ---------- events ---------- */
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.matches('#try-h, input[name=try-p]')) return tryUpdate();
    if (t.dataset.q) {
      change(doc => {
        const n = doc.pages.home.find(b => b.type === 'notice'), h = doc.pages.visit.find(b => b.type === 'hours'), sp = doc.pages.shop.find(b => b.type === 'products');
        if (t.dataset.q === 'notice') n.text = t.value; if (t.dataset.q === 'noticeOn') n.hidden = !t.checked; if (t.dataset.q === 'hours') h.note = t.value;
        if (t.dataset.q === 'out') sp.items.find(i => i.id === t.dataset.i).out = t.checked;
      }, 'q-' + t.dataset.q + (t.dataset.i || ''));
      $$('.quick .acts').forEach(a => a.innerHTML = primaryBtn()); return;
    }
    if (t.dataset.alt) { S.alts[t.dataset.alt] = t.value.trim(); applyAlts(); save(); return }
    if (t.dataset.f && ROUTE.startsWith('/app/edit')) {
      const f = t.dataset.f; let v = t.type === 'checkbox' ? t.checked : t.type === 'range' ? +t.value : t.value;
      if ('num' in t.dataset) { const n = parseInt(String(v).replace(/[^0-9]/g, ''), 10); const bad = !(n > 0); const er = $(`[data-err="${f}"]`); er && (er.hidden = !bad); t.setAttribute('aria-invalid', bad); v = bad ? 0 : n }
      change(doc => setPath(doc.pages[E.page].find(b => b.id === E.sel), f, v), E.sel + f);
      drawEditor(false); meters(); if (t.type === 'checkbox' || f === 'to') { } return;
    }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.matches('[data-ed-page]')) location.hash = `#/app/edit/${t.value}${E.target !== 'draft' ? '?t=' + E.target : ''}`;
    if (t.matches('[data-ed-target]')) location.hash = `#/app/edit/${E.page}${t.value !== 'draft' ? '?t=' + t.value : ''}`;
    if (t.dataset.alt) {
      const li = t.closest('li'), has = !!t.value.trim(), w = $('.warn-t', li);
      li.classList.toggle('need', !has); if (has && w) w.remove(); if (!has && !w) t.insertAdjacentHTML('afterend', '<p class="warn-t">No description yet</p>');
      const i = $('[data-ph-intro]'); if (i) i.innerHTML = photosIntro(MEDIA.filter(m => !m.alt).length);
      toast('Description saved.');
    }
  });
  document.addEventListener('keydown', e => {
    if (!ROUTE.startsWith('/app/edit')) return;
    const b = e.target.closest && e.target.closest('[data-cv] [data-b]');
    if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); select(b.dataset.b, true) }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.target.matches('input, textarea')) { e.preventDefault(); e.shiftKey ? redo() : undo() }
    if (e.key === 'Escape' && !$('#dlg[open]') && (E.sel || E.sheet)) { E.sel = null; E.sheet = null; drawEditor(true) }
  });
  document.addEventListener('click', e => {
    const t = e.target.closest('button, a, [data-b]'); if (!t) return;
    const d = t.dataset;
    if (t.closest('.ws.cv')) { e.preventDefault(); const b = t.closest('[data-b]'); if (b) select(b.dataset.b, !narrow()); return }
    if (d.role) { if (d.role !== S.role) { [S.draft, S.parked] = [S.parked, S.draft]; S.role = d.role; clearUndo(); save() } toast(`Now viewing as ${PEOPLE[d.role].who}. You see ${d.role === 'owner' ? 'Ada' : 'Mina'}\u2019s own draft.`); go(); return }
    if ('publish' in d) return openPublish();
    if ('send' in d) return openSend();
    if ('undo' in d) return undo();
    if ('redo' in d) return redo();
    if (d.dev && t.closest('.ed-top')) { E.dev = d.dev; drawEditor(false); $$('.dev [data-dev]').forEach(x => x.setAttribute('aria-checked', x.dataset.dev === E.dev)); return }
    if (d.pick) return select(d.pick, true);
    if ('desel' in d) { const id = E.sel; E.sel = null; drawEditor(true); const o = $(`[data-pick="${id}"]`); o && !narrow() && o.focus(); return }
    if (d.sheet) { E.sheet = d.sheet; E.sel = null; drawEditor(true); const f = $('[data-out] button'); f && f.focus(); return }
    if ('sheetX' in d) { E.sheet = null; drawEditor(true); return }
    if (d.mv) { const i = blocks().findIndex(b => b.id === d.mv), j = i + +d.d; const fl = flipStart(); change(doc => { const a = doc.pages[E.page]; [a[i], a[j]] = [a[j], a[i]] }); drawEditor(true); flipEnd(fl); const nb = $(`[data-mv="${d.mv}"][data-d="${d.d}"]`); (nb && !nb.disabled ? nb : $(`[data-pick="${d.mv}"]`)).focus(); say('Moved'); return }
    if (d.hide) { const b = blocks().find(x => x.id === d.hide); change(() => { b.hidden = !b.hidden }); drawEditor(true); $(`[data-hide="${d.hide}"]`).focus(); say(b.hidden ? 'Hidden from the page' : 'Shown on the page'); return }
    if (d.del) { const i = blocks().findIndex(b => b.id === d.del), name = BLOCKS[blocks()[i].type].name; change(doc => doc.pages[E.page].splice(i, 1)); if (E.sel === d.del) E.sel = null; drawEditor(true); toast(`${name} removed.`, { label: 'Undo', run: undo }); return }
    if ('add' in d) {
      const dl = dialog('Add a block', `<ul class="bk">${Object.entries(BLOCKS).map(([k, v]) => `<li><button type="button" data-newb="${k}"><b>${v.name}</b><span>${v.about}</span></button></li>`).join('')}</ul>`);
      $$('[data-newb]', dl).forEach(bt => bt.onclick = () => { const nb = newBlock(bt.dataset.newb); change(doc => { const a = doc.pages[E.page]; const i = a.findIndex(b => b.id === E.sel); a.splice(i < 0 ? a.length : i + 1, 0, nb) }); closeDlg(); select(nb.id, true); toast(`${BLOCKS[nb.type].name} added.`) });
      return;
    }
    if (d.pickimg) return pickImg(d.pickimg);
    if (d.gmv) { const i = +d.gmv; change(doc => { const a = doc.pages[E.page].find(b => b.id === E.sel).imgs; [a[i - 1], a[i]] = [a[i], a[i - 1]] }); drawEditor(true); return }
    if (d.gdel) { change(doc => doc.pages[E.page].find(b => b.id === E.sel).imgs.splice(+d.gdel, 1)); drawEditor(true); return }
    if (d.imv) { const i = +d.imv, j = i + +d.d; change(doc => { const a = doc.pages[E.page].find(b => b.id === E.sel).items; [a[i], a[j]] = [a[j], a[i]] }); drawEditor(true); return }
    if (d.idel) { const it = selB().items[+d.idel]; change(doc => doc.pages[E.page].find(b => b.id === E.sel).items.splice(+d.idel, 1)); drawEditor(true); toast(`${it.name} removed.`, { label: 'Undo', run: undo }); return }
    if ('iadd' in d) { change(doc => doc.pages[E.page].find(b => b.id === E.sel).items.push({ id: uid('i'), name: 'New bouquet', price: 30, img: 'vase', out: false })); drawEditor(true); const ins = $$('[data-ins] .it input[data-f$=".name"]'); ins[ins.length - 1].select(); return }
    if ('hadd' in d) { change(doc => doc.pages[E.page].find(b => b.id === E.sel).rows.push(['', ''])); drawEditor(true); const ins = $$('[data-ins] .hr input'); ins[ins.length - 2].focus(); return }
    if (d.hdel) { change(doc => doc.pages[E.page].find(b => b.id === E.sel).rows.splice(+d.hdel, 1)); drawEditor(true); return }
    if (d.approve) {
      const r = S.requests.find(x => x.id === d.approve);
      S.live = applyChanges(S.live, r.base, r.doc); S.draft = applyChanges(S.draft, r.base, r.doc); clearUndo(); r.state = 'approved'; S.versions.unshift({ id: uid('v'), at: nowStamp(), by: 'Ada', note: `Approved Mina\u2019s change: ${r.note.slice(0, 60)}${r.note.length > 60 ? '\u2026' : ''}`, doc: clone(S.live) }); save();
      toast('Approved and published.', { label: 'View live site', run: () => { location.hash = '#/site/home' } }); location.hash = '#/app/requests'; return;
    }
    if (d.askchange) {
      const r = S.requests.find(x => x.id === d.askchange);
      const dl = dialog('Ask for a change', `<div class="fd"><label for="ac">What should Mina change?</label><textarea id="ac" rows="3" maxlength="200"></textarea><p class="err" data-e hidden>Write what you\u2019d like changed.</p></div><div class="acts"><button type="button" class="btn" data-ac-go>Send to Mina</button></div>`);
      $('[data-ac-go]', dl).onclick = () => { const v = $('#ac').value.trim(); if (!v) { $('[data-e]', dl).hidden = false; $('#ac').setAttribute('aria-invalid', 'true'); $('#ac').focus(); return } r.state = 'changes'; r.reply = v; save(); closeDlg(); toast('Sent to Mina.'); location.hash = '#/app/requests' };
      return;
    }
    if (d.reopen) { const r = S.requests.find(x => x.id === d.reopen); S.draft = clone(r.doc); r.state = 'reopened'; S.requests = S.requests.filter(x => x !== r); save(); toast('Your change is back in the draft. Edit it and send it again.'); location.hash = '#/app/edit/home'; return }
    if (d.day !== undefined) {
      const before = activeSched(); S.today = +d.day ? addDays(S.today, +d.day) : DAY0; const now = activeSched(); save();
      if (now && now !== before) toast(`${now.name} is live now.`, { label: 'View live site', run: () => { location.hash = '#/site/home' } });
      else if (before && !now) toast(`${before.name} has ended. Your usual site is back.`);
      else toast(`Demo date is now ${fmtDay(S.today)}.`);
      go(); $(`[data-day="${d.day}"]`)?.focus(); return;
    }
    if ('snew' in d) return seasonForm();
    if (d.sdates) return seasonForm(S.scheduled.find(s => s.id === d.sdates));
    if (d.sprev) { const s = S.scheduled.find(x => x.id === d.sprev); return previewDoc(`${s.name}, ${fmtDay(s.start)} to ${fmtDay(s.end)}`, s.doc) }
    if (d.sdel) { const i = S.scheduled.findIndex(x => x.id === d.sdel), s = S.scheduled[i]; S.scheduled.splice(i, 1); save(); go(); toast(`${s.name} deleted.`, { label: 'Undo', run: () => { S.scheduled.splice(i, 0, s); save(); go() } }); return }
    if (d.vprev) { const v = S.versions.find(x => x.id === d.vprev); return previewDoc(`${v.note}, ${fmtStamp(v.at)}`, v.doc) }
    if (d.vrestore) {
      const v = S.versions.find(x => x.id === d.vrestore);
      const dl = dialog('Restore this version?', `<p>\u201c${esc(v.note)}\u201d from ${fmtStamp(v.at)} replaces your draft. The live site doesn\u2019t change until you publish.</p>${diffDocs(S.live, S.draft).length ? '<p class="note">Your draft has unpublished changes. They\u2019ll be replaced, and you can undo this straight after.</p>' : ''}<div class="acts"><button type="button" class="btn" data-rs-go>Restore to draft</button><button type="button" class="btn btn-ghost" data-close2>Cancel</button></div>`);
      $('[data-close2]', dl).onclick = closeDlg;
      $('[data-rs-go]', dl).onclick = () => { const old = clone(S.draft); S.draft = clone(v.doc); clearUndo(); save(); closeDlg(); toast('Restored to your draft.', { label: 'Undo', run: () => { S.draft = old; save(); go() } }); go() };
      return;
    }
    if (d.to !== undefined && t.closest('.ws') && !t.closest('.ws-full')) { e.preventDefault(); return }
  });
  let rzT, lastW = innerWidth; addEventListener('resize', () => { fitAll(); if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rzT); rzT = setTimeout(() => { if (ROUTE.startsWith('/app/edit')) drawEditor(true) }, 150) });
  addEventListener('hashchange', go);
  window.TW = { state: () => S, reset: () => { localStorage.removeItem(KEY); location.reload() } };
  go();
})();
