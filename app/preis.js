// Kosten: Füllmenge lesen, Grundpreis berechnen, gemeldete und eigene Preise zusammenführen
import { RETAILERS } from './catalog.js';

const UNIT = { kg: 1000, kilo: 1000, kilogramm: 1000, g: 1, gr: 1, gram: 1, gramm: 1, l: 1000, liter: 1000, litre: 1000, dl: 100, cl: 10, ml: 1 };
const N = '(\\d+(?:[.,]\\d+)?)', NUM = s => parseFloat(s.replace(',', '.'));
// „6 x 0,5 l“, „500 g“, „380 ml / 700 g“ → { v: Menge in g oder ml, u: 'kg' | 'l' }; sonst null, nie geschätzt
export function amount(q) {
  const t = String(q || '').toLowerCase().replace(/(\d)\.(\d{3})(?=\s*(?:g|ml)\b)/g, '$1$2'), U = '(kilogramm|kilo|kg|gramm|gram|gr|g|liter|litre|dl|cl|ml|l)(?![a-zäöü])';
  const m = new RegExp(`(?:(\\d+)\\s*[x×*]\\s*)?${N}\\s*${U}`).exec(t); if (!m) return null;
  const v = (m[1] ? +m[1] : 1) * NUM(m[2]) * UNIT[m[3]]; if (!(v >= 5 && v <= 30000)) return null;
  return { v, u: /l|liter|litre/.test(m[3]) && !/kilo/.test(m[3]) ? 'l' : 'kg' };
}
export const euro = c => (c / 100).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });
export const perUnit = (c, q) => { const a = amount(q); return a ? { c: c / a.v * 1000, u: a.u } : null; };
// „1,29“, „1.29 €“ → 129 Cent
export const parseEuro = s => { const m = /^\s*(\d{1,3})(?:[.,](\d{1,2}))?\s*(?:€|eur|euro)?\s*$/i.exec(s); if (!m) return null; const c = +m[1] * 100 + +(m[2] || '0').padEnd(2, '0'); return c > 0 ? c : null; };
// Richtwert in Euro: „ca. 1,20–1,80 €“
export const span = ([a, b]) => `ca. ${(a / 100).toLocaleString('de-DE', { minimumFractionDigits: 2 })}–${(b / 100).toLocaleString('de-DE', { minimumFractionDigits: 2 })} €`;
export const shopName = s => RETAILERS[s] || (s === 'aldi' ? 'Aldi' : s || '');
// Alle Preise zu einem Produkt, neueste zuerst; eigene Einträge gehen gemeldeten desselben Händlers vor
// Manche Datensätze nennen statt der Packung nur eine Portion (Riegel mit „9 g“). Passt der Grundpreis gar nicht zur Sorte, wird er weggelassen.
const odd = (g, q, typ) => { const m = typ?.[g.u]; if (!m) return false; const f = g.c / m; return f > 7.5 || f < 0.1 || (f > 4.5 && amount(q).v <= 60); };
export function prices(code, data, own, q, typ) {
  const mine = (own[code] || []).map(x => ({ c: x.c, d: x.d, s: x.s, q: x.q || q, own: 1 }));
  const rest = (data?.p?.[code] || []).map(([c, d, s, k]) => ({ c, d, s, k, q })).filter(x => !x.s || !mine.some(m => m.s === x.s));
  return [...mine, ...rest].map(x => { const g = perUnit(x.c, x.q); return { ...x, g: g && !x.own && odd(g, x.q, typ) ? null : g }; }).sort((a, b) => (b.own || 0) - (a.own || 0) || (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
}
