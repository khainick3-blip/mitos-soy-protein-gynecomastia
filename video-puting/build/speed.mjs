import { createCanvas } from '@napi-rs/canvas';
import { drawFrame } from '../src/film.mjs'; import { loadTiming } from '../src/timing.mjs';
const tm = loadTiming(), cv = createCanvas(1080, 1920), ctx = cv.getContext('2d');
for (const [n, a] of Object.entries(tm.scenes)) { const m = (a.t0 + a.t1) / 2; drawFrame(ctx, m, tm); let t0 = performance.now(), z = 0; for (let i = 0; i < 12; i++) { ctx.reset ? ctx.reset() : 0; drawFrame(ctx, m + i / 30, tm); z += cv.data().length; } console.log(n, ((performance.now() - t0) / 12).toFixed(0) + ' ms/bingkai', z / 12); }
