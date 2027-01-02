/* One matching way back to the portfolio, on every project: a slim handle on the left edge at every width, opening to "All work" on hover or focus, so it never sits on content. */
(() => {
  if (window.top !== window.self || document.getElementById('bk-tab')) return;
  const st = document.createElement('style');
  st.textContent = `
#bk-tab{position:fixed;left:0;top:50%;z-index:2147483000;display:flex;align-items:center;gap:8px;height:52px;width:14px;padding:0;overflow:hidden;border-radius:0 10px 10px 0;
background:rgba(18,20,24,.84);color:#fff;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 10px 24px -12px rgba(0,0,0,.5),inset 0 0 0 1px rgba(255,255,255,.14);
font:600 13px/1 system-ui,-apple-system,'Segoe UI',sans-serif;letter-spacing:0;text-decoration:none;transform:translateY(-50%);transition:width .24s cubic-bezier(.23,1,.32,1),background .2s}
#bk-tab::after{content:"";position:absolute;left:5px;top:15px;width:3px;height:22px;border-radius:2px;background:rgba(255,255,255,.78);transition:opacity .15s}
#bk-tab::before{content:"";position:absolute;inset:-8px -12px -8px 0}
#bk-tab svg{width:16px;height:16px;flex:none;margin-left:12px;opacity:0;transition:opacity .18s}
#bk-tab span{white-space:nowrap;opacity:0;transition:opacity .18s}
#bk-tab:focus-visible{outline:2px solid #6ea8ff;outline-offset:2px}
#bk-tab:focus-visible,#bk-tab.op{width:118px;background:rgba(18,20,24,.96)}
#bk-tab:focus-visible::after,#bk-tab.op::after{opacity:0}
#bk-tab:focus-visible svg,#bk-tab:focus-visible span,#bk-tab.op svg,#bk-tab.op span{opacity:1}
@media (hover:hover) and (pointer:fine){#bk-tab:hover{width:118px;background:rgba(18,20,24,.96)}#bk-tab:hover::after{opacity:0}#bk-tab:hover svg,#bk-tab:hover span{opacity:1}}
@media (prefers-reduced-motion:reduce){#bk-tab,#bk-tab svg,#bk-tab span{transition:none}}
@media print{#bk-tab{display:none}}`;
  const a = document.createElement('a');
  a.id = 'bk-tab';
  a.href = '/';
  a.setAttribute('aria-label', 'All work, back to the portfolio');
  a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/></svg><span>All work</span>';
  const add = () => document.body.appendChild(a);
  document.head.appendChild(st);
  document.body ? add() : document.addEventListener('DOMContentLoaded', add);
})();
