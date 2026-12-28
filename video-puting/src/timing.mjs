import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { LINES, LEAD, TAIL } from './script.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');

// Jika narasi belum ada, anggar masa berdasarkan panjang perkataan.
function mock() {
  const out = []; let t = LEAD;
  for (const L of LINES) {
    const words = []; let u = t;
    for (const w of L.cap.split(/\s+/)) { const d = .115 + .052 * norm(w).length; words.push({ w, t0: u, t1: u + d }); u += d + (/[.?!]$/.test(w) ? .38 : /,$/.test(w) ? .2 : .02); }
    const t1 = words.at(-1).t1; out.push({ ...L, t0: t, t1, words }); t = t1 + L.gap;
  }
  return out;
}
export function loadTiming() {
  const f = path.join(root, 'audio/timing.json');
  const lines = fs.existsSync(f) && !process.env.MOCK ? JSON.parse(fs.readFileSync(f, 'utf8')).lines.map(l => ({ ...LINES.find(x => x.id === l.id), ...l })) : mock();
  const by = Object.fromEntries(lines.map(l => [l.id, l]));
  const ids = [...new Set(lines.map(l => l.scene))]; const scenes = {};
  ids.forEach((s, i) => { const a = lines.filter(l => l.scene === s), prev = i ? lines.filter(l => l.scene === ids[i - 1]).at(-1) : null; scenes[s] = { t0: prev ? (prev.t1 + a[0].t0) / 2 : 0 }; if (i) scenes[ids[i - 1]].t1 = scenes[s].t0; });
  const end = lines.at(-1).t1, total = end + TAIL; scenes[ids.at(-1)].t1 = total;
  return {
    lines, by, scenes, end, total,
    T: id => by[id].t0, E: id => by[id].t1,
    // masa mula sesuatu perkataan dalam ayat
    W: (id, w, n = 0) => { const m = by[id].words.filter(x => norm(x.w).startsWith(norm(w))); if (!m[n]) throw new Error(`perkataan "${w}" tiada dalam ${id}`); return m[n].t0; },
  };
}
// bukaan mulut: daripada tenaga suara sebenar jika ada, jika tidak anggaran
let env = null;
export function talkAt(tm, who, t) {
  const L = tm.lines.find(l => l.who === who && t >= l.t0 - .02 && t <= l.t1 + .05); if (!L) return 0;
  if (env === null) { const f = path.join(root, 'audio/env.json'); env = fs.existsSync(f) && !process.env.MOCK ? JSON.parse(fs.readFileSync(f, 'utf8')) : false; }
  if (env) { const i = Math.floor(t * env.fps); return Math.min(1, (env.v[i] || 0) * 1.25); }
  const w = L.words.find(w => t >= w.t0 && t <= w.t1); return w ? .35 + .5 * Math.abs(Math.sin((t - w.t0) * 17)) : 0;
}
