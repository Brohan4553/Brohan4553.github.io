/* Halfsun account: tickets stay on their own page; the account adds followed artists, payment, help and details, in the label's night blue. */
(() => {
  const img = n => `img/${n}-s.webp`;
  const items = ARTISTS.slice(0, 9).map(a => ({ n: a.name, p: 0, img: img(a.photos[0]), v: a.role, href: '#/a/' + a.id }));
  const tickets = () => { try { const k = Object.keys(localStorage).find(k => /halfsun/i.test(k)); const s = k ? JSON.parse(localStorage.getItem(k)) : {}; return (s.tickets || s.orders || []).length } catch (e) { return 0 } };
  window.ACCT = {
    id: 'halfsun', name: 'Halfsun', layout: 'page', noOrders: true, cur: n => '€' + Math.round(n),
    cls: { pri: 'btn', sec: 'btn ghost' }, items, prefix: 'HS-', carrier: '', trkPrefix: '', shopHref: '#/tour', agent: 'Mara',
    hours: 'Mara from the box office answers here, every day from noon until doors.',
    words: { saved: 'Following', item: 'artist', items: 'artists', shopWord: 'See every date' },
    signinHead: 'Sign in to Halfsun',
    mount: { sel: '.top .tools .menu-btn', where: 'beforebegin', cls: 'tool' },
    person: { first: 'Lena', last: 'Sørensen', email: 'lena.sorensen@mail.com', phone: '+357 99 418 220',
      addrs: [{ name: 'Lena Sørensen', line: 'Agiou Andreou 112', city: 'Limassol', post: '3036', phone: '+357 99 418 220' }],
      cards: [{ brand: 'VISA', last4: '7781', exp: '05/29' }] },
    faq: [['I can’t go any more. What now?', 'Open the ticket in Your tickets and tap “Send to a friend”, or put it back on sale at face value. You get the money when someone buys it.'], ['Where is my ticket?', 'In Your tickets, on this device and in your email. The entry code works on your phone screen, no printing.'], ['Is there step-free access?', 'Every venue page lists its entrance, lifts and the seats with the most room. Message us and we’ll hold the right seat for you.']],
    extra: {
      title: 'Your tickets',
      tile: () => { const n = tickets(); return n ? `${n} ${n === 1 ? 'show' : 'shows'} coming up` : 'Entry codes and transfers' },
      view: (u, h) => `${h.head('Your tickets', 'Entry codes, seat changes and sending a ticket to a friend all live on the tickets page.')}<a class="${h.pri} ac-wide" href="#/tickets" data-ac="close">Open Your tickets</a><a class="${h.sec} ac-wide" href="#/tour" data-ac="close">Find another show</a>`
    }
  };
  window.ACCT.person.saved = [0, 1, 2];
})();
