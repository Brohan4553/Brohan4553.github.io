/* One matching way back to the portfolio, on every project. A small tab on the left edge: out of the way of headers, carts and bottom bars. */
(() => {
  if (window.top !== window.self || document.getElementById('bk-tab')) return;
  const st = document.createElement('style');
  st.textContent = `
#bk-tab{position:fixed;left:0;top:50%;z-index:2147483000;display:flex;align-items:center;gap:8px;height:40px;padding:0 12px 0 10px;border-radius:0 12px 12px 0;
background:rgba(18,20,24,.82);color:#fff;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 10px 24px -12px rgba(0,0,0,.5),inset 0 0 0 1px rgba(255,255,255,.12);
font:600 13px/1 system-ui,-apple-system,'Segoe UI',sans-serif;letter-spacing:0;text-decoration:none;transform:translate(-4px,-50%);transition:transform .2s cubic-bezier(.23,1,.32,1),background .2s}
#bk-tab svg{width:16px;height:16px;flex:none}
#bk-tab span{max-width:0;overflow:hidden;white-space:nowrap;opacity:0;transition:max-width .25s cubic-bezier(.23,1,.32,1),opacity .2s}
#bk-tab:focus-visible{outline:2px solid #6ea8ff;outline-offset:2px}
#bk-tab:focus-visible span{max-width:80px;opacity:1}
@media (hover:hover) and (pointer:fine){#bk-tab:hover{transform:translate(0,-50%);background:rgba(18,20,24,.95)}#bk-tab:hover span{max-width:80px;opacity:1}}
@media (min-width:1100px){#bk-tab{top:auto;bottom:20px;left:20px;border-radius:12px;transform:none}#bk-tab span{max-width:80px;opacity:1}#bk-tab:hover{transform:translateY(-2px)}}
@media (max-width:699px){#bk-tab{width:14px;height:52px;padding:0;justify-content:center;border-radius:0 10px 10px 0;transform:translateY(-50%)}#bk-tab svg,#bk-tab span{display:none}#bk-tab::after{content:"";width:3px;height:22px;border-radius:2px;background:rgba(255,255,255,.75)}#bk-tab::before{content:"";position:absolute;inset:-8px -10px -8px 0}}
@media (prefers-reduced-motion:reduce){#bk-tab,#bk-tab span{transition:none}}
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
