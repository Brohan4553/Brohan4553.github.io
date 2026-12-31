/* Halfsun motion: one scroll loop, set up per page and torn down on every route change.
   Every hover effect has a scroll or tap version for phones. Reduced motion gets the end states, not the movement. */
const MOTION = (() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TOUCH = () => matchMedia('(hover: none)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);
  let S = null, io = null, ticking = false, cleanups = [];
  const AUTO = '.cover, .vcard, .room, .dates .date, .rel-block, .fest-day, .kind, .order, .fstub, .facts > div, .sec-sum li, .track, .v-map, .r-cover, .empty';

  function prog(el, extra = 0) { const r = el.getBoundingClientRect(), span = el.offsetHeight - innerHeight + extra; return clamp(-r.top / Math.max(1, span)) }

  function splitWords(el) {
    if (el.dataset.splitDone) return; el.dataset.splitDone = 1;
    const words = el.textContent.trim().split(/\s+/); el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map((w, i) => `<span class="split-w" aria-hidden="true"><span style="--w:${i}">${w}</span></span>`).join(' ');
  }

  function setup(route) {
    S = { route, hero: $('[data-over]'), heroName: $('.hero .hero-name, .a-hero .hero-name') };
    const rm = RM();
    /* reveals */
    $$('[data-split]').forEach(splitWords);
    /* lists rise in, a few at a time, everywhere except the checkout, which should feel instant */
    if (!/^buy/.test(route)) $$(AUTO).forEach(el => { if (el.hasAttribute('data-reveal') || el.closest('[data-reveal]')) return; const sib = [...el.parentElement.children].indexOf(el); el.setAttribute('data-reveal', ''); el.style.setProperty('--d', sib % 4) });
    const rev = $$('[data-reveal],[data-split],[data-pop]');
    if (rm || !('IntersectionObserver' in window)) rev.forEach(el => el.classList.add('in'));
    else { io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px', threshold: .12 }); rev.forEach(el => io.observe(el)) }

    /* home: pinned roster */
    const pin = $('[data-pin]');
    if (pin) { pin.style.height = `calc(100svh + ${ROSTER.length * (innerWidth < 700 ? 12 : 26)}svh)`; S.pin = { el: pin, i: 0, imgs: $$('.pin-photos img', pin), fan: $$('.pin-fan img', pin), card: $('[data-pin-card]', pin), word: $('[data-fitword]', pin) } }
    /* home: panels */
    S.clips = $$('.panel-clip');
    /* home: ring */
    const rs = $('[data-ring-sec]');
    if (rs) { rs.style.height = rm ? 'auto' : '260svh'; const ring = $('[data-ring]', rs); S.ring = { sec: rs, el: ring, drag: 0, vel: 0, n: ring.children.length }; ringSize(); wireRingDrag() }
    /* home: cut-out word */
    const cut = $('[data-cut]'); if (cut) { S.cut = { el: cut, mask: $('[data-cut-mask]', cut), photo: $('[data-cut-photo]', cut), line: $('[data-cut-line]', cut) }; cutOrigin(); if (document.fonts) document.fonts.ready.then(() => { if (S && S.cut) { cutOrigin(); onScroll() } }) }
    /* tour rows: floating photo on desktop hover, a highlight on the row in the middle on phones */
    S.follows = $$('[data-follow]'); S.rows = $$('[data-follow] .date'); S.near = null; if (S.follows.length && !TOUCH() && !rm) wireFollow();
    /* artist cards: the second photo shows on the card nearest the middle on phones */
    S.cards = TOUCH() ? $$('.acard') : [];
    S.tilts = $$('[data-tilt]'); if (!TOUCH() && !rm) S.tilts.forEach(wireTilt);
    S.fest = $('[data-fest]'); S.nextA = $('.next-a');
    S.mainPics = $$('.a-main img');
    onScroll();
  }

  function teardown() { if (io) io.disconnect(); io = null; cleanups.forEach(f => f()); cleanups = []; S = null; const f = $('.follow'); if (f) f.classList.remove('on') }
  function resize() { if (!S) return; if (S.ring) ringSize(); if (S.cut) cutOrigin(); onScroll() }

  /* zoom through the middle of the I, so the opening grows into the crowd instead of into the dark */
  function cutOrigin() { const m = S.cut.mask, t = $('.cut-measure', m); m.style.transform = ''; try { const e = t.getExtentOfChar(1), pt = m.createSVGPoint(); pt.x = e.x + e.width / 2; pt.y = e.y + e.height * .55; const sp = pt.matrixTransform(t.getScreenCTM()), r = m.getBoundingClientRect(); m.style.transformOrigin = `${(sp.x - r.left).toFixed(1)}px ${(sp.y - r.top).toFixed(1)}px` } catch (er) { m.style.transformOrigin = '45% 55%' } }
  function ringSize() { const r = S.ring, w = r.el.offsetWidth; const rz = Math.round((w * 1.18) / (2 * Math.tan(Math.PI / r.n))); r.el.style.setProperty('--rz', rz + 'px'); r.rz = rz }
  function wireRingDrag() {
    /* a tap opens a record; only a move of more than 6px turns the ring, and then the click is swallowed */
    const st = $('.ring-stage', S.ring.sec); let x0 = null, last = 0, t0 = 0, moved = 0, dragging = false;
    const down = e => { if (e.button > 0) return; x0 = e.clientX; last = e.clientX; t0 = performance.now(); moved = 0; dragging = false; S.ring.vel = 0 };
    const move = e => { if (x0 === null || !S) return; moved = Math.abs(e.clientX - x0);
      if (!dragging && moved > 6) { dragging = true; try { st.setPointerCapture(e.pointerId) } catch (er) {} st.style.cursor = 'grabbing' }
      if (!dragging) return; const dx = e.clientX - last; last = e.clientX; S.ring.drag += dx * .25; const now = performance.now(); S.ring.vel = dx * .25 / Math.max(1, now - t0) * 16; t0 = now; paintRing() };
    const up = () => { if (x0 === null) return; x0 = null; st.style.cursor = ''; if (dragging) spin(); setTimeout(() => { dragging = false }, 0) };
    const spin = () => { if (!S || !S.ring) return; S.ring.vel *= .94; S.ring.drag += S.ring.vel; paintRing(); if (Math.abs(S.ring.vel) > .05) requestAnimationFrame(spin) };
    const clk = e => { if (dragging || moved > 6) { e.preventDefault(); e.stopPropagation() } };
    const nodrag = e => e.preventDefault();
    st.addEventListener('pointerdown', down); st.addEventListener('pointermove', move); st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up); st.addEventListener('click', clk, true); st.addEventListener('dragstart', nodrag);
    cleanups.push(() => { st.removeEventListener('pointerdown', down); st.removeEventListener('pointermove', move); st.removeEventListener('pointerup', up); st.removeEventListener('pointercancel', up); st.removeEventListener('click', clk, true); st.removeEventListener('dragstart', nodrag) });
  }
  function paintRing() { const r = S.ring, p = RM() ? 0 : prog(r.sec); const rot = -p * 300 + r.drag; r.el.style.transform = `translateZ(${-r.rz * .35}px) rotateX(${-8 + p * 10}deg) rotateY(${rot}deg)` }

  function wireFollow() {
    let f = $('.follow'); if (!f) { f = document.createElement('div'); f.className = 'follow'; f.setAttribute('aria-hidden', 'true'); f.innerHTML = '<img alt="">'; document.body.appendChild(f) }
    const im = $('img', f);
    const move = e => { const li = e.target.closest('.date'); if (!li) { f.classList.remove('on'); return } if (im.getAttribute('src') !== li.dataset.photo) im.src = li.dataset.photo; f.classList.add('on'); f.style.transform = `translate3d(${e.clientX + 24}px,${e.clientY - 150}px,0) rotate(-4deg)` };
    const leave = () => f.classList.remove('on');
    S.follows.forEach(ul => { ul.addEventListener('pointermove', move); ul.addEventListener('pointerleave', leave) });
    cleanups.push(() => S && S.follows.forEach(ul => { ul.removeEventListener('pointermove', move); ul.removeEventListener('pointerleave', leave) }));
  }
  function wireTilt(el) {
    const mv = e => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) scale(1.02)` };
    const lv = () => { el.style.transform = '' };
    el.style.transition = 'transform .4s cubic-bezier(.23,1,.32,1)';
    el.addEventListener('pointermove', mv); el.addEventListener('pointerleave', lv);
    cleanups.push(() => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerleave', lv) });
  }

  function frame() {
    ticking = false; if (!S) return; const y = scrollY, rm = RM(), H = innerHeight;
    document.body.classList.toggle('over', !!S.hero && y < S.hero.offsetHeight * .55);
    if (S.heroName && !rm) S.heroName.style.transform = `translate3d(${(-y * .22).toFixed(1)}px,${(y * .12).toFixed(1)}px,0)`;

    if (S.pin) {
      const p = prog(S.pin.el), n = ROSTER.length, swapP = clamp(p / .86), i = Math.min(n - 1, Math.floor(swapP * n));
      if (i !== S.pin.i) { S.pin.imgs[S.pin.i].classList.remove('on'); S.pin.imgs[i].classList.add('on'); S.pin.i = i; const a = ROSTER[i];
        $('[data-pin-name]').textContent = a.name; $('[data-pin-role]').textContent = `${a.role}, ${a.from}`; S.pin.card.href = '#/a/' + a.id; $('[data-pin-count]').textContent = `${i + 1} of ${n}` }
      if (S.pin.word && !rm) S.pin.word.style.transform = `translate3d(${((.5 - p) * 6).toFixed(2)}%,0,0) scale(${(1 + p * .08).toFixed(3)})`;
      // the last stretch: the photos fan out behind the card in a curve
      const f = rm ? 0 : ease(clamp((p - .8) / .2)), w = innerWidth < 700 ? 36 : 60;
      S.pin.fan.forEach((im, k) => { const j = +im.style.getPropertyValue('--i'); im.style.opacity = f ? Math.min(1, f * 1.6) * (1 - Math.abs(j) * .06) : 0; im.style.transform = `translate3d(${(j * w * f).toFixed(1)}px,${(Math.abs(j) * 10 * f).toFixed(1)}px,${(-Math.abs(j) * 40 * f).toFixed(0)}px) rotate(${(j * 7 * f).toFixed(2)}deg) scale(${(.6 + .4 * f).toFixed(3)})` });
      if (!rm) S.pin.card.style.transform = `translate(-50%,-50%) scale(${(1 + f * .12).toFixed(3)})`;
    }

    if (S.clips && S.clips.length && !rm) S.clips.forEach((c, k) => {
      const r = c.getBoundingClientRect(), img = c.firstElementChild;
      if (k > 0) { const enter = clamp(1 - r.top / H); c.style.clipPath = `circle(${(enter * 150).toFixed(1)}% at 82% 86%)` }
      const sc = 1.12 - .12 * clamp(1 - r.top / H); img.style.transform = `scale(${sc.toFixed(3)}) translate3d(0,${(clamp(-r.top / H, 0, 1) * -6).toFixed(2)}%,0)`;
    });

    if (S.ring) paintRing();

    if (S.cut && !rm) { const p = prog(S.cut.el), z = 1 + Math.pow(clamp(p / .82), 2.6) * 40;
      S.cut.mask.style.transform = `scale(${Math.min(z, 22).toFixed(3)})`; S.cut.mask.style.visibility = z > 22 ? 'hidden' : '';
      S.cut.photo.style.transform = `scale(${(1.25 - .25 * clamp(p / .8)).toFixed(3)})`;
      const l = clamp((p - .55) / .25); S.cut.line.style.opacity = l; S.cut.line.style.transform = `translateY(${((1 - l) * 20).toFixed(1)}px)` }

    if (S.rows && S.rows.length && TOUCH()) { let best = null, bd = 1e9; for (const li of S.rows) { const r = li.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) continue; const d = Math.abs(r.top + r.height / 2 - H / 2); if (d < bd) { bd = d; best = li } } if (best && bd > H * .3) best = null; if (best !== S.near) { if (S.near) S.near.classList.remove('near'); if (best) best.classList.add('near'); S.near = best } }

    if (S.cards.length) { const on = S.cards.map(c => { const r = c.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - H / 2) < r.height * .45 }); S.cards.forEach((c, k) => { if (c.classList.contains('mid') !== on[k]) c.classList.toggle('mid', on[k]) }) }

    if (S.fest && !rm) { const r = S.fest.getBoundingClientRect(), p = clamp(1 - r.top / H, 0, 2); $$('.fest-pics img', S.fest).forEach((im, k) => { im.style.translate = `0 ${((1 - Math.min(1, p)) * (60 + k * 40)).toFixed(1)}px` }) }
    if (S.nextA && !rm) { const r = S.nextA.getBoundingClientRect(), p = clamp(1 - r.top / H); S.nextA.firstElementChild.style.translate = `0 ${((1 - p) * -40).toFixed(1)}px` }
    if (TOUCH() && S.tilts.length && !rm) S.tilts.forEach(el => { const r = el.getBoundingClientRect(), p = (r.top + r.height / 2 - H / 2) / H; el.firstElementChild.style.transform = `scale(1.1) translate3d(0,${(p * -6).toFixed(2)}%,0)` });
  }
  function onScroll() { if (ticking) return; ticking = true; requestAnimationFrame(frame) }
  addEventListener('scroll', onScroll, { passive: true });
  return { setup, teardown, resize, onScroll };
})();
