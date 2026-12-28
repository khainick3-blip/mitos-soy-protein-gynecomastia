// node diam.mjs keluar.png skala t1 t2 ...
import { createCanvas, W, H } from './src/lib.mjs'; import { lukis } from './src/filem.mjs'; import fs from 'fs';
const [, , o, s, ...T] = process.argv, k = +s, n = T.length, cols = Math.min(n, 8), rows = Math.ceil(n / cols), w = Math.round(W * k), h = Math.round(H * k), S = createCanvas(w * cols, h * rows), x = S.getContext('2d');
T.forEach((t, i) => { const c = createCanvas(W, H); lukis(c.getContext('2d'), +t); x.drawImage(c, (i % cols) * w, Math.floor(i / cols) * h, w, h); }); fs.writeFileSync(o, S.toBuffer('image/png'));
