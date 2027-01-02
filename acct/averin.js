/* Averin account: frosted dialog in petrol and mist, copper buttons like the clinic site; glasses and drops orders plus visits and prescriptions. */
(() => {
  const shop = id => `img/shop/${id}.webp`;
  const fr = FRAMES.filter(f => ['quay', 'sable', 'inkwell', 'wren', 'mast', 'ledger'].includes(f.id));
  const items = [...fr.map(f => ({ n: `${f.n} glasses`, p: f.p, img: shop(f.id), v: f.t, href: '#/glasses' })), ...DROPS.slice(0, 3).map(d => ({ n: d.n, p: d.p, img: shop('drops'), v: d.s, href: '#/drops' }))];
  window.ACCT = {
    id: 'averin', name: 'Averin', layout: 'dialog', cur: n => '$' + n,
    cls: { pri: 'cta', sec: 'cta ac-av-ghost' }, items, prefix: 'AV-', carrier: 'USPS', trkPrefix: '94', etaDays: 6, returnDays: 30, pickFee: 5, exchange: false,
    dropWord: 'post office', shopHref: '#/glasses', agent: 'Dr Marsh’s team', hours: 'The clinic team answers here, 9am to 6pm. If your eye hurts or your sight changes suddenly, call us instead.',
    words: { orders: 'Orders', order: 'Order', saved: 'Saved frames', item: 'item', items: 'items', shopWord: 'See glasses', ordersEmpty: 'No orders yet' },
    reasons: ['The frame doesn’t fit', 'Lenses don’t feel right', 'Arrived damaged', 'Ordered the wrong one', 'Changed my mind'],
    mount: { sel: '.top .top-end .head-book', where: 'beforebegin', cls: 'glass ac-av-btn' },
    person: { first: 'Ruth', last: 'Adeyemi', email: 'ruth.adeyemi@mail.com', phone: '+1 312 555 0176',
      addrs: [{ name: 'Ruth Adeyemi', line: '1450 N Dearborn Street, Apt 9', city: 'Chicago, IL', post: '60610', phone: '+1 312 555 0176' }],
      cards: [{ brand: 'VISA', last4: '8834', exp: '12/27' }] },
    faq: [['My new glasses feel strange', 'Give them a week, that’s normal with a new prescription. If they still feel wrong, message us and we check them for free.'], ['Can I use my prescription somewhere else?', 'Yes, it’s yours. Download it from Visits and prescriptions.'], ['When should I come back?', 'Every two years, or every year if you wear contact lenses or are over 60.']],
    extra: {
      title: 'Visits and prescriptions',
      tile: u => 'Next check due ' + new Date(u.extra.next).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
      view: (u, h) => `${h.head('Visits and prescriptions')}<div class="ac-card"><small class="ac-mu">Last visit</small><b>Full eye exam with Dr Okafor</b><small class="ac-mu">${new Date(u.extra.last).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</small></div><div class="ac-card"><b>Your prescription</b><table class="ac-rx"><thead><tr><th></th><th>Sphere</th><th>Cylinder</th><th>Axis</th></tr></thead><tbody><tr><th>Right</th><td>−1.75</td><td>−0.50</td><td>180</td></tr><tr><th>Left</th><td>−2.00</td><td>−0.25</td><td>170</td></tr></tbody></table><small class="ac-mu">Valid until ${new Date(u.extra.last + 730 * 864e5).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}. Use it for glasses here or anywhere else.</small></div>${h.btn('Book your next visit', 'avbook', h.pri + ' ac-wide')}`,
      click: (a) => { if (a === 'avbook') { Acct.close(); setTimeout(() => document.querySelector('[data-book]')?.click(), 320) } }
    },
    extraSeed: { last: Date.now() - 410 * 864e5, next: Date.now() + 320 * 864e5 }
  };
})();
