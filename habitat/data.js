/* Habitat sample data. Every listing, owner, agent, price and trend here is made up for the concept.
   One schema: { id, kind: home|plot|com, type, mode: sale|rent, city, area, sqft, price, ... }
   Units: 1 marla = 225 sq ft (the size most Lahore societies use), 1 kanal = 20 marla, Karachi homes and plots in square yards. */
(function () {
  'use strict';
  let seed = 31122026;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = a => a[Math.floor(rnd() * a.length)];
  const M = 225;

  const CITIES = [
    { id: 'lahore', name: 'Lahore' }, { id: 'karachi', name: 'Karachi' }, { id: 'islamabad', name: 'Islamabad' }];

  /* x,y place the area on the schematic city map (0-100). rate = sale price of a built house per marla, in lakh (sample). */
  const AREAS = [
    { id: 'gulberg', name: 'Gulberg III', city: 'lahore', x: 52, y: 38, rate: 42, note: 'Central, busy main roads, the canal a few minutes away.', near: ['Liberty market', 'Canal road', 'Hospitals on Main Boulevard'] },
    { id: 'model', name: 'Model Town', city: 'lahore', x: 58, y: 66, rate: 32, note: 'Old trees, wide plots, quiet inner streets and a big central park.', near: ['Model Town park', 'Link road markets', 'Schools on Bank Square'] },
    { id: 'johar', name: 'Johar Town', city: 'lahore', x: 30, y: 72, rate: 20, note: 'Newer blocks, more flats and portions, close to the expo centre.', near: ['Emporium area', 'Expo centre', 'Canal road west'] },
    { id: 'cantt', name: 'Cantt', city: 'lahore', x: 74, y: 30, rate: 36, note: 'Leafy and orderly, close to the airport road.', near: ['Fortress area', 'Airport road', 'Clubs and parks'] },
    { id: 'garden', name: 'Garden Town', city: 'lahore', x: 46, y: 56, rate: 30, note: 'Between Gulberg and Model Town, mixed houses and offices.', near: ['Kalma chowk', 'Ferozepur road', 'Colleges'] },
    { id: 'sheesham', name: 'Sheesham Enclave', city: 'lahore', x: 18, y: 40, rate: 16, society: 'se', note: 'A gated society on the city edge. Plots by block, homes being built street by street.', near: ['Society mosque', 'Block B park', 'Ring road exit'] },
    { id: 'clifton', name: 'Clifton', city: 'karachi', x: 44, y: 78, rate: 60, note: 'By the sea, apartments and large old houses.', near: ['Seaview', 'Boat basin', 'Schools on Block 5'] },
    { id: 'pechs', name: 'PECHS', city: 'karachi', x: 56, y: 52, rate: 34, note: 'Central and established, shops on Tariq road.', near: ['Tariq road', 'Shahrah-e-Faisal', 'Hospitals'] },
    { id: 'gulshan', name: 'Gulshan-e-Iqbal', city: 'karachi', x: 66, y: 34, rate: 22, note: 'Large and busy, flats and family houses, universities nearby.', near: ['University road', 'Maskan chowrangi', 'Parks'] },
    { id: 'nazim', name: 'North Nazimabad', city: 'karachi', x: 40, y: 22, rate: 20, note: 'Planned blocks, schools close by, steady rents.', near: ['Hydari market', 'Schools', 'Board office'] },
    { id: 'neem', name: 'Neem Gardens', city: 'karachi', x: 18, y: 44, rate: 12, society: 'ng', note: 'A society on the highway side. Plots in square yards, possession block by block.', near: ['Highway gate', 'Community centre', 'Central park'] },
    { id: 'f7', name: 'F-7', city: 'islamabad', x: 48, y: 24, rate: 95, note: 'Hills behind, Jinnah Super market in the middle, the city\'s most asked-for sector.', near: ['Jinnah Super', 'Margalla road', 'Schools'] },
    { id: 'e11', name: 'E-11', city: 'islamabad', x: 22, y: 30, rate: 38, note: 'Flats and houses under the hills, quick to the motorway.', near: ['Golra road', 'Markets', 'Margalla hills'] },
    { id: 'g13', name: 'G-13', city: 'islamabad', x: 26, y: 62, rate: 24, note: 'Planned sector, quieter, good for first homes.', near: ['Kashmir highway', 'Markaz', 'Parks'] },
    { id: 'blue', name: 'Blue Area', city: 'islamabad', x: 60, y: 44, rate: 0, note: 'The office spine of the city. Offices and shops only.', near: ['Jinnah avenue', 'Banks', 'Hotels'] },
    { id: 'amaltas', name: 'Amaltas Town', city: 'islamabad', x: 72, y: 72, rate: 16, society: 'at', note: 'A newer society off the expressway. Plots, a few homes, a farm-plot phase behind it.', near: ['Expressway gate', 'Society school', 'Lake view park'] },
    { id: 'chinar', name: 'Chinar Hills', city: 'islamabad', x: 86, y: 40, rate: 7, society: 'ch', note: 'Farmhouses and farm plots in the low hills outside the city.', near: ['Lake road', 'Hill trails', 'Village market'] }
  ];
  const AREA = Object.fromEntries(AREAS.map(a => [a.id, a]));

  const AGENTS = [
    { id: 'sara', name: 'Sara Qureshi', agency: 'Canal Side Properties', city: 'lahore', since: 2016, areas: ['gulberg', 'garden', 'model'] },
    { id: 'bilal', name: 'Bilal Haider', agency: 'Haider & Sons Estate', city: 'lahore', since: 2011, areas: ['cantt', 'gulberg'] },
    { id: 'hina', name: 'Hina Javed', agency: 'Sheesham Enclave sales office', city: 'lahore', since: 2021, areas: ['sheesham', 'johar'] },
    { id: 'omar', name: 'Omar Siddiqui', agency: 'Seaview Realty', city: 'karachi', since: 2014, areas: ['clifton', 'pechs'] },
    { id: 'ayesha', name: 'Ayesha Memon', agency: 'Gulshan Homes', city: 'karachi', since: 2018, areas: ['gulshan', 'nazim', 'neem'] },
    { id: 'faisal', name: 'Faisal Abbasi', agency: 'Margalla Estates', city: 'islamabad', since: 2009, areas: ['f7', 'e11'] },
    { id: 'zara', name: 'Zara Malik', agency: 'Capital Office Space', city: 'islamabad', since: 2019, areas: ['blue', 'g13'] },
    { id: 'kamran', name: 'Kamran Butt', agency: 'Amaltas Town sales office', city: 'islamabad', since: 2022, areas: ['amaltas', 'chinar'] }
  ];
  const agentFor = area => (AGENTS.find(a => a.areas.includes(area)) || AGENTS[0]).id;

  const INTERIORS = ['i01', 'i02', 'i03', 'i04', 'i05', 'i08', 'i09', 'i10', 'i11', 'i12', 'i13', 'i14', 'i15', 'i16', 'i17', 'i18', 'i19', 'i20', 'i21'];
  const ROOMS = { i01: 'Lounge', i02: 'Double-height lounge', i03: 'Kitchen and dining', i04: 'Lounge', i05: 'Open plan ground floor', i08: 'Dining', i09: 'Kitchen', i10: 'Kitchen', i11: 'TV lounge', i12: 'Covered terrace', i13: 'Family lounge', i14: 'Family lounge', i15: 'Entrance hall', i16: 'Kitchen', i17: 'Kitchen', i18: 'Drawing room', i19: 'Sitting room', i20: 'Drawing room', i21: 'Kitchen' };

  /* homes: img, type, mode, area, size (marla for houses, sq ft covered for flats), beds, baths, built, hook */
  const HOMES = [
    ['h01', 'House', 'sale', 'gulberg', 20, 5, 6, 2022, 'with an infinity pool'],
    ['h02', 'House', 'sale', 'f7', 20, 6, 7, 2021, 'with a pool and roof terrace'],
    ['h03', 'House', 'sale', 'clifton', 40, 6, 7, 2020, 'with a pool and lawn'],
    ['h04', 'House', 'sale', 'cantt', 20, 5, 5, 2017, 'under old trees'],
    ['h05', 'House', 'sale', 'pechs', 12, 4, 5, 2019, 'with balconies on every room'],
    ['h06', 'House', 'sale', 'e11', 10, 4, 5, 2023, 'with a double-height lounge'],
    ['h07', 'House', 'sale', 'model', 20, 5, 6, 2018, 'around a pool courtyard'],
    ['h08', 'Farmhouse', 'sale', 'chinar', 80, 5, 6, 2016, 'with a meadow garden'],
    ['h09', 'House', 'sale', 'johar', 10, 5, 6, 2023, 'with a roof terrace'],
    ['h10', 'House', 'rent', 'model', 10, 4, 4, 2009, 'with a front lawn'],
    ['h11', 'Farmhouse', 'sale', 'chinar', 100, 4, 5, 2012, 'on the hill road'],
    ['h12', 'Farmhouse', 'rent', 'chinar', 40, 3, 3, 2015, 'in timber and stone'],
    ['h13', 'House', 'rent', 'g13', 8, 3, 4, 2020, 'with a two-car garage'],
    ['h14', 'House', 'rent', 'cantt', 20, 4, 4, 2006, 'with a wrap-around verandah'],
    ['h15', 'House', 'sale', 'sheesham', 10, 4, 5, 2024, 'on a corner with a plunge pool'],
    ['h16', 'House', 'sale', 'gulberg', 12, 4, 5, 2021, 'with glass across the back'],
    ['h17', 'House', 'sale', 'amaltas', 10, 4, 5, 2023, 'around a white courtyard'],
    ['h18', 'House', 'sale', 'f7', 40, 6, 7, 2015, 'with a hillside lawn'],
    ['h19', 'House', 'rent', 'garden', 10, 4, 5, 2022, 'on a corner'],
    ['h20', 'House', 'sale', 'nazim', 10, 4, 4, 2021, 'with a roof terrace'],
    ['h21', 'House', 'sale', 'sheesham', 20, 4, 5, 2024, 'on one floor with a wide drive'],
    ['h22', 'House', 'sale', 'clifton', 40, 6, 7, 2019, 'with a long pool'],
    ['h23', 'House', 'sale', 'e11', 20, 5, 6, 2022, 'with a glass gable lounge'],
    ['h24', 'House', 'rent', 'johar', 7, 3, 4, 2018, 'on a corner'],
    ['h25', 'House', 'rent', 'gulshan', 12, 4, 4, 2017, 'with a covered garage'],
    ['h26', 'House', 'sale', 'amaltas', 12, 4, 4, 2024, 'around a garden court'],
    ['h27', 'House', 'sale', 'pechs', 20, 5, 6, 2016, 'with palms and a lawn'],
    ['h28', 'Lower portion', 'rent', 'garden', 10, 3, 3, 2014, 'with its own gate'],
    ['h29', 'Farmhouse', 'sale', 'chinar', 120, 6, 7, 2018, 'with a huge lawn'],
    ['h30', 'House', 'rent', 'neem', 10, 4, 5, 2023, 'with a two-car garage'],
    ['h31', 'Farmhouse', 'sale', 'chinar', 160, 5, 5, 2008, 'among old trees'],
    ['h32', 'House', 'rent', 'cantt', 8, 3, 4, 2021, 'with a terrace garden'],
    ['h33', 'House', 'sale', 'sheesham', 10, 4, 5, 2025, 'in grey structure, finish it your way'],
    ['h34', 'House', 'sale', 'f7', 20, 4, 5, 2023, 'with a pool and wide lawn'],
    ['h35', 'House', 'rent', 'e11', 12, 4, 5, 2022, 'with a wide drive'],
    ['h36', 'House', 'sale', 'gulberg', 40, 7, 8, 2014, 'with a formal garden'],
    ['h37', 'House', 'sale', 'clifton', 20, 5, 6, 2021, 'above its own pool'],
    ['f01', 'Flat', 'sale', 'clifton', 2400, 3, 3, 2020, 'with a sea-side balcony'],
    ['f02', 'Flat', 'rent', 'e11', 1350, 2, 2, 2021, 'with a balcony on the park side'],
    ['f03', 'Flat', 'sale', 'gulberg', 1850, 3, 3, 2023, 'high up, with hill views'],
    ['f04', 'Flat', 'rent', 'clifton', 2100, 3, 3, 2019, 'with two balconies'],
    ['f05', 'Flat', 'sale', 'gulshan', 1250, 2, 2, 2018, 'near University road'],
    ['f06', 'Flat', 'rent', 'f7', 1700, 3, 3, 2022, 'facing the hills'],
    ['f07', 'Penthouse', 'sale', 'clifton', 4200, 4, 5, 2023, 'with a planted terrace'],
    ['f08', 'Flat', 'rent', 'johar', 1150, 2, 2, 2020, 'with a sunny balcony'],
    ['f09', 'Flat', 'sale', 'pechs', 1600, 3, 3, 2016, 'on a quiet lane'],
    ['f10', 'Flat', 'rent', 'gulberg', 1900, 3, 3, 2024, 'on the 14th floor'],
    ['f11', 'Upper portion', 'rent', 'model', 1800, 3, 3, 2010, 'with a separate stair']
  ];

  const NOTES = [
    'We built this house for our family and are moving to be near our parents. The street is quiet in the evenings.',
    'The house gets morning sun in the lounge and afternoon shade on the lawn.',
    'Recently repainted inside. The kitchen was redone last year.',
    'Two minutes on foot to the park. The gate guard knows every family on the street.',
    'We are moving abroad for work. I can show the house myself on weekends.',
    'Water and gas connections are in our name and will transfer with the sale.',
    'Solar panels on the roof cover most of the day load in summer.',
    'Parking for three cars inside the gate, one more on the street.'
  ];
  const RNOTES = [
    'We live upstairs and look after the place ourselves. Repairs are done within the week.',
    'Bills are on separate meters, so you only pay for what you use.',
    'The house has been rented to one family for six years. They are moving cities.',
    'Water comes twice a day and fills the roof tank, so there is always enough.',
    'Families preferred. Pets are fine if the lawn is looked after.',
    'The rent includes the gardener twice a week and the gate guard.'
  ];
  const OWNERS = ['Farah K.', 'Usman R.', 'Nadia S.', 'Ali T.', 'Mehwish A.', 'Tariq J.', 'Sana B.', 'Hamza N.', 'Rabia F.', 'Imran Q.'];
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const listings = [];
  const sizeOf = (type, size) => (type === 'Flat' || type === 'Penthouse' || type === 'Upper portion') ? size : size * M;
  HOMES.forEach((r, i) => {
    const [img, type, mode, area, size, beds, baths, built, hook] = r;
    const a = AREA[area]; const sqft = sizeOf(type, size);
    const marla = sqft / M; const flat = img[0] === 'f';
    let price = (flat ? marla * a.rate * 1.2 : marla * a.rate) * 1e5 * (0.9 + (built - 2005) * 0.008);
    if (mode === 'rent') price = price * (flat ? 0.005 : 0.0048);
    price = mode === 'rent' ? Math.round(price / 5000) * 5000 : Math.round(price / 5e5) * 5e5;
    const gal = []; let k = (i * 5) % INTERIORS.length;
    while (gal.length < 5) { const g = INTERIORS[k % INTERIORS.length]; if (!gal.includes(g)) gal.push(g); k += 3; }
    const vd = DAYS.filter(() => rnd() > .38); if (vd.length < 2) vd.push('Sat', 'Sun');
    listings.push({
      id: img, kind: 'home', type, mode, city: a.city, area, sqft, beds, baths, built, price, img, gal,
      title: hook, agent: agentFor(area), owner: OWNERS[i % OWNERS.length], note: mode === 'rent' ? RNOTES[i % RNOTES.length] : NOTES[i % NOTES.length],
      days: [...new Set(vd)], hours: pick([[10, 13], [16, 19], [11, 17], [17, 20]]),
      posted: 1 + Math.floor(rnd() * 26), corner: /corner/.test(hook), video: rnd() > .45,
      furnished: mode === 'rent' ? pick(['Unfurnished', 'Semi furnished', 'Furnished']) : 'Unfurnished',
      floors: flat ? 1 : (beds >= 5 ? 3 : 2), parking: flat ? 1 : 1 + Math.floor(beds / 2),
      near: { school: +(0.3 + rnd() * 2.4).toFixed(1), park: +(0.1 + rnd() * 1.2).toFixed(1), market: +(0.4 + rnd() * 2.6).toFixed(1), hospital: +(1 + rnd() * 5).toFixed(1) },
      features: ['Backup power', 'Servant quarter', 'Store room', 'Lawn', 'Roof access', 'Drawing room', 'Gas', 'Solar panels', 'Boring water'].filter(() => rnd() > .4)
    });
  });

  /* commercial: img, type, mode, area, sq ft covered, floor, hook */
  const COMS = [
    ['c01', 'Office', 'rent', 'blue', 5400, 'Floors 3 to 5', 'glass floors above the boulevard'],
    ['c02', 'Office building', 'sale', 'e11', 32000, 'Whole building', 'with its own parking'],
    ['c03', 'Office', 'rent', 'gulberg', 3200, 'Floor 2', 'in a new glass block'],
    ['c04', 'Office', 'rent', 'clifton', 2600, 'Floor 9', 'with a corner of windows'],
    ['c06', 'Office', 'sale', 'pechs', 4100, 'Ground floor', 'with a street entrance'],
    ['c07', 'Office', 'rent', 'blue', 6800, 'Floor 6', 'next to a planted court'],
    ['c10', 'Shop', 'rent', 'gulberg', 650, 'Ground floor', 'in a covered arcade'],
    ['c11', 'Shop', 'sale', 'johar', 900, 'Ground floor', 'empty and ready to fit out'],
    ['c12', 'Office', 'rent', 'garden', 2900, 'Floor 4', 'open floor, ready to fit out'],
    ['c13', 'Warehouse', 'rent', 'johar', 18000, 'Ground floor', 'with a high clear ceiling'],
    ['c14', 'Warehouse', 'sale', 'neem', 24000, 'Whole building', 'with a roller door on the highway side'],
    ['c15', 'Warehouse', 'rent', 'gulshan', 12000, 'Ground floor', 'with covered loading'],
    ['c16', 'Warehouse', 'rent', 'nazim', 15000, 'Ground floor', 'with three loading docks'],
    ['c17', 'Warehouse', 'sale', 'amaltas', 30000, 'Whole building', 'with racking already in'],
    ['c18', 'Office', 'rent', 'f7', 2200, 'Floor 1', 'with a shared reception']
  ];
  COMS.forEach((r, i) => {
    const [img, type, mode, area, sqft, floor, hook] = r; const a = AREA[area];
    const perSqft = { Office: 32000, 'Office building': 26000, Shop: 52000, Warehouse: 9000 }[type] * (a.city === 'islamabad' ? 1.1 : 1);
    let price = sqft * perSqft; if (mode === 'rent') price = sqft * ({ Office: 190, 'Office building': 150, Shop: 420, Warehouse: 55 }[type]);
    price = mode === 'rent' ? Math.round(price / 5000) * 5000 : Math.round(price / 5e5) * 5e5;
    const vd = DAYS.slice(0, 5).filter(() => rnd() > .3); if (vd.length < 2) vd.push('Mon', 'Thu');
    listings.push({
      id: img, kind: 'com', type, mode, city: a.city, area, sqft, price, img, gal: [img], title: hook, agent: agentFor(area), floor,
      days: [...new Set(vd)], hours: [10, 17], posted: 1 + Math.floor(rnd() * 26), video: rnd() > .5,
      power: type === 'Warehouse' ? 60 + Math.round(rnd() * 8) * 10 : 20 + Math.round(rnd() * 6) * 10,
      ceiling: type === 'Warehouse' ? 24 + Math.round(rnd() * 3) * 4 : 10 + Math.round(rnd() * 2),
      parking: type === 'Shop' ? 'Shared, in front' : (type === 'Warehouse' ? 'Yard for 2 trucks' : Math.round(sqft / 800) + ' spaces'),
      frontage: type === 'Shop' ? 18 + Math.round(rnd() * 10) : (type === 'Warehouse' ? 60 + Math.round(rnd() * 40) : 0),
      near: { school: 0, park: +(0.2 + rnd()).toFixed(1), market: +(0.1 + rnd()).toFixed(1), hospital: +(1 + rnd() * 4).toFixed(1) },
      note: pick(['Lift, standby generator and a guard at night.', 'Fit-out allowance for a 3 year lease.', 'Service charge covers cleaning and the generator.', 'Owner can split the floor for two tenants.'])
    });
  });

  /* societies and their plots. A plan is drawn from blocks of plot rows on a 1000 x 640 board. */
  const SOCS = [
    { id: 'se', name: 'Sheesham Enclave', area: 'sheesham', city: 'lahore', unit: 'marla', base: 9.5, img: 'a02', blocks: [['A', 5, 'ready'], ['B', 10, 'ready'], ['C', 10, 'dev'], ['D', 20, 'dev']] },
    { id: 'ng', name: 'Neem Gardens', area: 'neem', city: 'karachi', unit: 'sqyd', base: 7.2, img: 'a04', blocks: [['A', 5.33, 'ready'], ['B', 10.67, 'ready'], ['C', 5.33, 'dev'], ['D', 21.33, 'dev']] },
    { id: 'at', name: 'Amaltas Town', area: 'amaltas', city: 'islamabad', unit: 'marla', base: 11, img: 'a03', blocks: [['A', 8, 'ready'], ['B', 10, 'ready'], ['C', 20, 'dev'], ['D', 20, 'dev']] },
    { id: 'ch', name: 'Chinar Hills farm plots', area: 'chinar', city: 'islamabad', unit: 'kanal', base: 3.4, img: 'l11', farm: true, blocks: [['A', 80, 'ready'], ['B', 100, 'ready'], ['C', 120, 'dev'], ['D', 160, 'dev']] }
  ];
  const plots = []; const socPlans = {};
  SOCS.forEach(s => {
    const W = 1000, Hh = 640, road = 16, blvd = 30, cx = 500, cy = 320;
    const quads = [[30, 30], [cx + 30, 30], [30, cy + blvd / 2 + 14], [cx + 30, cy + blvd / 2 + 14]];
    const bw = cx - 60 - 30, bh = cy - blvd / 2 - 14 - 30;
    const plan = { blocks: [], parks: [], roads: [], com: [] };
    s.blocks.forEach(([B, marla, poss], bi) => {
      const [bx, by] = quads[bi]; plan.blocks.push({ B, x: bx, y: by, w: bw, h: bh, poss });
      const rows = s.farm ? 2 : 3; const rh = (bh - road * (rows - 1)) / rows;
      const pw = s.farm ? 66 + marla * 0.25 : 18 + marla * 2.1; const n = Math.floor(bw / pw);
      const parkRow = s.farm ? -1 : 1; const parkFrom = Math.floor(n / 2) - 2, parkTo = Math.floor(n / 2) + 1;
      let num = 1;
      for (let r = 0; r < rows; r++) {
        const y = by + r * (rh + road);
        if (r < rows - 1) plan.roads.push({ x: bx, y: y + rh, w: bw, h: road });
        for (let c = 0; c < n; c++) {
          const x = bx + c * (bw / n);
          if (r === parkRow && c >= parkFrom && c <= parkTo) { if (c === parkFrom) plan.parks.push({ x, y, w: (bw / n) * (parkTo - parkFrom + 1), h: rh }); continue; }
          const corner = c === 0 || c === n - 1;
          const park = !s.farm && ((r === parkRow && (c === parkFrom - 1 || c === parkTo + 1)) || (r !== parkRow && c >= parkFrom && c <= parkTo));
          const boulevard = (bi < 2 && r === rows - 1) || (bi >= 2 && r === 0);
          const roll = rnd(); const status = roll < .52 ? 'av' : roll < .66 ? 'res' : 'sold';
          const sqft = marla * M; let price = marla * s.base * 1e5 * (1 + (corner ? .1 : 0) + (park ? .08 : 0) + (boulevard ? .12 : 0)) * (poss === 'ready' ? 1.12 : 1);
          if (s.farm) price = (marla / 20) * s.base * 1e6 * (1 + (corner ? .06 : 0));
          price = Math.round(price / 1e5) * 1e5;
          const id = `${s.id}-${B}-${100 * (bi + 1) + num}`;
          plots.push({
            id, kind: 'plot', type: s.farm ? 'Farm plot' : 'Residential plot', mode: 'sale', city: s.city, area: s.area, soc: s.id, block: B,
            no: 100 * (bi + 1) + num, sqft, price, status, corner, park, boulevard, poss, papers: poss === 'ready' ? 'Allotment letter' : 'File (balloting done)',
            x: +x.toFixed(1), y: +y.toFixed(1), w: +(bw / n).toFixed(1), h: +rh.toFixed(1), plan: poss === 'dev', agent: agentFor(s.area), posted: 1 + Math.floor(rnd() * 26),
            days: ['Sat', 'Sun', 'Wed'], hours: [10, 16]
          });
          num++;
        }
      }
    });
    if (!s.farm) {
      const cw = 22, n = 10;
      for (let k = 0; k < n; k++) {
        const x = cx - 30 + 4, y = 40 + k * 54; if (y > cy - 60 && y < cy + 60) continue;
        const roll = rnd(); const status = roll < .5 ? 'av' : roll < .7 ? 'res' : 'sold';
        const marla = k % 3 === 0 ? 8 : 4; const id = `${s.id}-M-${500 + k}`;
        plots.push({
          id, kind: 'plot', type: 'Commercial plot', mode: 'sale', city: s.city, area: s.area, soc: s.id, block: 'Markaz', no: 500 + k, sqft: marla * M,
          price: Math.round(marla * s.base * 2.6 * 1e5 / 1e5) * 1e5, status, corner: k === 0 || k === n - 1, park: false, boulevard: true, poss: 'ready', papers: 'Allotment letter',
          x, y, w: cw + 30, h: 46, plan: false, agent: agentFor(s.area), posted: 1 + Math.floor(rnd() * 26), days: ['Sat', 'Sun', 'Wed'], hours: [10, 16]
        });
      }
    }
    plan.blvd = { x: 0, y: cy - blvd / 2, w: W, h: blvd }; plan.spine = { x: cx - 30, y: 0, w: 60, h: Hh };
    plan.W = W; plan.H = Hh; socPlans[s.id] = plan;
  });

  /* new projects: developer instalment plans */
  const PROJECTS = [
    { id: 'amaltas-courts', name: 'Amaltas Courts', area: 'amaltas', img: 'f12', kind: 'Apartments', by: 'Amaltas Town', ready: 'Late 2028', down: 20, months: 36, units: [['1 bed', 680, 1.15e7], ['2 bed', 1080, 1.85e7], ['3 bed', 1560, 2.7e7]], stage: 3, about: 'Four low blocks with arched loggias around a shaded court. Ground floor shops face the boulevard.' },
    { id: 'neem-heights', name: 'Neem Heights', area: 'neem', img: 'l05', kind: 'Apartments', by: 'Neem Gardens', ready: 'Mid 2029', down: 15, months: 48, units: [['2 bed', 1150, 1.4e7], ['3 bed', 1600, 2.05e7], ['Penthouse', 3100, 4.6e7]], stage: 2, about: 'Two towers on the open land behind the community centre. The digging is done and the foundations are going in.' },
    { id: 'sheesham-villas', name: 'Sheesham Phase 7 villas', area: 'sheesham', img: 'a05', kind: 'Villas', by: 'Sheesham Enclave', ready: 'Early 2028', down: 25, months: 30, units: [['5 marla villa', 1125, 1.9e7], ['8 marla villa', 1800, 2.9e7], ['10 marla villa', 2250, 3.6e7]], stage: 4, about: 'Rows of built villas on the new phase, sold with a fixed finish list. Roads and sewerage are done.' },
    { id: 'jinnah-one', name: 'Jinnah Avenue offices', area: 'blue', img: 'c05', kind: 'Offices', by: 'Capital Office Space', ready: 'Late 2027', down: 30, months: 24, units: [['Office suite', 850, 3.1e7], ['Half floor', 4200, 1.45e8], ['Full floor', 8400, 2.8e8]], stage: 5, about: 'A white office block with deep window fins. Fit-out starts floor by floor next year.' }
  ];

  /* sample price index per area: 8 half-years, rising and dipping a little */
  const trend = id => { let v = 100; const out = []; let s = 0; for (const ch of id) s += ch.charCodeAt(0); for (let k = 0; k < 8; k++) { v = v * (1 + (((s * (k + 3)) % 9) - 2.4) / 100); out.push(+v.toFixed(1)); } return out; };
  AREAS.forEach(a => { a.trend = trend(a.id); a.img = ({ gulberg: 'h16', model: 'h10', johar: 'h09', cantt: 'h04', garden: 'h19', sheesham: 'a02', clifton: 'h03', pechs: 'h27', gulshan: 'f05', nazim: 'h20', neem: 'a04', f7: 'h18', e11: 'h23', g13: 'h13', blue: 'c01', amaltas: 'a03', chinar: 'h29' })[a.id]; });

  window.HD = { M, CITIES, AREAS, AREA, AGENTS, SOCS, socPlans, PROJECTS, ROOMS, DAYS, listings, plots, homes: listings.filter(l => l.kind === 'home'), coms: listings.filter(l => l.kind === 'com') };
})();
