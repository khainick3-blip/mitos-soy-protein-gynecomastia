// node render.mjs out.mp4 [--from s] [--to s] [--jobs 4] [--crf 20] [--preset medium] [--scale 1]
// Bahagikan bingkai kepada beberapa pekerja, setiap satu paip terus ke ffmpeg, kemudian cantum.
import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process'; import { fileURLToPath } from 'url';
import { createCanvas } from '@napi-rs/canvas';
import { W, H } from './src/lib.mjs'; import { loadTiming } from './src/timing.mjs'; import { drawFrame } from './src/film.mjs';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; }, FPS = 30, tm = loadTiming();
const crf = opt('crf', '20'), preset = opt('preset', 'medium'), scale = +opt('scale', 1);
async function worker(a, b, out) {
  const vf = ['-vf', `scale=${Math.round(W * scale / 2) * 2}:-2:flags=lanczos+accurate_rnd+full_chroma_int:in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p`];
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', `${FPS}`, '-i', '-', ...vf, '-c:v', 'libx264', '-preset', preset, '-crf', crf, '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-g', '60', '-threads', '2', '-x264-params', 'aq-mode=3:ref=4:level=4.1:vbv-maxrate=20000:vbv-bufsize=30000', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((r, j) => ff.on('close', c => c ? j(new Error('ffmpeg ' + c)) : r()));
  const cv = createCanvas(W, H), ctx = cv.getContext('2d');
  for (let f = a; f < b; f++) { ctx.reset?.(); drawFrame(ctx, (f + .5) / FPS, tm); const d = Buffer.from(cv.data()); if (!ff.stdin.write(d)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await done;
}
if (A[0] === '--worker') { await worker(+A[1], +A[2], A[3]); process.exit(0); }
const out = path.resolve(A[0]), f0 = Math.round(+opt('from', 0) * FPS), f1 = Math.min(Math.ceil(tm.total * FPS), Math.round(+opt('to', tm.total) * FPS)), jobs = +opt('jobs', 4);
const dir = fs.mkdtempSync(path.join(path.dirname(out), '.seg-')), N = Math.max(1, Math.min(16, Math.ceil((f1 - f0) / 60))), parts = [];
for (let i = 0; i < N; i++) parts.push([f0 + Math.floor((f1 - f0) * i / N), f0 + Math.floor((f1 - f0) * (i + 1) / N), path.join(dir, `s${String(i).padStart(2, '0')}.mp4`)]);
const t0 = Date.now(), q = [...parts], me = fileURLToPath(import.meta.url), pass = ['--crf', crf, '--preset', preset, '--scale', String(scale)];
await Promise.all([...Array(jobs)].map(async () => { while (q.length) { const [a, b, o] = q.shift(); await new Promise((r, j) => spawn(process.execPath, [me, '--worker', a, b, o, ...pass], { stdio: 'inherit' }).on('close', c => c ? j(new Error(`bingkai ${a}-${b} gagal`)) : r())); } }));
fs.writeFileSync(path.join(dir, 'l.txt'), parts.map(p => `file '${p[2]}'`).join('\n'));
await new Promise((r, j) => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'l.txt'), '-c', 'copy', '-movflags', '+faststart', out], { stdio: 'inherit' }).on('close', c => c ? j(new Error('cantum gagal')) : r()));
fs.rmSync(dir, { recursive: true });
console.log(`${f1 - f0} bingkai, ${((Date.now() - t0) / 1000).toFixed(0)}s, ${(fs.statSync(out).size / 1e6).toFixed(1)} MB → ${out}`);
