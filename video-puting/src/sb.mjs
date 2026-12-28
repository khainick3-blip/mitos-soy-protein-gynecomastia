import { C, H, P, PI, TAU, W, alpha, at, clamp, ease, ell, fill, ink, lerp, osc, partial, poly, pr, rr, seg, shade, step, stroke, text, title, win } from './lib.mjs';
import { evo, put, putHead, sry, hardhat, limb, glove } from './chars.mjs';
import { ARMPIT, FLOOR, GROIN, SITE, blueprint, cam, desk, embryo, iris, milk, office, plan, weeks } from './bg.mjs';
import { blinkAt, form, lerpP, pop, shake, sign, stampMark } from './sa.mjs';
import { talkAt } from './timing.mjs';

const lab = (c, s, x, y, o = {}) => text(c, s, x, y, { font: 'Form', size: 38, color: C.line, ls: 1, ...o });
// garis dimensi berkepala anak panah
function dim(c, x1, y1, x2, y2, k = 1, col = C.line, w = 4) { if (k <= 0) return; const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, a = Math.atan2(y2 - y1, x2 - x1); const A = [lerp(mx, x1, k), lerp(my, y1, k)], B = [lerp(mx, x2, k), lerp(my, y2, k)]; seg(c, ...A, ...B, col, w); for (const [q, d] of [[A, 0], [B, PI]]) at(c, q[0], q[1], 1, a + d, z => { seg(z, 0, 0, 18, -10, col, w); seg(z, 0, 0, 18, 10, col, w); }); }
function bean(ctx, x, y, s, rot = 0) { at(ctx, x, y, s, rot, c => { const b = P(q => { q.moveTo(-92, -14); q.bezierCurveTo(-96, -76, -20, -84, 10, -48); q.bezierCurveTo(34, -22, 96, -52, 104, 8); q.bezierCurveTo(108, 66, 40, 86, -18, 72); q.bezierCurveTo(-66, 60, -90, 30, -92, -14); q.closePath(); }); ink(c, b, C.redD, { w: 7 }); shade(c, b, -95, -80, 205, 165, { ang: PI, a: .55, color: '#4A120C' }); fill(c, ell(-46, -30, 19, 10, -.5), C.pink, .8); const e = ell(22, -28, 17, 8, .5); fill(c, e, C.paper); stroke(c, e, C.ink, 4); }); }

// ===================================================== S3
const PX = 540, PY = 884, PS = 1.04;
export function s3(ctx, t, tm, sc) {
  const { T, E, W: w } = tm, p = step(t), t7 = T('n7'), t8 = T('n8'), t9 = T('n9'), t10 = T('n10');
  const roll = pr(t, w('n7', 'lama') + .1, w('n7', 'lama') + .95, ease.io);
  if (roll < 1) {
    office(ctx, t); const up = pr(t, sc.t0 + .15, t7 + .35);
    put(ctx, { x: lerp(178, 300, up), y: FLOOR, s: lerp(.98, 1.12, up), who: 'kiri', look: [.3, -.6 * up], blink: 0, brow: 0, mouth: 'grin', talk: 0, lh: lerpP([-86, -110], [-132, -404], up), rh: lerpP([92, -150], [132, -404], up) });
    put(ctx, { x: lerp(402, 470, up), y: FLOOR + 6, s: .98, who: 'kanan', look: [-.8, -.5], blink: blinkAt(p, 2.4), mouth: 'smile' });
    evo(ctx, { x: lerp(770, 800, up), y: FLOOR + 14, s: 1, look: [-.7, 0], blink: blinkAt(p, .7), breathe: osc(p, .4) });
    if (up > .2) at(ctx, 300, FLOOR - 474, 1, osc(p, 1) * .02, c => { const b = rr(-190, -30, 380, 60, 30); ink(c, b, C.blueL, { w: 7 }); shade(c, b, -190, -30, 380, 60, { ang: PI, a: .5, color: C.blueD }); for (const d of [-1, 1]) { fill(c, ell(d * 190, 0, 15, 30), C.line); stroke(c, ell(d * 190, 0, 15, 30), C.ink, 6); } });
  }
  if (roll > 0) {
    const Y = roll * (H + 120); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, Y); ctx.clip(); s3plan(ctx, t, tm); ctx.restore();
    if (roll < 1) { const b = rr(-20, Y - 60, W + 40, 120, 60); fill(ctx, rr(-20, Y - 30, W + 40, 130, 60), C.ink, .3); fill(ctx, b, C.blueL); shade(ctx, b, -20, Y - 60, W + 40, 120, { ang: PI, a: .6, color: C.blueD }); stroke(ctx, b, C.ink, 8); }
  }
}
function s3plan(ctx, t, tm) {
  const { T, E, W: w } = tm, p = step(t), t8 = T('n8'), t9 = T('n9'), t10 = T('n10'), tr = w('n7', 'Amir'), tb = w('n7', 'sebiji'), beat = Math.pow(Math.max(0, osc(t, 1.9)), 6);
  blueprint(ctx);
  const aEnd = pr(t, t8 - .3, t8 + .1), bEnd = pr(t, t9, t9 + .34);
  // --- rahim + embrio
  if (aEnd < 1) alpha(ctx, 1 - aEnd, c => {
    const k = pr(t, tr - .5, tr + .7), kb = pr(t, tb - .35, tb + .15, ease.backS), X = lerp(540, 346, pr(t, tb - .6, tb - .05)), S = lerp(1.62, 1.0, pr(t, tb - .6, tb - .05));
    at(c, X, 800, S, 0, q => { const R = 268 + beat * 7; fill(q, ell(0, 0, R + 26, R + 18), C.pink, .16); fill(q, ell(0, 0, R, R - 6), C.pink, .2); stroke(q, ell(0, 0, R, R - 6), C.pink, 7, { dash: [26, 15], off: -t * 22 }); const cord = P(z => { z.moveTo(38, 60); z.bezierCurveTo(130, 70, 100, 160, 180, 170); z.quadraticCurveTo(214, 172, 226, 140); }); stroke(q, cord, C.line, 13, { a: .5 * k }); stroke(q, cord, C.blue, 4, { a: k }); embryo(q, 0, osc(t, .3) * 7, 1.0, { k, rot: osc(t, .23) * .05, beat, blink: blinkAt(p, 1) }); });
    title(c, 'Amir', X, 800 - 268 * S - 74, 104, { k: pop(t, tr + .1), rot: -.04 }); lab(c, 'umur: beberapa minggu', X, 800 - 268 * S - 26, { a: pr(t, tr + .4, tr + .8), size: lerp(38, 30, pr(t, tb - .6, tb - .05)) });
    if (kb > 0) { text(c, '=', 676, 830, { font: 'Cap', size: 150 * kb, color: C.manila, stroke: C.ink, sw: 16 }); bean(c, 872, 800 + osc(p, .8) * 5, 1.28 * kb, -.25 + (1 - kb) * 2); sign(c, 'sebiji kacang', 866, 968, { size: 34, k: kb, rot: .03 }); dim(c, 762, 660, 982, 660, pr(t, tb + .1, tb + .45)); lab(c, '± 1 cm', 872, 640, { a: pr(t, tb + .25, tb + .5) }); }
  });
  // --- dua pelan jadi satu
  if (t > t8 - .3 && bEnd < 1) alpha(ctx, 1 - bEnd, c => {
    const tl = w('n8', 'Lelaki'), tpz = w('n8', 'perempuan'), ts = w('n8', 'semua'), tj = w('n8', 'sama'), k1 = pop(t, tl - .15), k2 = pop(t, tpz - .15), m = pr(t, ts, tj - .02, ease.io), dx = lerp(252, 0, m);
    for (const [d, k, nm, col] of [[-1, k1, 'LELAKI', C.moon], [1, k2, 'PEREMPUAN', C.pink]]) if (k > 0) at(c, 540 + d * dx, 790, k, d * .02 * (1 - m), q => { const b = rr(-228, -330, 456, 640, 5); fill(q, rr(-218, -318, 456, 640, 5), '#0B2657', .5); fill(q, b, m > .98 ? '#2559B2' : '#2559B2', d > 0 ? lerp(1, .55, m) : 1); stroke(q, b, C.line, 6); embryo(q, 4, 14, 1.12, { k: 1, blink: blinkAt(p, 1), beat, body: .12 }); const la = 1 - pr(m, .5, 1); lab(q, nm, 0, -262, { size: 46, color: col, a: la }); lab(q, 'Pelan No. 01', 0, 280, { size: 30, a: .8 * la }); });
    const sk = pr(t, tj, tj + .16, ease.lin); stampMark(c, 'PELAN SAMA', 540, 1030, { size: 104, k: sk, rot: -.09 });
  });
  // --- garis susu
  if (t > t9 - .02) alpha(ctx, pr(t, t9, t9 + .34), c => {
    const tk = w('n9', 'ketiak'), tg = w('n9', 'pangkal'), tj = w('n9', 'jalur'), tdua = w('n9', 'dua'), tn = w('n9', 'garis'), wk = lerp(4, 6, pr(t, w('n9', 'minggu') - .1, w('n9', 'keenam') + .4, ease.sine)), draw = pr(t, tk + .05, tg + .5, ease.sine), hit = t10 && t > t10 ? w('n10', 'Kiri') : 1e9;
    const z = 1 + .22 * pr(t, t10 - .3, t10 + .4); cam(c, z, 540, 800, q => {
      weeks(q, wk); at(q, 0, 0, 1, 0, y => { plan(y, PX, PY, PS, { blink: blinkAt(p, .5), look: [0, t > tj ? 1 : 0] });
        at(y, PX, PY, PS, 0, g => {
          const fade = 1 - .72 * pr(t, t10 + .1, t10 + .7);
          for (const d of [-1, 1]) { const pts = milk(d), gk = pr(t, d < 0 ? tdua - .04 : tj - .04, d < 0 ? tdua + .3 : tj + .3, ease.out), ga = 1 - pr(draw, .7, 1); if (gk > 0 && ga > 0) { stroke(g, poly(partial(pts, gk), false), C.pink, 22, { a: .3 * ga }); stroke(g, poly(partial(pts, gk), false), C.line, 6, { dash: [4, 17], a: .95 * ga }); } if (t > tk) { stroke(g, poly(partial(pts, draw), false), C.pink, 26, { a: .26 * fade }); stroke(g, poly(partial(pts, draw), false), C.manila, 11, { dash: [20, 14], off: -t * 30, a: fade }); }
            for (const [q2, t0, side] of [[ARMPIT, tk, 'ketiak'], [GROIN, tg, 'pangkal paha']]) { const k = pop(t, t0 - .05, .3); if (k > 0) { const pul = 1 + .5 * (1 - pr(t, t0, t0 + .6)); fill(g, ell(d * q2[0], q2[1], 17 * k), C.manila, fade); stroke(g, ell(d * q2[0], q2[1], 17 * k), C.ink, 5, { a: fade }); stroke(g, ell(d * q2[0], q2[1], 30 * pul * k), C.manila, 5, { a: fade * (1 - pr(t, t0, t0 + .8)) }); } }
          }
          const lf = 1 - pr(t, t10 - .3, t10), la = pr(t, tk, tk + .25) * lf, lb = pr(t, tg, tg + .25) * lf; seg(g, 140, -100, 236, -132, C.manila, 4, { a: la }); lab(g, 'ketiak', 246, -128, { align: 'left', color: C.moon, a: la, size: 36 }); seg(g, 66, 210, 206, 232, C.manila, 4, { a: lb }); lab(g, 'pangkal paha', 212, 244, { align: 'left', color: C.moon, a: lb, size: 31 });
          // tapak Kiri & Kanan
          if (t > t10) for (const [d, nm] of [[-1, 'Kiri'], [1, 'Kanan']]) { const t0 = w('n10', nm), k = pr(t, t0 - .22, t0 + .02, ease.in); if (k <= 0) continue; const X = d * SITE[0], Y = SITE[1]; const im = pr(t, t0, t0 + .4, ease.out); if (im > 0 && im < 1) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; seg(g, X + Math.cos(a) * (46 + im * 26), Y + Math.sin(a) * (46 + im * 26), X + Math.cos(a) * (58 + im * 48), Y + Math.sin(a) * (58 + im * 48), C.manila, 6, { a: 1 - im }); } at(g, X, lerp(Y - 520, Y, k), [.42 * (1 + .25 * Math.sin(im * PI) * (im < 1 ? 1 : 0)), .42 * (1 - .22 * Math.sin(im * PI) * (im < 1 ? 1 : 0))], 0, h => putHead(h, { who: d < 0 ? 'kiri' : 'kanan', helmet: true, mouth: 'smile', blink: blinkAt(p, d), look: [0, -.3] })); }
        }); });
      const gk = pop(t, tn - .1, .4) * (1 - pr(t, t10 - .2, t10 + .1)); if (gk > 0) title(q, 'garis susu', 540, 1252, 128, { k: gk, rot: -.04, color: C.moon });
      const tp = w('n10', 'tapak') ; const sk = t > t10 ? pop(t, w('n10', 'disediakan') - .1) : 0; if (sk > 0) sign(q, 'TAPAK DITEMPAH', 540, 1006, { size: 40, k: sk, bg: C.manila, rot: -.03 });
    }, ...(t > t10 ? shakeMany(t, [w('n10', 'Kiri'), w('n10', 'Kanan')]) : [0, 0]));
  });
}
const shakeMany = (t, a) => a.reduce((s, x) => { const q = shake(t, x, 12, .25); return [s[0] + q[0], s[1] + q[1]]; }, [0, 0]);

// ===================================================== S4
export function drop(ctx, x, y, s, { t = 0, face = 'smile', a = 1, rot = 0, look = [0, 0] } = {}) { alpha(ctx, a, z => at(z, x, y, s, rot, c => { const d = P(q => { q.moveTo(0, -62); q.bezierCurveTo(16, -34, 44, -14, 44, 18); q.bezierCurveTo(44, 48, 22, 62, 0, 62); q.bezierCurveTo(-22, 62, -44, 48, -44, 18); q.bezierCurveTo(-44, -14, -16, -34, 0, -62); q.closePath(); }); ink(c, d, C.orange, { w: 6, off: [3, 3] }); shade(c, d, -44, -62, 88, 124, { ang: PI, a: .45, color: C.redD }); for (const e of [-1, 1]) { fill(c, ell(e * 15, 4, 9, 11), C.white); fill(c, ell(e * 15 + look[0] * 3, 5 + look[1] * 4, 4.5, 5.5), C.ink); stroke(c, ell(e * 15, 4, 9, 11), C.ink, 3); } if (face === 'smile') stroke(c, P(q => { q.moveTo(-10, 26); q.quadraticCurveTo(0, 37, 10, 26); }), C.ink, 4.5); else { fill(c, ell(0, 32, 7, 9), '#4A1720'); } text(c, 'T', 0, -18, { font: 'Form', size: 28, color: C.paper }); })); }
export function s4(ctx, t, tm, sc) {
  const { T, E, W: w } = tm, p = step(t), t11 = T('n11'), ts = T('s1'), t12 = T('n12'), t13 = T('n13'), t14 = T('n14');
  const tS = w('n11', 'SRY'), tY = w('n11', 'Y'), tTe = w('n12', 'Testis'), tH = w('n12', 'hormon'), tLate = w('n13', 'terlambat'), tSiap = w('n13', 'siap');
  const myth = pr(t, t14 - .35, t14 + .1);
  if (myth < 1) alpha(ctx, 1, c => {
    const pan = pr(t, sc.t0 - .1, t11 + .6), back = pr(t, t12 - .3, t12 + .4), px = lerp(lerp(540, 330, pan), 540, back), ps = lerp(lerp(PS, .92, pan), 1.04, back);
    const z = lerp(1.22, 1, pan) + .16 * pr(t, t13 - .1, t13 + .6), sh = t > ts && t < ts + .4 ? shake(t, w('s1', 'projek'), 10, .4) : [0, 0];
    cam(c, z, 540, lerp(800, 830, back), q => {
      blueprint(q); const wk = t < t12 ? lerp(6, 6.6, pr(t, t11, E('n11'))) : lerp(6.6, 8, pr(t, w('n12', 'minggu') - .2, w('n12', 'kelapan') + .2)); weeks(q, wk, pr(t, sc.t0, sc.t0 + .3));
      const PYY = 884; plan(q, px, PYY, ps, { blink: blinkAt(p, .5), look: [t < t12 ? .8 : 0, 0] });
      // tapak yang sudah siap
      const happy = t > t13;
      at(q, px, PYY, ps, 0, g => {
        // testis (skematik kilang)
        const kt = pop(t, tTe - .05), run = pr(t, tH - .5, tH); if (kt > 0) { for (const d of [-1, 1]) { const b = 1 + (run ? Math.abs(osc(p, 2.2, d)) * .08 : 0); at(g, d * 34, 262, kt * b, 0, h => { const o = ell(0, 0, 29, 34); ink(h, o, C.moon, { w: 6, off: [2, 2] }); shade(h, o, -29, -34, 58, 68, { ang: PI, a: .4, color: C.manilaD }); stroke(h, ell(0, 0, 12), C.ink, 5); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + (run ? t * 3 * d : 0); seg(h, Math.cos(a) * 12, Math.sin(a) * 12, Math.cos(a) * 19, Math.sin(a) * 19, C.ink, 5); } }); } const kl = clamp(kt) * (1 - pr(t, t13 - .3, t13)); seg(g, 70, 272, 196, 306, C.manila, 4, { a: kl }); lab(g, 'testis', 206, 318, { align: 'left', color: C.moon, a: kl, size: 36 }); }
        // titisan testosteron naik
        for (let i = 0; i < 6; i++) { const d = i % 2 ? 1 : -1, t0 = tH + .05 + i * .16, u = pr(t, t0, t0 + 1.35, ease.out); if (u <= 0) continue; const j = Math.floor(i / 2), ex = d * [96, 162, 30][j], ey = [58, 74, 132][j]; const X = lerp(d * 34, ex, u) + Math.sin(u * PI) * d * 20, Y = lerp(240, ey, u) - (t > tLate ? Math.abs(Math.sin(clamp((t - tLate - i * .04) / .35) * PI)) * 24 : 0); drop(g, X, Y, .46 * pr(t, t0, t0 + .2), { look: t > t13 ? [d * -.3, -1] : [0, -.7], face: t > t13 ? 'o' : 'smile', rot: t < t13 ? osc(p, 2, i) * .1 : 0 }); }
        for (const [d, nm] of [[-1, 'kiri'], [1, 'kanan']]) at(g, d * SITE[0], SITE[1], .42 + (t > t13 ? .04 * Math.abs(osc(p, 1.6)) : 0), 0, h => putHead(h, { who: nm, helmet: true, mouth: happy ? 'grin' : 'smile', blink: blinkAt(p, d), look: happy ? [0, .7] : [.4, 0] }));
        const lk = pop(t, tH + .2) * (1 - pr(t, t13 - .2, t13)); if (lk > 0) sign(g, 'TESTOSTERON', 0, 396, { size: 38, k: lk, bg: C.orange, col: C.paper });
        const kS = pop(t, tSiap - .15); if (kS > 0) stampMark(g, 'SIAP', 0, -172, { size: 62, k: pr(t, tSiap - .1, tSiap + .06, ease.lin), col: C.green, rot: -.08 });
      });
      // kontraktor SRY
      const inn = pr(t, tS - .75, tS - .02, ease.out), away = pr(t, t12 - .35, t12 + .15, ease.in), run = t < tS; if (inn > 0 && away < 1) { const X = lerp(1330, 800, inn) + away * 700; const tk = talkAt(tm, 'S', p), yel = t > ts - .1; sry(q, { x: X, y: 1296, s: 1.05, walk: run || away ? t * 17 : 0, look: [-.6, 0], blink: blinkAt(p, 2), talk: tk, brow: yel ? -1 : 0, mouth: run ? 'grit' : 'smile', la: yel ? .62 : t > tY - .15 ? 0 : .55 + osc(p, 2) * .12, ra: yel ? .3 + osc(p, 3) * .2 : t > tY - .15 ? 0 : .6 - osc(p, 2) * .12, mega: yel, rpose: 'open', lpose: yel ? 'fist' : 'open', sweat: run || t < tS + 1.4 ? t : 0, rot: run ? -.08 : t > tY && t < ts ? osc(p, 1.5) * .02 : 0 });
        if (t > tY - .1 && t < ts) { const k = pr(t, tY - .1, tY + .3); for (const d of [0, 1]) stroke(q, P(z => { z.moveTo(X, 1230); z.lineTo(X, 980); z.lineTo(X - 142, 800); z.moveTo(X, 980); z.lineTo(X + 142, 800); }), C.manila, 210 + d * 40, { a: .13 * k }); }
        const nk = pop(t, tS) * (1 - pr(t, ts - .3, ts)); if (nk > 0) { title(q, 'SRY', X - 6, 640, 150, { k: nk, rot: .04, color: C.manila }); sign(q, 'gen di kromosom Y', X - 30, 712, { size: 31, k: pop(t, tY - .5) * nk, rot: .02, bg: C.paper }); } }
      // papan projek
      const pk = pr(t, w('s1', 'projek') - .2, w('s1', 'projek') + .3, ease.backS) * (1 - pr(t, t12 - .3, t12)); if (pk > 0) at(q, 752, lerp(-200, 560, pk), .98, osc(t, .9) * .02, z => { seg(z, -200, -700, -200, -80, C.ink, 7); seg(z, 200, -700, 200, -80, C.ink, 7); fill(z, rr(-272, -74, 560, 176, 8), '#0B2657', .5); const b = rr(-280, -84, 560, 176, 8); fill(z, b, C.manila); stroke(z, b, C.ink, 8); for (let i = 0; i < 12; i++) { z.save(); z.clip(rr(-280, -84, 560, 26, 0)); fill(z, poly([[-300 + i * 56, -84], [-272 + i * 56, -84], [-292 + i * 56, -58], [-320 + i * 56, -58]]), C.ink); z.restore(); } text(z, 'PROJEK:', 0, -4, { font: 'Form', size: 44 }); text(z, 'LELAKI', 0, 68, { font: 'Form', size: 74, color: C.redD, ls: 4 }); });
      // SRY menyesal
      const lt = pr(t, tLate - .45, tLate, ease.backS) * (1 - pr(t, t14 - .3, t14)); if (lt > 0) sry(q, { x: lerp(1300, 850, lt), y: 1206, s: .64, look: [-.8, -.7], brow: 1, mouth: 'o', la: 1.0, ra: 1.0, sweat: t, rot: osc(p, 1.4) * .03, lpose: 'open', rpose: 'open' });
    }, ...sh);
  });
  if (myth > 0) alpha(ctx, myth, c => {
    blueprint(c); const tm1 = w('n14', 'mitos'), ta = w('n14', 'Asalnya', 0), tb = T('n14') ; const flip = pr(t, w('n14', 'badan') - .4, w('n14', 'badan')), y1 = 760;
    if (flip < 1) at(c, 540, y1 - flip * 900, 1, -.02, q => { fill(q, rr(-396, -240, 820, 520, 6), '#0B2657', .55); const b = rr(-410, -256, 820, 520, 6); fill(q, b, C.paper); shade(q, b, -410, -256, 820, 520, { ang: PI, a: .25, color: C.manilaD }); stroke(q, b, C.ink, 8); text(q, '"Semua bayi', 0, -108, { font: 'Title', size: 104 }); text(q, 'asalnya', 0, 14, { font: 'Title', size: 104 }); text(q, 'perempuan"', 0, 136, { font: 'Title', size: 104 }); stampMark(q, 'MITOS', 40, 60, { size: 190, k: pr(t, tm1 - .02, tm1 + .14, ease.lin), rot: -.16, bg: .3 }); });
    // Kiri & Kanan baca kad, kemudian geleng kepala
    for (const [d, nm] of [[-1, 'kiri'], [1, 'kanan']]) { const pk = pr(t, t14 + .1 + (d > 0 ? .12 : 0), t14 + .55 + (d > 0 ? .12 : 0), ease.backS) * (1 - pr(t, w('n14', 'badan') - .74, w('n14', 'badan') - .36, ease.in)); if (pk <= 0) continue; const no = t > tm1 ? Math.sin((t - tm1) * 19) * Math.exp(-(t - tm1) * 1.5) : 0, read = t < tm1; at(c, 540 + d * 218 + no * 20, lerp(2100, 1212, pk) - Math.abs(osc(t, .8, d)) * 10, .92, no * .16 + osc(p, .5, d) * .03, h => putHead(h, { who: nm, mouth: read ? 'flat' : 'frown', look: read ? [lerp(-.6, .6, (t * .9) % 1), -.9] : [-d * .2, -.5], brow: read ? .2 : -1, blink: blinkAt(p, d + 1) })); }
    if (flip > 0) { const k = pr(t, w('n14', 'badan') - .25, w('n14', 'badan') + .2, ease.backS), ks = w('n14', 'sama'); for (const d of [-1, 1]) at(c, 540 + d * 246, 790 + (1 - k) * 700, 1, 0, q => { fill(q, ell(0, 0, 214), d < 0 ? C.moon : C.pink, .17); stroke(q, ell(0, 0, 214), d < 0 ? C.moon : C.pink, 7, { dash: [24, 14], off: -t * 20 * d }); embryo(q, 0, osc(t, .5, d) * 6, .84, { rot: osc(t, .3, d) * .05, blink: blinkAt(p, d + 1), beat: Math.pow(Math.max(0, osc(t, 1.8)), 6) }); lab(q, d < 0 ? 'LELAKI' : 'PEREMPUAN', 0, 282, { size: 42, color: d < 0 ? C.moon : C.pink }); }); text(c, '=', 540, 835, { font: 'Cap', size: 170 * pop(t, ks - .1), color: C.manila, stroke: C.ink, sw: 18 }); title(c, 'nampak sama', 540, 470, 124, { k: pop(t, w('n14', 'nampak') - .05), rot: -.03 }); lab(c, 'sebelum minggu ke-6', 540, 1172, { a: pr(t, ks, ks + .4), size: 40 }); }
  });
}
