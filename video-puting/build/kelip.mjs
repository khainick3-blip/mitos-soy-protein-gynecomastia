// cari kelipan satu bingkai dan lompatan besar: node build/kelip.mjs [a b]  (anak proses)  atau tanpa hujah (induk)
import { spawn } from 'child_process'; import { createCanvas } from '@napi-rs/canvas'; import { fileURLToPath } from 'url';
import { loadTiming } from '../src/timing.mjs'; import { drawFrame } from '../src/film.mjs';
const tm = loadTiming(), N = Math.ceil(tm.total * 30), S = .125, w = 135, h = 240;
if (process.argv[2]) {
  const [a, b] = process.argv.slice(2).map(Number), cv = createCanvas(w, h), x = cv.getContext('2d'); let p1, p2; const out = [];
  const D = (A, B) => { let s = 0; for (let i = 0; i < A.length; i += 4) s += Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]); return s / (w * h * 3); };
  for (let f = Math.max(0, a - 2); f < b; f++) { x.reset(); x.scale(S, S); drawFrame(x, (f + .5) / 30, tm); const d = Uint8Array.from(cv.data()); if (p2) out.push([f - 1, +D(p2, p1).toFixed(2), +D(p1, d).toFixed(2), +D(p2, d).toFixed(2)]); p2 = p1; p1 = d; }
  console.log(JSON.stringify(out)); process.exit(0);
}
const K = 4, r = (await Promise.all([...Array(K)].map((_, i) => new Promise((ok, no) => { let s = ''; const c = spawn(process.execPath, [fileURLToPath(import.meta.url), Math.floor(N * i / K), Math.floor(N * (i + 1) / K)]); c.stdout.on('data', d => s += d); c.stderr.on('data', d => process.stderr.write(d)); c.on('close', q => q ? no(new Error('gagal ' + i)) : ok(JSON.parse(s))); })))).flat();
const near = t => Object.values(tm.scenes).some(s => Math.abs(s.t0 - t) < .08);
console.log(r.length, 'bingkai'); const gl = r.filter(([f, a, b, c]) => a > 2.2 && b > 2.2 && c < .45 * Math.min(a, b)); console.log('kelipan satu bingkai:', gl.map(([f, a, b, c]) => `${(f / 30).toFixed(2)}s(${a}/${b}/${c})`).join('  ') || 'tiada');
const cut = r.filter(([f, a, b]) => b > 26).map(([f, a, b]) => `${((f + 1) / 30).toFixed(2)}s:${b}${near((f + 1) / 30) ? '*' : ''}`); console.log('lompatan besar (>26):', cut.join('  ') || 'tiada');
let run = 0, fr = []; for (const [f, a, b] of r) { if (b < .02) run++; else { if (run > 18) fr.push(`${((f - run) / 30).toFixed(1)}s x${(run / 30).toFixed(1)}s`); run = 0; } } console.log('gambar beku >0.6s:', fr.join('  ') || 'tiada');
