import { C, W, H, ease, grain, pr, seg } from './lib.mjs';
import { captions, cite } from './captions.mjs';
import { CITES } from './script.mjs';
import { SCENES } from './scenes.mjs';
import { iris } from './bg.mjs';
// peralihan antara babak: babak lama kekal di belakang, babak baru dibuka di hadapan
const TR = { s7: ['iris', .5], s8: ['tirai', .42], s9: ['iris', .52] };
export function drawFrame(ctx, t, tm) {
  ctx.save(); ctx.globalAlpha = 1; ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H);
  const id = Object.keys(tm.scenes).find(s => t >= tm.scenes[s].t0 && t < tm.scenes[s].t1) || 's9', sc = tm.scenes[id], [how, d] = TR[id] || [];
  if (how && t < sc.t0 + d) {
    const prev = 's' + (+id[1] - 1), k = pr(t, sc.t0 - .02, sc.t0 + d, ease.io); ctx.save(); SCENES[prev](ctx, sc.t0 - .02, tm, tm.scenes[prev]); ctx.restore();
    if (how === 'iris') iris(ctx, k, W / 2, 900, c => SCENES[id](c, t, tm, sc));
    else { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H * k); ctx.clip(); SCENES[id](ctx, t, tm, sc); ctx.restore(); seg(ctx, 0, H * k, W, H * k, C.ink, 18); }
  } else SCENES[id](ctx, t, tm, sc);
  ctx.restore(); grain(ctx, .16); cite(ctx, t, tm, CITES); captions(ctx, t, tm);
}
