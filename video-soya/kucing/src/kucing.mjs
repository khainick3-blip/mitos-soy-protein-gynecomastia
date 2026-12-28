// Oyen. Asal = tengah tapak kaki, tinggi lebih kurang 620. e: bosan|kejut|garang|tidur|gaya|senyum|sedih
import { K, KU, ME, P, TAU, at, ell, fill, garis, ink, lerp, poly, rr, stroke, teks } from './lib.mjs';
const O = '#F49A3C', G = '#D8701C', C = '#FFEBCB', PINK = '#FF9C94';
export function kucing(c, { x = 0, y = 0, s = 1, t = 0, e = 'bosan', kepala = 0, pandang = [0, 0], kelip = 0, sarung = 0, mulut = 0, cakar = 0, napas = 1, tali = 1, separuh = 0 }) {
  const nf = Math.sin(t * 2.1) * napas; at(c, x, y, s, 0, q => {
    if (!separuh) { q.save(); q.globalAlpha *= .3; fill(q, ell(10, 2, 230, 26), K); q.restore(); }
    // ekor
    const w = Math.sin(t * 2.6) * 34, ek = P(p => { p.moveTo(130, -60); p.bezierCurveTo(290, -20, 330 + w * .4, -170, 250 + w, -250); }); stroke(q, ek, K, 74); stroke(q, ek, O, 56);
    const hj = P(p => { p.moveTo(276 + w * .86, -214); p.quadraticCurveTo(268 + w, -240, 250 + w, -250); }); stroke(q, hj, C, 54);
    // badan
    const B = P(p => { p.moveTo(-104, -330); p.bezierCurveTo(-210 - nf * 3, -220, -226 - nf * 3, -10, -150, -4); p.lineTo(150, -4); p.bezierCurveTo(226 + nf * 3, -10, 210 + nf * 3, -220, 104, -330); p.closePath(); }); ink(q, B, O, 9); q.save(); q.clip(B); fill(q, ell(0, -92, 104, 150), C); for (const d of [-1, 1]) for (let i = 0; i < 3; i++) stroke(q, P(p => { p.moveTo(d * 230, -210 + i * 58); p.quadraticCurveTo(d * 160, -200 + i * 60, d * (132 + i * 6), -176 + i * 58); }), G, 22); q.restore(); stroke(q, B, K, 9);
    // tapak
    for (const d of [-1, 1]) { ink(q, ell(d * 82, -20, 62, 32), C, 8); for (const k of [-18, 18]) garis(q, d * 82 + k, -30, d * 82 + k, -10, K, 5); }
    const kaki = d => { const up = sarung || (cakar && d > 0) ? 1 : 0, X = d * (up ? 168 : 74), Y = up ? (cakar && d > 0 ? lerp(-150, -420, cakar) : -232 + Math.sin(t * 7 + d) * 10 * sarung) : -84; const a = P(p => { p.moveTo(d * 112, -262); p.quadraticCurveTo(d * (up ? 214 : 124), -150, X, Y); }); stroke(q, a, K, 74); stroke(q, a, O, 57); if (sarung) at(q, X, Y, 1, d * .25, z => { ink(z, ell(0, -14, 64, 58), ME, 9); ink(z, ell(-d * 46, -4, 24, 30), ME, 8); ink(z, rr(-42, 28, 84, 32, 12), '#FFF6E0', 7); fill(z, ell(16, -38, 16, 9, -.4), '#ffffff88'); }); else { ink(q, ell(X, Y, 42, 35), C, 8); if (cakar && d > 0) for (const k of [-20, 0, 20]) ink(q, poly([[X + k - 7, Y - 26], [X + k + 7, Y - 26], [X + k + 3, Y - 58]]), '#fff', 5); } };
    if (!separuh || cakar || sarung) { kaki(-1); kaki(1); }
    if (tali) { stroke(q, P(p => { p.moveTo(-96, -322); p.quadraticCurveTo(0, -270, 96, -322); }), K, 34); stroke(q, P(p => { p.moveTo(-96, -322); p.quadraticCurveTo(0, -270, 96, -322); }), '#2FA6D8', 20); ink(q, ell(0, -280, 21), KU, 6); garis(q, -9, -276, 9, -276, K, 5); }
    // kepala
    at(q, 0, -330 - nf * 4, 1, kepala + (e === 'tidur' ? .22 : 0), h => {
      for (const d of [-1, 1]) { const g = e === 'garang' ? 26 : e === 'sedih' ? 18 : 0; ink(h, P(p => { p.moveTo(d * 66, -196); p.quadraticCurveTo(d * (128 + g), -292 + g, d * (150 + g), -280 + g * 1.6); p.quadraticCurveTo(d * 178, -200, d * 160, -120); p.closePath(); }), O, 9); fill(h, poly([[d * 96, -196], [d * (138 + g * .8), -252 + g * 1.4], [d * 148, -160]]), PINK); }
      const M = P(p => { p.moveTo(0, -226); p.bezierCurveTo(120, -230, 192, -160, 188, -84); p.bezierCurveTo(186, 6, 96, 40, 0, 40); p.bezierCurveTo(-96, 40, -186, 6, -188, -84); p.bezierCurveTo(-192, -160, -120, -230, 0, -226); }); ink(h, M, O, 9); h.save(); h.clip(M);
      for (const [a, b] of [[0, 62], [-42, 46], [42, 46]]) garis(h, a, -232, a * .9, -232 + b, G, 20); for (const d of [-1, 1]) for (const Y of [-84, -44]) stroke(h, P(p => { p.moveTo(d * 200, Y); p.quadraticCurveTo(d * 164, Y - 4, d * 142, Y + 6); }), G, 17);
      fill(h, ell(-38, -18, 58, 44), C); fill(h, ell(38, -18, 58, 44), C); fill(h, ell(0, 22, 40, 26), C); h.restore(); stroke(h, M, K, 9);
      for (const d of [-1, 1]) { const X = d * 76, Y = -96, tutup = kelip || e === 'tidur' || e === 'senyum';
        if (tutup) stroke(h, P(p => { const k = e === 'senyum' ? -26 : 16; p.moveTo(X - 32, Y + 4); p.quadraticCurveTo(X, Y + 4 + k, X + 32, Y + 4); }), K, 10);
        else { const R = e === 'kejut' ? 46 : 40, m = ell(X, Y, R, R + 2); ink(h, m, '#FFF9D8', 8); h.save(); h.clip(m); const pk = e === 'kejut' ? [9, 13] : e === 'garang' ? [8, 30] : e === 'sedih' ? [26, 30] : [15, 30]; fill(h, ell(X, Y, R, R), e === 'sedih' ? '#8FD36A' : '#B8DC5A'); fill(h, ell(X + pandang[0], Y + pandang[1] + (e === 'bosan' || e === 'gaya' ? 6 : 0), ...pk), K); fill(h, ell(X + pandang[0] + 8, Y + pandang[1] - 10, 6), '#fff');
          if (e === 'bosan') { fill(h, rr(X - 60, Y - 70, 120, 62, 0), O); garis(h, X - 60, Y - 8, X + 60, Y - 8, K, 9); } if (e === 'garang') { fill(h, poly([[X - d * 60, Y - 6], [X + d * 60, Y - 54], [X + d * 60, Y - 90], [X - d * 60, Y - 90]]), O); garis(h, X - d * 50, Y - 8, X + d * 50, Y - 48, K, 11); } h.restore(); stroke(h, m, K, 8); } }
      ink(h, P(p => { p.moveTo(-17, -48); p.quadraticCurveTo(0, -58, 17, -48); p.quadraticCurveTo(10, -30, 0, -26); p.quadraticCurveTo(-10, -30, -17, -48); }), PINK, 6);
      if (mulut > .08) { const m = ell(0, -2 + mulut * 12, 22 + mulut * 8, 8 + mulut * 30); garis(h, 0, -26, 0, -12, K, 7); ink(h, m, '#5A1420', 7); h.save(); h.clip(m); fill(h, ell(0, 18 + mulut * 26, 18, 16), PINK); for (const d of [-1, 1]) fill(h, poly([[d * 12 - 6, -20 + mulut * 2], [d * 12 + 6, -20 + mulut * 2], [d * 12, 2 + mulut * 4]]), '#fff'); h.restore(); }
      else { const v = e === 'garang' || e === 'sedih' || e === 'bosan' ? -3 : 9; stroke(h, P(p => { p.moveTo(-32, -8 - v * .4); p.quadraticCurveTo(-16, 2 + v, 0, -12); p.quadraticCurveTo(16, 2 + v, 32, -8 - v * .4); p.moveTo(0, -26); p.lineTo(0, -12); }), K, 7); }
      for (const d of [-1, 1]) for (const [a, b] of [[-24, -40], [-10, -8], [6, 22]]) garis(h, d * 88, a, d * 232, b - (e === 'garang' ? 14 : 0), K, 5);
      if (e === 'gaya') { for (const d of [-1, 1]) ink(h, rr(d * 76 - 58, -134, 116, 66, 22), '#17121F', 8); garis(h, -20, -112, 20, -112, K, 14); for (const d of [-1, 1]) garis(h, d * 76 - 30, -120, d * 76 - 6, -90, '#ffffff66', 9); garis(h, 134, -112, 184, -130, K, 11); garis(h, -134, -112, -184, -130, K, 11); }
    }); }); }
export function zzz(c, x, y, t, k = 1) { for (let i = 0; i < 3; i++) { const u = (t * .45 + i / 3) % 1; at(c, x + u * 110 + Math.sin(u * 7) * 14, y - u * 190, k * (.5 + u * .8), .15, q => { q.globalAlpha *= Math.min(1, (1 - u) * 2.2, u * 6); teks(q, 'Z', 0, 0, 92, { f: 'Tajuk', o: K, ow: 20, col: '#CFE8FF' }); }); } }
