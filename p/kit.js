// Shared by every prototype: hash routing, saved state and the grey "structure view".
// No look lives here; each product brings its own CSS.
const Kit = (() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  let V = {}, M = {}, key = 'kit', root, start = 'home', titles = {}, cur = '';
  const S = {};
  const save = () => { try { sessionStorage.setItem(key, JSON.stringify(S)) } catch (e) { } };
  const load = d => { Object.assign(S, d); try { Object.assign(S, JSON.parse(sessionStorage.getItem(key) || '{}')) } catch (e) { } };
  const parse = () => { const [h, ...fl] = decodeURIComponent(location.hash.slice(1)).split('!'); const wire = fl.includes('w'), alt = fl.includes('a'); document.documentElement.classList.toggle('alt', alt); const [k, ...a] = h.split('/'); return { k: V[k] ? k : start, a: a.join('/'), wire, fl } };
  const wireOn = on => {
    document.documentElement.classList.toggle('wire', on);
    if (on && !$('#kit-wire')) document.head.insertAdjacentHTML('beforeend', `<link id="kit-wire" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Flow+Block&display=block"><style>
html.wire *{font-family:'Flow Block',sans-serif!important;color:#a9a9a9!important;text-shadow:none!important;box-shadow:none!important;background-image:none!important;border-color:#d4d4d4!important;transition:none!important;animation:none!important}
html.wire body,html.wire body *{background-color:transparent!important}html.wire body{background:#f4f4f4!important}
html.wire img,html.wire video,html.wire picture,html.wire canvas{opacity:0!important}
html.wire [data-ph],html.wire .ph{background:#e3e3e3!important;outline:1px solid #d0d0d0}
html.wire button,html.wire .bt,html.wire input,html.wire select,html.wire textarea{outline:1.5px solid #c4c4c4!important}
html.wire svg *{stroke:#c4c4c4!important;fill:none!important}</style>`);
  };
  let seq = 0;
  const paint = (instant) => {
    const { k, a, wire } = parse(); wireOn(wire);
    const same = cur === k + '/' + a; cur = k + '/' + a;
    const html = V[k](a);
    const swap = () => { root.innerHTML = html; if (!same) root.scrollTo?.(0, 0), scrollTo(0, 0); document.title = (titles[k] ? titles[k] + ' – ' : '') + Kit.name; M[k]?.(a, root); root.dataset.view = k; };
    const my = ++seq;
    if (instant || same || matchMedia('(prefers-reduced-motion: reduce)').matches || !root.animate) return swap();
    let done = false; const fin = () => { if (done || my !== seq) return; done = true; swap(); root.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }) };
    root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, easing: 'ease-in' }).finished.then(fin, fin); setTimeout(fin, 200);
  };
  const go = h => { const f = parse().fl; location.hash = h + (f.length ? '!' + f.join('!') : '') };
  const set = (o, re = true) => { Object.assign(S, o); save(); if (re) paint(true) };
  const init = o => {
    ({ views: V, mount: M = {}, key = 'kit', start = 'home', titles = {} } = o); Kit.name = o.name || '';
    root = o.root || $('#app'); load(o.state || {});
    addEventListener('hashchange', () => paint());
    document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); go(g.dataset.go) } });
    paint(true);
  };
  const toast = (t, ms = 2400) => { let el = $('#kit-toast'); if (!el) { el = document.createElement('div'); el.id = 'kit-toast'; el.setAttribute('role', 'status'); document.body.append(el) } el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), ms) };
  return { init, go, set, S, save, paint, $, $$, esc, toast, get view() { return parse().k } };
})();
