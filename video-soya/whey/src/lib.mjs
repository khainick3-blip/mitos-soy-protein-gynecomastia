import { createCanvas, GlobalFonts, Path2D, loadImage } from '@napi-rs/canvas';
import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
export { createCanvas, Path2D, loadImage };
export const W = 1080, H = 1920, root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const F = root + '/../node_modules/@fontsource/';
GlobalFonts.registerFromPath(F + 'bowlby-one/files/bowlby-one-latin-400-normal.woff2', 'Tajuk');
GlobalFonts.registerFromPath(F + 'bricolage-grotesque/files/bricolage-grotesque-latin-800-normal.woff2', 'Kata');
GlobalFonts.registerFromPath(F + 'bricolage-grotesque/files/bricolage-grotesque-latin-700-normal.woff2', 'Nota');
export const K = '#120B22', KU = '#FBC91B', PU = '#FFF6E0', ME = '#EE4B3A', HI = '#27A884', UN = '#7B2FD6', BI = '#2F7FE0', KULIT = '#C1814F', KULITD = '#A66A3D';
export const TM = JSON.parse(fs.readFileSync(root + '/masa.json')), BY = Object.fromEntries(TM.babak.map(b => [b.id, b]));
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
export const E = { io: t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, out: t => 1 - (1 - t) ** 3, in: t => t ** 3, lin: t => t, back: t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2, bounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; } };
export const pr = (t, a, d = .35, e = E.out) => { const u = clamp((t - a) / d); return u <= 0 ? 0 : u >= 1 ? 1 : e(u); };
export const pop = (t, a, d = .32) => pr(t, a, d, E.back);
export const kata = (id, n) => BY[id].kata[n].a;             // masa mutlak perkataan ke-n
export const P = f => { const p = new Path2D(); f(p); return p; }, rr = (x, y, w, h, r) => P(p => p.roundRect(x, y, w, h, r)), ell = (x, y, a, b = a, r = 0) => P(p => p.ellipse(x, y, a, b, r, 0, TAU));
export const poly = pts => P(p => { pts.forEach((q, i) => i ? p.lineTo(...q) : p.moveTo(...q)); p.closePath(); });
export const fill = (c, p, s) => { c.fillStyle = s; c.fill(p); }, stroke = (c, p, s = K, w = 7) => { c.strokeStyle = s; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(p); };
export const ink = (c, p, s, w = 7, o = K) => { fill(c, p, s); stroke(c, p, o, w); };
export const garis = (c, a, b, x, y, s = K, w = 7) => stroke(c, P(p => { p.moveTo(a, b); p.lineTo(x, y); }), s, w);
export const at = (c, x, y, s, r, f) => { const [a, b] = Array.isArray(s) ? s : [s, s]; if (Math.abs(a) < .004 || Math.abs(b) < .004) return; c.save(); c.translate(x, y); if (r) c.rotate(r); c.scale(a, b); f(c); c.restore(); };
export const alpha = (c, a, f) => { if (a <= .004) return; c.save(); c.globalAlpha *= clamp(a); f(c); c.restore(); };
export function teks(c, s, x, y, z, { f = 'Kata', col = PU, al = 'center', o, ow = 0, max } = {}) { c.save(); c.font = `${z}px ${f}`; if (max) { const w = c.measureText(s).width; if (w > max) { z *= max / w; c.font = `${z}px ${f}`; } } c.textAlign = al; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (o) { c.strokeStyle = o; c.lineWidth = ow; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); c.restore(); }
export const lebar = (c, s, z, f = 'Kata') => { c.save(); c.font = `${z}px ${f}`; const w = c.measureText(s).width; c.restore(); return w; };
// tajuk besar: isi cerah, garis luar tebal, bayang
export function tajuk(c, s, x, y, z, k = 1, { col = PU, rot = -.02, max = 960, bg } = {}) { if (k <= 0) return; at(c, x, y, k, rot, q => { q.font = `${z}px Tajuk`; let w = q.measureText(s).width; if (w > max) { z *= max / w; w = max; } if (bg) { const h = z * 1.5; fill(q, rr(-w / 2 - 34, -h / 2 + 12, w + 68, h, 22), K); ink(q, rr(-w / 2 - 34, -h / 2, w + 68, h, 22), bg, 8); teks(q, s, 0, 2, z, { f: 'Tajuk', col }); } else { teks(q, s, 0, 9, z, { f: 'Tajuk', col: K, o: K, ow: z * .34 }); teks(q, s, 0, 0, z, { f: 'Tajuk', col, o: K, ow: z * .3 }); } }); }
export function cop(c, s, x, y, z, k, { bg = ME, col = PU, rot = -.08 } = {}) { if (k <= 0) return; at(c, x, y, lerp(1.9, 1, k), rot, q => { q.globalAlpha *= clamp(k * 2); const w = lebar(q, s, z, 'Tajuk') + 70, h = z * 1.7; ink(q, rr(-w / 2, -h / 2, w, h, 18), bg, 9); stroke(q, rr(-w / 2 + 13, -h / 2 + 13, w - 26, h - 26, 9), col, 5); teks(q, s, 0, 3, z, { f: 'Tajuk', col }); }); }
export const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const simpan = (() => { const m = new Map(); return (k, f) => { if (!m.has(k)) { const v = createCanvas(W, H); f(v.getContext('2d')); m.set(k, v); } return m.get(k); }; })();
export const sinar = (c, x, y, n, rot, col, R = 1700) => { c.fillStyle = col; for (let i = 0; i < n; i++) { const a = rot + i / n * TAU; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); c.lineTo(x + Math.cos(a + Math.PI / n) * R, y + Math.sin(a + Math.PI / n) * R); c.fill(); } };
export const grad = (c, a, b, y0 = 0, y1 = H) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
export const cahaya = (c, x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col.slice(0, 7) + '00'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
