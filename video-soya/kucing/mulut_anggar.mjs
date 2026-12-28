// Mulut olok-olok untuk pratonton sebelum suara dijana.
import fs from 'fs'; const T = JSON.parse(fs.readFileSync('masa.json')), o = {};
for (const b of T.babak) { const f0 = Math.ceil(b.mula * 30 - 1e-6), n = Math.ceil((b.tamat - b.mula) * 30) + 3; o[b.id] = { f0, m: [...Array(n)].map((_, i) => { const t = (f0 + i + .5) / 30, w = b.kata.find(k => t >= k.a && t < k.b); if (!w) return [0, 1, 0, 0, 0, 0, 0]; return [.12 + .6 * Math.abs(Math.sin((t - w.a) * 15)), 1, .25 * Math.abs(Math.sin(w.a * 9)), 0, 0, .2, 1]; }) }; }
fs.writeFileSync('mulut.json', JSON.stringify(o));
