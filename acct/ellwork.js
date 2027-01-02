/* Ellwork account: a full page in the archive's own type, tape yellow for what needs you, one-off pieces so no "buy again". */
(() => {
  const by = id => PIECES.find(p => p.id === id), lab = id => (LABELS.find(l => l.id === id) || {}).name || '';
  const pick = ['p03', 'p00', 'p29', 'p52', 'p05', 'p30', 'p01', 'p23', 'p44'];
  const items = pick.map(by).filter(Boolean).map(p => ({ n: p.name, p: p.price, img: `img/${p.id}-s.webp`, v: `${lab(p.label)}, size ${p.size}`.replace('size One size', 'one size') }));
  items.slice(6).forEach((it, k) => it.href = '#/p/' + pick[6 + k]);
  window.ACCT = {
    id: 'ellwork', name: 'Ellwork', layout: 'page', cur: n => '$' + Math.round(n).toLocaleString('en-US'),
    cls: { pri: 'btn', sec: 'btn ghost' }, items, prefix: 'EW-', carrier: 'UPS', trkPrefix: '1Z', etaDays: 4, returnDays: 14, pickFee: 8, exchange: false,
    dropWord: 'UPS Access Point', shopHref: '#/shop', agent: 'Nadia', hours: 'Nadia measures every piece and answers here, Monday to Saturday, 9am to 6pm.',
    words: { orders: 'Orders', order: 'Order', saved: 'Watching', item: 'piece', items: 'pieces', shopWord: 'Browse the archive', ordersEmpty: 'Nothing bought yet' },
    signinHead: 'Sign in to Ellwork',
    mount: { sel: '.top .tools .bag-btn', where: 'beforebegin', cls: 'tool' },
    person: { first: 'Theo', last: 'Marchetti', email: 'theo.marchetti@mail.com', phone: '+1 917 555 0148',
      addrs: [{ name: 'Theo Marchetti', line: '211 Kent Avenue, Apt 4B', city: 'Brooklyn, NY', post: '11249', phone: '+1 917 555 0148' }],
      cards: [{ brand: 'AMEX', last4: '1006', exp: '11/28' }] },
    reasons: ['Chest too tight', 'Chest too loose', 'Length not right', 'Sleeves not right', 'A mark we didn’t list', 'Changed my mind'],
    faq: [['Why can’t I swap for another size?', 'Every piece is one of a kind, so there is no other size to send. Return it within 14 days and we refund you, then check Your fit to find the next one that measures right.'], ['What if there’s a mark you didn’t list?', 'Send a photo in a message here. If we missed it, the return is free and we refund the shipping both ways.'], ['How are pieces measured?', 'Flat, by hand, chest armpit to armpit doubled, length from the base of the collar. The numbers on each page are the piece itself, not the label size.']],
    extra: {
      title: 'Your fit',
      tile: () => 'Measurements you compare against',
      view: (u, h) => `${h.head('Your fit', 'Measure a jacket you already love, and every piece shows how it compares.')}<div class="ac-card"><p class="ac-mu">Chest, length, shoulder and sleeve are saved in this browser and used on every piece page.</p></div><a class="${h.pri} ac-wide" href="#/fit" data-ac="close">Open Your fit</a>`
    }
  };
})();
