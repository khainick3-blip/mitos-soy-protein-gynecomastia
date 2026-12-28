import { C, H, P, PI, TAU, W, alpha, at, clamp, ease, ell, fill, ink, lerp, measure, osc, poly, pr, rr, seg, shade, step, stroke, text, title, win } from './lib.mjs';
import { amir, evo, limb, put, putHead, glove } from './chars.mjs';
import { FLOOR, bath, cached, cam, cicak, iris, office } from './bg.mjs';
import { talkAt } from './timing.mjs';

export const blinkAt = (t, ph = 0) => { const u = (t + ph) % 3.4; return u < .16 ? 1 : 0; };
export const pop = (t, t0, d = .38) => pr(t, t0, t0 + d, ease.back);
// papan tanda kecil
export function sign(ctx, s, x, y, { size = 40, bg = C.manila, col = C.ink, k = 1, rot = 0, font = 'Form', pad = 26, sub, ls = 1 } = {}) {
  if (k <= .01) return; const w = Math.max(measure(ctx, s, font, size, ls), sub ? measure(ctx, sub, 'Form', size * .6) : 0) + pad * 2, h = size * (sub ? 2.05 : 1.45);
  at(ctx, x, y, k, rot, c => { fill(c, rr(-w / 2 + 6, -h / 2 + 7, w, h, 7), C.ink, .28); const b = rr(-w / 2, -h / 2, w, h, 7); fill(c, b, bg); stroke(c, b, C.ink, 6); text(c, s, 0, sub ? -h * .02 : size * .32, { font, size, color: col, ls }); if (sub) text(c, sub, 0, h * .33, { font: 'Form', size: size * .6, color: col }); });
}
export function stampMark(ctx, s, x, y, { size = 110, rot = -.12, k = 1, col = C.red, sub, bg = .86 } = {}) {
  if (k <= 0) return; const z = lerp(2.4, 1, ease.in(clamp(k))), a = clamp(k * 1.6);
  at(ctx, x, y, z, rot, c => alpha(c, a * .94, q => { const w = measure(q, s, 'Form', size, 2) + 70, h = size * (sub ? 1.85 : 1.4), b = rr(-w / 2, -h / 2, w, h, 12); fill(q, b, C.paper, bg); stroke(q, b, col, 13); stroke(q, rr(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32, 6), col, 4); text(q, s, 0, sub ? size * .14 : size * .32, { font: 'Form', size, color: col, ls: 2 }); if (sub) text(q, sub, 0, size * .62, { font: 'Form', size: size * .34, color: col, ls: 2 }); }));
}
export const shake = (t, t0, amp = 14, d = .35) => { const k = 1 - clamp((t - t0) / d); return t < t0 ? [0, 0] : [Math.sin((t - t0) * 95) * amp * k, Math.cos((t - t0) * 78) * amp * k]; };

// ===================================================== S1
export function s1(ctx, t, tm) {
  const { T, E, W: w } = tm, p = step(t);
  const tq = w('n1', 'puting'), t2 = T('n2'), tk = w('n2', 'Kiri'), tn = w('n2', 'Kanan'), to = T('n3') - .3;
  if (t < to + .55) {
    const S = 1.12, ay = 1500, L = [540 - 112 * S, ay - 300 * S + 0], R = [540 + 112 * S, L[1]];
    const z1 = pr(t, t2 - .1, t2 + .75), kK = pr(t, tk - .32, tk + .12), kN = pr(t, tn - .42, tn + .1);
    const z = lerp(lerp(1, 2.7, z1), 5.1, kK), cx = lerp(lerp(540, L[0], kK), R[0], kN), cy = lerp(lerp(960, L[1] + 40, z1), L[1] + 16, kK);
    const alive = pop(p, E('n1') + .02, .4), look = t < tq - .1 ? [0, 0] : [0, 1];
    cam(ctx, z, cx, cy, c => {
      bath(c); cicak(c, 960, 640 - pr(t, .6, 2.6) * 60, .95, -.5, p);
      amir(c, { x: 540, y: ay, s: S, t: p, look, blink: t > .5 ? blinkAt(p, 2.95) : 0, brow: t > tq ? 1 : 0, lid: t > tq - .1 ? .04 : .34, mouth: 'foam', brushT: 1 - pr(t, tq - .2, tq + .05), breathe: osc(p, .35), tilt: .02 + (t > tq ? .02 : osc(p, 2.1) * .012), faces: clamp(alive, 0, 1.15), facesLook: t > tk + .3 ? [0, 0] : [0, -.8], kiri: { talk: 0, mouth: t > tk ? 'grin' : 'smile', blink: blinkAt(p, 1.3), look: t > tk ? [0, 0] : [0, -.9] }, kanan: { mouth: 'flat', blink: blinkAt(p, .4), look: t > tn ? [0, 0] : [-.8, -.4] }, wave: 0 });
      // lambaian & tanda nama
      for (const [q, t0, nm, d] of [[L, tk, 'Kiri', -1], [R, tn, 'Kanan', 1]]) { const k = pop(t, t0 - .05); if (k > .01) title(c, nm, q[0], q[1] - 58, 22, { d: 3, k, rot: -.05 * d }); }
    });
    const ta = 1 - pr(t, t2 - .15, t2 + .25), kk = lerp(1.05, 1, pr(t, 0, .5, ease.out));
    if (ta > 0) alpha(ctx, ta, c => { title(c, 'Kenapa lelaki', 532, 322 - (1 - ta) * 80, 128, { k: kk, rot: -.035 }); title(c, 'ada puting?', 540, 470 - (1 - ta) * 80, 146, { k: kk * (t > tq ? 1 + .06 * (1 - pr(t, tq, tq + .5)) : 1), rot: -.035, color: C.manila }); });
  }
  if (t > to) iris(ctx, pr(t, to, to + .6, ease.in), 540, 960, c => s1office(c, t, tm));
}
function s1office(ctx, t, tm) {
  const { T, E, W: w } = tm, p = step(t), t3 = T('n3'), tp = w('n3', 'ponteng'), tc = w('n3', 'cuti'), t4 = T('n4'), ts = w('n4', 'siapa'), tm4 = w('n4', 'kerja');
  const out = pr(t, E('n4') + .1, E('n4') + .5);
  const bye = pr(t, E('n4') + .02, tm.scenes.s1.t1, ease.io);
  cam(ctx, lerp(1, 1.06, pr(t, t3, E('n4'), ease.lin) - bye), 540, 1000, c => {
    office(c, t);
    // mesin perakam waktu
    const pk = 1 - pr(t, t4 - .1, t4 + .35, ease.in);
    if (pk > 0) at(c, 540, 1185 + (1 - pk) * 500, 1, 0, q => { const post = rr(-20, -120, 40, 130, 4); fill(q, post, C.steelD); stroke(q, post, C.ink, 6); const ft = ell(0, 10, 78, 16); fill(q, ft, C.steelD); stroke(q, ft, C.ink, 6); const b = rr(-92, -376, 184, 268, 18); ink(q, b, C.orange, { w: 7 }); shade(q, b, -92, -376, 184, 268, { ang: PI, a: .4, color: C.redD }); const f = ell(0, -296, 56); fill(q, f, C.paper); stroke(q, f, C.ink, 7); for (let i = 0; i < 12; i += 3) seg(q, Math.cos(i / 12 * TAU) * 44, -296 + Math.sin(i / 12 * TAU) * 44, Math.cos(i / 12 * TAU) * 49, -296 + Math.sin(i / 12 * TAU) * 49, C.ink, 5); seg(q, 0, -296, -22, -318, C.ink, 7); seg(q, 0, -296, 0, -334, C.ink, 5); const sl = rr(-58, -196, 116, 18, 6); fill(q, sl, C.ink); text(q, 'HADIR', 0, -138, { font: 'Form', size: 32, color: C.paper });
      for (const [t0, X] of [[tp, -26], [tc, 26]]) { const k = pr(t, t0 - .22, t0) * (1 - pr(t, t0 + .3, t0 + .5)); if (k > 0) { q.save(); q.beginPath(); q.rect(-90, -420, 180, 232); q.clip(); const cd = rr(X - 24, -300 + k * 64, 48, 92, 4); fill(q, cd, C.paper); stroke(q, cd, C.ink, 5); for (const j of [0, 1, 2]) seg(q, X - 14, -284 + k * 64 + j * 18, X + 14, -284 + k * 64 + j * 18, C.ink, 3); q.restore(); } } });
    // kad kehadiran besar
    const ck = pr(t, w('n3', 'setia') - .1, w('n3', 'setia') + .4, ease.backS) * (1 - pr(t, t4 - .25, t4 + .15, ease.in));
    if (ck > 0) at(c, 540, lerp(-420, 520, ck), 1, -.03, q => { fill(q, rr(-322, -262, 660, 540, 8), C.ink, .28); const b = rr(-330, -270, 660, 540, 8); fill(q, b, C.manila); shade(q, b, -330, -270, 660, 540, { ang: PI, a: .28, color: C.manilaD }); stroke(q, b, C.ink, 7); fill(q, ell(0, -240, 13), C.ink); text(q, 'KAD KEHADIRAN', 0, -176, { font: 'Form', size: 50, ls: 2 }); text(q, 'Kiri & Kanan', 0, -128, { font: 'Form', size: 36, color: C.redD }); for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) { const X = -273 + i * 91, Y = -56 + j * 82, bx = rr(X - 38, Y - 34, 76, 68, 4); fill(q, bx, C.paper); stroke(q, bx, C.ink, 4); const n = j * 7 + i, tk = w('n3', 'setia') + .35 + n * .062, k = pr(t, tk, tk + .12, ease.back); if (k > 0) at(q, X, Y, k, -.1, z => { stroke(z, poly([[-19, 0], [-5, 15], [21, -17]], false), C.green, 13); }); } });
    // meja & papan jawatan
    const dk = pr(t, t4 + .1, t4 + .55, ease.backS);
    const shr = pr(t, tm4 - .15, tm4 + .12, ease.back) * (1 - bye), hop = Math.abs(Math.sin(clamp((t - t3) / .5) * PI)) * 40, lk = t > ts && t < tm4 - .1;
    const sal = pr(t, w('n3', 'paling'), w('n3', 'paling') + .2) * (1 - pr(t, tp - .5, tp - .25));
    const punchK = pr(t, tp - .45, tp - .1) * (1 - pr(t, tp + .3, tp + .6)), punchN = pr(t, tc - .45, tc - .1) * (1 - pr(t, tc + .3, tc + .6));
    const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
    put(c, { x: 262, y: FLOOR - hop, s: 1.12, who: 'kiri', look: lk ? [.9, 0] : punchK > .3 ? [.8, -.3] : [0, 0], blink: blinkAt(p, 1), brow: t > t4 ? -1 : 0, mouth: t > t4 ? (shr > .5 ? 'frown' : 'flat') : 'grin', rh: mix(mix([98, -92], [66, -330], sal), [158, -276], punchK), lh: mix([-98, -92], [-142, -196], shr), rrot: sal ? -.5 : 0, front: sal > .3 ? 'r' : '', ...(shr > .3 ? { rh: mix([98, -92], [142, -196], shr), lpose: 'open', rpose: 'open' } : {}), tilt: lk ? .06 : osc(p, .7) * .03 });
    put(c, { x: 818, y: FLOOR - hop * .8, s: 1.12, who: 'kanan', look: lk ? [-.9, 0] : punchN > .3 ? [-.8, -.3] : [0, 0], blink: blinkAt(p, 2.4), brow: t > t4 ? -1 : 0, mouth: t > t4 ? 'flat' : 'smile', lh: mix(mix([-98, -92], [-66, -330], sal), [-158, -276], punchN), rh: mix([98, -92], [142, -196], shr), front: sal > .3 ? 'l' : '', ...(shr > .3 ? { lh: mix([-98, -92], [-142, -196], shr), lpose: 'open', rpose: 'open' } : {}), tilt: lk ? -.06 : osc(p, .7, 2) * .03 });
    for (const [X, nm, ph] of [[262, 'KIRI', 0], [818, 'KANAN', .12]]) { const k = pr(t, t4 + .15 + ph, t4 + .6 + ph, ease.backS) * (1 - bye * 1.05); if (k > 0) at(c, X, 690 + (1 - k) * -700, 1, X < 540 ? -.03 : .03, q => { seg(q, -110, -900, -110, -72, C.ink, 5); seg(q, 110, -900, 110, -72, C.ink, 5); fill(q, rr(-164, -66, 344, 158, 8), C.ink, .28); const b = rr(-172, -74, 344, 158, 8); fill(q, b, C.paper); stroke(q, b, C.ink, 7); fill(q, rr(-172, -74, 344, 44, 6), C.inkS); text(q, nm, 0, -42, { font: 'Form', size: 32, color: C.paper, ls: 3 }); text(q, 'JAWATAN:', 0, 12, { font: 'Form', size: 32 }); const n = Math.min(3, Math.floor((t - w('n4', 'sebenarnya')) / .16) + 1); if (n > 0) text(q, '???'.slice(0, n), 0, 68, { font: 'Form', size: 58, color: C.red, ls: 6 }); }); }
  });
}

// ===================================================== S2
const EVX = 770;
export function s2(ctx, t, tm, sc) {
  const { T, E, W: w } = tm, p = step(t), t5 = T('n5'), tv = w('n5', 'Evolusi'), t6 = T('n6'), tmz = w('n6', 'membazir'), tb = w('n6', 'buang'), tf = w('n6', 'Ikan'), te = T('e1');
  const inn = pr(t, sc.t0 + .1, tv + .1, ease.lin), walking = t < tv + .1; const thud = walking ? Math.pow(Math.abs(Math.sin(t * 5.2)), 14) * 7 : 0;
  const bye = pr(t, E('e1') + .01, sc.t1, ease.io), mag = pr(t, te - .1, te + .4) * (1 - bye), sci = pr(t, t6 - .1, t6 + .2) * (1 - pr(t, tf - .1, tf)), snipT = t > tb - .12 && t < tb + .1 ? 1 : t > tb - .45 && t < tb - .12 ? 0 : .55 + .45 * osc(p, 1.6);
  const cave = pr(t, tf - .3, tf + .2, ease.in) * (1 - pr(t, te - .42, te - .02, ease.out));
  const leanz = pr(t, w('e1', 'Kamu') - .15, w('e1', 'Kamu') + .4) * (1 - bye);
  if (cave < 1) cam(ctx, 1 + .05 * mag, 540, 1000, c => {
    c.translate(0, thud); office(c, t);
    const scared = t > sc.t0 + .3;
    const sh = scared && t < tv + 1 ? osc(p, 7) * 4 : 0;
    put(c, { x: lerp(262, 178, inn) + sh, y: FLOOR, s: lerp(1.12, .98, inn), who: 'kiri', look: [.9, -.35], blink: blinkAt(p, 1), brow: -1, mouth: mag > .5 ? 'wavy' : 'o', lh: [-86, -110], rh: lerpP([98, -92], [92, -150], inn), rpose: 'fist' });
    put(c, { x: lerp(818, 402, inn) - sh, y: FLOOR + 6, s: lerp(1.12, .98, inn), who: 'kanan', look: [.9, -.35], blink: blinkAt(p, 2.4), brow: -.6, lid: .12, mouth: mag > .5 ? 'wavy' : 'flat', lh: lerpP([-98, -92], [-92, -150], inn), rh: [90, -104] });
    const ex = lerp(1420, EVX, inn) - leanz * 26;
    evo(c, { x: ex, y: FLOOR + 14, s: 1.0, walk: walking ? t * 5.2 : 0, talk: talkAt(tm, 'E', p), blink: blinkAt(p, .7), look: [-.7, .35], brow: .8, nod: talkAt(tm, 'E', p) * .5 + leanz * .8, neck: leanz * 1.3, breathe: osc(p, .4), hold: sci > .5 ? 'scissor' : mag > .4 ? 'glass' : 'pen', snip: snipT, rh: mag > .4 ? lerpP([120, -270], [-300, -360], leanz) : sci > .1 ? [-150 + 80 * (1 - sci), -430] : [120, -270], clip: sci < .1 });
    // kertas "MEMBAZIR" digunting
    if (t > tmz - .15 && t < tf + .2) { const k = pop(t, tmz - .15), cut = pr(t, tb, tb + .75, ease.in); for (const d of [-1, 1]) at(c, 430 + d * cut * 60, 560 + cut * 780, k, d * cut * .8 - .05, q => { q.save(); q.beginPath(); d < 0 ? q.rect(-300, -200, 300, 400) : q.rect(0, -200, 300, 400); q.clip(); const b = rr(-210, -62, 420, 124, 5); fill(q, b, C.paper); stroke(q, b, C.ink, 7); text(q, 'MEMBAZIR', 0, 22, { font: 'Form', size: 66, color: C.red, ls: 2 }); q.restore(); if (cut > 0) seg(q, 0, -62, 0, 62, C.ink, 6); }); }
    // papan nama Evolusi
    const nk = pop(t, tv - .05, .45) * (1 - pr(t, t6 - .1, t6 + .2, ease.in)); if (nk > 0) { title(c, 'Evolusi', 540, 370, 210, { k: nk, rot: -.04, color: C.paper, d: 13 }); sign(c, 'Bertugas lebih 3 bilion tahun', 540, 468, { size: 38, k: pop(t, tv + .3) * (nk > .9 ? 1 : nk), rot: -.02, bg: C.red, col: C.paper }); }
    // ibu & bayi dalam buih fikiran, kemudian borang
    const ib = w('e1', 'Perempuan'), bk = pop(t, ib - .05, .4) * (1 - pr(t, w('e1', 'Kamu') - .2, w('e1', 'Kamu') + .05)); if (bk > 0) at(c, 300, 560, bk, 0, q => { for (const [X, Y, r] of [[250, 120, 20], [292, 160, 12]]) { fill(q, ell(X, Y, r), C.paper); stroke(q, ell(X, Y, r), C.ink, 6); } const b = P(z => { z.moveTo(-190, 60); z.bezierCurveTo(-270, 20, -250, -110, -160, -120); z.bezierCurveTo(-140, -220, 20, -240, 60, -170); z.bezierCurveTo(150, -210, 250, -130, 214, -50); z.bezierCurveTo(270, 20, 210, 120, 120, 104); z.bezierCurveTo(60, 170, -60, 160, -90, 110); z.bezierCurveTo(-150, 130, -200, 110, -190, 60); z.closePath(); }); fill(q, b, C.paper); stroke(q, b, C.ink, 7); mother(q, 0, 100, .92, p); });
    const fk = pr(t, w('e1', 'Kamu') + .05, w('e1', 'Kamu') + .5, ease.backS) * (1 - bye); if (fk > 0) form(c, 330, lerp(-300, 500, fk), .92, { t, rot: -.035, rows: [], blink: true });
  }, ...shake(t, tb, 8, .2));
  if (cave > 0) iris(ctx, cave, 540, 900, c => cave_(c, t, tm, tf));
}
export const lerpP = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

export function mother(ctx, x, y, s, t = 0) {
  at(ctx, x, y, s, 0, c => { const b = P(q => { q.moveTo(-118, 20); q.bezierCurveTo(-120, -90, -70, -124, 0, -124); q.bezierCurveTo(70, -124, 120, -90, 118, 20); q.closePath(); }); fill(c, b, C.teal); stroke(c, b, C.ink, 6); const td = P(q => { q.moveTo(0, -272); q.bezierCurveTo(-86, -272, -84, -178, -78, -142); q.bezierCurveTo(-74, -92, -40, -66, 0, -62); q.bezierCurveTo(40, -66, 74, -92, 78, -142); q.bezierCurveTo(84, -178, 86, -272, 0, -272); q.closePath(); }); fill(c, td, C.pink); shade(c, td, -86, -272, 172, 210, { ang: PI, a: .3, color: C.redD }); stroke(c, td, C.ink, 6); const f = ell(0, -186, 47, 54); fill(c, f, C.skin); stroke(c, f, C.ink, 5); for (const d of [-1, 1]) stroke(c, P(q => { q.moveTo(d * 20 - 10, -188); q.quadraticCurveTo(d * 20, -178, d * 20 + 10, -188); }), C.ink, 5); stroke(c, P(q => { q.moveTo(-12, -160); q.quadraticCurveTo(0, -148, 12, -160); }), C.ink, 5);
    at(c, 6, -34, 1, Math.sin(t * 2) * .03, q => { const bd = P(z => { z.moveTo(-88, 0); z.bezierCurveTo(-86, -46, 40, -52, 92, -10); z.bezierCurveTo(86, 38, -40, 48, -88, 0); z.closePath(); }); fill(q, bd, C.paper); shade(q, bd, -88, -50, 180, 95, { ang: PI, a: .3, color: C.manilaD }); stroke(q, bd, C.ink, 6); const h = ell(-62, -14, 33, 31); fill(q, h, C.skinL); stroke(q, h, C.ink, 5); for (const d of [-9, 11]) stroke(q, P(z => { z.moveTo(-62 + d - 6, -14); z.quadraticCurveTo(-62 + d, -7, -62 + d + 6, -14); }), C.ink, 4); stroke(q, P(z => { z.moveTo(-10, -34); z.quadraticCurveTo(8, 0, -8, 30); }), C.ink, 4, { a: .5 }); });
    limb(c, [[-104, -20], [-60, 30], [40, 10]], 30, C.teal, { line: 5 }); const hh = ell(50, 8, 17, 15); fill(c, hh, C.skin); stroke(c, hh, C.ink, 5); });
}
// borang audit yang diisi sepanjang cerita
export function form(ctx, x, y, s, { t = 0, rot = 0, rows = [], blink = false, stampK = 0 } = {}) {
  at(ctx, x, y, s, rot, c => { const h = rows.length ? 640 : 400; fill(c, rr(-282, -192, 584, h, 6), C.ink, .28); const b = rr(-292, -202, 584, h, 6); fill(c, b, C.paper); shade(c, b, -292, -202, 584, h, { ang: PI, a: .22, color: C.manilaD, len: .6 }); stroke(c, b, C.ink, 7); fill(c, rr(-292, -202, 584, 66, 5), C.red); text(c, 'BORANG AUDIT', 0, -156, { font: 'Form', size: 42, color: C.paper, ls: 3 }); const L = (k, v, Y, col = C.blue) => { text(c, k, -262, Y, { font: 'Form', size: 34, align: 'left' }); text(c, v, 262, Y, { font: 'Form', size: 34, align: 'right', color: col }); seg(c, -262, Y + 14, 262, Y + 14, C.ink, 3, { a: .35 }); }; L('Nama', 'Kiri & Kanan', -84); L('Lokasi', 'Dada lelaki', -22); text(c, 'Fungsi:', -262, 46, { font: 'Form', size: 38, align: 'left', color: C.red });
    if (!rows.length) { for (const Y of [104, 158]) seg(c, -262, Y, 262, Y, C.ink, 4, { dash: [14, 10] }); if (blink && Math.floor(t * 2.6) % 2 === 0) fill(c, rr(-250, 62, 18, 34, 0), C.ink); }
    rows.forEach(([s1, k], i) => { if (k <= 0) return; const Y = 112 + i * 74; const bx = rr(-258, Y - 32, 42, 42, 5); fill(c, bx, C.white); stroke(c, bx, C.ink, 5); const kk = clamp(k); if (kk > .05) at(c, -237, Y - 12, kk, 0, q => stroke(q, poly([[-15, 0], [-3, 14], [24, -24]], false), C.green, 11)); const n = Math.ceil(s1.length * clamp(k * 1.2)); text(c, s1.slice(0, n), -196, Y, { font: 'Form', size: 37, align: 'left', color: C.blue }); });
  });
}

function cave_(ctx, t, tm, tf) {
  const { W: w, E } = tm, p = step(t), te = w('n6', 'matanya'), tb = w('n6', 'buang', 1);
  ctx.drawImage(cached('cave', x => { fill(x, rr(0, 0, W, H, 0), '#17324A'); shade(x, rr(0, 0, W, H, 0), 0, 0, W, H, { a: .7, color: '#0A1A2B', len: .6 }); fill(x, ell(560, 860, 520, 430), '#23516B', .55); fill(x, ell(560, 860, 390, 310), '#2E6A84', .5); const st = (up, arr, c) => arr.forEach(([X, wd, l]) => { const q = P(z => { if (up) { z.moveTo(X - wd, -10); z.quadraticCurveTo(X - wd * .2, l * .6, X, l); z.quadraticCurveTo(X + wd * .25, l * .6, X + wd, -10); } else { z.moveTo(X - wd, H); z.quadraticCurveTo(X - wd * .2, H - l * .6, X, H - l); z.quadraticCurveTo(X + wd * .3, H - l * .6, X + wd, H); } z.closePath(); }); fill(x, q, c); shade(x, q, X - wd, up ? 0 : H - l, wd * 2, l, { ang: up ? 0 : PI, a: .6, color: '#081421' }); stroke(x, q, C.ink, 7); }); st(true, [[60, 130, 470], [250, 100, 300], [430, 80, 220], [700, 100, 260], [880, 110, 380], [1040, 120, 540]], '#4A5A70'); st(false, [[40, 190, 640], [220, 150, 470], [520, 230, 400], [840, 170, 500], [1050, 160, 700]], '#3C4B61'); }), 0, 0);
  for (let i = 0; i < 9; i++) { const u = (t * .22 + i / 9) % 1; stroke(ctx, ell(200 + (i * 173) % 720 + osc(t, .5, i) * 14, 1250 - u * 800, 6 + i % 4 * 4), '#BFE3FF', 4, { a: .5 * (1 - u) }); }
  const swim = pr(t, tf - .1, tf + 1.0, ease.out), gone = pr(t, tb - .02, tb + .5, ease.out), x = lerp(-260, 520, swim) + osc(t, .45) * 14, y = 880 + osc(t, .6) * 16;
  tetra(ctx, x, y, 1.5, { t: p, gone, blink: 0, worry: t > te - .1 && gone < .1 });
  // gunting datang
  const g = pr(t, te - .25, te + .18, ease.backS) * (1 - pr(t, tb + .22, tb + .5, ease.in)); if (g > 0) at(ctx, lerp(1250, 880, g), lerp(560, 690, g), 1.35, -2.15, c => { const sn = t > tb - .04 && t < tb + .16 ? .1 : .75 + osc(p, 2.4) * .2; for (const d of [-1, 1]) at(c, 0, 0, 1, d * (.05 + sn * .28), q => { const b = poly([[-9, 0], [0, -170], [11, 0]]); fill(q, b, C.steel); stroke(q, b, C.ink, 6); stroke(q, ell(d * -18, 34, 26, 30), C.ink, 22); stroke(q, ell(d * -18, 34, 26, 30), C.red, 11); }); fill(c, ell(0, 0, 8), C.ink); });
  if (gone > 0 && gone < 1) for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; seg(ctx, x + 158 + Math.cos(a) * (50 + gone * 60), y - 30 + Math.sin(a) * (50 + gone * 60), x + 158 + Math.cos(a) * (70 + gone * 95), y - 30 + Math.sin(a) * (70 + gone * 95), C.manila, 9, { a: 1 - gone }); }
  sign(ctx, gone > .2 ? 'Ikan gua: tiada mata' : 'Ikan sungai: ada mata', 540, 392, { size: 44, k: pop(t, gone > .2 ? tb + .1 : tf + .25), bg: gone > .2 ? C.pink : C.manila, rot: -.02 });
}
function tetra(ctx, x, y, s, { t, gone, worry }) {
  const mixc = (a, b) => { const h = v => [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)); const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], gone)).toString(16).padStart(2, '0')).join(''); };
  at(ctx, x, y, s, osc(t, .9) * .03, c => { const w = osc(t, 2.6) * 16, bc = mixc('#A9BCC4', '#F3B3A8'), fc = mixc('#D8A24A', '#EE8F86'), dk = mixc('#6E8894', '#D77C74');
    const tl = P(q => { q.moveTo(-138, 0); q.quadraticCurveTo(-190, -30, -236 + w, -84); q.quadraticCurveTo(-206 + w, 0, -236 + w, 84); q.quadraticCurveTo(-190, 30, -138, 0); q.closePath(); }); ink(c, tl, fc, { w: 6 }); const df = poly([[-34, -74], [-6, -140], [52, -82]]); ink(c, df, fc, { w: 6 }); const af = poly([[-60, 70], [-54, 124], [16, 82]]); ink(c, af, fc, { w: 6 });
    const b = P(q => { q.moveTo(166, 6); q.bezierCurveTo(130, -84, -10, -116, -146, -14); q.quadraticCurveTo(-152, 0, -146, 16); q.bezierCurveTo(-30, 112, 120, 84, 166, 26); q.quadraticCurveTo(150, 18, 166, 6); q.closePath(); }); ink(c, b, bc, { w: 7 }); shade(c, b, -150, -110, 320, 210, { ang: PI, a: .45, color: dk }); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) stroke(c, P(q => { const X = -84 + i * 34 + (j % 2) * 16, Y = -30 + j * 30; q.arc(X, Y, 15, -1.2, 1.2); }), dk, 4, { a: .7 }); stroke(c, P(q => { q.arc(48, 0, 58, -.85, .85); }), C.ink, 5, { a: .8 }); const pf = P(q => { q.moveTo(24, 22); q.quadraticCurveTo(-16, 30 + w * .5, -34, 66 + w * .6); q.quadraticCurveTo(12, 66, 40, 40); q.closePath(); }); fill(c, pf, fc); stroke(c, pf, C.ink, 5);
    if (gone < .15) { const e = ell(106, -20, 31, 32); fill(c, e, C.white); fill(c, ell(106 + (worry ? 9 : 5), -20 + (worry ? -12 : 0), 14, 16), C.ink); fill(c, ell(112, -28, 5), C.white); stroke(c, e, C.ink, 6); if (worry) seg(c, 78, -66, 128, -74, C.ink, 8); } else { stroke(c, P(q => { q.moveTo(86, -18); q.quadraticCurveTo(106, -10, 126, -20); }), dk, 6); }
    stroke(c, P(q => { q.moveTo(128, 34); gone > .3 ? q.quadraticCurveTo(144, 50, 160, 30) : q.quadraticCurveTo(144, worry ? 24 : 44, 160, worry ? 34 : 28); }), C.ink, 6);
    if (gone > .2) fill(c, ell(78, 26, 16, 10), C.red, .3); });
}
