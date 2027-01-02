/* Ostrey account: warm brown side drawer, Newsreader italic headings, silver hairlines; care dates stay on the pieces page. */
(() => {
  const by = id => P.find(p => p.id === id);
  const ids = P.slice(0, 12).map(p => p.id);
  const items = ids.slice(0, 9).map(id => { const p = by(id); return { n: p.n, p: p.p, get img() { return (typeof IMG !== 'undefined' && IMG[p.i]) || '' }, v: p.m || p.size || '', href: '#product-' + id } });
  window.ACCT = {
    id: 'ostrey', name: 'Ostrey', layout: 'drawer', cur: n => '$' + (n % 1 ? n.toFixed(2) : n),
    cls: { pri: 'btn', sec: 'btn ghost-l' }, items, prefix: 'OS-', carrier: 'UPS', trkPrefix: '1Z', etaDays: 5, returnDays: 60, pickFee: 7, exchange: false,
    dropWord: 'UPS Access Point', shopHref: '#shop', agent: 'Hamza', hours: 'Hamza and the team in Sialkot reply within a day, Monday to Saturday.',
    words: { orders: 'Orders', order: 'Order', saved: 'Saved pieces', item: 'piece', items: 'pieces', shopWord: 'Browse the shop', ordersEmpty: 'Nothing ordered yet' },
    reasons: ['Not the size I expected', 'Colour not as pictured', 'Arrived chipped or dented', 'A part is missing', 'Changed my mind'],
    mount: { sel: '#top .tools-r #cartb', where: 'beforebegin', cls: 'ic' },
    person: { first: 'Maya', last: 'Lindqvist', email: 'maya.lindqvist@mail.com', phone: '+1 503 555 0133',
      addrs: [{ name: 'Maya Lindqvist', line: '2210 SE Belmont Street', city: 'Portland, OR', post: '97214', phone: '+1 503 555 0133' }],
      cards: [{ brand: 'MC', last4: '5521', exp: '10/28' }] },
    faq: [['Can I return something I’ve used?', 'Yes, for 60 days, even after cooking with it. Start a return from the order and show the code at a UPS Access Point.'], ['Something arrived broken', 'Send a photo in a message here and we post a replacement the same day. You don’t need to send the broken one back.'], ['Do you sell spare parts?', 'Lids, handles, gaskets and filters for every piece we make, on the spare parts page.']],
    extra: {
      title: 'Your pieces and care',
      tile: () => 'Oiling and descaling dates',
      view: (u, h) => `${h.head('Your pieces and care', 'Each piece you own, with the next time it needs oil, a descale or a new gasket.')}<a class="${h.pri} ac-wide" href="#account" data-ac="close">See care dates</a><a class="${h.sec} ac-wide" href="#parts" data-ac="close">Spare parts</a>`
    }
  };
})();
