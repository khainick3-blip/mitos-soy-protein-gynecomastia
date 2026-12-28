"""Semak fail MP4 siap: aliran, tempoh, bingkai, kekuatan bunyi, penyegerakan bunyi, warna dan ralat nyahkod."""
import json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf

F = sys.argv[1]; R = __import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
run = lambda *a, **k: subprocess.run(a, capture_output=True, **k)

def maklumat():
    j = json.loads(run('ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', F).stdout)
    o = [f"bekas: {float(j['format']['duration']):.3f}s, {int(j['format']['size'])/1e6:.1f} MB, {int(j['format']['bit_rate'])/1e6:.2f} Mbps"]
    for s in j['streams']:
        o.append('  ' + ', '.join(f'{k}={s.get(k)}' for k in ('codec_name', 'profile', 'level', 'width', 'height', 'pix_fmt', 'color_space', 'r_frame_rate', 'nb_frames', 'sample_rate', 'channels', 'start_time', 'duration') if s.get(k) is not None))
    return '\n'.join(o)

def nyahkod():  # nyahkod penuh: ralat + cap masa bingkai mesti rata
    e = run('ffmpeg', '-v', 'error', '-xerror', '-i', F, '-map', '0', '-f', 'null', '-').stderr.decode().strip()
    p = run('ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'packet=pts_time', '-of', 'csv=p=0', F).stdout.decode().replace(',', '').split()
    t = np.sort(np.array([float(x) for x in p])); d = np.diff(t)
    return f"nyahkod: {'tiada ralat' if not e else e[:400]}\ncap masa: {len(t)} bingkai, jarak min {d.min()*1000:.2f} ms maks {d.max()*1000:.2f} ms (sepatutnya 33.33)"

def bunyi():
    s = run('ffmpeg', '-hide_banner', '-nostats', '-i', F, '-af', 'ebur128=peak=true', '-vn', '-f', 'null', '-').stderr.decode(); q = s[s.rindex('Summary'):]
    g = lambda k: re.search(k + r':\s+(-?[\d.]+)', q)[1]
    raw = run('ffmpeg', '-v', 'error', '-i', F, '-vn', '-ac', '1', '-ar', '8000', '-f', 'f32le', '-').stdout; a = np.frombuffer(raw, np.float32)
    m, sr = sf.read(f'{R}/audio/mix.wav'); from scipy.signal import resample_poly
    b = resample_poly(m.mean(1), 1, sr // 8000); n = min(len(a), len(b)); o = []
    for c in (10, 85, 155):  # anjakan bunyi di awal, tengah, akhir
        x, y = a[c*8000:(c+8)*8000], b[c*8000:(c+8)*8000]; z = np.fft.irfft(np.fft.rfft(x, 2**17) * np.conj(np.fft.rfft(y, 2**17))); k = int(np.argmax(z)); k = k - 2**17 if k > 2**16 else k; o.append(f'{c}s: {k/8:.1f} ms')
    return f"bunyi: {g('I')} LUFS, LRA {g('LRA')}, puncak sebenar {g('Peak')} dBTP, {len(a)/8000:.3f}s\nanjakan bunyi berbanding campuran: " + ', '.join(o)

with ThreadPoolExecutor(3) as ex:
    for r in ex.map(lambda f: f(), (maklumat, nyahkod, bunyi)): print(r)
