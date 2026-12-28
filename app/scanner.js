// Barcode-Erkennung: natives BarcodeDetector, sonst ZXing (läuft auch in Safari auf dem iPhone). Bilder verlassen das Gerät nie.
let zx;
const loadZX = () => zx ||= new Promise((ok, no) => { if (self.ZXing) return ok(self.ZXing); const s = document.createElement('script'); s.src = new URL('./vendor/zxing.min.js', import.meta.url); s.onload = () => ok(self.ZXing); s.onerror = () => { zx = null; no(new Error('zxing')); }; document.head.append(s); });
export const valid = c => { if (!/^(\d{8}|\d{12,14})$/.test(c)) return false; const d = [...c].map(Number), k = d.pop(); return (10 - d.reverse().reduce((s, x, i) => s + x * (i % 2 ? 1 : 3), 0) % 10) % 10 === k; };

async function reader() {
  if ('BarcodeDetector' in self) { try { const f = await BarcodeDetector.getSupportedFormats(); if (f.includes('ean_13')) { const d = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'].filter(x => f.includes(x)) }); return async cv => (await d.detect(cv)).map(x => x.rawValue)[0]; } } catch { /* weiter mit ZXing */ } }
  const Z = await loadZX(), H = new Map([[Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A, Z.BarcodeFormat.UPC_E]], [Z.DecodeHintType.TRY_HARDER, true]]);
  const R = new Z.MultiFormatReader(); R.setHints(H);
  return async cv => { try { return R.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(cv)))).getText(); } catch { return null; } };
}
const canvas = () => document.createElement('canvas');

export async function start(video, onCode) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
  let on = true, last = null; const stop = () => { on = false; stream.getTracks().forEach(t => t.stop()); video.srcObject = null; };
  video.srcObject = stream; video.setAttribute('playsinline', ''); video.muted = true;
  try { await video.play(); const read = await reader(), cv = canvas(), g = cv.getContext('2d', { willReadFrequently: true });
    (async () => { let n = 0; while (on) { const w = video.videoWidth, h = video.videoHeight; if (w) { // mittlerer Streifen, jeder dritte Versuch ganzes Bild
          const all = n++ % 3 === 2, sw = all ? w : w * 0.86, sh = all ? h : h * 0.42, k = Math.min(1, 1100 / sw); cv.width = sw * k; cv.height = sh * k; g.drawImage(video, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, cv.width, cv.height);
          const c = await read(cv); if (c && valid(c)) { if (c === last) { stop(); onCode(c); return; } last = c; } }
        await new Promise(r => setTimeout(r, 90)); } })();
  } catch (e) { stop(); throw e; }
  const track = stream.getVideoTracks()[0];
  return { stop, torch: track.getCapabilities?.().torch ? v => track.applyConstraints({ advanced: [{ torch: v }] }) : null };
}
export async function fromFile(file) {
  const url = URL.createObjectURL(file);
  try {
    const im = new Image(); im.src = url; await im.decode(); const read = await reader();
    for (const [size, rot, crop] of [[1400, 0, 1], [1000, 0, 1], [1400, 90, 1], [1600, 0, 0.6], [700, 0, 1], [1600, 90, 0.6]]) {
      const w = im.naturalWidth * crop, h = im.naturalHeight * crop, k = Math.min(1.5, size / Math.max(w, h)), cv = canvas(), W = w * k, H = h * k; cv.width = rot ? H : W; cv.height = rot ? W : H;
      const g = cv.getContext('2d', { willReadFrequently: true }); if (rot) { g.translate(cv.width, 0); g.rotate(Math.PI / 2); }
      g.drawImage(im, (im.naturalWidth - w) / 2, (im.naturalHeight - h) / 2, w, h, 0, 0, W, H); const c = await read(cv); if (c && valid(c)) return c;
    }
    return null;
  } finally { URL.revokeObjectURL(url); }
}
