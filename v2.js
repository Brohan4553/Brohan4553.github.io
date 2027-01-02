'use strict';
/* Portfolio v2: a hero that opens on the work, five projects stacked as you scroll, an index with filters,
   and a fuller case study (Elsewhere first). All project data comes from work.js and work2.js. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const main = $('#main'), amb = $('.amb'), live = $('#live');
const calm = matchMedia('(prefers-reduced-motion: reduce)'), small = matchMedia('(max-width: 899px)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), by = id => WORK.find(w => w.id === id), N = WORK.length;
const NW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen'][N] || String(N), NWc = NW[0].toUpperCase() + NW.slice(1);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const RV = { 'p-verity': 2, 'vr-web': 2, 'vr-web-dob': 2, 'vr-web-back': 2, 'vr-web-rej': 2, 'vr-m-case': 2, 'vr-zoom': 2, 'c-verity-d': 2, 'c-verity-m': 2, 'f-verity-d': 2, 'f-verity-m': 2, 'vr-web-over': 2, 'vr-web-pol': 2, 'vr-web-audit': 2, 'vr-m-over': 2, 'eb-web-home': 2, 'eb-web-coin': 2, 'eb-web-earn': 2, 'eb-web-swap': 2, 'eb-m-home': 2, 'eb-m-coin': 2, 'eb-m-earn': 2, 'eb-m-swap': 2 }, src = n => `img/${n}.webp${RV[n] ? '?v=' + RV[n] : ''}`, dims = n => SIZE[n] ? `width="${SIZE[n][0]}" height="${SIZE[n][1]}"` : '';
const mob = n => /-m\d|-m-|^p-/.test(n);
const im = (n, alt = '', x = 'loading="lazy"') => `<img src="${src(n)}" alt="${esc(alt)}" ${dims(n)} decoding="async" ${x}>`;
const cur = (el, on, v = 'true') => on ? el.setAttribute('aria-current', v) : el.removeAttribute('aria-current');
const SV = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IC = { r: SV('<path d="m9 5 7 7-7 7"/>'), l: SV('<path d="m15 5-7 7 7 7"/>'), d: SV('<path d="m5 9 7 7 7-7"/>'), ps: SV('<path class="f" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>'), pl: SV('<path class="f" d="M8 4.5 19 12 8 19.5z"/>'), cp: SV('<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>') };

/* ---------- content */
const SHOW = ['voltride', 'verity', 'orvane', 'elsewhere', 'drop'];
const FEAT = ['drop', 'orvane', 'elsewhere', 'verity', 'flowstate'];
const V2CASE = ['orvane', 'verity', 'flowstate', 'mindspace', 'ebb', 'drop', 'elsewhere', 'ellwork', 'halfsun', 'tendwell', 'habitat', 'rally', 'averin', 'noor', 'ostrey', 'offcut', 'voltride', 'kerb'];
const caseHref = id => V2CASE.includes(id) ? `#${id}` : `cases.html#${id}`;
const build = w => w.path || `${w.id}/index.html`;
const GROUPS = [['all', 'All'], ['shop', 'Shops and booking', ['drop', 'ellwork', 'orvane', 'halfsun', 'elsewhere', 'habitat', 'averin', 'ostrey', 'voltride']], ['tool', 'Tools and back office', ['tendwell', 'verity', 'flowstate', 'mindspace']], ['app', 'Everyday apps', ['ebb', 'rally', 'noor', 'offcut', 'kerb']]];
const SVC = [
  ['Product design', ['Verification and onboarding flows', 'Shops and booking flows', 'Back-office tools'], 'elsewhere'],
  ['UX', ['User flows and journey maps', 'UX audits and competitor research', 'Accessibility (WCAG)'], 'verity'],
  ['UI and design systems', ['Visual direction', 'Components and states', 'Prototypes'], 'orvane'],
  ['Front-end builds', ['AI-assisted builds', 'Responsive web', 'Handoff to developers'], 'flowstate']
];
const XP = [
  ['Associate UI/UX Designer', 'Programmers Force', 'Aug 2025 to now', ['Design identity verification, KYC onboarding and fraud prevention products, for customers and for back-office teams.', 'Design the no-code Journey Builder and the AI Workflow Builder that clients use to set up their onboarding.', 'Improve verification flows from drop-off data, competitor research and UX audits.', 'Designed the flows for the mobile SDK and the demo apps on the App Store and Google Play.', 'Take work from requirements to Figma, handoff and post-launch checks, and follow up with Engineering until the live build matches the design.', 'Work with Product, Engineering, ML and QA on requirements and edge cases, and apply WCAG guidelines.', 'Build Claude skills that automate repetitive design tasks, and train new trainees.']],
  ['UI/UX Design Trainee', 'Programmers Force', 'May to Jul 2025', ['Worked in Figma with auto layout, components and design systems.', 'Compared competitor flows and tested our own, then shared usability issues with Product and Tech.']],
  ['B.S. in Computer Science', 'COMSATS University Islamabad', '2021 to 2025', []],
  ['Director', 'Gaming-X', '2023 to 2024', []]
];
const EARLIER = [
  ['BIOXILAB', 'https://www.figma.com/design/pGLvOrFK0CkgpSRHKK6bZ4/Bioxilab?node-id=4039-665&t=V6Gx8ng1GdElFNFU-1'],
  ['Aluna', 'https://www.figma.com/design/UNbalMInIMyvoEVveEHQLW/Aluna?node-id=4039-665&t=FK0ZG7inwnuWwtVb-1'],
  ['Workflow Builder', 'https://drive.google.com/file/d/1jHio_fK_DQMpmr9gvAtqe8gx9smHHxVN/view?usp=sharing'],
  ['WanderLume', 'https://www.figma.com/design/2r2ooGOSxfL07A4EufuwRG/WanderLume?node-id=4290-232&t=hYU5zGj8QNeq0NBQ-1'],
  ['Gamewave', 'https://www.figma.com/proto/7J0A7nmtemjdFmkCtnBYN3/Untitled?page-id=283%3A448&node-id=429-72&viewport=25%2C326%2C0.11&t=jU351Wy5SjFRY1ph-1&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=429%3A72'],
  ['Aperio', 'https://www.figma.com/design/33LwC5ZBSYf8kEOkLnoKx5/Aperio?node-id=4039-665&t=IUfQU1QFqBM2dJxV-1']
];
const TOOLS = ['Figma', 'FigJam', 'Claude', 'Gemini', 'ChatGPT', 'ClickUp', 'Lovable'];
const STEPS = [['Understand', 'Find the real problem, who has it, and what limits the answer.'], ['Design and prototype', 'Map the flow, design the screens, and prototype the parts worth testing.'], ['Build and hand over', 'Build a working version, then hand over the screens, parts and states your team needs.']];
const FAQ = [
  ['Can I hire you for freelance work?', 'Yes. Email me with what you are building and when you need it, and I will reply with how I would approach it.'],
  ['Do you build what you design?', 'Yes. Every project on this site has a working build made with AI-assisted development, so you can try the flows instead of looking at pictures of them.'],
  ['Can you work with my developers?', 'Yes. I hand over the flows, the screens, the parts they are made of and the states each part can be in, and I stay involved while it is built.'],
  ['Do you redesign existing products?', 'Yes. I start by going through the current product and noting where people get stuck, then redesign those parts first.'],
  ['Do you work remotely?', 'Yes.']
];

/* the screens of each v2 case study, grouped the way the product is used */
const GAL = {
  orvane: [['Desktop', ['or-1', 'or-2', 'or-3', 'or-5', 'or-6', 'or-7', 'or-8', 'or-9', 'or-10', 'or-11']], ['Phone', ['or-m1', 'or-m2', 'or-m3', 'or-m4', 'or-m5', 'or-m6', 'or-m7']]],
  verity: [['Review desk', ['vr-web', 'vr-web-queue', 'vr-web-list', 'vr-web-dob', 'vr-web-face', 'vr-web-sig', 'vr-web-pol', 'vr-web-rej', 'vr-web-back', 'vr-web-audit', 'vr-web-over']]],
  flowstate: [['Desktop', ['fs-web', 'fs-web-home', 'fs-web-sel', 'fs-web-test', 'fs-web-run', 'fs-web-pub', 'fs-web-set']], ['Phone', ['fs-m-home', 'fs-m-canvas', 'fs-m-steps', 'fs-m-sheet', 'fs-m-runs', 'fs-m-quiet']]],
  mindspace: [['Desktop', ['ms-web', 'ms-web-home', 'ms-web-docs', 'ms-web-doc', 'ms-web-src', 'ms-web-trace', 'ms-web-scope', 'ms-web-hist', 'ms-web-none']], ['Phone', ['ms-m-home', 'ms-m-new', 'ms-m-ask', 'ms-m-src', 'ms-m-doc', 'ms-m-sheet']]],
  ebb: [['Desktop', ['eb-web-home', 'eb-web-coin', 'eb-web-swap', 'eb-web-check', 'eb-web-sent', 'eb-web-look', 'eb-web-net', 'eb-web-earn', 'eb-web-apps', 'eb-web-card', 'eb-web-safe', 'eb-web-open']], ['Phone', ['eb-m-home', 'eb-m-coin', 'eb-m-swap', 'eb-m-check', 'eb-m-sent', 'eb-m-net', 'eb-m-earn', 'eb-m-apps', 'eb-m-card', 'eb-m-safe', 'eb-m-act']]],
  elsewhere: [['Find a trip', ['ew-web', 'ew-web-when', 'ew-web-price', 'ew-web-trips', 'ew-web-trip']], ['Book', ['ew-web-dates', 'ew-web-people', 'ew-web-review']], ['My trips', ['ew-web-my', 'ew-web-change']], ['Phone', ['ew-m-home', 'ew-m-trip', 'ew-m-days', 'ew-m-people', 'ew-m-extras', 'ew-m-review', 'ew-m-sum', 'ew-m-done', 'ew-m-cancel']]]
};
const CAP = {
  'ew-web': 'Home: what a trip is, said first, then Find a trip', 'ew-web-when': 'When can you go: each bar is one departure, month by month', 'ew-web-price': 'Where the money goes: one price taken apart for one person', 'ew-web-trips': 'All trips, filtered to five days or fewer, each with its next date that has room', 'ew-web-trip': 'A trip page: the place, a short summary, and the price with a date to pick', 'ew-web-dates': 'Every date with its price, places left and whether it is going ahead', 'ew-web-people': 'Three travellers: two rooms or three, each showing what it adds, with the total beside', 'ew-web-review': 'Review: pay €750 now or all of it, with the date the rest is due', 'ew-web-my': 'My trips: what is paid, what is left and by when', 'ew-web-change': 'Moving the date: each date shows what would be left to pay',
  'ew-m-home': 'Home on a phone', 'ew-m-trip': 'A trip on a phone: length, group size and pace under the name', 'ew-m-days': 'Day by day, with the first day opened', 'ew-m-people': 'Travellers and rooms', 'ew-m-extras': 'Extras: nights, a pickup and free cancellation, each with its cost', 'ew-m-review': 'Review before paying', 'ew-m-sum': 'The summary, opened from the total bar', 'ew-m-done': 'Booked, with what was paid and when the rest is due', 'ew-m-cancel': 'Cancelling: what is kept and what comes back, before the button'
};
const JOURN = {
  elsewhere: [
    ['Finding a trip', 'Most of the work happens before anyone books: deciding whether a trip suits them, and when to go.', [
      ['ew-m-home', 'What a trip is, said first', 'Twelve people at most, a guide who lives there, every room booked. Then one button: Find a trip.', '#/'],
      ['ew-m-trip', 'Length, group and pace first', 'Under the name: how many days, how many people at most and how easy it is. The price and first date sit at the bottom.', '#/trip/kyoto-slow'],
      ['ew-m-days', 'Every day, before paying', 'Where you sleep, the meals, and what is in the price, one day at a time.', '#/trip/kyoto-slow']]],
    ['Booking for a group', 'A price per person sharing has to become a price for these people, in these rooms.', [
      ['ew-m-people', 'Three people, two rooms', 'Rooms are a choice. Each option shows what it adds, and the total at the bottom changes with it.'],
      ['ew-m-extras', 'Extras with their cost', 'A night before or after, a pickup and free cancellation each say what they cost before you tick them.'],
      ['ew-m-review', 'Check, then pay a deposit', 'Everything on one page, then pay €750 now or all of it, with the date the rest is due.'],
      ['ew-m-sum', 'The total, one tap away', 'On a phone the total sits in a bar at the bottom and opens to show what it is made of.']]],
    ['After booking', 'Plans change. The money is shown before anything changes.', [
      ['ew-m-done', 'Booked, with what happens next', 'The booking reference, what you paid, and the date the rest is due.'],
      ['ew-m-cancel', 'The refund, before you cancel', 'What you paid, what is kept and what comes back, shown before you press Cancel.']]]
  ]
};

if (window.MORE) { Object.assign(GAL, MORE.gal); Object.assign(CAP, MORE.cap); Object.assign(JOURN, MORE.journ) }

/* ---------- pieces */
const tags = w => `<ul class="tg"><li>${w.kind}</li><li>${w.year || 2026}</li><li>${w.real ? 'Working app' : 'Concept'}</li></ul>`;
const FACT = w => [['Field', w.kind], ['Scope', w.tags.filter(t => t !== 'Build').join(', ')], ['Format', w.real ? 'iPhone and Android' : 'Phone and desktop'], ['Status', w.real ? 'A working app, tested on a phone' : 'Concept with a working build']];
const mock = (w, eager) => `<div class="mk" style="--c:${w.c}" aria-hidden="true"><div class="mk-bg">${im('c-' + w.id + '-d', '', eager ? 'fetchpriority="high"' : 'loading="lazy"')}</div><div class="mk-d">${im(w.strip.find(n => !mob(n)), '', eager ? '' : 'loading="lazy"')}</div><div class="mk-p">${im('p-' + w.id, '', eager ? '' : 'loading="lazy"')}</div></div>`;
const panel = (w, i) => `<li class="slot" style="--i:${i}"><article class="pn" style="--c:${w.c}" aria-labelledby="pn-${w.id}"><div class="pn-t">${tags(w)}<h3 id="pn-${w.id}">${w.name}</h3><p class="pn-l">${w.line}</p><dl class="fx">${FACT(w).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><div class="acts"><a class="btn pr" href="${caseHref(w.id)}">Read the case study ${IC.r}</a><a class="btn" href="${build(w)}">${w.open}</a></div></div>${mock(w, i === 0)}<i class="pn-dim" aria-hidden="true"></i></article></li>`;
const card = w => `<li><a class="cd" href="${caseHref(w.id)}" style="--c:${w.c}">${mock(w)}<div class="cd-t">${tags(w)}<h2>${w.name}</h2><p>${w.line}</p><span class="lk">Read the case study ${IC.r}</span></div></a></li>`;
const contact = () => `<footer class="end" id="contact-s"><div class="fog" aria-hidden="true"><canvas></canvas></div><div class="end-in wrap"><h2 tabindex="-1">Let’s work together.</h2><p class="ld">Tell me what you are building and when you need it.</p><div class="mail"><a href="mailto:${CONTACT.email}">${CONTACT.email.replace('@', '<wbr>@')}</a><button type="button" class="btn" data-copy>${IC.cp}<span>Copy address</span></button><a class="btn" href="https://www.linkedin.com/in/burhan4553" target="_blank" rel="noopener">LinkedIn</a></div><p class="fine">Every project here is one I started myself. Voltride is my own working app. </p><div class="fn"><nav aria-label="Projects"><ul>${WORK.map(w => `<li><a href="${caseHref(w.id)}">${w.name}</a></li>`).join('')}</ul></nav><nav aria-label="Earlier work"><ul>${EARLIER.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join('')}</ul></nav><nav aria-label="Pages"><ul><li><a href="#home">Home</a></li><li><a href="#work">Work</a></li><li><a href="#about">About</a></li></ul></nav><p>Muhammad Burhan<br>UI/UX and product designer</p></div></div></footer>`;

/* ---------- pages */
const V = {};
const ME = 'img/me.webp';
const DOES = ['Product design', 'Online shops', 'Booking flows', 'Mobile apps', 'Dashboards', 'Design systems', 'Front-end builds'];
/* the wall: every project's real screen, tilted in 3D and drifting; hover pauses a row and lifts a screen, a click opens the case study */
const WALL = () => { const L = WORK.filter(w => !['wellnest', 'voltway', 'moneta'].includes(w.id)), rows = [0, 1, 2].map(r => L.filter((_, i) => i % 3 === r));
  const tile = w => `<a class="wt" href="${caseHref(w.id)}" style="--c:${w.c}"><img src="${src(`f-${w.id}-d`)}" alt="" width="1600" height="1000" loading="lazy" decoding="async"><span>${w.name}</span></a>`;
  return `<div class="wall" aria-label="All ${L.length} projects"><div class="wall-p">${rows.map((r, i) => `<div class="wr" style="--d:${i % 2 ? 'reverse' : 'normal'};--s:${70 + i * 12}s"><div class="wtk">${r.map(tile).join('')}${r.map(tile).join('').replaceAll('<a class="wt"', '<a class="wt" aria-hidden="true" tabindex="-1"')}</div></div>`).join('')}</div></div>` };
const HV = (location.search.match(/hero=(a|b|c|d|old)/) || [])[1] || 'd';
const HERO_D = () => `<section class="st0 vd" aria-labelledby="hero-h"><div class="vc-bg vd-bg" aria-hidden="true"><i class="g1"></i><i class="g2"></i><i class="g3"></i></div><div class="vd-in wrap">
    <h1 id="hero-h" tabindex="-1" class="vd-h"><span class="vd-k"><i aria-hidden="true"></i>Designing your</span><span class="vd-w"><span class="vd-l">next</span><span class="vd-l">product.</span><span class="vd-tag"><b aria-hidden="true"></b>with Burhan.</span></span></h1>
    <p class="vd-lead">I’m Muhammad Burhan, a UI/UX designer. I design apps and websites that feel simple to use, from the first requirements to a working build.</p>
    <div class="acts vd-acts"><a class="btn pr" href="#work-s">See the work</a><a class="btn" href="#contact">Email me</a></div>
  </div></section>`;
const HERO_C = () => `<section class="st0 vc" aria-labelledby="hero-h"><div class="vc-bg" aria-hidden="true"><i class="g1"></i><i class="g2"></i><i class="g3"></i></div><div class="st0-in wrap">
    <div class="intro"><p><b>Muhammad Burhan</b><span class="st"><i></i>Open to freelance and full-time work</span></p></div>
    <h1 id="hero-h" tabindex="-1" class="st0-h"><span class="ln"><span>Product</span></span><span class="ln"><span>designer</span></span></h1>
    <div class="st0-b"><p class="lead">I make apps and websites that feel simple to use, from the first question to a working build.</p><div class="acts"><a class="btn pr" href="#work-s">See the work</a><a class="btn" href="#contact">Email me</a></div></div>
  </div></section>`;
const HERO_A = () => `<section class="st0 va" aria-labelledby="hero-h"><div class="st0-in wrap">
    <div class="intro"><p><b>Muhammad Burhan</b><span class="st"><i></i>Open to freelance and full-time work</span></p></div>
    <h1 id="hero-h" tabindex="-1" class="va-h"><span class="va-l">Product</span> <span class="va-l">designer</span></h1>
    <div class="va-b"><p class="lead">I make apps and websites that feel simple to use, from the first question to a working build.</p><div class="acts"><a class="btn pr" href="#work-s">See the work</a><a class="btn" href="#contact">Email me</a></div></div>
  </div></section>`;
const HERO_B = () => `<section class="st0 vb" aria-labelledby="hero-h"><div class="st0-in wrap vb-g">
    <div class="vb-t"><div class="intro"><p><b>Muhammad Burhan</b><span class="st"><i></i>Open to freelance and full-time work</span></p></div>
    <h1 id="hero-h" tabindex="-1" class="st0-h"><span class="ln"><span>Product</span></span><span class="ln"><span>designer</span></span></h1>
    <div class="st0-b"><p class="lead">I make apps and websites that feel simple to use, from the first question to a working build.</p><div class="acts"><a class="btn pr" href="#work-s">See the work</a><a class="btn" href="#contact">Email me</a></div></div></div>
    <figure class="vb-f"><div class="vb-ph" role="img" aria-label="Ebb's home screen, first as a wireframe, then finished"><img src="${src('h-eb-wire')}" alt="" width="780" height="1688"><img class="vb-dn" src="${src('h-eb-done')}" alt="" width="780" height="1688" fetchpriority="high"><i class="vb-ln"></i></div><figcaption>Ebb, from wireframe to screen. Move across it to compare.</figcaption></figure>
  </div></section>`;
V.home = () => (HV === 'd' ? HERO_D() : HV === 'c' ? HERO_C() : HV === 'a' ? HERO_A() : HV === 'b' ? HERO_B() : `<section class="st0" aria-labelledby="hero-h">
  <div class="st0-ph" aria-hidden="true">${['orvane', 'voltride', 'drop'].map((id, i) => `<figure class="ph" style="--k:${i}">${im('p-' + id, '', i === 1 ? 'fetchpriority="high"' : 'loading="eager"')}</figure>`).join('')}</div>
  <div class="st0-in wrap">
    <div class="intro"><p><b>Muhammad Burhan</b><span class="st"><i></i>Open to freelance and full-time work</span></p></div>
    <h1 id="hero-h" tabindex="-1" class="st0-h"><span class="ln"><span>Product</span></span><span class="ln"><span>designer</span></span></h1>
    <div class="st0-b"><p class="lead">I make apps and websites that feel simple to use, from the first question to a working build.</p><div class="acts"><a class="btn pr" href="#work-s">See the work</a><a class="btn" href="#contact">Email me</a></div></div>
  </div>
</section>`) + `
<section class="shw" id="work-s" aria-labelledby="sel-h"><h2 id="sel-h" class="sr">Selected work</h2>${SHOW.map(id => { const w = by(id); return `<article class="pj" style="--c:${w.c}" aria-labelledby="sc-${id}"><div class="sc-in wrap">
  <div class="sc-t"><p class="sc-k">${w.real ? 'Working app, ' : ''}${esc(w.kind)}</p><h3 id="sc-${id}">${w.name}</h3><p class="sc-l">${esc(w.line)}</p>
  <div class="acts"><a class="btn pr" href="${caseHref(id)}">Read the case study</a><a class="btn" href="${build(w)}">${w.open || 'Open ' + w.name}</a></div></div>
  <div class="sc-v" aria-hidden="true"><figure class="sc-d"><span class="bz"><i></i><i></i><i></i></span>${im('f-' + id + '-d')}</figure><figure class="sc-p">${im('p-' + id)}</figure></div>
</div></article>` }).join('')}</section>
<section class="ix wrap" aria-labelledby="ix-h"><h2 id="ix-h">More work</h2><ol class="ix-l">${WORK.filter(w => !SHOW.includes(w.id) && !['wellnest', 'voltway', 'moneta'].includes(w.id)).map(w => `<li data-pv="${w.id}"><a href="${caseHref(w.id)}"><span class="ix-n">${w.name}</span><span class="ix-k">${esc(w.kind)}</span>${IC.r}</a></li>`).join('')}</ol><img class="pv" alt="" aria-hidden="true"></section>
<section class="abt wrap" id="about-s" aria-label="About"><figure class="abt-pic"><img src="img/me.webp" alt="Portrait of Muhammad Burhan" width="800" height="800" loading="lazy"></figure><p class="big">I’m a UI/UX designer at <span class="chp">Programmers Force</span>, where I design identity verification, KYC onboarding and AI workflow tools. I also build what I design with <span class="chp">AI-assisted development</span>, so every project here is one you can open and try.</p></section>
<section class="xp wrap" aria-labelledby="xp-h"><h2 id="xp-h">Experience</h2><ol class="xp-l">${XP.map(([t, at, when, pts]) => `<li><div class="xp-t"><h3>${t}</h3><p>${at}</p><p class="xp-w">${when}</p></div>${pts.length ? `<ul>${pts.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</li>`).join('')}</ol></section>
<section class="do wrap" aria-labelledby="do-h"><h2 id="do-h">What I do</h2><p class="ld">Product design and front-end builds for teams that need a flow designed and working, from apps and dashboards to websites.</p>
  <ul class="svc">${SVC.map(([n, l, id]) => `<li data-pv="${id}"><h3>${n}</h3><ul class="sl">${l.map(x => `<li>${x}</li>`).join('')}</ul><a class="ev" href="${caseHref(id)}">Seen in ${by(id).name} ${IC.r}</a></li>`).join('')}</ul></section>
<section class="tl wrap" aria-labelledby="tl-h"><h2 id="tl-h">Tools I use</h2><ul class="chips">${TOOLS.map(t => `<li>${t}</li>`).join('')}</ul></section>
<section class="hw wrap" aria-labelledby="hw-h"><h2 id="hw-h">How I work</h2><ol class="steps">${STEPS.map(([t, x], i) => `<li><span class="n">${i + 1}</span><h3>${t}</h3><p>${x}</p></li>`).join('')}</ol></section>
<section class="fq wrap" aria-labelledby="fq-h"><h2 id="fq-h">Questions</h2><div class="qa">${FAQ.map(([q, a]) => `<details><summary>${q}${IC.d}</summary><p>${a}</p></details>`).join('')}</div></section>
${contact()}`;

let WF = 'all';
V.work = () => { const g = GROUPS.find(x => x[0] === WF), list = g[2] ? WORK.filter(w => g[2].includes(w.id)) : WORK;
  return `<div class="pg wrap"><a class="bk" href="#home">${IC.l} Home</a><h1 tabindex="-1">Work</h1><p class="ld">${NWc} projects I started myself. Each has a case study and a working build.</p>
  <div class="chips flt" role="group" aria-label="Show projects">${GROUPS.map(([k, n, ids]) => `<button type="button" data-wf="${k}" aria-pressed="${k === WF}">${n} <span>${ids ? ids.length : N}</span></button>`).join('')}</div>
  <p class="cnt" role="status">${list.length} projects</p><ul class="grid">${list.map(card).join('')}</ul></div>${contact()}`; };

V.study = w => { const c = CASE[w.id], J = JOURN[w.id] || [], nx = WORK[(WORK.indexOf(w) + 1) % N];
  const S = [['s-overview', 'Overview'], ['s-problem', 'The problem'], ['s-who', 'Who it is for'], ['s-flow', 'The user flow'], ['s-ia', 'How it is organised'], ...J.map((j, i) => [`s-j${i}`, j[0]]), ['s-decisions', 'Decisions'], ['s-system', 'Design system'], ...(c.wire ? [['s-structure', 'Structure first']] : []), ['s-outcome', 'Outcome'], ['s-next', 'What I would test next']];
  const cut = (t, n) => { const p = String(t || '').split(/(?<=[.!?”])\s+(?=[A-Z“"])/); return p.slice(0, n).join(' ') };
  const DEC = w.real ? w.dec : w.dec.slice(0, 5);
  const sec = (id, t, body, x = '') => `<section class="cs-s ${x}" id="${id}" aria-labelledby="${id}-h"><h2 id="${id}-h">${t}</h2>${body}</section>`;
  return `<article class="cs" style="--c:${w.c};--ac:${c.tx || '#fff'}">
  <div class="cs-o" data-v="${WORK.indexOf(w) % 3}"><header class="cs-h wrap"><a class="bk" href="#work">${IC.l} All work</a>${tags(w)}<h1 tabindex="-1">${w.name}</h1><p class="lead">${w.line}</p><div class="acts"><a class="btn pr" href="${build(w)}">${w.open}</a>${J.length ? '<a class="btn" href="#s-j0" data-to="s-j0">See the journeys</a>' : ''}</div></header>
  <div class="cs-v wrap" aria-hidden="true"><figure class="sc-d"><span class="bz"><i></i><i></i><i></i></span>${im('f-' + w.id + '-d', '', 'fetchpriority="high"')}</figure><figure class="sc-p">${im('p-' + w.id, '', 'loading="eager"')}</figure></div></div>
  ${gallery(w)}
  <div class="wrap"><dl class="fx2">${[['Role', c.facts[0][1]], ['Timeline', '2026'], ['Field', w.kind], ['Audience', `<ul class="mini">${c.users.map(u => `<li>${u[0]}</li>`).join('')}</ul>`], ['Scope', w.tags.join(', ')], ['Status', w.real ? 'Working app' : 'Concept with a working build']].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>
  <div class="cs-b wrap"><nav class="toc" aria-label="On this page"><p>On this page</p><ol>${S.map(([id, t]) => `<li><a href="#${id}" data-to="${id}">${t}</a></li>`).join('')}</ol></nav><div class="cs-m">
  ${sec('s-overview', 'Overview', `<p class="say">${cut(w.hook, 3)}</p>`)}
  ${sec('s-problem', 'The problem', `<p>${cut(w.problem, 2)}</p>${w.src && w.src[0] ? `<p class="aux">${w.src[0]} <a href="${w.src[2]}" target="_blank" rel="noopener">${w.src[1]}</a></p>` : ''}<ul class="pains">${c.pains.map(([t, x]) => `<li><h3>${t}</h3><p>${x}</p></li>`).join('')}</ul>`)}
  ${sec('s-who', 'Who it is for', `<div class="ppl">${c.users.map(([n, d, needs]) => `<div class="pp"><h3>${n}</h3><p>${d}</p><ul>${needs.map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>${w.real ? '' : '<p class="aux">Assumptions to test, not findings from interviews.</p>'}`)}
  ${sec('s-flow', 'The user flow', flow(c))}
  ${sec('s-ia', 'How it is organised', `<div class="tree"><b class="root">${c.ia[0]}</b><ul>${c.ia[1].map(([n, k]) => `<li><b>${n}</b><ul>${k.map(x => `<li>${x}</li>`).join('')}</ul></li>`).join('')}</ul></div>${c.iaPic ? `<figure class="iap">${im(c.iaPic[0], c.iaPic[1])}<figcaption>${c.iaPic[1]}</figcaption></figure>` : ''}`)}
  ${J.map(([t, x, items], i) => sec(`s-j${i}`, t, `<p>${x}</p><div class="jn" data-jn><div class="jn-ph" aria-hidden="true"><div class="phn">${items.map((it, k) => `<img class="${k ? '' : 'on'}" src="${src(it[0])}" alt="" ${dims(it[0])} loading="lazy" decoding="async">`).join('')}</div></div><ol class="jn-l">${items.map(([n, h, d, hash], k) => `<li class="${k ? '' : 'on'}" data-k="${k}"><span class="n">${k + 1}</span><div><h3>${h}</h3><p>${d}</p>${hash ? `<a class="lk" href="${build(w)}${hash}">Open this screen in the build ${IC.r}</a>` : ''}<span class="jn-im">${im(n, `${w.name} on a phone: ${h}`)}</span></div></li>`).join('')}</ol></div>`, 'cs-j')).join('')}
  ${sec('s-decisions', 'Decisions, and what they cost', DEC.map(([h, t, no, i, alt, cost]) => `<div class="dc"><div class="dc-im ${mob(i) ? 'm' : ''}">${im(i, alt)}</div><div><h3>${h}</h3><p>${cut(t, 2)}</p>${no ? `<p class="aux"><b>Not chosen</b> ${no}</p>` : ''}${cost ? `<p class="aux"><b>What it costs</b> ${cost}</p>` : ''}</div></div>`).join(''))}
  ${sec('s-system', 'Design system', `<ul class="pal">${c.sys.colors.map(([h, n]) => `<li><i style="background:${h}"></i><b>${n}</b><span>${h}</span></li>`).join('')}</ul><div class="typ">${c.sys.fonts.map(([f, , use]) => `<div class="ty"><span class="aa" style="font-family:'${f}'">Aa</span><div><b>${f}</b><p>${use}</p><p class="abc" style="font-family:'${f}'">ABCDEFGHIJKLM abcdefghijklm 0123456789</p></div></div>`).join('')}</div><h3>Parts</h3><ul class="chips">${c.sys.parts.map(p => `<li>${p}</li>`).join('')}</ul>`)}
  ${!c.wire ? '' : sec('s-structure', 'Structure first', `<p>The same screens with colour, type and photos taken out. If the layout works in grey, it works in colour.</p><div class="wf">${c.wire.map(n => `<figure class="${mob(n) ? 'm' : ''}">${im(n, `${w.name} as a wireframe`)}</figure>`).join('')}</div>`)}
  ${sec('s-outcome', 'Outcome', `<p>${w.real ? `${w.name} is a working app.` : `${w.name} is a concept with a working build. It has not launched and has no users yet.`}</p><h3>What it is based on</h3><p>${cut(w.basis, 2)}</p>`)}
  ${sec('s-next', 'What I would test next', `<p>Proposed measures. Nothing here has been run yet.</p><ul class="tst">${w.next.map(([q, m]) => `<li><b>${q}</b><span>${m}</span></li>`).join('')}</ul>`)}
  </div></div>
  <section class="nx wrap" aria-label="Next case study"><p>Next case study</p><ol class="stk one">${panel(nx, 9)}</ol></section>
</article>${contact()}`; };

const flow = c => { const main = c.uflow.filter(s => !s[1] || s[1] === 'd'), yes = c.uflow.find(s => s[1] === 'y'), no = c.uflow.find(s => s[1] === 'n');
  return `<ol class="ufl">${main.map(([t, k], i) => `<li class="${k === 'd' ? 'dd' : ''}"><span class="n">${k === 'd' ? '?' : i + 1}</span>${t}</li>`).join('')}</ol>${yes ? `<div class="ubr"><p class="y"><b>Yes</b>${yes[0]}</p><p class="no"><b>No</b>${no ? no[0] + ', then checks again' : ''}</p></div>` : ''}` };
const gallery = w => { const G = GAL[w.id]; return `<section class="gal wrap" data-gal="${w.id}" data-f="${small.matches ? G.length - 1 : 0}" data-i="0" aria-label="Screens from ${w.name}"><div class="chips flt" role="group" aria-label="Show screens from">${G.map(([n, a], i) => `<button type="button" data-gf="${i}" aria-pressed="${!i}">${n} <span>${a.length}</span></button>`).join('')}</div><div class="gst" tabindex="0" aria-roledescription="carousel" aria-label="Screens. Use the left and right arrow keys."><figure class="gfr"></figure><div class="gct"><button type="button" class="ib" data-gs="-1" aria-label="Previous screen">${IC.l}</button><span class="gn"></span><button type="button" class="ib" data-gs="1" aria-label="Next screen">${IC.r}</button></div></div></section>`; };
function galDraw(box, dir = 0) { const G = GAL[box.dataset.gal], f = +box.dataset.f, set = G[f][1], i = (+box.dataset.i + set.length) % set.length, n = set[i]; box.dataset.i = i;
  $('.gfr', box).innerHTML = `<div class="${mob(n) ? 'phn' : 'brw'}${dir && !calm.matches ? ' in' : ''}">${im(n, CAP[n] || '', 'decoding="async"')}</div><figcaption>${CAP[n] || ''}</figcaption>`;
  $('.gn', box).textContent = `${i + 1} of ${set.length}`;
  $$('[data-gf]', box).forEach(b => b.setAttribute('aria-pressed', b.dataset.gf == f)); }

/* ---------- the row of projects in the hero: pictures drift against the scroll, the light takes the colour of the first card */
const HeroFx = (() => { let q = 0, x = 0, y = 0, hx, sp, tl, chs = [];
  const draw = () => { q = 0; if (!hx?.isConnected) return; const r = hx.getBoundingClientRect(); sp.style.transform = `translate(${x - r.left}px, ${y - r.top}px)`;
    for (const c of chs) { const b = c.getBoundingClientRect(), d = Math.hypot(x - b.left - b.width / 2, y - b.top - b.height / 2), k = Math.max(0, 1 - d / 260); c.style.fontWeight = Math.round(560 + k * 240); c.style.transform = `translateY(${(-k * 6).toFixed(1)}px)` }
    if (tl) { const b = tl.getBoundingClientRect(), dx = Math.max(-1, Math.min(1, (x - b.left - b.width / 2) / (innerWidth / 2))), dy = Math.max(-1, Math.min(1, (y - b.top - b.height / 2) / (innerHeight / 2))); tl.style.rotate = `${(-4 + dx * 6).toFixed(2)}deg` } };
  const mv = e => { if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; hx?.classList.add('on'); q ||= requestAnimationFrame(draw) };
  addEventListener('pointermove', mv, { passive: true });
  return { on(root) { hx = $('.hx', root); sp = hx && $('.hx-s', hx); const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; tl = calm ? null : $('.pic', root); chs = calm ? [] : [...root.querySelectorAll('.hero .ch')]; } } })();
/* opening: the three phones lean a little toward the pointer */
const St0 = (() => { let ph = [], q = 0, x = 0, y = 0;
  const draw = () => { q = 0; ph.forEach((p, i) => { const k = 8 + i * 7; p.style.translate = `${(x * k).toFixed(1)}px ${(y * k).toFixed(1)}px` }) };
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !ph[0]?.isConnected) return; x = e.clientX / innerWidth - .5; y = e.clientY / innerHeight - .5; q ||= requestAnimationFrame(draw) }, { passive: true });
  return { on(root) { ph = matchMedia('(prefers-reduced-motion: reduce)').matches ? [] : $$('.st0-ph .ph', root) } } })();
/* opening A and B */
const Hero4 = (() => { let h, f, q = 0, px = 0;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  addEventListener('pointermove', e => { if (!h?.isConnected || e.pointerType !== 'mouse' || calm()) return; px = e.clientX / innerWidth - .5; q ||= requestAnimationFrame(() => { q = 0; h.style.setProperty('--nx', (px * -60).toFixed(1) + 'px') }) }, { passive: true });
  const set = (e) => { const r = f.getBoundingClientRect(); const k = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)); f.classList.add('man'); f.style.setProperty('--wp', (k * 100).toFixed(1) + '%') };
  addEventListener('pointermove', e => { const g = document.querySelector('.vc-bg'); if (!g || e.pointerType !== 'mouse' || calm()) return; g.style.setProperty('--mx', ((e.clientX / innerWidth - .5) * 50).toFixed(1) + 'px'); g.style.setProperty('--my', ((e.clientY / innerHeight - .5) * 36).toFixed(1) + 'px') }, { passive: true });
  return { on(root) { h = $('.va-h', root); f = $('.vb-ph', root); if (!f) return;
    f.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) set(e) });
    f.addEventListener('pointerdown', e => { f.setPointerCapture(e.pointerId); set(e) }); } } })();
/* What I do: hovering a row floats a preview of the project it points to, trailing the pointer */
const Pv = (() => { let img, x = 0, y = 0, cx = 0, cy = 0, run = 0;
  const loop = () => { cx += (x - cx) * .18; cy += (y - cy) * .18; img.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${((x - cx) * .04).toFixed(2)}deg)`; run = Math.abs(x - cx) + Math.abs(y - cy) > .3 ? requestAnimationFrame(loop) : 0 };
  return { on(root) { img = $('.pv', root); if (!img || !matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const box = img.parentElement;
    box.addEventListener('pointerover', e => { const li = e.target.closest('[data-pv]'); if (!li) return; const s = src(`f-${li.dataset.pv}-d`); if (!img.src.endsWith(s)) img.src = s; if (!img.classList.contains('on')) { cx = x; cy = y } img.classList.add('on') });
    box.addEventListener('pointerout', e => { if (!e.relatedTarget?.closest?.('[data-pv]')) img.classList.remove('on') });
    box.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); x = e.clientX - r.left; y = e.clientY - r.top; run ||= requestAnimationFrame(loop) }) } } })();
/* header: the three kinds of work are buttons in the sentence; each fans out real screens from those projects, cycling on its own until touched */
const Fan = (() => { const G = { shop: ['drop', 'elsewhere', 'ostrey', 'averin', 'habitat', 'orvane', 'halfsun', 'ellwork', 'voltride'], tool: ['verity', 'tendwell', 'flowstate', 'mindspace'], app: ['rally', 'offcut', 'kerb', 'ebb', 'noor'] }, ORD = ['shop', 'tool', 'app'];
  let box, B, C, at = 'shop', step = { shop: 0, tool: 0, app: 0 }, timer = 0, busy = 0, calm;
  const pick = g => { const L = G[g], n = step[g]; step[g] = (n + 3) % L.length; return [0, 1, 2].map(i => by(L[(n + i) % L.length])).filter(Boolean) };
  const fill = list => C.forEach((c, i) => { const w = list[i % list.length]; c.href = caseHref(w.id); c.querySelector('img').src = src(`f-${w.id}-d`); c.querySelector('span').textContent = w.name; c.setAttribute('aria-label', `${w.name}, open the case study`) });
  const show = async g => { if (busy || !box?.isConnected) return; busy = 1; at = g; B.forEach(b => b.setAttribute('aria-pressed', b.dataset.g === g)); const list = pick(g);
    await Promise.all(list.map(w => new Promise(r => { const i = new Image(); i.src = src(`f-${w.id}-d`); i.decode().then(r, r); setTimeout(r, 500) })));
    if (!calm) await Promise.all(C.map((c, i) => c.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 24px' }], { duration: 180, delay: i * 30, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }).finished.catch(() => { })));
    fill(list); C.forEach(c => c.getAnimations().forEach(a => a.cancel()));
    if (!calm) C.forEach((c, i) => c.animate([{ opacity: 0, translate: '0 40px', scale: .92 }, { opacity: 1, translate: '0 0', scale: 1 }], { duration: 650, delay: i * 70, easing: 'cubic-bezier(.34,1.4,.64,1)', fill: 'backwards' }));
    busy = 0 };
  const auto = () => { clearInterval(timer); if (calm) return; timer = setInterval(() => { if (!box?.isConnected) return clearInterval(timer); if (!box.matches(':hover')) show(ORD[(ORD.indexOf(at) + 1) % 3]) }, 4200) };
  return { on(root) { box = $('.fan', root); if (!box) return clearInterval(timer); calm = matchMedia('(prefers-reduced-motion: reduce)').matches; B = $$('.cat', root); C = $$('.fc', box); at = 'shop';
    step = { shop: 0, tool: 0, app: 0 }; fill(pick('shop')); B.forEach(b => { const go = () => { clearInterval(timer); if (b.dataset.g !== at) show(b.dataset.g) }; b.addEventListener('click', go); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go() } }) }); auto() } } })();
const Rail = (() => { let rail = null, q = false, ro = null;
  const draw = () => { q = false; if (!rail || !rail.isConnected) return; const r = rail.getBoundingClientRect(), max = rail.scrollWidth - rail.clientWidth, cards = rail.children; let first = null;
    for (const li of cards) { const b = li.getBoundingClientRect(); if (b.right < r.left - 40 || b.left > r.right + 40) continue; if (!first && b.right > r.left + b.width * .5) first = li;
      if (!calm.matches) li.firstElementChild.style.setProperty('--o', clamp(((b.left + b.width / 2) - (r.left + r.width / 2)) / r.width, -1, 1).toFixed(3)) }
    const w = rail.parentElement, p = $('.rail-p i', w), f = max > 0 ? rail.scrollLeft / max : 0; if (p) p.style.transform = `translateX(${(f * (100 / Math.max(.01, rail.clientWidth / rail.scrollWidth) - 100)).toFixed(2)}%)`;
    $$('[data-rail]', w).forEach(b => b.disabled = b.dataset.rail < 0 ? rail.scrollLeft < 4 : rail.scrollLeft > max - 4);
    if (first) setAmb(first.firstElementChild.style.getPropertyValue('--c'), true) };
  const ask = () => { if (!q) { q = true; requestAnimationFrame(draw) } };
  return { on(root) { rail = $('.rail', root); ro?.disconnect(); if (!rail) return; rail.addEventListener('scroll', ask, { passive: true });
      const size = () => { const p = $('.rail-p i', rail.parentElement); if (p) p.style.width = (100 * Math.min(1, rail.clientWidth / rail.scrollWidth)).toFixed(2) + '%'; ask() };
      ro = new ResizeObserver(size); ro.observe(rail); size() },
    step(d) { if (!rail) return; const c = rail.firstElementChild, g = parseFloat(getComputedStyle(rail).columnGap) || 0, n = Math.max(1, Math.floor(rail.clientWidth / (c.offsetWidth + g)) - 1);
      rail.scrollBy({ left: d * n * (c.offsetWidth + g), behavior: calm.matches ? 'auto' : 'smooth' }) } } })();

/* ---------- ambient light: takes the colour of what is on screen */
const setAmb = (c, quiet) => { if (!quiet || !amb.dataset.lock) amb.style.setProperty('--amb', c) };

/* ---------- scroll: stacked panels, ambient colour, contents spy, journeys */
let slots = [], tops = [], queued = false;
const measure = () => { slots = $$('.stk:not(.one) .slot', main); tops = slots.map(s => parseFloat(getComputedStyle(s).top) || 0) };
const stackOn = () => !small.matches && !calm.matches && innerHeight >= 600;
function onScroll() { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; $('.hd').classList.toggle('sc', scrollY > 24);
  if (!slots.length) return; const on = stackOn();
  const cover = slots.map((s, j) => { const r = s.getBoundingClientRect(); return on ? clamp(1 - (r.top - tops[j]) / Math.max(1, r.height)) : 0 });
  slots.forEach((s, i) => { let d = 0; for (let j = i + 1; j < slots.length; j++) d += cover[j]; const pn = s.firstElementChild; pn.style.transform = d > .001 ? `scale(${(1 - .05 * d).toFixed(4)})` : ''; const dim = pn.lastElementChild; dim.style.opacity = (Math.min(1, d) * .6).toFixed(3) }) }) }
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', () => { measure(); onScroll() });

let spies = [];
function watch(root) { spies.forEach(o => o.disconnect()); spies = [];
  // ambient colour from the panel in view
  const pns = $$('.slot', root); if (pns.length) { const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { amb.dataset.lock = 1; setAmb(e.target.firstElementChild.style.getPropertyValue('--c')) } }), { rootMargin: '-45% 0px -45% 0px' }); pns.forEach(p => o.observe(p)); spies.push(o) }
  const hero = $('.hero', root); if (hero) { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { delete amb.dataset.lock; setAmb(WORK[0].c, true) } }, { threshold: .4 }); o.observe(hero); spies.push(o) }
  // contents: mark the section being read
  const toc = $$('.toc a', root); if (toc.length) { const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) toc.forEach(a => cur(a, a.dataset.to === e.target.id, 'location')) }), { rootMargin: '-30% 0px -65% 0px' }); $$('.cs-s', root).forEach(s => o.observe(s)); spies.push(o) }
  // journeys: the step in the middle of the screen drives the phone
  $$('[data-jn]', root).forEach(jn => { const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) jnSet(jn, +e.target.dataset.k) }), { rootMargin: '-48% 0px -48% 0px' }); $$('.jn-l > li', jn).forEach(li => o.observe(li)); spies.push(o) });
}
const jnSet = (jn, k) => { $$('.jn-l > li', jn).forEach(li => li.classList.toggle('on', +li.dataset.k === k)); $$('.jn-ph img', jn).forEach((m, i) => m.classList.toggle('on', i === k)) };

/* ---------- router */
let CUR = '';
function go() { let h = location.hash.slice(1) || 'home'; if (h === 'main') return main.focus();
  let to = null; if (h === 'contact') { to = 'contact-s'; h = CUR === 'work' ? 'work' : CUR.startsWith('study:') ? CUR.slice(6) : 'home' }
  else if (h === 'about' || h === 'work-s') { to = h === 'about' ? 'about-s' : 'work-s'; h = 'home' }
  const w = by(h), page = w && V2CASE.includes(w.id) ? 'study:' + w.id : h === 'work' ? 'work' : 'home';
  if (page !== CUR) { CUR = page; main.innerHTML = page === 'work' ? V.work() : page === 'home' ? V.home() : V.study(w);
    document.title = (page === 'home' ? '' : (w ? `${w.name} case study, ` : 'Work, ')) + 'Muhammad Burhan' + (page === 'home' ? ', product designer and builder' : '');
    amb.style.setProperty('--amb', w ? CASE[w.id].tx || w.c : WORK[0].c); delete amb.dataset.lock;
    if (w && CASE[w.id].sys && !document.getElementById('cf-' + w.id)) { const l = document.createElement('link'); l.id = 'cf-' + w.id; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?' + CASE[w.id].sys.fonts.map(f => 'family=' + f[1]).join('&') + '&display=swap'; document.head.append(l) }
    $$('[data-gal]', main).forEach(b => galDraw(b)); Rail.on(main); HeroFx.on(main); Pv.on(main); Fan.on(main); St0.on(main); Hero4.on(main); measure(); watch(main);
    typeof Fog !== 'undefined' && Fog.on($('.fog', main));
    if (!to) { scrollTo(0, 0); $('h1', main)?.focus({ preventScroll: true }) } onScroll() }
  else if (!to) scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' })
  if (to) { const t = document.getElementById(to); if (t) { t.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); setTimeout(() => $('h2', t)?.focus({ preventScroll: true }), calm.matches ? 0 : 600) } }
  const nav = to === 'contact-s' ? 'contact' : to === 'about-s' ? 'about' : page === 'work' || page.startsWith('study') ? 'work' : 'home';
  $$('[data-nav]').forEach(a => cur(a, a.dataset.nav === nav, 'page')) }
addEventListener('hashchange', go);

/* ---------- events */
document.addEventListener('click', e => { const t = e.target.closest('button, a'); if (!t) return;
  const hr = t.getAttribute('href'); if (hr && hr[0] === '#' && !t.dataset.to && (hr === location.hash || (hr === '#home' && !location.hash))) { e.preventDefault(); go(); return }
  if (t.dataset.to) { const s = document.getElementById(t.dataset.to); if (s) { e.preventDefault(); s.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); $('h2', s)?.focus({ preventScroll: true }) } return }
  if (t.dataset.copy !== undefined) { navigator.clipboard?.writeText(CONTACT.email).then(() => { $('span', t).textContent = 'Copied'; live.textContent = 'Email address copied'; setTimeout(() => { $('span', t).textContent = 'Copy address' }, 2200) }); return }
  if (t.dataset.rail) { Rail.step(+t.dataset.rail); return }
  if (t.dataset.wf) { WF = t.dataset.wf; const y = scrollY; main.innerHTML = V.work(); scrollTo(0, y); typeof Fog !== 'undefined' && Fog.on($('.fog', main)); $(`[data-wf="${WF}"]`, main).focus(); return }
  const gal = t.closest('[data-gal]'); if (gal && t.dataset.gf) { gal.dataset.f = t.dataset.gf; gal.dataset.i = 0; galDraw(gal, 1); return }
  if (gal && t.dataset.gs) { gal.dataset.i = +gal.dataset.i + +t.dataset.gs; galDraw(gal, +t.dataset.gs); return }
});
document.addEventListener('keydown', e => { const g = e.target.closest?.('.gst'); if (g && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); const box = g.closest('[data-gal]'); box.dataset.i = +box.dataset.i + (e.key === 'ArrowRight' ? 1 : -1); galDraw(box, 1) } });
document.addEventListener('click', e => { const li = e.target.closest('.jn-l > li'); if (li && !e.target.closest('a')) jnSet(li.closest('[data-jn]'), +li.dataset.k) });

go();
