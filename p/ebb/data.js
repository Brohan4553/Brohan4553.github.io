// Ebb, a concept bank account for people paid monthly who share a home. Sample data only.
// One ledger drives every screen: Home, Activity, Plan, Pay, Card, Help and the support desk all read the functions below.

const YEAR = 2026, MONTH = 11;           // December 2026
const TODAY = 3, PAYDAY = 18, LAST = 31;  // fixed "today" so dates and countdowns never drift
const START = 1640;                       // Rosa's everyday balance this morning
const CYCLE = 'Paid 18 Nov, next pay 18 Dec';

// Money that will move on a date in Rosa's everyday account. Bills are negative. Fixed ones can't be moved.
// "share" marks the bills that can move into a joint account with Sam.
const EVENTS = [
  { id: 'phone',   name: 'Phone plan',          who: 'Lumen Mobile',     amt: -32,   day: 5,  fixed: false, ic: 'phone' },
  { id: 'gym',     name: 'Climbing gym',        who: 'Crag Hall',        amt: -39,   day: 7,  fixed: false, ic: 'mount' },
  { id: 'council', name: 'Council tax',         who: 'City council',     amt: -148,  day: 8,  fixed: true,  ic: 'home', why: 'The council sets this date.', share: true },
  { id: 'rent',    name: 'Rent',                who: 'Harbour Lettings', amt: -950,  day: 9,  fixed: true,  ic: 'key', why: 'Your tenancy sets this date.', share: true },
  { id: 'share',   name: 'Sam’s share of rent', who: 'Sam Okafor',       amt: 475,   day: 10, fixed: true,  ic: 'in', why: 'Sam sends this on the 10th.' },
  { id: 'energy',  name: 'Energy',              who: 'Northgrid',        amt: -86,   day: 12, fixed: false, ic: 'bolt', share: true },
  { id: 'films',   name: 'Streaming',           who: 'Reel',             amt: -11,   day: 15, fixed: false, ic: 'play' },
  { id: 'insure',  name: 'Contents insurance',  who: 'Hearth Cover',     amt: -54,   day: 16, fixed: false, ic: 'shield', share: true },
  { id: 'salary',  name: 'Salary',              who: 'Fairline Studio',  amt: 2450,  day: 18, fixed: true,  ic: 'in', why: 'Paid on the 18th.' },
  { id: 'water',   name: 'Water',               who: 'Clearwater',       amt: -38,   day: 22, fixed: false, ic: 'drop', share: true },
  { id: 'net',     name: 'Broadband',           who: 'Fibrely',          amt: -30,   day: 28, fixed: false, ic: 'wifi', share: true },
];

// Savings pots: this money already left the balance, so it is never subtracted again.
const POTS = [
  { id: 'sea',  name: 'Sicily in June',       saved: 640,  goal: 1800, by: 'June 2027', months: 6, img: 'sea',  pos: '50% 70%', note: 'A week by the sea. Flights open in February.' },
  { id: 'sofa', name: 'Green sofa',           saved: 310,  goal: 900,  by: 'March 2027', months: 3, img: 'sofa', pos: '50% 40%', note: 'The velvet one, once the old one goes.' },
  { id: 'bike', name: 'Bike for the commute', saved: 420,  goal: 600,  by: 'February 2027', months: 2, img: 'bike', pos: '50% 30%', note: 'Cheaper than the bus by spring.' },
  { id: 'rain', name: 'Rainy day',            saved: 1150, goal: 0,    by: '', months: 0, img: 'rain', pos: '60% 30%', note: 'For the boiler, the vet, the surprise.' },
];

// Spending groups. Budgets run payday to payday, because that is how Rosa is paid.
const CATS = {
  groceries: { name: 'Groceries',    ic: 'bag',   budget: 260 },
  eating:    { name: 'Eating out',   ic: 'cup',   budget: 120 },
  transport: { name: 'Getting about', ic: 'train', budget: 110 },
  fun:       { name: 'Going out and fun', ic: 'play', budget: 80 },
  shopping:  { name: 'Shopping',     ic: 'tag',   budget: 100 },
  health:    { name: 'Health',       ic: 'plus',  budget: 40 },
  bills:     { name: 'Bills',        ic: 'home' },
  pots:      { name: 'Into pots',    ic: 'pot' },
  transfers: { name: 'Sent to people', ic: 'send' },
  income:    { name: 'Money in',     ic: 'in' },
};

// Everything that already happened in the everyday account, 1 Nov to this morning.
// m: 10 = November, 11 = December. how: card, online, debit (direct debit), move (own accounts), in.
const T = (id, m, d, t, name, cat, amt, how = 'card', x = {}) => ({ id, m, d, t, name, cat, amt, how, ...x });
const TX = [
  T('t01', 10, 1, '08:40', 'Northline Rail, monthly', 'transport', -86, 'card'),
  T('t02', 10, 2, '18:15', 'Fieldway Market', 'groceries', -38.60),
  T('t03', 10, 3, '12:30', 'Bramble Café', 'eating', -8.20),
  T('t04', 10, 5, '06:00', 'Lumen Mobile', 'bills', -32, 'debit'),
  T('t05', 10, 6, '19:05', 'Greengrocer', 'groceries', -17.85),
  T('t06', 10, 7, '06:00', 'Crag Hall', 'bills', -39, 'debit'),
  T('t07', 10, 8, '06:00', 'City council', 'bills', -148, 'debit'),
  T('t08', 10, 8, '20:10', 'Kintsu Noodle Bar', 'eating', -22.40),
  T('t09', 10, 9, '06:00', 'Harbour Lettings', 'bills', -950, 'debit'),
  T('t10', 10, 10, '09:12', 'Sam Okafor, rent share', 'income', 475, 'in'),
  T('t11', 10, 11, '17:45', 'Fieldway Market', 'groceries', -44.10),
  T('t12', 10, 12, '06:00', 'Northgrid', 'bills', -86, 'debit'),
  T('t13', 10, 13, '13:05', 'Cross Street Pharmacy', 'health', -6.20),
  T('t14', 10, 14, '21:30', 'Rex Cinema', 'fun', -21),
  T('t15', 10, 15, '07:00', 'Reel', 'bills', -11, 'online'),
  T('t16', 10, 16, '06:00', 'Hearth Cover', 'bills', -54, 'debit'),
  T('t17', 10, 16, '11:20', 'Fieldway Market', 'groceries', -29.75),
  T('t18', 10, 18, '00:04', 'Fairline Studio, salary', 'income', 2450, 'in'),
  T('t19', 10, 18, '09:00', 'Into Rainy day', 'pots', -150, 'move'),
  T('t20', 10, 18, '09:00', 'Into Bike for the commute', 'pots', -100, 'move'),
  T('t21', 10, 18, '09:00', 'Into Green sofa', 'pots', -60, 'move'),
  T('t22', 10, 19, '18:30', 'Fieldway Market', 'groceries', -46.20),
  T('t23', 10, 20, '08:05', 'Bramble Café', 'eating', -7.80),
  T('t24', 10, 20, '10:00', 'Tonal music', 'fun', -9.99, 'online'),
  T('t25', 10, 21, '19:50', 'Kintsu Noodle Bar', 'eating', -24.50),
  T('t26', 10, 21, '21:10', 'Rex Cinema', 'fun', -19),
  T('t27', 10, 22, '06:00', 'Clearwater', 'bills', -38, 'debit'),
  T('t28', 10, 22, '10:40', 'Greengrocer', 'groceries', -18.40),
  T('t29', 10, 23, '08:20', 'City Bikes', 'transport', -3.50),
  T('t30', 10, 23, '16:15', 'Cross Street Pharmacy', 'health', -8.45),
  T('t31', 10, 24, '12:40', 'Paperback Room', 'fun', -16.99),
  T('t32', 10, 24, '10:00', 'Driftbox storage', 'bills', -2.49, 'online'),
  T('t33', 10, 25, '08:10', 'Corner bakery', 'eating', -3.90),
  T('t34', 10, 26, '18:05', 'Fieldway Market', 'groceries', -52.85),
  T('t35', 10, 26, '13:30', 'Tool & Twine', 'shopping', -12.60),
  T('t36', 10, 27, '20:45', 'Pizza by Lou', 'eating', -31),
  T('t37', 10, 28, '06:00', 'Fibrely', 'bills', -30, 'debit'),
  T('t38', 10, 28, '09:15', 'Bramble Café', 'eating', -9.40),
  T('t39', 10, 28, '23:40', 'Taxi, Lantern Cars', 'transport', -14.20),
  T('t40', 10, 29, '14:10', 'Mercer Row', 'shopping', -48),
  T('t41', 10, 29, '17:20', 'Greengrocer', 'groceries', -21.10),
  T('t42', 10, 30, '19:00', 'Fieldway Market', 'groceries', -12.35),
  T('t43', 11, 1, '09:00', 'From Mum, birthday', 'income', 40, 'in'),
  T('t44', 11, 1, '17:30', 'Northline Rail, monthly', 'transport', -86),
  T('t45', 11, 2, '02:14', 'VLX*DIGI SERV 8812', 'shopping', -34.99, 'online', { odd: true }),
  T('t46', 11, 2, '12:05', 'Into Sicily in June', 'pots', -50, 'move'),
  T('t47', 11, 2, '19:40', 'Greengrocer', 'groceries', -23.15),
  T('t48', 11, 3, '08:12', 'Corner bakery', 'eating', -4.60),
];
// what the account held on 1 November, worked out so that every transaction lands on this morning's balance
const OPEN = Math.round((START - TX.reduce((s, x) => s + x.amt, 0)) * 100) / 100;

// People you can pay. "rec" is the name the other bank holds; the check compares it with what you saved.
const PAYEES = [
  { id: 'ines', saved: 'Ines Duarte',     rec: 'Ines Duarte',        end: '4471', res: 'match' },
  { id: 'tom',  saved: 'Tom Baker',       rec: 'Tom Becker',         end: '0932', res: 'close' },
  { id: 'lets', saved: 'Northside Lets',  rec: '',                   end: '7718', res: 'none' },
  { id: 'sam',  saved: 'Sam Okafor',      rec: 'Sam Okafor',         end: '2265', res: 'match' },
];
const CANCEL_S = 30; // seconds a payment can still be stopped

// Sending abroad. Sample rates, written down at a fixed time so the screens agree.
const FX = {
  EUR: { rate: 1.1795, sym: '€', name: 'euros', arrive: 'by tomorrow, Fri 4 Dec' },
  USD: { rate: 1.2710, sym: '$', name: 'US dollars', arrive: 'by Mon 7 Dec' },
};
const FX_AT = 'Sample rate, Thu 3 Dec, 10:00';
const ABROAD = [
  { id: 'ines-pt', name: 'Ines Duarte', where: 'Lisbon, Portugal', cur: 'EUR', end: 'PT50 ending 4471' },
  { id: 'marc',    name: 'Marc Leroy',  where: 'Lyon, France',     cur: 'EUR', end: 'FR76 ending 3310' },
  { id: 'jo',      name: 'Jo Park',     where: 'Portland, USA',    cur: 'USD', end: 'ending 5182' },
];
// one quote for every abroad screen: the fee is 0.45% with a 60p minimum, and is shown before anything is sent
const quote = (gbp, cur) => {
  const f = FX[cur], g = Math.round((+gbp || 0) * 100) / 100;
  const fee = g ? Math.max(0.6, Math.round(g * 0.0045 * 100) / 100) : 0;
  return { gbp: g, fee, total: Math.round((g + fee) * 100) / 100, rate: f.rate, out: Math.round(g * f.rate * 100) / 100, sym: f.sym, arrive: f.arrive };
};

// Sample card payments you can try on the Card screen
const TRIES = [
  { id: 'bread', name: 'Corner bakery',     amt: 6.8,  online: false },
  { id: 'books', name: 'Paperback Room, online', amt: 64, online: true },
  { id: 'tv',    name: 'Electronics, online', amt: 320, online: true },
];
// card payments that repeat; blocking one stops future payments, not past ones
const SUBS = [
  { id: 'reel',  name: 'Reel',              amt: 11,   next: 15, note: 'Streaming' },
  { id: 'tonal', name: 'Tonal music',       amt: 9.99, next: 20, note: 'Music' },
  { id: 'drift', name: 'Driftbox storage',  amt: 2.49, next: 24, note: 'Photo storage' },
];

// Cases already waiting at the support desk (other customers, sample only)
const CASES = [
  { id: 'EB-30412', who: 'Marta Kowal',  what: 'Charged twice at a hotel', amt: 182,  since: '2 h', kind: 'twice', note: 'Two payments of the same amount, a minute apart, at the Quayside Hotel.' },
  { id: 'EB-30409', who: 'Dev Rao',      what: 'Parcel never arrived',     amt: 64.5, since: '5 h', kind: 'item', note: 'Ordered a lamp on 14 Nov. The shop stopped replying.' },
  { id: 'EB-30401', who: 'Lena Fischer', what: 'Doesn’t know a payment',   amt: 12.99, since: '1 d', kind: 'unknown', note: 'A monthly payment she thinks she cancelled.' },
];

/* ---------- the ledger ---------- */
const DAYNAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const wd = (d, m = MONTH) => DAYNAMES[new Date(YEAR, m, d).getDay()];
const dlabel = (d, m = MONTH) => m === MONTH && d === TODAY ? 'Today' : m === MONTH && d === TODAY + 1 ? 'Tomorrow' : m === MONTH && d === TODAY - 1 ? 'Yesterday' : `${wd(d, m)} ${d} ${MON[m]}`;

// st = saved state. The joint account (st.joint) takes chosen bills out of Rosa's account
// and puts her share in instead, the day after today.
const jointOn = st => !!(st.joint && st.joint.on);
const jointBills = st => jointOn(st) ? EVENTS.filter(e => st.joint.bills.includes(e.id)) : [];
const jointTotal = (st, ids) => EVENTS.filter(e => (ids || st.joint?.bills || []).includes(e.id)).reduce((s, e) => s - e.amt, 0);
const myShare = (st, ids, split) => Math.round(jointTotal(st, ids) * (split ?? st.joint?.split ?? .5) * 100) / 100;

// Rosa's events, after the joint account and any payday top-ups
const evs = st => {
  let l = EVENTS.slice();
  if (jointOn(st)) {
    const ids = st.joint.bills;
    l = l.filter(e => !ids.includes(e.id) && !(e.id === 'share' && ids.includes('rent')));
    l.push({ id: 'jshare', name: 'Your share into Flat 3B', who: 'Joint account', amt: -myShare(st), day: TODAY + 1, fixed: true, ic: 'home', why: 'The joint account needs both shares before the first bill.' });
  }
  for (const [pid, a] of Object.entries(st.topups || {})) {
    const p = POTS.find(x => x.id === pid); if (!p || !a) continue;
    l.push({ id: 'top-' + pid, name: `Into ${p.name}`, who: 'Your pot', amt: -a, day: PAYDAY, fixed: false, ic: 'pot', top: true });
  }
  return l;
};
const dayOf = (st, e) => (st.moved && st.moved[e.id]) || e.day;
const todayNet = st => (st.today || []).reduce((s, x) => s + x.amt, 0);
const balanceNow = st => Math.round((START + todayNet(st)) * 100) / 100;
const potSaved = (st, p) => (st.pots && st.pots[p.id] != null) ? st.pots[p.id] : p.saved;
const potsTotal = st => POTS.reduce((s, p) => s + potSaved(st, p), 0);

// end-of-day balance for every day from today to the end of the month
const path = st => {
  const out = [], E = evs(st); let b = balanceNow(st);
  for (let d = TODAY; d <= LAST; d++) {
    for (const e of E) if (dayOf(st, e) === d && d > TODAY) b += e.amt;
    out.push({ d, b: Math.round(b * 100) / 100 });
  }
  return out;
};
// free to spend = the lowest the balance gets before payday
const lowest = st => {
  const p = path(st).filter(x => x.d < PAYDAY);
  return p.reduce((m, x) => x.b < m.b ? x : m, p[0]);
};
const freeToSpend = st => Math.max(0, lowest(st).b);
const daysToPayday = () => PAYDAY - TODAY;
const perDay = st => Math.floor(freeToSpend(st) / daysToPayday());
const upcoming = (st, before = PAYDAY) => evs(st).map(e => ({ ...e, day: dayOf(st, e) })).filter(e => e.day > TODAY && e.day < before).sort((a, b) => a.day - b.day);
const billsOn = (st, d) => evs(st).filter(e => dayOf(st, e) === d);

// the joint account's own path: both shares arrive tomorrow, then its bills leave on their dates
const jointPath = st => {
  if (!jointOn(st)) return [];
  const B = jointBills(st), tot = jointTotal(st); let b = 0; const out = [];
  for (let d = TODAY; d <= LAST; d++) { if (d === TODAY + 1) b += tot; for (const e of B) if (e.day === d) b += e.amt; out.push({ d, b: Math.round(b * 100) / 100 }); }
  return out;
};

// every row in the everyday account, newest first: today's new rows, then the history
const allTx = st => {
  const now = (st.today || []).slice().reverse().map((x, i) => ({ id: x.id || 'n' + i, m: MONTH, d: TODAY, t: x.t || 'Now', name: x.name, cat: x.cat || (x.amt > 0 ? 'income' : 'shopping'), amt: x.amt, how: x.how || 'card', fresh: true }));
  const cats = st.cats || {};
  return [...now, ...TX.slice().reverse().map(x => cats[x.id] ? { ...x, cat: cats[x.id] } : x)];
};
// spending in this pay cycle (18 Nov onwards), by group; refunds count against their group
const inCycle = x => (x.m === 10 && x.d >= 18) || x.m === 11;
const spentBy = (st, cat) => -allTx(st).filter(x => inCycle(x) && x.cat === cat).reduce((s, x) => s + x.amt, 0);
const budgetOf = (st, cat) => (st.budgets && st.budgets[cat] != null) ? st.budgets[cat] : CATS[cat].budget;

const money = (v, dec = true) => {
  const a = Math.abs(v), s = a.toLocaleString('en-GB', { minimumFractionDigits: dec ? 2 : 0, maximumFractionDigits: dec ? 2 : 0 });
  return (v < 0 ? '−' : '') + '£' + s;
};
const signed = v => (v > 0 ? '+' : '') + money(v);
const fxm = (v, sym) => sym + (Math.round(v * 100) / 100).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

if (typeof module !== 'undefined') module.exports = { EVENTS, POTS, PAYEES, TRIES, TX, OPEN, CATS, CASES, SUBS, ABROAD, FX, START, TODAY, PAYDAY, LAST, CANCEL_S, path, lowest, freeToSpend, perDay, balanceNow, potSaved, upcoming, dayOf, money, evs, jointPath, jointTotal, myShare, allTx, spentBy, budgetOf, quote, inCycle };
