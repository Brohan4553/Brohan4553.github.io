/* One renderer for the shop's site. The editor canvas, the phone preview, before/after, version previews and the live site all draw through it. */
'use strict';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pic = (id, small) => `img/${id}${small ? '-s' : ''}.webp`;
const altOf = id => (MEDIA.find(m => m.id === id) || {}).alt || '';
const money = n => '\u00a3' + n;
const pageTitle = id => (PAGES.find(p => p.id === id) || {}).title || id;

function siteBlock(b, o = {}) {
  const at = o.edit ? ` data-b="${b.id}" tabindex="0" role="button" aria-label="${esc(BLOCKS[b.type].name)} block, select to edit"` : '';
  const cls = `wb wb-${b.type}${b.hidden ? ' is-hidden' : ''}${o.sel === b.id ? ' is-sel' : ''}`;
  const link = (label, to) => label ? `<a class="w-btn" href="${o.edit ? '#' : `#/site/${esc(to || 'home')}`}" data-to="${esc(to || '')}">${esc(label)}</a>` : '';
  const fp = b => `object-position:${b.fx ?? 50}% ${b.fy ?? 50}%`;
  switch (b.type) {
    case 'notice': return `<div class="${cls}"${at}><p>${esc(b.text)}</p></div>`;
    case 'hero': return `<section class="${cls}"${at}><img src="${pic(b.img)}" alt="${esc(altOf(b.img))}" style="${fp(b)}"><div class="w-hero-in"><h1 class="w-h">${esc(b.head)}</h1>${b.sub ? `<p>${esc(b.sub)}</p>` : ''}${link(b.btn, b.to)}</div></section>`;
    case 'products': return `<section class="${cls}"${at}><h2 class="w-h2">${esc(b.head)}</h2><ul class="w-grid">${b.items.map(it => `<li class="w-item${it.out ? ' out' : ''}"><div class="w-ph"><img src="${pic(it.img, 1)}" alt="${esc(altOf(it.img))}" loading="lazy">${it.out ? '<span class="w-out">Sold out today</span>' : ''}</div><p class="w-n">${esc(it.name)}</p><p class="w-p">${money(it.price)}</p></li>`).join('')}</ul></section>`;
    case 'split': return `<section class="${cls}"${at}><img src="${pic(b.img, 1)}" alt="${esc(altOf(b.img))}" style="${fp(b)}" loading="lazy"><div class="w-split-t"><h2 class="w-h2">${esc(b.head)}</h2><p>${esc(b.body)}</p>${link(b.btn, b.to)}</div></section>`;
    case 'gallery': return `<section class="${cls}"${at}><h2 class="w-h2">${esc(b.head)}</h2><div class="w-gal" style="--n:${b.imgs.length}">${b.imgs.map(i => `<img src="${pic(i, 1)}" alt="${esc(altOf(i))}" loading="lazy">`).join('')}</div></section>`;
    case 'hours': return `<section class="${cls}"${at}><h2 class="w-h2">${esc(b.head)}</h2><dl class="w-hours">${b.rows.map(r => `<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl>${b.note ? `<p class="w-note">${esc(b.note)}</p>` : ''}</section>`;
    case 'contact': return `<section class="${cls}"${at}>${b.img ? `<img src="${pic(b.img, 1)}" alt="${esc(altOf(b.img))}" style="${fp(b)}" loading="lazy">` : ''}<div class="w-split-t"><h2 class="w-h2">${esc(b.head)}</h2><p>${esc(b.body)}</p><p class="w-addr">${esc(o.doc ? o.doc.site.address : '')}<br>${esc(o.doc ? o.doc.site.phone : '')}</p>${b.btn ? `<a class="w-btn" href="${o.edit ? '#' : 'tel:' + esc((o.doc ? o.doc.site.phone : '').replace(/\s/g, ''))}" data-to="">${esc(b.btn)}</a>` : ''}</div></section>`;
  }
  return '';
}

/* the whole page: the shop's header, its blocks, its footer */
function renderSite(doc, page, o = {}) {
  const blocks = (doc.pages[page] || []).filter(b => o.edit || !b.hidden);
  const nav = PAGES.map(p => `<a href="${o.edit ? '#' : `#/site/${p.id}`}" data-to="${p.id}"${p.id === page ? ' aria-current="page"' : ''}>${p.title}</a>`).join('');
  return `<div class="w-site"><header class="w-top"><a class="w-logo" href="${o.edit ? '#' : '#/site/home'}" data-to="home">${esc(doc.site.short)}</a><nav class="w-nav" aria-label="${esc(doc.site.name)}">${nav}</nav></header>
  ${blocks.map(b => siteBlock(b, { ...o, doc })).join('') || '<p class="w-empty">This page has no blocks yet.</p>'}
  <footer class="w-foot"><p class="w-logo">${esc(doc.site.name)}</p><p>${esc(doc.site.address)}</p></footer></div>`;
}

/* compare two versions of the site block by block, for review and publish */
function diffDocs(a, b) {
  const out = [];
  for (const p of PAGES) {
    const A = a.pages[p.id] || [], B = b.pages[p.id] || [];
    const ia = new Map(A.map(x => [x.id, x]));
    B.forEach((x, i) => {
      const y = ia.get(x.id);
      if (!y) out.push({ page: p.id, kind: 'added', after: x });
      else {
        const sx = JSON.stringify({ ...x, hidden: !!x.hidden }), sy = JSON.stringify({ ...y, hidden: !!y.hidden });
        if (sx !== sy) out.push({ page: p.id, kind: x.hidden && !y.hidden ? 'hidden' : !x.hidden && y.hidden ? 'shown' : 'changed', before: y, after: x });
        else if (A.indexOf(y) !== i && A.filter(z => B.some(w => w.id === z.id)).indexOf(y) !== B.filter(w => ia.has(w.id)).indexOf(x)) out.push({ page: p.id, kind: 'moved', before: y, after: x });
      }
    });
    A.forEach(y => { if (!B.some(x => x.id === y.id)) out.push({ page: p.id, kind: 'removed', before: y }); });
  }
  return out;
}
const blockLabel = (b, skip) => BLOCKS[b.type].name + (b.head && b.head !== skip ? `: ${b.head}` : !b.head && b.text ? `: ${b.text}` : '');
