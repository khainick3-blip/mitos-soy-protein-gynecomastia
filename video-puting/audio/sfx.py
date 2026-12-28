"""Kesan bunyi: semuanya disintesis dengan numpy, diletakkan tepat pada titik masa animasi. 0 kredit."""
import json, math, os, re
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000; R = np.random.default_rng(11)
BY = {l['id']: l for l in json.load(open(f'{HERE}/timing.json'))['lines']}
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
def W(i, w, k=0):
    c = [x for x in BY[i]['words'] if norm(x['w']) == norm(w)]; assert len(c) > k, (i, w, k); return c[k]['t0']
T = lambda i: BY[i]['t0']
E = lambda i: BY[i]['t1']
END = E('n26') + 4.6
SCN = {'s2': 'n5', 's3': 'n7', 's4': 'n11', 's5': 'e2', 's6': 'e3', 's7': 'n19', 's8': 'n22', 's9': 'n24'}
import subprocess
S0 = json.loads(subprocess.run(['node', '-e', "import('%s/../src/timing.mjs').then(({loadTiming})=>{const s=loadTiming().scenes;console.log(JSON.stringify(Object.fromEntries(Object.entries(s).map(([k,v])=>[k,v.t0]))))})" % HERE], capture_output=True, text=True, check=True).stdout)

# ---------------------------------------------------------------- bahan asas
n_ = lambda d: max(1, int(d * SR))
tt = lambda d: np.arange(n_(d)) / SR
def noise(d): return R.standard_normal(n_(d))
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, min(hi, SR * .47)], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def dec(d, tc, a=.0015): t = tt(d); return np.minimum(1, t / a) * np.exp(-t / tc)
def sweep(f0, f1, d, k=1.0): u = tt(d) / d; f = f0 * (f1 / f0) ** (u ** k); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def modes(fs, d, tc): t = tt(d); return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / (tc * q)) for f, a, q in fs)
def mix(*xs):
    m = max(len(x) for x in xs); y = np.zeros(m)
    for x in xs: y[:len(x)] += x
    return y
def at(x, d): return np.concatenate([np.zeros(n_(d)), x])
def fade(x, a=.004, b=.02):
    x = x.copy(); na, nb = min(len(x), n_(a)), min(len(x), n_(b)); x[:na] *= np.linspace(0, 1, na); x[-nb:] *= np.linspace(1, 0, nb); return x
def unit(x): return x / (np.abs(x).max() + 1e-9)

# ---------------------------------------------------------------- bunyi
def pop(f=420): return mix(sweep(f, f * 2.3, .07, .7) * dec(.07, .03), .25 * hp(noise(.012), 2500) * dec(.012, .003))
def blip(f=900): return modes([(f, 1, 1), (f * 2, .25, .6)], .09, .022)
def thunk(f=170): return mix(modes([(f, 1, 1), (f * 1.8, .5, .6), (f * 3.1, .28, .35)], .22, .05), .5 * lp(noise(.03), 1500) * dec(.03, .008))
def stamp(big=1): return mix(sweep(118, 44, .34, .5) * dec(.34, .11), .7 * modes([(238, 1, 1), (417, .7, .7), (690, .35, .5)], .2, .035), .8 * lp(noise(.06), 2400) * dec(.06, .012), at(.1 * hp(noise(.12), 2500) * dec(.12, .04, .02), .07))
def whoosh(d=.45, lo=350, hi=2600, up=True):
    k = 9; fs = np.geomspace(lo, hi, k); u = np.linspace(0, 1, n_(d)); y = np.zeros(n_(d)); x = noise(d + .05)[:n_(d)]
    for i, f in enumerate(fs):
        c = (i + .5) / k; c = c if up else 1 - c; y += bp(x, f * .8, f * 1.25, 1) * np.exp(-((u - c) / .2) ** 2)
    return y * np.sin(np.pi * u) ** 1.2
def paper(d=.4):
    x = hp(noise(d), 1400); m = np.interp(np.arange(n_(d)), np.linspace(0, n_(d), int(d * 70) + 2), R.random(int(d * 70) + 2) ** 2.2); return x * m * np.sin(np.pi * np.linspace(0, 1, n_(d))) ** .6
def roll(d=.85, up=True): return mix(paper(d), .5 * whoosh(d, 300, 1800, up))
def snip(): b = lambda: mix(modes([(3260, 1, 1), (4710, .7, .8), (6230, .5, .6)], .09, .014), .8 * hp(noise(.03), 3500) * dec(.03, .006)); return mix(.45 * hp(noise(.07), 3800) * np.linspace(0, 1, n_(.07)) ** 2, at(b(), .07), at(.6 * thunk(520), .072))
def tick(f=1900): return mix(modes([(f, 1, 1), (f * 1.52, .5, .7)], .03, .006), .3 * hp(noise(.006), 2000) * dec(.006, .002))
def typ(): return mix(tick(1500), .7 * thunk(260), .25 * hp(noise(.02), 3000) * dec(.02, .005))
def ding(f=1318, tc=.45): return modes([(f, 1, 1), (f * 2.0, .5, .6), (f * 2.76, .32, .45), (f * 5.4, .14, .2)], tc * 4, tc)
def punch(): return mix(thunk(210), at(.9 * mix(thunk(120), .8 * modes([(1350, 1, 1), (2210, .6, .7)], .08, .012)), .075), at(.3 * ding(2093, .16), .12))
def kaching(): return mix(.8 * thunk(150), at(.6 * bp(noise(.09), 1800, 6000) * dec(.09, .025), .05), at(.8 * ding(2349, .3), .13), at(.7 * ding(3136, .38), .2), *[at(.2 * blip(3800 + 400 * j), .3 + .055 * j) for j in range(5)])
def step_big(): return mix(sweep(82, 40, .3, .6) * dec(.3, .085), .4 * lp(noise(.1), 420) * dec(.1, .03), at(.16 * bp(noise(.16), 500, 1700) * dec(.16, .05, .03), .05))
def skid(d=.32): t = tt(d); return mix(sweep(1500, 880, d) * np.exp(-t / .14) * (.6 + .4 * np.sin(2 * np.pi * 46 * t)), .7 * bp(noise(d), 1200, 3600) * np.exp(-t / .12))
def drip(f=620): return mix(sweep(f, f * 2.6, .05, 1.4) * dec(.05, .022), at(.35 * sweep(f * 1.3, f * 2.9, .04, 1.4) * dec(.04, .014), .05))
def squeak(f=2700, d=.085): u = np.linspace(0, 1, n_(d)); fr = f * (1 + .32 * np.sin(np.pi * u)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * u) ** .7
def rubber(f=620, d=.2): u = np.linspace(0, 1, n_(d)); fr = f * (1 + .9 * np.sin(np.pi * u * .9)); p = 2 * np.pi * np.cumsum(fr) / SR; return (np.sin(p) + .5 * np.sin(2 * p) + .28 * np.sin(3 * p)) * np.sin(np.pi * u) ** .5
def boing(f=170, d=.62): t = tt(d); fr = f * (1 + .55 * np.exp(-t / .16) * np.sin(2 * np.pi * 13 * t)) * (1 + .5 * t / d); p = 2 * np.pi * np.cumsum(fr) / SR; return (np.sin(p) + .45 * np.sin(2.01 * p) + .2 * np.sin(3.02 * p)) * np.exp(-t / .2)
def buzzer(d=.42): t = tt(d); s = np.sign(np.sin(2 * np.pi * 118 * t)) + np.sign(np.sin(2 * np.pi * 125 * t)); return fade(lp(s, 1100), .006, .05)
def siren(d=1.5):
    t = tt(d); f = np.where((t / .37).astype(int) % 2 == 0, 740, 587); f = lp(np.concatenate([np.full(4000, 740.), f.astype(float)]), 60, 1)[4000:]; p = 2 * np.pi * np.cumsum(f) / SR; return fade(lp(np.sin(p) + .3 * np.sin(3 * p), 2200), .03, .5)
def heart(): return mix(sweep(66, 42, .16, .6) * dec(.16, .05, .006), at(.7 * sweep(58, 40, .16, .6) * dec(.16, .045, .006), .19))
def crick(d, f=4300, rate=.62, ph=0.):
    y = np.zeros(n_(d)); c = int(ph * SR)
    while c < len(y):
        g = np.zeros(n_(.21)); t = tt(.21); g[:] = np.sin(2 * np.pi * f * t) * np.maximum(0, np.sin(2 * np.pi * 27 * t)) ** 1.5 * np.sin(np.pi * np.linspace(0, 1, len(t))); m = min(len(g), len(y) - c); y[c:c + m] += g[:m]; c += int(SR * rate * R.uniform(.9, 1.15))
    return y
def fire(d):
    y = np.zeros(n_(d))
    for _ in range(int(d * 15)):
        i = R.integers(0, max(1, len(y) - 2000)); a = R.random() ** 3; g = bp(noise(.02), 900, 5200) * dec(.02, .003 + .004 * a) * a; y[i:i + len(g)] += g
    return unit(y) + .12 * unit(lp(noise(d), 260))
def flutter(d=.6, r=15): t = tt(d); return bp(noise(d), 420, 1900) * np.maximum(0, np.sin(2 * np.pi * r * t)) ** 2 * np.sin(np.pi * t / d)
def shimmer(d=1.0, f0=500, f1=3200, n=26):
    y = np.zeros(n_(d + .3))
    for i in range(n): u = i / n; g = modes([(f0 * (f1 / f0) ** u * R.uniform(.97, 1.03), 1, 1)], .22, .05) * .8; c = int(u * d * SR); y[c:c + len(g)] += g
    return y
def zap(): d = .11; return mix(bp(noise(d), 2600, 8000) * (R.random(n_(d)) > .55) * dec(d, .035), .5 * sweep(2600, 700, d) * dec(d, .03))
def chimes(fs=(2093, 2637, 3136, 3951, 4699), gap=.045, tc=.28): return mix(*[at(ding(f, tc) * (.9 ** i), i * gap) for i, f in enumerate(fs)])
def wind(d=.8): u = np.linspace(0, 1, n_(d)); return bp(noise(d), 480, 980) * np.sin(np.pi * u) ** 1.3 * (1 + .4 * np.sin(2 * np.pi * 5 * u))
def scratch(n=4, d=.085): return np.concatenate([bp(noise(d), 1300 + 300 * (i % 2), 3900) * np.sin(np.pi * np.linspace(0, 1, n_(d))) ** .8 for i in range(n)])
def powerdown(): return mix(sweep(520, 48, .5, .8) * np.linspace(1, .3, n_(.5)) * dec(.5, .5, .01), at(1.1 * thunk(140), .36), at(.5 * tick(2400), .365))
def whistle(d=.27): return sweep(1950, 620, d) * np.sin(np.pi * np.linspace(0, 1, n_(d))) ** .5
def cork(): return mix(sweep(260, 980, .035, .6) * dec(.035, .02), .5 * lp(noise(.03), 1800) * dec(.03, .008))
def popper(): return mix(bp(noise(.09), 700, 9000) * dec(.09, .018), sweep(300, 90, .12) * dec(.12, .03), *[at(.12 * blip(R.uniform(2500, 5200)), .05 + R.random() * .5) for _ in range(16)])
def horn(d=.55): u = np.linspace(0, 1, n_(d)); fr = 392 + 130 * np.minimum(1, u * 3) + 9 * np.sin(2 * np.pi * 26 * u * d); p = 2 * np.pi * np.cumsum(fr) / SR; s = sum(np.sin(k * p) / k for k in range(1, 12)); return fade(bp(s, 500, 3200, 1), .02, .06)
def dung(): return mix(sweep(182, 146, .36, .5) * dec(.36, .12), .45 * modes([(262, 1, 1), (391, .5, .7)], .2, .05), .5 * lp(noise(.02), 1800) * dec(.02, .005))
def tak(): return mix(modes([(436, .8, 1), (702, 1, .8), (1040, .6, .6)], .1, .024), .9 * bp(noise(.03), 1800, 6000) * dec(.03, .006))
def cicak(): return np.concatenate([mix(fade(sweep(2500, 1750, .04) * dec(.04, .02), .001, .006), .35 * bp(noise(.03), 1500, 4500) * dec(.03, .008), np.zeros(n_(.118))) * (1 - .09 * i) for i in range(5)])
def gearwhir(d): t = tt(d); s = lp(np.sign(np.sin(2 * np.pi * 74 * t)) * (.6 + .4 * np.sin(2 * np.pi * 9 * t)), 420); y = unit(s) * .7; [y.__setitem__(slice(i, i + len(k)), y[i:i + len(k)] + .55 * k[:len(y) - i]) for i in range(0, len(y), int(SR / 11)) for k in [tick(1100)]]; return fade(y, .15, .3)
def brush(d, f=4.2): t = tt(d); v = np.cos(2 * np.pi * f * t); return bp(noise(d), 2600, 7500) * np.maximum(v, 0) ** .8 + .7 * bp(noise(d), 1900, 5200) * np.maximum(-v, 0) ** .8
def feedback(): return mix(.8 * tick(1200), at(.5 * fade(sweep(2300, 2950, .2, .4), .05, .06), .03))
def ping(f=880): return modes([(f, 1, 1), (f * 2, .12, .5)], .8, .2)
def hum(d): t = tt(d); return fade(np.sin(2 * np.pi * 110 * t) + .5 * np.sin(2 * np.pi * 220 * t) + .3 * np.sin(2 * np.pi * 331 * t), .1, .15)
def printer(d=.55): t = tt(d); return bp(noise(d), 900, 4200) * (np.sin(2 * np.pi * 31 * t) > .1) * (.75 + .25 * np.sign(np.sin(2 * np.pi * 7 * t)))

# ---------------------------------------------------------------- letak pada garis masa
L = np.zeros((n_(END + 1), 2)); WET = np.zeros_like(L); LOG = []
def put(t, x, db=-14, pan=0., wet=.12, name=''):
    x = unit(fade(np.asarray(x, float), .0008, .008)) * 10 ** (db / 20); i = int(max(0, t) * SR); m = min(len(x), len(L) - i)
    if m <= 0: return
    a = (pan + 1) * math.pi / 4; st = np.stack([x[:m] * math.cos(a), x[:m] * math.sin(a)], 1) * 1.2; L[i:i + m] += st; WET[i:i + m] += st * wet; LOG.append((t, name or 'bunyi', db))

# S1
put(0, brush(T('n2') + .25) * np.interp(tt(T('n2') + .25), [0, .3, 1.6, T('n2') + .25], [1, 1, .8, 0]), -19, .25, .1, 'berus gigi')
put(E('n1') + .02, boing(210, .42), -20, 0, .15, 'boing'); put(T('n2') - .2, whoosh(.55), -19, 0, .1, 'zum')
put(W('n2', 'Kiri') - .02, pop(480), -13, -.2, .15, 'pop Kiri'); put(W('n2', 'Kanan') - .5, whoosh(.4, 300, 1500), -25); put(W('n2', 'Kanan') - .02, pop(330), -13, .2, .15, 'pop Kanan')
put(T('n3') - .33, whoosh(.36, 400, 3000), -18, 0, .1, 'ke pejabat'); put(T('n3') + .42, thunk(150), -22, -.3)
ks = W('n3', 'setia'); put(ks - .12, whoosh(.4, 500, 2400, False), -22); put(ks + .3, thunk(190), -17)
for i in range(28): put(ks + .37 + i * .062, tick(1500 + 90 * (i % 7) + 160 * (i // 7)), -33, -.3 + .1 * (i % 7), .05)
put(W('n3', 'ponteng') - .06, punch(), -11, -.1, .12, 'kad masuk'); put(W('n3', 'cuti') - .06, punch(), -11, .1, .12, 'kad masuk')
t4 = T('n4'); put(t4 - .2, whoosh(.35, 400, 2400), -24)
for d, p in ((0, -.45), (.12, .45)): put(t4 + .18 + d, whoosh(.3, 500, 2600, False), -25, p); put(t4 + .43 + d, thunk(165 + 30 * p), -15, p, .15, 'papan jatuh')
for i in range(3): put(W('n4', 'sebenarnya') + i * .16, typ(), -17, (-1) ** i * .3, .1, '?')
put(W('n4', 'kerja') + .02, rubber(300, .2), -27)
put(E('n4') + .02, whoosh(.3, 500, 2600), -21, 0, .1, 'papan naik'); put(E('e1') + .01, whoosh(.26, 500, 2600), -23, -.4, .1, 'borang naik')
# S2
ST = math.pi / 5.2; k = math.ceil((S0['s2']) * 5.2 / math.pi - .5)
while (t := (math.pi / 2 + k * math.pi) / 5.2) < W('n5', 'Evolusi') + .12: put(t - .015, step_big(), -7 - max(0, (16.2 - t)) * 2.2, .5 * max(0, (17 - t)) / 3, .2, 'tapak Evolusi'); k += 1
put(W('n5', 'Evolusi') + .3, pop(300), -19); put(W('n6', 'membazir') - .13, paper(.22), -18, -.1); b1 = W('n6', 'buang')
for q in (T('n6') + .12, T('n6') + .74): put(q, snip(), -24, .25)
put(b1 - .15, snip(), -9, .15, .12, 'gunting'); put(b1 + .08, paper(.6), -20, -.1)
ik = W('n6', 'Ikan'); put(ik - .33, whoosh(.55, 250, 1800), -17, 0, .3); [put(ik + d, drip(f), -18, p, .9, 'titis gua') for d, f, p in ((.42, 640, -.5), (1.18, 520, .5), (1.95, 720, -.2))]
b2 = W('n6', 'buang', 1); put(b2 - .15, snip(), -10, .2, .5, 'gunting mata'); put(b2 + .06, cork(), -16, .1, .5); e1 = T('e1'); put(e1 - .43, whoosh(.45, 250, 1800, False), -19, 0, .2)
put(e1 + .57, pop(520), -20, -.4); put(W('e1', 'Kamu') - .18, pop(260), -22, -.4); put(W('e1', 'Kamu') + .05, whoosh(.32, 500, 2400, False), -22, -.4); put(W('e1', 'Kamu') + .36, thunk(175), -16, -.4, .12, 'borang')
# S3
lm = W('n7', 'lama'); put(S0['s3'] + .15, whoosh(.4, 300, 1700), -24, -.4); put(lm + .1, roll(.88), -13, 0, .12, 'pelan dibuka'); put(lm + .93, thunk(130), -19)
put(W('n7', 'Amir') - .05, pop(420), -18); put(W('n7', 'sebiji') - .02, pop(560), -15, .45, .15, 'kacang'); put(W('n7', 'kacang') + .65, tick(2100), -22, .4)
for i in range(5): put(W('n7', 'tu') + .1 + i * .5556, heart(), -20, 0, .1)
put(T('n8') - .12, whoosh(.32, 400, 2200), -20, -.5); put(W('n8', 'perempuan') - .15, whoosh(.32, 400, 2200, False), -20, .5); put(W('n8', 'dengan') - .1, whoosh(.5, 300, 1600), -22); put(W('n8', 'sama') - .02, stamp(), -7, 0, .15, 'PELAN SAMA')
for q in (W('n9', 'minggu') + .35, W('n9', 'keenam') - .12, W('n9', 'keenam') + .3): put(q, tick(1700), -19, -.2)
put(W('n9', 'dua') - .04, pop(620), -21, -.25); put(W('n9', 'jalur') - .04, pop(700), -21, .25); kt = W('n9', 'ketiak'); put(kt - .02, pop(480), -18); put(kt + .05, shimmer(W('n9', 'pangkal') + .45 - kt, 420, 1900, 34), -19, 0, .4, 'garis susu dilukis'); put(W('n9', 'pangkal') - .02, pop(380), -19); put(W('n9', 'garis') - .08, chimes((1047, 1319, 1568, 2093), .05), -19, 0, .4)
for nm, p in (('Kiri', -.3), ('Kanan', .3)): put(W('n10', nm) - .22, whoosh(.22, 700, 2600, False), -24, p); put(W('n10', nm), cork(), -10, p, .15, 'tapak'); put(W('n10', nm) + .01, .8 * modes([(1150, 1, 1), (1890, .6, .7)], .2, .04), -21, p)
put(W('n10', 'disediakan') - .06, pop(400), -16)
# S4
put(T('n11') - .3, whoosh(.8, 250, 1300), -25); sr = W('n11', 'SRY')
for i in range(8): put(sr - .74 + i * .092, thunk(330 if i % 2 else 280), -17 + i * .6, .85 - i * .06, .08, 'lari SRY')
put(sr - .06, skid(), -15, .4); put(sr + .02, pop(360), -15, .5); put(W('n11', 'Y') - .1, hum(.5), -24, .45, .3); put(T('s1') - .2, feedback(), -20, .3, .2, 'pembesar suara')
pj = W('s1', 'projek'); put(pj - .2, whoosh(.36, 500, 2600, False), -20, .4); put(pj + .14, thunk(140), -12, .4, .12, 'papan projek'); put(pj + .3, thunk(210), -20, .4)
t12 = T('n12')
for i in range(6): put(t12 - .33 + i * .085, thunk(300 if i % 2 else 260), -20 - i * 1.4, .5 + i * .09, .08)
put(t12 - .03, pop(300), -16, -.1); put(t12 + .07, pop(360), -16, .1)
for q in (W('n12', 'minggu') + .05, W('n12', 'kelapan') + .15): put(q, tick(1700), -19, .1)
hr = W('n12', 'hormon'); put(hr - .5, gearwhir(2.5), -27, 0, .1, 'kilang')
for i in range(6): put(hr + .05 + i * .16, drip(420 + 70 * i), -15, (-1) ** i * -.3, .2, 'titisan T')
put(hr + .22, pop(440), -18); put(W('n13', 'terlambat') - .42, whoosh(.35, 350, 2000, False), -21, .5); put(W('n13', 'siap') - .0, stamp(), -13, 0, .12, 'SIAP')
put(T('n14') - .33, paper(.4), -19); put(T('n14') + .26, pop(400), -21, -.3); put(T('n14') + .38, pop(460), -21, .3); mt = W('n14', 'mitos'); put(mt - .02, stamp(), -4.5, 0, .2, 'MITOS'); put(mt + .05, buzzer(.36), -19, 0, .1)
bd = W('n14', 'badan'); put(bd - .4, whoosh(.42, 300, 2000), -20); put(W('n14', 'nampak') - .03, pop(420), -17); put(W('n14', 'sama') - .08, pop(560), -17)
# S5
s5 = S0['s5']; put(s5 - .04, roll(.65, False), -15, 0, .12, 'pelan digulung'); put(W('e2', 'buang') - .1, snip(), -12, .3, .12)
pl = W('k1', 'pelan') - .3; put(pl - .08, whoosh(.32, 500, 2400, False), -23, -.4); put(pl + .24, thunk(170), -16, -.4); dk = W('k1', 'dikongsi'); put(dk, pop(480), -20, -.6); put(dk + .1, pop(560), -20, -.2)
put(W('k1', 'Perempuan') + .45, ding(1568, .2), -19, -.2, .15, 'tanda'); ka = W('k1', 'kami'); put(ka - .05, printer(.58), -23, -.4, .1, 'resit')
for i in range(3): put(ka + .23 + i * .16, tick(1400), -22, -.4)
put(W('k1', 'bebankan') - .16, kaching(), -11, -.35, .15, 'RM0')
tk = T('n15'); put(tk - .36, whoosh(.5, 300, 2200), -18, 0, .1); jt = W('n15', 'tikus'); [put(jt + d, squeak(f), -21, .1, .2, 'cit') for d, f in ((.0, 2700), (.13, 3000), (.98, 2850))]
te0, te1 = W('n15', 'padamkan') - .15, E('n15') - .35
for i, q in enumerate(np.arange(te0, te1, .0715)): put(q, rubber(760 + 60 * (i % 2) + R.uniform(-30, 30), .062), -25, .1, .06)
put(te0, bp(noise(te1 - te0), 1500, 4800) * np.abs(np.sin(2 * np.pi * 7 * tt(te1 - te0))), -27, .1, .05, 'pemadam'); put(te1 + .02, pop(230), -14, 0, .2, 'tunas 0'); put(te1 + .12, squeak(2300, .16), -24)
# S6
put(S0['s6'] - .02, whoosh(.42, 300, 2200, False), -19); k2 = T('k2'); put(k2 - .06, whoosh(.12, 900, 3500), -17, -.4); put(k2 + .05, mix(thunk(260), .6 * hp(noise(.02), 1800) * dec(.02, .005)), -12, -.4, .15, 'tabik'); put(k2 + .42, thunk(150), -18, -.4)
t16 = T('n16'); put(t16 - .4, whoosh(.45, 300, 2400), -17); put(t16 - .1, pop(380), -16); put(W('n16', 'sensor'), pop(520), -18)
sf_ = W('n16', 'saraf'); put(sf_ - .6, shimmer(1.05, 380, 3400, 44), -18, 0, .35, 'saraf tumbuh')
tS, tG, tR = W('n16', 'Sejuk'), W('n16', 'geseran'), W('n16', 'sentuhan'); put(tS - .06, chimes(), -20, -.5, .4, 'sejuk'); put(tS - .1, wind(.8), -22, -.5, .2); put(tG - .04, scratch(5), -16, .5, .1, 'geseran'); put(tR - .04, chimes((1568, 1976, 2349), .06, .2), -21, -.4, .4, 'sentuhan')
for q in (tS, tG, tR): put(q - .28, pop(500), -23); put(q + .3, zap(), -22, 0, .2)
kj = W('n16', 'Dalam'); put(kj - .22, whoosh(.38, 400, 2400), -20); put(kj + .16, thunk(180), -18); lp_ = W('n16', 'lebih')
s_ = W('n16', 'separuh')
for i in range(16): put(s_ - .35 + .8 * (i / 16) ** .8, tick(1300 + 60 * i), -23, 0, .05)
put(s_ + .46, ding(1760, .28), -15, 0, .2, '51.7%'); put(W('n16', 'erogen') + .5, boing(190, .55), -15, 0, .15, 'boing'); put(W('n16', 'zon') - .02, typ(), -20)
t17 = T('n17'); put(t17 - .4, whoosh(.45, 300, 2600), -16); put(t17 - .1, pop(380), -16)
ps = W('n17', 'Paras')
for i in range(9): put(ps - .33 + i * .06, blip(520 + 80 * i), -25, .5, .1)
put(ps - .3, whoosh(.4, 400, 1800, False), -23, .6); put(ps + .12, chimes((2637, 3520), .05, .16), -24, .4, .3); t4_ = W('n17', 'T4'); put(t4_ - .06, ding(1175, .4), -13, .4, .2, 'T4'); put(t4_ - .04, thunk(150), -15, .4)
bi = W('n17', 'bius'); put(bi - .42, whistle(.32), -27, -.6); put(bi - .08, thunk(140), -22, -.6); put(bi - .12, pop(440), -16, -.6, .12, 'bius'); put(W('n17', 'kecederaan') - .1, pop(400), -16, .6, .12, 'saraf tunjang')
for i in range(5): put(t17 + .55 + i * 1.6, blip(1245), -30, -.3, .15)
t18 = T('n18'); put(t18 - .4, whoosh(.45, 300, 2600), -16); put(t18 - .1, pop(380), -16); pt = W('n18', 'puting'); put(pt + .02, rubber(640, .13), -17, 0, .1, 'cit-cit'); put(pt + .19, rubber(760, .15), -17, 0, .1)
vs = W('n18', 'Versi'); put(vs - .05, whoosh(.24, 500, 2600), -20); put(vs + .06, pop(330), -12, 0, .15, 'versi asli')
di = W('n18', 'Di'); put(di - .25, whoosh(.42, 300, 2000), -18); put(di + .35, pop(480), -19); ba = W('n18', 'bapa'); put(ba - .5, whoosh(.5, 250, 1500), -20, 0, .2)
n0, n1 = ba - .3, S0['s7'] + .05; env = lambda d: np.interp(tt(d), [0, .5, d - .4, d], [0, 1, 1, 0]); put(n0, crick(n1 - n0) * env(n1 - n0), -31, -.7, .3, 'cengkerik'); put(n0, crick(n1 - n0, 3900, .74, .3) * env(n1 - n0), -33, .6, .3); put(n0, fire(n1 - n0) * env(n1 - n0), -25, .6, .1, 'unggun api')
# S7
put(S0['s7'] - .02, whoosh(.42, 350, 2600), -18); put(T('n19') + .02, cork(), -12, 0, .15, 'susu'); nt = W('n19', 'tak'); put(nt + .09, stamp(), -7, 0, .15, '0 ml'); put(nt + .15, buzzer(.4), -17, 0, .1, 'buzzer')
dg = W('n19', 'dengar'); put(dg - .4, powerdown(), -13, 0, .2, 'lampu padam'); t20 = T('n20'); put(t20 - .4, whoosh(.45, 300, 2200), -18); put(t20, pop(300), -14, 0, .15, '1992')
hu = W('n20', 'hutan'); put(hu - .06, whistle(.24), -23, 0, .15); put(hu + .2, thunk(150), -13, 0, .15, 'pin'); put(hu + .24, boing(260, .3), -25); sn = W('n20', 'saintis'); put(sn - .55, whoosh(.62, 200, 2600), -13, 0, .2, 'zum hutan')
f0, f1 = sn - .1, S0['s8'] + .05; put(f0, crick(f1 - f0) * env(f1 - f0), -30, -.7, .3, 'cengkerik'); put(f0, crick(f1 - f0, 3900, .71, .25) * env(f1 - f0), -32, .7, .3)
tn = W('n20', 'sepuluh'); span = max(.6, E('n20') - tn); PX = [-.7, -.35, 0, .35, .7]
for i in range(10): q = sn - .15 + i * (span + (tn - sn)) / 11; put(q, flutter(.3), -21, PX[i % 5], .2, 'kelawar'); put(q + .22, pop(420 + 34 * i), -17, PX[i % 5], .2)
t21 = T('n21'); su = W('n21', 'susu'); st = max(.05, (su - t21 - .1) / 10)
for i in range(10): put(t21 + .1 + i * st, drip(480 + 62 * i), -13, PX[i % 5], .3, 'susu kelawar')
put(su, ding(2093, .5), -14, 0, .3, '10/10'); my = W('n21', 'Malaysia'); d0 = W('n21', 'Di')
put(my - .2, pop(420), -17, -.5); put(my + .1, flutter(1.0, 13), -22, 0, .2); put(my + .1, popper(), -14, .5, .2, 'letupan')
for i, h in enumerate('D.TTD.T.D.TTD'):
    if h != '.' and d0 + i * .11 < T('n22') - .1: put(d0 + i * .11, dung() if h == 'D' else tak(), -8 if h == 'D' else -12, .2 if i % 2 else -.2, .2, 'kompang')
# S8
t22 = T('n22'); put(S0['s8'] - .05, whoosh(.45, 200, 1200, False), -19); put(t22 - .06, siren(1.35), -23, 0, .25, 'penggera'); a0, a1 = W('n22', 'satu') - .35, W('n22', 'seratus') + .1
for i in range(34): put(a0 + (a1 - a0) * i / 34, tick(900 + 22 * i), -28, -.5 + (i % 10) / 10, .08)
le = W('n22', 'lelaki'); put(le - .06, ding(784, .5), -14, 0, .3, '1/100'); put(le - .06, sweep(70, 46, .4) * dec(.4, .14), -10, 0, .1); put(T('n23') - .4, whoosh(.45, 300, 1800), -20)
for w_, p in (('ketulan', -.1), ('tertarik', 0), ('cecair', .1)): put(W('n23', w_) - .28, whoosh(.26, 500, 2000, False), -26, p); put(W('n23', w_) - .06, thunk(165), -21, p, .15, 'kad tanda')
jg = W('n23', 'jangan'); put(jg - .1, whoosh(.4, 300, 1700), -23); put(W('n23', 'Jumpa') + .02, pop(440), -20, .3); put(W('n23', 'doktor') + .02, chimes((1047, 1319, 1568), .06, .3), -20, 0, .4)
# S9
s9 = S0['s9']; put(s9 - .02, whoosh(.45, 300, 2200), -21)
for i in range(4): put(s9 + .22 + i * .16, scratch(2, .05), -23, -.4, .05, 'tanda'); put(s9 + .33 + i * .16, tick(1700 + 150 * i), -20, -.4, .1)
tu = W('n24', 'tutup'); put(tu + .05, paper(.4), -17, -.3); put(tu + .47, mix(thunk(150), .5 * lp(noise(.03), 2200) * dec(.03, .008)), -10, -.3, .12, 'fail tutup')
ke = W('e4', 'kekal') + .02; put(ke - .5, whoosh(.32, 400, 1800), -24, .2); put(ke, stamp(), -2.5, -.1, .2, 'KEKAL BERTUGAS'); put(ke + .1, popper(), -11, -.2, .2, 'konfeti'); put(ke + .22, horn(), -20, .3, .15, 'hon parti')
for i, h in enumerate('D.TTD.T.D.TTD.T.'):
    if h != '.': put(ke + .24 + i * (END - .04 - ke) / 32 / 4 * 2, dung() if h == 'D' else tak(), -14 if h == 'D' else -18, .35 if i % 2 else -.35, .2)
t25 = T('n25'); put(t25 - .5, whoosh(.52, 300, 2300), -18); put(W('n25', 'cermin') - .15, pop(420), -20, -.2); put(W('n25', 'ingat') + .0, chimes((2093, 2637, 3136), .045, .22), -18, .3, .3, 'ibu jari')
bk = W('n25', 'bukan'); [put(bk - .4 + i * .045, tick(2600), -31, .4 + .05 * i, .05) for i in range(11)]; put(bk - .06, pop(420), -15); put(W('n25', 'kesilapan') - .04, pop(320), -14, 0, .15, 'kesilapan'); put(E('n25') + .03, cicak(), -17, .75, .25, 'cicak: betul!')
t26 = T('n26'); put(t26 - .35, roll(.6), -17); put(W('n26', 'tanda') - .1, pop(400), -18); [put(W('n26', 'kita') + d, ping(f), -23, 0, .4) for d, f in ((0, 784), (.34, 1047))]
put(W('n26', 'lelaki') - .5, whoosh(.45, 300, 2000), -21, -.6); put(W('n26', 'perempuan') - .5, whoosh(.45, 300, 2000, False), -21, .6); pe = W('n26', 'pelan'); put(pe - .22, shimmer(W('n26', 'sama') + .1 - pe + .2, 500, 2600, 30), -20, 0, .4, 'garis pelan'); put(pe - .04, pop(400), -17); put(W('n26', 'sama') - .04, pop(300), -13, 0, .2, 'sama')
cr = E('n26') + .75; put(cr, whoosh(.5, 300, 2000), -19); put(cr + .48, thunk(150), -16)

# gema bilik kecil
ir = np.stack([bp(noise(1.1), 250, 6500) * np.exp(-tt(1.1) / .22) for _ in range(2)], 1); ir[:n_(.012)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
out = L + np.stack([fftconvolve(WET[:, c], ir[:, c])[:len(L)] for c in (0, 1)], 1) * .9; out = out[:n_(END)]
sf.write(f'{HERE}/sfx.wav', out.astype(np.float32), SR, subtype='FLOAT')
if __name__ == '__main__':
    print(f'{len(LOG)} bunyi diletak, puncak {np.abs(out).max():.2f}, tempoh {len(out)/SR:.2f}s; terawal {min(l[0] for l in LOG):.2f} terakhir {max(l[0] for l in LOG):.2f}')
    json.dump([(round(a, 2), b, c) for a, b, c in sorted(LOG) if b != 'bunyi'], open(f'{HERE}/../build/sfx.json', 'w'), ensure_ascii=False)
