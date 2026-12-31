/* Habitat journeys: visits, rent applications, posting a listing, My Habitat */
(function () {
  'use strict';
  const { D, S, save, $, $$, esc, ic, money, price, size, where, byId, title, dateTxt, toast, sheet, closeSheet, card, route, go, onMount, nextDays, slots, slotTxt, uid, href, miniPlan, reduced } = window.HB;
  const today0 = () => new Date().setHours(0, 0, 0, 0);
  const upcoming = id => S.visits.find(v => v.item === id && !v.cancelled && v.d >= today0());

  /* ---------- the visit panel (side card, phone sheet) ---------- */
  const visitBlock = (l, st = {}) => {
    const v = upcoming(l.id);
    const tab = st.tab || 'visit', sale = l.mode === 'sale';
    const tabs = `<div class="seg bk-tabs" role="tablist"><button role="tab" aria-selected="${tab === 'visit'}" data-tab="visit">Visit</button><button role="tab" aria-selected="${tab === 'more'}" data-tab="more">${sale ? 'Offer' : 'Apply'}</button></div>`;
    if (tab === 'more') return `${tabs}<div class="bk-p">${sale ? `<h3>Make an offer</h3><p>Asking ${price(l)}. Offer what you think is fair. The owner answers under My Habitat.</p><button class="btn big b-sun" data-offerb>Make an offer</button>`
      : `<h3>Apply to rent</h3><p>Three short steps: when you move, who is moving, and the costs. The owner sees it straight away.</p><dl class="sumt sm"><div><dt>Rent</dt><dd>PKR ${money(l.price)}</dd></div><div><dt>Deposit</dt><dd>PKR ${money(l.price * 2)}</dd></div></dl><a class="btn big b-sun" href="#/apply/${l.id}">Start an application</a>`}</div>`;
    if (v && !st.re) return `${tabs}<div class="bk-p bk-ok"><i class="tick">${ic('check')}</i><h3>You are visiting</h3><p class="big-d">${dateTxt(v.d, { weekday: 'long', day: 'numeric', month: 'long' })}, ${slotTxt(v.s)}</p><p>${v.how === 'video' ? 'A live video walk. The link appears under My Habitat on the day.' : `In person at ${where(l)}. The ${l.kind === 'plot' ? 'sales office' : 'owner'} meets you at the gate.`}</p><div class="frow"><button class="btn b-white" data-re>Change time</button><button class="btn b-white" data-cx>Cancel visit</button></div></div>`;
    const days = nextDays(10, l.days);
    return `${tabs}<div class="bk-p"><h3>${st.re ? 'Pick a new time' : 'Book a visit'}</h3>
      <p class="bk-l">Day</p><div class="days">${days.map(d => `<button class="day" data-day="${d.d}" ${d.ok ? '' : 'disabled'} aria-pressed="${st.d === d.d}"><small>${d.nm}</small><b>${new Date(d.d).getDate()}</b></button>`).join('')}</div>
      <p class="bk-l">Time</p><div class="slots">${st.d ? slots(l.hours).map(s => `<button class="slot" data-slot="${s}" aria-pressed="${st.s === s}">${slotTxt(s)}</button>`).join('') : '<span class="muted">Pick a day first</span>'}</div>
      <p class="bk-l">How</p><div class="seg how"><button data-how="person" aria-pressed="${st.how !== 'video'}">${ic('walk')}In person</button>${l.video ? `<button data-how="video" aria-pressed="${st.how === 'video'}">${ic('video')}Video call</button>` : ''}</div>
      <button class="btn big b-sun" data-book ${st.d && st.s ? '' : 'disabled'}>${st.d && st.s ? `Book ${dateTxt(st.d, { weekday: 'short', day: 'numeric' })} at ${slotTxt(st.s)}` : 'Book visit'}</button>
      ${st.re ? '<button class="lnk" data-keep>Keep the old time</button>' : ''}</div>`;
  };
  const wireVisit = (root, l) => {
    if (!root) return; let st = {};
    const paint = () => { root.innerHTML = visitBlock(l, st); bind(); };
    const bind = () => {
      $$('[data-tab]', root).forEach(b => b.onclick = () => { st.tab = b.dataset.tab; paint(); });
      $$('[data-day]', root).forEach(b => b.onclick = () => { st.d = +b.dataset.day; st.s = null; paint(); });
      $$('[data-slot]', root).forEach(b => b.onclick = () => { st.s = b.dataset.slot; paint(); });
      $$('[data-how]', root).forEach(b => b.onclick = () => { st.how = b.dataset.how; paint(); });
      const bk = $('[data-book]', root); if (bk) bk.onclick = () => {
        const v = upcoming(l.id);
        if (v) Object.assign(v, { d: st.d, s: st.s, how: st.how || 'person' }); else S.visits.unshift({ id: uid('v'), item: l.id, d: st.d, s: st.s, how: st.how || 'person', at: Date.now() });
        save(); st = {}; paint(); root.querySelector('.bk-ok') && root.querySelector('.bk-ok').classList.add('pop');
        toast(v ? 'Visit moved' : 'Visit booked. It is under My Habitat.'); syncAll(l);
      };
      const re = $('[data-re]', root); if (re) re.onclick = () => { st = { re: true }; paint(); };
      const kp = $('[data-keep]', root); if (kp) kp.onclick = () => { st = {}; paint(); };
      const cx = $('[data-cx]', root); if (cx) cx.onclick = () => { const v = upcoming(l.id); v.cancelled = true; save(); paint(); syncAll(l); toast('Visit cancelled', () => { v.cancelled = false; save(); paint(); syncAll(l); }); };
      const of = $('[data-offerb]', root); if (of) of.onclick = () => window.HB.offer(l);
    };
    root.__l = l; bind();
  };
  const syncAll = l => $$('.bk').forEach(r => { if (r.__l && r.__l.id === l.id && !r.contains(document.activeElement)) { r.innerHTML = visitBlock(l); wireVisit(r, l); } });
  const visitSheet = l => { const d = sheet(`<div class="bk">${visitBlock(l)}</div>`, 'bks'); wireVisit($('.bk', d), l); };
  window.HV = { visitBlock, wireVisit, visitSheet };

  /* ---------- rent application ---------- */
  const APPST = ['Sent', 'Owner reviewing', 'Visit', 'Agreement', 'Keys'];
  route(/^\/apply\/([\w-]+)$/, ([id], q) => {
    const l = byId(id); if (!l || l.mode !== 'rent') return { html: '<section class="flow"><p class="empty">This place is not for rent.</p></section>' };
    const step = +(q.step || 1); const dr = JSON.parse(sessionStorage.getItem('hab-app-' + id) || '{}');
    const ex = S.apps.find(a => a.item === id && !a.withdrawn); if (ex) { setTimeout(() => go('#/app/' + ex.id)); return { html: '' }; }
    onMount(() => {
      const f = $('form.fstep'); f.onsubmit = e => {
        e.preventDefault(); $$('.err', f).forEach(x => x.remove()); const keep = o => sessionStorage.setItem('hab-app-' + id, JSON.stringify(Object.assign(dr, o)));
        const bad = (el, m) => { el.insertAdjacentHTML('afterend', `<small class="err">${m}</small>`); return true; };
        if (step === 1) { if (!f.mv.value) return bad(f.mv, 'Pick the day you would move in.'); keep({ mv: f.mv.value, ppl: f.ppl.value, who: f.who.value }); go(`#/apply/${id}?step=2`); }
        else if (step === 2) { let b = false; if (f.nm.value.trim().length < 2) b = bad(f.nm, 'Add your name.'); if (f.ph.value.replace(/\D/g, '').length < 10) b = bad(f.ph, 'Add a phone number with at least 10 digits.'); if (b) return; keep({ nm: f.nm.value.trim(), ph: f.ph.value, job: f.job.value.trim(), inc: f.inc.value }); go(`#/apply/${id}?step=3`); }
        else { const a = Object.assign({ id: uid('a'), item: id, at: Date.now(), stage: 0, msg: f.msg.value.slice(0, 400) }, dr); S.apps.unshift(a); save(); sessionStorage.removeItem('hab-app-' + id); go('#/app/' + a.id + '?new=1'); }
      };
    });
    const min = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10);
    return {
      title: 'Apply to rent', nav: 'rent', page: 'flow', html: `
      <section class="flow">
        <nav class="crumb"><a href="#/l/${id}">${esc(title(l))}</a>${ic('chev')}<span>Apply</span></nav>
        <ol class="fsteps">${['Moving', 'About you', 'Costs and send'].map((x, i) => `<li class="${i + 1 < step ? 'done' : i + 1 === step ? 'on' : ''}"><i>${i + 1 < step ? ic('check') : i + 1}</i>${x}</li>`).join('')}</ol>
        <div class="fgrid"><form class="fstep" novalidate>
        ${step === 1 ? `<h1 class="cond">When would you move in?</h1>
          <label class="fl"><span>Move-in day</span><input type="date" name="mv" min="${min}" value="${dr.mv || ''}"></label>
          <label class="fl"><span>How many people</span><select name="ppl">${[1, 2, 3, 4, 5, 6, '7 or more'].map(n => `<option ${String(dr.ppl) === String(n) ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
          <fieldset class="fl"><legend>Who is moving</legend>${['A family', 'Working professionals', 'Students'].map((w, i) => `<label class="opt sm"><input type="radio" name="who" value="${w}" ${(dr.who || 'A family') === w ? 'checked' : ''}><span><b>${w}</b></span></label>`).join('')}</fieldset>
          <button class="btn big b-ink">Continue</button>`
        : step === 2 ? `<h1 class="cond">A little about you</h1>
          <label class="fl"><span>Name</span><input name="nm" autocomplete="name" value="${esc(dr.nm || '')}"></label>
          <label class="fl"><span>Phone</span><input name="ph" inputmode="tel" autocomplete="tel" value="${esc(dr.ph || '')}"></label>
          <label class="fl"><span>Work (optional)</span><input name="job" placeholder="For example, teacher at a school in Gulberg" value="${esc(dr.job || '')}"></label>
          <label class="fl"><span>Household income a month (optional)</span><select name="inc">${['Prefer not to say', 'Under 2 lakh', '2 to 5 lakh', '5 to 10 lakh', 'Over 10 lakh'].map(x => `<option ${dr.inc === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
          <p class="note">Sample only. Nothing you type leaves this page.</p>
          <div class="frow"><a class="btn big b-white" href="#/apply/${id}?step=1">Back</a><button class="btn big b-ink">Continue</button></div>`
          : `<h1 class="cond">Check the costs, then send</h1>
          <dl class="sumt"><div><dt>Rent</dt><dd>PKR ${money(l.price)} a month</dd></div><div><dt>Security deposit, returned at the end</dt><dd>PKR ${money(l.price * 2)}</dd></div><div><dt>Advance</dt><dd>PKR ${money(l.price)}</dd></div><div class="tot"><dt>Due when you sign</dt><dd>PKR ${money(l.price * 4)}</dd></div></dl>
          <label class="fl"><span>A note to the owner (optional)</span><textarea name="msg" rows="3" placeholder="For example, why this place suits you"></textarea></label>
          <div class="frow"><a class="btn big b-white" href="#/apply/${id}?step=2">Back</a><button class="btn big b-sun">Send application</button></div>`}
        </form><aside class="fside"><img src="img/${l.img}.webp" alt=""><b>${esc(title(l))}</b><span>${where(l)}</span><b class="pr">${price(l)}</b></aside></div>
      </section>`
    };
  });

  route(/^\/app\/([\w-]+)$/, ([id], q) => {
    const a = S.apps.find(x => x.id === id); if (!a) return { html: '<section class="flow"><p class="empty">That application is not here. <a href="#/me?t=apps">My Habitat</a></p></section>' };
    const l = byId(a.item);
    const next = ['The owner opens your application.', 'The owner asks to meet you at the house.', 'You visit and agree terms.', 'Read and sign the agreement.', 'Pick up the keys on your move-in day.'];
    onMount(() => {
      const nx = $('[data-next]'); if (nx) nx.onclick = () => { if (a.stage === 2) return sign(); a.stage++; save(); window.HB.render(); };
      const sign = () => { const d = sheet(`<h2 class="cond">Rent agreement</h2><dl class="sumt"><div><dt>Place</dt><dd>${esc(title(l))}</dd></div><div><dt>From</dt><dd>${dateTxt(a.mv, { day: 'numeric', month: 'long', year: 'numeric' })}</dd></div><div><dt>Term</dt><dd>11 months, then renew</dd></div><div><dt>Rent</dt><dd>PKR ${money(l.price)} a month, up 10% at renewal</dd></div><div><dt>Deposit</dt><dd>PKR ${money(l.price * 2)}, returned within 30 days of leaving</dd></div><div><dt>Notice</dt><dd>One month from either side</dd></div></dl><label class="opt sm"><input type="checkbox" data-agree><span><b>I have read this and agree</b></span></label><button class="btn big b-ink" data-sign disabled>Sign agreement</button><p class="note">A demo signature. Nothing legal happens here.</p>`); const c = $('[data-agree]', d), s = $('[data-sign]', d); c.onchange = () => s.disabled = !c.checked; s.onclick = () => { a.stage = 4; a.signed = Date.now(); save(); closeSheet(); window.HB.render(); toast('Agreement signed'); }; };
      const wd = $('[data-wd]'); if (wd) wd.onclick = () => { a.withdrawn = true; save(); go('#/me?t=apps'); toast('Application withdrawn', () => { a.withdrawn = false; save(); go('#/app/' + a.id); }); };
    });
    return {
      title: 'Your application', nav: 'me', page: 'track', html: `
      <section class="flow trk">
        ${q.new ? `<div class="okbox" data-in><i>${ic('check')}</i><div><b>Application sent to the owner.</b><span>You can follow it here and under My Habitat.</span></div></div>` : ''}
        <nav class="crumb"><a href="#/me?t=apps">My Habitat</a>${ic('chev')}<span>Application</span></nav>
        <div class="trk-top"><div><h1 class="cond">${esc(title(l))}</h1><p class="lead">${where(l)}. Moving ${dateTxt(a.mv, { day: 'numeric', month: 'long' })}, ${a.ppl} ${a.ppl == 1 ? 'person' : 'people'}.</p></div><a class="btn b-white" href="#/l/${l.id}">See the place</a></div>
        <ol class="track" data-in>${APPST.map((x, i) => `<li class="${i < a.stage || a.stage === 4 ? 'done' : i === a.stage ? 'on' : ''}" style="--i:${i}"><i>${i < a.stage || a.stage === 4 ? ic('check') : i + 1}</i><b>${x}</b></li>`).join('')}</ol>
        <div class="trk-card wide">${a.stage < 4 ? `<h2>Next</h2><p class="lead">${next[a.stage + 1] || next[4]}</p><button class="btn b-ink" data-next>${a.stage === 2 ? 'Read and sign the agreement' : 'Show the next step (demo)'}</button><p class="note">In a live Habitat the owner moves this on. Here you can step through it.</p>`
        : `<h2>Keys on ${dateTxt(a.mv, { weekday: 'long', day: 'numeric', month: 'long' })}</h2><p class="lead">Agreement signed. Bring your CNIC and the advance to pick up the keys.</p>`}</div>
        ${a.stage < 3 ? '<p class="trk-x"><button class="lnk" data-wd>Withdraw application</button></p>' : ''}
      </section>`
    };
  });

  /* ---------- list a property ---------- */
  const PHOTOS = ['i01', 'i02', 'i03', 'i04', 'i05', 'i08', 'i09', 'i10', 'i13', 'i15', 'i16', 'i18', 'i19', 'i20'];
  route(/^\/post$/, (m, q) => {
    const step = +(q.step || 1); const dr = JSON.parse(sessionStorage.getItem('hab-post') || '{"mode":"sale","kind":"home","type":"House","city":"lahore","unit":"marla","beds":3,"baths":3,"pics":[],"days":["Sat","Sun"],"from":11,"to":17}');
    const keep = () => sessionStorage.setItem('hab-post', JSON.stringify(dr));
    const types = dr.kind === 'home' ? ['House', 'Flat', 'Upper portion', 'Lower portion', 'Farmhouse'] : ['Office', 'Shop', 'Warehouse'];
    onMount(() => {
      const f = $('form.fstep'); if (!f) return;
      $$('[data-set]', f).forEach(b => b.onclick = () => { const [k, v] = b.dataset.set.split('='); dr[k] = v; if (k === 'kind') dr.type = v === 'home' ? 'House' : 'Office'; keep(); window.HB.render(); });
      $$('[data-pic]', f).forEach(b => b.onclick = () => { const p = b.dataset.pic; dr.pics = dr.pics.includes(p) ? dr.pics.filter(x => x !== p) : [...dr.pics, p].slice(0, 5); keep(); b.setAttribute('aria-pressed', dr.pics.includes(p)); $('[data-pn]', f).textContent = dr.pics.length; });
      $$('[data-day]', f).forEach(b => b.onclick = () => { const d = b.dataset.day; dr.days = dr.days.includes(d) ? dr.days.filter(x => x !== d) : [...dr.days, d]; keep(); b.setAttribute('aria-pressed', dr.days.includes(d)); });
      if (f.city) f.city.onchange = () => { dr.city = f.city.value; dr.area = ''; keep(); window.HB.render(); };
      f.onsubmit = e => {
        e.preventDefault(); $$('.err', f).forEach(x => x.remove()); const bad = (el, msg) => { el.insertAdjacentHTML('afterend', `<small class="err">${msg}</small>`); return true; };
        if (step === 2) { if (!f.area.value) return bad(f.area, 'Pick the area.'); if (!(+f.sz.value > 0)) return bad(f.sz, 'Add the size.'); Object.assign(dr, { area: f.area.value, sz: +f.sz.value, unit: f.unit.value }); }
        if (step === 3) { if (!(+f.pr.value > 0)) return bad(f.pr, 'Add a price.'); Object.assign(dr, { pr: +f.pr.value, hook: f.hook.value.trim().slice(0, 60), beds: f.beds ? +f.beds.value : 0, baths: f.baths ? +f.baths.value : 0, built: +f.built.value }); }
        if (step === 4) { if (!dr.pics.length) return bad($('.picks', f), 'Pick at least one photo.'); if (!dr.days.length) return bad($('.wkpick', f), 'Pick at least one day.'); Object.assign(dr, { from: +f.from.value, to: +f.to.value }); }
        keep();
        if (step < 5) return go('#/post?step=' + (step + 1));
        const l = build(dr); S.posts.unshift(l); save(); sessionStorage.removeItem('hab-post'); go('#/l/' + l.id); toast('Your listing is up. Find it under My Habitat.');
      };
    });
    const unitSq = { marla: D.M, kanal: D.M * 20, sqft: 1 };
    const build = d => ({ id: uid('u'), mine: true, kind: d.kind, type: d.type, mode: d.mode, city: d.city, area: d.area, sqft: Math.round(d.sz * unitSq[d.unit]), price: d.mode === 'rent' ? Math.round(d.pr * 1000) : Math.round(d.pr * 1e5), img: d.pics[0], gal: d.pics.slice(1).length ? d.pics.slice(1) : [d.pics[0]], title: d.hook || (d.mode === 'rent' ? 'ready to move in' : 'for sale by the owner'), beds: d.beds, baths: d.baths, built: d.built, agent: D.AGENTS.find(a => a.areas.includes(d.area))?.id || 'sara', owner: 'You', note: 'Posted by you on Habitat.', days: d.days, hours: [d.from, d.to], posted: 0, corner: /corner/i.test(d.hook || ''), video: false, furnished: 'Unfurnished', floors: d.type === 'House' ? 2 : 1, parking: 1, near: { school: 1, park: .5, market: 1, hospital: 3 }, features: [], floor: 'Ground floor', power: 20, ceiling: 11, frontage: 0 });
    const preview = dr.pics.length && dr.area ? build(dr) : null;
    return {
      title: 'List a property', nav: 'post', page: 'flow', html: `
      <section class="flow">
        <ol class="fsteps">${['What', 'Where', 'Details', 'Photos and visits', 'Check'].map((x, i) => `<li class="${i + 1 < step ? 'done' : i + 1 === step ? 'on' : ''}"><i>${i + 1 < step ? ic('check') : i + 1}</i>${x}</li>`).join('')}</ol>
        <form class="fstep wide" novalidate>
        ${step === 1 ? `<h1 class="cond">What are you listing?</h1>
          <p class="bk-l">I want to</p><div class="seg big">${[['sale', 'Sell'], ['rent', 'Rent it out']].map(([v, t]) => `<button type="button" data-set="mode=${v}" aria-pressed="${dr.mode === v}">${t}</button>`).join('')}</div>
          <p class="bk-l">It is</p><div class="seg big">${[['home', 'A home'], ['com', 'Commercial']].map(([v, t]) => `<button type="button" data-set="kind=${v}" aria-pressed="${dr.kind === v}">${t}</button>`).join('')}</div>
          <p class="bk-l">Type</p><div class="chips">${types.map(t => `<button type="button" class="chip ${dr.type === t ? 'on' : ''}" data-set="type=${t}">${t}</button>`).join('')}</div>
          <p class="note">Selling a plot inside a society? Societies list their plots on the map. <a href="#/plots">See plots</a>.</p>
          <button class="btn big b-ink">Continue</button>`
        : step === 2 ? `<h1 class="cond">Where is it, and how big?</h1>
          <label class="fl"><span>City</span><select name="city">${D.CITIES.map(c => `<option value="${c.id}" ${dr.city === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select></label>
          <label class="fl"><span>Area</span><select name="area"><option value="">Pick one</option>${D.AREAS.filter(a => a.city === dr.city).map(a => `<option value="${a.id}" ${dr.area === a.id ? 'selected' : ''}>${a.name}</option>`).join('')}</select></label>
          <div class="frow"><label class="fl"><span>Size</span><input name="sz" type="number" inputmode="decimal" min="1" step="0.5" value="${dr.sz || ''}"></label><label class="fl"><span>Unit</span><select name="unit">${[['marla', 'Marla'], ['kanal', 'Kanal'], ['sqft', 'Square feet']].map(([v, t]) => `<option value="${v}" ${dr.unit === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
          <p class="note">Habitat counts 1 marla as 225 sq ft. <a href="#/tools/convert">Convert other units</a>.</p>
          <div class="frow"><a class="btn big b-white" href="#/post?step=1">Back</a><button class="btn big b-ink">Continue</button></div>`
          : step === 3 ? `<h1 class="cond">Details and price</h1>
          ${dr.kind === 'home' ? `<div class="frow"><label class="fl"><span>Bedrooms</span><input name="beds" type="number" min="0" max="12" value="${dr.beds}"></label><label class="fl"><span>Bathrooms</span><input name="baths" type="number" min="0" max="12" value="${dr.baths}"></label></div>` : ''}
          <label class="fl"><span>Year built</span><input name="built" type="number" min="1950" max="2026" value="${dr.built || 2018}"></label>
          <label class="fl"><span>${dr.mode === 'rent' ? 'Rent a month, in thousands of rupees' : 'Price, in lakh'}</span><input name="pr" type="number" inputmode="decimal" min="1" value="${dr.pr || ''}"></label>
          <label class="fl"><span>What stands out, in a few words</span><input name="hook" maxlength="60" placeholder="For example, with a corner lawn" value="${esc(dr.hook || '')}"></label>
          <div class="frow"><a class="btn big b-white" href="#/post?step=2">Back</a><button class="btn big b-ink">Continue</button></div>`
            : step === 4 ? `<h1 class="cond">Photos and visit hours</h1>
          <p class="bk-l">Pick up to five. The first is the front photo. <b data-pn>${dr.pics.length}</b> picked.</p>
          <div class="picks">${PHOTOS.map(p => `<button type="button" data-pic="${p}" aria-pressed="${dr.pics.includes(p)}"><img src="img/${p}.webp" alt="${D.ROOMS[p]}" loading="lazy"><i>${ic('check')}</i></button>`).join('')}</div>
          <p class="note">Sample photos stand in for your own in this concept.</p>
          <p class="bk-l">Days people can visit</p><div class="wkpick">${D.DAYS.map(d => `<button type="button" class="day" data-day="${d}" aria-pressed="${dr.days.includes(d)}"><b>${d}</b></button>`).join('')}</div>
          <div class="frow"><label class="fl"><span>From</span><select name="from">${[9, 10, 11, 12, 14, 16].map(h => `<option value="${h}" ${dr.from === h ? 'selected' : ''}>${window.HB.hr(h)}</option>`).join('')}</select></label><label class="fl"><span>To</span><select name="to">${[13, 15, 17, 19, 20].map(h => `<option value="${h}" ${dr.to === h ? 'selected' : ''}>${window.HB.hr(h)}</option>`).join('')}</select></label></div>
          <div class="frow"><a class="btn big b-white" href="#/post?step=3">Back</a><button class="btn big b-ink">Continue</button></div>`
              : `<h1 class="cond">This is how it will look</h1>
          ${preview ? `<div class="cards c3 prev">${card(preview, { nocmp: true })}</div>` : '<p class="empty">Something is missing. Go back a step.</p>'}
          <div class="frow"><a class="btn big b-white" href="#/post?step=4">Back</a><button class="btn big b-sun">Post listing</button></div>`}
        </form>
      </section>`
    };
  });

  /* ---------- My Habitat ---------- */
  route(/^\/me$/, (m, q) => {
    const vs = S.visits.filter(v => !v.cancelled).sort((a, b) => a.d - b.d), up = vs.filter(v => v.d >= today0()), past = vs.filter(v => v.d < today0());
    const holds = S.holds.filter(h => !h.cancelled), apps = S.apps.filter(a => !a.withdrawn);
    const T = [['visits', 'Visits', up.length], ['holds', 'Plot holds', holds.length], ['apps', 'Applications', apps.length], ['offers', 'Offers', S.offers.length], ['saved', 'Saved', S.saved.length], ['searches', 'Searches', S.searches.length], ['posts', 'Your listings', S.posts.length]];
    const t = q.t || (T.find(x => x[2]) || T[0])[0];
    onMount(() => {
      $$('[data-rmsearch]').forEach(b => b.onclick = () => { const i = S.searches.findIndex(s => s.id === b.dataset.rmsearch); const [s] = S.searches.splice(i, 1); save(); window.HB.render(); toast('Search removed', () => { S.searches.splice(i, 0, s); save(); window.HB.render(); }); });
      $$('[data-al]').forEach(sel => sel.onchange = () => { S.searches.find(s => s.id === sel.dataset.al).alert = sel.value; save(); toast('Alert updated'); });
      $$('[data-down]').forEach(b => b.onclick = () => { const i = S.posts.findIndex(p => p.id === b.dataset.down); const [p] = S.posts.splice(i, 1); save(); window.HB.render(); toast('Listing taken down', () => { S.posts.splice(i, 0, p); save(); window.HB.render(); }); });
      $$('[data-vre]').forEach(b => b.onclick = () => visitSheet(byId(b.dataset.vre)));
      $$('[data-vcx]').forEach(b => b.onclick = () => { const v = S.visits.find(x => x.id === b.dataset.vcx); v.cancelled = true; save(); window.HB.render(); toast('Visit cancelled', () => { v.cancelled = false; save(); window.HB.render(); }); });
    });
    const thumb = l => l.kind === 'plot' ? miniPlan(l) : `<img src="img/${l.img}.webp" alt="">`;
    const body = {
      visits: () => up.length || past.length ? `${up.map(v => { const l = byId(v.item); return `<article class="mrow">${thumb(l)}<div><b>${dateTxt(v.d, { weekday: 'long', day: 'numeric', month: 'long' })}, ${window.HB.slotTxt(v.s)}</b><a href="${href(l)}">${esc(title(l))}</a><small>${v.how === 'video' ? 'Video call' : 'In person, ' + where(l)}</small></div><div class="mr-a"><button class="btn sm b-white" data-vre="${l.id}">Change</button><button class="btn sm b-white" data-vcx="${v.id}">Cancel</button></div></article>`; }).join('')}
        ${past.length ? `<h3 class="mh3">Past visits</h3>${past.map(v => { const l = byId(v.item); return `<article class="mrow past">${thumb(l)}<div><b>${dateTxt(v.d)}</b><a href="${href(l)}">${esc(title(l))}</a></div></article>`; }).join('')}` : ''}` : empty('No visits booked yet.', 'Open any home and pick a day and time in the visit panel.', '#/search', 'Find a home'),
      holds: () => holds.length ? holds.map(h => { const p = byId(h.plot), sg = window.HP.stage(h); return `<article class="mrow">${miniPlan(p)}<div><b>${window.HB.plotTitle(p)}</b><span>${esc(window.HP.soc(p.soc).name)}</span><div class="mini-trk">${[0, 1, 2, 3, 4].map(i => `<i class="${i < sg ? 'done' : i === sg ? 'on' : ''}"></i>`).join('')}</div><small>${['Held until ' + dateTxt(h.until), 'Papers ready', 'Transfer booked', 'Transferred', 'Possession'][sg]}</small></div><div class="mr-a"><a class="btn sm b-ink" href="#/track/${h.id}">Open</a></div></article>`; }).join('') : empty('No plots held.', 'Pick a free plot on a society map and hold it for seven days.', '#/plots', 'See plots'),
      apps: () => apps.length ? apps.map(a => { const l = byId(a.item); return `<article class="mrow">${thumb(l)}<div><b>${esc(title(l))}</b><span>${where(l)}</span><div class="mini-trk">${[0, 1, 2, 3, 4].map(i => `<i class="${i < a.stage || a.stage === 4 ? 'done' : i === a.stage ? 'on' : ''}"></i>`).join('')}</div><small>${APPST[a.stage]}</small></div><div class="mr-a"><a class="btn sm b-ink" href="#/app/${a.id}">Open</a></div></article>`; }).join('') : empty('No rent applications.', 'Find a place to rent and apply in three steps.', '#/search?mode=rent', 'Homes to rent'),
      offers: () => S.offers.length ? S.offers.map(o => { if (o.proj) { const pj = D.PROJECTS.find(x => x.id === o.proj); return `<article class="mrow"><img src="img/${pj.img}.webp" alt=""><div><b>Asked about a ${esc(o.unit)}</b><a href="#/project/${pj.id}">${pj.name}</a><small>Sent ${dateTxt(o.at)}. The sales office would call back.</small></div></article>`; } const l = byId(o.item); return `<article class="mrow">${thumb(l)}<div><b>Offer of PKR ${money(o.amount)}</b><a href="${href(l)}">${esc(title(l))}</a><small>Sent ${dateTxt(o.at)}. Waiting for the ${l.kind === 'plot' ? 'seller' : 'owner'}.</small></div></article>`; }).join('') : empty('No offers made.', 'Make an offer from any home or plot for sale.', '#/search', 'Browse'),
      saved: () => S.saved.length ? `<div class="cards c3">${S.saved.map(byId).filter(Boolean).map((l, i) => card(l, { i })).join('')}</div>` : empty('Nothing saved yet.', 'Tap the heart on any card to keep it here.', '#/search', 'Browse'),
      searches: () => S.searches.length ? S.searches.map(s => { const n = window.HB.filter(s.q).r.length; return `<article class="mrow srch"><i class="sic">${ic('bell')}</i><div><a href="#/search?${new URLSearchParams(s.q)}"><b>${esc(s.name)}</b></a><small>${n} match now${n > s.count ? `, ${n - s.count} new since you saved it` : ''}</small></div><div class="mr-a"><label class="sel sm">${ic('down')}<select data-al="${s.id}" aria-label="Alerts">${[['now', 'As they come'], ['day', 'Daily'], ['week', 'Weekly'], ['off', 'No alerts']].map(([v, t]) => `<option value="${v}" ${s.alert === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label><button class="btn sm b-white" data-rmsearch="${s.id}">Remove</button></div></article>`; }).join('') : empty('No saved searches.', 'Save a search from any results page and new matches show up here.', '#/search', 'Start a search'),
      posts: () => S.posts.length ? S.posts.map(p => `<article class="mrow">${thumb(p)}<div><b>${esc(title(p))}</b><span>${where(p)}, ${price(p)}</span><small>${S.visits.filter(v => v.item === p.id && !v.cancelled).length} visits booked</small></div><div class="mr-a"><a class="btn sm b-white" href="#/l/${p.id}">View</a><button class="btn sm b-white" data-down="${p.id}">Take down</button></div></article>`).join('') : empty('You have not listed anything.', 'List a home or a commercial place in five short steps.', '#/post', 'List a property')
    };
    return {
      title: 'My Habitat', nav: 'me', page: 'me', html: `
      <section class="me-h"><h1 class="cond">My Habitat</h1><p class="lead">Everything you have booked, held, saved and sent. It stays on this device.</p></section>
      <section class="me-tabs" role="tablist">${T.map(([k, n, c], i) => `<a role="tab" aria-selected="${t === k}" class="mt ${t === k ? 'on' : ''}" href="#/me?t=${k}" style="--i:${i}"><b>${c}</b><span>${n}</span></a>`).join('')}</section>
      <section class="me-b" data-in>${body[t]()}</section>`
    };
  });
  const empty = (h, p, href, cta) => `<div class="empty"><h2>${h}</h2><p>${p}</p><a class="btn b-ink" href="${href}">${cta}</a></div>`;
})();
