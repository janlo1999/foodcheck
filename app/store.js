// Datenzugriff, Suche und lokaler Nutzerspeicher
import { slug } from './catalog.js';
import { normalize, plausible } from './normalize.js';

const BASE = new URL('./data/', import.meta.url);
const cache = new Map();
// Datenstand in der Adresse: Index, Listen und Bildpakete passen so nach jedem Update zusammen
const load = path => { if (!cache.has(path)) { const p = fetch(new URL(path + (META ? '?v=' + META.v : ''), BASE)).then(r => { if (!r.ok) throw new Error(path + ' ' + r.status); return r.json(); }); p.catch(() => cache.delete(path)); cache.set(path, p); } return cache.get(path); };
export const HOSTED = !!(self.claude && self.claude.use) || /(^|\.)claude(usercontent)?\.(ai|com)$/.test(location.hostname); // läuft als Claude-Artifact: kein Service Worker, keine Fremdaufrufe
export let PRICES = null, GUIDE = null, META, IDX = [], BY = new Map();
let VOC, VOCK, FREQ;

const fold = s => String(s).toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/ae(?=[^aeiou]|$)/g, 'a').replace(/ue(?=[^aeiou]|$)/g, m => m).replace(/so(ss|s)e\b/g, 'sosse').replace(/sauce/g, 'sosse').replace(/soss?e?n?\b/g, 'sosse').replace(/yogh?h?urt|jogurt|joghurt|yoghurt/g, 'joghurt').replace(/ketschup|catsup/g, 'ketchup').replace(/spagetti/g, 'spaghetti').replace(/ph/g, 'f');
const words = s => fold(s).split(/[^a-z0-9]+/).filter(w => w.length > 1 || /\d/.test(w));

export async function init() {
  const meta = META = await load('meta.json'), rows = await load('index.json');
  if (meta.preise) [PRICES, GUIDE] = await Promise.all([load('preise.json').catch(() => null), load('richtwerte.json').catch(() => null)]);
  IDX = rows.map((r, i) => ({ i, c: r[0], n: r[1], b: r[2], cat: meta.cats[r[3]], sub: meta.subs[r[4]], m: r[5], s: r[6], f: r[7], q: r[8], im: r[9] }));
  BY = new Map(IDX.map(p => [p.c, p]));
}
// Was vor dem Start des Service Workers geladen wurde, für den Offline-Modus nachtragen
export async function keepOffline() {
  await navigator.serviceWorker.ready; const c = await caches.open('foodcheck-data');
  for (const { name } of performance.getEntriesByType('resource')) if (/\/data\/(db|img|scan)\//.test(name) && !(await c.match(name))) await c.add(name).catch(() => {});
}
export function buildSearch(labels) {
  if (VOC) return;
  VOC = new Map(); FREQ = new Map();
  for (const p of IDX) {
    const seen = new Set(), add = (t, w) => { for (const x of words(t)) { if (seen.has(x)) continue; seen.add(x); let l = VOC.get(x); if (!l) VOC.set(x, l = []); l.push(p.i, w); } };
    add(p.n, 3); add(p.b, 3); add(labels(p), 2.2);
    for (const w of p.n.split(/[^\p{L}]+/u)) if (w.length > 3 && /^\p{Lu}/u.test(w) && !/^\p{Lu}+$/u.test(w)) FREQ.set(w, (FREQ.get(w) || 0) + 1);
  }
  VOCK = [...VOC.keys()];
}
function dist(a, b, max) { // Damerau-Levenshtein mit Abbruch
  if (Math.abs(a.length - b.length) > max) return 99;
  let p2, p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const c = [i]; let lo = i; for (let j = 1; j <= b.length; j++) { let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1); c[j] = v; if (v < lo) lo = v; } if (lo > max) return 99; p2 = p; p = c; }
  return p[b.length];
}
const STOP = new Set(['mit', 'und', 'ohne', 'von', 'der', 'die', 'das', 'in', 'aus', 'bei', 'fur']);
// Liefert { list, fuzzy }: Indexeinträge, beste Treffer zuerst
export function search(q, keep) {
  const toks = words(q).filter(t => !STOP.has(t)); if (!toks.length) return { list: [], fuzzy: null };
  let acc = null, fixed = [];
  for (const [ti, t] of toks.entries()) {
    const hit = new Map(), put = (w, f) => { const l = VOC.get(w); for (let k = 0; k < l.length; k += 2) { const v = l[k + 1] * f; const o = hit.get(l[k]) || 0; hit.set(l[k], Math.max(o, v) + (o && v ? 0.5 : 0)); } };
    const last = ti === toks.length - 1; let strong = 0;
    for (const w of VOCK) { if (w === t) { put(w, last && t.length < 4 ? 2.4 : 4); strong++; } else if (w.startsWith(t)) { put(w, last ? 3 : 2.4); strong++; } else if (t.length > 2 && w.includes(t)) { put(w, w.endsWith(t) ? 2 : 1.2); strong++; } }
    if (!strong && t.length > 3) { const max = t.length > 7 ? 2 : 1; let bd = 99, bw = []; for (const w of VOCK) { const x = Math.min(dist(t, w, max), w.length > t.length ? dist(t, w.slice(0, t.length), max) + 0.4 : 99); if (x <= max + 0.4) { if (x < bd) { bd = x; bw = [w]; } else if (x === bd) bw.push(w); } } bw.forEach(w => put(w, 2)); if (bw.length) fixed.push(bw.sort((a, b) => VOC.get(b).length - VOC.get(a).length)[0]); }
    if (acc) { for (const [k, v] of acc) { if (hit.has(k)) acc.set(k, v + hit.get(k)); else acc.delete(k); } } else acc = hit;
  }
  let list = [...acc.entries()].map(([i, v]) => [IDX[i], v]); if (keep) list = list.filter(x => keep(x[0]));
  list.sort((a, b) => (b[1] - b[0].i / 9000) - (a[1] - a[0].i / 9000));
  return { list: list.map(x => x[0]), fuzzy: fixed.length ? fixed : null };
}
const COMMON = ['Tomaten', 'Tomatensoße', 'Tomatensauce', 'Tomatenmark', 'Joghurt', 'Haferflocken', 'Olivenöl', 'Vollkornbrot', 'Nudeln', 'Pesto', 'Müsli', 'Käse', 'Hummus', 'Skyr', 'Schokolade', 'Erdnussmus', 'Reis', 'Lachs'];
export function terms(q, max = 6) {
  const f = words(q).pop(); if (!f) return [];
  const low = q.trim().toLowerCase(), seen = new Set(), out = [];
  const add = w => { const k = w.toLowerCase(); if (!seen.has(k) && out.length < max) { seen.add(k); out.push(w); } };
  if (!q.trim().includes(' ')) COMMON.filter(w => w.toLowerCase().startsWith(low) || fold(w).startsWith(f)).forEach(add);
  [...FREQ.entries()].filter(([w, n]) => n > 4 && fold(w).startsWith(f)).sort((a, b) => b[1] - a[1]).slice(0, 8).forEach(x => add(x[0]));
  return out;
}

const D = { st: [], src: [], oils: [], mk: [], sh: {}, ad: [], al: [], tr: [], i: '', q: '', b: '', dec: 0, veg: 0, nu: {} };
const full = p => ({ ...D, ...p, add: p.add ?? null, nova: p.nova ?? null });
const catMap = new Map();
export async function category(cat) { if (!catMap.has(cat)) { const l = (await load(`db/${cat}.json`)).map(full); catMap.set(cat, l); } return catMap.get(cat); }
export async function product(code) {
  code = String(code); const e = BY.get(code) || BY.get(code.padStart(13, '0')) || BY.get(code.replace(/^0+/, '').padStart(8, '0'));
  if (e) return (await category(e.cat)).find(p => p.c === e.c);
  for (const c of new Set([code, code.padStart(13, '0')])) { try { const x = (await load(`scan/${+c.slice(-3) % 25}.json`)).find(p => p.c === c); if (x) return { ...full(x), extra: 1 }; } catch { /* Verzeichnis fehlt oder offline */ } }
  if (!HOSTED) return live(code);
  return null;
}
// Direkte Abfrage bei Open Food Facts, wenn der Barcode nicht in der eigenen Datenbank steht
async function live(code) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?lc=de&cc=de`, { signal: ctl.signal }); if (!r.ok) return null;
    const j = await r.json(), o = j.product; if (!o) return null;
    const agg = o.nutrition?.aggregated_set?.nutrients, N = o.nutriments || {}, nut = {};
    for (const k of ['energy-kcal', 'energy-kj', 'fat', 'saturated-fat', 'monounsaturated-fat', 'polyunsaturated-fat', 'carbohydrates', 'sugars', 'added-sugars', 'fiber', 'proteins', 'salt']) { const v = agg ? agg[k]?.value : N[k + '_100g']; if (v != null && v !== '') nut[k] = [+v, agg?.[k]?.source === 'estimate']; }
    const ing = l => (l || []).map(i => [i.id, i.text, i.percent, i.percent_estimate, i.ingredients ? ing(i.ingredients) : undefined]);
    const p = normalize({ ...o, code: o.code || code, nut, ing: ing(o.ingredients), per: o.nutrition?.aggregated_set?.per }); if (!p.n) return null;
    return { ...full(p), extra: 1, live: 1, bad: !plausible(p), url: /^https:\/\/images\.openfoodfacts\.org\//.test(o.image_front_url || '') ? o.image_front_url : null };
  } catch { return null; } finally { clearTimeout(t); }
}

// Produktbilder liegen in Paketen zu je 64 Stück
const PACK = 64;
export async function image(p) {
  const n = p.im && typeof p.im === 'number' ? p.im : BY.get(p.c)?.im;
  if (n) return 'data:image/webp;base64,' + (await load(`img/${Math.floor((n - 1) / PACK)}.json`))[(n - 1) % PACK];
  if (HOSTED) return null;
  if (p.url) return p.url;
  const f = typeof p.im === 'string' ? p.im : null; if (!f) return null;
  const c = p.c.padStart(13, '0'); return `https://images.openfoodfacts.org/images/products/${c.slice(0, 3)}/${c.slice(3, 6)}/${c.slice(6, 9)}/${c.slice(9)}/${f}.400.jpg`;
}

// Nutzerdaten: nur auf dem Gerät; im Artifact zusätzlich im privaten Bereich des Nutzers
const KEY = 'foodcheck-v2', EMPTY = { fav: [], list: [], seen: [], q: [], prio: [], allergy: [], shops: [], cmp: [], wish: [], prices: {}, theme: 'auto', t: 0 };
export let me = { ...EMPTY };
try { me = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* Speicher gesperrt */ }
let ref = null, timer, subs = [];
export const onUser = f => subs.push(f);
export function save(patch) {
  me = { ...me, ...patch, t: Date.now() };
  try { localStorage.setItem(KEY, JSON.stringify(me)); } catch { /* bleibt für diese Sitzung */ }
  if (ref) { clearTimeout(timer); timer = setTimeout(() => ref.set(me).catch(() => {}), 700); }
  subs.forEach(f => f());
}
export const wipe = () => { save({ ...EMPTY }); try { localStorage.removeItem(KEY); } catch { /* egal */ } };
export async function sync() {
  if (!self.claude?.use) return;
  try {
    const [db, user] = await Promise.all([self.claude.use('db'), self.claude.use('user')]); const id = user && await user.id(); if (!db || !id) return;
    const d = db.doc(`data/users/${id}/foodcheck`), snap = await d.get(); const r = snap.exists ? snap.data() : null;
    if (!r && snap.metadata?.fromCache) return;
    ref = d; if (r && (r.t || 0) > me.t) { me = { ...EMPTY, ...JSON.parse(JSON.stringify(r)) }; try { localStorage.setItem(KEY, JSON.stringify(me)); } catch { /* egal */ } subs.forEach(f => f()); } else if (me.t) ref.set(me).catch(() => {});
  } catch { /* ohne Abgleich weiter */ }
}
export { slug };
