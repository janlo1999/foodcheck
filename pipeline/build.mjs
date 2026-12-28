// Schritt 2: Produkte normalisieren, prüfen, bewerten und auswählen.
import { createReadStream, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createGunzip } from 'node:zlib';
import { createInterface } from 'node:readline';
import { normalize, plausible } from '../app/normalize.js';
import { SUBS } from '../app/catalog.js';
import { score } from '../app/score.js';

const [src, out] = process.argv.slice(2); mkdirSync(out, { recursive: true });
// Geprüfte Ergänzungen (Händler, fehlende Zutatentexte, klarere Namen) aus Hersteller- und Händlerseiten, übernommen aus FoodCheck 1.4
const EXTRA = JSON.parse(readFileSync(new URL('./ergaenzungen.json', import.meta.url)));
const amend = (r, x) => {
  if (x.n) r.product_name_de = x.n;
  if (x.i) {
    const parts = x.i.split(/, (?![^(]*\))/); r.ingredients_text_de = x.i; r.lang = 'de'; r.ingredients_n = parts.length; r.unknown_ingredients_n = 0;
    r.allergens_tags = [...new Set([...(r.allergens_tags || []), ...x.al.map(a => 'en:' + a)])];
    r.ing = parts.map(t => { const m = /(\d+(?:,\d+)?) %/.exec(t), v = m ? parseFloat(m[1].replace(',', '.')) : parts.length === 1 ? 100 : null; return ['', t, v, v]; });
  }
  if (x.salt != null && !r.nut?.salt) r.nut = { ...r.nut, salt: [x.salt, false] };
};
const all = []; const stat = { gelesen: 0, ohneName: 0, ohneKategorie: 0, ohneZutaten: 0, unplausibel: 0 };
const gz = createReadStream(src).pipe(createGunzip()); gz.on('error', () => rl.close());
const rl = createInterface({ input: gz, crlfDelay: Infinity });
for await (const line of rl) {
  let r; try { r = JSON.parse(line); } catch { continue; }
  stat.gelesen++;
  if (r.prep === 'prepared' || !/^\d{8,14}$/.test(r.code)) continue;
  const x = EXTRA[r.code]; if (x) amend(r, x);
  const p = normalize(r);
  if (x) { p.pin = 1; p.st = [...new Set([...p.st, ...(x.st || [])])]; if (x.sub) { p.sub = x.sub; p.cat = SUBS[x.sub].cat; } }
  p.de = !!(r.product_name_de || r.lang === 'de') && !!r.ingredients_text_de; p.unk = (r.unknown_ingredients_n || 0) / Math.max(1, r.ingredients_n || 1); p.upd = r.last_updated_t;
  if (!p.n || p.n.length < 3) { stat.ohneName++; continue; }
  if (!p.cat) { stat.ohneKategorie++; continue; }
  const water = p.sub === 'wasser';
  if (!p.i && !water && !/^milch-/.test(p.sub)) { stat.ohneZutaten++; continue; }
  if (!water && !plausible(p)) { stat.unplausibel++; continue; }
  p.front = r.front || null; p.fl = r.front_lang; p.err = (r.data_quality_errors_tags || []).length; p.compl = r.completeness || 0;
  const s = score(p); p.s = s.s; p.conf = s.conf;
  all.push(p);
}
writeFileSync(out + '/all.jsonl', all.map(p => JSON.stringify(p)).join('\n'));
console.log(stat, 'verwendbar', all.length);
const by = {}; for (const p of all) (by[p.cat] ||= []).push(p);
for (const [c, l] of Object.entries(by)) { const v = l.map(p => p.s).sort((a, b) => a - b), q = x => v[Math.floor(x * (v.length - 1))]; console.log(c.padEnd(14), String(l.length).padStart(6), 'q10/50/90', q(.1), q(.5), q(.9), 'max', v.at(-1), 'mit Händler', l.filter(p => p.st.length).length); }
