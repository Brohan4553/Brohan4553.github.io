/* Tendwell: a site editor for small shops. The shop being edited, Wren Street Flowers, is made up. */
'use strict';

/* the photo library: file name, what it shows (alt text). Two have no alt text yet, so the publish check has something real to catch. */
const MEDIA = [
  { id: 'night', alt: 'The shop at night, lit from inside, flowers on the pavement' },
  { id: 'front', alt: 'The green shopfront with buckets of flowers by the door' },
  { id: 'inside', alt: 'Inside the shop, shelves of cut flowers under warm lights' },
  { id: 'buckets', alt: 'Zinc buckets of roses and stocks along the window' },
  { id: 'counter', alt: 'A florist at the counter, wrapping an order' },
  { id: 'arranging', alt: 'Hands arranging pink roses and hydrangea' },
  { id: 'hands', alt: 'Trimming stems at the workbench' },
  { id: 'florist', alt: 'A florist holding a mixed bouquet by the window' },
  { id: 'vase', alt: 'Peach roses and greenery in a glass vase' },
  { id: 'dark', alt: '' },
  { id: 'orange', alt: 'Orange roses and snapdragons in a jar' },
  { id: 'peony', alt: 'Pink garden roses, close up' },
  { id: 'peonyvase', alt: 'Peonies in a stone pot' },
  { id: 'pinkwrap', alt: 'A pink bouquet wrapped in white paper' },
  { id: 'paperwrap', alt: 'Sunflower bouquet in brown paper, held out' },
  { id: 'white', alt: 'White roses held in the doorway' },
  { id: 'basket', alt: 'Garden roses in a wicker basket' },
  { id: 'moody', alt: 'A loose arrangement of wild flowers on a dark table' },
  { id: 'tulipwrap', alt: 'Bunches of tulips wrapped in kraft paper' },
  { id: 'tulipvase', alt: 'Pink tulips in a clear vase' },
  { id: 'softtulip', alt: 'Peach tulips in soft light' },
  { id: 'tulipsmall', alt: 'A small bunch of tulips on a white table' },
  { id: 'roseround', alt: 'Two dozen red roses packed into a round box' },
  { id: 'rosevase', alt: 'Red roses with gypsophila in a vase' },
  { id: 'roses', alt: 'Red roses against a wooden wall' },
  { id: 'rosebox', alt: 'Dark red roses in a white gift box with a red ribbon' },
  { id: 'winter', alt: 'Red roses with winter berries' },
  { id: 'bride', alt: 'A bride holding white flowers and eucalyptus' },
  { id: 'bridered', alt: '' },
  { id: 'table', alt: 'A long wedding table with small vases of flowers' },
  { id: 'dried', alt: 'A small dried flower posy in pink paper' },
  { id: 'driedflat', alt: 'Dried grasses and flowers laid out on stone' },
  { id: 'orchids', alt: 'Potted orchids and spring flowers on the shop shelves' },
  { id: 'bike', alt: 'A bicycle outside a garden full of flowers' },
  { id: 'bluefront', alt: 'A pale blue shopfront under a blossom tree' }
];

const PEOPLE = { owner: { name: 'Ada', who: 'Ada, owner' }, staff: { name: 'Mina', who: 'Mina, staff' } };

/* every block a shop can use. The design team built these; the shop fills them in. */
const BLOCKS = {
  notice: { name: 'Notice', about: 'One line across the top, for closures and order deadlines.' },
  hero: { name: 'Big photo', about: 'A full-width photo with a headline and one button.' },
  products: { name: 'Product list', about: 'Things you sell, with photo, price and sold out.' },
  split: { name: 'Photo and words', about: 'A photo beside a short paragraph.' },
  gallery: { name: 'Photo row', about: 'Three to six photos in a row.' },
  hours: { name: 'Opening hours', about: 'Days and times, with a note for holidays.' },
  contact: { name: 'Get in touch', about: 'A short line, the address and a button.' }
};

const PAGES = [{ id: 'home', title: 'Home' }, { id: 'shop', title: 'Bouquets' }, { id: 'weddings', title: 'Weddings' }, { id: 'visit', title: 'Visit' }];

const SEED_DOC = {
  site: { name: 'Wren Street Flowers', short: 'Wren Street', address: '14 Wren Street, Bristol', phone: '0117 496 0123' },
  pages: {
    home: [
      { id: 'b1', type: 'notice', text: 'Order by 2pm for delivery the same day across Bristol.' },
      { id: 'b2', type: 'hero', img: 'night', fx: 50, fy: 55, head: 'Flowers cut this morning, wrapped while you wait.', sub: 'A small shop on Wren Street, open six days a week.', btn: 'See the bouquets', to: 'shop' },
      { id: 'b3', type: 'products', head: 'This week', items: [
        { id: 'i1', name: 'Garden roses', price: 38, img: 'peony', out: false },
        { id: 'i2', name: 'The jar', price: 32, img: 'orange', out: false },
        { id: 'i3', name: 'Peonies in stone', price: 54, img: 'peonyvase', out: true },
        { id: 'i4', name: 'Paper posy', price: 26, img: 'paperwrap', out: false }] },
      { id: 'b4', type: 'split', img: 'counter', fx: 50, fy: 50, head: 'Made in front of you', body: 'Tell us who it is for and what they like. We put it together at the counter, so you can change your mind about a stem.', btn: 'Come and visit', to: 'visit' },
      { id: 'b5', type: 'gallery', head: 'From the shop', imgs: ['buckets', 'arranging', 'inside', 'moody'] }
    ],
    shop: [
      { id: 'b6', type: 'hero', img: 'buckets', fx: 50, fy: 50, head: 'Bouquets', sub: 'Every bouquet is made on the day. Prices include the wrapping.', btn: 'How delivery works', to: 'visit' },
      { id: 'b7', type: 'products', head: 'Bouquets', items: [
        { id: 'i5', name: 'Garden roses', price: 38, img: 'peony', out: false },
        { id: 'i6', name: 'The jar', price: 32, img: 'orange', out: false },
        { id: 'i7', name: 'White doorway', price: 44, img: 'white', out: false },
        { id: 'i8', name: 'Pink paper', price: 36, img: 'pinkwrap', out: false },
        { id: 'i9', name: 'Basket of roses', price: 62, img: 'basket', out: false },
        { id: 'i10', name: 'Dried posy', price: 22, img: 'dried', out: false }] },
      { id: 'b8', type: 'split', img: 'hands', fx: 50, fy: 50, head: 'Delivery', body: 'Bristol delivery is £6. Order by 2pm and it arrives the same day, between 3pm and 7pm.', btn: 'Ask about an order', to: 'visit' }
    ],
    weddings: [
      { id: 'b9', type: 'hero', img: 'bride', fx: 50, fy: 40, head: 'Wedding flowers', sub: 'Bouquets, buttonholes and tables, planned with you over one visit.', btn: 'Ask about your date', to: 'visit' },
      { id: 'b10', type: 'split', img: 'table', fx: 50, fy: 50, head: 'How it works', body: 'Book a visit, bring photos you like, and we write you a price on the day. We take eight weddings a month so each one gets the whole morning.', btn: 'Book a visit', to: 'visit' },
      { id: 'b11', type: 'gallery', head: 'Recent weddings', imgs: ['bride', 'table', 'bridered'] }
    ],
    visit: [
      { id: 'b12', type: 'hours', head: 'Opening hours', rows: [['Monday', 'Closed'], ['Tuesday to Friday', '9am to 6pm'], ['Saturday', '8am to 5pm'], ['Sunday', '10am to 2pm']], note: 'Closed 25 and 26 December.' },
      { id: 'b13', type: 'contact', head: 'Find us', body: 'Two minutes from the Wren Street bus stop. Call if you want something put aside.', btn: 'Call the shop', to: 'visit', img: 'front', fx: 50, fy: 50 }
    ]
  }
};

/* the shop's Valentine's week version, planned ahead */
function valentineDoc(base) {
  const d = JSON.parse(JSON.stringify(base));
  const h = d.pages.home;
  h[0].text = 'Order by Friday 12 February for delivery on Valentine\u2019s Day.';
  Object.assign(h[1], { img: 'rosebox', fx: 50, fy: 45, head: 'Red roses, boxed and delivered on the 14th.', sub: 'Order by Friday 12 February. Bristol delivery all day Sunday.', btn: 'Choose roses', to: 'shop' });
  h[2].head = 'For Valentine\u2019s week';
  h[2].items = [
    { id: 'v1', name: 'Two dozen in a box', price: 85, img: 'roseround', out: false },
    { id: 'v2', name: 'Roses and gypsophila', price: 48, img: 'rosevase', out: false },
    { id: 'v3', name: 'Gift box', price: 64, img: 'rosebox', out: false },
    { id: 'v4', name: 'Winter red', price: 42, img: 'winter', out: false }];
  return d;
}

/* earlier states of the site, so history has something to show */
function olderDocs(base) {
  const a = JSON.parse(JSON.stringify(base));
  a.pages.home[1].img = 'front'; a.pages.home[1].head = 'Fresh flowers on Wren Street.'; a.pages.visit[0].note = '';
  a.pages.home[0].text = 'Now delivering across Bristol.';
  const b = JSON.parse(JSON.stringify(base));
  b.pages.home[0].text = 'Christmas wreaths are in the shop until the 23rd.';
  b.pages.home[1].img = 'winter';
  return [a, b];
}
