// Inline icon sprite (no external fonts) + optional CountUp demo (React Bits-style idea; needs reanimated in RN).
const P={
home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
chat:'<path d="M21 12a8 8 0 01-11.6 7.1L3 21l1.9-5.6A8 8 0 1121 12z"/>',
cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>',
down:'<path d="M6 9l6 6 6-6"/>',
left:'<path d="M15 5l-7 7 7 7"/>',
right:'<path d="M9 5l7 7-7 7"/>',
check:'<path d="M5 12l5 5 9-10"/>',
ok:'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
car:'<path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v3H3z"/><circle cx="8" cy="16" r="0.5"/><circle cx="16" cy="16" r="0.5"/>',
wallet:'<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M16 15h2"/>',
card:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
alert:'<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5"/>',
pin:'<path d="M12 21s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
plus:'<path d="M12 5v14M5 12h14"/>'};
document.querySelectorAll('[data-i]').forEach(e=>{e.outerHTML='<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+P[e.dataset.i]+'</svg>'});
document.querySelectorAll('[data-count]').forEach(el=>{
  const to=+el.dataset.count,pre=el.dataset.pre||'';
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){el.textContent=pre+to;return}
  const t0=performance.now(),d=700;
  (function f(t){const p=Math.min(1,(t-t0)/d),e=1-Math.pow(1-p,3);el.textContent=pre+Math.round(to*e);if(p<1)requestAnimationFrame(f)})(t0);
});
