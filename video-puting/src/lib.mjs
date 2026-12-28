import { createCanvas, GlobalFonts, Path2D } from '@napi-rs/canvas';
import path from 'path';
import { fileURLToPath } from 'url';
export { createCanvas, Path2D };
export const W = 1080, H = 1920;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const F = path.join(root, 'node_modules/@fontsource/');
const reg = (p, w, name, st = 'normal') => GlobalFonts.registerFromPath(`${F}${p}/files/${p}-latin-${w}-${st}.woff2`, name);
reg('sansita', 800, 'Cap'); reg('sansita', 700, 'CapM'); reg('courier-prime', 700, 'Form'); reg('courier-prime', 400, 'FormR'); reg('shrikhand', 400, 'Title');

// ---------- palet
export const C = {
  mint: '#A5CDB6', mintL: '#BADBC7', mintD: '#86B79C', green: '#3F7F69', greenD: '#2C6150', floor: '#CDBE9F', floorD: '#B4A282',
  ink: '#1B2440', inkS: '#2C3860', manila: '#EFBF55', manilaD: '#D69E33', paper: '#FBF4E2', paperD: '#E9DDC0', red: '#D43D2C', redD: '#A92A1E',
  pink: '#F2A19A', put: '#B4634F', putD: '#8F4636', putL: '#CC806A', nose: '#8A4032',
  skin: '#C98E63', skinD: '#A86F48', skinL: '#DCA87F', hair: '#1E1C2C',
  blue: '#1D4C9E', blueD: '#143A7D', blueL: '#3A6EC4', line: '#D6E6FF', night: '#0F2E3A', nightD: '#0A2029', nightL: '#1C4D55', moon: '#F6E3A3',
  steel: '#8E9BA3', steelD: '#6B7982', white: '#FFFFFF', shell: '#5E7A46', shellD: '#435A32', shellL: '#7F9A5E', tort: '#A9B27A', tortD: '#87905B', tortL: '#C6CD9B',
  orange: '#EE7A34', teal: '#1F7A7A',
};

// ---------- matematik
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const TAU = Math.PI * 2, PI = Math.PI;
export const ease = {
  lin: t => t, io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out: t => 1 - Math.pow(1 - t, 3), in: t => t * t * t,
  sine: t => -(Math.cos(PI * t) - 1) / 2,
  back: t => { const c = 1.70158, d = c + 1; return 1 + d * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  backS: t => { const c = 1.1, d = c + 1; return 1 + d * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  elastic: t => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (TAU / 3)) + 1,
  bounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; },
};
export const pr = (t, a, b, e = ease.io) => { const u = clamp((t - a) / Math.max(1e-6, b - a)); return u <= 0 ? 0 : u >= 1 ? 1 : e(u); }; // tepat 0 dan 1 di hujung
export const win = (t, a, b, f = .25, g = f) => Math.min(pr(t, a, a + f, ease.sine), 1 - pr(t, b - g, b, ease.sine)); // muncul lalu hilang
export const step = (t, fps = 15) => Math.floor(t * fps + 1e-6) / fps;   // pose watak "on twos"
export const osc = (t, hz, ph = 0) => Math.sin(TAU * (hz * t) + ph);
export const rng = seed => { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ---------- tekstur bintik (kesan cetakan lama)
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const STN = 640;
const stipCache = new Map();
// jubin bintik: padat di atas (y=0), hilang di bawah
function stippleTile(color) {
  if (stipCache.has(color)) return stipCache.get(color);
  const c = createCanvas(STN, STN), x = c.getContext('2d'), im = x.createImageData(STN, STN), d = im.data, r = rng(7), [R, G, B] = hex(color);
  const n = new Float32Array(STN * STN); for (let i = 0; i < n.length; i++) n[i] = r();
  for (let y = 0; y < STN; y++) for (let X = 0; X < STN; X++) {
    // bintik ~2px: purata 2x2 supaya tidak hancur selepas mampatan video
    const x0 = X & ~1, y0 = y & ~1; const v = n[y0 * STN + x0];
    const dens = Math.pow(1 - y / STN, 1.7) * .92;
    const i = (y * STN + X) * 4; d[i] = R; d[i + 1] = G; d[i + 2] = B; d[i + 3] = v < dens ? 255 : 0;
  }
  x.putImageData(im, 0, 0); stipCache.set(color, c); return c;
}
let _grain;
export function grain(ctx, a = .10) {
  if (!_grain) {
    _grain = createCanvas(W, H); const x = _grain.getContext('2d'), im = x.createImageData(W, H), d = im.data, r = rng(99);
    for (let y = 0; y < H; y += 2) for (let X = 0; X < W; X += 2) {
      const v = r(); const g = v < .5 ? 0 : 255, al = Math.abs(v - .5) * 2; const q = al > .72 ? 70 : 14;
      for (const [a1, b1] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const i = ((y + b1) * W + X + a1) * 4; d[i] = d[i + 1] = d[i + 2] = g; d[i + 3] = q; }
    }
    x.putImageData(im, 0, 0);
  }
  ctx.save(); ctx.globalAlpha = a; ctx.drawImage(_grain, 0, 0); ctx.restore();
}

// lorek bintik dalam kawasan `p` (Path2D). ang = arah asal bayang (radian; 0 = dari atas)
export function shade(ctx, p, bx, by, bw, bh, { ang = 0, color = C.ink, a = .35, len = 1 } = {}) {
  ctx.save(); ctx.clip(p); ctx.globalAlpha *= a;
  const cx = bx + bw / 2, cy = by + bh / 2, R = Math.hypot(bw, bh);
  ctx.translate(cx, cy); ctx.rotate(ang);
  const ext = Math.abs(Math.cos(ang)) * bh + Math.abs(Math.sin(ang)) * bw;
  // lukis pada skala tekstur tetap, ulang secara melintang
  const h = ext * len; const s = 1; const tile = stippleTile(color);
  for (let X = -R / 2 - 4; X < R / 2 + 4; X += STN * s) ctx.drawImage(tile, X, -ext / 2, STN * s, h);
  ctx.restore();
}

// ---------- bentuk
export const P = f => { const p = new Path2D(); f(p); return p; };
export const rr = (x, y, w, h, r) => P(p => p.roundRect(x, y, w, h, r));
export const ell = (x, y, rx, ry = rx, rot = 0) => P(p => p.ellipse(x, y, rx, ry, rot, 0, TAU));
export const poly = (pts, close = true) => P(p => { pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); if (close) p.closePath(); });
// lengkung licin melalui titik (Catmull-Rom)
export function smoothPts(pts, close = true, k = .5) {
  return P(p => {
    const n = pts.length, g = i => close ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
    p.moveTo(...pts[0]);
    for (let i = 0; i < (close ? n : n - 1); i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2), t = k / 3 * 1;
      p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t, p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t, p2[0], p2[1]);
    }
    if (close) p.closePath();
  });
}
export const fill = (ctx, p, c, a = 1) => { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = c; ctx.fill(p); ctx.restore(); };
export const stroke = (ctx, p, c = C.ink, w = 6, { cap = 'round', dash, off = 0, a = 1 } = {}) => {
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = cap; ctx.lineJoin = 'round'; if (dash) { ctx.setLineDash(dash); ctx.lineDashOffset = off; } ctx.stroke(p); ctx.restore();
};
// isi yang tersasar sedikit daripada garisan: kesan cetakan lama
export function ink(ctx, p, c, { w = 6, off = [7, 6], line = C.ink, a = 1 } = {}) {
  ctx.save(); ctx.globalAlpha *= a; ctx.save(); ctx.translate(...off); ctx.fillStyle = c; ctx.fill(p); ctx.restore(); if (w) stroke(ctx, p, line, w); ctx.restore();
}
export const seg = (ctx, x1, y1, x2, y2, c = C.ink, w = 6, o) => stroke(ctx, P(p => { p.moveTo(x1, y1); p.lineTo(x2, y2); }), c, w, o);
export const at = (ctx, x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); if (r) ctx.rotate(r); if (Array.isArray(s)) ctx.scale(s[0], s[1]); else if (s !== 1) ctx.scale(s, s); f(ctx); ctx.restore(); };
export const alpha = (ctx, a, f) => { if (a <= .003) return; ctx.save(); ctx.globalAlpha *= clamp(a); f(ctx); ctx.restore(); };
// lukis garis secara beransur (k 0..1) melalui senarai titik
export function partial(pts, k) {
  let L = 0; const d = [0]; for (let i = 1; i < pts.length; i++) { L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); d.push(L); }
  const T = L * clamp(k), out = [pts[0]];
  for (let i = 1; i < pts.length; i++) { if (d[i] <= T) out.push(pts[i]); else { const u = (T - d[i - 1]) / Math.max(1e-6, d[i] - d[i - 1]); out.push([lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]); break; } }
  return out;
}
export const bez = (a, b, c, d, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });

// ---------- teks
export function text(ctx, s, x, y, { font = 'Cap', size = 60, color = C.ink, align = 'center', base = 'alphabetic', stroke: st, sw = 0, ls = 0, a = 1, rot = 0, max } = {}) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); if (rot) ctx.rotate(rot);
  ctx.font = `${size}px ${font}`; if (ls) ctx.letterSpacing = `${ls}px`; ctx.textAlign = align; ctx.textBaseline = base;
  if (max) { const w = ctx.measureText(s).width; if (w > max) { size *= max / w; ctx.font = `${size}px ${font}`; } }
  if (st) { ctx.strokeStyle = st; ctx.lineWidth = sw; ctx.lineJoin = 'round'; ctx.strokeText(s, 0, 0); }
  ctx.fillStyle = color; ctx.fillText(s, 0, 0); ctx.restore();
}
export const measure = (ctx, s, font, size, ls = 0) => { ctx.save(); ctx.font = `${size}px ${font}`; if (ls) ctx.letterSpacing = `${ls}px`; const w = ctx.measureText(s).width; ctx.restore(); return w; };
// tajuk retro dengan bayang tebal
export function title(ctx, s, x, y, size, { color = C.paper, sh = C.ink, d = 9, rot = 0, align = 'center', k = 1, max } = {}) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.font = `${size}px Title`; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  if (max) { const w = ctx.measureText(s).width; if (w > max) { size *= max / w; ctx.font = `${size}px Title`; } }
  ctx.lineJoin = 'round'; ctx.strokeStyle = sh; ctx.fillStyle = sh; ctx.lineWidth = size * .13;
  for (let i = d; i >= 0; i -= 1.5) { ctx.strokeText(s, i, i); }
  ctx.fillStyle = color; ctx.fillText(s, 0, 0); ctx.restore();
}
