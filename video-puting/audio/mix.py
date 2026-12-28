"""Gabung suara + muzik + kesan bunyi. Muzik menunduk bila orang bercakap; hasil akhir sekitar -14 LUFS, puncak sebenar bawah -1 dB."""
import json, os, re, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, sosfiltfilt
from scipy.ndimage import minimum_filter1d, uniform_filter1d

H = os.path.dirname(os.path.abspath(__file__)); SR = 48000; LN = json.load(open(f'{H}/timing.json'))['lines']
v, _ = sf.read(f'{H}/voice.wav'); v = v if v.ndim == 1 else v.mean(1); m, _ = sf.read(f'{H}/music.wav'); s, _ = sf.read(f'{H}/sfx.wav'); n = len(s)
fit = lambda x: x[:n] if len(x) >= n else np.concatenate([x, np.zeros((n - len(x),) + x.shape[1:])]); v, m = fit(v), fit(m)
db = lambda x: 10 ** (x / 20); band = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x, axis=0)
HOP = 480; tg = np.arange(0, n, HOP) / SR
def rms(x, w): p = (x ** 2).mean(1) if x.ndim > 1 else x ** 2; return np.sqrt(uniform_filter1d(p, int(w * SR))[::HOP] + 1e-12)
def curve(g): return np.interp(np.arange(n) / SR, tg, g)
def smooth(g, up, down):  # pantas turun, perlahan naik
    y = np.empty_like(g); c = g[0]; a, b = np.exp(-.01 / down), np.exp(-.01 / up)
    for i, x in enumerate(g): c = (a if x < c else b) * c + (1 - (a if x < c else b)) * x; y[i] = c
    return y

# suara: buang dengung rendah, tambah sedikit kejelasan
v = sosfiltfilt(butter(2, 75, 'high', fs=SR, output='sos'), v); v = v + .22 * band(v, 2600, 5200)
# muzik: ratakan babak yang terlalu perlahan / kuat, kemudian tunduk di bawah suara
lv = 20 * np.log10(rms(band(m, 80, 9000), 2.4)); lift = np.clip((-26 - lv) * .55, -4, 7.5); lift = uniform_filter1d(lift, 120)
act = (rms(v, .05) > db(-42)).astype(float); look = 12; act = np.maximum(act, np.concatenate([act[look:], np.zeros(look)]))
DUCK = float(os.environ.get('DUCK', '6')); BASE = float(os.environ.get('BASE', '1'))
g = smooth(-DUCK * act, .38, .06); endv = LN[-1]['t1']; g += np.interp(tg, [endv + .1, endv + .9], [0, 3.0])
total = n / SR; g += np.where(tg > total - .45, (tg - total + .45) / .45 * -30, 0)
mg = curve(lift + g + BASE); mid = m - .30 * band(m, 900, 3600) * curve(np.clip(act, 0, 1))[:, None]; m2 = mid * db(mg)[:, None]
sg = curve(smooth(-2.5 * act, .2, .03)); s2 = s * db(sg + float(os.environ.get('SFX', '1')))[:, None]
bed = m2 + s2; mixd = bed + v[:, None]

def lufs(x):
    p = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'ebur128=peak=true', '-f', 'null', '-'], input=np.asarray(x, np.float32).tobytes(), capture_output=True).stderr.decode()
    q = p[p.rindex('Summary'):]; return float(re.search(r'I:\s+(-?[\d.]+)', q)[1]), float(re.search(r'LRA:\s+(-?[\d.]+)', q)[1]), float(re.search(r'Peak:\s+(-?[\d.]+)', q)[1])
def limit(x, ceil):  # pembatas puncak dengan pandang ke hadapan 4 ms
    pk = np.abs(x).max(1); w = int(.004 * SR); need = np.minimum(1, ceil / np.maximum(pk, 1e-9)); gmin = minimum_filter1d(need, 2 * w + 1); return x * uniform_filter1d(gmin, w)[:, None]
TARGET = -14.0; gain = TARGET - lufs(mixd)[0]
for _ in range(4):
    y = limit(mixd * db(gain), db(-1.6)); I, lra, tp = lufs(y)
    if abs(I - TARGET) < .15: break
    gain += TARGET - I
sf.write(f'{H}/mix.wav', y.astype(np.float32), SR, subtype='PCM_24')
if __name__ == '__main__':
    print(f'campuran: {I:.1f} LUFS, LRA {lra:.1f}, puncak sebenar {tp:.1f} dBTP, gandaan {gain:.1f} dB, tempoh {n / SR:.2f}s')
    vb, mb, sb = band(v, 300, 4000), band(m2, 300, 4000), band(s2, 300, 4000); r = lambda x, a, b: 20 * np.log10(np.sqrt(np.mean(x[int(a * SR):int(b * SR)] ** 2)) + 1e-9)
    print('suara atas muzik / atas kesan bunyi (dB, 300-4000 Hz):'); print('  '.join(f"{l['id']}:{r(vb, l['t0'], l['t1']) - r(mb, l['t0'], l['t1']):.0f}/{r(vb, l['t0'], l['t1']) - r(sb, l['t0'], l['t1']):.0f}" for l in LN))
