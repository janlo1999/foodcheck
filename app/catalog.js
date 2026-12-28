// Kategorien, Unterkategorien (für faire Alternativen) und Händlerzuordnung.
export const CATS = {
  brot: 'Brot & Brötchen', nudeln: 'Nudeln', reis: 'Reis & Getreide', pesto: 'Pesto', tomatensossen: 'Tomatensoßen',
  tomaten: 'Tomaten & Gemüsekonserven', fertig: 'Fertiggerichte', milch: 'Milchprodukte', joghurt: 'Joghurt & Quark', kaese: 'Käse',
  fleisch: 'Fleisch & Wurst', fisch: 'Fisch', veggie: 'Pflanzliche Alternativen', muesli: 'Müsli & Cerealien', hafer: 'Haferflocken',
  snacks: 'Snacks', nuesse: 'Nüsse & Trockenfrüchte', suess: 'Süßigkeiten & Gebäck', protein: 'Proteinprodukte', getraenke: 'Getränke',
  oele: 'Öle & Fette', aufstriche: 'Aufstriche', saucen: 'Soßen & Dips', tk: 'Tiefkühlprodukte',
};

// [Kategorie, Unterkategorie, Anzeigename, OFF-Tags, optionaler Namensfilter, optionaler Ausschluss]
const R = [
  ['pesto', 'pesto-gruen', 'Grünes Pesto', 'pestos green-pestos', /genovese|basil|gr[üu]n|verde|b[äa]rlauch|rucola/i, /ross[oa]|rot|tomat/i],
  ['pesto', 'pesto-rot', 'Rotes Pesto', 'pestos red-pestos', /ross[oa]|rot|tomat|calabrese|paprika/i],
  ['pesto', 'pesto', 'Weitere Pestos', 'pestos green-pestos red-pestos'],
  ['pesto', 'pesto-gruen', 'Grünes Pesto', null, /pesto.*(genovese|basil|verde)|^pesto$/i, /pasta|nudel|tortell|ravioli|pizza|chips|salat|gnocchi|käse|kase|gouda|cracker/i],
  ['pesto', 'pesto-rot', 'Rotes Pesto', null, /pesto.*(rosso|calabrese|rot\b)/i, /pasta|nudel|tortell|ravioli|pizza|chips|salat|gnocchi|käse|gouda/i],
  ['protein', 'proteinriegel', 'Proteinriegel', 'protein-bars'],
  ['protein', 'proteinriegel', 'Proteinriegel', 'bars', /protein|eiwei(ß|ss)/i],
  ['protein', 'proteinpulver', 'Proteinpulver', 'protein-powders whey-proteins bodybuilding-supplements', /protein|whey|casein|eiwei(ß|ss)/i, /riegel|bar\b|drink|pudding|creatin|kreatin/i],
  ['protein', 'proteindrink', 'Proteindrinks', 'protein-shakes dairy-drinks milk-drinks dairies beverages', /protein.*(drink|shake|milk|kakao|coffee)|(drink|shake).*protein|high.protein.*(drink|shake)/i],
  ['protein', 'proteinpudding', 'Proteinpudding & -dessert', 'puddings dairy-desserts desserts dairies fermented-milk-products', /protein.*(pudding|dessert|cream|creme|mousse|grie)|(pudding|dessert|mousse|grie).*protein/i],
  ['hafer', 'haferflocken', 'Haferflocken', 'oat-flakes rolled-oats oatmeals flakes rolled-flakes cereal-flakes breakfast-cereals cereals-and-their-products', /hafer\s?-?(flocken|kleie)|\boats?\b.*(rolled|flakes)|großblatt|feinblatt|grossblatt/i, /knusper|crunch|müsli|muesli|schoko|drink|keks|porridge|riegel/i],
  ['hafer', 'porridge', 'Porridge', 'porridge porridges instant-porridges breakfast-cereals mueslis', /porridge|oatmeal|haferbrei/i],
  ['tk', 'eis', 'Eis', 'ice-creams-and-sorbets ice-creams frozen-desserts sorbets'],
  ['tk', 'tk-pizza', 'Tiefkühlpizza', 'frozen-pizzas frozen-pizzas-and-pies'],
  ['tk', 'tk-pizza', 'Tiefkühlpizza', 'pizzas', /steinofen|tiefk|die ofenfrische|ristorante|big pizza/i],
  ['tk', 'tk-kartoffel', 'Pommes & Kartoffeln (TK)', 'frozen-fries frozen-potatoes frozen-french-fries oven-baked-french-fries fries'],
  ['tk', 'tk-gemuese', 'Tiefkühlgemüse', 'frozen-vegetables frozen-mixed-vegetables frozen-spinachs'],
  ['tk', 'tk-obst', 'Tiefkühlobst', 'frozen-fruits frozen-berries frozen-mixed-fruits'],
  ['tk', 'tk-fisch', 'Tiefkühlfisch', 'frozen-fishes frozen-seafood fish-fingers fish-sticks'],
  ['tk', 'tk-fisch', 'Tiefkühlfisch', 'frozen-foods', /fisch|lachs|filet.*(bordelaise|seelachs)|garnelen/i],
  ['tk', 'tk-gericht', 'Tiefkühlgerichte', 'frozen-ready-made-meals', null],
  ['tk', 'tk-backware', 'Backwaren (TK)', 'frozen-breads frozen-cakes-and-pastries frozen-cakes frozen-pastries'],
  ['tk', 'tk-gericht', 'Tiefkühlgerichte', 'frozen-foods', /pfanne|gericht|pasta|paella|nasi|bami|curry|lasagne|gyoza|frühlingsrolle|flammkuchen|baguette/i],
  ['tk', 'tk-gemuese', 'Tiefkühlgemüse', 'frozen-foods', /gemüse|erbsen|spinat|brokkoli|broccoli|bohnen|edamame|rosenkohl|blumenkohl/i],
  ['veggie', 'pflanzendrink-hafer', 'Haferdrink', 'oat-based-drinks', null, /schoko|kakao|vanill|barista/i],
  ['veggie', 'pflanzendrink-hafer', 'Haferdrink', 'plant-based-milk-alternatives milk-substitutes cereal-based-drinks', /hafer|oat/i, /schoko|kakao|vanill/i],
  ['veggie', 'pflanzendrink-soja', 'Sojadrink', 'soy-based-drinks plant-based-milk-alternatives milk-substitutes', /soja|soy/i, /schoko|kakao|vanill|joghurt|yog/i],
  ['veggie', 'pflanzendrink', 'Weitere Pflanzendrinks', 'plant-based-milk-alternatives milk-substitutes almond-based-drinks nut-based-drinks rice-based-drinks'],
  ['veggie', 'pflanzenjoghurt', 'Pflanzliche Joghurtalternativen', 'plant-based-yogurts soy-yogurts non-dairy-yogurts coconut-milk-yogurts dairy-free-yogurts plant-based-fermented-products'],
  ['veggie', 'pflanzenkaese', 'Pflanzliche Käsealternativen', 'vegan-cheeses cheese-substitutes imitation-cheeses plant-based-cheeses'],
  ['veggie', 'pflanzensahne', 'Pflanzliche Sahnealternativen', 'plant-based-creams plant-based-creams-for-cooking', null, /kokos/i],
  ['veggie', 'tofu', 'Tofu, Tempeh & Seitan', 'tofu smoked-tofu plain-tofu marinated-tofu tempeh seitan'],
  ['veggie', 'tofu', 'Tofu, Tempeh & Seitan', 'meat-alternatives meat-analogues plant-based-foods', /\btofu|tempeh|seitan/i],
  ['veggie', 'veggie-wurst', 'Pflanzliche Wurst & Aufschnitt', 'meat-alternatives meat-analogues', /wurst|würst|salami|mortadella|schinken|aufschnitt|lyoner|wiener|bratw/i],
  ['veggie', 'veggie-fleisch', 'Pflanzliche Fleischalternativen', 'meat-alternatives meat-analogues vegetarian-patties veggie-burger-patties'],
  ['aufstriche', 'nussmus', 'Nussmus & Erdnussbutter', 'nut-butters peanut-butters almond-butters oilseed-purees legume-butters', null, /schoko|nougat|nuss-?nougat|creme/i],
  ['aufstriche', 'nougatcreme', 'Nuss-Nougat- & Schokocremes', 'chocolate-spreads hazelnut-spreads cocoa-and-hazelnuts-spreads'],
  ['aufstriche', 'marmelade', 'Konfitüre & Fruchtaufstrich', 'jams fruit-jams berry-jams marmalades fruit-spreads jellies'],
  ['aufstriche', 'marmelade', 'Konfitüre & Fruchtaufstrich', 'fruit-preserves sweet-spreads spreads', /konfit|marmelade|fruchtaufstrich|gelee|samt/i],
  ['aufstriche', 'honig', 'Honig & Sirup', 'honeys bee-products'],
  ['aufstriche', 'hummus', 'Hummus', 'hummus', null],
  ['aufstriche', 'hummus', 'Hummus', null, /hummus|houmous/i, /chips|snack|pulver/i],
  ['aufstriche', 'herzhaft', 'Herzhafte pflanzliche Aufstriche', 'salted-spreads plant-based-spreads vegetable-spreads vegetarian-spreads', null, /käse|kase|frisch|butter|margarine/i],
  ['getraenke', 'wasser', 'Wasser', 'waters spring-waters mineral-waters natural-mineral-waters carbonated-waters', null, /zitron|lemon|geschmack|apfel|himbeer|frucht|orange|minze|\+/i],
  ['getraenke', 'eistee', 'Eistee & Teegetränke', 'iced-teas tea-based-beverages', null, /beutel|kräutertee|früchtetee/i],
  ['getraenke', 'cola', 'Cola', 'colas diet-cola-soft-drink'],
  ['getraenke', 'energy', 'Energydrinks', 'energy-drinks sports-drinks isotonic-drinks'],
  ['getraenke', 'smoothie', 'Smoothies', 'smoothies'],
  ['getraenke', 'nektar', 'Nektar & Fruchtsaftgetränke', 'fruit-nectars nectars'],
  ['getraenke', 'saft', 'Säfte', 'fruit-juices squeezed-fruit-juices orange-juices apple-juices vegetable-juices juices-and-nectars multifruit-juices', null, /nektar|getränk|schorle|sirup/i],
  ['getraenke', 'schorle', 'Schorlen', null, /schorle/i],
  ['getraenke', 'limo', 'Limonaden & Erfrischungsgetränke', 'sodas soft-drinks lemonades fruit-sodas flavoured-soft-drinks sweetened-beverages artificially-sweetened-beverages carbonated-drinks flavoured-waters', null, /sirup|milch|kaffee|kakao/i],
  ['oele', 'olivenoel', 'Olivenöl', 'olive-oils extra-virgin-olive-oils virgin-olive-oils'],
  ['oele', 'rapsoel', 'Rapsöl', 'rapeseed-oils colza-oils'],
  ['oele', 'oel', 'Weitere Pflanzenöle', 'vegetable-oils sunflower-oils linseed-oils coconut-oils walnut-oils sesame-oils'],
  ['oele', 'butter', 'Butter', 'butters unsalted-butters sweet-cream-butters', null, /erdnuss|mandel|nuss|peanut|keks|pflanz|vegan/i],
  ['oele', 'margarine', 'Margarine & Streichfette', 'margarines spreadable-fats plant-based-spreadable-fats dairy-spreads blended-spreads', /margarin|streich|butter|rama|lätta|becel|vegan|pflanz|fett/i, /käse|schmelz/i],
  ['joghurt', 'skyr', 'Skyr', 'skyrs skyr', null, /drink|frucht|vanill|beere|himbeer|heidel|erdbeer|mango|pfirsich|kirsch|stracc|kokos/i],
  ['joghurt', 'skyr', 'Skyr', null, /skyr/i, /drink|vanill|beere|himbeer|heidel|erdbeer|mango|pfirsich|kirsch|stracc|kokos|apfel|zitron|riegel|müsli|eis\b/i],
  ['joghurt', 'quark', 'Quark', 'quarks plain-quarks', null, /frucht|vanill|beere|himbeer|erdbeer|mango|pfirsich|kirsch|stracc|kräuter|dessert|creme|schoko/i],
  ['joghurt', 'joghurt-natur', 'Naturjoghurt', 'plain-yogurts whole-milk-yogurts greek-style-yogurts', null, /frucht|vanill|beere|himbeer|erdbeer|mango|pfirsich|kirsch|stracc|honig|schoko|kokos|zitron|apfel|nuss|knusper|drink/i],
  ['joghurt', 'joghurt-natur', 'Naturjoghurt', 'yogurts fermented-milk-products', /natur|griechisch|bulgarisch|türkisch|yayla|sahnejog|sahnejoghurt/i, /frucht|vanill|beere|himbeer|erdbeer|mango|pfirsich|kirsch|stracc|honig|schoko|kokos|zitron|apfel|nuss|knusper|drink|käse|quark|butter/i],
  ['joghurt', 'joghurt-frucht', 'Fruchtjoghurt & -quark', 'yogurts fruit-yogurts fermented-dairy-desserts-with-fruits quarks skyrs flavoured-yogurts fermented-dairy-desserts'],
  ['milch', 'dessert', 'Pudding & Milchdesserts', 'puddings dairy-desserts custard-desserts rice-puddings', null, /pulver|zum kochen/i],
  ['milch', 'milch-voll', 'Vollmilch', 'whole-milks', null, /kakao|schoko|kondens/i],
  ['milch', 'milch-fettarm', 'Fettarme Milch', 'semi-skimmed-milks skimmed-milks', null, /kakao|schoko/i],
  ['milch', 'milchdrink', 'Milchmischgetränke', 'dairy-drinks flavoured-milks chocolate-milks iced-coffees fermented-drinks kefir buttermilks milk-drinks', null, /pulver/i],
  ['milch', 'milch-voll', 'Vollmilch', 'milks milks-liquid-and-powder', /3,[5-9]|vollmilch|h-milch|weidemilch|heumilch|frisch/i, /schoko|kakao|pulver/i],
  ['milch', 'sahne', 'Sahne, Schmand & Co.', 'creams sour-creams creme-fraiche cooking-creams'],
  ['kaese', 'frischkaese', 'Frischkäse', 'cream-cheeses', null, /mozzarella|körnig/i],
  ['kaese', 'koernig', 'Körniger Frischkäse', null, /körnig|cottage/i, /reis|brot/i],
  ['kaese', 'mozzarella', 'Mozzarella', 'mozzarella mozzarella-di-bufala-campana'],
  ['kaese', 'feta', 'Feta & Hirtenkäse', 'feta greek-cheeses brined-cheeses'],
  ['kaese', 'feta', 'Feta & Hirtenkäse', 'cheeses', /feta|hirten|salakis|grillkäse|halloumi/i],
  ['kaese', 'weichkaese', 'Weichkäse', 'soft-cheeses camemberts bries soft-cheeses-with-bloomy-rind'],
  ['kaese', 'hartkaese', 'Hartkäse', 'hard-cheeses parmigiano-reggiano grana-padano'],
  ['kaese', 'schmelzkaese', 'Schmelzkäse', 'processed-cheeses cheese-spreads melted-cheese', /schmelz|toast|scheib|creme|crem|kiri|ecke/i],
  ['kaese', 'schnittkaese', 'Schnitt- & Reibekäse', 'cheeses'],
  ['fisch', 'thunfisch', 'Thunfisch', 'tunas canned-tunas'],
  ['fisch', 'lachs', 'Lachs', 'salmons smoked-salmons'],
  ['fisch', 'hering', 'Hering & Makrele', 'herring herrings canned-herrings mackerels canned-mackerels sardines canned-sardines'],
  ['fisch', 'fisch', 'Weitere Fischprodukte', 'fishes fishes-and-their-products seafood canned-fishes'],
  ['fleisch', 'schinken', 'Schinken', 'hams white-hams dried-hams raw-hams cooked-hams'],
  ['fleisch', 'salami', 'Salami & Rohwurst', 'salami cured-sausages dry-sausages'],
  ['fleisch', 'gefluegel', 'Geflügelaufschnitt & Geflügel', 'poultries chicken-and-its-products turkey-and-its-products chicken-breasts sliced-turkey-breast'],
  ['fleisch', 'wurst', 'Brüh-, Koch- & Bratwurst', 'sausages german-sausages liver-sausages cooked-charcuterie boiled-sausages wieners frankfurter-sausages'],
  ['fleisch', 'fleisch', 'Fleisch & Zubereitungen', 'meats meats-and-their-products prepared-meats meat-preparations ground-meats'],
  ['tomatensossen', 'passata', 'Passierte Tomaten', 'tomato-purees passata strained-tomatoes tomato-pulps', null, /mark\b|ketchup/i],
  ['tomatensossen', 'passata', 'Passierte Tomaten', null, /passata|passiert.*tomat|tomat.*passiert|polpa/i],
  ['tomatensossen', 'tomatensosse', 'Tomaten- & Nudelsoße', 'tomato-sauces pasta-sauces tomato-sauces-with-basil', null, /ketchup|pizza$|salsa|taco|curry|carbonara|käse|sahne|pilz/i],
  ['tomatensossen', 'tomatensosse', 'Tomaten- & Nudelsoße', null, /tomaten?(soße|sauce|sosse)|sugo|arrabb?iata|napoletana|bolognese.*(sauce|soße)|(sauce|soße).*bolognese/i, /nudel|spaghetti|pasta\b|pizza|hering|ravioli|bohnen|fix\b/i],
  ['tomaten', 'tomatenkonserve', 'Dosentomaten', 'canned-tomatoes chopped-tomatoes peeled-tomatoes cherry-tomatoes canned-tomato-products tomatoes', null, /mark\b|getrocknet|suppe|ketchup|sauce|soße/i],
  ['tomaten', 'tomatenmark', 'Tomatenmark', 'tomato-pastes tomatoes-and-their-products', /mark\b|doppio concentrato/i],
  ['tomaten', 'huelsenfruechte', 'Hülsenfrüchte', 'canned-legumes canned-common-beans legumes pulses legume-seeds lentils chickpeas common-beans', null, /suppe|eintopf|chili|chips|snack|nudel|sojas|erdn|drink/i],
  ['tomaten', 'gemuesekonserve', 'Gemüsekonserven & Eingelegtes', 'canned-vegetables pickles plant-based-pickles pickled-vegetables sauerkraut olives sweet-corn'],
  ['saucen', 'ketchup', 'Ketchup', 'ketchup tomato-ketchup'],
  ['saucen', 'mayo', 'Mayonnaise & Remoulade', 'mayonnaises remoulades'],
  ['saucen', 'senf', 'Senf', 'mustards'],
  ['snacks', 'chips', 'Chips & Knabberartikel', 'crisps potato-crisps chips-and-fries corn-chips salty-snacks-made-from-potato tortilla-chips puffed-salty-snacks'],
  ['muesli', 'muesliriegel', 'Müsliriegel & Fruchtriegel', 'cereal-bars fruit-bars nut-bars bars', null, /schokor|protein/i],
  ['nuesse', 'nussmix', 'Nüsse & Kerne', 'nuts shelled-nuts peanuts almonds cashew-nuts walnuts hazelnuts pistachios mixed-nuts', null, /schoko|creme|drink|kuchen|riegel|likör|gebrannt|marzipan/i],
  ['nuesse', 'trockenobst', 'Trockenfrüchte', 'dried-fruits dates raisins dried-apricots', null, /schoko|riegel/i],
  ['snacks', 'cracker', 'Cracker, Brezeln & Co.', 'crackers-appetizers salty-snacks crackers pretzels appetizers', null, /oliven/i],
  ['snacks', 'waffeln', 'Reis- & Maiswaffeln', 'puffed-cereal-cakes puffed-rice-cakes rice-cakes corn-cakes'],
  ['muesli', 'muesli-knusper', 'Knuspermüsli', 'mueslis granolas crunchy-mueslis breakfast-cereals', /knusper|crunch|granola|krunch/i],
  ['muesli', 'muesli', 'Müsli ungeröstet', 'mueslis mueslis-with-fruits'],
  ['muesli', 'cerealien', 'Cornflakes & Cerealien', 'breakfast-cereals extruded-cereals extruded-flakes chocolate-cereals corn-flakes'],
  ['brot', 'toast', 'Toast & Sandwichbrot', 'toasts sliced-breads', /toast|sandwich|american/i],
  ['brot', 'knaecke', 'Knäckebrot & Zwieback', 'crispbreads rusks', null],
  ['brot', 'broetchen', 'Brötchen & Baguette', 'buns bread-rolls baguettes part-baked-bread', null],
  ['brot', 'broetchen', 'Brötchen & Baguette', 'breads', /brötchen|baguette|ciabatta|semmel|burger|bun|croissant|bagel/i],
  ['brot', 'wrap', 'Wraps & Fladenbrot', 'flatbreads wheat-tortillas tortillas wraps pita-breads'],
  ['brot', 'brot', 'Brot', 'breads special-breads wholemeal-breads rye-breads'],
  ['fertig', 'nudelgericht', 'Nudelgerichte', 'pasta-dishes instant-noodles lasagnas prepared-lasagne'],
  ['fertig', 'suppe', 'Suppen & Eintöpfe', 'soups stews canned-soups dehydrated-soups', null, /würfel|brühe|fond/i],
  ['fertig', 'pizza', 'Pizza & Flammkuchen', 'pizzas pizzas-pies-and-quiches'],
  ['nudeln', 'nudeln-vollkorn', 'Vollkornnudeln', 'pastas dry-pastas cereal-pastas whole-wheat-pastas', /vollkorn|integral|whole|dinkelvoll/i],
  ['nudeln', 'nudeln-protein', 'Nudeln aus Hülsenfrüchten', 'pastas dry-pastas legume-pastas', /linsen|kichererb|erbsen|soja|protein|edamame|bohnen/i],
  ['nudeln', 'nudeln-gefuellt', 'Gefüllte Nudeln', 'stuffed-pastas'],
  ['nudeln', 'frisch', 'Gnocchi, Spätzle & frische Pasta', 'gnocchi spatzle fresh-pasta potato-gnocchi'],
  ['nudeln', 'nudeln', 'Nudeln', 'dry-pastas pastas durum-wheat-pasta cereal-pastas noodles spaghetti'],
  ['reis', 'reis-vollkorn', 'Vollkornreis', 'rices brown-rices', /vollkorn|natur|braun|brown/i],
  ['reis', 'reis', 'Reis', 'rices long-grain-rices basmati-rices', null, /milchreis|waffel|gericht|risotto.*(pilz|gemüse)|pfanne/i],
  ['reis', 'getreide', 'Couscous, Bulgur, Quinoa & Co.', 'couscous bulgurs quinoa buckwheat millet cereal-semolinas polenta cereal-grains', null, /mehl/i],
  ['fertig', 'salat', 'Fertigsalate', 'prepared-salads'],
  ['fertig', 'gericht', 'Fertiggerichte', 'meals canned-meals combination-meals dried-meals microwave-meals meals-with-meat'],
  ['suess', 'schoko-zartbitter', 'Dunkle Schokolade', 'dark-chocolates', null, /keks|creme|riegel|mousse/i],
  ['suess', 'schoko', 'Schokolade', 'milk-chocolates chocolates white-chocolates filled-chocolates', null, /riegel|keks/i],
  ['suess', 'schokoriegel', 'Schokoriegel & Pralinen', 'chocolate-candies candy-chocolate-bars bonbons', null, /gummi|bonbon/i],
  ['suess', 'fruchtgummi', 'Fruchtgummi & Bonbons', 'gummi-candies candies confectioneries licorice', null],
  ['suess', 'keks', 'Kekse & Waffeln', 'biscuits biscuits-and-crackers wafers chocolate-biscuits', null],
  ['suess', 'kuchen', 'Kuchen & Gebäck', 'cakes pastries biscuits-and-cakes sweet-pastries-and-pies', null],
  ['saucen', 'sosse', 'Weitere Soßen & Dips', 'sauces dips hot-sauces meal-sauces salad-dressings'],
];
const RULES = R.map(([cat, sub, label, tags, re, not]) => ({ cat, sub, label, tags: tags && tags.split(' '), re, not }));
export const SUBS = Object.fromEntries(RULES.map(r => [r.sub, { cat: r.cat, label: r.label }]));
SUBS['gefluegel-roh'] = { cat: 'fleisch', label: 'Geflügelfleisch, unverarbeitet' };
SUBS['fleisch-roh'] = { cat: 'fleisch', label: 'Fleisch, unverarbeitet' };
SUBS.saaten = { cat: 'reis', label: 'Kleie, Leinsamen & Saaten' };
SUBS['saft-sauer'] = { cat: 'getraenke', label: 'Zitronen- & Muttersäfte' };
SUBS['wasser-aroma'] = { cat: 'getraenke', label: 'Wasser mit Geschmack' };
SUBS.gefluegel.label = 'Geflügelaufschnitt & -zubereitungen';

const EXCLUDE = /^en:(alcoholic-beverages|beers|wines|spirits|dietary-supplements|baby-foods|baby-milks|infant-formulas|food-additives|teas|herbal-teas|coffees|ground-coffees|coffee-beans|spices|herbs-and-spices|salts|broths|dehydrated-broths|baking-powders|sweeteners|sugars|flours|cereal-flours|vinegars|chewing-gum|pet-foods|yeasts|dessert-mixes|cooking-helpers|baking-mixes|syrups|flavoured-syrups|cocoa-and-chocolate-powders|beverage-preparations|instant-beverages)$/;

export function classify(tags, name) {
  const T = new Set(tags || []);
  const excluded = [...T].some(t => EXCLUDE.test(t)) && !T.has('en:honeys') && !T.has('en:bodybuilding-supplements') && !T.has('en:iced-teas') && !T.has('en:protein-powders');
  if (excluded) return null;
  for (const r of RULES) {
    if (r.tags && !r.tags.some(t => T.has('en:' + t))) continue;
    if (r.re && !r.re.test(name)) continue;
    if (r.not && r.not.test(name)) continue;
    if (!r.tags && !T.size) continue;
    return { cat: r.cat, sub: r.sub };
  }
  return null;
}

export const RETAILERS = {
  rewe: 'REWE', edeka: 'EDEKA', 'aldi-sued': 'Aldi Süd', 'aldi-nord': 'Aldi Nord', lidl: 'Lidl', kaufland: 'Kaufland', dm: 'dm',
  rossmann: 'Rossmann', alnatura: 'Alnatura', netto: 'Netto', penny: 'Penny', globus: 'Globus', norma: 'Norma',
};
export const slug = s => String(s || '').toLowerCase().replace(/^[a-z]{2}:/, '').replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const STORE = [
  [/^rewe/, 'rewe'], [/^(edeka|marktkauf|e-center)/, 'edeka'], [/^aldi-?(s|sud|sued)$/, 'aldi-sued'], [/^aldi-?(n|nord)$/, 'aldi-nord'], [/^aldi$/, 'aldi'],
  [/^lidl/, 'lidl'], [/^kaufland/, 'kaufland'], [/^dm(-|$)/, 'dm'], [/^rossmann/, 'rossmann'], [/^alnatura/, 'alnatura'],
  [/^netto/, 'netto'], [/^penny/, 'penny'], [/^globus/, 'globus'], [/^norma$/, 'norma'],
];
const OWN = {
  rewe: 'ja rewe rewe-beste-wahl rewe-bio rewe-feine-welt rewe-to-go rewe-frei-von rewe-bio-vegan wilhelm-brandenburg rewe-regional',
  edeka: 'edeka gut-gunstig gut-guenstig edeka-bio edeka-italia edeka-herzstucke edeka-my-veggie edeka-genussmomente bio-edeka edeka-la-vegan',
  netto: 'netto netto-marken-discount gutes-land biobio bio-bio mondo-italiano clarkys viva-vital gut-ponholz netto-md',
  lidl: 'lidl milbona freshona kania chef-select italiamo dulano alesto vitasia sondey crownfield solevita favorina eridanous combino golden-sun gelatelli culinea baresa sol-mar belbake mister-choc snack-day mcennedy trattoria-alfredo maribel vemondo bellarom saguaro freeway fin-carre j-d-gross jd-gross metzgerfrisch ocean-sea nautica harvest-basket lovilio tastino primadonna bon-gelati el-tequito my-best-veggie next-level-meat duc-de-coeur monissa biotrend bio-organic',
  kaufland: 'k-classic kaufland k-bio k-bio-organic k-take-it-veggie k-favourites k-free k-to-go k-purland',
  aldi: 'milsani gut-bio moser-roth choceur lyttos le-gusto mein-veggie-tag river sun-snacks goldahren aldi',
  'aldi-sued': 'meine-metzgerei knusperone casa-morando almare-seafood aldi-sud nur-nur-natur',
  'aldi-nord': 'golden-seafood aldi-nord',
  dm: 'dmbio bio-dm dm-bio dm sportness', rossmann: 'enerbio ener-bio rossmann', alnatura: 'alnatura alnatura-gmbh',
  penny: 'penny naturgut san-fabio food-for-future best-moments penny-ready', globus: 'globus', norma: 'norma bio-sonne',
};
const OWN_MAP = {};
for (const [r, l] of Object.entries(OWN)) l.split(' ').forEach(b => { OWN_MAP[b] = r; });

export function retailers(storesTags, brands) {
  const out = new Set(); let own = 0;
  for (const b of brands) { const r = OWN_MAP[slug(b)]; if (r) { out.add(r); own = 1; } }
  if (!own) for (const s of storesTags || []) { const k = slug(s); for (const [re, r] of STORE) if (re.test(k)) { out.add(r); break; } }
  if (out.has('aldi-sued') || out.has('aldi-nord')) out.delete('aldi');
  return { st: [...out], own };
}
