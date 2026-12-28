import { CATS, SUBS, RETAILERS } from './catalog.js';
import { FILTERS, allergenBit } from './flags.js';
import { ALLERGENS } from './normalize.js';
import { additive, LEVEL } from './additives.js';
import { score, band, BANDS, PARTS, weights, advantages, num, METHOD_VERSION, oilName } from './score.js';
import * as S from './store.js';
import * as Scan from './scanner.js';
import { prices, euro, span, parseEuro, amount, shopName } from './preis.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const P = { back: 'M15 5l-7 7 7 7', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16.5 16.5L21 21', home: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z', scan: 'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 8.5v7M11 8.5v7M13.5 8.5v7M16.5 8.5v7', top: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3.4 4M17 6h3a3 3 0 0 1-3.4 4', me: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.5 20.5a7.5 7.5 0 0 1 15 0', heart: 'M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.500 15.400 12 20 12 20z', save: 'M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z', cmp: 'M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3', filter: 'M4 7h16M7 12h10M10 17h4', x: 'M6 6l12 12M18 6L6 18', arr: 'M5 12h14M13 6l6 6-6 6', clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2', box: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8', img: 'M5 5h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 16l5-5 5 5 2-2 4 4', light: 'M13 3L5 14h6l-1 7 8-11h-6z', next: 'M9 5l7 7-7 7' };
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const view = $('#view'), sheet = $('#sheet');
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };
let tt; const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2600); };
const cls = s => band(s).id;
const sc = s => `<span class="sc ${cls(s)}" aria-label="${s} von 100 Punkten, ${band(s).label}">${s}</span>`;
const pic = p => `<span class="pic" data-img="${esc(p.c)}">${ic('box')}</span>`;
// Mittlerer Grundpreis je Sorte, um falsch erfasste Füllmengen zu erkennen
let TYP; const typical = sub => {
  if (!TYP) { const g = {}; TYP = {}; for (const c in S.PRICES?.p || {}) { const p = S.BY.get(c), x = p && prices(c, S.PRICES, {}, p.q)[0]?.g; if (x) ((g[p.sub] ||= {})[x.u] ||= []).push(x.c); } for (const s in g) { TYP[s] = {}; for (const u in g[s]) if (g[s][u].length >= 4) TYP[s][u] = g[s][u].sort((a, b) => a - b)[g[s][u].length >> 1]; } }
  return TYP[sub];
};
const costs = p => prices(p.c, S.PRICES, S.me.prices, p.q, typical(p.sub));
const perTxt = x => x.g ? `${euro(x.g.c)}/${x.g.u}` : '';
const day = d => new Date(d + 'T12:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'short', year: 'numeric' });
const guide = p => { const e = S.BY.get(p.c), g = e && S.GUIDE?.r[e.i]; return g || null; };
const KIND = { 1: 'gleiches Produkt, anderer Barcode', 2: 'Aktionspreis' };
const priceTag = p => { const x = costs(p)[0]; return x ? `<span class="pr"><b>${euro(x.c)}</b>${x.g ? `<small>${perTxt(x)}</small>` : ''}</span>` : guide(p) ? `<span class="pr est"><small>Richtwert</small><small>${span(guide(p)).slice(4)}</small></span>` : '<span class="pr"><small>Preis k. A.</small></span>'; };
const unitCost = p => costs(p)[0]?.g?.c ?? Infinity;
const shops = p => p.st.map(s => s === 'aldi' ? 'Aldi' : RETAILERS[s]);
const maskShops = m => S.META.rets.filter((r, i) => m & 1 << i).map(r => r === 'aldi' ? 'Aldi' : RETAILERS[r]);
const date = t => t ? new Date(t * 1000).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }) : 'unbekannt';
const aller = f => S.me.allergy.filter(a => f & allergenBit(a));

// Bilder erst laden, wenn sie in Sichtweite sind
const REG = new Map();
const io = new IntersectionObserver(es => es.forEach(async e => { if (!e.isIntersecting) return; io.unobserve(e.target); const c = e.target.dataset.img, p = REG.get(c) || S.BY.get(c); if (!p) return; try { const u = await S.image(p); if (!u) return; const im = new Image(); im.alt = ''; im.decoding = 'async'; im.referrerPolicy = 'no-referrer'; im.onload = () => e.target.replaceChildren(im); im.src = u; } catch { /* Platzhalter bleibt */ } }), { rootMargin: '500px' });
const hydrate = r => $$('[data-img]', r).forEach(e => { io.observe(e); });

const item = (p, rk) => { const a = aller(p.f); return `<button class="item ${rk ? 'rk' : ''}" data-go="p-${esc(p.c)}">${rk ? `<span class="rank">${rk}</span>` : ''}${pic(p)}<span><b>${esc(p.n)}</b><small>${esc([p.b, p.q].filter(Boolean).join(' · '))}</small><small>${esc(maskShops(p.m).slice(0, 3).join(', ') || 'Händler nicht hinterlegt')}</small>${a.length ? `<span class="tag warn">Enthält ${esc(a.map(x => ALLERGENS[x]).join(', '))}</span>` : ''}</span><span class="end">${sc(p.s)}${priceTag(p)}</span></button>`; };
const top = (h, sub, extra = '', back) => `<section class="top">${back ? `<button class="back" data-back="${back}">${ic('back')}Zurück</button>` : ''}<h1>${h}</h1>${sub ? `<p class="claim">${sub}</p>` : ''}${extra}</section>`;

/* ---------- Filter ---------- */
const F0 = () => ({ shops: [], flags: [], brand: '', min: 0, sort: 'rel' });
let F = F0();
const shopMask = l => l.reduce((m, s) => m | 1 << S.META.rets.indexOf(s) | (/^aldi-/.test(s) ? 1 << S.META.rets.indexOf('aldi') : 0), 0);
const keep = f => { const sm = shopMask(f.shops), fm = f.flags.reduce((m, k) => m | 1 << FILTERS.findIndex(x => x[0] === k), 0), b = f.brand.toLowerCase(); return p => (!sm || p.m & sm) && (p.f & fm) === fm && p.s >= f.min && (!b || p.b.toLowerCase() === b); };
const fcount = f => f.shops.length + f.flags.length + (f.brand ? 1 : 0) + (f.min ? 1 : 0);
function filterSheet(f, base, done) {
  const d = JSON.parse(JSON.stringify(f));
  const brands = () => { const n = {}; base.forEach(p => { if (p.b) n[p.b] = (n[p.b] || 0) + 1; }); return Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 120).map(x => x[0]).sort((a, b) => a.localeCompare(b, 'de')); };
  const tog = (l, k) => l.includes(k) ? l.splice(l.indexOf(k), 1) : l.push(k), bs = brands();
  const draw = () => { const y = sheet.scrollTop; sheet.innerHTML = `<div class="in"><div class="row"><h2 class="sp">Filter</h2><button class="icon" data-x aria-label="Schließen">${ic('x')}</button></div>
    <h3>Supermarkt</h3><div class="chips wrap">${Object.entries(RETAILERS).map(([k, v]) => `<button class="chip" aria-pressed="${d.shops.includes(k)}" data-s="${k}">${v}</button>`).join('')}</div>
    <h3>Eigenschaften</h3><div class="chips wrap">${FILTERS.map(([k, v]) => `<button class="chip" aria-pressed="${d.flags.includes(k)}" data-f="${k}">${v}</button>`).join('')}</div>
    ${d.flags.some(x => /frei/.test(x)) ? '<p class="small mute" style="margin-top:10px">Laktose- und glutenfrei: laut Label oder laut Zutatenliste ohne entsprechende Zutat. Bei Unverträglichkeit immer die Packung prüfen.</p>' : ''}
    <h3><label for="fb">Marke</label></h3><select class="field" id="fb"><option value="">Alle Marken</option>${bs.map(b => `<option ${b === d.brand ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select>
    <h3><label for="fm">Mindestbewertung: <span id="fmv">${d.min || 'keine'}</span></label></h3><input type="range" id="fm" min="0" max="90" step="5" value="${d.min}">
    <h3>Sortierung</h3><div class="chips wrap">${[['rel', 'Relevanz'], ['s', 'Beste Bewertung'], ['n', 'Name'], ['p', 'Günstigster Grundpreis']].map(([k, v]) => `<button class="chip" aria-pressed="${d.sort === k}" data-o="${k}">${v}</button>`).join('')}</div></div>
    <div class="foot"><button class="btn g" data-r>Zurücksetzen</button><button class="btn" data-ok></button></div>`; cnt(); sheet.scrollTop = y;
    $('#fb', sheet).onchange = e => { d.brand = e.target.value; cnt(); }; $('#fm', sheet).oninput = e => { d.min = +e.target.value; $('#fmv', sheet).textContent = d.min || 'keine'; cnt(); }; };
  const cnt = () => { $('[data-ok]', sheet).textContent = `${base.filter(keep(d)).length.toLocaleString('de-DE')} Produkte zeigen`; };
  sheet.onclick = e => { if (e.target === sheet) return sheet.close(); const b = e.target.closest('button'); if (!b) return; const s = b.dataset; if (s.s) tog(d.shops, s.s); else if (s.f) tog(d.flags, s.f); else if (s.o) d.sort = s.o; else if ('r' in s) Object.assign(d, F0()); else if ('x' in s) return sheet.close(); else if ('ok' in s) { sheet.close(); return done(d); } draw(); };
  draw(); sheet.showModal();
}
const byCost = l => l.map(p => [p, unitCost(p)]).sort((a, b) => (a[1] === b[1] ? 0 : a[1] - b[1]) || b[0].s - a[0].s).map(x => x[0]);
const sorted = (l, f) => f.sort === 'p' ? byCost(l) : f.sort === 's' ? [...l].sort((a, b) => b.s - a.s || a.i - b.i) : f.sort === 'n' ? [...l].sort((a, b) => a.n.localeCompare(b.n, 'de')) : l;
function paged(el, list, rank, n = 30) { let i = 0; const more = () => { const part = list.slice(i, i + n), h = document.createElement('div'); h.innerHTML = part.map((p, j) => item(p, rank ? i + j + 1 : 0)).join(''); el.append(...h.children); i += n; hydrate(el); if (i < list.length) { const b = document.createElement('button'); b.className = 'btn g'; b.style.cssText = 'width:100%;margin-top:14px'; b.textContent = 'Mehr anzeigen'; b.onclick = () => { b.remove(); more(); }; el.append(b); } }; more(); }

/* ---------- Entdecken ---------- */
let topOf; const catTop = c => { topOf ||= S.IDX.reduce((m, p) => { if (p.im && p.m && p.s >= 72 && !m[p.cat]) m[p.cat] = p; return m; }, {}); return topOf[c]; };
function home() {
  const sw = S.META.swaps.map(x => ({ ...x, a: S.BY.get(x.a), b: S.BY.get(x.b) })).filter(x => x.a && x.b && !(S.me.allergy.length && aller(x.b.f).length));
  const seen = S.me.seen.map(c => S.BY.get(c)).filter(Boolean).slice(0, 8);
  view.innerHTML = `<section class="top"><p class="logo">FoodCheck</p><p class="claim">Iss das Bessere.</p>
    <button class="search" data-go="suche">${ic('search')}<span>Produkt, Marke oder Supermarkt</span></button>
    <h1 style="font-size:24px;margin:26px 0 14px">Einfach tauschen</h1>
    <div class="rail">${sw.map(x => `<button class="swap" data-go="p-${x.a.c}">${half(x.a)}<span class="arr">${ic('arr')}</span>${half(x.b)}<p>${esc(x.why.join(', '))}</p></button>`).join('')}</div></section>
    ${seen.length ? `<section class="b"><div class="hd"><h2>Zuletzt angesehen</h2><button data-go="verlauf">Alle</button></div><div class="rail">${seen.map(p => `<button data-go="p-${p.c}" style="width:104px" aria-label="${esc(p.n)}"><span style="position:relative;display:block">${pic(p)}</span><span class="small" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:6px;line-height:1.25">${esc(p.n)}</span></button>`).join('')}</div></section>` : ''}
    <section class="b"><h2>Das Beste je Supermarkt</h2><div class="chips wrap">${Object.entries(RETAILERS).map(([k, v]) => `<button class="chip" data-go="markt-${k}">${v}</button>`).join('')}</div></section>
    <section class="b"><h2>Kategorien</h2><div class="cats">${Object.entries(CATS).map(([k, v]) => `<button class="cat" data-go="kat-${k}">${catTop(k) ? pic(catTop(k)) : ''}<span>${esc(v)}</span></button>`).join('')}</div></section>
    <section class="b"><div class="stat"><div><b>${S.IDX.length.toLocaleString('de-DE')}</b><small>geprüfte Produkte</small></div><div><b>${(S.IDX.length + S.META.scan).toLocaleString('de-DE')}</b><small>per Barcode bekannt</small></div><div><b>${new Date(S.META.stand).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' })}</b><small>Datenstand ${S.META.stand.slice(0, 4)}</small></div></div>
    <p class="small mute" style="margin-top:14px">Unabhängig: keine Werbung, keine bezahlten Plätze. <button class="lnk small" data-go="methodik">So wird bewertet</button></p></section>`;
}
const half = p => { const x = costs(p)[0]; return `<span><span style="position:relative;display:block">${pic(p)}${sc(p.s)}</span><b>${esc(p.n)}</b><small>${esc(p.b)}${x ? ` · ${euro(x.c)}` : ''}</small></span>`; };

/* ---------- Suche ---------- */
let Q = '';
function searchView() {
  view.innerHTML = `<section class="top"><h1>Suche</h1><div class="search">${ic('search')}<input id="q" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="z. B. Tomatensoße, Lidl, Skyr" aria-label="Produkt suchen" value="${esc(Q)}"><button class="icon" id="clr" aria-label="Eingabe löschen">${ic('x')}</button><button class="icon" id="flt" aria-label="Filter">${ic('filter')}</button></div></section><section class="b" id="res" style="padding-top:14px"></section>`;
  const q = $('#q'), res = $('#res'); let t, submitted = !!Q;
  const draw = () => {
    Q = q.value; $('#clr').hidden = !Q; const n = fcount(F);
    if (!Q.trim() && !n) { const pop = ['Pesto', 'Naturjoghurt', 'Haferflocken', 'Tomatensoße', 'Vollkornbrot', 'Erdnussmus', 'Olivenöl', 'Tofu']; res.innerHTML = `${S.me.q.length ? `<div class="hd"><h2>Letzte Suchen</h2><button data-clearq>Löschen</button></div><div class="sugg">${S.me.q.slice(0, 6).map(w => `<button data-q="${esc(w)}">${ic('clock')}<span>${esc(w)}</span></button>`).join('')}</div>` : ''}<h2 style="margin:22px 0 12px">Beliebte Suchen</h2><div class="chips wrap">${pop.map(w => `<button class="chip" data-q="${w}">${w}</button>`).join('')}</div>`; return; }
    const r = Q.trim() ? S.search(Q, n ? keep(F) : null) : { list: S.IDX.filter(keep(F)) }, list = sorted(r.list, F);
    const low = Q.trim().toLowerCase(), hi = w => w.toLowerCase().startsWith(low) ? `<mark>${esc(w.slice(0, low.length))}</mark>${esc(w.slice(low.length))}` : esc(w);
    const sub = low.length > 1 ? [...Object.entries(CATS).filter(([, v]) => v.toLowerCase().split(/[ &-]+/).some(x => x.startsWith(low))).map(([k, v]) => ['kat-' + k, v, 'Bestenliste']), ...Object.entries(RETAILERS).filter(([, v]) => v.toLowerCase().startsWith(low)).map(([k, v]) => ['markt-' + k, v, 'Supermarkt'])].slice(0, 3) : [];
    const sg = submitted ? [] : S.terms(Q).filter(w => w.toLowerCase() !== low).slice(0, 5);
    res.innerHTML = `${n ? `<div class="chips" style="margin-bottom:10px"><button class="chip on" id="f2">${ic('filter')}${n} Filter aktiv</button><button class="chip" id="f0">Zurücksetzen</button></div>` : ''}<div class="sugg">${sub.map(x => `<button data-go="${x[0]}">${ic('top')}<span>${hi(x[1])}</span><small class="mute" style="margin-left:auto">${x[2]}</small></button>`).join('')}${sg.map(w => `<button data-q="${esc(w)}">${ic('search')}<span>${hi(w)}</span></button>`).join('')}</div>
      ${r.fuzzy ? `<p class="note" style="margin-top:12px">Kein genauer Treffer. Gezeigt wird Ähnliches zu „${esc(r.fuzzy.join(' '))}“.</p>` : ''}<p class="mute small" style="margin:16px 0 2px">${list.length.toLocaleString('de-DE')} Produkte</p><div id="ls"></div>${list.length ? '' : `<p style="margin:8px 0 16px">Dazu ist nichts gespeichert. Prüfe die Schreibweise oder scanne den Barcode.</p><button class="btn" data-go="scanner">${ic('scan')}Barcode scannen</button>`}`;
    paged($('#ls'), list, false);
    $('#f2') && ($('#f2').onclick = flt); $('#f0') && ($('#f0').onclick = () => { F = F0(); draw(); });
  };
  const flt = () => filterSheet(F, Q.trim() ? S.search(Q).list : S.IDX, f => { F = f; draw(); });
  $('#flt').onclick = flt; $('#clr').onclick = () => { q.value = ''; submitted = false; draw(); q.focus(); };
  q.oninput = () => { submitted = false; clearTimeout(t); t = setTimeout(draw, 90); };
  const remember = () => { const w = q.value.trim(); if (w.length > 2) S.save({ q: [w, ...S.me.q.filter(x => x !== w)].slice(0, 20) }); };
  q.onkeydown = e => { if (e.key === 'Enter') { if (/^\d{8,14}$/.test(q.value.trim())) return go('p-' + q.value.trim()); submitted = true; remember(); draw(); q.blur(); } };
  res.onclick = e => { const b = e.target.closest('[data-q]'); if (b) { q.value = b.dataset.q; submitted = true; remember(); draw(); scrollTo(0, 0); } else if (e.target.closest('[data-clearq]')) { S.save({ q: [] }); draw(); } else if (e.target.closest('.item')) remember(); };
  draw(); if (!Q && matchMedia('(hover:hover)').matches) q.focus();
}

/* ---------- Bestenlisten ---------- */
const RL = { sub: '', shop: '', bio: false, mine: false, cost: false };
function lists() { view.innerHTML = `${top('Bestenlisten', 'Die besten Produkte je Kategorie, über alle Händler oder für deinen Supermarkt.')}<section class="b"><div class="cats">${Object.entries(CATS).map(([k, v]) => `<button class="cat" data-go="kat-${k}">${catTop(k) ? pic(catTop(k)) : ''}<span>${esc(v)}</span></button>`).join('')}</div></section><section class="b"><h2>Nach Supermarkt</h2><div class="chips wrap">${Object.entries(RETAILERS).map(([k, v]) => `<button class="chip" data-go="markt-${k}">${v}</button>`).join('')}</div></section>`; }
async function ranking(cat) {
  if (!CATS[cat]) return home(); const all = S.IDX.filter(p => p.cat === cat), subs = [...new Set(all.map(p => p.sub))].map(s => [s, all.filter(p => p.sub === s).length]).sort((a, b) => b[1] - a[1]);
  if (!subs.some(s => s[0] === RL.sub)) RL.sub = '';
  view.innerHTML = `${top(esc(CATS[cat]), `${all.length.toLocaleString('de-DE')} Produkte`, '', 'bestenlisten')}<section class="b" style="padding-top:16px"><div id="rc"></div><div id="ls" style="margin-top:8px"></div></section>`;
  const draw = async () => {
    const chip = (on, a, t) => `<button class="chip" aria-pressed="${on}" ${a}>${t}</button>`;
    $('#rc').innerHTML = `<div class="chips">${chip(!RL.sub, 'data-u=""', 'Alle Sorten')}${subs.map(([s]) => chip(RL.sub === s, `data-u="${s}"`, esc(SUBS[s].label))).join('')}</div><div class="chips" style="margin-top:8px">${chip(!RL.shop, 'data-h=""', 'Alle Händler')}${Object.entries(RETAILERS).map(([k, v]) => chip(RL.shop === k, `data-h="${k}"`, v)).join('')}</div><div class="chips" style="margin-top:8px">${chip(RL.bio, 'data-b', 'Nur Bio')}${chip(RL.cost, 'data-c', 'Mit Preis, günstigste zuerst')}${S.me.prio.length ? chip(RL.mine, 'data-m', 'Nach meinen Prioritäten') : ''}</div>`;
    const sm = RL.shop ? shopMask([RL.shop]) : 0; let l = all.filter(p => (!RL.sub || p.sub === RL.sub) && (!sm || p.m & sm) && (!RL.bio || p.f & 1));
    if (RL.mine && S.me.prio.length) { const m = new Map((await S.category(cat)).map(p => [p.c, score(p, S.me.prio).s])); l = l.map(p => ({ ...p, s: m.get(p.c) ?? p.s })); }
    l.sort((a, b) => b.s - a.s || (b.m ? 1 : 0) - (a.m ? 1 : 0) || a.i - b.i);
    if (RL.cost) l = byCost(l.filter(p => costs(p).length));
    const el = $('#ls'); if (!el) return; el.innerHTML = l.length ? '' : RL.cost ? '<p style="padding:20px 0">Für diese Auswahl ist noch kein Preis bekannt. Auf jeder Produktseite kannst du einen Preis eintragen.</p>' : '<p style="padding:20px 0">Für diese Auswahl gibt es keine erfassten Produkte. Wähle einen anderen Händler oder eine andere Sorte.</p>'; paged(el, l, true, 20);
  };
  $('#rc').onclick = e => { const b = e.target.closest('button'); if (!b) return; const x = b.closest('.chips').scrollLeft, k = [...$('#rc').children].indexOf(b.closest('.chips')), s = b.dataset; if ('u' in s) RL.sub = s.u; if ('h' in s) RL.shop = s.h; if ('b' in s) RL.bio = !RL.bio; if ('c' in s) RL.cost = !RL.cost; if ('m' in s) RL.mine = !RL.mine; draw().then(() => { const c = $('#rc')?.children[k]; if (c) c.scrollLeft = x; }); const c = $('#rc').children[k]; if (c) c.scrollLeft = x; };
  draw();
}
function market(k) {
  if (!RETAILERS[k]) return home(); const sm = shopMask([k]), all = S.IDX.filter(p => p.m & sm); RL.shop = k;
  view.innerHTML = `${top(RETAILERS[k], `${all.length.toLocaleString('de-DE')} erfasste Produkte. Das jeweils beste je Kategorie:`, '', 'bestenlisten')}<section class="b">${Object.entries(CATS).map(([c, v]) => { const b = all.filter(p => p.cat === c).sort((x, y) => y.s - x.s || (y.im ? 1 : 0) - (x.im ? 1 : 0) || x.i - y.i)[0]; return b ? `<div class="hd" style="margin:14px 0 0"><h3>${esc(v)}</h3><button data-go="kat-${c}">Liste</button></div>${item(b)}` : ''; }).join('')}<p class="small mute" style="margin-top:20px">Händlerangaben stammen aus Eigenmarken und Einträgen bei Open Food Facts. Sortiment und Verfügbarkeit unterscheiden sich je Filiale.${/^aldi/.test(k) ? ' Produkte ohne Angabe zur Region erscheinen bei Aldi Nord und Aldi Süd.' : ''}</p></section>`;
}

/* ---------- Alternativen ---------- */
function alternatives(p, all) {
  const okA = x => !S.me.allergy.some(a => x.al.includes(a) || x.tr.includes(a)), same = all.filter(x => x.c !== p.c && x.sub === p.sub && okA(x));
  const mine = S.me.prio.length ? S.me.prio : null, val = new Map(), v = x => { if (!val.has(x)) val.set(x, mine ? score(x, mine).s : x.s); return val.get(x); }, base = v(p);
  const shopsMine = S.me.shops.length ? S.me.shops : null, inShop = x => shopsMine && x.st.some(s => shopsMine.includes(s) || s === 'aldi' && shopsMine.some(y => /^aldi/.test(y)));
  const im = x => S.BY.get(x.c)?.im ? 1 : 0, rank = l => [...l].sort((a, b) => v(b) - v(a) || (b.st.length ? 1 : 0) - (a.st.length ? 1 : 0) || im(b) - im(a) || (S.BY.get(a.c)?.i ?? 9e5) - (S.BY.get(b.c)?.i ?? 9e5));
  const R = rank(same), better = R.filter(x => v(x) > base), out = [], used = new Set(), put = (label, x) => { if (!x) return; const o = out.find(y => y.x.c === x.c); if (o) o.l.push(label); else { out.push({ l: [label], x }); used.add(x.b + x.n); } };
  const near = better.filter(x => x.st.length); // beste Alternativen: erhältlich, möglichst verschiedene Marken
  const a1 = near[0] || better[0], a2 = (near.find(x => x !== a1 && x.b !== a1?.b) || better.find(x => x !== a1));
  put('Beste Alternative', a1); put('Zweitbeste Alternative', a2);
  put('Bestes Produkt der Kategorie', R[0] && v(R[0]) >= base ? R[0] : null);
  if (shopsMine) put('Bestes in deinem Supermarkt', R.filter(inShop).find(x => v(x) >= base));
  put('Beste Bio-Alternative', R.find(x => x.bio && (v(x) >= base)));
  if (p.add !== 0) put('Ohne zugesetzten Zucker', R.find(x => x.add === 0 && x.i && x.b + x.n !== a1?.b + a1?.n) && (R.filter(x => x.add === 0 && x.i && v(x) >= base)[0]));
  return { out, best: !better.length, n: same.length, noShop: shopsMine && !out.some(o => o.l.includes('Bestes in deinem Supermarkt')) };
}

/* ---------- Produktdetail ---------- */
const CTX = {
  fleisch: 'Die DGE empfiehlt höchstens etwa 300 g Fleisch und Wurst pro Woche, auch bei hoch bewerteten Produkten.', oele: 'Öle sind energiereich. Rund ein Esslöffel pflanzliches Öl am Tag ist laut DGE eine gute Orientierung.',
  suess: 'Süßes ist Genuss, keine Grundversorgung. Die Punkte helfen beim Vergleich innerhalb der Kategorie.', getraenke: 'Zum Durstlöschen empfiehlt die DGE Wasser oder ungesüßten Tee, rund 1,5 Liter am Tag.', nuesse: 'Nüsse sind nährstoff- und energiereich. Eine kleine Handvoll am Tag passt gut in eine ausgewogene Ernährung.',
  kaese: 'Käse liefert Eiweiß und Calcium, aber auch Salz und gesättigte Fettsäuren. Eine Scheibe wiegt etwa 30 g.', pesto: 'Eine Portion Pesto wiegt rund 50 g. Rechne die Werte je 100 g entsprechend um.', fisch: 'Die DGE empfiehlt ein- bis zweimal Fisch pro Woche.',
};
const tone = v => v >= 75 ? 'gruen' : v >= 55 ? 'gelb' : v >= 35 ? 'orange' : 'rot';
const markIng = p => {
  const spots = []; const find = (re, c) => { for (const m of p.i.matchAll(re)) spots.push([m.index, m.index + m[0].length, c]); };
  p.src.forEach(s => find(new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![a-zäöü])', 'gi'), ''));
  find(/natives? olivenöl extra|olivenöl nativ extra|olivenöl|rapsöl|sonnenblumenöl|palm(kern)?(öl|fett)|kokos(öl|fett)/gi, 'o');
  find(/\bE\s?\d{3,4}[a-z]?\b/g, 'e'); p.ad.forEach(a => { const n = additive(a).n.replace(/ \(.*/, ''); if (n.length > 4) find(new RegExp(n.replace(/e$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[a-z]*', 'gi'), 'e'); });
  spots.sort((a, b) => a[0] - b[0] || b[1] - a[1]); let o = '', at = 0; for (const [a, b, c] of spots) { if (a < at) continue; o += esc(p.i.slice(at, a)) + `<mark class="${c}">${esc(p.i.slice(a, b))}</mark>`; at = b; } return o + esc(p.i.slice(at));
};
async function detail(code) {
  view.innerHTML = `${top('Produkt', '', '', '1')}<p class="load">Wird geladen …</p>`;
  let p; try { p = await S.product(code); } catch { view.innerHTML = `${top('Keine Verbindung', '', '', '1')}<section class="b"><p style="margin-bottom:16px">Dieses Produkt ist noch nicht auf dem Gerät gespeichert. Sobald du wieder online bist, wird es geladen.</p><button class="btn" id="re">Noch einmal versuchen</button></section>`; $('#re').onclick = () => detail(code); return; }
  if (location.hash !== '#p-' + code) return;
  if (!p) return missing(code);
  REG.set(p.c, S.BY.get(p.c) ? { ...p, im: S.BY.get(p.c).im || p.im } : p);
  const r = p.cat ? score(p) : null, my = r && S.me.prio.length ? score(p, S.me.prio) : null, u = p.ml || p.cat === 'getraenke' ? 'ml' : 'g';
  let all = []; if (p.cat) try { all = await S.category(p.cat); } catch { /* offline */ }
  const alt = r ? alternatives(p, all) : { out: [] }, al = S.me.allergy.filter(a => p.al.includes(a)), tr = S.me.allergy.filter(a => p.tr.includes(a));
  if (location.hash !== '#p-' + code) return;
  if (S.me.seen[0] !== p.c) S.save({ seen: [p.c, ...S.me.seen.filter(x => x !== p.c)].slice(0, 60) });
  const st = shops(p), nu = p.nu, add = p.add, nat = add != null && nu.sug != null ? Math.max(0, nu.sug - add) : null;
  const flagsT = [p.bio && 'Bio', p.veg === 2 ? 'Vegan' : p.veg === 1 && 'Vegetarisch', add === 0 && p.sub !== 'honig' && 'Ohne zugesetzten Zucker', p.gf === 2 && 'Glutenfrei (Label)', p.lf === 2 && 'Laktosefrei (Label)', p.own && 'Eigenmarke'].filter(Boolean);
  const row = (k, l, s) => `<tr class="${s ? 's' : ''}"><th scope="row">${l}</th><td>${nu[k] == null ? '<span class="mute">keine Angabe</span>' : num(nu[k], k === 'salt' ? 2 : 1) + (k === 'kcal' ? ' kcal' : ' g')}</td></tr>`;
  const cubes = nu.sug != null ? (() => { const f = x => { const n = Math.round(x / 3 * 2) / 2; return [Math.floor(n), n % 1]; }, mk = (x, c) => { const [n, h] = f(x); return `<i class="${c}"></i>`.repeat(Math.min(n, 34)) + (h ? `<i class="${c} h"></i>` : ''); }; return add == null ? mk(nu.sug, p.i ? '' : 'n') : mk(add, '') + mk(nat, 'n'); })() : '';
  const adds = p.ad.map(additive).sort((a, b) => b.level - a.level), lt = ['gruen', 'gelb', 'orange', 'rot'];
  view.innerHTML = `<section class="top"><button class="back" data-back="1">${ic('back')}Zurück</button><div class="hero">${pic(p)}<div><p class="claim">${esc(p.b)}</p><h1 class="${p.n.length > 34 ? 'l' : ''}">${esc(p.n)}</h1><p class="claim small" style="margin-top:6px">${esc([p.q, p.sub && SUBS[p.sub]?.label].filter(Boolean).join(' · '))}</p></div></div></section>
  <section class="b fade">
    ${al.length ? `<p class="alert" style="margin-bottom:18px">Enthält ${esc(al.map(a => ALLERGENS[a]).join(', '))}. Das steht in deinem Profil als Unverträglichkeit.</p>` : tr.length ? `<p class="alert" style="margin-bottom:18px">Kann Spuren von ${esc(tr.map(a => ALLERGENS[a]).join(', '))} enthalten.</p>` : ''}
    ${r ? `<div class="big ${r.band.id}">${sc(r.s)}<div><b>${r.band.label}</b><span class="small mute">${r.s} von 100 Punkten${my ? `<br>Nach deinen Prioritäten: <strong>${my.s}</strong>` : ''}${alt.n && alt.best ? '<br>Bestes Produkt seiner Sorte' : ''}</span></div></div>
    <div class="scale" aria-hidden="true"><i class="rot" style="flex:35"></i><i class="orange" style="flex:20"></i><i class="gelb" style="flex:20"></i><i class="gruen" style="flex:25"></i><u style="left:${Math.min(99, Math.max(1, r.s))}%"></u><s style="left:35%">35</s><s style="left:55%">55</s><s style="left:75%">75</s></div>` : '<p class="note">Für dieses Produkt gibt es noch keine Bewertung, weil die Kategorie oder wichtige Angaben fehlen.</p>'}
    ${p.live ? '<p class="note small">Live von Open Food Facts geladen. Die Angaben wurden noch nicht durch unsere Plausibilitätsprüfung im Datenbank-Build geführt.</p>' : p.extra ? '<p class="note small">Dieser Eintrag ist weniger vollständig oder doppelt erfasst. Er erscheint deshalb nicht in Bestenlisten.</p>' : ''}
    <div class="acts"><button class="btn g ${S.me.fav.includes(p.c) ? 'on' : ''}" data-fav aria-pressed="${S.me.fav.includes(p.c)}">${ic('heart')}Favorit</button><button class="btn g ${S.me.list.includes(p.c) ? 'on' : ''}" data-list aria-pressed="${S.me.list.includes(p.c)}">${ic('save')}Merken</button><button class="btn g ${S.me.cmp.includes(p.c) ? 'on' : ''}" data-cmp aria-pressed="${S.me.cmp.includes(p.c)}">${ic('cmp')}Vergleichen</button></div>
  </section>
  <section class="b" id="cost"></section>
  ${r ? `<section class="b"><h2>${alt.out.length ? 'Bessere Alternativen' : 'Alternativen'}</h2>${alt.out.map(({ l, x }) => { const ad = advantages(p, x).slice(0, 3); return `<button class="alt" data-go="p-${x.c}"><em>${esc(l.join(' · '))}</em>${pic(x)}<span><b>${esc(x.n)}</b><small>${esc(x.b)}${x.st.length ? ' · ' + esc(shops(x).slice(0, 2).join(', ')) : ''}</small></span><span class="end">${sc(x.s)}${priceTag(x)}</span>${ad.length ? `<p>${esc(ad.join(', '))}</p>` : ''}</button>`; }).join('') || `<p class="note">${alt.n ? 'In dieser Sorte ist kein besser bewertetes Produkt erfasst.' : 'Für diese Sorte sind noch keine Vergleichsprodukte erfasst.'}</p>`}${alt.noShop ? '<p class="small mute" style="margin-top:10px">In deinen Supermärkten ist kein gleich gutes oder besseres Produkt dieser Sorte erfasst.</p>' : ''}${!S.me.shops.length && alt.out.length ? '<p class="small mute">Lege im <button class="lnk small" data-go="profil">Profil</button> deine Supermärkte fest, um das beste Produkt dort zu sehen.</p>' : ''}</section>
  <section class="b"><h2>Warum ${r.s} Punkte?</h2><ul class="pm">${r.plus.map(t => `<li><i class="gruen">+</i><span>${esc(t)}</span></li>`).join('')}${r.minus.map(t => `<li><i class="rot">–</i><span>${esc(t)}</span></li>`).join('')}${r.info.map(t => `<li><i style="--c:var(--mute)">i</i><span>${esc(t)}</span></li>`).join('')}</ul>
  <h3 style="margin:18px 0 6px">Punkte je Bereich</h3>${r.parts.map(x => x.v == null ? `<div class="bar"><span>${PARTS[x.k]}</span><span></span><span>k. A.</span></div>` : `<div class="bar ${tone(x.v)}"><span>${PARTS[x.k]}</span><span><i style="width:${x.v}%"></i></span><span>${num(x.pts)} / ${num(x.max, 0)}</span></div>`).join('')}
  <p class="small mute" style="margin-top:10px">${r.missing.length ? `Ohne Angabe: ${r.missing.map(k => PARTS[k]).join(', ')}. Diese Punkte sind auf die übrigen Bereiche verteilt. ` : ''}Datenlage: ${r.conf === 'hoch' ? 'vollständig' : r.conf === 'mittel' ? 'weitgehend vollständig' : 'lückenhaft'}. <button class="lnk small" data-go="methodik">Zur Methodik</button></p>${CTX[p.cat] ? `<p class="note" style="margin-top:12px">${CTX[p.cat]}</p>` : ''}</section>` : ''}
  <section class="b"><h2>Zucker</h2>${nu.sug == null ? '<p>Keine Angabe.</p>' : `<p><strong style="font-size:22px">${num(nu.sug)} g</strong> je 100 ${u}, das sind rund ${num(nu.sug / 3)} Stück Würfelzucker.</p><div class="cubes" aria-hidden="true">${cubes}</div>${add == null ? `<p class="small">${p.i ? `Zugesetzter Zucker ist enthalten${p.src.length ? ' (' + esc(p.src.join(', ')) + ')' : ''}. Die Menge lässt sich nicht verlässlich schätzen.` : 'Ohne Zutatenliste ist nicht erkennbar, ob Zucker zugesetzt wurde.'}</p>` : `<div class="key"><span>zugesetzt: ${add ? 'ca. ' : ''}${num(add)} g</span><span class="n">aus den Zutaten: ${add ? 'ca. ' : ''}${num(nat)} g</span></div>${add ? `<p class="small mute" style="margin-top:8px">Hersteller müssen zugesetzten Zucker nicht beziffern. Der Wert ist eine Schätzung aus Zutatenreihenfolge und Nährwerten. Quellen: ${esc(p.src.join(', '))}.</p>` : ''}`}`}</section>
  <section class="b"><h2>Zutaten</h2>${p.i ? `<p class="ing">${markIng(p)}</p><div class="key" style="margin-top:12px"><span>Zuckerquelle</span><span style="--orange:light-dark(#a9d4b7,#3b7a59)">Öl oder Fett</span><span style="--orange:light-dark(#ecd050,#8f7a18)">Zusatzstoff</span></div>` : '<p>Die Zutatenliste ist nicht hinterlegt.</p>'}
  ${adds.length ? `<h3 style="margin:20px 0 4px">Zusatzstoffe</h3>${adds.map(a => `<details><summary><span class="dot ${lt[a.level]}"></span><span>E ${esc(a.e)} ${esc(a.n)}</span></summary><p class="small"><strong>${a.kind}, ${LEVEL[a.level].toLowerCase()}.</strong> ${a.why}</p></details>`).join('')}` : p.i ? '<p class="small mute" style="margin-top:12px">Keine Zusatzstoffe erkannt.</p>' : ''}</section>
  <section class="b"><h2>Nährwerte je 100 ${u}</h2><table>${row('kcal', 'Energie')}${row('fat', 'Fett')}${row('sat', 'davon gesättigte Fettsäuren', 1)}${row('carb', 'Kohlenhydrate')}${row('sug', 'davon Zucker', 1)}${row('fib', 'Ballaststoffe')}${row('pro', 'Eiweiß')}${row('salt', 'Salz')}</table></section>
  <section class="b"><h2>Verarbeitung</h2>${p.nova ? `<div class="nova" aria-hidden="true">${[1, 2, 3, 4].map(n => `<i class="${n === p.nova ? 'on ' + ['', 'gruen', 'gruen', 'gelb', 'rot'][n] : ''}">${n}</i>`).join('')}</div><p>NOVA-Gruppe ${p.nova}: ${['', 'unverarbeitet oder minimal verarbeitet', 'verarbeitete Kochzutat', 'verarbeitetes Lebensmittel', 'stark verarbeitetes Lebensmittel'][p.nova]}.</p>` : '<p>Der Verarbeitungsgrad ist nicht hinterlegt.</p>'}</section>
  <section class="b"><h2>Allergene</h2><p class="small mute" style="margin-bottom:8px">Fließen nicht in die Punkte ein.</p>${p.al.length ? `<p><strong>Enthält:</strong> ${esc(p.al.map(a => ALLERGENS[a]).join(', '))}</p>` : `<p>${p.i ? 'Keine Allergene erfasst. Verlass dich bei einer Allergie immer auf die Packung.' : 'Keine Angaben.'}</p>`}${p.tr.length ? `<p><strong>Spuren möglich:</strong> ${esc(p.tr.map(a => ALLERGENS[a]).join(', '))}</p>` : ''}<p class="small mute" style="margin-top:8px">Verbindlich ist immer die Packung.</p></section>
  <section class="b"><h2>Über das Produkt</h2><table><tr><th scope="row">Marke</th><td>${esc(p.b || 'keine Angabe')}</td></tr><tr><th scope="row">${p.own ? "Händler" : "Erfasst bei"}</th><td>${esc(st.join(', ') || 'nicht hinterlegt')}</td></tr><tr><th scope="row">Bio</th><td>${p.bio ? 'ja' : 'nicht gekennzeichnet'}</td></tr>${p.org ? `<tr><th scope="row">Herkunft</th><td>${esc(p.org).slice(0, 90)}</td></tr>` : ''}<tr><th scope="row">Barcode</th><td>${esc(p.c)}</td></tr><tr><th scope="row">Zuletzt aktualisiert</th><td>${date(p.t)}</td></tr><tr><th scope="row">Quelle</th><td><a href="https://world.openfoodfacts.org/product/${esc(p.c)}" target="_blank" rel="noopener noreferrer">Open Food Facts</a></td></tr></table>${flagsT.length ? `<div class="tags" style="margin-top:14px">${flagsT.map(t => `<span class="tag">${t}</span>`).join('')}</div>` : ''}<p class="small mute" style="margin-top:12px">Rezepturen ändern sich. ${p.t && Date.now() / 1000 - p.t > 63e6 ? '<strong>Dieser Eintrag ist älter als zwei Jahre.</strong> ' : ''}Foto und Daten: Beitragende von Open Food Facts (CC BY-SA, ODbL).</p></section>`;
  const tog = (k, on, off) => { const l = S.me[k], h = l.includes(p.c); S.save({ [k]: h ? l.filter(x => x !== p.c) : [p.c, ...l] }); toast(h ? off : on); };
  costBox(p, all);
  $('[data-fav]').onclick = e => { tog('fav', 'Als Favorit gespeichert', 'Aus Favoriten entfernt'); press(e.currentTarget, S.me.fav); }; $('[data-list]').onclick = e => { tog('list', 'Auf der Merkliste', 'Von der Merkliste entfernt'); press(e.currentTarget, S.me.list); };
  const press = (b, l) => { const on = l.includes(p.c); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); };
  $('[data-cmp]').onclick = async e => { const b = e.currentTarget; await addCmp(p); press(b, S.me.cmp); };
  hydrate(view); scrollTo(0, 0);
}
function missing(code) {
  const ok = Scan.valid(code), had = S.me.wish.some(w => w.c === code);
  view.innerHTML = `${top('Noch nicht in der Datenbank', `Barcode ${esc(code)}`, '', '1')}<section class="b"><p>${ok ? 'Du kannst das Produkt zur Ergänzung vorschlagen. Wir merken uns den Barcode; mit Fotos und Nährwerten wird es über Open Food Facts für alle verfügbar.' : 'Dieser Barcode hat eine ungültige Prüfziffer. Prüfe bitte die Eingabe.'}</p>${ok ? `<div class="stack" style="margin-top:18px"><label for="wn">Produktname und Marke</label><input class="field" id="wn" maxlength="90" placeholder="z. B. Bio-Tomatensoße, Beispielmarke"><button class="btn" id="wa" ${had ? 'disabled' : ''}>${had ? 'Bereits vorgeschlagen' : 'Vorschlag speichern'}</button><a class="btn g" href="https://de.openfoodfacts.org/cgi/product.pl?type=add&code=${esc(code)}" target="_blank" rel="noopener noreferrer">Mit Fotos bei Open Food Facts anlegen</a></div>` : ''}<button class="btn g" style="margin-top:10px;width:100%" data-go="scanner">${ic('scan')}Anderes Produkt scannen</button></section>`;
  if (ok) $('#wa').onclick = () => { S.save({ wish: [{ c: code, n: $('#wn').value.trim(), t: Date.now() }, ...S.me.wish] }); toast('Vorschlag gespeichert'); missing(code); };
}

/* ---------- Kosten ---------- */
function costBox(p, all) {
  const el = $('#cost'); if (!el) return; const L = costs(p), x = L[0], own = S.me.prices[p.c] || [];
  const peers = x?.g ? all.filter(y => y.c !== p.c && y.sub === p.sub).map(unitCost).filter(c => c < Infinity) : [], cheaper = peers.filter(c => c > x?.g?.c).length;
  const gu = guide(p), src = y => y.own ? 'von dir eingetragen' : 'gemeldet bei Open Prices' + (y.k ? ` (${KIND[y.k]})` : ''), old = y => Date.now() - new Date(y.d) > 31e9;
  el.innerHTML = `<h2>Kosten</h2>${x ? `<div class="cost"><b>${euro(x.c)}</b><span>${x.g ? `${euro(x.g.c)} je ${x.g.u === 'l' ? 'Liter' : 'kg'}` : 'Grundpreis unbekannt, Füllmenge fehlt oder passt nicht'}</span></div><p class="small mute">${esc([shopName(x.s), day(x.d), src(x)].filter(Boolean).join(' · '))}${old(x) ? '. Der Preis ist über ein Jahr alt.' : ''}</p>${peers.length >= 5 ? `<p class="small" style="margin-top:8px">Je ${x.g.u === 'l' ? 'Liter' : 'kg'} günstiger als ${cheaper} von ${peers.length} Produkten dieser Sorte mit bekanntem Preis.</p>` : ''}${L.length > 1 ? `<table style="margin-top:8px">${L.slice(1, 6).map(y => `<tr><th scope="row">${esc(shopName(y.s) || 'Händler unbekannt')}<br><span class="small mute">${day(y.d)}, ${src(y)}</span></th><td>${euro(y.c)}${y.g ? `<br><span class="small mute">${perTxt(y)}</span>` : ''}</td></tr>`).join('')}</table>` : ''}` : gu ? `<div class="cost"><b>${span(gu)}</b><span>${gu[3] === 4 ? 'grober Richtwert' : 'Richtwert'}</span></div><p class="small">Für dieses Produkt ist kein Preis gemeldet. Die Spanne ist geschätzt, aus gemeldeten Preisen von ${gu[2]} ähnlichen Produkten ${gu[3] ? `dieser Sorte${p.own && gu[3] < 3 ? ' (Eigenmarken)' : ''}` : 'derselben Marke und Sorte'}, umgerechnet auf ${esc(p.q)}. Der tatsächliche Preis kann abweichen.</p>` : '<p class="note">Noch kein Preis bekannt. Trag ihn ein, dann erscheint er überall neben dem Produkt.</p>'}
  <div class="row" style="margin-top:12px"><button class="btn g" data-pe>Preis eintragen</button>${own.length ? '<button class="lnk" data-pd>Eigene Preise löschen</button>' : ''}</div><p class="small mute" style="margin-top:8px">Preise unterscheiden sich je Filiale und Aktion. Sie fließen nicht in die Punkte ein.</p>`;
  $('[data-pe]', el).onclick = () => priceSheet(p, () => costBox(p, all));
  $('[data-pd]', el) && ($('[data-pd]', el).onclick = () => { const o = { ...S.me.prices }; delete o[p.c]; S.save({ prices: o }); toast('Eigene Preise gelöscht'); costBox(p, all); });
}
function priceSheet(p, done) {
  const last = (S.me.prices[p.c] || [])[0], shop = last?.s || S.me.shops[0] || p.st.find(s => RETAILERS[s]) || '';
  sheet.innerHTML = `<form class="in" novalidate><div class="row"><h2 class="sp">Preis eintragen</h2><button type="button" class="icon" data-x aria-label="Schließen">${ic('x')}</button></div><p class="small mute">${esc(p.b)} ${esc(p.n)}</p>
    <h3><label for="pc">Preis in Euro</label></h3><input class="field" id="pc" inputmode="decimal" autocomplete="off" placeholder="z. B. 1,29">
    <h3><label for="pq">Füllmenge</label></h3><input class="field" id="pq" autocomplete="off" placeholder="z. B. 500 g" value="${esc(amount(last?.q || p.q) ? last?.q || p.q : '')}">
    <h3><label for="ps">Supermarkt</label></h3><select class="field" id="ps"><option value="">Anderer oder unbekannt</option>${Object.entries(RETAILERS).map(([k, v]) => `<option value="${k}" ${k === shop ? 'selected' : ''}>${v}</option>`).join('')}</select>
    <p class="warn" id="pf" role="alert" style="margin-top:12px"></p><button class="btn" style="width:100%;margin-top:4px">Speichern</button></form>`;
  sheet.onclick = e => { if (e.target === sheet || e.target.closest('[data-x]')) sheet.close(); };
  $('form', sheet).onsubmit = e => { e.preventDefault(); const c = parseEuro($('#pc').value), q = $('#pq').value.trim(), s = $('#ps').value;
    if (!c) { $('#pf').textContent = 'Gib den Preis als Zahl ein, zum Beispiel 1,29.'; return $('#pc').focus(); } if (q && !amount(q)) { $('#pf').textContent = 'Gib die Füllmenge mit Einheit ein, zum Beispiel 500 g oder 0,75 l.'; return $('#pq').focus(); }
    const n = new Date(), d = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
    S.save({ prices: { ...S.me.prices, [p.c]: [{ c, q, s, d }, ...(S.me.prices[p.c] || []).filter(x => x.s !== s)].slice(0, 8) } }); sheet.close(); toast('Preis gespeichert'); done(); };
  sheet.showModal(); $('#pc').focus();
}

/* ---------- Vergleich ---------- */
async function addCmp(p) {
  if (S.me.cmp.includes(p.c)) { S.save({ cmp: S.me.cmp.filter(c => c !== p.c) }); return; }
  const first = S.me.cmp.length ? S.BY.get(S.me.cmp[0]) || await S.product(S.me.cmp[0]) : null;
  if (first && first.cat !== p.cat) { S.save({ cmp: [p.c] }); return toast(`Neuer Vergleich: ${CATS[p.cat] || 'andere Kategorie'}`); }
  if (S.me.cmp.length >= 4) return toast('Höchstens vier Produkte im Vergleich');
  S.save({ cmp: [...S.me.cmp, p.c] }); toast('Zum Vergleich hinzugefügt');
}
function cmpBar() { const b = $('#cmpbar'), n = S.me.cmp.length; b.hidden = !n || /^#(vergleich|scanner)/.test(location.hash); b.innerHTML = `<span class="sp">${n} im Vergleich</span><button class="btn z" data-go="vergleich">Vergleichen</button><button class="icon" id="cx" aria-label="Vergleich leeren">${ic('x')}</button>`; $('#cx').onclick = () => S.save({ cmp: [] }); }
async function compare() {
  const L = (await Promise.all(S.me.cmp.map(c => S.product(c).catch(() => null)))).filter(p => p && p.cat);
  if (location.hash !== '#vergleich') return;
  if (!L.length) { view.innerHTML = `${top('Vergleich', 'Bis zu vier Produkte derselben Kategorie nebeneinander.', '', '1')}<section class="b"><p style="margin-bottom:16px">Tippe auf einer Produktseite auf „Vergleichen“ oder starte mit einem Beispiel.</p><div class="stack">${[['pesto-gruen', 'Grünes Pesto'], ['muesli-knusper', 'Knuspermüsli'], ['joghurt-frucht', 'Fruchtjoghurt']].map(x => `<button class="btn g" data-ex="${x[0]}">${x[1]} vergleichen</button>`).join('')}</div></section>`; $$('[data-ex]').forEach(b => { b.onclick = () => { const l = S.IDX.filter(p => p.sub === b.dataset.ex && p.im), brands = new Set(); S.save({ cmp: l.filter(p => !brands.has(p.b) && brands.add(p.b)).slice(0, 4).map(p => p.c) }); compare(); }; }); return; }
  const R = L.map(p => ({ p, r: score(p) })), w = [...R].sort((a, b) => b.r.s - a.r.s), win = w[0], second = w[1];
  L.forEach(p => REG.set(p.c, { ...p, im: S.BY.get(p.c)?.im || p.im }));
  const bestOf = (f, dir) => { const v = L.map(f).filter(x => x != null); if (v.length < 2) return null; const b = dir > 0 ? Math.max(...v) : Math.min(...v); return v.every(x => x === b) ? null : b; };
  const line = (l, f, dir, fmt) => { const b = dir ? bestOf(f, dir) : null; return `<tr><th scope="row">${l}</th>${L.map(p => { const v = f(p); return `<td class="${b != null && v === b ? 'w' : ''}">${v == null ? '<span class="mute">k. A.</span>' : fmt ? fmt(v) : num(v) + ' g'}</td>`; }).join('')}</tr>`; };
  const adv = second && win.r.s > second.r.s ? advantages(second.p, win.p).slice(0, 4) : [];
  view.innerHTML = `${top('Vergleich', esc(CATS[L[0].cat]), '', '1')}<section class="b">${second ? `<div class="note" style="margin-bottom:18px"><h2 style="font-size:19px">${win.r.s === second.r.s ? 'Gleichauf an der Spitze' : esc(win.p.b + ': ' + win.p.n) + ' liegt vorn'}</h2><p style="margin-top:6px">${win.r.s === second.r.s ? `${esc(win.p.b)} und ${esc(second.p.b)} erreichen beide ${win.r.s} Punkte.` : `${win.r.s} statt ${second.r.s} Punkte gegenüber ${esc(second.p.b)}${adv.length ? ': ' + esc(adv.join(', ')) : ''}.`}</p></div>` : '<p class="note" style="margin-bottom:18px">Füge mindestens ein weiteres Produkt derselben Kategorie hinzu.</p>'}
  <div class="cmp"><table><tr><th></th>${L.map(p => `<td><button data-go="p-${p.c}" style="text-align:center;width:100%">${pic(p)}<span class="nm">${esc(p.b)}<br><span class="mute">${esc(p.n)}</span></span></button><button class="lnk small" data-rm="${p.c}">Entfernen</button></td>`).join('')}</tr>
  <tr><th scope="row">Punkte</th>${R.map(x => `<td>${sc(x.r.s)}</td>`).join('')}</tr>${line('Preis', p => costs(p)[0]?.c ?? null, 0, euro)}${line('Grundpreis', p => costs(p)[0]?.g?.c ?? null, new Set(L.map(p => costs(p)[0]?.g?.u).filter(Boolean)).size > 1 ? 0 : -1, v => euro(v) + '/' + (L.map(p => costs(p)[0]?.g).find(g => g?.c === v).u))}${line('Zucker', p => p.nu.sug, -1)}${line('davon zugesetzt', p => p.add, -1, v => v ? 'ca. ' + num(v) + ' g' : 'keiner')}${line('Salz', p => p.nu.salt, -1, v => num(v, 2) + ' g')}${line('Gesättigte Fette', p => p.nu.sat, -1)}${line('Fett', p => p.nu.fat)}${line('Ballaststoffe', p => p.nu.fib, 1)}${line('Eiweiß', p => p.nu.pro, 1)}${line('Energie', p => p.nu.kcal, 0, v => num(v, 0) + ' kcal')}${line('Öle und Fette', p => p.i ? p.oils.map(oilName).join(', ') || 'keine zugesetzt' : null, 0, esc)}${line('Anzahl Zutaten', p => p.i ? p.ni : null, -1, v => v)}${line('Zusatzstoffe', p => p.i ? p.ad.length : null, -1, v => v || 'keine')}${line('NOVA-Gruppe', p => p.nova, -1, v => v)}${line('Bio', p => p.bio ? 1 : 0, 1, v => v ? 'ja' : 'nein')}
  <tr><th scope="row">Pluspunkte</th>${R.map(x => `<td class="small">${esc(x.r.plus.slice(0, 2).join('. ')) || '–'}</td>`).join('')}</tr><tr><th scope="row">Minuspunkte</th>${R.map(x => `<td class="small">${esc(x.r.minus.slice(0, 2).join('. ')) || '–'}</td>`).join('')}</tr></table></div>
  <div class="stack" style="margin-top:20px"><button class="btn g" data-go="kat-${L[0].cat}">Weiteres Produkt suchen</button></div><p class="small mute" style="margin-top:12px">Nährwerte je 100 g oder 100 ml. Grün hinterlegt ist der jeweils günstigste Wert.</p></section>`;
  $$('[data-rm]').forEach(b => { b.onclick = () => { S.save({ cmp: S.me.cmp.filter(c => c !== b.dataset.rm) }); compare(); }; }); hydrate(view);
}

/* ---------- Scanner ---------- */
let cam = null; const stopCam = () => { cam?.stop(); cam = null; };
function scanner() {
  view.innerHTML = `<section class="top"><h1>Barcode scannen</h1></section><section class="b"><div class="cam" id="cam"><div class="m"><p>Halte den Strichcode mittig in den Rahmen.</p><button class="btn z" id="on">${ic('scan')}Kamera starten</button></div></div><div class="stack" style="margin-top:14px"><label class="btn g" for="ph" id="phl">${ic('img')}Foto vom Barcode verwenden</label><input type="file" id="ph" accept="image/*" hidden><form id="mf" class="row"><input class="field" id="code" inputmode="numeric" pattern="[0-9 ]*" autocomplete="off" placeholder="Barcode eintippen" aria-label="Barcode eintippen"><button class="btn">Prüfen</button></form></div><p class="small mute" style="margin-top:14px">Die Erkennung läuft auf deinem Gerät. Bilder werden nicht hochgeladen.</p></section>`;
  const box = $('#cam'), found = c => { stopCam(); navigator.vibrate?.(40); go('p-' + c); };
  $('#on').onclick = async () => { box.innerHTML = '<video muted playsinline></video><span class="fr"></span>'; try { const c = await Scan.start($('video', box), found); if (!box.isConnected) return c.stop(); cam = c; if (c.torch) { let on = false; const b = document.createElement('button'); b.className = 'icon'; b.style.cssText = 'position:absolute;right:12px;bottom:12px;background:#0009;color:#fff'; b.setAttribute('aria-label', 'Licht'); b.innerHTML = ic('light'); b.onclick = () => c.torch(on = !on); box.append(b); } }
    catch (e) { box.innerHTML = `<div class="m"><p>${e.name === 'NotAllowedError' ? 'Die Kamera ist hier nicht freigegeben. Öffne FoodCheck in Safari und erlaube den Zugriff, oder nutze ein Foto vom Barcode.' : e.name === 'NotFoundError' ? 'Auf diesem Gerät wurde keine Kamera gefunden.' : 'Die Kamera konnte nicht gestartet werden.'} </p><label class="btn z" for="ph">${ic('img')}Foto aufnehmen</label></div>`; } };
  $('#ph').onchange = async e => { const f = e.target.files[0]; if (!f) return; $('#phl').lastChild.textContent = 'Barcode wird gesucht …'; let c = null; try { c = await Scan.fromFile(f); } catch { /* nicht lesbar */ } if (c) return found(c); if (!$('#phl')) return; $('#phl').lastChild.textContent = 'Foto vom Barcode verwenden'; e.target.value = ''; toast('Kein Barcode erkannt. Fotografiere ihn gerade und aus der Nähe.'); };
  $('#mf').onsubmit = e => { e.preventDefault(); const c = $('#code').value.replace(/\D/g, ''); if (c.length < 8) return toast('Ein Barcode hat 8 oder 13 Ziffern'); found(c); };
}

/* ---------- Profil ---------- */
const PRIO = [['zutaten', 'Hochwertige Zutaten'], ['zucker', 'Wenig zugesetzter Zucker'], ['protein', 'Hoher Proteingehalt'], ['verarb', 'Wenig verarbeitet'], ['bio', 'Bio-Produkte']];
function profile() {
  const chip = (k, id, t) => `<button class="chip" aria-pressed="${S.me[k].includes(id)}" data-t="${k}" data-v="${id}">${t}</button>`, y = view.dataset.v === 'profil' ? scrollY : 0;
  view.innerHTML = `${top('Profil', 'Lege fest, was dir wichtig ist.')}<section class="b list"><button class="ln" data-go="favoriten">${ic('heart')}Favoriten<small>${S.me.fav.length}</small></button><button class="ln" data-go="merkliste">${ic('save')}Merkliste<small>${S.me.list.length}</small></button><button class="ln" data-go="verlauf">${ic('clock')}Such- und Scanverlauf<small>${S.me.seen.length}</small></button><button class="ln" data-go="vergleich">${ic('cmp')}Vergleich<small>${S.me.cmp.length}</small></button><button class="ln" data-go="vorschlaege">${ic('box')}Meine Vorschläge<small>${S.me.wish.length}</small></button></section>
  <section class="b"><h2>Prioritäten</h2><p class="small mute" style="margin:-6px 0 12px">Gewählte Bereiche zählen in „Nach deinen Prioritäten“ 2,5-fach. Die neutrale Bewertung bleibt für alle gleich.</p><div class="chips wrap">${PRIO.map(([k, t]) => chip('prio', k, t)).join('')}</div></section>
  <section class="b"><h2>Meine Supermärkte</h2><div class="chips wrap">${Object.entries(RETAILERS).map(([k, t]) => chip('shops', k, t)).join('')}</div></section>
  <section class="b"><h2>Unverträglichkeiten</h2><p class="small mute" style="margin:-6px 0 12px">Betroffene Produkte werden markiert und nie als Alternative empfohlen.</p><div class="chips wrap">${Object.entries(ALLERGENS).map(([k, t]) => chip('allergy', k, t)).join('')}</div></section>
  <section class="b"><h2>Darstellung</h2><div class="chips wrap">${[['auto', 'Automatisch'], ['light', 'Hell'], ['dark', 'Dunkel']].map(([k, t]) => `<button class="chip" aria-pressed="${S.me.theme === k}" data-th="${k}">${t}</button>`).join('')}</div></section>
  <section class="b list"><h2>Mehr</h2>${S.HOSTED ? '' : `<button class="ln" data-go="installieren">Auf dem Homescreen installieren</button>`}<button class="ln" data-go="methodik">So wird bewertet</button><button class="ln" data-go="datenschutz">Datenschutz und Datenquellen</button><button class="ln" data-exp>Meine Daten kopieren</button><button class="ln warn" data-del>Alle meine Daten löschen</button><p class="small mute" style="margin-top:14px">FoodCheck 2.2 · Bewertungsmethode ${METHOD_VERSION} · Datenstand ${date(new Date(S.META.stand) / 1000)}</p></section>`;
  scrollTo(0, y);
  view.onclick = async e => { const b = e.target.closest('button'); if (!b || view.dataset.v !== 'profil') return; const d = b.dataset;
    if (d.t) { const l = S.me[d.t]; S.save({ [d.t]: l.includes(d.v) ? l.filter(x => x !== d.v) : [...l, d.v] }); b.setAttribute('aria-pressed', S.me[d.t].includes(d.v)); }
    else if (d.th) { S.save({ theme: d.th }); theme(); $$('[data-th]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
    else if ('exp' in d) { try { await navigator.clipboard.writeText(JSON.stringify(S.me, null, 1)); toast('In die Zwischenablage kopiert'); } catch { toast('Kopieren ist hier nicht möglich'); } }
    else if ('del' in d) { if (b.dataset.sure) { S.wipe(); theme(); toast('Alle Daten gelöscht'); profile(); } else { b.dataset.sure = 1; b.textContent = 'Wirklich löschen? Noch einmal tippen'; } } };
}
async function saved(k, h, empty) {
  view.innerHTML = `${top(h, '', '', 'profil')}<section class="b" id="ls" style="padding-top:8px"></section>`; const el = $('#ls'), l = S.me[k];
  if (!l.length) { el.innerHTML = `<p style="padding:16px 0">${empty}</p><button class="btn" data-go="suche">${ic('search')}Produkt suchen</button>`; return; }
  const ps = await Promise.all(l.map(async c => S.BY.get(c) || await S.product(c).then(p => p && (REG.set(p.c, p), { ...p, m: shopMask(p.st), f: 0, s: p.cat ? score(p).s : 0 })).catch(() => null))); if (!el.isConnected) return;
  if (k === 'list') { const known = ps.filter(p => p && costs(p).length); if (known.length) { const d = document.createElement('p'); d.className = 'note'; d.style.margin = '10px 0'; d.innerHTML = `Zusammen rund <strong>${euro(known.reduce((a, p) => a + costs(p)[0].c, 0))}</strong>${known.length < ps.length ? `, bei ${known.length} von ${ps.length} Produkten ist ein Preis bekannt` : ''}.`; el.append(d); } }
  paged(el, ps.filter(Boolean), false);
  if (k === 'seen') { const b = document.createElement('button'); b.className = 'btn g'; b.style.cssText = 'width:100%;margin-top:16px'; b.textContent = 'Verlauf löschen'; b.onclick = () => { S.save({ seen: [], q: [] }); saved(k, h, empty); }; el.append(b); }
}
const wishes = () => { view.innerHTML = `${top('Meine Vorschläge', 'Produkte, die noch fehlen', '', 'profil')}<section class="b list">${S.me.wish.map(w => `<div class="ln" style="display:flex;gap:12px;padding:12px 0;border-bottom:1px solid var(--line)"><span class="sp"><strong>${esc(w.n || 'Ohne Namen')}</strong><br><span class="mute small">${esc(w.c)}</span></span><a href="https://de.openfoodfacts.org/cgi/product.pl?type=add&code=${esc(w.c)}" target="_blank" rel="noopener noreferrer">Ergänzen</a></div>`).join('') || '<p>Scannst du ein unbekanntes Produkt, kannst du es hier vorschlagen.</p>'}</section>`; };

/* ---------- Textseiten ---------- */
function method() {
  const ex = ['std', 'joghurt', 'pesto', 'oele', 'getraenke', 'brot'], nm = { std: 'Allgemein', joghurt: 'Joghurt & Quark', pesto: 'Pesto', oele: 'Öle & Fette', getraenke: 'Getränke', brot: 'Brot' };
  view.innerHTML = `${top('So wird bewertet', 'Jede Punktzahl lässt sich nachrechnen.', '', '1')}<section class="b txt"><div class="stack">${BANDS.map((b, i) => `<div class="row"><span class="sc ${b.id}">${b.min}</span><span><strong>${b.label}</strong><br><span class="small mute">${b.min} bis ${i ? BANDS[i - 1].min - 1 : 100} Punkte</span></span></div>`).join('')}</div>
  <h2>Zehn Bereiche, je Kategorie anders gewichtet</h2><p>Jeder Bereich bekommt 0 bis 100 Punkte. Das Gewicht hängt von der Lebensmittelart ab: Bei Getränken zählt vor allem Zucker, bei Ölen Herstellung und Fettsäuremuster. Fett ist bei Olivenöl kein Minuspunkt.</p>
  <div class="scroll" style="overflow-x:auto;margin-top:12px"><table style="font-size:14px;min-width:560px"><tr><th>Bereich</th>${ex.map(c => `<th style="text-align:right">${nm[c]}</th>`).join('')}</tr>${Object.entries(PARTS).map(([k, l]) => `<tr><th scope="row">${l}</th>${ex.map(c => `<td style="text-align:right">${(weights(c).find(x => x[0] === k) || [0, 0])[1]}</td>`).join('')}</tr>`).join('')}</table></div><p class="small mute">Gewichte in Prozent.</p>
  <h2>Zucker</h2><p>Zucker aus Milch oder Obst zählt deutlich weniger als zugesetzter. Als zugesetzt gelten auch Sirupe, Honig, Dextrose und Saftkonzentrate. Weil Hersteller die Menge nicht angeben müssen, wird sie aus Zutatenreihenfolge und Nährwerten geschätzt. Zucker in Säften und Honig zählt nach WHO-Definition zu den freien Zuckern.</p>
  <h2>Zusatzstoffe</h2><p>Kein Pauschalurteil: Vitamin C, Pektin oder Natron kosten keinen Punkt. Emulgatoren, Phosphate oder Süßstoffe führen zu kleinen Abzügen. Größere gibt es nur für Nitritpökelsalz und Azofarbstoffe mit EU-Warnhinweis. Alle verwendeten Zusatzstoffe sind in der EU zugelassen.</p>
  <h2>Verarbeitung</h2><p>Grundlage ist die NOVA-Einteilung. Sie ist wissenschaftlich umstritten, weil sie Lebensmittel sehr grob zusammenfasst. Deshalb hat sie nur ein kleines Gewicht.</p>
  <h2>Fehlende Angaben</h2><p>Was nicht bekannt ist, wird nicht geraten. Fehlt ein Wert, verteilt sich sein Gewicht auf die übrigen Bereiche, und die Seite weist darauf hin. Datensätze mit widersprüchlichen Nährwerten sind ausgeschlossen.</p>
  <h2>Allergene</h2><p>Sie sind persönlich und fließen nie in die Punkte ein.</p>
  <h2>Preise</h2><p>Sie stehen neben dem Produkt und fließen nie in die Punkte ein. Preise mit Datum sind eingetragen oder gemeldet. Fehlt ein Preis, steht dort möglichst ein Richtwert: die übliche Spanne ähnlicher Produkte, also gleiche Sorte, ähnliche Packungsgröße und möglichst dieselbe Marke. ${S.GUIDE ? `Im Test mit bekannten Preisen lag der echte Preis bei ${S.GUIDE.treffer} von 100 Produkten in der Spanne. ` : ''}Richtwerte zählen weder bei „günstigste zuerst“ noch bei der Summe der Merkliste. Der Grundpreis ergibt sich aus Preis und Füllmenge.</p>
  <h2>Unabhängigkeit</h2><p>Marken und Händler kommen in der Berechnung nicht vor. Es gibt keine bezahlten Bewertungen, Platzierungen oder Werbung.</p>
  <h2>Grenzen</h2><p>Die Schwellen orientieren sich an anerkannten Quellen, die Gewichtung ist eine eigene Festlegung von FoodCheck und nicht klinisch validiert. Ein einzelnes Lebensmittel ist weder gesund noch ungesund: Entscheidend sind Menge, Häufigkeit und die gesamte Ernährung. FoodCheck ersetzt keine Ernährungsberatung.</p>
  <h2>Quellen</h2><ul>${[['WHO: Richtlinie zu freien Zuckern', 'https://www.who.int/publications/i/item/9789241549028'], ['WHO: Süßstoffe und Gewichtskontrolle (2023)', 'https://www.who.int/publications/i/item/9789240073616'], ['DGE: Empfehlungen „Gut essen und trinken“', 'https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/'], ['EU-Verordnung 1924/2006: Nährwertangaben', 'https://eur-lex.europa.eu/eli/reg/2006/1924/oj?locale=de'], ['EU-Verordnung 1333/2008: Zusatzstoffe', 'https://eur-lex.europa.eu/eli/reg/2008/1333/oj?locale=de'], ['EU-Verordnung 2023/2108: Nitrit und Nitrat', 'https://eur-lex.europa.eu/eli/reg/2023/2108/oj?locale=de'], ['Nutri-Score: Überarbeitung 2023', 'https://pubmed.ncbi.nlm.nih.gov/38356074/']].map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a></li>`).join('')}</ul></section>`;
}
function privacy() {
  view.innerHTML = `${top('Datenschutz und Datenquellen', '', '', '1')}<section class="b txt"><h2 style="margin-top:0">Was gespeichert wird</h2><p>Favoriten, Merkliste, Verlauf, Prioritäten, Supermärkte, eingetragene Preise und Unverträglichkeiten. ${S.HOSTED ? 'Diese Angaben liegen in deinem Browser und in deinem privaten Speicherbereich dieser Seite, damit sie auf deinen Geräten gleich sind.' : 'Diese Angaben liegen ausschließlich in deinem Browser. Es gibt kein Konto und keinen Server, der sie empfängt.'} Unverträglichkeiten sind Gesundheitsdaten. Gib sie nur an, wenn du die Hinweise nutzen möchtest.</p>
  <h2>Was nicht passiert</h2><ul><li>Kein Tracking, keine Werbung, keine Cookies</li><li>Keine Übertragung von Kamerabildern</li><li>Schriften und Programmteile werden nicht von Drittanbietern geladen</li></ul>
  ${S.HOSTED ? '' : '<h2>Abrufe bei Open Food Facts</h2><p>Scannst du ein Produkt, das nicht in der gespeicherten Datenbank steht, wird der Barcode bei Open Food Facts (Frankreich) abgefragt. Auch fehlende Produktbilder kommen von dort. Dabei wird technisch deine IP-Adresse übertragen.</p>'}
  <h2>Deine Kontrolle</h2><p>Im Profil kannst du alle Daten kopieren oder vollständig löschen.</p>
  <h2>Produktdaten</h2><p>Quelle ist <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener noreferrer">Open Food Facts</a>, eine offene Datenbank, die Freiwillige und Hersteller pflegen. Datenstand: ${date(new Date(S.META.stand) / 1000)}. Daten unter <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener noreferrer">ODbL 1.0</a>, Fotos unter <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.de" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>. Fotos wurden zugeschnitten und verkleinert.</p>
  <h2>Preise</h2><p>${S.PRICES ? `Quelle ist <a href="https://prices.openfoodfacts.org" target="_blank" rel="noopener noreferrer">Open Prices</a> von Open Food Facts: Preise, die Freiwillige in deutschen Märkten von Preisschildern und Kassenbons erfasst haben (ODbL 1.0, Stand ${day(S.PRICES.stand)}). Nicht jede Meldung nennt den Händler. ` : ''}Eigene Einträge siehst nur du.</p>
  <h2>Marken und Logos</h2><p>Händler- und Markennamen dienen nur der Zuordnung. Logos werden nicht gezeigt, weil dafür keine Nutzungsrechte vorliegen. FoodCheck ist mit keinem Händler oder Hersteller verbunden.</p></section>`;
}
let deferred; addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
function install() { view.innerHTML = `${top('Installieren', 'FoodCheck wie eine App nutzen, auch offline.', '', 'profil')}<section class="b txt">${deferred ? '<button class="btn" id="ins">Jetzt installieren</button>' : ''}<h2 style="margin-top:16px">iPhone</h2><ol style="padding-left:22px;line-height:1.9"><li>Diese Seite in Safari öffnen</li><li>Auf das Teilen-Symbol tippen</li><li>„Zum Home-Bildschirm“ wählen</li></ol><h2>Android</h2><p>Im Browsermenü „App installieren“ wählen.</p><h2>Offline</h2><p>Suche und Bestenlisten sind nach dem ersten Start auf dem Gerät. Details und Bilder werden gespeichert, sobald du sie einmal geöffnet hast.</p></section>`; $('#ins') && ($('#ins').onclick = () => deferred.prompt()); }

/* ---------- Navigation ---------- */
const NAV = [['entdecken', 'Entdecken', 'home'], ['suche', 'Suche', 'search'], ['scanner', 'Scannen', 'scan'], ['bestenlisten', 'Bestenlisten', 'top'], ['profil', 'Profil', 'me']];
const theme = () => { const t = S.me.theme; if (t === 'auto') { if (!S.HOSTED) delete document.documentElement.dataset.theme; else if (sysTheme) document.documentElement.dataset.theme = sysTheme; else delete document.documentElement.dataset.theme; } else document.documentElement.dataset.theme = t; };
const sysTheme = document.documentElement.dataset.theme;
const pos = new Map(); let cur = '', depth = 0;
function route() {
  const h = location.hash.slice(1) || 'entdecken', [k, ...rest] = h.split('-'), arg = rest.join('-'); stopCam(); if (sheet.open) sheet.close(); view.onclick = null;
  view.dataset.v = h; const nav = { kat: 'bestenlisten', markt: 'bestenlisten', favoriten: 'profil', merkliste: 'profil', verlauf: 'profil', vorschlaege: 'profil', methodik: 'profil', datenschutz: 'profil', installieren: 'profil' }[k] || k;
  $('#nav').innerHTML = NAV.map(([id, t, i]) => `<button class="${id === 'scanner' ? 'scan' : ''}" data-go="${id}" ${id === nav ? 'aria-current="page"' : ''}><span>${ic(i)}</span>${t}</button>`).join('');
  const V = { entdecken: home, suche: searchView, scanner, bestenlisten: lists, profil: profile, vergleich: compare, methodik: method, datenschutz: privacy, installieren: install, vorschlaege: wishes, favoriten: () => saved('fav', 'Favoriten', 'Tippe auf einer Produktseite auf das Herz, um es hier zu sammeln.'), merkliste: () => saved('list', 'Merkliste', 'Mit „Merken“ landet ein Produkt hier, zum Beispiel für den nächsten Einkauf.'), verlauf: () => saved('seen', 'Verlauf', 'Angesehene und gescannte Produkte erscheinen hier.') };
  if (k === 'p' && /^\d{6,14}$/.test(arg)) detail(arg); else if (k === 'kat') ranking(arg); else if (k === 'markt') market(arg); else (V[h] || home)();
  hydrate(view); cmpBar(); const y = pos.get(h); scrollTo(0, y && back ? y : 0); back = false; cur = h;
}
let back = false;
addEventListener('hashchange', () => { depth++; route(); }); addEventListener('popstate', () => { back = true; });
addEventListener('scroll', () => { if (cur) pos.set(cur, scrollY); }, { passive: true });
document.addEventListener('click', e => { const b = e.target.closest('[data-go],[data-back]'); if (!b) return; if (b.dataset.go) { const h = b.dataset.go; pos.delete(h); go(h); setTimeout(() => { back = false; }); } else if (b.dataset.back !== '1') { go(b.dataset.back); } else if (depth > 0) history.back(); else go('entdecken'); });
S.onUser(() => { cmpBar(); });

(async () => {
  theme();
  try { await S.init(); } catch { $('#boot').innerHTML = 'Die Produktdatenbank konnte nicht geladen werden. <button class="lnk" onclick="location.reload()">Neu laden</button>'; return; }
  const lab = S.META.subs.map(s => SUBS[s]?.label || ''), alias = { pesto: '', tomatensossen: 'Nudelsoße Pastasauce Sugo' };
  route();
  setTimeout(() => S.buildSearch(p => `${lab[S.META.subs.indexOf(p.sub)]} ${CATS[p.cat]} ${alias[p.cat] || ''} ${maskShops(p.m).join(' ')} ${p.f & 1 ? 'bio' : ''} ${p.f & 32 ? 'vegan' : ''}`), 30);
  S.sync().then(() => { theme(); if (S.HOSTED && /^(entdecken|profil)$/.test(cur) && S.me.t) route(); });
  if (!S.HOSTED && 'serviceWorker' in navigator && self.top === self) navigator.serviceWorker.register('sw.js').then(() => setTimeout(S.keepOffline, 1200)).catch(() => {});
})();
