#!/usr/bin/env python3
"""Lädt in Deutschland gemeldete Produktpreise von Open Prices (ODbL) und schreibt app/data/preise.json.

Aufruf: preise.py <app-Ordner>
Übernommen werden nur Preise mit Barcode, in Euro, aus einem deutschen Markt und nicht älter als drei Jahre.
Bei Aktionen wird der reguläre Preis genommen; ist er nicht angegeben, bleibt der Aktionspreis nur, wenn kein anderer bekannt ist (Kennzeichen 2). Je Händler bleibt der neueste Preis.
"""
import datetime as dt, glob, hashlib, json, os, re, sys, time, urllib.request

app = sys.argv[1]
since = (dt.date.today() - dt.timedelta(days=1096)).isoformat()
API = 'https://prices.openfoodfacts.org/api/v1/prices?location__osm_address_country_code=DE&currency=EUR&type=PRODUCT&order_by=id&size=100&date__gte=' + since

def get(page):
    for n in range(5):
        try:
            req = urllib.request.Request(f'{API}&page={page}', headers={'User-Agent': 'FoodCheck-Pipeline/2.1'})
            with urllib.request.urlopen(req, timeout=60) as r: return json.load(r)
        except Exception as e:
            if n == 4: raise
            time.sleep(3 * (n + 1))

SHOPS = [('aldi-sued', r'aldi s[uü]e?d'), ('aldi-nord', r'aldi nord'), ('aldi', r'\baldi\b'), ('rewe', r'\brewe\b'), ('edeka', r'\bedeka\b|\be[- ]?center\b|marktkauf|nah ?& ?gut'), ('lidl', r'\blidl\b'),
         ('kaufland', r'\bkaufland\b'), ('dm', r'\bdm\b'), ('rossmann', r'\brossmann\b'), ('alnatura', r'\balnatura\b'), ('netto', r'\bnetto\b'), ('penny', r'\bpenny\b'), ('globus', r'\bglobus\b'), ('norma', r'\bnorma\b')]
def shop(loc):
    t = f"{loc.get('osm_brand') or ''} {loc.get('osm_name') or ''}".lower()
    return next((k for k, r in SHOPS if re.search(r, t)), (loc.get('osm_name') or '')[:40] if loc.get('osm_tag_key') == 'shop' else '')  # Orte ohne Markt (z. B. nur „Bayern“) nennen keinen Händler

known = {r[0] for r in json.load(open(f'{app}/data/index.json'))}
for f in glob.glob(f'{app}/data/scan/*.json'): known |= {p['c'] for p in json.load(open(f))}

raw = os.environ.get('PREISE_ROH')  # Zwischenspeicher für Tests
rows, page, pages, stat = [], 1, 1, {}
if raw and os.path.exists(raw): rows, pages = json.load(open(raw)), 0
while page <= pages:
    d = get(page); pages = d['pages']; rows += d['items']; page += 1; time.sleep(0.2)
if raw and pages: json.dump(rows, open(raw, 'w'))
def skip(why): stat[why] = stat.get(why, 0) + 1
best, sale = {}, {}
for r in rows:
    if (r.get('date') or '') < since: continue
    code = r.get('product_code') or ''
    if r.get('duplicate_of') or r.get('duplicate_of_id'): skip('doppelt'); continue
    if code not in known: code = code.zfill(13) if code.zfill(13) in known else code.lstrip('0').zfill(8)
    if code not in known: skip('Produkt nicht in FoodCheck'); continue
    price, target = r.get('price'), best
    if r.get('price_is_discounted'):
        if r.get('price_without_discount'): price = r['price_without_discount']
        else: target = sale; skip('nur Aktionspreis')
    if not price or not 0.05 <= float(price) <= 200 or not r.get('date') or r['date'] > dt.date.today().isoformat(): skip('unplausibel'); continue
    k = (code, shop(r.get('location') or {})); v = (r['date'], r['id'], round(float(price) * 100))
    if k not in target or v > target[k]: target[k] = v
out = {}
for (code, s), (date, _, cents) in best.items(): out.setdefault(code, []).append([cents, date, s])
regular = set(out)
for (code, s), (date, _, cents) in sale.items():
    if code not in regular: out.setdefault(code, []).append([cents, date, s, 2])
for l in out.values(): l.sort(key=lambda x: x[1], reverse=True); del l[6:]
if rows and len(out) < 100: sys.exit('Zu wenige Preise, alte Datei bleibt')
text = json.dumps({'stand': dt.date.today().isoformat(), 'p': dict(sorted(out.items()))}, ensure_ascii=False, separators=(',', ':'))
open(f'{app}/data/preise.json', 'w').write(text)
# Datenstand und Prüfsumme anpassen, damit Browser die neuen Preise laden
meta = json.load(open(f'{app}/data/meta.json')); meta['preise'] = dt.date.today().isoformat()
meta['v'] = meta['v'].split('-')[0] + '-' + hashlib.sha256(text.encode()).hexdigest()[:6]
json.dump(meta, open(f'{app}/data/meta.json', 'w'), ensure_ascii=False, indent=1)
print('gelesen', len(rows), 'Produkte mit Preis', len(out), 'Preise', sum(map(len, out.values())), stat)
