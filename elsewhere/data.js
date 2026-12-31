/* Elsewhere: sample routes for a concept. Operators are invented, times and prices are samples. */
'use strict';

// city: name, country, UTC offset in winter, lat, lon, island, hubs { rail, coach, air, port: [name, minutes from the centre] }
const CITIES = {
  lis: { n: 'Lisbon', c: 'Portugal', tz: 0, ll: [38.72, -9.14], h: { rail: ['Lisboa Oriente', 18], coach: ['Sete Rios coach station', 15], air: ['Lisbon Airport (LIS)', 25] }, img: 'lisbon' },
  opo: { n: 'Porto', c: 'Portugal', tz: 0, ll: [41.15, -8.61], h: { rail: ['Porto Campanhã', 15], coach: ['Campo 24 de Agosto', 10], air: ['Porto Airport (OPO)', 30] }, img: 'porto' },
  mad: { n: 'Madrid', c: 'Spain', tz: 1, ll: [40.42, -3.70], h: { rail: ['Madrid Atocha', 12], coach: ['Estación Sur', 15], air: ['Madrid Barajas (MAD)', 35] } },
  svq: { n: 'Seville', c: 'Spain', tz: 1, ll: [37.39, -5.98], h: { rail: ['Sevilla Santa Justa', 12], coach: ['Plaza de Armas', 8], air: ['Seville Airport (SVQ)', 25] }, img: 'seville' },
  bcn: { n: 'Barcelona', c: 'Spain', tz: 1, ll: [41.39, 2.17], h: { rail: ['Barcelona Sants', 15], coach: ['Barcelona Nord', 10], air: ['Barcelona El Prat (BCN)', 35], port: ['Port of Barcelona', 20] }, img: 'barcelona' },
  vlc: { n: 'Valencia', c: 'Spain', tz: 1, ll: [39.47, -0.38], h: { rail: ['València Joaquín Sorolla', 12], coach: ['València coach station', 12], air: ['Valencia Airport (VLC)', 25], port: ['Port of Valencia', 20] } },
  pmi: { n: 'Palma', c: 'Mallorca, Spain', tz: 1, ll: [39.57, 2.65], isl: 1, h: { air: ['Palma Airport (PMI)', 20], port: ['Palma ferry port', 15] }, img: 'palma' },
  ibz: { n: 'Ibiza', c: 'Ibiza, Spain', tz: 1, ll: [38.91, 1.43], isl: 1, h: { air: ['Ibiza Airport (IBZ)', 20], port: ['Ibiza town port', 10] } },
  mrs: { n: 'Marseille', c: 'France', tz: 1, ll: [43.30, 5.37], h: { rail: ['Marseille Saint-Charles', 8], coach: ['Saint-Charles coach station', 8], air: ['Marseille Airport (MRS)', 35] } },
  nce: { n: 'Nice', c: 'France', tz: 1, ll: [43.70, 7.27], h: { rail: ['Nice Ville', 10], coach: ['Nice coach station', 15], air: ['Nice Airport (NCE)', 20] }, img: 'nice' },
  par: { n: 'Paris', c: 'France', tz: 1, ll: [48.86, 2.35], h: { rail: ['Paris Gare de Lyon', 15], coach: ['Paris Bercy coach station', 20], air: ['Paris Charles de Gaulle (CDG)', 50] } },
  mil: { n: 'Milan', c: 'Italy', tz: 1, ll: [45.46, 9.19], h: { rail: ['Milano Centrale', 12], coach: ['Milano Lampugnano', 25], air: ['Milan Linate (LIN)', 25] } },
  flr: { n: 'Florence', c: 'Italy', tz: 1, ll: [43.77, 11.25], h: { rail: ['Firenze Santa Maria Novella', 6], coach: ['Villa Costanza', 25], air: ['Florence Airport (FLR)', 25] } },
  rom: { n: 'Rome', c: 'Italy', tz: 1, ll: [41.90, 12.50], h: { rail: ['Roma Termini', 10], coach: ['Roma Tiburtina coach station', 15], air: ['Rome Fiumicino (FCO)', 40] }, img: 'rome' },
  nap: { n: 'Naples', c: 'Italy', tz: 1, ll: [40.85, 14.27], h: { rail: ['Napoli Centrale', 10], coach: ['Napoli Metropark', 10], air: ['Naples Airport (NAP)', 25], port: ['Molo Beverello', 12] }, img: 'naples' },
  cap: { n: 'Capri', c: 'Italy', tz: 1, ll: [40.55, 14.24], isl: 1, h: { port: ['Marina Grande', 15] }, img: 'capri' },
  ath: { n: 'Athens', c: 'Greece', tz: 2, ll: [37.98, 23.73], h: { coach: ['Kifissos coach station', 25], air: ['Athens Airport (ATH)', 45], port: ['Piraeus', 40] } },
  jtr: { n: 'Santorini', c: 'Greece', tz: 2, ll: [36.39, 25.46], isl: 1, h: { air: ['Santorini Airport (JTR)', 15], port: ['Athinios port', 25] }, img: 'santorini' },
  jmk: { n: 'Mykonos', c: 'Greece', tz: 2, ll: [37.45, 25.33], isl: 1, h: { air: ['Mykonos Airport (JMK)', 10], port: ['Mykonos new port', 10] } },
  spu: { n: 'Split', c: 'Croatia', tz: 1, ll: [43.51, 16.44], h: { coach: ['Split coach station', 6], air: ['Split Airport (SPU)', 35], port: ['Split ferry port', 6] }, img: 'split' },
  hvr: { n: 'Hvar', c: 'Croatia', tz: 1, ll: [43.17, 16.44], isl: 1, h: { port: ['Hvar town harbour', 5] } },
  dbv: { n: 'Dubrovnik', c: 'Croatia', tz: 1, ll: [42.65, 18.09], h: { coach: ['Dubrovnik coach station', 15], air: ['Dubrovnik Airport (DBV)', 30], port: ['Gruž port', 15] }, img: 'dubrovnik' },
};

// invented operators per mode and area
const OPS = {
  'lusa': ['Lusa Rail', 'rail'], 'meseta': ['Meseta Rail', 'rail'], 'cote': ['Côte Rail', 'rail'], 'ligne': ['Ligne Rapide', 'rail'], 'alta': ['Linea Alta', 'rail'],
  'atl': ['Atlântica Coaches', 'coach'], 'iber': ['Iberline', 'coach'], 'midi': ['Midi Coach', 'coach'], 'via': ['Viaroma Bus', 'coach'], 'dalm': ['Dalmacija Line', 'coach'],
  'balear': ['Balear Lines', 'ferry'], 'golfo': ['Golfo Fast', 'ferry'], 'aegean': ['Aegean Blue', 'ferry'], 'cyclad': ['Cyclades Fast', 'ferry'], 'jadran': ['Jadran Ferries', 'ferry'],
  'sola': ['Sola Air', 'air'], 'mare': ['Mareline', 'air'], 'corvo': ['Corvo Air', 'air'],
};

// links, used both ways: [a, b, mode, minutes, base price EUR, departures a day, first departure (minutes after midnight), operator, flags]
// flags: f = foot passengers only (no vehicles), n = overnight sailing with cabins, x = fast boat
const LINKS = [
  // trains
  ['lis', 'opo', 'rail', 170, 28, 14, 360, 'lusa'], ['mad', 'svq', 'rail', 155, 45, 16, 375, 'meseta'], ['mad', 'bcn', 'rail', 165, 49, 22, 350, 'meseta'],
  ['mad', 'vlc', 'rail', 105, 35, 16, 390, 'meseta'], ['bcn', 'vlc', 'rail', 175, 30, 10, 420, 'meseta'], ['bcn', 'mrs', 'rail', 270, 59, 3, 500, 'cote'],
  ['mrs', 'nce', 'rail', 160, 29, 12, 360, 'cote'], ['par', 'mrs', 'rail', 200, 65, 14, 380, 'ligne'], ['par', 'nce', 'rail', 345, 75, 6, 400, 'ligne'],
  ['par', 'mil', 'rail', 430, 79, 3, 410, 'ligne'], ['nce', 'mil', 'rail', 300, 35, 4, 420, 'cote'], ['mil', 'flr', 'rail', 115, 39, 26, 360, 'alta'],
  ['mil', 'rom', 'rail', 190, 49, 26, 355, 'alta'], ['flr', 'rom', 'rail', 95, 29, 30, 370, 'alta'], ['rom', 'nap', 'rail', 70, 25, 30, 360, 'alta'],
  // coaches
  ['lis', 'opo', 'coach', 210, 12, 18, 330, 'atl'], ['lis', 'svq', 'coach', 390, 29, 4, 450, 'atl'], ['lis', 'mad', 'coach', 510, 35, 5, 420, 'iber'],
  ['mad', 'bcn', 'coach', 480, 22, 9, 420, 'iber'], ['mad', 'vlc', 'coach', 240, 18, 12, 400, 'iber'], ['bcn', 'vlc', 'coach', 270, 17, 10, 420, 'iber'],
  ['bcn', 'mrs', 'coach', 330, 25, 4, 480, 'midi'], ['mrs', 'nce', 'coach', 180, 12, 8, 420, 'midi'], ['nce', 'mil', 'coach', 300, 19, 4, 450, 'midi'],
  ['flr', 'rom', 'coach', 200, 11, 10, 400, 'via'], ['rom', 'nap', 'coach', 150, 9, 14, 380, 'via'], ['spu', 'dbv', 'coach', 255, 18, 10, 380, 'dalm'],
  // ferries
  ['bcn', 'pmi', 'ferry', 450, 45, 2, 660, 'balear', 'n'], ['vlc', 'ibz', 'ferry', 300, 39, 2, 600, 'balear'], ['vlc', 'pmi', 'ferry', 480, 45, 1, 1380, 'balear', 'n'],
  ['bcn', 'ibz', 'ferry', 540, 48, 1, 1320, 'balear', 'n'], ['pmi', 'ibz', 'ferry', 150, 39, 3, 480, 'balear', 'x'], ['nap', 'cap', 'ferry', 50, 23, 16, 420, 'golfo', 'fx'],
  ['ath', 'jtr', 'ferry', 300, 79, 2, 420, 'cyclad', 'x'], ['ath', 'jtr', 'ferry', 470, 45, 2, 450, 'aegean'], ['ath', 'jmk', 'ferry', 150, 69, 3, 430, 'cyclad', 'x'],
  ['ath', 'jmk', 'ferry', 290, 38, 2, 460, 'aegean'], ['jmk', 'jtr', 'ferry', 125, 59, 3, 600, 'cyclad', 'x'], ['spu', 'hvr', 'ferry', 60, 12, 8, 420, 'jadran', 'fx'],
  ['spu', 'dbv', 'ferry', 270, 35, 1, 480, 'jadran', 'fx'],
  // flights
  ['lis', 'opo', 'air', 60, 39, 7, 390, 'sola'], ['lis', 'mad', 'air', 75, 49, 10, 400, 'sola'], ['lis', 'bcn', 'air', 115, 55, 7, 410, 'mare'],
  ['lis', 'par', 'air', 145, 69, 8, 400, 'corvo'], ['mad', 'bcn', 'air', 80, 45, 14, 400, 'sola'], ['bcn', 'pmi', 'air', 50, 35, 12, 410, 'mare'],
  ['bcn', 'ibz', 'air', 60, 39, 6, 430, 'mare'], ['vlc', 'pmi', 'air', 45, 32, 4, 450, 'mare'], ['mad', 'pmi', 'air', 75, 42, 8, 420, 'sola'],
  ['par', 'nce', 'air', 85, 49, 12, 400, 'corvo'], ['par', 'rom', 'air', 125, 59, 8, 410, 'corvo'], ['par', 'ath', 'air', 205, 79, 4, 440, 'corvo'],
  ['rom', 'ath', 'air', 140, 55, 5, 450, 'mare'], ['ath', 'jtr', 'air', 45, 59, 8, 420, 'mare'], ['ath', 'jmk', 'air', 40, 55, 7, 430, 'mare'],
  ['nce', 'rom', 'air', 75, 45, 4, 450, 'corvo'], ['mil', 'nap', 'air', 85, 45, 6, 420, 'sola'], ['bcn', 'nap', 'air', 115, 49, 3, 480, 'mare'],
  ['bcn', 'rom', 'air', 105, 45, 6, 440, 'mare'], ['mad', 'svq', 'air', 65, 39, 6, 450, 'sola'], ['par', 'spu', 'air', 140, 69, 2, 540, 'corvo'],
  ['rom', 'dbv', 'air', 75, 59, 2, 600, 'corvo'],
];

// fares per mode. k = price factor, change = fee (null: no changes), refund = share returned (0..1), until = hours before departure
const FARES = {
  rail: [
    { id: 'saver', n: 'Saver', k: 1, change: null, refund: 0, seat: 4, note: 'No changes or refunds. Seat choice costs €4.' },
    { id: 'std', n: 'Standard', k: 1.35, change: 10, refund: 0.8, until: 24, seat: 0, note: 'Change for €10 plus any difference. 80% back until 24 hours before. Seat included.' },
    { id: 'flex', n: 'Flex', k: 1.8, change: 0, refund: 1, until: 0, seat: 0, note: 'Free changes and a full refund until it leaves. Seat included.' },
  ],
  coach: [
    { id: 'saver', n: 'Saver', k: 1, change: null, refund: 0, seat: 2, note: 'No changes or refunds. Seat choice costs €2.' },
    { id: 'flex', n: 'Flex', k: 1.4, change: 0, refund: 0.9, until: 2, seat: 0, note: 'Free changes. 90% back until 2 hours before. Seat included.' },
  ],
  ferry: [
    { id: 'basic', n: 'Basic', k: 1, change: 15, refund: 0, seat: null, note: 'Change for €15 plus any difference. No refunds.' },
    { id: 'flex', n: 'Flex', k: 1.4, change: 0, refund: 0.9, until: 24, seat: null, note: 'Free changes. 90% back until 24 hours before.' },
  ],
  air: [
    { id: 'light', n: 'Light', k: 1, change: null, refund: 0, bag: 0, seat: 8, note: 'One small bag under the seat. No changes or refunds.' },
    { id: 'classic', n: 'Classic', k: 1.45, change: 40, refund: 0, bag: 1, seat: 8, note: 'A 23 kg bag included. Change for €40 plus any difference.' },
    { id: 'flex', n: 'Flex', k: 2.1, change: 0, refund: 1, until: 3, bag: 1, seat: 0, note: 'A 23 kg bag and a seat included. Free changes, full refund until 3 hours before.' },
  ],
};

// what each mode needs before the station and how it carries things
const MODE = {
  rail: { n: 'Train', v: 'train', pre: 10, child: 0.5, pet: 0, petOk: true, bike: 10, bikeOk: true, vehOk: false },
  coach: { n: 'Coach', v: 'coach', pre: 10, child: 0.5, pet: 0, petOk: false, bike: 15, bikeOk: true, vehOk: false },
  ferry: { n: 'Ferry', v: 'ferry', pre: 30, child: 0.5, pet: 25, petOk: true, bike: 8, bikeOk: true, vehOk: true },
  air: { n: 'Flight', v: 'flight', pre: 90, child: 0.75, pet: 45, petOk: true, bike: 50, bikeOk: true, vehOk: false },
  car: { n: 'Hire car', v: 'drive', pre: 20 },
};

const VEH = { car: ['Car', 95], moto: ['Motorbike', 40], camper: ['Camper', 160], van: ['Van', 140] };
const SEATX = { air: { front: 19, std: 8 }, ferry: { recl: 9, cabin2: 69, cabin4: 99 } };
const CARS = [
  { id: 'small', n: 'Small', ex: 'Fits 4, 2 bags', day: 34, img: '' },
  { id: 'mid', n: 'Mid-size', ex: 'Fits 5, 3 bags', day: 46 },
  { id: 'estate', n: 'Estate', ex: 'Fits 5, 5 bags', day: 58 },
  { id: 'van', n: 'People carrier', ex: 'Fits 7, 4 bags', day: 79 },
];
const CAREX = { seat: ['Child seat', 8], driver: ['Second driver', 10], cover: ['Full cover, no excess', 18] };

// help answers, searched by the Ask box
const HELP = [
  { id: 'connect', q: 'What if I miss a connection?', a: 'Before you pay, every change says whether both legs are on one ticket. On one ticket you are put on the next service at no cost. On separate tickets the second leg will not wait, so we keep at least an hour between them and show the next options if the first is late.' },
  { id: 'change', q: 'Can I change my ticket?', a: 'It depends on the fare, and the fare says so before you pay. Flex fares change for free. Standard train tickets change for €10 plus any difference. Saver and Light fares cannot be changed.' },
  { id: 'refund', q: 'How do refunds work?', a: 'The refund is worked out from the fare you bought and shown before you cancel. It never goes above what you paid and goes back to the card you used.' },
  { id: 'pets', q: 'Can I bring my dog?', a: 'Small pets in a carrier ride free on trains. Ferries take pets for €25. Flights take pets under 8 kg in the cabin for €45. Coaches do not take pets.' },
  { id: 'car', q: 'Can I take my car on the ferry?', a: 'Yes on most ferries: add a car, motorbike, camper or van. Fast foot-passenger boats, such as Naples to Capri and Split to Hvar, do not carry vehicles.' },
  { id: 'bike', q: 'Can I take a bike?', a: 'Trains €10, coaches €15 in the hold, ferries €8, flights €50 as sports equipment.' },
  { id: 'delay', q: 'My train is late. What are my rights?', a: 'On a through-ticket, if you will arrive 60 minutes or more late you can take a refund or go on at no extra cost. A 1 to 2 hour delay can mean 25% back, more than 2 hours 50%.' },
  { id: 'bags', q: 'How much luggage can I take?', a: 'Trains, coaches and ferries: what you can carry. Flights: one small bag on Light, a 23 kg bag on Classic and Flex, or add one for €32.' },
  { id: 'kids', q: 'Do children pay?', a: 'Children are 3 to 15. They pay half on trains, coaches and ferries and 75% on flights. Under 3s travel free on a lap.' },
];
