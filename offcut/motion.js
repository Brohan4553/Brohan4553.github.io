/* motion pass (1 Jan): plays the entrance only when the screen changes, never on in-page updates */
(() => { const H = document.documentElement; if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; let t;
  const go = () => { H.classList.remove('mx-in'); requestAnimationFrame(() => requestAnimationFrame(() => { H.classList.add('mx-in'); clearTimeout(t); t = setTimeout(() => H.classList.remove('mx-in'), 1400) })) };
  addEventListener('hashchange', go); addEventListener('load', go) })();
