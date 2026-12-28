// Schritt 3: Hauptdatenbank (Suche, Bestenlisten) und Scan-Verzeichnis (Barcode-Treffer) schreiben.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { CATS, SUBS, RETAILERS, slug } from '../app/catalog.js';
import { flags } from '../app/flags.js';

const [src, out, imgMax = '4000'] = process.argv.slice(2);
const A = readFileSync(src, 'utf8').split('\n').map(l => JSON.parse(l));
const FOREIGN = /^(migros|m-classic|m-budget|coop|naturaplan|qualite-prix|denner|carrefour|auchan|delhaize|marque-repere|tesco|hacendado|monoprix|casino|leclerc|u$|u-|great-value|trader-joe|spar|billa|clever|s-budget|ja-naturlich|zuruck-zum-ursprung|zweifel|betty-bossi|findus|woolworths|coles|esselunga|conad|ica|albert-heijn|ah$|jumbo|dia$|eroski|simply|bon-chef|naturaline|hofer|spak)/;
const okName = n => n.length >= 4 && n.length <= 72 && !/[^\u0020-\u024F\u2010-\u2030\u20AC™®°½¼¾]/.test(n) && !/€|\bkg =|packung aus|[ąęłżśćńřůěčšžđșțğışåøæ]/i.test(n) && !/^\d+$/.test(n) && /[a-zäöü]{3}/i.test(n);
const FR = /\b(aux|avec|sans|à la|au |et |de la|with|and|con |senza|bez|met|zonder|og|och|med|jus|lait|fromage|huile|oliwa|pâtes|sauce tomate|confiture)\b/i;
const strict = p => p.de && p.front && p.err === 0 && p.unk <= 0.34 && okName(p.n) && !FR.test(p.n) && p.b && !FOREIGN.test(slug(p.b)) && (p.sub === 'wasser' || p.conf !== 'niedrig') && (p.st.length || p.pop >= 4) && (!p.i || p.i.length >= 5);
const key = p => slug(p.b) + '|' + slug(p.n).split('-').filter(w => w !== slug(p.b)).sort().join('-') + '|' + p.sub;
const best = new Map(); const rest = [];
const quality = p => (p.pin ? 100 : 0) + p.compl * 10 + Math.log2(1 + p.pop) + (p.nu.fib != null ? 1 : 0) + (p.t > 1.72e9 ? 2 : p.t > 1.64e9 ? 1 : 0) + (p.st.length ? 1 : 0);
for (const p of A) { if (!p.pin && !strict(p)) { rest.push(p); continue; } const k = key(p), o = best.get(k); if (!o) best.set(k, p); else if (quality(p) > quality(o)) { rest.push(o); best.set(k, p); } else rest.push(p); }
const main = [...best.values()];
// Einheitliche Markenschreibweise: häufigste Form je Marke
const forms = {}; const clean = b => b.replace(/\s*(GmbH.*|AG|\(.*\))$/i, '').replace(/^\(|\)$/g, '').trim() || b;
for (const p of [...main, ...rest]) { p.b = clean(p.b); const k = slug(p.b), f = forms[k] ||= {}; f[p.b] = (f[p.b] || 0) + (/^[A-ZÄÖÜ]{4,}$/.test(p.b) || /^[a-z]/.test(p.b) ? 0.4 : 1); }
const nice = Object.fromEntries(Object.entries(forms).map(([k, f]) => [k, Object.entries(f).sort((a, b) => b[1] - a[1])[0][0]]));
Object.assign(nice, { dmbio: 'dmBio', 'bio-dm': 'dmBio', 'dm-bio': 'dmBio', ja: 'ja!', enerbio: 'enerBiO', 'ener-bio': 'enerBiO', 'k-bio-organic': 'K-Bio', 'gut-gunstig': 'GUT&GÜNSTIG', 'gut-guenstig': 'GUT&GÜNSTIG', biobio: 'BioBio', 'bio-bio': 'BioBio' });
for (const p of [...main, ...rest]) p.b = nice[slug(p.b)] || p.b;

// Produktbilder: Spitzenplätze je Unterkategorie und Händler, danach nach Bekanntheit
const want = new Map(); const wish = (p, w) => want.set(p, Math.max(want.get(p) || 0, w)); const grp = {};
for (const p of main) { (grp[p.sub] ||= []).push(p); for (const s of p.st) (grp[s + '|' + p.cat] ||= []).push(p); if (p.bio) (grp['bio|' + p.sub] ||= []).push(p); }
for (const [k, l] of Object.entries(grp)) l.sort((a, b) => b.s - a.s || b.pop - a.pop).slice(0, k.includes('|') ? 8 : 16).forEach((p, i) => wish(p, 1000 - i));
for (const p of main) if (p.front) wish(p, p.pin ? 950 : Math.min(900, 60 * Math.log2(1 + p.pop) + (p.st.length ? 60 : 0)));
const imgs = [...want.entries()].filter(x => x[0].front).sort((a, b) => b[1] - a[1]).slice(0, +imgMax).map(x => x[0]);

const slim = p => { const o = { c: p.c, n: p.n, b: p.b, q: p.q, cat: p.cat, sub: p.sub, st: p.st, own: p.own, i: p.i, ni: p.ni, nu: Object.fromEntries(Object.entries(p.nu).filter(x => x[1] != null)), add: p.add, src: p.src, oils: p.oils, mk: p.mk, sh: p.sh, dec: p.dec, nova: p.nova, ad: p.ad, bio: p.bio, veg: p.veg, gf: p.gf, lf: p.lf, al: p.al, tr: p.tr, ml: p.ml, org: p.org, t: p.t, s: p.s };
  if (p.front) o.im = `front_${p.fl}.${p.front.rev}`;
  for (const k of Object.keys(o)) if (o[k] === '' || o[k] === 0 && !['add', 's', 'veg'].includes(k) || o[k] === null || Array.isArray(o[k]) && !o[k].length) delete o[k]; return o; };
rmSync(out + '/db', { recursive: true, force: true }); mkdirSync(out + '/db', { recursive: true }); rmSync(out + '/scan', { recursive: true, force: true }); mkdirSync(out + '/scan', { recursive: true });
const cats = Object.keys(CATS), subs = Object.keys(SUBS), rets = [...Object.keys(RETAILERS), 'aldi'];
writeFileSync(out + '/images.json', JSON.stringify(imgs.map(p => ({ c: p.c, f: p.front, k: subs.indexOf(p.sub), r: -p.s }))));
const rows = a => '[\n' + a.map(x => JSON.stringify(x)).join(',\n') + '\n]';
main.sort((a, b) => b.pop - a.pop || b.s - a.s);
for (const c of cats) writeFileSync(`${out}/db/${c}.json`, rows(main.filter(p => p.cat === c).map(slim)));
const mask = p => p.st.reduce((m, s) => m | 1 << rets.indexOf(s), 0);
writeFileSync(`${out}/index-raw.json`, JSON.stringify(main.map(p => [p.c, p.n, p.b, cats.indexOf(p.cat), subs.indexOf(p.sub), mask(p), p.s, flags(p), p.q])));
const shard = {}; let nScan = 0;
for (const p of rest) { if (!(p.de || p.i) || !p.n || (p.conf === 'niedrig' && p.sub !== 'wasser')) continue; nScan++; const o = slim(p); (shard[+p.c.slice(-3) % 25] ||= []).push(o); }
for (const [k, l] of Object.entries(shard)) writeFileSync(`${out}/scan/${k}.json`, rows(l));
const now = Math.max(...A.map(p => p.t)); writeFileSync(out + '/meta.json', JSON.stringify({ cats, subs, rets, n: main.length, scan: nScan, stand: new Date(now * 1000).toISOString().slice(0, 10) }));
console.log('Hauptdatenbank', main.length, 'Scan', nScan, 'Bilder', imgs.length, 'Stand', new Date(now * 1000).toISOString());
console.log(cats.map(c => c + ' ' + main.filter(p => p.cat === c).length).join(', ')); console.log(rets.map(r => r + ' ' + main.filter(p => p.st.includes(r)).length).join(', '));
