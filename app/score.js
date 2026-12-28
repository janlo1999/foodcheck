// FoodCheck-Bewertung 0–100. Reine Funktion: gleiche Daten → gleiches Ergebnis. Keine Händler- oder Markeneinflüsse.
import { additive, LEVEL_POINTS } from './additives.js';

export const METHOD_VERSION = '2.0';
export const PARTS = {
  zutaten: 'Zutatenqualität', zucker: 'Zucker', fett: 'Fettqualität', salz: 'Salz', ballast: 'Ballaststoffe', protein: 'Eiweiß',
  zusatz: 'Zusatzstoffe', verarb: 'Verarbeitung', bio: 'Bio', transp: 'Transparenz',
};
//                 zut zuc fett salz bal pro zus ver bio tra
const W = {
  std:            [22, 16, 12, 10,  8,  8, 10,  8, 3, 3],
  brot:           [24, 10,  6, 14, 20,  6,  8,  6, 3, 3],
  nudeln:         [30,  5,  5,  6, 22, 14,  6,  6, 3, 3],
  reis:           [32,  6,  4,  8, 22, 10,  6,  6, 3, 3],
  pesto:          [32,  6, 22, 14,  2,  4, 10,  4, 3, 3],
  tomatensossen:  [32, 20,  6, 16,  4,  2, 10,  4, 3, 3],
  tomaten:        [32, 14,  4, 18, 12,  4,  6,  4, 3, 3],
  fertig:         [24, 10, 12, 16,  8, 10,  8,  6, 3, 3],
  milch:          [22, 28, 12,  4,  0, 12, 10,  6, 3, 3],
  joghurt:        [20, 32, 10,  2,  0, 16, 10,  4, 3, 3],
  kaese:          [26,  3, 14, 20,  0, 14, 12,  5, 3, 3],
  fleisch:        [22,  4, 16, 20,  0, 14, 14,  4, 3, 3],
  fisch:          [26,  6, 14, 18,  0, 18,  8,  4, 3, 3],
  veggie:         [22, 12, 12, 14,  8, 14,  8,  4, 3, 3],
  muesli:         [22, 28,  9,  4, 18,  6,  4,  3, 3, 3],
  hafer:          [34, 16,  4,  4, 24,  8,  2,  2, 3, 3],
  snacks:         [20, 10, 16, 20, 12,  4,  8,  4, 3, 3],
  nuesse:         [32, 18,  8, 14, 12,  6,  2,  2, 3, 3],
  suess:          [20, 36, 14,  2,  8,  2,  8,  4, 3, 3],
  protein:        [18, 20, 10,  4,  8, 18, 12,  4, 3, 3],
  getraenke:      [16, 48,  0,  2,  0,  0, 20,  8, 3, 3],
  oele:           [34,  0, 48,  4,  0,  0,  4,  4, 3, 3],
  aufstriche:     [24, 26, 18,  6,  8,  4,  4,  4, 3, 3],
  saucen:         [22, 20, 14, 20,  2,  2, 10,  4, 3, 3],
  tk:             [24, 14, 12, 14, 10,  8,  8,  4, 3, 3],
};
const KEYS = Object.keys(PARTS);
export const BANDS = [
  { id: 'gruen', min: 75, label: 'Sehr gut' }, { id: 'gelb', min: 55, label: 'Okay' }, { id: 'orange', min: 35, label: 'Mittel' }, { id: 'rot', min: 0, label: 'Schlecht' },
];
export const band = s => BANDS.find(b => s >= b.min) || BANDS[3];

// Stückweise lineare Skala: [[Wert, Punkte], …]
const scale = (x, pts) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, p] = pts[i - 1], [b, q] = pts[i]; return p + (q - p) * (x - a) / (b - a); } return pts[pts.length - 1][1]; };
const clamp = x => Math.max(0, Math.min(100, x));
export const num = (x, d = 1) => x == null ? '–' : (Math.round(x * 10 ** d) / 10 ** d).toLocaleString('de-DE');
const listing = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1];

const OILN = { evoo: 'natives Olivenöl extra', olive: 'Olivenöl', raps: 'Rapsöl', lein: 'Leinöl', walnuss: 'Walnussöl', sonne: 'Sonnenblumenöl', palm: 'Palmfett/-öl', kokos: 'Kokosfett/-öl', hart: 'gehärtetes Fett', pflanzen: 'nicht näher benanntes Pflanzenöl', butter: 'Butter' };

function zutaten(p, R) {
  if (!p.i) return null;
  const S = p.sh || {}, has = m => p.mk.includes(m), cat = p.cat, sub = p.sub;
  let s = 66;
  const g = (d, t) => { s += d; R.push([d > 0 ? 1 : -1, t, Math.abs(d)]); };
  if (p.ni <= 3) g(14, p.ni === 1 ? 'Besteht aus nur einer Zutat' : `Kurze Zutatenliste mit nur ${p.ni} Zutaten`); else if (p.ni <= 6) g(7, `Überschaubare Zutatenliste (${p.ni} Zutaten)`);
  else if (p.ni > 20) g(-12, `Sehr lange Zutatenliste (${p.ni} Zutaten)`); else if (p.ni > 13) g(-5, `Lange Zutatenliste (${p.ni} Zutaten)`);
  if (has('modstaerke')) g(-8, 'Enthält modifizierte Stärke als Bindemittel');
  if (has('malto')) g(-6, 'Enthält Maltodextrin, ein schnell verfügbares Kohlenhydrat');
  if (has('aroma') && !(sub === 'cola')) g(-9, 'Zugesetztes Aroma statt Geschmack allein aus Zutaten'); else if (has('nataroma')) g(-4, 'Enthält natürliches Aroma');
  if (has('hefe')) g(-4, 'Hefeextrakt als Würzmittel');
  if (has('separator')) g(-30, 'Enthält Separatorenfleisch');
  if (has('isolat') && /veggie|protein/.test(cat)) g(-7, 'Mit isolierten oder hydrolysierten Proteinen');
  if (/^(cola|limo|energy|eistee)$/.test(sub) && (S.obst || 0) < 25 && p.ad.length) g(-18, 'Erfrischungsgetränk aus Wasser und Zusätzen, ohne nennenswerten Nährstoffbeitrag');
  if (sub === 'chips' && p.nu.fat > 18) g(-8, 'Fettreicher Knabberartikel');
  if (cat === 'fleisch' && p.nova >= 3 && !/-roh$/.test(sub)) g(-8, 'Verarbeitetes Fleischprodukt: Fachgesellschaften raten zu sparsamem Verzehr');
  if (p.src.some(x => /sirup/i.test(x) && /gl[uy][ck]ose|fru[ck]tose|mais|invert/i.test(x))) g(-7, 'Enthält Glukose- oder ähnlichen Industriesirup');
  if (/brot|nudeln|reis|muesli|hafer|snacks/.test(cat)) {
    const v = S.vollkorn || 0;
    if (cat !== 'snacks' || v) { if (v >= 45) g(20, `Hoher Vollkornanteil (ca. ${v} %)`); else if (v >= 15) g(9, `Etwas Vollkorn (ca. ${v} %)`); else if (cat === 'brot' || cat === 'muesli') g(-12, 'Kaum oder kein Vollkorn angegeben'); }
    if (cat === 'nudeln' && (S.huelsen || 0) >= 50) g(20, 'Aus Hülsenfrüchten');
    if (cat === 'brot' && has('sauerteig')) g(5, 'Mit Sauerteig');
    if (cat === 'reis' && sub === 'reis-vollkorn' && !(v >= 45)) g(16, 'Vollkorn-/Naturreis');
  }
  if (cat === 'pesto') {
    if (S.basilikum >= 30) g(10, `Viel Basilikum (ca. ${S.basilikum} %)`);
    if (has('kartoffelflocken')) g(-8, 'Kartoffelflocken als Füllstoff'); if (/pinienkern/i.test(p.i)) g(4, 'Mit Pinienkernen');
    if (/parmigiano|pecorino|grana padano/i.test(p.i)) g(4, 'Mit gereiftem Hartkäse (z. B. Pecorino oder Grana Padano)');
  }
  if (cat === 'tomatensossen' || sub === 'tomatenkonserve') { const t = S.tomate || 0; if (t >= 85) g(20, `Sehr hoher Tomatenanteil (ca. ${t} %)`); else if (t >= 65) g(9, `Hoher Tomatenanteil (ca. ${t} %)`); else if (t && t < 45) g(-8, `Geringer Tomatenanteil (ca. ${t} %)`); }
  if (sub === 'huelsenfruechte' && (S.huelsen || 0) >= 50) g(18, 'Besteht überwiegend aus Hülsenfrüchten');
  if (/gemuesekonserve|tk-gemuese/.test(sub) && (S.gemuese || 0) >= 60) g(16, 'Besteht überwiegend aus Gemüse');
  if (/fertig|tk/.test(cat) && sub !== 'eis') { const q = Math.max(S.gemuese || 0, S.huelsen || 0); if (q >= 35 && sub !== 'tk-gemuese') g(12, `Hoher Gemüseanteil (ca. ${q} %)`); }
  if (cat === 'fleisch') { const f = S.fleisch || 0; if (f >= 90) g(10, `Hoher Fleischanteil (ca. ${f} %)`); else if (f && f < 65) g(-8, `Fleischanteil nur ca. ${f} %`); }
  if (cat === 'fisch' || sub === 'tk-fisch') { const f = S.fisch || 0; if (f >= 85) g(16, `Hoher Fischanteil (ca. ${f} %)`); else if (f && f < 60) g(-6, `Fischanteil nur ca. ${f} %`); }
  if (cat === 'aufstriche' || cat === 'nuesse' || cat === 'muesli') { const q = S.nuss || 0; if (q >= 90) g(18, `Nussanteil ca. ${q} %`); else if (q >= 40) g(10, `Hoher Nussanteil (ca. ${q} %)`); else if (sub === 'nougatcreme' && q < 20) g(-8, `Geringer Nussanteil (ca. ${q || 0} %)`); }
  if (sub === 'marmelade' && S.obst >= 60) g(12, `Hoher Fruchtanteil (ca. ${S.obst} %)`);
  if (/schoko/.test(sub || '') && S.kakao >= 65) g(16, `Hoher Kakaoanteil (ca. ${S.kakao} %)`);
  if (cat === 'getraenke') { if (has('konzentrat')) g(-10, 'Aus Fruchtsaftkonzentrat'); else if (sub === 'saft' || sub === 'smoothie') g(12, 'Direktsaft bzw. ohne Hinweis auf Konzentrat'); if (sub === 'wasser') g(20, 'Wasser ohne Zusätze'); }
  if (cat === 'oele') { if (/nativ|kaltgepresst|extra vergine|kalt extrahiert/i.test(p.n + ' ' + p.i)) g(22, 'Nativ bzw. kaltgepresst: Begleitstoffe bleiben besser erhalten'); else if (sub !== 'butter' && sub !== 'margarine') g(-4, 'Raffiniert oder ohne Angabe zur Pressung'); }
  if (cat === 'joghurt' && p.ni <= 3 && p.add === 0) g(10, 'Einfaches Milchprodukt ohne Zusätze');
  if (cat === 'milch' && /^milch-/.test(sub)) g(12, 'Milch ohne weitere Zutaten');
  if (cat === 'veggie' && sub === 'tofu' && p.ni <= 6) g(10, 'Einfaches, traditionelles Sojaprodukt');
  return clamp(s);
}

function zucker(p, R) {
  const { sug } = p.nu; if (sug == null) return null;
  const juice = /^(saft|nektar|smoothie|schorle)$/.test(p.sub), honey = p.sub === 'honig', liquid = p.cat === 'getraenke' || p.ml || /^pflanzendrink/.test(p.sub || ''), k = juice ? 0.42 : p.cat === 'getraenke' ? 0.32 : liquid ? 0.42 : 1;
  const total = scale(sug / k, [[2.5, 100], [5, 92], [10, 74], [22.5, 36], [45, 6], [60, 0]]);
  if (honey || juice) {
    if (sug > 5 * k) R.push([-1, `${num(sug)} g Zucker je 100 ${liquid ? 'ml' : 'g'}. Zucker aus ${honey ? 'Honig und Sirup' : 'Saft'} zählt laut WHO zu den freien Zuckern, auch ohne Zusatz`, 20]);
    const f = scale(sug / k, [[2.5, 100], [10, 66], [22.5, 34], [30, 20], [70, 4]]); return p.add === 0 && !honey ? Math.min(100, f + 8) : f;
  }
  const unit = liquid ? 'ml' : 'g';
  if (p.add === 0) {
    if (sug <= 2.5 * (liquid ? 1 : 2)) R.push([1, `Zuckerarm (${num(sug)} g je 100 ${unit}) und kein zugesetzter Zucker in der Zutatenliste`, 14]);
    else R.push([1, `Kein zugesetzter Zucker; die ${num(sug)} g stammen aus den Zutaten selbst`, 12]);
    return clamp(100 - 0.35 * (100 - total));
  }
  const add = p.add ?? (p.i ? Math.min(sug, sug * 0.8) : sug * 0.6);
  const a = scale(add / k, [[0.5, 96], [2.5, 84], [5, 68], [10, 46], [20, 22], [35, 6], [50, 0]]);
  const src = p.src.length ? ` (${listing(p.src.slice(0, 3))})` : '';
  if (p.i) {
    if (add / k > 5) R.push([-1, `${p.add == null ? 'Zugesetzter Zucker enthalten' : `Rund ${num(p.add)} g zugesetzter Zucker je 100 ${unit}`}${src}`, 24]);
    else if (add / k > 1) R.push([-1, `Etwas zugesetzter Zucker${src}`, 6]);
    else if (p.src.length) R.push([0, `Sehr wenig zugesetzter Zucker${src}`, 1]);
  }
  return clamp(0.68 * a + 0.32 * total);
}

function fett(p, R) {
  const { fat, sat } = p.nu; if (fat == null || sat == null) return null;
  const O = p.oils, ratio = fat > 0 ? sat / fat : 0, cat = p.cat; let s;
  const byRatio = scale(ratio, [[0.10, 100], [0.17, 92], [0.33, 62], [0.5, 32], [0.66, 14], [0.9, 0]]);
  if (cat === 'oele') {
    s = byRatio;
    if (p.sub === 'olivenoel') { s = 88; R.push([1, 'Olivenöl liefert überwiegend einfach ungesättigte Fettsäuren. Der hohe Fettgehalt ist natürlich und kein Minuspunkt', 20]); }
    else if (ratio <= 0.17) R.push([1, `Nur ${Math.round(ratio * 100)} % des Fetts sind gesättigt`, 18]);
    else if (ratio > 0.45) R.push([-1, `${Math.round(ratio * 100)} % des Fetts sind gesättigte Fettsäuren`, 16]);
    if (/rapsoel/.test(p.sub) || O.includes('lein') || O.includes('walnuss')) { s += 6; R.push([1, 'Liefert pflanzliche Omega-3-Fettsäuren', 10]); }
  } else {
    const f = /kaese|butter/.test(cat) ? 2.4 : cat === 'nuesse' || p.sub === 'nussmus' ? 2.6 : cat === 'pesto' ? 1.8 : /schoko/.test(p.sub || '') ? 1.6 : 1;
    const amount = scale(sat / f, [[1, 100], [2, 90], [5, 62], [10, 28], [18, 4], [25, 0]]);
    s = fat < 3 ? Math.max(amount, 80) : cat === 'kaese' ? amount : 0.55 * amount + 0.45 * byRatio;
    if (fat >= 3) {
      if (sat / f > 5) R.push([-1, `${num(sat)} g gesättigte Fettsäuren je 100 g${cat === 'kaese' ? '. Bei Käse üblich, die Menge zählt' : ''}`, 10]);
      else if (fat > 8 && ratio < 0.2) R.push([1, 'Überwiegend ungesättigte Fettsäuren', 9]);
    }
    const ol = p.sh.olive || 0, much = fat > 12 ? ol >= 10 : ol >= 1; // Olivenöl zählt nur, wenn es nennenswert enthalten ist
    if (O.includes('evoo') && much) { s += 14; R.push([1, `Mit nativem Olivenöl extra${fat > 12 ? ` (ca. ${ol} %)` : ''}`, 13]); } else if (O.includes('olive') && much) { s += 7; R.push([1, 'Mit Olivenöl', 7]); }
    if (O.includes('raps') && fat > 3) { s += 5; R.push([1, 'Mit Rapsöl (günstiges Fettsäuremuster)', 5]); }
    if (cat === 'pesto' && O.includes('sonne')) { const any = O.includes('evoo') || O.includes('olive'), little = any && !much; s -= any && much ? 8 : 24; R.push([-1, !any ? 'Sonnenblumenöl statt Olivenöl' : little ? 'Hauptsächlich Sonnenblumenöl, nur sehr wenig Olivenöl' : 'Olivenöl teilweise durch Sonnenblumenöl ersetzt', 11]); }
  }
  if (O.includes('palm')) { s -= 14; R.push([-1, 'Enthält Palmfett/-öl mit hohem Anteil gesättigter Fettsäuren', 10]); }
  else if (O.includes('kokos') && fat > 5) { s -= 6; R.push([-1, 'Kokosfett besteht überwiegend aus gesättigten Fettsäuren', 6]); }
  if (O.includes('hart')) { s -= 22; R.push([-1, 'Enthält gehärtetes Fett', 14]); }
  return clamp(s);
}

function salz(p, R) {
  const s = p.nu.salt; if (s == null) return null;
  const f = p.cat === 'kaese' ? 1.7 : /fleisch|fisch|pesto/.test(p.cat) ? 1.5 : p.cat === 'saucen' ? 1.6 : 1;
  if (s > 1.5 * f) R.push([-1, `Viel Salz: ${num(s, 2)} g je 100 g (Orientierung der DGE: höchstens 6 g pro Tag)`, 13]);
  else if (s <= 0.3 && !/getraenke|oele|suess|joghurt|milch/.test(p.cat)) R.push([1, `Salzarm (${num(s, 2)} g je 100 g)`, 6]);
  return scale(s / f, [[0.3, 100], [0.7, 84], [1, 70], [1.5, 46], [2.2, 22], [3.5, 4], [5, 0]]);
}
function ballast(p, R) {
  const f = p.nu.fib; if (f == null) return null;
  if (f >= 6) R.push([1, `Ballaststoffreich (${num(f)} g je 100 g)`, 13]); else if (f >= 3) R.push([1, `Ballaststoffquelle (${num(f)} g je 100 g)`, 6]);
  else if (/brot|muesli|hafer/.test(p.cat)) R.push([-1, `Wenig Ballaststoffe (${num(f)} g je 100 g)`, 7]);
  return scale(f, [[0, 8], [1.5, 28], [3, 55], [6, 88], [9, 100]]);
}
function protein(p, R) {
  const { pro, kcal } = p.nu; if (pro == null || !kcal) return null; const e = pro * 4 / kcal * 100;
  if (e >= 20 && pro >= 4) R.push([1, `Proteinreich (${num(pro)} g je 100 g, ${Math.round(e)} % der Energie)`, 8]);
  return Math.max(scale(e, [[2, 8], [8, 36], [12, 58], [20, 86], [30, 100]]), scale(pro, [[3, 10], [8, 45], [15, 70], [25, 90]]));
}
function zusatz(p, R) {
  if (!p.i) return null;
  let s = 100; const L = p.ad.map(additive), seen = new Set(), f = p.cat === 'getraenke' ? 1.8 : 1;
  const sweet = L.some(a => a.level === 2 && /^Süß|^Zuckeraus/.test(a.kind)), nitrit = L.some(a => a.kind === 'Nitritpökelsalz');
  if (p.mk.includes('suess') && !sweet) { s -= 20 * f; R.push([-1, 'Enthält Süßungsmittel (Art nicht erfasst)', 8]); }
  if (p.mk.includes('nitrit') && !nitrit) { s -= 40; R.push([-1, 'Enthält Nitritpökelsalz', 18]); }
  for (const a of L) { s -= LEVEL_POINTS[a.level] * f; if (a.level >= 2 && !seen.has(a.kind)) { seen.add(a.kind); const all = L.filter(x => x.kind === a.kind && x.level === a.level).map(x => x.n); R.push([-1, `${a.kind}: ${listing(all)}`, a.level === 3 ? 18 : 6 + all.length]); } }
  if (!L.length && s === 100) R.push([1, 'Keine Zusatzstoffe in der Zutatenliste', 7]);
  else if (!seen.size && s > 60) R.push([0, 'Nur Zusatzstoffe ohne besonderen Hinweis', 1]);
  return clamp(s);
}
function verarb(p, R) {
  if (!p.nova) return null;
  if (p.nova === 4) R.push([-1, 'Stark verarbeitet (NOVA-Gruppe 4)', 7]); else if (p.nova === 1) R.push([1, 'Unverarbeitet oder kaum verarbeitet (NOVA-Gruppe 1)', 7]);
  return [0, 100, 88, 68, 24][p.nova];
}

// boost: Teilbereiche, denen der Nutzer mehr Gewicht gibt (nur für den persönlichen Wert).
export function score(p, boost) {
  const w = W[p.cat] || W.std, R = [], fn = { zutaten, zucker, fett, salz, ballast, protein, zusatz, verarb };
  let sum = 0, tot = 0, missing = [];
  const raw = KEYS.map((k, i) => {
    let weight = w[i] * (boost && boost.includes(k) ? 2.5 : 1); if (!weight) return null;
    let v;
    if (k === 'bio') { v = p.bio ? 100 : 40; if (p.bio) R.push([1, 'Bio-Qualität', 6]); }
    else if (k === 'transp') v = clamp((p.i ? 40 : 0) + Math.min(24, p.dec * 8) + (p.nu.fib != null ? 16 : 0) + (p.org ? 20 : 0));
    else v = fn[k](p, R);
    if (v == null) { missing.push(k); return { k, max: weight, pts: null }; }
    sum += v * weight; tot += weight; return { k, max: weight, v: Math.round(v) };
  }).filter(Boolean);
  const s = tot ? Math.round(sum / tot) : 0;
  const all = tot || 1; // Gewichte ohne Daten werden auf die übrigen Bereiche verteilt
  raw.forEach(x => { if (x.v != null) { x.max = x.max / all * 100; x.pts = x.v * x.max / 100; } });
  R.sort((a, b) => b[2] - a[2]);
  return { s, band: band(s), parts: raw, plus: R.filter(r => r[0] > 0).map(r => r[1]), minus: R.filter(r => r[0] < 0).map(r => r[1]), info: R.filter(r => !r[0]).map(r => r[1]), missing,
    conf: missing.filter(k => k !== 'ballast' && k !== 'verarb').length ? 'niedrig' : missing.length ? 'mittel' : 'hoch' };
}
export const weights = cat => { const w = W[cat] || W.std; return KEYS.map((k, i) => [k, w[i]]).filter(x => x[1]); };
export const oilName = o => OILN[o];

// Konkreter Unterschied zwischen zwei Produkten, aus Sicht von b (der Alternative)
export function advantages(a, b, sa = score(a), sb = score(b)) {
  const o = [], n = (x, y) => x != null && y != null, U = b.ml ? 'ml' : 'g';
  if (a.i && b.i && b.add === 0 && a.add !== 0) o.push([10, 'ohne zugesetzten Zucker']);
  else if (n(a.nu.sug, b.nu.sug) && a.nu.sug - b.nu.sug >= Math.max(1.5, a.nu.sug * 0.2)) o.push([8, `${Math.round((1 - b.nu.sug / a.nu.sug) * 100)} % weniger Zucker (${num(b.nu.sug)} statt ${num(a.nu.sug)} g)`]);
  if (n(a.nu.salt, b.nu.salt) && a.nu.salt - b.nu.salt >= Math.max(0.2, a.nu.salt * 0.2)) o.push([6, `${Math.round((1 - b.nu.salt / a.nu.salt) * 100)} % weniger Salz (${num(b.nu.salt, 2)} statt ${num(a.nu.salt, 2)} g)`]);
  if (b.oils.includes('evoo') && !a.oils.includes('evoo')) o.push([8, 'natives Olivenöl extra']);
  if (!b.oils.includes('palm') && a.oils.includes('palm')) o.push([7, 'ohne Palmöl']);
  if (!b.oils.includes('sonne') && a.oils.includes('sonne') && (b.oils.includes('evoo') || b.oils.includes('olive'))) o.push([5, 'Olivenöl statt Sonnenblumenöl']);
  if (n(a.nu.sat, b.nu.sat) && a.nu.sat - b.nu.sat >= Math.max(1, a.nu.sat * 0.25)) o.push([5, `weniger gesättigte Fettsäuren (${num(b.nu.sat)} statt ${num(a.nu.sat)} g)`]);
  if (n(a.nu.fib, b.nu.fib) && b.nu.fib - a.nu.fib >= 1.5) o.push([6, `mehr Ballaststoffe (${num(b.nu.fib)} statt ${num(a.nu.fib)} g)`]);
  if (n(a.nu.pro, b.nu.pro) && b.nu.pro - a.nu.pro >= Math.max(2, a.nu.pro * 0.25)) o.push([4, `mehr Eiweiß (${num(b.nu.pro)} statt ${num(a.nu.pro)} g)`]);
  const bad = p => p.ad.filter(e => additive(e).level >= 2).length;
  if (a.i && b.i) { if (bad(a) && !bad(b)) o.push([6, 'keine Zusatzstoffe der Stufe „Beachten“']); else if (bad(a) - bad(b) >= 2) o.push([4, 'weniger Zusatzstoffe']); }
  if (a.mk.includes('aroma') && b.i && !b.mk.includes('aroma') && !b.mk.includes('nataroma')) o.push([4, 'ohne zugesetztes Aroma']);
  if ((b.sh.vollkorn || 0) - (a.sh.vollkorn || 0) >= 30) o.push([6, 'deutlich mehr Vollkorn']);
  if ((b.sh.nuss || 0) - (a.sh.nuss || 0) >= 20) o.push([4, `höherer Nussanteil (ca. ${b.sh.nuss} %)`]);
  if (a.i && b.i && a.ni - b.ni >= 5) o.push([3, `kürzere Zutatenliste (${b.ni} statt ${a.ni})`]);
  if (b.bio && !a.bio) o.push([3, 'Bio-Qualität']);
  if (a.nova === 4 && b.nova && b.nova < 4) o.push([4, 'weniger stark verarbeitet']);
  return o.sort((x, y) => y[0] - x[0]).map(x => x[1]);
}
