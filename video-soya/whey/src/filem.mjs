import { H, K, KU, TM, W, teks } from './lib.mjs'; import { B, NOTA } from './babak.mjs'; import { sariKata } from './sarikata.mjs';
export function lukis(c, t) { c.save(); c.fillStyle = K; c.fillRect(0, 0, W, H); const b = TM.babak.find(b => t < b.tamat) || TM.babak.at(-1); c.save(); B[b.id]?.(c, t); c.restore();
  const u = (t - b.mula) / .24; if (b.id !== 'hook' && u >= 0 && u < 1) { for (const [d, col] of [[0, '#120B22'], [70, KU]]) { const x = -700 + (u + d / 2600) * 2300; c.fillStyle = col; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 900 * (1 - u) + 60, 0); c.lineTo(x + 700 * (1 - u) - 240, H); c.lineTo(x - 300, H); c.fill(); } }
  sariKata(c, t); if (NOTA[b.id]) teks(c, NOTA[b.id], W / 2, 1572, 27, { f: 'Nota', col: '#fff', o: '#000000aa', ow: 7, max: 940 }); c.restore(); }
