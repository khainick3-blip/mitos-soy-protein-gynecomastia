// node still.mjs out.png t1 t2 ...   (masa dalam saat, atau id ayat seperti n3, n3+1.2, n3:ponteng)
import fs from 'fs';
import { createCanvas, W, H } from './src/lib.mjs';
import { loadTiming } from './src/timing.mjs';
import { drawFrame } from './src/film.mjs';
const tm = loadTiming(), [out, ...a] = process.argv.slice(2);
const parse = s => { if (/^[\d.]+$/.test(s)) return +s; const m = s.match(/^([a-z]\d+)(?::([a-z0-9]+))?(?:([+-][\d.]+))?$/i); if (!m) throw new Error(s); return (m[2] ? tm.W(m[1], m[2]) : tm.T(m[1])) + (m[3] ? +m[3] : 0); };
const ts = a.map(parse), n = ts.length, full = n === 1, cols = Math.min(n, 4), s = full ? 1 : .46, w = Math.round(W * s), h = Math.round(H * s);
const sheet = createCanvas(cols * w, Math.ceil(n / cols) * h), sx = sheet.getContext('2d'); const c = createCanvas(W, H), x = c.getContext('2d');
ts.forEach((t, i) => { drawFrame(x, t, tm); sx.drawImage(c, (i % cols) * w, Math.floor(i / cols) * h, w, h); });
fs.writeFileSync(out, sheet.toBuffer('image/png'));
