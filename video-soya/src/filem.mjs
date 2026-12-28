import { H, K, KU, TM, W, alpha, at, clamp, garis, lebar, pop, pr, teks } from './lib.mjs'; import { B, NOTA } from './babak.mjs';
const Y = 1382, SZ = 70, MAX = 900; let kum;
const ANGKA = [[/^Tahun dua ribu dua puluh satu,$/, 'Tahun 2021,']];
function bina(c) { const out = []; for (const b of TM.babak) { let cur = []; const n = () => { if (cur.length) out.push({ id: b.id, k: cur }); cur = []; }; let W0 = gabung(b.kata); W0.forEach((w, i) => { const l = cur.reduce((a, x) => a + x.w.length + 1, 0); if (cur.length && l + w.w.length > 24) n(); cur.push(w); if (/[.?!]$/.test(w.w) || (/,$/.test(w.w) && cur.length > 1)) n(); }); n(); }
  out.forEach((g, i) => { g.a = g.k[0].a - .05; const nx = out[i + 1]; g.b = Math.min(nx ? nx.k[0].a - .05 : 1e9, g.k.at(-1).b + .5); g.lw = g.k.map(x => lebar(c, x.w, SZ)); g.sp = lebar(c, ' ', SZ) * 1.1; g.tot = g.lw.reduce((a, b) => a + b, 0) + g.sp * (g.k.length - 1); g.z = Math.min(1, MAX / g.tot); }); return out; }
// nombor yang dieja untuk suara ditulis sebagai angka dalam sari kata
const PETA = [['dua ribu dua puluh satu,', '2021,'], ['empat puluh satu', '41'], ['tiga puluh lima gram.', '35 gram.'], ['Empat puluh gram', '40 gram'], ['tiga liter', '3 liter']];
function gabung(k) { let o = [...k]; for (const [a, b] of PETA) { const p = a.split(' '), q = b.split(' '); for (let i = 0; i + p.length <= o.length; i++) if (p.every((x, j) => o[i + j].w === x)) { const g = o.slice(i, i + p.length); o.splice(i, p.length, ...(q.length === 1 ? [{ w: b, a: g[0].a, b: g.at(-1).b }] : [{ w: q[0], a: g[0].a, b: g.at(-2).b }, { w: q[1], a: g.at(-1).a, b: g.at(-1).b }])); } } return o; }
export const kumpulan = c => (kum ??= bina(c));
export function lukis(c, t) { c.save(); c.fillStyle = K; c.fillRect(0, 0, W, H); const b = TM.babak.find(b => t < b.tamat) || TM.babak.at(-1); c.save(); B[b.id](c, t); c.restore();
  // sapuan pendek antara babak
  const u = (t - b.mula) / .26; if (b.id !== 'hook' && u >= 0 && u < 1) { const x = -500 + u * 2100; c.fillStyle = KU; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 900 * (1 - u) + 60, 0); c.lineTo(x + 700 * (1 - u) - 240, H); c.lineTo(x - 300, H); c.fill(); }
  const g = kumpulan(c).find(g => t >= g.a && t < g.b); if (g) at(c, W / 2, Y, g.z * (.88 + .12 * pop(t, g.a, .16)), 0, q => { for (const p of [0, 1]) { let x = -g.tot / 2; g.k.forEach((w, i) => { const on = t >= w.a - .03; if (!p) teks(q, w.w, x, 0, SZ, { al: 'left', col: K, o: K, ow: 24 }); else teks(q, w.w, x, 0, SZ, { al: 'left', col: on ? KU : '#fff' }); x += g.lw[i] + g.sp; }); } });
  if (NOTA[b.id]) teks(c, NOTA[b.id], W / 2, 1472, 27, { f: 'Nota', col: '#fff', o: '#000000aa', ow: 7, max: 940 });
  c.restore(); }
