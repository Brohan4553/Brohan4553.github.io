/* Orvane account: a full page in the shop's own voice, Bodoni italic headings, black square buttons, refills up front. */
(() => {
  const sc = id => ALL.find(s => s.id === id);
  const ids = ['basalt', 'pollen', 'ember', 'drift', 'moss', 'garnet', 'onyx', 'vesper', 'tide'].filter(sc);
  const V = [['50 ml', SIZES[50][1]], ['Refill, 100 ml', SIZES.refill[1]], ['100 ml', SIZES[100][1]]];
  const items = ids.map((id, k) => { const s = sc(id), v = V[k % 3]; return { n: s.name, p: v[1], img: `img/${id}.webp`, v: v[0], href: '#/' + id } });
  window.ACCT = {
    id: 'orvane', name: 'Orvane', layout: 'page', cur: n => '$' + Math.round(n),
    cls: { pri: 'btn-x ac-dark', sec: 'btn-x' }, items, prefix: 'OV-', carrier: 'FedEx', trkPrefix: '77', etaDays: 3, returnDays: 30, pickFee: 6, exchange: false,
    dropWord: 'FedEx location', shopHref: '#basalt', agent: 'Camille', hours: 'Camille and the perfumers answer here, 10am to 7pm, Monday to Saturday.',
    words: { orders: 'Orders', order: 'Order', saved: 'Saved scents', item: 'scent', items: 'scents', shopWord: 'Find your scent', ordersEmpty: 'Nothing ordered yet' },
    reasons: ['Not for me on skin', 'Too strong', 'Too light', 'Leaked in the box', 'Arrived damaged', 'Changed my mind'],
    mount: { sel: '.top .top-end .cart-btn', where: 'beforebegin', cls: 'ac-ov-btn' },
    person: { first: 'Aurelie', last: 'Dubois', email: 'aurelie.dubois@mail.com', phone: '+1 415 555 0192',
      addrs: [{ name: 'Aurelie Dubois', line: '1870 Pacific Avenue, Unit 6', city: 'San Francisco, CA', post: '94109', phone: '+1 415 555 0192' }],
      cards: [{ brand: 'VISA', last4: '2290', exp: '07/29' }] },
    faq: [['Can I return a bottle I’ve opened?', 'Yes, within 30 days, as long as it’s at least half full. Perfume changes on skin, so try it for a week before you decide.'], ['How do refills work?', 'A refill is 100 ml in a pouch for $120. Unscrew the cap of your 50 or 100 ml bottle and pour; the funnel is in the box.'], ['Can I send one as a present?', 'Tick “It’s a present” at checkout. We leave out the price and add a handwritten card.']],
    extra: {
      title: 'Your scent',
      tile: u => (u.extra.sig ? sc(u.extra.sig).name + ', refill due ' + new Date(u.extra.due).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'Find yours in 4 questions'),
      view: (u, h) => { const s = u.extra.sig && sc(u.extra.sig); return s ? `${h.head('Your scent', 'Worn most, from what you’ve ordered.')}<div class="ac-card ac-ov-sig"><img class="ac-th lg" src="img/${s.id}.webp" alt=""><span><b>${h.esc(s.name)}</b><small>${h.esc(s.kind)}</small><small>${h.esc(s.line)}</small></span></div><div class="ac-card ac-sum"><div><span>Bottle</span><b>50 ml, bought ${new Date(u.extra.got).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</b></div><div><span>At two sprays a day, runs out around</span><b>${new Date(u.extra.due).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</b></div></div><label class="ac-tg"><span><b>Remind me a week before</b><small>One email, with a link straight to the refill</small></span><input type="checkbox" role="switch" data-ac="ovrem" ${u.extra.rem ? 'checked' : ''}><i></i></label><a class="${h.pri} ac-wide" href="#/${s.id}" data-ac="close">Order a refill, $120</a>` : `${h.head('Your scent')}<div class="ac-empty"><b>No scent yet</b><p>Answer four questions and we’ll suggest two to try.</p><a class="${h.pri}" href="#find" data-ac="close">Find yours</a></div>` },
      click: (a, t, u, k) => { if (a === 'ovrem') { u.extra.rem = !u.extra.rem; k.save(); k.toast(u.extra.rem ? 'We’ll remind you' : 'Reminder off') } }
    },
    extraSeed: { sig: 'basalt', got: Date.now() - 200 * 864e5, due: Date.now() + 40 * 864e5, rem: true }
  };
})();
