// Schritt 7: Lücken bei den Preisen verkleinern.
// 1. Gleiches Produkt unter anderem Barcode (Marke, Name und Füllmenge stimmen überein): Preis übernehmen, Kennzeichen 1.
// 2. Sonst Richtwert: Preisspanne ähnlicher Produkte, in der App immer als Richtwert gekennzeichnet.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { slug } from '../app/catalog.js';
import { amount } from '../app/preis.js';
const data = process.argv[2] + '/data/', J = f => JSON.parse(readFileSync(data + f));
const P = J('preise.json'), index = J('index.json').map(r => r[0]), all = new Map();
for (const d of ['scan', 'db']) for (const f of readdirSync(data + d)) for (const p of J(`${d}/${f}`)) all.set(p.c, p);
for (const c in P.p) { P.p[c] = P.p[c].filter(x => x[3] !== 1); if (!P.p[c].length) delete P.p[c]; }

const key = p => { const a = amount(p.q), b = slug(p.b || ''), own = b.split('-'), w = slug(p.n).split('-').filter(x => x && !own.includes(x) && !/^(\d+(g|kg|ml|l)?|kg|g|ml|l|der|die|das|mit|und)$/.test(x)).sort().join('-'); return a && b && w ? `${b}|${w}|${a.v}${a.u}|${p.sub}` : null; };
const same = new Map(); for (const c in P.p) { const p = all.get(c), k = p && key(p); if (k && (!same.has(k) || same.get(k)[0][1] < P.p[c][0][1])) same.set(k, P.p[c]); }
let moved = 0; for (const c of index) { if (P.p[c]) continue; const k = key(all.get(c)), x = k && same.get(k); if (x) { P.p[c] = [[x[0][0], x[0][1], x[0][2], 1]]; moved++; } }

const S = {}; for (const c in P.p) { const p = all.get(c), a = p && amount(p.q), x = P.p[c][0]; if (!a || a.v < 30 || x[3]) continue; (S[p.sub + a.u] ||= []).push({ c, b: slug(p.b || ''), own: !!p.own, bio: !!p.bio, v: a.v, g: x[0] / a.v }); }
for (const k in S) { const m = S[k].map(x => x.g).sort((a, b) => a - b)[S[k].length >> 1]; S[k] = S[k].filter(x => x.g < m * 6 && x.g > m / 8); } // falsch erfasste Füllmengen
const quant = (l, q) => { const i = (l.length - 1) * q, f = Math.floor(i); return l[f] + (l[Math.min(f + 1, l.length - 1)] - l[f]) * (i - f); };
function guide(p) {
  const a = amount(p.q); if (!a || a.v < 30) return 0;
  const L = (S[p.sub + a.u] || []).filter(x => x.c !== p.c), b = slug(p.b || ''), own = !!p.own, bio = !!p.bio, near = (x, f) => x.v <= a.v * f && x.v >= a.v / f;
  const tiers = [[L.filter(x => b && x.b === b && x.bio === bio && near(x, 1.5)), 4], [L.filter(x => x.own === own && x.bio === bio && near(x, 1.6)), 8], [L.filter(x => x.own === own && near(x, 2)), 10], [L.filter(x => near(x, 2)), 8], [L.filter(x => near(x, 4)), 5, 0.2]];
  for (const [t, [l, min, cut = 0.1]] of tiers.entries()) {
    if (l.length < min) continue; const g = l.map(x => x.g).sort((x, y) => x - y), lo = Math.floor(quant(g, cut) * a.v / 10) * 10, hi = Math.ceil(quant(g, 1 - cut) * a.v / 10) * 10;
    if (lo >= 20 && hi / lo <= 3.5 && hi > lo) return [lo, hi, l.length, t]; // zu breite Spannen helfen nicht
  }
  return 0;
}
const T = []; let n = 0, ok = 0, far = 0, wide = 0; for (const c of index) { const x = P.p[c]?.[0]; if (!x || x[3]) continue; const e = guide(all.get(c)); if (!e) continue; n++; const h = T[e[3]] ||= [0, 0]; h[0]++; if (x[0] >= e[0] && x[0] <= e[1]) h[1]++; wide += e[1] / e[0]; if (x[0] >= e[0] && x[0] <= e[1]) ok++; else if (x[0] > e[1] * 1.5 || x[0] < e[0] / 1.5) far++; }
const r = index.map(c => P.p[c] ? 0 : guide(all.get(c)));
const a = JSON.stringify(P), b = JSON.stringify({ treffer: Math.round(ok / n * 100), r }); writeFileSync(data + 'preise.json', a); writeFileSync(data + 'richtwerte.json', b);
const meta = J('meta.json'); meta.v = meta.v.split('-')[0] + '-' + createHash('sha256').update(a + b).digest('hex').slice(0, 6); writeFileSync(data + 'meta.json', JSON.stringify(meta, null, 1));
const has = index.filter(c => P.p[c]).length, est = r.filter(Boolean).length;
console.log({ produkte: index.length, preis: has, davonAndererBarcode: moved, richtwert: est, ohne: index.length - has - est, test: n, treffer: ok / n, grobDaneben: far / n, spanne: wide / n, jeStufe: T.map(h => `${h[1]}/${h[0]}`).join(' ') });
