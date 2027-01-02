/* Section motion: each section named in data-fx gets its own entrance when it scrolls into view.
   Uses translate/scale/rotate/clip-path (not transform), so it layers over a project's own motion.
   Re-scans when an app re-renders a view. Reduced motion: a short fade only. */
(() => {
  const me = document.currentScript;
  let map = {};
  try { map = JSON.parse(me.dataset.fx || '{}'); } catch (e) { return; }
  const E = 'cubic-bezier(.23,1,.32,1)';
  const st = document.createElement('style');
  st.textContent = `
.sm-pre{opacity:0}
.sm-in{animation-duration:.8s;animation-timing-function:${E};animation-fill-mode:both}
.sm-rise.sm-in{animation-name:sm-rise}@keyframes sm-rise{from{opacity:0;translate:0 28px}to{opacity:1;translate:0 0}}
.sm-wipe.sm-in{animation-name:sm-wipe;animation-duration:.9s}@keyframes sm-wipe{from{opacity:1;clip-path:inset(0 100% 0 0 round 16px)}to{opacity:1;clip-path:inset(0 0 0 0 round 0)}}
.sm-curtain.sm-in{animation-name:sm-curtain;animation-duration:.9s}@keyframes sm-curtain{from{opacity:1;clip-path:inset(0 0 100% 0)}to{opacity:1;clip-path:inset(0 0 0 0)}}
.sm-iris.sm-in{animation-name:sm-iris;animation-duration:1s}@keyframes sm-iris{from{opacity:.2;clip-path:inset(10% 8% round 28px);scale:.97}to{opacity:1;clip-path:inset(0 0 round 0);scale:1}}
.sm-tilt.sm-in{animation-name:sm-tilt}@keyframes sm-tilt{from{opacity:0;rotate:-2deg;translate:0 26px}to{opacity:1;rotate:0deg;translate:0 0}}
.sm-focus.sm-in{animation-name:sm-focus}@keyframes sm-focus{from{opacity:0;filter:blur(6px);scale:1.03}to{opacity:1;filter:blur(0);scale:1}}
.sm-slide.sm-in{animation-name:sm-slide}@keyframes sm-slide{from{opacity:0;translate:-36px 0}to{opacity:1;translate:0 0}}
.sm-stagger.sm-pre,.sm-sweep.sm-pre,.sm-pop.sm-pre{opacity:1}
.sm-stagger.sm-pre>*,.sm-sweep.sm-pre>*,.sm-pop.sm-pre>*{opacity:0}
.sm-stagger.sm-in>*,.sm-sweep.sm-in>*,.sm-pop.sm-in>*{animation:.7s ${E} both;animation-delay:calc(var(--smi,0)*70ms)}
.sm-stagger.sm-in>*{animation-name:sm-rise}
.sm-sweep.sm-in>*{animation-name:sm-sw}@keyframes sm-sw{from{opacity:0;translate:32px 0}to{opacity:1;translate:0 0}}
.sm-pop.sm-in>*{animation-name:sm-pop;animation-timing-function:cubic-bezier(.34,1.4,.64,1)}@keyframes sm-pop{from{opacity:0;scale:.9}to{opacity:1;scale:1}}
@media (prefers-reduced-motion:reduce){.sm-in,.sm-in>*{animation:sm-fade .3s ease both!important;animation-delay:0s!important}@keyframes sm-fade{from{opacity:0}to{opacity:1}}}`;
  document.head.appendChild(st);
  const seen = new WeakSet(), keys = new Set();
  const done = el => setTimeout(() => el.classList.remove('sm-in', 'sm-' + el.dataset.smfx), 2000);
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; io.unobserve(el);
    el.classList.remove('sm-pre'); el.classList.add('sm-in'); done(el);
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  const scan = () => {
    for (const [sel, fx] of Object.entries(map)) {
      document.querySelectorAll(sel).forEach(el => {
        if (seen.has(el)) return; seen.add(el);
        const key = sel + '|' + (el.textContent || '').replace(/\s+/g, ' ').slice(0, 60);
        if (keys.has(key)) return; keys.add(key);
        [...el.children].forEach((c, i) => c.style.setProperty('--smi', Math.min(i, 10)));
        el.dataset.smfx = fx; el.classList.add('sm-' + fx, 'sm-pre');
        io.observe(el);
        setTimeout(() => { if (el.classList.contains('sm-pre')) { const r = el.getBoundingClientRect(); if (r.width && r.top < innerHeight && r.bottom > 0) { io.unobserve(el); el.classList.remove('sm-pre'); el.classList.add('sm-in'); done(el); } } }, 2500);
      });
    }
  };
  let q = 0;
  const kick = () => { if (!q) q = requestAnimationFrame(() => { q = 0; scan(); }); };
  const go = () => { scan(); new MutationObserver(kick).observe(document.body, { childList: true, subtree: true }); };
  document.body ? go() : document.addEventListener('DOMContentLoaded', go);
})();
