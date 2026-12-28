#!/usr/bin/env bash
# Aktualisiert die komplette Produktdatenbank aus dem täglichen Open-Food-Facts-Export.
# Aufruf: pipeline/run.sh [Arbeitsordner] – braucht Node ≥ 20, Python ≥ 3.10 (pip install orjson pillow)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; WORK="${1:-$ROOT/.work}"; IMAGES="${IMAGES:-5000}"
URL="${OFF_EXPORT:-https://openfoodfacts-ds.s3.eu-west-3.amazonaws.com/openfoodfacts-products.jsonl.gz}"
mkdir -p "$WORK"
if [ ! -s "$WORK/de.jsonl.gz" ] || [ -z "${REUSE:-}" ]; then
  # Direkt durchreichen: der Export (rund 14 GB) muss nicht auf die Platte passen
  curl -sS --fail --retry 3 "$URL" | gzip -dc | grep -a '"en:germany"' | python3 "$ROOT/pipeline/extract.py" "$WORK/de.jsonl.gz"
fi
node "$ROOT/pipeline/build.mjs" "$WORK/de.jsonl.gz" "$WORK/out"
node "$ROOT/pipeline/select.mjs" "$WORK/out/all.jsonl" "$WORK/out" "$IMAGES"
python3 "$ROOT/pipeline/images.py" "$WORK/out/images.json" "$WORK/imgcache" "$WORK/out/img" "$WORK/out/imgindex.json"
node "$ROOT/pipeline/finalize.mjs" "$WORK/out" "$ROOT/app"
python3 "$ROOT/pipeline/preise.py" "$ROOT/app" || echo "Preise nicht erreichbar, vorhandene bleiben" >&2
node "$ROOT/pipeline/richtwerte.mjs" "$ROOT/app"
