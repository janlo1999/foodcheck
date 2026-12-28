# FoodCheck – Iss das Bessere

Progressive Web App zum Vergleichen von Lebensmitteln im deutschen Handel. Kein Build-Schritt: Der Ordner `app/` ist die fertige App.

## Starten und veröffentlichen
- Lokal: `cd app && python3 -m http.server 8080`, dann `http://localhost:8080`
- Online: Den Inhalt von `app/` auf einen beliebigen HTTPS-Webspace legen (GitHub Pages, Netlify, Cloudflare Pages). `.github/workflows/deploy.yml` erledigt das für GitHub Pages und erneuert die Produktdaten jeden Montag.

## Aufbau
| Datei | Aufgabe |
|---|---|
| `app/score.js` | Bewertung 0–100, Gewichte je Kategorie, Begründungen, Unterschiede zwischen Produkten |
| `app/additives.js` | Einordnung der Zusatzstoffe |
| `app/catalog.js` | Kategorien, Sorten, Händler und Eigenmarken |
| `app/normalize.js` | Übersetzt Open-Food-Facts-Daten, prüft Plausibilität (Datenbank-Build und Live-Abfrage nutzen denselben Code) |
| `app/store.js` | Datenzugriff, Suche, Nutzerdaten auf dem Gerät |
| `app/scanner.js` | Barcode per Kamera oder Foto |
| `app/app.js` | Oberfläche |
| `app/sw.js` | Offline-Funktion |
| `pipeline/run.sh` | Baut die Produktdatenbank neu aus dem täglichen Open-Food-Facts-Export |

## Daten-Schnittstelle (statisches JSON, per CDN beliebig skalierbar)
- `data/index.json`: Suchindex, `data/meta.json`: Stand und Tausch-Tipps
- `data/db/<kategorie>.json`: vollständige Datensätze, `data/scan/<0–24>.json`: Barcode-Verzeichnis (letzte drei Ziffern modulo 25)
- `data/img/<n>.json`: Produktbilder (WebP, 64 je Paket)

Es gibt keinen Server mit Nutzerkonten. Favoriten, Verlauf und Unverträglichkeiten bleiben auf dem Gerät. Für native Apps lässt sich `app/` unverändert mit Capacitor verpacken.

## Lizenzen
Produktdaten: © Open Food Facts, ODbL 1.0 (auch die abgeleitete Datenbank in `app/data` steht unter ODbL). Produktfotos: Beitragende von Open Food Facts, CC BY-SA 3.0, zugeschnitten und verkleinert. Schrift Figtree: OFL. ZXing: Apache 2.0.

## Preise

`pipeline/preise.py` lädt in Deutschland gemeldete Preise der letzten drei Jahre von [Open Prices](https://prices.openfoodfacts.org) (ODbL) nach `app/data/preise.json`: je Händler der neueste reguläre Preis (Aktionspreise nur, wenn sonst keiner bekannt ist). `pipeline/richtwerte.mjs` überträgt danach Preise zwischen Barcodes desselben Produkts und berechnet für den Rest eine gekennzeichnete Preisspanne aus ähnlichen Produkten. Eigene Einträge liegen nur beim Nutzer. Preise fließen nicht in die Punkte ein.

## Geprüfte Ergänzungen

`pipeline/ergaenzungen.json` enthält Händler, klarere Namen und fehlende Zutatentexte aus FoodCheck 1.4 (Hersteller- und Händlerseiten, geprüft am 25.11.2026), je Barcode. Nährwerte kommen weiterhin aus Open Food Facts; nur fehlende Salzwerte werden ergänzt.

Allergene stammen aus den Schlagworten von Open Food Facts und zusätzlich aus dem Zutatentext. Im Zweifel wird markiert.
