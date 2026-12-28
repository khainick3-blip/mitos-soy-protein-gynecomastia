import { C, W, alpha, at, clamp, ease, fill, measure, pr, rr, stroke, text } from './lib.mjs';
const SIZE = 76, MAXW = 900, Y = 1448;
const NAME = { E: ['EVOLUSI', C.shell], K: ['KIRI', C.putD], S: ['SRY', C.orange] };
let cache;
// pecahkan ayat kepada kumpulan pendek yang selesa dibaca
function build(ctx, tm) {
  const groups = [];
  for (const L of tm.lines) {
    if (L.id === 'n1') continue; // tajuk besar sudah jadi sari kata
    let cur = [], len = 0; const push = () => { if (cur.length) groups.push({ id: L.id, who: L.who, words: cur }); cur = []; len = 0; };
    L.words.forEach((w, i) => { const l = w.w.length; if (cur.length && (len + l + 1 > 27 || cur.length >= 5)) push(); cur.push(w); len += l + 1; const rest = L.words.slice(i + 1); if (/[.?!]$/.test(w.w) || (/,$/.test(w.w) && len > 12 && rest.length > 1)) push(); });
    push();
  }
  // elak kumpulan satu perkataan pendek di hujung ayat
  for (let i = 1; i < groups.length; i++) { const g = groups[i], p = groups[i - 1]; if (g.id === p.id && g.words.length === 1 && !/[.?!]$/.test(p.words.at(-1).w) && p.words.length > 2) g.words.unshift(p.words.pop()); }
  groups.forEach((g, i) => {
    g.t0 = g.words[0].t0 - .04; const n = groups[i + 1]; const end = g.words.at(-1).t1; g.t1 = n ? Math.min(n.words[0].t0 - .04, end + .55) : end + .8; g.t1 = Math.min(g.t1, Math.max(end + .06, tm.scenes[tm.by[g.id].scene].t1 + .05));
    const ws = g.words.map(w => measure(ctx, w.w, 'Cap', SIZE)), sp = measure(ctx, ' ', 'Cap', SIZE) * 1.05;
    const total = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1); let lines = [[]];
    if (total > MAXW) { let best = 1, bd = 1e9; for (let k = 1; k < ws.length; k++) { const a = ws.slice(0, k).reduce((x, y) => x + y, 0) + sp * (k - 1), b = ws.slice(k).reduce((x, y) => x + y, 0) + sp * (ws.length - k - 1); if (Math.max(a, b) < bd) { bd = Math.max(a, b); best = k; } } lines = [g.words.slice(0, best), g.words.slice(best)]; } else lines = [g.words];
    let q = 0; g.rows = lines.map(r => { const w = r.map(() => ws[q++]); return { r, w, tot: w.reduce((a, b) => a + b, 0) + sp * (r.length - 1) }; }); g.sp = sp; g.k = Math.min(1, MAXW / Math.max(...g.rows.map(r => r.tot)));
  });
  return groups;
}
export function captions(ctx, t, tm) {
  cache ??= build(ctx, tm); const g = cache.find(g => t >= g.t0 && t < g.t1); if (!g) return;
  const k = pr(t, g.t0, g.t0 + .14, ease.backS); const LH = 86;
  at(ctx, W / 2, Y, g.k * (.9 + .1 * k), 0, c => {
    const y0 = -(g.rows.length - 1) * LH / 2 + 24;
    if (NAME[g.who]) { const [n, col] = NAME[g.who], w = measure(c, n, 'Form', 32, 2) + 44, y = y0 - SIZE - 34; const b = rr(-w / 2, y - 22, w, 46, 8); fill(c, b, col); stroke(c, b, C.ink, 5); text(c, n, 1, y + 12, { font: 'Form', size: 32, color: C.paper, ls: 2 }); }
    // garis luar dahulu supaya tidak menindih perkataan sebelah
    for (const pass of [0, 1]) g.rows.forEach((row, ri) => { let x = -row.tot / 2; row.r.forEach((w, i) => { const on = t >= w.t0 - .03 && t < (row.r[i + 1]?.t0 ?? g.rows[ri + 1]?.r[0].t0 ?? w.t1 + .5) - .03, said = t >= w.t0 - .03; const y = y0 + ri * LH; if (!pass) text(c, w.w, x, y, { align: 'left', size: SIZE, color: C.ink, stroke: C.ink, sw: 20 }); else text(c, w.w, x, y, { align: 'left', size: SIZE, color: on ? C.manila : said ? C.paper : '#C9CEDB' }); x += row.w[i] + g.sp; }); });
  });
}
// label Dymo untuk sumber fakta
export function cite(ctx, t, tm, CITES) {
  let L = null; for (const id in CITES) { const l = tm.by[id]; if (t >= l.t0 && t < l.t1 + .35) L = { id, l }; } if (!L) return;
  const ids = Object.keys(CITES), prev = tm.lines[tm.lines.findIndex(l => l.id === L.id) - 1], next = tm.lines[tm.lines.findIndex(l => l.id === L.id) + 1];
  const same = prev && CITES[prev.id] === CITES[L.id], sameN = next && CITES[next.id] === CITES[L.id];
  const k = Math.min(same ? 1 : pr(t, L.l.t0 + .15, L.l.t0 + .5, ease.out), sameN ? 1 : 1 - pr(t, L.l.t1 + .08, L.l.t1 + .33, ease.in));
  const s = 'SUMBER: ' + CITES[L.id], sz = 27, w = measure(ctx, s, 'Form', sz, .5) + 52;
  at(ctx, lerpX(-w - 20, 44, k), 142, 1, -.008, c => { const b = rr(0, 0, w, 50, 4); c.save(); c.globalAlpha *= .3; fill(c, rr(5, 6, w, 50, 4), C.ink); c.restore(); fill(c, b, '#20243A'); fill(c, rr(0, 0, w, 7, 3), '#4B5170'); text(c, s, 26, 34, { font: 'Form', size: sz, align: 'left', color: '#F4F6FF', ls: .5 }); });
}
const lerpX = (a, b, k) => a + (b - a) * k;
