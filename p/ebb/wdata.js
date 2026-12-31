// Ebb wallet, sample data. Concept only: prices, rates, fees, people and addresses are invented.
// Addresses use a made-up "eb?1-" format so they can't be pasted into a real wallet.
const COINS = [
  { id: 'btc', name: 'Bitcoin', sym: 'BTC', c: '#f2a541', price: 68400, hold: 0.0412, nets: ['btc'], dp: 5, vol: .022, seed: 3, about: 'The first and largest coin. Slow to move, with fees that rise when the network is busy.' },
  { id: 'eth', name: 'Ether', sym: 'ETH', c: '#c9d6e6', price: 2610, hold: 1.36, nets: ['eth'], dp: 4, vol: .03, seed: 7, about: 'The coin of the Ether network, where most apps, swaps and approvals live. Fees are paid in Ether.' },
  { id: 'sol', name: 'Solana', sym: 'SOL', c: '#5fd3b5', price: 142, hold: 18.5, nets: ['sol'], dp: 2, vol: .04, seed: 11, about: 'A fast network with fees of about a penny. Price swings are larger than Bitcoin’s.' },
  { id: 'usdc', name: 'USD Coin', sym: 'USDC', c: '#5b9bf0', price: .79, hold: 640, nets: ['eth', 'sol'], dp: 2, vol: .0015, seed: 5, stable: true, about: 'Meant to stay worth one US dollar, so its value in pounds only moves with the exchange rate. Lives on more than one network.' },
];
const NETS = {
  btc: { name: 'Bitcoin network', pre: 'ebb1', fee: 2.10, coin: 'btc', wait: 'about 10 minutes' },
  eth: { name: 'Ether network', pre: 'ebx1', fee: 1.40, coin: 'eth', wait: 'under a minute' },
  sol: { name: 'Solana network', pre: 'ebs1', fee: .01, coin: 'sol', wait: 'a few seconds' },
};
const CONTACTS = [
  { id: 'kai', name: 'Kai Mensah', note: 'Flatmate', net: 'eth', addr: 'ebx1-Q7KM-4RPA-9ZT2-LW3F-K8D0' },
  { id: 'ada', name: 'Ada Lin', note: 'Splits gig tickets with you', net: 'sol', addr: 'ebs1-HN2C-77VD-QA4M-PX9E-R3TU' },
  { id: 'mum', name: 'Mum', note: 'Bitcoin savings', net: 'btc', addr: 'ebb1-M4UM-S8VE-2RTQ-HB6N-ZK1W' },
  { id: 'me2', name: 'My key wallet', note: 'Hardware key in the drawer', net: 'eth', addr: 'ebx1-77HW-K3YD-0LMN-CE5A-J2PR' },
];
const PASTES = [
  { id: 'poison', label: 'The address in Kai’s last message', addr: 'ebx1-Q7KM-4RPX-8ZT2-LV3F-K8D0' },
  { id: 'fresh', label: 'An address a friend sent you', addr: 'ebs1-T5RA-NB8Q-3EWC-Y6KD-GG40' },
];
const ACT0 = [
  { id: 'a1', k: 'in', coin: 'usdc', amt: 120, who: 'Ada Lin', d: 'Today', t: '09:12', net: 'sol' },
  { id: 'a2', k: 'swap', coin: 'sol', amt: -2, to: 'usdc', amt2: 357, d: 'Yesterday', t: '18:40' },
  { id: 'a3', k: 'out', coin: 'eth', amt: -.05, who: 'Kai Mensah', d: 'Yesterday', t: '11:03', net: 'eth' },
  { id: 'a4', k: 'earn', coin: 'sol', amt: .031, who: 'Staking reward', d: 'Mon 28 Dec', t: '00:00' },
  { id: 'a5', k: 'appr', coin: 'usdc', who: 'Lantern market', d: 'Mon 28 Dec', t: '14:22', note: 'Allowed to spend up to 50 USD Coin' },
  { id: 'a6', k: 'card', coin: 'usdc', amt: -23.3, who: 'Corner bakery', d: 'Sun 27 Dec', t: '10:15' },
  { id: 'a7', k: 'in', coin: 'btc', amt: .002, who: 'Mum', d: 'Thu 24 Dec', t: '16:00', net: 'btc' },
  { id: 'a8', k: 'out', coin: 'usdc', amt: -60, who: 'Ada Lin', d: 'Tue 22 Dec', t: '20:31', net: 'sol' },
  { id: 'a9', k: 'appr', coin: 'eth', who: 'Harbor lend', d: 'Sat 12 Sep', t: '13:40', note: 'Allowed to spend all your Ether' },
];
const APPROVALS = [
  { id: 'tide', site: 'Tidepool swap', coin: 'usdc', lim: 'all', since: 'October 2025', used: 'November 2025', risk: true, why: 'You haven’t used it in over a year, and it can still take every USD Coin you hold, now and later.' },
  { id: 'harb', site: 'Harbor lend', coin: 'eth', lim: 'all', since: 'September', used: 'yesterday', why: 'You use it, but it can take all your Ether, not just what you lend.' },
  { id: 'lant', site: 'Lantern market', coin: 'usdc', lim: 50, since: 'Monday', used: 'Monday', why: 'Capped at 50 USD Coin. Once that’s spent, it has to ask again.' },
];
const EARN = [
  { id: 'usdc', coin: 'usdc', name: 'Lend USD Coin', rate: 4.1, out: 'Take it out any time', risk: 'The lending site could fail or be hacked, and the rate changes every day.' },
  { id: 'sol', coin: 'sol', name: 'Stake Solana', rate: 6.2, out: 'About two days to take it out', risk: 'Rewards come in Solana, so what they’re worth in pounds rises and falls with the price.' },
  { id: 'eth', coin: 'eth', name: 'Stake Ether', rate: 3.1, out: 'Up to a few days to take it out', risk: 'Staked Ether can’t be sent or swapped until it’s unstaked.' },
];
const CARDPAY = [
  { id: 'c1', who: 'Corner bakery', gbp: 18.40, d: 'Sun 27 Dec' },
  { id: 'c2', who: 'Northline Rail', gbp: 42.00, d: 'Wed 23 Dec' },
  { id: 'c3', who: 'Fieldway Market', gbp: 31.15, d: 'Mon 21 Dec' },
];

/* ---------- sample price history: a seeded walk that ends at today's price ---------- */
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const DAYS = 91;
const HIST = Object.fromEntries(COINS.map(c => {
  const r = rng(c.seed * 977), steps = [];
  for (let i = 0; i < DAYS - 1; i++) steps.push((r() - .5) * 2 * c.vol + (c.stable ? 0 : .0018) * Math.sin(i / 9 + c.seed));
  const out = [c.price]; for (let i = steps.length - 1; i >= 0; i--) out.unshift(out[0] / (1 + steps[i]));
  return [c.id, out];
}));
const coin = id => COINS.find(c => c.id === id) || COINS[0];
