// Eigenschaften als Bitmaske, damit Filter ohne Nachladen über die ganze Datenbank laufen.
// Schwellen nach der EU-Verordnung 1924/2006 (nährwertbezogene Angaben).
import { ALLERGENS } from './normalize.js';
export const FILTERS = [['bio', 'Bio'], ['ohnezucker', 'Ohne zugesetzten Zucker'], ['zuckerarm', 'Zuckerarm'], ['protein', 'Proteinreich'], ['ballast', 'Ballaststoffreich'],
  ['vegan', 'Vegan'], ['vegetarisch', 'Vegetarisch'], ['wenig', 'Wenig verarbeitet'], ['laktosefrei', 'Laktosefrei'], ['glutenfrei', 'Glutenfrei'], ['eigen', 'Eigenmarke']];
const AL = Object.keys(ALLERGENS);
export const has = {
  bio: p => !!p.bio, ohnezucker: p => p.add === 0 && p.sub !== 'honig', zuckerarm: p => p.nu.sug != null && p.nu.sug <= (p.ml || p.cat === 'getraenke' ? 2.5 : 5),
  protein: p => p.nu.kcal > 0 && p.nu.pro * 4 / p.nu.kcal >= 0.2 && p.nu.pro >= 3, ballast: p => p.nu.fib >= 6, vegan: p => p.veg === 2, vegetarisch: p => p.veg >= 1,
  wenig: p => p.nova === 1 || p.nova === 2 || (p.nova === 3 && (p.ni || 9) <= 6), laktosefrei: p => p.lf > 0, glutenfrei: p => p.gf > 0, eigen: p => !!p.own,
};
// Bits 0–10 Filter, 11–24 enthaltene Allergene; Spuren stehen auf der Detailseite
export const flags = p => FILTERS.reduce((m, [k], i) => has[k](p) ? m | 1 << i : m, 0) | (p.al || []).reduce((m, a) => m | 1 << 11 + AL.indexOf(a), 0);
export const allergenBit = a => 1 << 11 + AL.indexOf(a);
