import { K, KU, PU, ME, KULIT, KULITD, P, TAU, at, ell, fill, garis, ink, lerp, poly, rr, stroke } from './lib.mjs';
const SEL = '#26325E', RAMBUT = '#17121F';
// Asal = antara dua kaki. Tinggi lebih kurang 780. e: senyum|gelak|takut|terkejut|sedih|jerit|loya
export function orang(c, { x = 0, y = 0, s = 1, e = 'senyum', lh = [-150, -330], rh = [150, -330], kepala = 0, kelip = 0, mulut = 0, baju = PU, logo = ME, rambut = RAMBUT, topi, kulit = KULIT, pandang = [0, 0], pegang, belakang = 0, separuh = 0, condong = 0 }) {
  at(c, x, y, s, condong, q => {
    if (!separuh) { q.save(); q.globalAlpha *= .3; fill(q, ell(0, 4, 170, 22), K); q.restore();
      for (const d of [-1, 1]) { stroke(q, P(p => { p.moveTo(d * 38, -330); p.lineTo(d * 58, -30); }), K, 86); stroke(q, P(p => { p.moveTo(d * 38, -330); p.lineTo(d * 58, -30); }), SEL, 72); at(q, d * 58, 0, [d, 1], 0, z => ink(z, P(p => { p.moveTo(-42, 2); p.quadraticCurveTo(-46, -44, 0, -44); p.quadraticCurveTo(60, -40, 58, 2); p.closePath(); }), ME, 7)); } }
    const lengan = (S, T) => { const m = [(S[0] + T[0]) / 2 + Math.sign(S[0]) * 34, (S[1] + T[1]) / 2 + 34]; const p = P(o => { o.moveTo(...S); o.quadraticCurveTo(...m, ...T); }); stroke(q, p, K, 60); stroke(q, p, kulit, 46); ink(q, ell(T[0], T[1], 33), kulit, 7);
      const u = P(o => { o.moveTo(...S); o.lineTo(lerp(S[0], m[0], .75), lerp(S[1], m[1], .75)); }); stroke(q, u, K, 94); stroke(q, u, baju, 80); };
    const L = () => lengan([-92, -545], lh), R = () => lengan([92, -545], rh);
    if (belakang & 1) L(); if (belakang & 2) R();
    ink(q, P(p => { p.moveTo(-70, -590); p.quadraticCurveTo(-140, -585, -128, -500); p.lineTo(-104, -300); p.quadraticCurveTo(0, -280, 104, -300); p.lineTo(128, -500); p.quadraticCurveTo(140, -585, 70, -590); p.closePath(); }), baju, 7); fill(q, rr(-26, -480, 52, 18, 8), logo);
    ink(q, rr(-32, -640, 64, 70, 20), KULITD === kulit ? kulit : kulit, 7);
    at(q, 0, -620, 1, kepala, h => {
      for (const d of [-1, 1]) ink(h, ell(d * 98, -84, 20, 26), kulit, 7);
      ink(h, P(p => { p.moveTo(-96, -150); p.quadraticCurveTo(-104, 0, 0, 8); p.quadraticCurveTo(104, 0, 96, -150); p.quadraticCurveTo(0, -220, -96, -150); }), kulit, 7);
      ink(h, P(p => { p.moveTo(-104, -96); p.quadraticCurveTo(-130, -218, -20, -226); p.quadraticCurveTo(120, -240, 106, -96); p.quadraticCurveTo(92, -142, 60, -152); p.quadraticCurveTo(-30, -136, -84, -152); p.quadraticCurveTo(-98, -132, -104, -96); }), rambut, 6);
      if (topi) { ink(h, P(p => { p.moveTo(-112, -140); p.quadraticCurveTo(-110, -250, 0, -250); p.quadraticCurveTo(110, -250, 112, -140); p.closePath(); }), topi, 7); ink(h, rr(-124, -158, 170, 30, 15), topi, 7); }
      if (e === 'loya') { h.save(); h.globalAlpha *= .3; fill(h, ell(0, -50, 88, 62), '#7FB23A'); h.restore(); }
      const cemas = e === 'takut' || e === 'sedih' || e === 'terkejut', by = e === 'terkejut' ? -136 : -122;
      for (const d of [-1, 1]) { const tilt = cemas ? 9 : e === 'jerit' ? -13 : 0; garis(h, d * 62, by + tilt, d * 24, by - tilt, K, 11);
        const X = d * 42 + pandang[0], Y = -84 + pandang[1]; if (e === 'loya') stroke(h, P(p => { p.moveTo(d * 62, Y - 14); p.lineTo(d * 26, Y); p.lineTo(d * 62, Y + 14); }), K, 9); else if (kelip || e === 'gelak') stroke(h, P(p => { p.moveTo(X - 18, Y + 6); p.quadraticCurveTo(X, Y - (e === 'gelak' ? 16 : -6), X + 18, Y + 6); }), K, 8); else if (e === 'terkejut' || e === 'takut') { ink(h, ell(d * 42, Y, 22, 26), '#fff', 6); fill(h, ell(X, Y, 9), K); } else { fill(h, ell(X, Y, 11, 15), K); fill(h, ell(X + 4, Y - 6, 4), '#fff'); } }
      stroke(h, P(p => { p.moveTo(-2, -70); p.quadraticCurveTo(12, -52, -4, -48); }), KULITD, 7);
      const buka = Math.max(mulut, e === 'terkejut' ? .75 : e === 'jerit' ? .6 : e === 'gelak' ? .55 : 0);
      if (buka > .08) { const w = e === 'terkejut' ? 20 : 34, z = 8 + buka * 38; const m = P(p => { if (e === 'terkejut') p.ellipse(0, -20, w, z * .7, 0, 0, TAU); else { p.moveTo(-w, -34); p.quadraticCurveTo(0, -30, w, -34); p.quadraticCurveTo(w * .7, -34 + z, 0, -34 + z); p.quadraticCurveTo(-w * .7, -34 + z, -w, -34); } }); ink(h, m, '#4A0E17', 6); h.save(); h.clip(m); fill(h, ell(0, -26 + z, 22, 14), '#E8596A'); if (e !== 'terkejut') fill(h, rr(-w, -40, w * 2, 13, 3), '#fff'); h.restore(); }
      else if (e === 'loya') { ink(h, P(p => { p.moveTo(-4, -26); p.lineTo(34, -26); p.quadraticCurveTo(38, 14, 16, 14); p.quadraticCurveTo(-6, 14, -4, -26); }), '#F0788A', 6); stroke(h, P(p => { p.moveTo(-40, -22); p.quadraticCurveTo(-22, -40, -4, -26); p.quadraticCurveTo(14, -14, 42, -30); }), K, 8); garis(h, 15, -22, 16, -4, '#B8485C', 4); }
      else { const v = cemas ? -12 : 14; stroke(h, P(p => { p.moveTo(-26, -26); p.quadraticCurveTo(0, -26 + v, 26, -26); }), K, 8); }
      if (cemas) at(h, 82, -168, 1, 0, z => ink(z, P(p => { p.moveTo(0, -24); p.quadraticCurveTo(20, 6, 0, 14); p.quadraticCurveTo(-20, 6, 0, -24); }), '#8FD8FF', 5));
    });
    if (pegang) pegang(q); if (!(belakang & 1)) L(); if (!(belakang & 2)) R();
  });
}
