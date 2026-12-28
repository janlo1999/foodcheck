// Zusatzstoffe: Einordnung in vier Stufen. Kein Pauschalurteil – nur begründete Abzüge.
// Stufe 0: unproblematisch · 1: technisch, geringer Abzug · 2: beachten · 3: begründete Vorsicht
export const LEVEL = ['Unbedenklich eingeordnet', 'Technischer Hilfsstoff', 'Beachten', 'Begründete Vorsicht'];
export const LEVEL_POINTS = [0, 6, 14, 40];

const A = {};
const add = (level, kind, why, list) => list.split('|').forEach(s => { const [e, n] = s.split('='); A[e] = { e, n, level, kind, why }; });

add(0, 'Farbstoff', 'Farbstoff aus Pflanzen oder natürlich vorkommend; in üblichen Mengen kein Abzug.',
  '100=Curcumin|101=Riboflavin (Vitamin B2)|140=Chlorophyll|141=Kupferchlorophyll|153=Pflanzenkohle|160a=Carotin|160b=Annatto|160c=Paprikaextrakt|160d=Lycopin|161b=Lutein|162=Betanin (Rote Bete)|163=Anthocyane|170=Calciumcarbonat');
add(0, 'Antioxidationsmittel', 'Entspricht Vitamin C oder E bzw. deren Salzen.',
  '300=Ascorbinsäure (Vitamin C)|301=Natriumascorbat|302=Calciumascorbat|304=Ascorbylpalmitat|306=Tocopherole (Vitamin E)|307=Alpha-Tocopherol|308=Gamma-Tocopherol|309=Delta-Tocopherol|392=Rosmarinextrakt');
add(0, 'Säuerungsmittel', 'Säure, die auch natürlich in Lebensmitteln vorkommt.',
  '260=Essigsäure|261=Kaliumacetate|262=Natriumacetate|263=Calciumacetat|270=Milchsäure|290=Kohlendioxid|296=Äpfelsäure|325=Natriumlactat|326=Kaliumlactat|327=Calciumlactat|330=Citronensäure|331=Natriumcitrate|332=Kaliumcitrate|333=Calciumcitrate|334=Weinsäure|335=Natriumtartrate|336=Kaliumtartrate|337=Kaliumnatriumtartrat|350=Natriummalate|354=Calciumtartrat|574=Gluconsäure|575=Glucono-delta-lacton|578=Calciumgluconat');
add(0, 'Backtrieb- und Säureregulator', 'Einfaches Mineralsalz, z. B. in Backpulver oder Laugengebäck.',
  '500=Natriumcarbonate (Natron)|501=Kaliumcarbonate|503=Ammoniumcarbonate|504=Magnesiumcarbonate|508=Kaliumchlorid|509=Calciumchlorid|511=Magnesiumchlorid (Nigari)|516=Calciumsulfat|524=Natriumhydroxid|525=Kaliumhydroxid|526=Calciumhydroxid|527=Ammoniumhydroxid|529=Calciumoxid|941=Stickstoff|942=Lachgas|948=Sauerstoff|938=Argon|939=Helium');
add(0, 'Geliermittel', 'Löslicher Ballaststoff aus Obst, Algen oder Samen.',
  '440=Pektin|406=Agar-Agar|322=Lecithine');
add(1, 'Verdickungsmittel', 'Pflanzliches oder fermentativ gewonnenes Bindemittel. Technisch nützlich, ersetzt aber oft hochwertigere Zutaten.',
  '400=Alginsäure|401=Natriumalginat|402=Kaliumalginat|404=Calciumalginat|410=Johannisbrotkernmehl|412=Guarkernmehl|413=Traganth|414=Gummi arabicum|415=Xanthan|416=Karaya|417=Tarakernmehl|418=Gellan|425=Konjak|460=Cellulose|461=Methylcellulose|464=Hydroxypropylmethylcellulose|428=Gelatine');
add(1, 'Modifizierte Stärke', 'Chemisch oder physikalisch veränderte Stärke zur Bindung. Liefert vor allem schnell verfügbare Kohlenhydrate.',
  '1404=Oxidierte Stärke|1410=Monostärkephosphat|1412=Distärkephosphat|1413=Phosphatiertes Distärkephosphat|1414=Acetyliertes Distärkephosphat|1420=Acetylierte Stärke|1422=Acetyliertes Distärkeadipat|1440=Hydroxypropylstärke|1442=Hydroxypropyldistärkephosphat|1450=Stärkenatriumoctenylsuccinat|1451=Acetylierte oxidierte Stärke|14xx=Modifizierte Stärke');
add(1, 'Technischer Hilfsstoff', 'Zugelassener Hilfsstoff ohne besonderen Hinweis bei üblichen Mengen.',
  '150a=Zuckerkulör, einfach|172=Eisenoxide|175=Gold|174=Silber|422=Glycerin|551=Siliciumdioxid|552=Calciumsilikat|553b=Talkum|570=Fettsäuren|901=Bienenwachs|903=Carnaubawachs|904=Schellack|920=L-Cystein|927b=Carbamid|1103=Invertase|1105=Lysozym|1200=Polydextrose|999=Quillajaextrakt|579=Eisengluconat|585=Eisenlactat|234=Nisin|235=Natamycin|280=Propionsäure|281=Natriumpropionat|282=Calciumpropionat|536=Kaliumferrocyanid|535=Natriumferrocyanid|538=Calciumferrocyanid|905=Mikrokristallines Wachs|914=Polyethylenwachsoxidat|1202=Polyvinylpolypyrrolidon|1520=Propylenglycol');
add(2, 'Emulgator', 'Typischer Zusatz stark verarbeiteter Produkte. Zugelassen; mögliche Wirkungen auf die Darmflora werden erforscht und sind beim Menschen nicht abschließend geklärt.',
  '407=Carrageen|407a=Verarbeitete Eucheuma-Algen|432=Polysorbat 20|433=Polysorbat 80|435=Polysorbat 60|442=Ammoniumphosphatide|466=Carboxymethylcellulose|471=Mono- und Diglyceride|472a=Essigsäureester von Monoglyceriden|472b=Milchsäureester von Monoglyceriden|472c=Citronensäureester von Monoglyceriden|472e=Diacetylweinsäureester (DATEM)|473=Zuckerester|475=Polyglycerinester|476=Polyglycerin-Polyricinoleat|477=Propylenglycolester|481=Natriumstearoyllactylat|482=Calciumstearoyllactylat|491=Sorbitanmonostearat|492=Sorbitantristearat|322i=Lecithin');
add(2, 'Phosphat', 'Erhöht die Phosphatzufuhr. Relevant vor allem bei häufigem Verzehr und bei Nierenerkrankungen.',
  '338=Phosphorsäure|339=Natriumphosphate|340=Kaliumphosphate|341=Calciumphosphate|343=Magnesiumphosphate|450=Diphosphate|451=Triphosphate|452=Polyphosphate|541=Saures Natriumaluminiumphosphat');
add(2, 'Konservierungsstoff', 'Zugelassener Konservierungsstoff. Verlängert die Haltbarkeit; einzelne Menschen reagieren empfindlich.',
  '200=Sorbinsäure|202=Kaliumsorbat|203=Calciumsorbat|210=Benzoesäure|211=Natriumbenzoat|212=Kaliumbenzoat|213=Calciumbenzoat|242=Dimethyldicarbonat|243=Ethyllaurylarginat');
add(2, 'Schwefelverbindung', 'Konservierungsstoff und Allergen: ab 10 mg/kg kennzeichnungspflichtig, für empfindliche Menschen relevant.',
  '220=Schwefeldioxid|221=Natriumsulfit|222=Natriumhydrogensulfit|223=Natriummetabisulfit|224=Kaliummetabisulfit|226=Calciumsulfit|227=Calciumhydrogensulfit|228=Kaliumhydrogensulfit');
add(2, 'Süßungsmittel', 'Süßt ohne Zucker. Zugelassen; die WHO empfiehlt Süßstoffe nicht als langfristiges Mittel zur Gewichtskontrolle (bedingte Empfehlung, 2023).',
  '950=Acesulfam K|951=Aspartam|952=Cyclamat|954=Saccharin|955=Sucralose|957=Thaumatin|959=Neohesperidin DC|960=Steviolglycoside|960a=Steviolglycoside|960c=Steviolglycoside|961=Neotam|962=Aspartam-Acesulfam-Salz|969=Advantam');
add(2, 'Zuckeraustauschstoff', 'Mehrwertiger Alkohol mit weniger Kalorien als Zucker. Kann in größeren Mengen abführend wirken.',
  '420=Sorbit|421=Mannit|953=Isomalt|964=Polyglycitolsirup|965=Maltit|966=Lactit|967=Xylit|968=Erythrit');
add(2, 'Geschmacksverstärker', 'Zugelassen. Hinweis darauf, dass Geschmack nicht allein aus den Grundzutaten stammt.',
  '620=Glutaminsäure|621=Mononatriumglutamat|622=Monokaliumglutamat|623=Calciumdiglutamat|627=Dinatriumguanylat|631=Dinatriuminosinat|635=Dinatrium-5′-ribonucleotid|640=Glycin');
add(2, 'Farbstoff', 'Rein optischer Zusatz ohne Nährwert.',
  '120=Karmin|131=Patentblau V|132=Indigotin|133=Brillantblau FCF|142=Grün S|150b=Sulfitlaugen-Zuckerkulör|150c=Ammoniak-Zuckerkulör|150d=Ammonsulfit-Zuckerkulör|151=Brillantschwarz|155=Braun HT|161g=Canthaxanthin|127=Erythrosin');
add(2, 'Antioxidationsmittel', 'Synthetisches Antioxidationsmittel; zugelassen mit Höchstmengen.',
  '310=Propylgallat|315=Isoascorbinsäure|316=Natriumisoascorbat|319=TBHQ|320=BHA|321=BHT|385=Calciumdinatrium-EDTA');
add(3, 'Nitritpökelsalz', 'Schützt vor Botulismus, kann aber zur Bildung von Nitrosaminen beitragen. Verarbeitetes Fleisch ist von der IARC als krebserregend eingestuft (Gruppe 1); entscheidend ist die verzehrte Menge.',
  '249=Kaliumnitrit|250=Natriumnitrit|251=Natriumnitrat|252=Kaliumnitrat');
add(3, 'Azofarbstoff mit EU-Warnhinweis', 'In der EU mit dem Hinweis „Kann Aktivität und Aufmerksamkeit bei Kindern beeinträchtigen“ zu kennzeichnen.',
  '102=Tartrazin|104=Chinolingelb|110=Gelborange S|122=Azorubin|124=Cochenillerot A|129=Allurarot AC');
add(3, 'Farbstoff', 'In der EU als Lebensmittelzusatz seit 2022 nicht mehr zugelassen. Der Datensatz ist möglicherweise veraltet.', '171=Titandioxid');

export function additive(e) {
  const k = String(e).toLowerCase().replace(/^en:/, '').replace(/^e/, '');
  if (A[k]) return A[k];
  const base = k.replace(/(i|v|x)+$/, '');
  if (A[base]) return { ...A[base], e: k };
  const num = k.replace(/[a-z]+$/, '');
  if (A[num]) return { ...A[num], e: k };
  return { e: k, n: 'Zusatzstoff E ' + k, level: 1, kind: 'Zusatzstoff', why: 'Zugelassener Zusatzstoff, für den hier keine eigene Einordnung hinterlegt ist.' };
}
export const allAdditives = () => Object.values(A);
