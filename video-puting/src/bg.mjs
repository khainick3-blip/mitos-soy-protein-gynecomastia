import { C, H, P, PI, TAU, W, alpha, at, bez, clamp, createCanvas, ease, ell, fill, ink, lerp, osc, partial, poly, pr, rng, rr, seg, shade, smoothPts, stroke, text, title } from './lib.mjs';

const cache = new Map();
export function cached(key, f, w = W, h = H) { if (!cache.has(key)) { const c = createCanvas(w, h); f(c.getContext('2d')); cache.set(key, c); } return cache.get(key); }
export const cam = (ctx, z, cx, cy, f, dx = 0, dy = 0) => { if (dx || dy) z = Math.max(z, 1.03); if (z >= 1) { cx = clamp(cx, W / 2 / z, W - W / 2 / z); cy = clamp(cy, H / 2 / z, H - H / 2 / z); } ctx.save(); ctx.translate(W / 2 + dx, H / 2 + dy); ctx.scale(z, z); ctx.translate(-cx, -cy); f(ctx); ctx.restore(); };
export const iris = (ctx, k, cx, cy, f, ring = C.ink) => { if (k <= 0) return; const R = k * 1500; ctx.save(); ctx.clip(ell(cx, cy, R)); f(ctx); ctx.restore(); if (k < 1) stroke(ctx, ell(cx, cy, R), ring, 16); };

// ---------- pejabat kerajaan gaya lama, di dalam dada Amir
const FL = 1165;
function officeStatic(x) {
  fill(x, rr(0, 0, W, 860, 0), C.mint); shade(x, rr(0, 0, W, 860, 0), 0, 0, W, 860, { a: .28, color: C.greenD, len: .55 });
  fill(x, rr(0, 850, W, FL - 850, 0), C.green); shade(x, rr(0, 850, W, FL - 850, 0), 0, 850, W, FL - 850, { ang: PI, a: .4, color: C.greenD }); fill(x, rr(0, 838, W, 20, 0), C.paper); seg(x, 0, 838, W, 838, C.ink, 6); seg(x, 0, 858, W, 858, C.ink, 6);
  // lantai terazo
  fill(x, rr(0, FL, W, H - FL, 0), C.floor); const r = rng(5); for (let i = 0; i < 520; i++) { const y = FL + 20 + Math.pow(r(), .8) * (H - FL), k = .4 + (y - FL) / 700, X = r() * W; const p = poly(Array.from({ length: 4 }, (_, j) => { const a = j / 4 * TAU + r(), q = (5 + r() * 11) * k; return [X + Math.cos(a) * q, y + Math.sin(a) * q * .55]; })); fill(x, p, [C.paper, C.floorD, C.green, C.putL, C.steel][i % 5], .75); }
  shade(x, rr(0, FL, W, H - FL, 0), 0, FL, W, H - FL, { ang: PI, a: .4, color: '#6B5A3C', len: .8 }); fill(x, rr(0, FL - 26, W, 28, 0), C.greenD); seg(x, 0, FL + 2, W, FL + 2, C.ink, 7); seg(x, 0, FL - 27, W, FL - 27, C.ink, 5);
  // tingkap nako
  at(x, 60, 330, 1, 0, c => { const f = rr(0, 0, 300, 400, 6); ink(c, f, C.paper, { w: 7 }); const g = rr(22, 22, 256, 356, 2); fill(c, g, '#CFE9EC'); c.save(); c.clip(g); fill(c, ell(214, 84, 40), C.moon); for (const [X, Y, s] of [[70, 390, 1], [190, 410, .8]]) at(c, X, Y, s, 0, q => { stroke(q, P(k => { k.moveTo(0, 0); k.quadraticCurveTo(-14, -90, 12, -190); }), C.shellD, 13); for (const a of [-2.7, -2.1, -1.4, -.7, -.1]) stroke(q, P(k => { k.moveTo(12, -190); k.quadraticCurveTo(12 + Math.cos(a) * 60, -190 + Math.sin(a) * 60, 12 + Math.cos(a) * 104, -170 + Math.sin(a) * 62); }), C.shell, 14); }); c.restore(); for (let i = 0; i < 7; i++) { const s = rr(18, 34 + i * 50, 264, 26, 4); fill(c, s, '#E8F6F5', .72); stroke(c, s, C.ink, 5); } stroke(c, g, C.ink, 6); seg(c, 150, 22, 150, 378, C.ink, 7); const sill = rr(-14, 396, 328, 24, 4); fill(c, sill, C.paperD); stroke(c, sill, C.ink, 6); });
  // kalendar kuda
  at(x, 772, 322, 1, .02, c => { const b = rr(0, 0, 226, 300, 4); fill(c, rr(8, 9, 226, 300, 4), C.ink, .25); fill(c, b, C.paper); fill(c, rr(0, 0, 226, 84, 4), C.red); stroke(c, b, C.ink, 6); seg(c, 0, 84, 226, 84, C.ink, 5); stroke(c, P(q => { q.moveTo(88, 62); q.bezierCurveTo(70, 8, 156, 8, 138, 62); }), C.paper, 13); for (const [X, Y] of [[89, 40], [97, 26], [129, 26], [137, 40]]) fill(c, ell(X, Y, 2.6), C.red); let n = 1; for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) { if ((!j && i < 2) || n > 31) continue; text(c, String(n++), 22 + i * 30.5, 122 + j * 39, { font: 'Form', size: 22, color: i === 0 ? C.red : C.ink }); } seg(c, 113, -14, 113, 6, C.ink, 7); });
  // piagam pelanggan
  at(x, 430, 520, 1, -.02, c => { const b = rr(0, 0, 230, 176, 3); fill(c, rr(8, 9, 230, 176, 3), C.ink, .25); fill(c, b, '#8A5A33'); stroke(c, b, C.ink, 6); const p = rr(17, 17, 196, 142, 0); fill(c, p, C.paper); stroke(c, p, C.ink, 4); text(c, 'PIAGAM', 115, 50, { font: 'Form', size: 26 }); text(c, 'PELANGGAN', 115, 76, { font: 'Form', size: 26 }); for (const k of [0, 1, 2]) seg(c, 40 + k * 8, 98 + k * 20, 190 - k * 8, 98 + k * 20, C.ink, 4, { a: .45 }); });
  // kabinet fail
  at(x, 806, 690, 1, 0, c => { const b = rr(0, 0, 226, FL - 690 + 22, 6); ink(c, b, C.steel, { w: 7 }); shade(c, b, 0, 0, 226, 500, { ang: PI / 2, a: .4, color: C.inkS, len: .8 }); ['DADA', 'PERUT', 'PUSAT'].forEach((s, i) => { const d = rr(18, 20 + i * 156, 190, 138, 4); fill(c, d, '#A3AFB6'); stroke(c, d, C.ink, 6); const l = rr(52, 40 + i * 156, 122, 40, 3); fill(c, l, C.paper); stroke(c, l, C.ink, 4); text(c, s, 113, 69 + i * 156, { font: 'Form', size: 26 }); stroke(c, P(q => { q.moveTo(82, 108 + i * 156); q.lineTo(82, 122 + i * 156); q.lineTo(144, 122 + i * 156); q.lineTo(144, 108 + i * 156); }), C.ink, 7); });[[C.manila, 0], [C.pink, 24], [C.manilaD, 44]].forEach(([col, dy], i) => { const f = rr(20 + i * 9, -26 - dy, 172, 24, 3); fill(c, f, col); stroke(c, f, C.ink, 5); }); });
}
export const FLOOR = 1290;
function deskStatic(x) {
  x.translate(0, -1600); const y = 1716; fill(x, rr(-20, y + 10, W + 40, 260, 0), C.ink, .3); const d = rr(-20, y, W + 40, 260, 0); fill(x, d, '#8A5A33'); for (let i = 0; i < 9; i++) stroke(x, P(q => { q.moveTo(-20, y + 34 + i * 24); q.bezierCurveTo(300, y + 20 + i * 27, 700, y + 52 + i * 21, W + 20, y + 30 + i * 25); }), '#74481F', 4, { a: .5 }); shade(x, d, -20, y, W + 40, 260, { ang: PI, a: .45, color: C.ink }); seg(x, -20, y, W + 20, y, C.ink, 8); seg(x, -20, y + 16, W + 20, y + 16, '#A97645', 7);
  // timbunan fail
  [[C.manila, 0], [C.pink, 1], ['#9CC5DB', 2], [C.manilaD, 3]].forEach(([c, i]) => { const f = rr(52 + (i % 2) * 16, 1786 - i * 30, 300, 27, 4); fill(x, f, c); shade(x, f, 52, 1786 - i * 30, 330, 27, { ang: PI, a: .3, color: C.ink }); stroke(x, f, C.ink, 6); const l = rr(92 + (i % 2) * 16, 1791 - i * 30, 74, 17, 2); fill(x, l, C.paper); });
  // cawan kopi
  at(x, 842, 1774, 1, 0, c => { const s = ell(0, 52, 128, 23); ink(c, s, C.paper, { w: 6 }); const h = P(q => { q.moveTo(66, -22); q.bezierCurveTo(130, -34, 124, 38, 56, 28); }); stroke(c, h, C.ink, 30); stroke(c, h, C.paper, 16); const b = P(q => { q.moveTo(-82, -50); q.bezierCurveTo(-80, 20, -56, 50, -34, 52); q.lineTo(34, 52); q.bezierCurveTo(56, 50, 80, 20, 82, -50); q.closePath(); }); fill(c, b, C.paper); shade(c, b, -82, -50, 164, 104, { ang: PI, a: .3, color: C.ink }); stroke(c, b, C.ink, 6); for (const [X, Y] of [[-34, -8], [30, -4], [0, 22]]) { for (let k = 0; k < 5; k++) fill(c, ell(X + Math.cos(k / 5 * TAU) * 9, Y + Math.sin(k / 5 * TAU) * 9, 6), C.green); fill(c, ell(X, Y, 5), C.manila); } const t = ell(0, -50, 82, 19); fill(c, t, '#4A2A17'); stroke(c, t, C.ink, 6); });
  // cop getah
  at(x, 520, 1786, 1, 0, c => { limb_(c, 0, -30, 0, 14, 30); fill(c, ell(0, -46, 31, 27), '#6B3E1D'); stroke(c, ell(0, -46, 31, 27), C.ink, 6); const b = rr(-62, 12, 124, 34, 5); fill(c, b, C.redD); stroke(c, b, C.ink, 6); });
}
const limb_ = (c, a, b, d, e, w) => { seg(c, a, b, d, e, C.ink, w + 12); seg(c, a, b, d, e, '#6B3E1D', w); };
export function desk(ctx, t, k = 1) { if (k <= 0) return; const y = 1600 + (1 - k) * 340; ctx.drawImage(cached('desk', deskStatic, W, 420), 0, y); for (const d of [-1, 0, 1]) { const u = (t * .32 + d * .33 + 1) % 1; stroke(ctx, P(q => { const X = 842 + d * 30, Y = y + 112 - u * 90; q.moveTo(X, Y); q.bezierCurveTo(X - 14, Y - 18, X + 14, Y - 34, X, Y - 52); }), C.paper, 7, { a: .55 * Math.sin(u * PI) }); } }
export function office(ctx, t, { fan = true, clock = 0 } = {}) {
  ctx.drawImage(cached('office', officeStatic), 0, 0); desk(ctx, t);
  // jam dinding
  at(ctx, 546, 400, 1, 0, c => { fill(c, ell(6, 7, 72), C.ink, .25); const f = ell(0, 0, 70); fill(c, f, C.paper); stroke(c, f, C.ink, 9); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; seg(c, Math.cos(a) * 54, Math.sin(a) * 54, Math.cos(a) * 60, Math.sin(a) * 60, C.ink, i % 3 ? 3 : 7); } const m = clock || t * .02; seg(c, 0, 0, Math.sin(m * TAU) * 46, -Math.cos(m * TAU) * 46, C.ink, 6); seg(c, 0, 0, Math.sin(m * TAU / 12 + 4) * 30, -Math.cos(m * TAU / 12 + 4) * 30, C.ink, 9); const s = Math.floor(t * 2) / 60 * TAU; seg(c, 0, 0, Math.sin(s) * 50, -Math.cos(s) * 50, C.red, 3); fill(c, ell(0, 0, 7), C.red); });
  if (fan) at(ctx, 540, 0, 1, 0, c => { seg(c, 0, -10, 0, 150, C.ink, 16); seg(c, 0, -10, 0, 150, C.paper, 7); for (let i = 0; i < 3; i++) { const a = t * 5.2 + i * TAU / 3, l = Math.cos(a) * 330, d = Math.sin(a); const p = poly([[0, 158], [l * .25, 158 + d * 9 - 11], [l, 158 + d * 22 - 13], [l, 158 + d * 22 + 13], [l * .25, 158 + d * 9 + 11]]); fill(c, p, '#8A5A33'); stroke(c, p, C.ink, 6); } const h = ell(0, 158, 46, 26); fill(c, h, C.paper); stroke(c, h, C.ink, 7); });
}

// ---------- bilik air: Amir di cermin
function bathStatic(x) {
  fill(x, rr(0, 0, W, H, 0), '#7DB6A0'); for (let j = 0; j < 17; j++) for (let i = 0; i < 10; i++) fill(x, rr(i * 118 - 40 + 4, j * 118 - 30 + 4, 110, 110, 7), (i * 7 + j * 3) % 11 === 0 ? '#9CCDB6' : '#8CC2AB');
  shade(x, rr(0, 0, W, H, 0), 0, 0, W, H, { a: .35, color: C.greenD, len: .5 }); shade(x, rr(0, 0, W, H, 0), 0, 0, W, H, { ang: PI, a: .3, color: C.greenD, len: .4 });
  const m = P(q => { q.moveTo(96, 1980); q.lineTo(96, 900); q.bezierCurveTo(96, 420, 984, 420, 984, 900); q.lineTo(984, 1980); q.closePath(); });
  fill(x, P(q => { q.moveTo(110, 1990); q.lineTo(110, 914); q.bezierCurveTo(110, 434, 1000, 434, 1000, 914); q.lineTo(1000, 1990); q.closePath(); }), C.ink, .25);
  fill(x, m, '#D5EBE0'); shade(x, m, 96, 540, 888, 1400, { ang: PI * .8, a: .35, color: C.mintD, len: .8 }); x.save(); x.clip(m); for (const [X, w] of [[250, 90], [390, 34]]) fill(x, poly([[X, 1980], [X + w, 1980], [X + w + 620, 500], [X + 620, 500]]), C.white, .32); x.restore(); stroke(x, m, C.ink, 40); stroke(x, m, C.manila, 25);
}
export const bath = ctx => ctx.drawImage(cached('bath', bathStatic), 0, 0);
export function cicak(ctx, x, y, s, rot, t) { at(ctx, x, y, s, rot, c => { const w = osc(t, .8) * 10; const tail = P(q => { q.moveTo(0, 40); q.bezierCurveTo(w, 80, -w * 2, 110, w * 2, 150); }); stroke(c, tail, C.ink, 20); stroke(c, tail, '#D8C39A', 10); for (const [a, b] of [[-1, -18], [1, -18], [-1, 30], [1, 30]]) { const p = P(q => { q.moveTo(0, b); q.lineTo(a * 34, b + (b < 0 ? -14 : 14)); q.lineTo(a * 40, b + (b < 0 ? -32 : 30)); }); stroke(c, p, C.ink, 15); stroke(c, p, '#D8C39A', 6); } const b = ell(0, 6, 20, 46); fill(c, b, '#D8C39A'); stroke(c, b, C.ink, 5); const h = ell(0, -52, 21, 25); fill(c, h, '#D8C39A'); stroke(c, h, C.ink, 5); for (const d of [-1, 1]) { fill(c, ell(d * 12, -58, 6), C.ink); } }); }

// ---------- pelan biru
function blueStatic(x) {
  fill(x, rr(0, 0, W, H, 0), C.blue); shade(x, rr(0, 0, W, H, 0), 0, 0, W, H, { a: .5, color: C.blueD, len: .55 }); shade(x, rr(0, 0, W, H, 0), 0, 0, W, H, { ang: PI, a: .5, color: C.blueD, len: .5 });
  for (let i = 0; i <= W; i += 45) seg(x, i, 0, i, H, C.line, i % 225 ? 1.2 : 2.4, { a: i % 225 ? .13 : .22 }); for (let j = 0; j <= H; j += 45) seg(x, 0, j, W, j, C.line, j % 225 ? 1.2 : 2.4, { a: j % 225 ? .13 : .22 });
  const tb = [['PROJEK', 'BADAN MANUSIA'], ['PELAN', 'SATU UNTUK SEMUA'], ['LUKISAN', 'NO. 01'], ['SKALA', '10 : 1']]; tb.forEach(([k, v], i) => { const X = i % 2 ? 560 : 70, Y = 1690 + Math.floor(i / 2) * 84, w = 450; stroke(x, rr(X, Y, w, 84, 0), C.line, 3, { a: .5 }); text(x, k, X + 18, Y + 30, { font: 'Form', size: 22, align: 'left', color: C.line, a: .6 }); text(x, v, X + 18, Y + 66, { font: 'Form', size: 34, align: 'left', color: C.line, a: .85 }); });
  stroke(x, rr(34, 34, W - 68, H - 68, 0), C.line, 4, { a: .55 }); stroke(x, rr(46, 46, W - 92, H - 92, 0), C.line, 2, { a: .4 });
}
export const blueprint = ctx => ctx.drawImage(cached('blue', blueStatic), 0, 0);

// embrio lengkung (paparan sisi), dilukis garis putih. k = kemajuan lukisan
export const EMB = [[122, -152], [74, -196], [8, -207], [-50, -186], [-84, -138], [-90, -84], [-112, -30], [-131, 34], [-125, 104], [-84, 160], [-20, 187], [44, 182], [92, 162], [118, 130], [104, 104], [66, 104], [36, 92], [26, 58], [34, 26], [60, 6], [98, -6], [126, -26], [137, -54], [149, -78], [138, -108]];
let embDense; const dense = () => embDense ??= (() => { const o = [], n = EMB.length; for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map(k => EMB[(i + k + n) % n]); for (let j = 0; j < 12; j++) { const t = j / 12, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); } } o.push(o[0]); return o; })();
export function embryo(ctx, x, y, s, { k = 1, col = C.line, w = 7, body = .16, rot = 0, blink = 0, beat = 0 } = {}) {
  at(ctx, x, y, s, rot, c => {
    const pts = dense(), full = poly(pts); fill(c, full, col, body * k); stroke(c, poly(partial(pts, k), false), col, w); if (k < .7) return; const a = clamp((k - .7) / .3);
    alpha(c, a, q => { for (let i = 0; i < 8; i++) { const p = pts[64 + i * 8], n = pts[65 + i * 8], L = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1, nx = -(n[1] - p[1]) / L, ny = (n[0] - p[0]) / L, sg = nx * (0 - p[0]) + ny * (0 - p[1]) > 0 ? 1 : -1; seg(q, p[0] + nx * sg * 11, p[1] + ny * sg * 11, p[0] + nx * sg * 28, p[1] + ny * sg * 28, col, w * .6, { a: .7 }); }
      if (blink > .8) stroke(q, P(z => { z.moveTo(74, -92); z.quadraticCurveTo(92, -80, 110, -92); }), col, w * .85); else { fill(q, ell(93, -92, 13, 15), col); fill(q, ell(97, -97, 4.5), C.blue); }
      stroke(q, P(z => { z.moveTo(112, -36); z.quadraticCurveTo(121, -34, 127, -42); }), col, w * .7); fill(q, ell(66, -56, 15, 10), C.pink, .55); stroke(q, P(z => { z.moveTo(-8, -96); z.bezierCurveTo(-28, -110, -34, -74, -14, -70); }), col, w * .75);
      stroke(q, P(z => { z.moveTo(-44, 96); z.quadraticCurveTo(-8, 74, 34, 94); }), col, w * .8);
      const arm = P(z => { z.moveTo(-34, 14); z.bezierCurveTo(-20, 0, 30, 14, 62, 24); z.bezierCurveTo(98, 30, 96, 64, 64, 62); z.bezierCurveTo(30, 62, -20, 58, -36, 42); z.bezierCurveTo(-42, 32, -42, 22, -34, 14); z.closePath(); }); fill(q, arm, '#3B66B4'); stroke(q, arm, col, w * .85); for (const k of [0, 1]) seg(q, 74 + k * 2, 38 + k * 10, 86 + k, 40 + k * 11, col, w * .5);
      const hb = 1.25 + beat * .4; at(q, -52, -8, hb, 0, z => { const h = P(v => { v.moveTo(0, 12); v.bezierCurveTo(-22, -4, -10, -20, 0, -8); v.bezierCurveTo(10, -20, 22, -4, 0, 12); }); fill(z, h, C.pink); }); });
  });
}
// pelan badan paparan depan; asal di tengah dada
export const ARMPIT = [122, -96], GROIN = [46, 206], SITE = [96, -34];
export const milk = d => bez([d * ARMPIT[0], ARMPIT[1]], [d * 104, -28], [d * 84, 90], [d * GROIN[0], GROIN[1]]);
export const BODY = P(q => {
  q.moveTo(-58, -206); q.quadraticCurveTo(-130, -206, -176, -164); q.lineTo(-300, -20); q.bezierCurveTo(-338, 28, -286, 74, -246, 36); q.lineTo(-128, -84); q.bezierCurveTo(-116, 0, -126, 80, -136, 190); q.lineTo(-156, 372); q.bezierCurveTo(-160, 440, -74, 446, -66, 388); q.lineTo(-22, 226); q.quadraticCurveTo(0, 212, 22, 226); q.lineTo(66, 388); q.bezierCurveTo(74, 446, 160, 440, 156, 372); q.lineTo(136, 190); q.bezierCurveTo(126, 80, 116, 0, 128, -84); q.lineTo(246, 36); q.bezierCurveTo(286, 74, 338, 28, 300, -20); q.lineTo(176, -164); q.quadraticCurveTo(130, -206, 58, -206); q.closePath();
});
export function plan(ctx, x, y, s, { a = 1, col = C.line, w = 7, body = .13, face = true, blink = 0, look = [0, 0], dash } = {}) {
  at(ctx, x, y, s, 0, c => alpha(c, a, q => { fill(q, BODY, col, body); stroke(q, BODY, col, w, { dash }); const h = ell(0, -334, 142, 138); fill(q, h, C.blue); fill(q, h, col, body); stroke(q, h, col, w, { dash }); if (face) { for (const d of [-1, 1]) { if (blink > .8) seg(q, d * 48 - 14, -330, d * 48 + 14, -330, col, w * .8); else fill(q, ell(d * 48 + look[0] * 6, -330 + look[1] * 6, 11, 14), col); } stroke(q, P(z => { z.moveTo(-20, -284); z.quadraticCurveTo(0, -268, 20, -284); }), col, w * .8); } stroke(q, P(z => { z.moveTo(-9, 84); z.quadraticCurveTo(0, 96, 9, 84); }), col, w * .7); }));
}
// kaunter minggu
export function weeks(ctx, v, a = 1, mark = []) {
  alpha(ctx, a, c => { const x0 = 150, x1 = 930, y = 268; seg(c, x0, y, x1, y, C.line, 5, { a: .6 }); for (let i = 4; i <= 9; i++) { const X = lerp(x0, x1, (i - 4) / 5), on = v >= i - .05; seg(c, X, y - 16, X, y + 16, C.line, on ? 8 : 4, { a: on ? 1 : .6 }); text(c, String(i), X, y + 62, { font: 'Form', size: 40, color: on ? C.moon : C.line, a: on ? 1 : .55 }); } const X = lerp(x0, x1, clamp((v - 4) / 5)); seg(c, x0, y, X, y, C.manila, 11); const p = poly([[X - 24, y - 60], [X + 24, y - 60], [X + 24, y - 32], [X, y - 10], [X - 24, y - 32]]); fill(c, p, C.manila); stroke(c, p, C.ink, 5); text(c, 'MINGGU', x0 - 4, y - 38, { font: 'Form', size: 30, color: C.line, align: v < 4.9 ? 'left' : 'left', a: v < 5 ? 0 : .9 }); });
}
