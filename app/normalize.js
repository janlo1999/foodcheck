// Übersetzt einen Open-Food-Facts-Datensatz in das FoodCheck-Format.
// Wird beim Datenbank-Build (Node) und live im Browser verwendet, damit beide identisch bewerten.
import { classify, retailers, slug } from './catalog.js';

const SUGAR = /(?<!(blut|gesamt|ohne |hut)-?)(?:[a-zäöüß]+-?)?zucker(?!(mais|erbs|schot|hut|rübenfaser|aust|ersatz|frei|kulör|couleur|arten|ester))(sirup|rübensirup|rohr\w*)?|(glukose|glucose|fruktose|fructose|mais|reis|agaven|ahorn|dattel|malz|gersten\w*|zucker\w*|invert\w*|karamell?|kokosblüten|tapioka|weizen|hafer|zichorien)[- ]?(-?fr[uk]\w+[- ]?)?sirup|dextrose|glukose|glucose|fruktose|fructose|saccharose|maltose|laktose|lactose|isomaltulose|honig|agavendicksaft|apfeldicksaft|birnendicksaft|dicksaft|melasse|karamell\b|(trauben|apfel|birnen|dattel|ananas|frucht\w*|holunder\w*|zitronen\w*)saftkonzentrat|(konzentrierte[rs]?|eingedickte[rs]?) (apfel|birnen|trauben|dattel|frucht)\w*saft|(apfel|birnen|trauben|dattel|frucht)\w*saft,? (eingedickt|konzentriert)|\w*süße\b/gi;
const NOT_SUGAR = /ohne (zugesetzten )?zucker|zuckerfrei|zuckerzusatz|süßungsmittel|laktosefrei|lactosefrei|zuckerarten/i;
const LEMON = /zitronen\w*saftkonz|holundersaftkonz/i;

const OILS = [
  ['Natives Olivenöl extra', 'evoo', /natives? olivenöl extra|olivenöl nativ extra|extra natives? olivenöl|natives? extra olivenöl|nativem? olivenöl extra/i],
  ['Olivenöl', 'olive', /olivenöl/i], ['Rapsöl', 'raps', /raps(kern)?öl|raps\b/i], ['Leinöl', 'lein', /leinöl/i], ['Walnussöl', 'walnuss', /walnussöl/i],
  ['Sonnenblumenöl', 'sonne', /sonnenblumen(kern)?öl|\bsonnenblumen?\b(?!kern)/i], ['Palmöl/-fett', 'palm', /palm(kern)?(öl|fett)|\bpalm(kern)?\b/i],
  ['Kokosöl/-fett', 'kokos', /kokos(nuss)?(öl|fett)/i], ['Gehärtetes Fett', 'hart', /(?<!nicht |un)ge?härtet/i],
  ['Pflanzenöl (nicht näher benannt)', 'pflanzen', /pflanzen(öl|fett)|pflanzliche[sn]? (öl|fett)/i], ['Butter', 'butter', /\bbutter(reinfett|fett|schmalz)?\b/i],
];
const MARKS = [
  ['modstaerke', /modifizierte (?:\w+)?stärke/i], ['staerke', /(?<!modifizierte )(?:mais|kartoffel|weizen|reis|tapioka)?stärke/i], ['malto', /maltodextrin/i],
  ['aroma', /(?<!natürliches? )(?<!natürliche )(?<!\w)(\w{0,9})?arom(a|en)\b/i], ['nataroma', /natürliches? [\wäöüß-]*\s?arom|natürliche aromen/i], ['hefe', /hefeextrakt/i],
  ['separator', /separatorenfleisch/i], ['konzentrat', /aus [\wäöüß]*(saft)?konzentrat/i], ['wuerze', /würze\b/i], ['nitrit', /nitrit|pökelsalz/i],
  ['kartoffelflocken', /kartoffelflocken|kartoffelpüree/i], ['sauerteig', /sauerteig/i], ['raucharoma', /raucharoma/i], ['suess', /s[üu](ß|ss)(ungs|stoff)/i], ['isolat', /isolat|hydrolysat/i],
];

const walk = (ings, re, not) => { // Anteil (Schätzung) aller Zutaten, die zum Muster passen
  let s = 0;
  for (const i of ings || []) {
    const t = `${i[0] || ''} ${i[1] || ''}`;
    if (re.test(t) && !(not && not.test(t))) s += i[2] ?? i[3] ?? 0;
    else if (i[4]) s += walk(i[4], re, not);
  }
  return Math.min(100, Math.round(s * 10) / 10);
};
const SHARE = {
  vollkorn: [/vollkorn|whole-?(meal|grain|wheat|rye|spelt)|wholemeal|oat-flakes|haferflocken|rolled-oat|en:oats?\b|hafer(?!drink|milch)|brown-rice|naturreis|oat-bran|kleie|bulgur|schrot|quinoa|buchweizen|buckwheat|millet|hirse/i],
  tomate: [/tomat/i], basilikum: [/basil/i], nuss: [/nuss|nüsse|mandel|cashew|pistazi|\bnuts?\b|-nuts?|almond|peanut|walnut|hazel|macadamia|pinienkern|pine-/i, /muskat|kokos|coco|nutmeg/i],
  huelsen: [/linsen|kichererb|erbsen|bohne|lentil|chickpea|\bpeas?\b|-peas?|beans?\b|lupine|soja|soya|edamame/i, /kakao|cocoa|kaffee|coffee|vanill|lecith|öl|oil|sauce|soße/i],
  obst: [/apfel|birne|banane|beere|kirsch|pfirsich|mango|aprikose|dattel|rosine|orange(?!n?farb)|traube|sultanin|pflaume|ananas|maracuja|frucht(?!zucker|sirup|e?essig)|apple|banana|berry|berries|cherry|peach|date\b|raisin|grape(?!fruit-seed)|plum|pineapple|fruit(?!-sugar|ose)/i, /aroma|flavour|konzentrat|concentrate|zucker|sugar/i],
  gemuese: [/gemüse|karott|möhre|zwiebel|paprika(?!extrakt)|spinat|brokkoli|broccoli|zucchini|aubergine|erbse|bohne|kürbis|mais\b|gurke|kohl|sellerie|lauch|vegetable(?!-(oil|fat))|carrot|onion|pepper-?bell|spinach|cabbage|tomat|cucumber|pumpkin|courgette|eggplant/i, /pulver|powder|öl|oil/i],
  fleisch: [/fleisch|speck|schinken|\bmeat|pork|beef|chicken|turkey|pute|hähnchen|huhn|rind(?!erbr)|schwein/i, /brühe|broth|separator/i],
  fisch: [/fisch|lachs|hering|thun|makrele|sardine|salmon|tuna|herring|\bfish|cod\b|pollock|seelachs|forelle|trout|garnele|shrimp|prawn/i],
  kakao: [/kakao|cocoa|cacao/i], olive: [/olive-?\s?oil|olivenöl/i],
};

// Zutatenzahl: Aufzählung im Text; Unterzutaten in Klammern zählen nicht mit
const count = (ing, body) => { let d = 0, n = body ? 1 : 0; for (const ch of body.replace(/(\d),(\d)/g, '$1.$2')) { if (/[([{]/.test(ch)) d++; else if (/[)\]}]/.test(ch)) d = Math.max(0, d - 1); else if (/[,;]/.test(ch) && !d) n++; } return ing.length ? Math.min(ing.length, Math.max(n, 1)) || ing.length : n; };

const ALL = { gluten: 'Gluten', milk: 'Milch', eggs: 'Ei', nuts: 'Schalenfrüchte', peanuts: 'Erdnüsse', soybeans: 'Soja', celery: 'Sellerie', mustard: 'Senf',
  'sesame-seeds': 'Sesam', fish: 'Fisch', crustaceans: 'Krebstiere', molluscs: 'Weichtiere', lupin: 'Lupinen', 'sulphur-dioxide-and-sulphites': 'Sulfite' };
export const ALLERGENS = ALL;
const MILK = /milch(?!säure)|sahne|rahm|butter(?!nuss)|käse|joghurt|molke|quark|laktose|lactose|mozzarella|parmesan|grana padano|pecorino|casein|kasein|schmand|ricotta|mascarpone/i;
const NOT_MILK = /kokos(nuss)?milch|kokosmilch|hafermilch|sojamilch|mandelmilch|kakaobutter|sheabutter|erdnussbutter|milchsäure\w*|milchsaure|milcheisen/gi;
const GLUTEN = /weizen|dinkel|roggen|gerste|hafer|grünkern|kamut|emmer|einkorn|gluten|grieß|seitan|\bmalz|semmel|paniermehl/i;

// Allergene zusätzlich aus dem Zutatentext lesen: die Schlagworte in der Datenbank sind oft unvollständig. Im Zweifel wird markiert.
const NOT_ALLERGEN = /(?:ohne|frei von|keine?[nrs]?)\s+[^,.;:()]*|[\wäöüß]*(?:gluten|milch|laktose|soja|nuss|ei)-?frei\w*|buchweizen\w*|(?:mais|reis|hirse|kichererbsen|linsen)-?grieß|erdmandel\w*|austern-?(?:pilz|seitling)\w*|lachs(?:schinken|fleisch)|ungeschwefelt\w*|ammon(?:ium|iak)?-?\s?sulfit|milchsauer\w*|(?:kakao|shea|erdnuss|mandel|cashew|nuss|kokos)-?butter|(?:kokos|kokosnuss|hafer|soja|mandel|reis|cashew|haselnuss)-?(?:milch|drink|joghurt|sahne)|milchsäure\w*|butter(?:nuss|bohne|pilz|säure|kohl|birne)\w*/gi;
const PLANT = [['soybeans', /soja-?(?:milch|drink|joghurt|sahne)/i], ['nuts', /(?:mandel|cashew|haselnuss|nuss)-?(?:milch|drink|joghurt|sahne|butter)/i], ['peanuts', /erdnuss-?butter/i], ['gluten', /hafer-?(?:milch|drink|joghurt|sahne)/i]];
const FIND = {
  gluten: GLUTEN, milk: MILK, eggs: /(?<![a-zäöüß])(?:voll|hühner|hühnervoll|freiland|flüssig|trocken)?-?ei(?:er\w*|gelb\w*|klar\w*|pulver)?(?![a-zäöüß\d])|hühnerei|eigelb|vollei|(?<![a-zäöüß-])eiweiß(?:pulver)?(?![a-zäöüß])(?!\s*[:<]?\s*\d)|lysozym/i,
  nuts: /mandel|haseln[uü]ss|waln[uü]ss|cashew|pekann|pecan|paran[uü]ss|pistazi|macadamia|marzipan|nougat|schalenfr[uü]cht|(?<![a-zäöüß])nüsse/i, peanuts: /erdn[uü]ss|peanut/i, soybeans: /soja|(?<![a-zäöüß])soya|edamame|tofu|tempeh/i,
  celery: /sellerie/i, mustard: /senf/i, 'sesame-seeds': /sesam|tahin/i, fish: /(?<!tinten)fisch(?!er)|lachs|sardelle|anchovi|kabeljau|hering|makrele|forelle|dorsch|sardine|surimi|worcester/i,
  crustaceans: /garnele|shrimp|krebs|krabbe|hummer(?!us)|languste|scampi/i, molluscs: /muscheln?(?![a-zäöüß])|muschelfleisch|tintenfisch|kalmar|calamar|oktopus|sepia|austern/i, lupin: /lupine/i,
  'sulphur-dioxide-and-sulphites': /sulfit|schwefeldioxid|(?<![a-z])geschwefelt/i,
};
// Spurenhinweise („Kann Nüsse enthalten“, „Spuren von …“) getrennt von den eigentlichen Zutaten
const TRACE = /(?:kann|können)\s+(?:\S+\s+){0,3}?enthalten\s*:?[^.]*|(?:kann|können)\s[^.]{0,400}?enthalten|(?:in|mit|enthält)?\s*(?:geringe\s)?spuren\s[^.]*|(?:peut contenir|may contain|può contenere)[^.]*|(?:in (?:einem|unserem) betrieb|im (?:selben |gleichen )?betrieb|auf anlagen)[^.]*/gi;
const allergensIn = text => { if (!text) return []; const t = text.replace(NOT_ALLERGEN, ' '); return [...new Set([...Object.keys(FIND).filter(k => FIND[k].test(t)), ...PLANT.filter(([, re]) => re.test(text)).map(x => x[0])])]; };

const brandNice = b => String(b || '').replace(/^[a-z]{2}:/, '').trim();
const fix = v => v == null ? null : Math.round(v * 100) / 100;

export function normalize(r) {
  const ent = s => s.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#0?39;/g, "'");
  const name = ent(String(r.product_name_de || r.product_name || '')).replace(/\s+/g, ' ').trim();
  const brands = String(r.brands || '').split(',').map(brandNice).filter(Boolean);
  const text = ent(String(r.ingredients_text_de || ((r.ingredients_lc || r.lang) === 'de' ? r.ingredients_text : '') || '')).replace(/_/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const body = text.replace(/\(?(kann|können) (auch )?(weitere )?(spuren|andere)[\s\S]*$|(enthält|mit) (evtl\.? |möglicherweise )?spuren[\s\S]*$|\*+\s?aus (kontrolliert|biologisch|ökologisch)[\s\S]*$|unter schutzatmosphäre[\s\S]*$/i, '').trim();
  const c = classify(r.categories_tags, name + ' ' + brands.slice(0, 1).join(' '));
  const n = r.nut || {}, v = k => (n[k] ? fix(+n[k][0]) : null);
  const nu = { kcal: v('energy-kcal') ?? (v('energy-kj') != null ? fix(v('energy-kj') / 4.184) : null), fat: v('fat'), sat: v('saturated-fat'), mufa: v('monounsaturated-fat'),
    pufa: v('polyunsaturated-fat'), carb: v('carbohydrates'), sug: v('sugars'), fib: v('fiber'), pro: v('proteins'), salt: v('salt') };
  const est = []; for (const [a, b] of [['fib', 'fiber'], ['mufa', 'monounsaturated-fat'], ['pufa', 'polyunsaturated-fat']]) if (n[b] && n[b][1]) { nu[a] = null; }
  const labels = r.labels_tags || [], L = re => labels.some(l => re.test(l));
  const ing = r.ing || [];

  // Zuckerquellen aus dem Zutatentext
  const src = [];
  if (text) {
    const clean = body.replace(/ohne (?:\w+ )?zucker\w*|zuckerfrei|\w*zuckerzusatz/gi, '');
    for (const m of clean.matchAll(SUGAR)) { const w = m[0].trim(); if (!NOT_SUGAR.test(w) && !LEMON.test(w) && !/kohlensäure/i.test(w) && !src.some(x => x.toLowerCase() === w.toLowerCase())) src.push(w); }
  }
  let add = null;
  if (text) {
    if (!src.length) add = 0;
    else { add = n['added-sugars'] ? +n['added-sugars'][0] : null; if (add != null && nu.sug != null) add = Math.min(add, nu.sug); if (add != null) add = Math.round(add * 10) / 10; if (add === 0) add = null; }
  }
  const oils = []; if (text) for (const [lab, id, re] of OILS) if (re.test(body) && !(id === 'olive' && oils.includes('evoo') && !/(?<!natives )(?<!natives? extra )olivenöl(?! extra| nativ)/i.test(body))) oils.push(id);
  const marks = text ? MARKS.filter(([, re]) => re.test(body)).map(m => m[0]) : [];
  const share = {}; for (const [k, [re, not]] of Object.entries(SHARE)) { const x = walk(ing, re, not); if (x >= 1) share[k] = Math.round(x); }
  if (share.olive) { // Steht Olivenöl hinter Salz oder Zucker, ist der Anteil klein, egal was die Schätzung sagt
    const o = body.search(/oliven(öl|ol)|oliven\b/i), s = body.search(/(speise|meer|stein)?salz\b|\bzucker\b/i), pct = /(\d+(?:[.,]\d+)?)\s?%\s?(?:\w+\s){0,2}olivenöl|olivenöl[^,;%]{0,24}?(\d+(?:[.,]\d+)?)\s?%/i.exec(body);
    if (pct) share.olive = Math.round(parseFloat((pct[1] || pct[2]).replace(',', '.'))) || 1; else if (s >= 0 && o > s) share.olive = 1;
  }
  const top = ing.slice(0, 1).map(i => i[1])[0];
  const declared = ing.filter(i => i[2] != null).length;
  const an = r.ingredients_analysis_tags || [];
  const noGlu = L(/no-gluten/), al = [...new Set([...(r.allergens_tags || []).map(x => x.replace('en:', '')).filter(x => ALL[x]), ...allergensIn(text.replace(TRACE, ' ')).filter(a => !(a === 'gluten' && noGlu))])];
  const tr = [...new Set([...(r.traces_tags || []).map(x => x.replace('en:', '')).filter(x => ALL[x]), ...allergensIn((text.match(TRACE) || []).join(' '))])].filter(x => !al.includes(x));
  const milkFree = text && !al.includes('milk') && !MILK.test(text.replace(NOT_MILK, ''));
  const gluFree = text && !al.includes('gluten') && !tr.includes('gluten') && !GLUTEN.test(text);
  const { st, own } = retailers(r.stores_tags || String(r.stores || '').split(','), brands);
  return refine({
    c: r.code, n: name, b: brands[0] || '', q: r.quantity || '', cat: c?.cat || null, sub: c?.sub || null, st, own,
    i: text, ni: count(ing, body), nu, add, src: src.slice(0, 5), oils, mk: marks, sh: share, top, dec: declared,
    nova: r.nova_group ? +r.nova_group : null, ad: [...new Set((r.additives_tags || []).map(a => a.replace('en:e', '')))],
    bio: L(/organic|bio$|bioland|demeter|naturland|ab-agriculture/) || /\bbio\b/i.test(name + ' ' + brands.join(' ')) ? 1 : 0,
    veg: L(/^en:vegan$/) || an.includes('en:vegan') ? 2 : L(/vegetarian/) || an.includes('en:vegetarian') ? 1 : 0,
    gf: L(/no-gluten/) ? 2 : gluFree ? 1 : 0, lf: L(/no-lactose/) ? 2 : milkFree ? 1 : 0,
    al, tr, al0: text ? 1 : 0, ml: r.per === '100ml' ? 1 : 0, org: r.origins || r.origin_de || '', t: r.last_modified_t || 0, pop: r.unique_scans_n || 0,
  });
}

// Nachsortierung anhand der tatsächlichen Zusammensetzung (OFF-Kategorien sind teils zu grob)
const BADNAME = /backmischung|backoblaten|\boblaten|croutons|backerbsen|paniermehl|semmelbrösel|sauerteig\s?-|sauerteigpulver|\bfix\b|gewürzmischung|würzmischung|gewürzsalz|\bbrühe|instantpulver|zum anrühren|kaffeeweißer|geliermittel|gelierzucker/i;
const MOVE = { getreide: { c: 'reis' }, saaten: { c: 'reis' }, haferflocken: { c: 'hafer' }, frischkaese: { c: 'kaese' }, koernig: { c: 'kaese' }, 'tk-obst': { c: 'tk' }, tomatenkonserve: { c: 'tomaten' }, gemuesekonserve: { c: 'tomaten' }, nudeln: { c: 'nudeln' },
  milchdrink: { c: 'milch' }, schorle: { c: 'getraenke' }, 'saft-sauer': { c: 'getraenke' }, 'wasser-aroma': { c: 'getraenke' }, nussmus: { c: 'aufstriche' }, 'veggie-wurst': { c: 'veggie' }, 'veggie-fleisch': { c: 'veggie' }, 'milch-fettarm': { c: 'milch' }, cracker: { c: 'snacks' }, tomatenmark: { c: 'tomaten' }, schokoriegel: { c: 'suess' } };
const SORT = [
  [/^(cerealien|getreide|muesli|haferflocken)$/, /leins(a|ä)|chia|flohsamen|weizen\s?-?kleie|dinkel\s?-?kleie/i, 'saaten'], [/^(cerealien|muesli)$/, /schmelzflocken|haferkleie|^haferflocken/i, 'haferflocken'], [/^sosse$/, /fruchtmark|\bfond\b|apfelmus/i, null], [/^mayo$/, /kartoffel|salat/i, null],
  [/^schnittkaese$/, /erbsen/i, null], [/^(schnittkaese|joghurt-frucht|weichkaese)$/, /körnig|hüttenkäse|cottage/i, 'koernig'], [/^(schnittkaese|joghurt-frucht)$/, /frischkäse|ricotta|schichtkäse/i, 'frischkaese'], [/^joghurt-/, /kefir|buttermilch|drink|ayran/i, 'milchdrink'],
  [/^tomatensosse$/, /stück|gehackt|geschält/i, 'tomatenkonserve'], [/^marmelade$/, /linsen|gerste|mus\b/i, null], [/^gericht$/, /sauerkraut|rotkohl|^erbsen|möhren\b/i, 'gemuesekonserve'], [/^(nektar|saft|smoothie)$/, /\bapfelmus|mus\b|ganze früchte|mix für|bowl/i, null], [/^nektar$/, /schorle/i, 'schorle'],
  [/^weichkaese$/, /back\s?-?camembert/i, null], [/^(wurst|salami|schinken)$/, /vega?n|vegetar|veggie/i, 'veggie-wurst'], [/^(fleisch|gefluegel)/, /vega?n|vegetar|veggie/i, 'veggie-fleisch'], [/^milch-voll$/, /1[,.][58]\s?%|fettarm/i, 'milch-fettarm'], [/^herzhaft$/, /(mandel|nuss|cashew|kern)\s?-?mus|erdnuss\s?-?(creme|butter)|peanut/i, 'nussmus'],
  [/^tomatensosse$/, /mark\b/i, 'tomatenmark'], [/^schoko/, /cracker|cookie|keks/i, null], [/^limo$/, /ayran/i, 'milchdrink'], [/^gericht$/, /soleier|\beier\b/i, null], [/^muesliriegel$/, /schokolade|kinder|duplo|snickers|mars\b|twix/i, 'schokoriegel'],
  [/^fisch$/, /surimi salat|heringssalat/i, null], [/^nussmix$/, /müsli|riegel/i, null],
];
function refine(p) {
  const N = p.n, low = p.nu.salt != null && p.nu.salt < 0.4, set = (c, s) => { p.cat = c; p.sub = s; };
  if (!p.cat) return p;
  if (BADNAME.test(N)) set(null, null);
  else if (/^joghurt-natur$|^skyr$|^quark$/.test(p.sub)) { if (/gouda|käse\b|emmentaler/i.test(N)) set(null, null); else if (p.add == null || p.add > 0.4 || p.src.length || (p.sh.obst || 0) > 3) set('joghurt', 'joghurt-frucht'); }
  else if (p.sub === 'joghurt-frucht' && p.add === 0 && p.ni <= 3 && !(p.sh.obst > 1) && !/quark|käse|dessert/i.test(N) && /jog(h)?urt/i.test(N)) set('joghurt', 'joghurt-natur');
  else if (p.sub === 'muesli-knusper' && p.ni <= 2 && /haferflocken/i.test(p.i)) set('hafer', 'haferflocken');
  else if (p.cat === 'kaese' && !p.al.includes('milk') && !MILK.test(p.i)) set(null, null);
  else if (p.sub === 'gefluegel' && low) set('fleisch', 'gefluegel-roh');
  else if (p.sub === 'gefluegel') p.sub = 'gefluegel';
  else if (p.sub === 'fleisch' && low) set('fleisch', 'fleisch-roh');
  else if (p.sub === 'salami' && !/salami|rohwurst|landj|cabanos|chorizo|mettwurst|bifi|cervelat|fuet|snack|sticks/i.test(N)) p.sub = 'wurst';
  else if (p.sub === 'olivenoel' && (!/oliv/i.test(N + p.i) || p.mk.includes('aroma'))) set('oele', 'oel');
  else if (/^pesto/.test(p.sub)) { if (/mezzelune|ravioli|tortell|gnocchi|pasta mit|nudel|frischk|aufschnitt|hähnchen|cracker|chips|salat|\bfix\b/i.test(N) || (p.nu.fat != null && p.nu.fat < 8)) set(null, null); else if (p.sub === 'pesto-gruen' && /^\W*(\d+[.,]?\d*\s?%\s?)?tomat/i.test(p.i)) p.sub = 'pesto-rot'; }
  else if (p.sub === 'cracker' && (/salat|dip|olive|antipasti|gurke/i.test(N) || (p.nu.kcal != null && p.nu.kcal < 250))) set(null, null);
  else if (p.sub === 'gericht' && p.ni <= 2) set(null, null);
  else if (p.sub === 'suppe' && p.ni <= 2) set(null, null);
  else if (p.sub === 'limo' && /latte|caff|kaffee|kakao|milch/i.test(N)) set('milch', 'milchdrink');
  else if (p.cat === 'nudeln' && p.nu.kcal != null && p.nu.kcal < 230 && !/^(frisch|nudeln-gefuellt)$/.test(p.sub)) set('fertig', 'nudelgericht');
  else if (p.sub === 'kuchen' && p.nu.sug < 6) p.sub = 'keks';
  else if (/^schoko(-zartbitter)?$/.test(p.sub) && p.nu.kcal != null && p.nu.kcal < 380) set(null, null);
  else if (p.cat === 'hafer' && p.add > 2 && p.sub === 'haferflocken') set('muesli', 'cerealien');
  const z = s2 => { const m = { ...MOVE[s2] }; set(m.c, s2); };
  for (const [from, re, to] of SORT) if (from.test(p.sub || '') && re.test(N)) { if (to) z(to); else set(null, null); break; }
  const { sug, kcal, salt } = p.nu;
  if (p.sub === 'limo' && sug <= 1 && p.add === 0 && !p.mk.includes('suess')) z('wasser-aroma');
  if (p.sub === 'eis' && p.ni <= 6 && p.add === 0 && kcal < 80) z('tk-obst');
  if (p.sub === 'nudelgericht' && p.ni <= 2) { if (kcal > 300) z('nudeln'); else set(null, null); }
  if (p.sub === 'fruchtgummi' && kcal < 200) set(null, null);
  if (p.sub === 'saft' && sug < 4 && !/tomat|gemüse|karott|möhr/i.test(N)) z('saft-sauer');
  if (p.sub === 'honig' && !/honig|sirup|süße|dicksaft/i.test(N)) set(null, null);
  if (p.sub === 'keks' && sug < 8 && salt > 0.6) z('cracker');
  if (/^schoko$/.test(p.sub || '') && !/kakao|cocoa/i.test(p.i)) set(null, null);
  if (p.sub === 'schoko' && (p.sh.kakao >= 60 || /zartbitter|edelbitter|dunkel|[678]\d\s?%/i.test(N))) p.sub = 'schoko-zartbitter';
  return p;
}

// Plausibilitätsprüfung: widersprüchliche Nährwerte kommen nicht in die Datenbank.
export function plausible(p) {
  const { kcal, fat, sat, carb, sug, pro, salt, fib } = p.nu;
  if ([kcal, fat, carb, sug, pro].some(x => x == null || x < 0)) return false;
  if (fat + carb + pro > 105 || kcal > 930 || (sat ?? 0) > fat + 0.3 || sug > carb + 0.5 || (salt ?? 0) > 40 || (fib ?? 0) > 60) return false;
  const r = fat > 0 && sat != null ? sat / fat : null; // Fettsäuremuster muss zur Lebensmittelart passen
  if (r != null && ((p.sub === 'butter' && r < 0.4) || (p.cat === 'kaese' && fat > 12 && r < 0.4) || (/^(olivenoel|rapsoel)$/.test(p.sub) && r > 0.3) || (/^milch-/.test(p.sub) && fat > 1 && r < 0.4) || (p.cat === 'oele' && !/butter|margarine/.test(p.sub) && fat < 80))) return false;
  if (sat === 0 && fat > 10) return false;
  if (/^(salami|schinken)$/.test(p.sub) && !(salt > 1)) return false;
  if (/^(wurst|schinken|schnittkaese|hartkaese|feta|schmelzkaese)$/.test(p.sub) && !(salt > 0.35)) return false; // gepökelt oder gereift, aber angeblich salzfrei
  const calc = 9 * fat + 4 * carb + 4 * pro + 2 * (fib || 0);
  return Math.abs(calc - kcal) <= Math.max(25, kcal * 0.22);
}
