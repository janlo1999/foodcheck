"""Schritt 4: Produktfotos (Open Food Facts, CC BY-SA) laden, zuschneiden und in Pakete zu je 64 Bildern packen."""
import sys, json, io, base64, os, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageOps

BASE = 'https://openfoodfacts-images.s3.eu-west-3.amazonaws.com/data/'
src, cache, out = sys.argv[1:4]
SIZE, PACK = 260, 64
os.makedirs(cache, exist_ok=True); os.makedirs(out, exist_ok=True)

def get(url, rng=None):
    req = urllib.request.Request(url, headers={'Range': rng} if rng else {})
    for _ in range(3):
        try:
            with urllib.request.urlopen(req, timeout=25) as r: return r.read()
        except urllib.error.HTTPError: return None
        except Exception: pass
    return None

def key(c):
    c = c.zfill(13)
    return f'{c[:3]}/{c[3:6]}/{c[6:9]}/{c[9:]}/'

def one(p):
    f = p['f']; dst = f"{cache}/{p['c']}_{f.get('rev')}.webp"
    if os.path.exists(dst): return dst
    base = BASE + key(p['c']) + str(f.get('imgid'))
    raw = get(base + '.400.jpg')
    if not raw: return None
    try:
        im = ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert('RGB')
        g = f.get('generation') or {}
        a = int(float(g.get('angle') or 0)) % 360
        if a: im = im.rotate(-a, expand=True)
        x1, y1, x2, y2 = (float(g.get(k) or 0) for k in ('x1', 'y1', 'x2', 'y2'))
        if x1 >= 0 and y1 >= 0 and x2 - x1 > 5 and y2 - y1 > 5:
            s = 1.0
            if g.get('coordinates_image_size') == 'full':
                head = get(base + '.jpg', 'bytes=0-199999')
                w, h = Image.open(io.BytesIO(head)).size if head else im.size
                s = max(im.size) / max(w, h)
            box = tuple(int(v * s) for v in (x1, y1, x2, y2))
            box = (max(0, box[0]), max(0, box[1]), min(im.width, box[2]), min(im.height, box[3]))
            if box[2] - box[0] > 40 and box[3] - box[1] > 40: im = im.crop(box)
        if min(im.size) < 40: return None
        im.thumbnail((SIZE, SIZE), Image.LANCZOS)
        im.save(dst, 'WEBP', quality=72, method=4)
        return dst
    except Exception:
        return None

items = json.load(open(src))
with ThreadPoolExecutor(40) as ex: files = list(ex.map(one, items))
ok = [(p, f) for p, f in zip(items, files) if f]
ok.sort(key=lambda x: (x[0]['k'], x[0]['r']))
index, total = {}, 0
for f in os.listdir(out): os.remove(f'{out}/{f}')
for n in range(0, len(ok), PACK):
    arr = []
    for j, (p, f) in enumerate(ok[n:n + PACK]):
        arr.append(base64.b64encode(open(f, 'rb').read()).decode()); index[p['c']] = n + j + 1
    s = '[\n' + ',\n'.join(json.dumps(x) for x in arr) + '\n]'; total += len(s)
    open(f'{out}/{n // PACK}.json', 'w').write(s)
json.dump(index, open(sys.argv[4], 'w'))
print('Bilder', len(ok), 'von', len(items), 'Pakete', (len(ok) + PACK - 1) // PACK, 'MB', round(total / 1e6, 1))
