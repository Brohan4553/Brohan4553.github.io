// Flowstate sample data. A concept: an online shop builds customer journeys without code.
const TYPES = {
  trigger: { name: 'Trigger', hint: 'What starts the journey', c: '#3557FF', ports: ['out'], noIn: true },
  wait: { name: 'Wait', hint: 'Pause before the next step', c: '#7C828D', ports: ['out'] },
  cond: { name: 'Condition', hint: 'Split by rules: yes or no', c: '#E99A12', ports: ['yes', 'no'] },
  email: { name: 'Send email', hint: 'A message from your templates', c: '#169B6E', ports: ['out'] },
  sms: { name: 'Send SMS', hint: 'A short text, 160 characters', c: '#0E93A8', ports: ['out'] },
  push: { name: 'Push notice', hint: 'To people with the app', c: '#F0643C', ports: ['out'] },
  tag: { name: 'Add tag', hint: 'Label the customer for later', c: '#5E6672', ports: ['out'] },
  end: { name: 'End', hint: 'The journey finishes', c: '#15171C', ports: [] }
};
const EVENTS = ['Cart abandoned', 'Signed up', 'Order delivered', 'No order in 90 days'];
const FIELDS = {
  cart: { name: 'Cart value', kind: 'num', unit: '€' },
  country: { name: 'Country', kind: 'text' },
  orders: { name: 'Orders so far', kind: 'num' },
  opened: { name: 'Opened last email', kind: 'bool' },
  app: { name: 'Has the app', kind: 'bool' }
};
const OPS = { num: [['gt', 'is over'], ['lt', 'is under'], ['eq', 'is']], text: [['in', 'is one of'], ['eq', 'is'], ['ne', 'is not']], bool: [['yes', 'is yes'], ['no', 'is no']] };
const TEMPLATES = ['Your cart is waiting', 'Still thinking it over?', 'Welcome to the shop', 'How was your order?', 'We have missed you'];
/* Northpine sells outdoor goods. Each tile is one photo in ../../img/fs-goods.webp (3 by 2). */
const GOODS = {
  shell: { name: 'Rain shell', price: 145, i: 0 },
  vest: { name: 'Down vest', price: 89, i: 1 },
  lamp: { name: 'Headlamp', price: 38, i: 2 },
  socks: { name: 'Merino socks, 3 pairs', price: 27, i: 3 },
  beanie: { name: 'Ribbed beanie', price: 22, i: 4 },
  mug: { name: 'Enamel camp mug', price: 18, i: 5 }
};
/* Time is counted in minutes from Tuesday 00:00. Today is Thursday; it is 11:20. */
const DAY = 1440, NOW = 2 * DAY + 680, SMS_DOWN = 2 * DAY + 450;
const at = (d, hm) => d * DAY + +hm.slice(0, 2) * 60 + +hm.slice(3);
/* Invented customers. start: when they left the cart. The first three are the test customers. */
const CUSTOMERS = [
  { id: 'lena', name: 'Lena Fischer', country: 'DE', orders: 2, opened: false, app: true, phone: true, items: ['vest', 'beanie', 'mug'], start: at(2, '09:40'), test: '19:40' },
  { id: 'tom', name: 'Tom Reid', country: 'UK', orders: 0, opened: false, app: false, phone: true, items: ['socks', 'mug'], start: at(2, '09:31'), test: '14:05' },
  { id: 'aiko', name: 'Aiko Mori', country: 'FR', orders: 6, opened: true, app: false, phone: true, items: ['shell', 'lamp', 'socks'], start: at(0, '20:30'), test: '20:30' },
  { id: 'ben', name: 'Ben Carter', country: 'UK', orders: 1, opened: false, app: true, phone: true, items: ['vest', 'mug'], start: at(2, '11:10') },
  { id: 'ella', name: 'Ella Moreau', country: 'FR', orders: 3, opened: true, app: false, phone: true, items: ['shell', 'socks'], start: at(2, '10:58') },
  { id: 'noah', name: 'Noah Weber', country: 'DE', orders: 1, opened: false, app: false, phone: true, items: ['mug', 'beanie'], start: at(2, '10:05') },
  { id: 'omar', name: 'Omar Haddad', country: 'DE', orders: 1, opened: false, app: false, phone: true, bounce: true, items: ['shell'], start: at(2, '07:55') },
  { id: 'pia', name: 'Pia Lund', country: 'DE', orders: 2, opened: false, app: false, phone: true, items: ['vest', 'beanie'], start: at(1, '08:15') },
  { id: 'jonas', name: 'Jonas Berg', country: 'DE', orders: 4, opened: true, app: true, phone: true, items: ['shell'], ordered: at(1, '22:05'), start: at(1, '21:47') },
  { id: 'maya', name: 'Maya Chen', country: 'NL', orders: 1, opened: false, app: true, phone: true, items: ['beanie', 'socks'], start: at(1, '19:03') },
  { id: 'luis', name: 'Luis Ortega', country: 'ES', orders: 2, opened: true, app: false, phone: true, items: ['shell', 'beanie', 'mug'], start: at(1, '18:20') },
  { id: 'ali', name: 'Ali Khan', country: 'UK', orders: 5, opened: false, app: true, phone: true, items: ['lamp', 'beanie'], start: at(1, '11:58') },
  { id: 'sofia', name: 'Sofia Russo', country: 'IT', orders: 3, opened: false, app: true, phone: true, items: ['vest', 'socks', 'mug'], start: at(0, '22:10') },
  { id: 'hana', name: 'Hana Novak', country: 'DE', orders: 0, opened: false, app: false, phone: false, items: ['vest', 'lamp'], start: at(0, '15:12') }
];
const cartOf = items => items.reduce((s, k) => s + GOODS[k].price, 0);
CUSTOMERS.forEach(c => c.cart = cartOf(c.items));
const PEOPLE = CUSTOMERS.slice(0, 3);
const N = (id, type, x, y, cfg = {}) => ({ id, type, x, y, cfg });
const FLOWS = {
  cart: {
    name: 'Abandoned cart recovery', status: 'live', version: 7, edited: 'Today, 09:12', runs: 1284,
    nodes: [
      N('n1', 'trigger', 380, 40, { event: 'Cart abandoned', note: 'Signed-in customers only' }),
      N('n2', 'wait', 380, 180, { n: 1, unit: 'hours', quiet: true }),
      N('n3', 'cond', 380, 320, { label: 'Worth a discount?', all: true, rules: [['cart', 'gt', '80'], ['country', 'in', 'DE, FR, NL, ES, IT']] }),
      N('n4', 'email', 120, 500, { subject: 'Your cart is waiting', tpl: 'Your cart is waiting', code: true, pct: 10 }),
      N('n5', 'push', 640, 500, { title: 'You left something behind', body: 'Your {first item} is still in your cart.' }),
      N('n6', 'wait', 120, 640, { n: 1, unit: 'days', quiet: true }),
      N('n7', 'cond', 120, 780, { label: 'Opened it?', all: true, rules: [['opened', 'yes', '']] }),
      N('n8', 'end', 0, 960, { reason: 'Came back' }),
      N('n9', 'sms', 260, 960, { text: 'Northpine: {first name}, your cart is saved for 24 more hours. Reply STOP to opt out.' }),
      N('n10', 'end', 640, 640, { reason: 'Push path done' }),
      N('n11', 'end', 260, 1100, { reason: 'After the last try' })
    ],
    edges: [['n1', 'out', 'n2'], ['n2', 'out', 'n3'], ['n3', 'yes', 'n4'], ['n3', 'no', 'n5'], ['n4', 'out', 'n6'], ['n6', 'out', 'n7'], ['n7', 'yes', 'n8'], ['n7', 'no', 'n9'], ['n5', 'out', 'n10'], ['n9', 'out', 'n11']]
  },
  winback: {
    name: 'Win back lapsed customers', status: 'draft', version: 1, edited: 'Yesterday, 16:40', runs: 0,
    nodes: [
      N('w1', 'trigger', 300, 40, { event: 'No order in 90 days', note: '' }),
      N('w2', 'cond', 300, 180, { label: 'Regular before?', all: true, rules: [['orders', 'gt', '3']] }),
      N('w3', 'email', 60, 360, { subject: '', tpl: 'We have missed you', code: false, pct: 10 }),
      N('w4', 'tag', 560, 360, { tag: '' })
    ],
    edges: [['w1', 'out', 'w2'], ['w2', 'yes', 'w3']]
  },
  welcome: {
    name: 'Welcome series', status: 'live', version: 3, edited: '12 Dec', runs: 3420,
    nodes: [N('v1', 'trigger', 300, 40, { event: 'Signed up', note: '' }), N('v2', 'email', 300, 180, { subject: 'Welcome in', tpl: 'Welcome to the shop', code: false, pct: 10 }), N('v3', 'wait', 300, 320, { n: 3, unit: 'days', quiet: true }), N('v4', 'email', 300, 460, { subject: 'Three things to try first', tpl: 'Welcome to the shop', code: false, pct: 10 }), N('v5', 'end', 300, 600, { reason: 'Series done' })],
    edges: [['v1', 'out', 'v2'], ['v2', 'out', 'v3'], ['v3', 'out', 'v4'], ['v4', 'out', 'v5']]
  },
  review: {
    name: 'Ask for a review', status: 'paused', version: 2, edited: '30 Nov', runs: 611,
    nodes: [N('r1', 'trigger', 300, 40, { event: 'Order delivered', note: '' }), N('r2', 'wait', 300, 180, { n: 4, unit: 'days', quiet: true }), N('r3', 'email', 300, 320, { subject: 'How was your order?', tpl: 'How was your order?', code: false, pct: 10 }), N('r4', 'end', 300, 460, { reason: 'Asked' })],
    edges: [['r1', 'out', 'r2'], ['r2', 'out', 'r3'], ['r3', 'out', 'r4']]
  }
};
