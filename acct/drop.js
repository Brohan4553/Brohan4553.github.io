/* Drop account: cobalt tracking on white, Drop's own buttons, a side drawer like the bag. */
(() => {
  const by = id => PRODUCTS.find(p => p.id === id);
  const pick = ['signal', 'fleece', 'knit', 'yolk', 'eight', 'pool', 'gloss', 'palm', 'field'];
  const items = pick.map(by).filter(Boolean).map(p => ({ n: p.n, p: p.price, img: `img/${p.sm || p.img}.webp`, v: p.kind === 'letters' ? 'Size M' : p.sizes.length > 1 ? 'Size ' + p.sizes[Math.min(1, p.sizes.length - 1)][0] : p.sizes[0][0], href: '#/p/' + p.id }));
  const ds = () => { try { return JSON.parse(localStorage.getItem('drop-store-2')) || {} } catch (e) { return {} } };
  window.ACCT = {
    id: 'drop', name: 'Drop', layout: 'drawer', cur: n => '€' + (Math.round(n * 100) / 100).toLocaleString('en-IE', { minimumFractionDigits: n % 1 ? 2 : 0 }),
    cls: { pri: 'btn pr', sec: 'btn' }, items, prefix: 'DR-', carrier: 'DPD', trkPrefix: '05', etaDays: 3, returnDays: 30, pickFee: 4,
    dropWord: 'DPD Pickup point', shopHref: '#/', agent: 'Ines', hours: 'Ines and the team reply within 2 hours, 8am to 10pm every day.',
    words: { orders: 'Orders', order: 'Order', saved: 'Saved', item: 'piece', items: 'pieces', shopWord: 'Shop new in', ordersEmpty: 'No orders yet' },
    mount: { sel: '.hd .tools [data-bag-open]', where: 'beforebegin', cls: 'tl' },
    openers: [['.hd .tools a[href="#/orders"]', 'orders']],
    person: { first: 'Sara', last: 'Keller', email: 'sara.keller@mail.com', phone: '+353 87 214 5530',
      addrs: [{ name: 'Sara Keller', line: '14 Harcourt Terrace, Apt 3', city: 'Dublin', post: 'D02 X285', phone: '+353 87 214 5530' }, { name: 'Sara Keller, c/o Lumen Studio', line: '2 Windmill Lane', city: 'Dublin', post: 'D02 F206', phone: '' }],
      cards: [{ brand: 'VISA', last4: '4417', exp: '09/28' }, { brand: 'MC', last4: '0932', exp: '02/27' }] },
    reasons: ['Too small', 'Too big', 'Sleeves or legs too long', 'Colour not as pictured', 'Arrived damaged', 'Changed my mind'],
    faq: [['How do size swaps work?', 'Start a return, choose “Swap for another size” and we send the new size the same day. Send the first one back within 14 days, free.'], ['When will my order arrive?', 'Ireland in 1 to 2 working days, the rest of the EU in 2 to 4. The order page shows the courier and the expected day.'], ['Can I change my order?', 'Until it’s packed you can change the address or cancel from the order page. After that, message us and we’ll ask DPD to redirect it.'], ['How long do refunds take?', '3 to 5 days after the parcel reaches us. Store credit is ready as soon as the courier scans it.']],
    ext: () => (ds().orders || []).map(o => {
      const its = o.items.map(l => { const p = by(l.id); if (!p) return null; let i = items.findIndex(x => x.n === p.n); if (i < 0) { items.push({ n: p.n, p: p.price, img: `img/${p.sm || p.img}.webp`, v: '', href: '#/p/' + p.id }); i = items.length - 1 } return { i, q: l.q || 1, v: l.size ? 'Size ' + l.size : '' } }).filter(Boolean);
      return { no: 'DR-' + o.id, t: o.at, st: ['processing', 'processing', 'shipped', 'out', 'delivered'][o.step || 0] || 'processing', items: its, fee: o.del || 0, addr: 0, card: 0, carrier: 'DPD', trk: '05' + String(o.at).slice(-8) };
    }).filter(o => o.items.length),
    extra: {
      title: 'Your sizes',
      tile: () => { const p = ds().profile || {}; return p.size ? `Usually ${p.size}${p.shoe ? ', shoes ' + p.shoe : ''}` : 'Not set yet' },
      view: (u, h) => { const p = ds().profile || {}; return `${h.head('Your sizes', 'Drop uses these to tell you which size to take on every piece.')}<div class="ac-card ac-sum"><div><span>Clothes</span><b>${h.esc(p.size || 'Not set')}</b></div><div><span>Fit you like</span><b>${h.esc({ slim: 'Close to the body', regular: 'True to size', relaxed: 'A little loose' }[p.pref] || 'True to size')}</b></div><div><span>Shoes</span><b>${h.esc(p.shoe || 'Not set')}</b></div></div><a class="${h.pri} ac-wide" href="#/fit" data-ac="close">${p.size ? 'Change your sizes' : 'Set your sizes'}</a><p class="ac-fine">Sizes you set are used on every product page and in size swaps.</p>` }
    }
  };
})();
