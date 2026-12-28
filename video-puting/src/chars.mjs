import { C, P, Path2D, PI, TAU, alpha, at, bez, clamp, ell, fill, ink, lerp, osc, poly, rr, seg, shade, smoothPts, stroke, text } from './lib.mjs';

// anggota badan "getah": garis tebal berbingkai
export function limb(ctx, pts, w, color, { line = 6, off = [5, 4], cap = 'round' } = {}) {
  const p = pts instanceof Path2D ? pts : P(q => { const [a, b, c] = pts; q.moveTo(...a); if (c) q.quadraticCurveTo(...b, ...c); else q.lineTo(...b); });
  stroke(ctx, p, C.ink, w + line * 2, { cap });
  ctx.save(); ctx.translate(off[0] * .35, off[1] * .35); stroke(ctx, p, color, w - 1, { cap }); ctx.restore();
}
function glove(ctx, x, y, r, rot = 0, pose = 'fist', s = 1) {
  at(ctx, x, y, s, rot, c => {
    if (pose === 'open') for (const a of [-1.0, -.42, .12]) { const p = P(q => { q.moveTo(0, 0); q.lineTo(Math.sin(a) * r * 1.75, -Math.cos(a) * r * 1.75); }); stroke(c, p, C.ink, r * .74 + 10); stroke(c, p, C.paper, r * .74); }
    if (pose === 'point') { const p = P(q => { q.moveTo(0, 0); q.lineTo(0, -r * 2.1); }); stroke(c, p, C.ink, r * .7 + 10); stroke(c, p, C.paper, r * .7); }
    if (pose === 'thumb') { const p = P(q => { q.moveTo(-r * .2, 0); q.lineTo(-r * .35, -r * 1.75); }); stroke(c, p, C.ink, r * .74 + 10); stroke(c, p, C.paper, r * .74); }
    const b = ell(0, 0, r, r * .95); fill(c, b, C.paper); stroke(c, b, C.ink, 5);
    if (pose === 'open' || pose === 'point') { const th = P(q => { q.moveTo(r * .5, 0); q.lineTo(r * 1.35, -r * .45); }); stroke(c, th, C.ink, r * .66 + 10); stroke(c, th, C.paper, r * .66); fill(c, ell(0, 0, r * .82, r * .78), C.paper); }
    else if (pose === 'thumb') { seg(c, -r * .45, r * .1, r * .55, r * .1, C.ink, 4); seg(c, -r * .35, r * .5, r * .5, r * .5, C.ink, 4); fill(c, ell(-r * .22, -r * .35, r * .33, r * .5), C.paper); }
    else { seg(c, -r * .4, -r * .1, r * .45, -r * .1, C.ink, 4, { a: .75 }); }
  });
}

// ============ KIRI & KANAN ============  asal = tapak kaki
export function put(ctx, o) {
  const { x = 0, y = 0, s = 1, who = 'kiri', rot = 0, look = [0, 0], blink = 0, brow = 0, browL, mouth = 'smile', talk = 0, sq = 0, lh, rh, lpose = 'fist', rpose = 'fist', lrot = 0, rrot = 0, tilt = 0, walk = 0, shadow = 1, badge = true, cold = 0, helmet = false, lid, siren = 0, t = 0, front = '' } = o; // front: 'l'/'r'/'lr' = tangan di depan kepala
  const K = who === 'kiri', R = 108, sx = 1 + sq * .12, sy = 1 - sq * .14;
  const base = cold ? mix(C.put, '#7F7FA6', cold * .5) : C.put, dark = cold ? mix(C.putD, '#5E6390', cold * .5) : C.putD;
  at(ctx, x, y, s, rot, c => {
    if (shadow) { c.save(); c.globalAlpha *= .22 * shadow; c.fillStyle = C.ink; c.fill(ell(6, 4, 98, 15)); c.restore(); }
    c.scale(sx, sy);
    const st = walk ? Math.sin(walk) * 24 : 0, up1 = walk ? Math.max(0, Math.cos(walk)) * 14 : 0, up2 = walk ? Math.max(0, -Math.cos(walk)) * 14 : 0;
    // kaki & kasut
    for (const [sx0, d, u] of [[-26, st, up1], [26, -st, up2]]) {
      limb(c, [[sx0, -84], [sx0 + d * .4, -50], [sx0 + d, -20 - u]], 24, C.ink, { line: 0 });
      const sh = P(q => { const X = sx0 + d - 4, Y = -u; q.moveTo(X - 22, Y); q.quadraticCurveTo(X - 26, Y - 26, X, Y - 26); q.quadraticCurveTo(X + 36, Y - 24, X + 38, Y); q.closePath(); });
      fill(c, sh, K ? '#5A3A2E' : '#23253A'); stroke(c, sh, C.ink, 5);
    }
    // lengan belakang badan
    const LS = [-52, -160], RS = [52, -160], L = lh || [-98, -92], Rr = rh || [98, -92];
    const el = (S, H, d) => [(S[0] + H[0]) / 2 + d * 26, (S[1] + H[1]) / 2 + 18];
    const armL = () => { limb(c, [LS, el(LS, L, -1), L], 20, base, { line: 5 }); glove(c, L[0], L[1], 19, lrot, lpose); };
    const armR = () => { limb(c, [RS, el(RS, Rr, 1), Rr], 20, base, { line: 5 }); c.save(); c.translate(Rr[0], Rr[1]); c.scale(-1, 1); glove(c, 0, 0, 19, -rrot, rpose); c.restore(); };
    // badan: kemeja, tali leher
    const tor = P(q => { q.moveTo(-50, -172); q.quadraticCurveTo(-74, -120, -60, -72); q.lineTo(60, -72); q.quadraticCurveTo(74, -120, 50, -172); q.closePath(); });
    const pants = P(q => { q.moveTo(-60, -92); q.lineTo(60, -92); q.lineTo(52, -62); q.lineTo(-52, -62); q.closePath(); });
    ink(c, tor, C.paper, { w: 5, off: [3, 3] }); shade(c, tor, -74, -172, 148, 100, { ang: PI, a: .22, color: C.ink, len: .9 });
    fill(c, pants, C.inkS); stroke(c, pants, C.ink, 5);
    const tie = P(q => { q.moveTo(-9, -166); q.lineTo(9, -166); q.lineTo(6, -152); q.lineTo(15, -108); q.lineTo(0, -92); q.lineTo(-15, -108); q.lineTo(-6, -152); q.closePath(); });
    c.save(); if (!K) c.rotate(.05); fill(c, tie, K ? C.blue : C.red); stroke(c, tie, C.ink, 4); c.restore();
    if (badge) at(c, 38, -128, 1, .06, q => { const b = rr(-25, -17, 50, 38, 5); seg(q, -14, -40, 0, -16, C.ink, 3); fill(q, b, C.manila); stroke(q, b, C.ink, 4); text(q, K ? 'KIRI' : 'KANAN', 0, 9, { font: 'Form', size: K ? 18 : 15 }); });
    if (!front.includes('l')) armL(); if (!front.includes('r')) armR();
    // kepala = puting dipandang dari depan: areola jadi muka, puting jadi hidung
    at(c, 0, -262, 1, tilt, h => putHead(h, o));
    if (front.includes('l')) armL(); if (front.includes('r')) armR();
  });
}
export function putHead(h, o) {
  const { who = 'kiri', look = [0, 0], blink = 0, brow = 0, browL, mouth = 'smile', talk = 0, cold = 0, helmet = false, lid, siren = 0, t = 0, alive = 1 } = o;
  const K = who === 'kiri', R = 108, base = cold ? mix(C.put, '#7F7FA6', cold * .5) : C.put, dark = cold ? mix(C.putD, '#5E6390', cold * .5) : C.putD;
      const f = ell(0, 0, R * 1.04, R);
      ink(h, f, base, { w: 6, off: [4, 4] }); shade(h, f, -R * 1.05, -R, R * 2.1, R * 2, { ang: PI - .5, a: .5, color: dark, len: .95 });
      for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + .2, rr1 = R * (.84 + (i % 3) * .03); fill(h, ell(Math.cos(a) * rr1, Math.sin(a) * rr1, 5 + (i % 2) * 2), dark, .55); }
      // rambut
      if (!helmet && alive > .02) { h.save(); h.translate(0, -84); h.scale(1, alive); h.translate(0, 84);
        if (K) { const hr = P(q => { q.moveTo(-72, -82); q.quadraticCurveTo(-52, -132, 6, -128); q.quadraticCurveTo(62, -128, 78, -78); q.quadraticCurveTo(44, -104, -18, -96); q.quadraticCurveTo(-50, -94, -72, -82); q.closePath(); }); fill(h, hr, C.hair); stroke(h, hr, C.ink, 4); }
        else for (const [a, l] of [[-.32, 44], [.02, 60], [.34, 42]]) { const X = Math.sin(a) * R, Y = -Math.cos(a) * R; stroke(h, P(q => { q.moveTo(X, Y + 4); q.bezierCurveTo(X + a * 40 - 16, Y - l * .5, X + a * 60 + 26, Y - l * .7, X + a * 40 + 4, Y - l); }), C.hair, 7); }
        h.restore(); }
      if (alive > .02) { // mata
      h.save(); h.translate(0, -30); h.scale(.6 + .4 * alive, alive); h.translate(0, 30);
      const ld = lid ?? (K ? .08 : .34);
      for (const d of [-1, 1]) {
        const ex = d * 41, ey = -30, rx = 25, ry = 30, e = ell(ex, ey, rx, ry);
        if (blink > .85) { stroke(h, P(q => { q.moveTo(ex - rx, ey + 4); q.quadraticCurveTo(ex, ey + 18, ex + rx, ey + 4); }), C.ink, 6); }
        else {
          fill(h, e, C.white); h.save(); h.clip(e); fill(h, ell(ex + look[0] * 11, ey + look[1] * 13, 13, 15), C.ink); fill(h, ell(ex + look[0] * 11 + 5, ey + look[1] * 13 - 6, 4.5), C.white);
          const L0 = clamp(ld + blink * (1 - ld)); fill(h, rr(ex - rx - 3, ey - ry - 4, rx * 2 + 6, (ry * 2 + 4) * L0, 0), dark); h.restore(); stroke(h, e, C.ink, 5);
          if (L0 > .1) seg(h, ex - rx + 1, ey - ry + (ry * 2) * L0, ex + rx - 1, ey - ry + (ry * 2) * L0, C.ink, 5);
        }
        const b = d < 0 && browL !== undefined ? browL : brow; // + marah, - risau
        seg(h, ex - 22 * 1, ey - 48 - (d < 0 ? -b : b) * -11 * 1, ex + 22, ey - 48 - (d < 0 ? b : -b) * -11, C.hair, 9);
      }
      if (K) { for (const d of [-1, 1]) stroke(h, ell(d * 41, -29, 33, 36), C.ink, 5); seg(h, -9, -34, 9, -34, C.ink, 5); }
      h.restore(); }
      // hidung = puting
      const n = ell(0, 15, 30, 27); fill(h, n, C.nose); shade(h, n, -30, -12, 60, 54, { ang: PI, a: .4, color: C.ink, len: .8 }); stroke(h, n, C.ink, 5); fill(h, ell(-10, 5, 8, 6, -.5), C.putL);
      if (alive < .3) return;
      // pipi & mulut
      for (const d of [-1, 1]) fill(h, ell(d * 72, 22, 17, 12), C.pink, .45);
      const my = 62;
      if (talk > .08) { const hgt = 6 + talk * 26, m = P(q => { q.moveTo(-24, my - 6); q.quadraticCurveTo(0, my - 14, 24, my - 6); q.quadraticCurveTo(22, my + hgt, 0, my + hgt); q.quadraticCurveTo(-22, my + hgt, -24, my - 6); q.closePath(); }); fill(h, m, '#4A1720'); h.save(); h.clip(m); fill(h, ell(0, my + hgt, 16, 10), C.red); h.restore(); stroke(h, m, C.ink, 5); }
      else if (mouth === 'smile') stroke(h, P(q => { q.moveTo(-26, my - 4); q.quadraticCurveTo(0, my + 22, 26, my - 4); }), C.ink, 6);
      else if (mouth === 'grin') { const m = P(q => { q.moveTo(-34, my - 10); q.quadraticCurveTo(0, my - 2, 34, my - 10); q.quadraticCurveTo(26, my + 28, 0, my + 28); q.quadraticCurveTo(-26, my + 28, -34, my - 10); q.closePath(); }); fill(h, m, C.white); stroke(h, m, C.ink, 5); seg(h, -28, my + 7, 28, my + 7, C.ink, 3); }
      else if (mouth === 'flat') seg(h, -20, my + 4, 20, my + 2, C.ink, 6);
      else if (mouth === 'frown') stroke(h, P(q => { q.moveTo(-22, my + 14); q.quadraticCurveTo(0, my - 8, 22, my + 14); }), C.ink, 6);
      else if (mouth === 'o') { const m = ell(0, my + 8, 11, 14); fill(h, m, '#4A1720'); stroke(h, m, C.ink, 5); }
      else if (mouth === 'wavy') stroke(h, P(q => { q.moveTo(-28, my + 4); q.quadraticCurveTo(-18, my - 8, -9, my + 4); q.quadraticCurveTo(0, my + 16, 9, my + 4); q.quadraticCurveTo(18, my - 8, 28, my + 4); }), C.ink, 6);
      if (helmet) hardhat(h, 0, -72, 1.0, C.manila);
      if (siren) { const on = Math.sin(t * TAU * 1.6) > 0; const d = P(q => { q.moveTo(-34, -96); q.lineTo(-34, -124); q.quadraticCurveTo(-34, -160, 0, -160); q.quadraticCurveTo(34, -160, 34, -124); q.lineTo(34, -96); q.closePath(); }); if (on) alpha(h, .35 * siren, g => { fill(g, poly([[0, -130], [-330, -300], [-330, -20]]), C.red); fill(g, poly([[0, -130], [330, -300], [330, -20]]), C.red); }); fill(h, d, on ? '#FF6A55' : C.red); stroke(h, d, C.ink, 5); const b = rr(-46, -102, 92, 18, 6); fill(h, b, C.steelD); stroke(h, b, C.ink, 5); }
}
export function hardhat(ctx, x, y, s, col = C.manila) {
  at(ctx, x, y, s, 0, h => {
    const d = P(q => { q.moveTo(-92, 0); q.bezierCurveTo(-92, -96, 92, -96, 92, 0); q.closePath(); }); ink(h, d, col, { w: 6, off: [4, 4] }); shade(h, d, -92, -74, 184, 76, { ang: PI, a: .3, color: C.manilaD });
    const r = rr(-15, -82, 30, 84, 13); fill(h, r, col); stroke(h, r, C.ink, 5); const b = rr(-110, -10, 220, 22, 11); fill(h, b, col); stroke(h, b, C.ink, 6);
  });
}
const mix = (a, b, k) => { const h = v => [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)); const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };
export { mix, glove };

// ============ EVOLUSI: kura-kura juruaudit ============  asal = tapak kaki, muka ke kiri
export function evo(ctx, o) {
  const { x = 0, y = 0, s = 1, flip = 1, look = [-.4, .1], blink = 0, talk = 0, brow = .3, walk = 0, nod = 0, neck = 0, lh = [-210, -300], rh = [120, -270], hold = 'pen', clip = true, shadow = 1, breathe = 0 } = o;
  at(ctx, x, y, [s * flip, s], 0, c => {
    if (shadow) { c.save(); c.globalAlpha *= .22; c.fillStyle = C.ink; c.fill(ell(20, 6, 215, 22)); c.restore(); }
    const bob = walk ? Math.abs(Math.sin(walk)) * -10 : breathe * 4; const w1 = walk ? Math.sin(walk) * 26 : 0, u1 = walk ? Math.max(0, Math.cos(walk)) * 22 : 0, u2 = walk ? Math.max(0, -Math.cos(walk)) * 22 : 0;
    // ekor
    const tail = poly([[178, -92], [262, -58], [190, -52]]); fill(c, tail, C.tort); stroke(c, tail, C.ink, 6);
    // kaki
    for (const [X, d, u] of [[92, -w1, u2], [-52, w1, u1]]) { const L = P(q => { q.moveTo(X - 52 + d * .3, -150); q.lineTo(X - 58 + d, -u); q.quadraticCurveTo(X + d, 12 - u, X + 58 + d, -u); q.lineTo(X + 52 + d * .3, -150); q.closePath(); }); ink(c, L, C.tort, { w: 6, off: [4, 4] }); shade(c, L, X - 60, -150, 120, 155, { ang: PI, a: .4, color: C.shellD }); for (const k of [-34, -6, 22]) { const n = ell(X + d + k, -8 - u, 12, 9); fill(c, n, C.paper); stroke(c, n, C.ink, 4); } }
    c.translate(0, bob);
    // cengkerang
    const sh = P(q => { q.moveTo(-40, -470); q.bezierCurveTo(150, -520, 268, -360, 252, -210); q.bezierCurveTo(240, -90, 130, -56, 20, -62); q.bezierCurveTo(-60, -70, -80, -440, -40, -470); q.closePath(); });
    ink(c, sh, C.shell, { w: 7, off: [6, 6] }); shade(c, sh, -60, -500, 330, 450, { ang: PI - .6, a: .55, color: C.shellD });
    c.save(); c.clip(sh); for (const pts of [[[70, -500], [128, -400], [96, -286], [150, -178], [104, -50]], [[128, -400], [230, -392]], [[96, -286], [262, -262]], [[150, -178], [250, -150]], [[96, -286], [-30, -300]], [[128, -400], [10, -430]], [[150, -178], [0, -160]]]) stroke(c, poly(pts, false), C.shellD, 9); for (const [X, Y] of [[184, -330], [198, -218], [150, -450], [60, -350], [60, -230], [60, -110]]) stroke(c, ell(X, Y, 20, 16), C.shellL, 5, { a: .55 }); c.restore(); stroke(c, sh, C.ink, 7);
    const rim = P(q => { q.moveTo(-40, -470); q.bezierCurveTo(150, -520, 268, -360, 252, -210); q.bezierCurveTo(240, -90, 130, -56, 20, -62); }); stroke(c, rim, C.ink, 24); stroke(c, rim, C.shellL, 13);
    // lengan kanan (belakang)
    limb(c, [[40, -372], [150, -330], rh], 46, C.tortD, { line: 6 });
    // leher
    const nx = -62 + neck * -34, ny = -596 + nod * 12;
    const nk = P(q => { q.moveTo(-96, -418); q.quadraticCurveTo(-128 + neck * -10, -520, nx - 34, ny + 34); q.lineTo(nx + 46, ny + 38); q.quadraticCurveTo(0, -520, 34, -420); q.closePath(); });
    ink(c, nk, C.tort, { w: 7, off: [4, 4] }); shade(c, nk, -130, -610, 180, 210, { ang: PI / 2 + PI, a: .4, color: C.shellD }); for (const k of [0, 1, 2, 3]) stroke(c, P(q => { const Y = -448 - k * 30, X0 = -86 - k * 4 + neck * -5 * k; q.moveTo(X0, Y); q.quadraticCurveTo(X0 + 44, Y + 15, X0 + 90 - k * 3, Y); }), C.tortD, 6);
    // plastron
    const pl = P(q => { q.moveTo(-62, -446); q.bezierCurveTo(-176, -400, -180, -140, -78, -76); q.bezierCurveTo(-20, -52, 74, -70, 88, -150); q.bezierCurveTo(108, -290, 70, -440, 0, -452); q.closePath(); });
    ink(c, pl, C.tortL, { w: 7, off: [4, 4] }); shade(c, pl, -170, -450, 270, 390, { ang: PI, a: .38, color: C.tortD, len: .8 });
    c.save(); c.clip(pl); for (const Y of [-368, -286, -204, -128]) stroke(c, P(q => { q.moveTo(-190, Y - 6); q.quadraticCurveTo(-40, Y + 20, 110, Y - 8); }), C.tortD, 6); stroke(c, P(q => { q.moveTo(-34, -450); q.quadraticCurveTo(-54, -260, -14, -60); }), C.tortD, 6); c.restore();
    // tali kad
    stroke(c, P(q => { q.moveTo(-84, -432); q.quadraticCurveTo(-56, -330, -22, -318); q.quadraticCurveTo(14, -340, 22, -436); }), C.red, 10);
    at(c, -22, -280, 1, -.04, q => { const b = rr(-54, -36, 108, 76, 8); fill(q, b, C.paper); stroke(q, b, C.ink, 5); fill(q, rr(-54, -36, 108, 22, 6), C.red); text(q, 'AUDIT', 0, 22, { font: 'Form', size: 30 }); });
    // kepala
    at(c, nx, ny, 1, nod * .08 - .02, h => {
      const hd = P(q => { q.moveTo(70, 22); q.bezierCurveTo(96, -60, 34, -96, -26, -86); q.bezierCurveTo(-84, -78, -122, -40, -122, -2); q.bezierCurveTo(-122, 14, -112, 24, -96, 28); q.lineTo(-30, 42); q.bezierCurveTo(20, 60, 60, 52, 70, 22); q.closePath(); });
      // sanggul
      const bun = ell(48, -82, 40, 34); fill(h, bun, '#D9D6CF'); shade(h, bun, 8, -116, 80, 68, { ang: PI, a: .35, color: C.ink }); stroke(h, bun, C.ink, 6); stroke(h, P(q => { q.moveTo(24, -84); q.quadraticCurveTo(48, -106, 74, -80); }), C.ink, 4, { a: .6 }); seg(h, 4, -112, 102, -62, C.ink, 13); seg(h, 4, -112, 102, -62, C.manila, 7);
      const jaw = P(q => { q.moveTo(-92, 24); q.quadraticCurveTo(-84, 40 + talk * 34, -40, 50 + talk * 30); q.quadraticCurveTo(10, 60 + talk * 12, 40, 44); q.lineTo(-20, 30); q.closePath(); }); fill(h, jaw, talk > .1 ? '#4A1720' : C.tortD); stroke(h, jaw, C.ink, 6);
      if (talk > .1) { const lj = P(q => { q.moveTo(-86, 28 + talk * 26); q.quadraticCurveTo(-60, 56 + talk * 38, 0, 60 + talk * 22); q.quadraticCurveTo(30, 60, 42, 44); q.quadraticCurveTo(0, 48 + talk * 16, -86, 28 + talk * 26); q.closePath(); }); fill(h, lj, C.tort); stroke(h, lj, C.ink, 6); }
      ink(h, hd, C.tort, { w: 7, off: [4, 4] }); shade(h, hd, -122, -96, 210, 150, { ang: PI, a: .32, color: C.shellD, len: .8 });
      stroke(h, P(q => { q.moveTo(-120, 4); q.quadraticCurveTo(-70, 26, -10, 16); q.quadraticCurveTo(12, 12, 20, 0); }), C.ink, 6); fill(h, ell(-104, -16, 5, 4), C.ink);
      // mata + cermin mata separuh bulan
      for (const [ex, ey, r] of [[-70, -44, 21], [-6, -44, 24]]) { const e = ell(ex, ey, r, r * 1.06); fill(h, e, C.white); h.save(); h.clip(e); if (blink < .85) { fill(h, ell(ex + look[0] * 9, ey + 2 + look[1] * 9, 9.5, 11), C.ink); } fill(h, rr(ex - r - 3, ey - r - 5, r * 2 + 6, r * (blink > .85 ? 2.4 : .72 + blink * 1.5), 0), C.tortD); h.restore(); stroke(h, e, C.ink, 5); seg(h, ex - r, ey - r + r * (blink > .85 ? 1.6 : .72), ex + r, ey - r + r * (blink > .85 ? 1.6 : .72), C.ink, 5); seg(h, ex - r - 4, ey - r - 13 + brow * -8, ex + r + 2, ey - r - 13 + brow * 10 * (ex < -30 ? 1 : -1), C.ink, 9); }
      for (const [ex, r] of [[-72, 28], [-6, 31]]) { const g = P(q => { q.moveTo(ex - r, -38); q.lineTo(ex + r, -38); q.quadraticCurveTo(ex + r, -4, ex, -4); q.quadraticCurveTo(ex - r, -4, ex - r, -38); q.closePath(); }); fill(h, g, C.white, .28); stroke(h, g, C.redD, 6); } seg(h, -44, -36, -37, -36, C.redD, 6); stroke(h, P(q => { q.moveTo(25, -36); q.quadraticCurveTo(66, -30, 58, 30); }), C.manila, 5, { dash: [3, 9] });
    });
    // lengan kiri (depan) + papan klip
    if (clip) at(c, lh[0], lh[1] - 26, 1, -.14, q => { const b = rr(-66, -92, 132, 176, 8); fill(q, b, '#8A5A33'); stroke(q, b, C.ink, 6); fill(q, rr(-54, -74, 108, 148, 3), C.paper); for (let i = 0; i < 5; i++) seg(q, -40, -44 + i * 24, i % 2 ? 26 : 40, -44 + i * 24, C.ink, 4, { a: .5 }); const k = rr(-26, -104, 52, 24, 6); fill(q, k, C.steel); stroke(q, k, C.ink, 5); });
    limb(c, [[-104, -368], [-170, -300], [lh[0] + 6, lh[1] + 30]], 46, C.tort, { line: 6 }); for (const k of [-15, 2, 19]) { const n = ell(lh[0] - 4 + k * .7, lh[1] + 14 + k * .1, 8, 11); fill(c, n, C.paper); stroke(c, n, C.ink, 4); }
    // objek di tangan kanan
    at(c, rh[0], rh[1], 1, 0, q => {
      if (hold === 'pen') { seg(q, -26, 30, 34, -62, C.ink, 20); seg(q, -26, 30, 34, -62, C.red, 11); }
      if (hold === 'glass') { limb(q, [[0, 0], [-14, -40], [-28, -78]], 14, '#8A5A33', { line: 5 }); const g = ell(-52, -140, 72); fill(q, g, C.white, .3); stroke(q, g, C.ink, 20); stroke(q, g, C.steel, 10); }
      if (hold === 'scissor') { for (const d of [-1, 1]) at(q, 0, -20, 1, d * (.18 + (o.snip ?? 0) * .3), g => { const b = poly([[-7, 0], [0, -150], [9, 0]]); fill(g, b, C.steel); stroke(g, b, C.ink, 5); stroke(g, ell(d * -14, 26, 20, 24), C.ink, 18); stroke(g, ell(d * -14, 26, 20, 24), C.red, 9); }); }
      if (hold === 'stamp') { const b = rr(-46, 40, 92, 26, 5); limb(q, [[0, -30], [0, 20]], 30, '#8A5A33', { line: 5 }); fill(q, ell(0, -40, 27, 24), '#8A5A33'); stroke(q, ell(0, -40, 27, 24), C.ink, 5); fill(q, b, C.redD); stroke(q, b, C.ink, 5); }
      const f = ell(0, 0, 25, 23); fill(q, f, C.tortD); stroke(q, f, C.ink, 6); for (const k of [-13, 2, 16]) { const n = ell(k, -15, 7, 9); fill(q, n, C.paper); stroke(q, n, C.ink, 4); }
    });
  });
}

// ============ SRY: kontraktor berbentuk kromosom Y ============
export function sry(ctx, o) {
  const { x = 0, y = 0, s = 1, rot = 0, look = [0, 0], blink = 0, talk = 0, brow = 0, la = 0, ra = 0, mouth = 'smile', walk = 0, sweat = 0, mega = false } = o;
  at(ctx, x, y, s, rot, c => {
    c.save(); c.globalAlpha *= .25; c.fillStyle = C.ink; c.fill(ell(4, 4, 100, 14)); c.restore();
    const st = walk ? Math.sin(walk) * 24 : 0, u1 = walk ? Math.max(0, Math.cos(walk)) * 16 : 0, u2 = walk ? Math.max(0, -Math.cos(walk)) * 16 : 0;
    for (const [X, d, u] of [[-28, st, u1], [28, -st, u2]]) { limb(c, [[X, -92], [X + d * .5, -54], [X + d, -20 - u]], 30, C.ink, { line: 0 }); const b = P(q => { const A = X + d, B = -u; q.moveTo(A - 26, B); q.lineTo(A - 24, B - 38); q.lineTo(A + 16, B - 38); q.quadraticCurveTo(A + 40, B - 26, A + 40, B); q.closePath(); }); fill(c, b, '#8A5A33'); stroke(c, b, C.ink, 5); }
    // badan Y
    const A = (d, a) => { const ax = d * (128 + Math.sin(a) * 26), ay = -424 + a * 90; return [[d * 22, -262], [d * (74 + a * 16), -330 + a * 36], [ax, ay]]; };
    const L = A(-1, la), Rr = A(1, ra);
    const body = P(q => { q.moveTo(0, -100); q.lineTo(0, -262); });
    for (const p of [L, Rr]) limb(c, p, 74, C.manila, { line: 7 }); limb(c, body, 118, C.manila, { line: 7 });
    for (const p of [L, Rr]) { const q = P(k => { k.moveTo(...p[0]); k.quadraticCurveTo(...p[1], ...p[2]); }); stroke(c, q, C.manila, 72); } stroke(c, body, C.manila, 116);
    const tr = rr(-59, -300, 118, 250, 58); shade(c, tr, -59, -300, 118, 250, { ang: PI / 2 + PI, a: .3, color: C.manilaD });
    // ves
    c.save(); c.clip(rr(-60, -178, 120, 140, 50)); fill(c, rr(-70, -178, 140, 150, 0), C.orange); fill(c, rr(-70, -142, 140, 20, 0), C.moon); fill(c, rr(-70, -100, 140, 20, 0), C.moon); c.restore(); stroke(c, P(q => { q.moveTo(-59, -178); q.lineTo(59, -178); }), C.ink, 6); seg(c, 0, -178, 0, -46, C.ink, 5);
    stroke(c, P(q => { q.moveTo(-59, -262); q.lineTo(-59, -100); q.arc(0, -100, 59, PI, 0, true); q.lineTo(59, -262); }), C.ink, 7);
    text(c, 'SRY', -28, -146, { font: 'Form', size: 0 });
    // tangan
    glove(c, L[2][0], L[2][1], 34, -.3, o.lpose || 'fist'); c.save(); c.translate(...Rr[2]); c.scale(-1, 1); glove(c, 0, 0, 34, -.3, o.rpose || 'fist'); c.restore();
    if (mega) at(c, L[2][0] - 10, L[2][1] - 6, 1, -.1, q => { const m = poly([[-20, -18], [-120, -62], [-120, 62], [-20, 18]]); fill(q, m, C.red); stroke(q, m, C.ink, 6); const b = rr(-26, -22, 50, 44, 8); fill(q, b, C.paper); stroke(q, b, C.ink, 6); const r = ell(-120, 0, 16, 62); fill(q, r, C.redD); stroke(q, r, C.ink, 6); });
    // muka
    for (const d of [-1, 1]) { const ex = d * 25, ey = -248, e = ell(ex, ey, 19, 23); if (blink > .85) stroke(c, P(q => { q.moveTo(ex - 18, ey); q.quadraticCurveTo(ex, ey + 14, ex + 18, ey); }), C.ink, 6); else { fill(c, e, C.white); c.save(); c.clip(e); fill(c, ell(ex + look[0] * 8, ey + look[1] * 9, 10, 12), C.ink); fill(c, ell(ex + look[0] * 8 + 4, ey + look[1] * 9 - 5, 3.5), C.white); c.restore(); stroke(c, e, C.ink, 5); } seg(c, ex - 18, ey - 36 + d * brow * 9 * -1, ex + 18, ey - 36 + d * brow * 9, C.hair, 8); }
    if (talk > .08) { const m = ell(0, -204, 17 + talk * 5, 8 + talk * 17); fill(c, m, '#4A1720'); stroke(c, m, C.ink, 5); } else if (mouth === 'smile') stroke(c, P(q => { q.moveTo(-20, -210); q.quadraticCurveTo(0, -192, 20, -210); }), C.ink, 6); else if (mouth === 'grit') { const m = rr(-24, -214, 48, 20, 7); fill(c, m, C.white); stroke(c, m, C.ink, 5); for (const k of [-10, 0, 10]) seg(c, k, -212, k, -196, C.ink, 3); } else { const m = ell(0, -204, 10, 12); fill(c, m, '#4A1720'); stroke(c, m, C.ink, 5); }
    hardhat(c, 0, -296, .86, C.paper); text(c, 'SRY', 0, -318, { font: 'Form', size: 0 });
    at(c, 0, -330, 1, 0, q => { const b = rr(-34, -20, 68, 34, 6); fill(q, b, C.red); stroke(q, b, C.ink, 5); text(q, 'SRY', 0, 8, { font: 'Form', size: 28, color: C.paper }); });
    if (sweat) for (const [X, Y, k] of [[-92, -268, 0], [94, -286, .5]]) { const p = (sweat * 1.3 + k) % 1; alpha(c, 1 - p, q => at(q, X + (X < 0 ? -1 : 1) * p * 30, Y - 20 + p * 40, 1, 0, z => { const d = P(w => { w.moveTo(0, -16); w.quadraticCurveTo(14, 6, 0, 10); w.quadraticCurveTo(-14, 6, 0, -16); w.closePath(); }); fill(z, d, '#BFE3FF'); stroke(z, d, C.ink, 4); })); }
  });
}

// ============ AMIR ============  asal = tengah pinggang; dada di y ≈ -290
export function amir(ctx, o) {
  const { x = 0, y = 0, s = 1, look = [0, 0], blink = 0, brow = 0, mouth = 'flat', tilt = 0, armL = 'hip', armR = 'brush', brushT = 0, faces = 0, wave = 0, breathe = 0, facesTalk = 0, facesLook = [0, 0], t = 0, blueprint = 0, scratch = 0 } = o;
  at(ctx, x, y, s, 0, c => {
    const by = breathe * 5;
    // lengan belakang: bercekak pinggang (kiri skrin)
    if (armL === 'hip') { const p = P(q => { q.moveTo(-222, -392 + by); q.quadraticCurveTo(-392, -230, -330, -130); q.quadraticCurveTo(-300, -60, -196, -44); }); limb(c, p, 84, C.skin, { line: 7 }); }
    else { const p = P(q => { q.moveTo(-222, -392 + by); q.quadraticCurveTo(-300, -220, -286, 20); }); limb(c, p, 84, C.skin, { line: 7 }); }
    // leher
    const nk = P(q => { q.moveTo(-68, -560); q.lineTo(-76, -440); q.lineTo(76, -440); q.lineTo(68, -560); q.closePath(); }); fill(c, nk, C.skinD); stroke(c, nk, C.ink, 7);
    // badan
    const tor = P(q => { q.moveTo(-84, -470 + by); q.bezierCurveTo(-170, -462 + by, -262, -452 + by, -268, -372 + by); q.bezierCurveTo(-262, -260, -206, -190, -214, -96); q.bezierCurveTo(-216, -40, -206, 10, -196, 60); q.lineTo(196, 60); q.bezierCurveTo(206, 10, 216, -40, 214, -96); q.bezierCurveTo(206, -190, 262, -260, 268, -372 + by); q.bezierCurveTo(262, -452 + by, 170, -462 + by, 84, -470 + by); q.quadraticCurveTo(0, -430 + by, -84, -470 + by); q.closePath(); });
    ink(c, tor, C.skin, { w: 7, off: [6, 6] }); shade(c, tor, -270, -470, 540, 530, { ang: PI / 2 + PI - .35, a: .42, color: C.skinD, len: .72 });
    // garisan dada, perut, pusat
    stroke(c, P(q => { q.moveTo(-190, -262 + by); q.quadraticCurveTo(-104, -196 + by, -26, -240 + by); }), C.skinD, 8); stroke(c, P(q => { q.moveTo(190, -262 + by); q.quadraticCurveTo(104, -196 + by, 26, -240 + by); }), C.skinD, 8);
    stroke(c, P(q => { q.moveTo(-150, -452 + by); q.quadraticCurveTo(-80, -424 + by, -28, -436 + by); }), C.skinD, 7); stroke(c, P(q => { q.moveTo(150, -452 + by); q.quadraticCurveTo(80, -424 + by, 28, -436 + by); }), C.skinD, 7);
    stroke(c, P(q => { q.moveTo(-10, -72); q.quadraticCurveTo(0, -56, 10, -72); }), C.ink, 6); stroke(c, P(q => { q.moveTo(-120, -16); q.quadraticCurveTo(0, 26, 120, -16); }), C.skinD, 7);
    // Kiri & Kanan (saiz sebenar di dada)
    for (const d of [-1, 1]) at(c, d * 112, -300 + by, .31, 0, q => {
      const w = d < 0 ? 'kiri' : 'kanan', ex = o[w] || {}; q.rotate(faces ? osc(t, 1.1, d) * .04 * faces : 0);
      if (wave) { const a = osc(t, 2.2, d) * .35; limb(q, [[d * 92, 30], [d * 160, 10], [d * (176 + a * 40), -90]], 22, C.put, { line: 6 }); q.save(); q.translate(d * (176 + a * 40), -102); q.scale(d * -1, 1); glove(q, 0, 0, 24, a, 'open'); q.restore(); }
      putHead(q, { who: w, alive: faces, blink, look: facesLook, ...ex });
    });
    // kain pelikat
    const kn = P(q => { q.moveTo(-212, 24); q.quadraticCurveTo(0, 58, 212, 24); q.lineTo(268, 760); q.lineTo(-268, 760); q.closePath(); });
    fill(c, kn, '#7A2F52'); c.save(); c.clip(kn); for (let i = -5; i <= 5; i++) { fill(c, poly([[i * 58 - 9, 0], [i * 58 + 9, 0], [i * 72 + 12, 760], [i * 72 - 12, 760]]), '#3F7F69', .9); seg(c, i * 58 + 26, 0, i * 72 + 32, 760, C.manila, 4, { a: .8 }); } for (let j = 0; j < 11; j++) { stroke(c, P(q => { q.moveTo(-300, 60 + j * 66); q.quadraticCurveTo(0, 96 + j * 66, 300, 60 + j * 66); }), '#3F7F69', 20, { a: .62 }); stroke(c, P(q => { q.moveTo(-300, 92 + j * 66); q.quadraticCurveTo(0, 128 + j * 66, 300, 92 + j * 66); }), C.manila, 4, { a: .7 }); } c.restore(); shade(c, kn, -268, 24, 536, 736, { ang: PI, a: .35, color: C.ink }); stroke(c, kn, C.ink, 7);
    const wb = P(q => { q.moveTo(-216, 14); q.quadraticCurveTo(0, 50, 216, 14); q.lineTo(218, 62); q.quadraticCurveTo(0, 100, -218, 62); q.closePath(); }); fill(c, wb, '#8F3B62'); stroke(c, wb, C.ink, 6); const knot = ell(22, 66, 46, 30, .15); fill(c, knot, '#8F3B62'); stroke(c, knot, C.ink, 6); stroke(c, P(q => { q.moveTo(-6, 58); q.quadraticCurveTo(22, 82, 52, 66); }), C.ink, 5);
    // kepala
    at(c, 0, -600, 1, tilt, h => {
      for (const d of [-1, 1]) { const e = ell(d * 128, 6, 30, 42, d * .12); fill(h, e, C.skinD); stroke(h, e, C.ink, 7); stroke(h, P(q => { q.moveTo(d * 120, -12); q.quadraticCurveTo(d * 144, 2, d * 126, 24); }), C.ink, 5); }
      const f = P(q => { q.moveTo(-122, -72); q.bezierCurveTo(-134, 40, -106, 126, 0, 132); q.bezierCurveTo(106, 126, 134, 40, 122, -72); q.bezierCurveTo(112, -150, -112, -150, -122, -72); q.closePath(); });
      ink(h, f, C.skin, { w: 7, off: [5, 5] }); shade(h, f, -130, -140, 260, 275, { ang: PI / 2 + PI - .3, a: .38, color: C.skinD, len: .7 }); shade(h, f, -130, 40, 260, 95, { ang: PI, a: .2, color: C.ink, len: 1 });
      const hr = P(q => { q.moveTo(-134, -34); q.bezierCurveTo(-168, -120, -132, -196, -72, -184); q.bezierCurveTo(-56, -232, 6, -220, 14, -196); q.bezierCurveTo(56, -236, 116, -212, 106, -170); q.bezierCurveTo(158, -158, 160, -90, 134, -34); q.bezierCurveTo(128, -84, 98, -96, 60, -92); q.bezierCurveTo(20, -112, -22, -80, -60, -96); q.bezierCurveTo(-100, -100, -126, -82, -134, -34); q.closePath(); }); fill(h, hr, C.hair); stroke(h, hr, C.ink, 7); for (const [a, b, c1, d] of [[-90, -160, -60, -118], [-20, -196, -8, -120], [60, -188, 66, -116]]) stroke(h, P(q => { q.moveTo(a, b); q.quadraticCurveTo(a - 10, (b + d) / 2, c1, d); }), '#3B3650', 6);
      for (const d of [-1, 1]) { const ex = d * 52, ey = -24, e = ell(ex, ey, 30, 27); if (blink > .85) stroke(h, P(q => { q.moveTo(ex - 28, ey); q.quadraticCurveTo(ex, ey + 18, ex + 28, ey); }), C.ink, 7); else { fill(h, e, C.white); h.save(); h.clip(e); fill(h, ell(ex + look[0] * 14, ey + look[1] * 13, 13, 14), C.ink); fill(h, ell(ex + look[0] * 14 + 5, ey + look[1] * 13 - 5, 4), C.white); const L0 = (o.lid ?? .3); fill(h, rr(ex - 34, ey - 32, 68, 58 * L0, 0), C.skinD); h.restore(); stroke(h, e, C.ink, 6); seg(h, ex - 28, ey - 30 + 58 * (o.lid ?? .3), ex + 28, ey - 30 + 58 * (o.lid ?? .3), C.ink, 6); } stroke(h, P(q => { q.moveTo(ex - 34, ey - 42 - brow * 14 + (d < 0 ? 5 : -2)); q.quadraticCurveTo(ex, ey - 60 - brow * 16, ex + 34, ey - 42 - brow * 14 + (d < 0 ? -2 : 5)); }), C.hair, 15); }
      const n = P(q => { q.moveTo(-14, -16); q.quadraticCurveTo(-44, 38, -14, 44); q.quadraticCurveTo(0, 52, 14, 44); q.quadraticCurveTo(44, 38, 14, -16); }); fill(h, n, C.skinD, .55); stroke(h, P(q => { q.moveTo(-24, 22); q.quadraticCurveTo(-32, 46, -8, 44); q.quadraticCurveTo(0, 52, 8, 44); q.quadraticCurveTo(32, 46, 24, 22); }), C.ink, 6);
      const ms = P(q => { q.moveTo(0, 60); q.quadraticCurveTo(-32, 48, -58, 78); q.quadraticCurveTo(-28, 76, 0, 74); q.quadraticCurveTo(28, 76, 58, 78); q.quadraticCurveTo(32, 48, 0, 60); q.closePath(); }); fill(h, ms, C.hair);
      if (mouth === 'smile') stroke(h, P(q => { q.moveTo(-40, 88); q.quadraticCurveTo(0, 116, 40, 88); }), C.ink, 7); else if (mouth === 'o') { const m = ell(0, 98, 14, 13); fill(h, m, '#4A1720'); stroke(h, m, C.ink, 5); } else if (mouth === 'foam') { fill(h, ell(-6, 96, 40, 18), C.white); fill(h, ell(20, 104, 24, 16), C.white); fill(h, ell(-26, 106, 20, 14), C.white); stroke(h, ell(-4, 97, 30, 10), C.ink, 5, { a: .5 }); } else seg(h, -24, 94, 26, 92, C.ink, 7);
    });
    // lengan depan (kanan skrin)
    if (armR === 'brush') { const bx = brushT ? osc(t, 4.2) * 14 * brushT : 0; const hx = 100 + bx, hy = -492; limb(c, P(q => { q.moveTo(226, -388 + by); q.quadraticCurveTo(376, -262, 298, -330); q.quadraticCurveTo(232, -420, hx + 26, hy + 18); }), 78, C.skin, { line: 7 }); at(c, hx, hy, 1, 0, q => { seg(q, -104, -18, 60, 14, C.ink, 22); seg(q, -104, -18, 60, 14, C.red, 12); const b = rr(-116, -44, 46, 24, 5); fill(q, b, C.paper); stroke(q, b, C.ink, 5); const h = ell(26, 8, 42, 38); fill(q, h, C.skin); stroke(q, h, C.ink, 7); for (const k of [-14, 6, 26]) seg(q, -10 + k * .2, k * .8, 14 + k * .2, k * .9, C.ink, 5); }); }
    else if (armR === 'scratch') { const a = osc(t, 3.4) * 8 * scratch; limb(c, P(q => { q.moveTo(226, -388 + by); q.quadraticCurveTo(420, -520, 330, -640); q.quadraticCurveTo(270, -730, 150 + a, -752); }), 78, C.skin, { line: 7 }); const h = ell(136 + a, -752, 42, 38); fill(c, h, C.skin); stroke(c, h, C.ink, 7); for (const k of [-16, 2, 20]) seg(c, 104 + a, -760 + k, 126 + a, -758 + k, C.ink, 5); }
    else if (armR === 'thumb') { limb(c, P(q => { q.moveTo(226, -388 + by); q.quadraticCurveTo(400, -250, 344, -210); q.quadraticCurveTo(300, -200, 262, -330); }), 78, C.skin, { line: 7 }); at(c, 262, -352, 1, 0, q => { limb(q, [[-8, 0], [-14, -34], [-16, -66]], 24, C.skin, { line: 6 }); const h = ell(0, 0, 44, 40); fill(q, h, C.skin); stroke(q, h, C.ink, 7); for (const k of [-10, 8, 26]) seg(q, -30, k, 6, k, C.ink, 5); }); }
    else { limb(c, P(q => { q.moveTo(222, -392 + by); q.quadraticCurveTo(300, -220, 286, 20); }), 84, C.skin, { line: 7 }); }
  });
}
