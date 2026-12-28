// Schritt 5: Bildnummern in den Suchindex schreiben, Tausch-Tipps berechnen, alles nach app/data kopieren.
import { existsSync, readFileSync, writeFileSync, cpSync, rmSync, mkdirSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { score, advantages } from '../app/score.js';
const [out, app] = process.argv.slice(2);
const idx = JSON.parse(readFileSync(out + '/index-raw.json')), img = JSON.parse(readFileSync(out + '/imgindex.json')), meta = JSON.parse(readFileSync(out + '/meta.json'));
const preise = existsSync(app + '/data/preise.json') ? readFileSync(app + '/data/preise.json', 'utf8') : null; // bleibt erhalten, bis preise.py neuere lädt
for (const r of idx) r.push(img[r[0]] || 0);
rmSync(app + '/data', { recursive: true, force: true }); mkdirSync(app + '/data', { recursive: true });
if (preise) writeFileSync(app + '/data/preise.json', preise);
for (const d of ['db', 'scan', 'img']) cpSync(`${out}/${d}`, `${app}/data/${d}`, { recursive: true });
writeFileSync(app + '/data/index.json', '[\n' + idx.map(r => JSON.stringify(r)).join(',\n') + '\n]');
// Tausch-Tipps: bekannte Produkte mit deutlich besserer, ebenso verfügbarer Alternative derselben Unterkategorie
const swaps = [], used = new Set();
for (const c of readdirSync(out + '/db')) {
  const L = JSON.parse(readFileSync(`${out}/db/${c}`)).map(p => ({ st: [], src: [], oils: [], mk: [], sh: {}, ad: [], al: [], tr: [], i: '', ...p }));
  const by = {}; L.forEach((p, i) => { p.rank = i; (by[p.sub] ||= []).push(p); });
  for (const [sub, l] of Object.entries(by)) {
    if (/fruchtgummi|tk-backware|margarine|proteinriegel|pflanzenkaese|energy|eis|keks|joghurt-natur/.test(sub)) continue;
    const a = l.filter(p => img[p.c] && p.s < 50 && p.st.length).slice(0, 4).find(p => !used.has(p.b)); if (!a) continue;
    const b = l.filter(p => img[p.c] && p.s >= a.s + 22 && p.s >= 58 && p.st.length && p.b !== a.b).map(p => ({ p, ad: advantages(a, p) })).filter(x => x.ad.length >= 2).sort((x, y) => (y.p.s - x.p.s) - (y.p.rank - x.p.rank) / 60)[0];
    if (!b) continue; used.add(a.b); swaps.push({ a: a.c, b: b.p.c, sub, why: b.ad.slice(0, 2), r: a.rank });
  }
}
swaps.sort((x, y) => x.r - y.r);
// Prüfsumme über alle Daten: ändert sich nur, wenn sich wirklich etwas geändert hat
const h = createHash('sha256').update(readFileSync(app + '/data/index.json'));
for (const d of ['db', 'scan', 'img']) for (const f of readdirSync(`${app}/data/${d}`).sort()) h.update(readFileSync(`${app}/data/${d}/${f}`));
writeFileSync(app + '/data/meta.json', JSON.stringify({ ...meta, v: h.digest('hex').slice(0, 10), preise: preise ? JSON.parse(preise).stand : null, bilder: Object.keys(img).length, swaps: swaps.slice(0, 24).map(({ r, ...s }) => s) }, null, 1));
console.log('Index', idx.length, 'Tausch-Tipps', swaps.length, swaps.slice(0, 5));
