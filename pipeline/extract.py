"""Schritt 1: Open-Food-Facts-Export (JSONL auf stdin) auf deutsche Produkte und benötigte Felder reduzieren."""
import sys, gzip
import orjson

KEEP = ['code','lang','product_name','product_name_de','generic_name_de','brands','brands_tags','quantity','product_quantity',
        'product_quantity_unit','categories_tags','labels_tags','stores','stores_tags','allergens_tags','traces_tags','additives_tags',
        'ingredients_text','ingredients_text_de','ingredients_lc','ingredients_analysis_tags','ingredients_tags','ingredients_n',
        'unknown_ingredients_n','nova_group','nutriscore_grade','last_modified_t','last_updated_t','completeness','unique_scans_n','scans_n',
        'popularity_key','obsolete','manufacturing_places','origins','data_quality_errors_tags','countries_tags','owner','product_type',
        'packaging_old','origin_de','no_nutrition_data']
NUT = ['energy-kcal','energy-kj','fat','saturated-fat','monounsaturated-fat','polyunsaturated-fat','carbohydrates','sugars','added-sugars',
       'fiber','proteins','salt','alcohol','fruits-vegetables-legumes','omega-3-fat']

def slim(ings, depth=0):
    out = []
    for i in ings or []:
        o = [i.get('id'), i.get('text'), i.get('percent'), round(i['percent_estimate'], 1) if i.get('percent_estimate') is not None else None]
        if i.get('ingredients') and depth < 3:
            o.append(slim(i['ingredients'], depth + 1))
        out.append(o)
    return out

def main(out_path):
    n = 0
    with gzip.open(out_path, 'wb', compresslevel=1) as out:
        for line in sys.stdin.buffer:
            try:
                r = orjson.loads(line)
            except orjson.JSONDecodeError:
                continue
            if 'en:germany' not in (r.get('countries_tags') or []) or r.get('product_type', 'food') != 'food':
                continue
            if r.get('obsolete') == 'on':
                continue
            o = {k: r[k] for k in KEEP if r.get(k) not in (None, '', [], {})}
            agg = (r.get('nutrition') or {}).get('aggregated_set') or {}
            ns = agg.get('nutrients') or {}
            o['nut'] = {k: [ns[k].get('value'), ns[k].get('source') == 'estimate'] for k in NUT if k in ns}
            o['per'], o['prep'] = agg.get('per'), agg.get('preparation')
            o['ing'] = slim(r.get('ingredients'))
            front = ((r.get('images') or {}).get('selected') or {}).get('front') or {}
            o['front'] = front.get('de') or front.get(r.get('lang')) or next(iter(front.values()), None)
            o['front_lang'] = 'de' if 'de' in front else r.get('lang')
            out.write(orjson.dumps(o) + b'\n')
            n += 1
    print('deutsche Produkte:', n)

main(sys.argv[1])
