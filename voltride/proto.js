/* Portfolio copy of the Voltride redesign, turned into a clickable prototype (1 Jan 2027).
   Shows only the improved screens and links them: Home, Station, Book a bay, Pay, Bookings. The original in C:\voltride-expo is untouched. */
(() => {
  const H = document.documentElement, page = location.pathname.split('/').pop() || 'home.html';
  H.classList.add('proto');
  const SCREENS = [['home.html', 'Home'], ['station.html', 'Station'], ['booking-clock.html', 'Book a bay'], ['payment.html', 'Pay'], ['bookings.html', 'Bookings']];
  const go = u => { H.classList.add('leave'); setTimeout(() => location.href = u, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180) };
  const bar = document.createElement('nav'); bar.className = 'pbar'; bar.setAttribute('aria-label', 'Prototype screens');
  bar.innerHTML = `<b>Voltride</b><span>${SCREENS.map(([u, t]) => `<a href="${u}"${u === page ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</span>`;
  const link = (el, u) => { if (!el) return; el.setAttribute('role', 'link'); el.tabIndex = 0; el.style.cursor = 'pointer'; el.addEventListener('click', () => go(u)); el.addEventListener('keydown', e => e.key === 'Enter' && go(u)) };
  if (page === 'booking-clock.html') {
    H.classList.add('clock'); H.append(bar);
    const g = document.getElementById('go'), o = g && g.onclick; if (g) g.onclick = e => { o && o(e); setTimeout(() => go('payment.html?paid=1'), 1100) };
    return;
  }
  const f = document.querySelector('.frame.after'); if (!f) return;
  const stage = document.createElement('main'); stage.className = 'stage'; stage.append(f);
  document.body.innerHTML = ''; document.body.append(bar, stage);
  f.querySelectorAll('.st-row').forEach(r => link(r, 'station.html'));
  f.querySelectorAll('.back').forEach(b => link(b, history.length > 1 ? 'javascript:history.back()' : 'home.html'));
  const nav = f.querySelectorAll('.bnav > div'); [['home.html', 0], ['home.html', 1], ['bookings.html', 3]].forEach(([u, i]) => link(nav[i], u));
  const btn = f.querySelector('.btn');
  if (page === 'station.html') link(btn, 'booking-clock.html');
  if (page === 'payment.html') {
    link(btn, 'bookings.html?new=1');
    const opts = f.querySelectorAll('.opt'); opts.forEach(r => { r.style.cursor = 'pointer'; r.addEventListener('click', () => { opts.forEach(x => x.classList.remove('on')); r.classList.add('on') }) });
    f.querySelector('.err, .error, [class*="fail"]')?.classList.add('hide-err');
  }
  if (page === 'bookings.html' && location.search.includes('new')) {
    const t = document.createElement('div'); t.className = 'ptoast'; t.setAttribute('role', 'status'); t.textContent = 'Booked and paid. It is now under Upcoming.'; f.querySelector('.screen').append(t);
    setTimeout(() => t.classList.add('on'), 250); setTimeout(() => t.classList.remove('on'), 4200);
  }
})();
