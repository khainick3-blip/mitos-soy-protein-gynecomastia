"""Muzik latar asal: cha-cha retro Melayu 50-an, disusun ikut babak. Semua dijana setempat (FluidSynth), 0 kredit.
Semua masa dalam saat; 1 tick MIDI = 1 ms supaya setiap pukulan kena tepat pada animasi."""
import json, os, random, re, subprocess, sys
import mido

HERE = os.path.dirname(os.path.abspath(__file__)); random.seed(7)
TM = json.load(open(f'{HERE}/timing.json'))['lines']; BY = {l['id']: l for l in TM}
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
def Wd(i, w, nth=0):
    c = [x for x in BY[i]['words'] if norm(x['w']) == norm(w)]
    assert len(c) > nth, (i, w, nth); return c[nth]['t0']
T = lambda i: BY[i]['t0']
E = lambda i: BY[i]['t1']
END = E('n26') + 4.6

NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def N(s):
    if isinstance(s, int): return s
    m = re.match(r'([A-G])([#b]?)(-?\d)$', s); return 12 * (int(m[3]) + 1) + NOTE[m[1]] + {'#': 1, 'b': -1, '': 0}[m[2]]

# saluran: (program, kelantangan, pan, reverb)
CH = {
    'pizz': (0, 45, 96, 52, 46), 'bass': (1, 32, 104, 64, 18), 'clar': (2, 71, 82, 76, 48), 'bsn': (3, 70, 98, 50, 40), 'vibes': (4, 11, 84, 84, 60),
    'acc': (5, 21, 62, 42, 44), 'str': (6, 48, 70, 64, 74), 'harp': (7, 46, 88, 78, 70), 'mbox': (8, 10, 86, 70, 76), 'mar': (10, 12, 92, 44, 44),
    'tpt': (11, 59, 78, 86, 44), 'tuba': (12, 58, 98, 60, 34), 'fl': (13, 73, 76, 80, 60), 'kal': (14, 108, 100, 56, 64), 'tbn': (15, 57, 88, 58, 40),
}
EV = []  # (ms, order, message)
def put(ms, order, msg): EV.append((max(0, int(round(ms))), order, msg))
for nm, (c, prog, vol, pan, rev) in CH.items():
    put(0, 0, mido.Message('program_change', channel=c, program=prog)); put(0, 0, mido.Message('control_change', channel=c, control=7, value=vol))
    put(0, 0, mido.Message('control_change', channel=c, control=10, value=pan)); put(0, 0, mido.Message('control_change', channel=c, control=91, value=rev))
put(0, 0, mido.Message('program_change', channel=9, program=0)); put(0, 0, mido.Message('control_change', channel=9, control=7, value=88)); put(0, 0, mido.Message('control_change', channel=9, control=91, value=30))

def note(ins, t, d, p, v=80, hum=.006):
    c = 9 if ins == 'dr' else CH[ins][0]; t += random.uniform(-hum, hum); v = max(1, min(127, int(v + random.uniform(-5, 5))))
    for q in (p if isinstance(p, (list, tuple)) else [p]):
        put(t * 1000, 2, mido.Message('note_on', channel=c, note=N(q), velocity=v)); put((t + d) * 1000, 1, mido.Message('note_off', channel=c, note=N(q), velocity=0))
def bend(ins, t, semis): put(t * 1000, 2, mido.Message('pitchwheel', channel=CH[ins][0], pitch=max(-8192, min(8191, int(semis / 2 * 8191)))))

class G:
    """Grid: tukar rentak kepada saat."""
    def __init__(s, t0, beat): s.t0, s.b = t0, beat
    def __call__(s, b): return s.t0 + b * s.b
    def seq(s, ins, bar, notes, v=80, leg=.92, tr=0):
        for b, d, p, *vv in notes: note(ins, s(bar + b), d * s.b * leg, [N(q) + tr for q in p] if isinstance(p, (list, tuple)) else N(p) + tr, vv[0] if vv else v)

# dram GM: 38 snare 42 hat 49 crash 54 tambourine 56 cowbell 60/61 bongo 62/63/64 conga 70 maracas 73/74 guiro 75 claves 76/77 woodblock 81 triangle
def chacha(g, b0, beats, lvl=1.0, guiro=True, bell=False):
    n = int(round(beats * 2))
    for i in range(n):
        b, h = b0 + i / 2, i % 8
        note('dr', g(b), .08, 70, (46 if i % 2 else 34) * lvl)
        if guiro and h in (0, 4): note('dr', g(b), .2, 74, 44 * lvl)
        if guiro and h in (2, 3, 6, 7): note('dr', g(b), .08, 73, 38 * lvl)
        if bell and i % 2 == 0: note('dr', g(b), .1, 56, 30 * lvl)
        if h == 2: note('dr', g(b), .1, 62, 58 * lvl)
        if h in (6, 7): note('dr', g(b), .15, 63, (70 if h == 6 else 62) * lvl)
        if h == 3: note('dr', g(b), .12, 64, 48 * lvl)

CHORD = {  # (bass, kelima, not menuju akor lain) dan susun suara petikan
    'F6': ('F2', 'C3', ['A3', 'C4', 'D4', 'F4']), 'D7': ('D2', 'A2', ['F#3', 'C4', 'D4', 'A4']), 'Gm7': ('G2', 'D3', ['Bb3', 'D4', 'F4']), 'C7': ('C2', 'G2', ['Bb3', 'E4', 'G4']),
    'Dm': ('D2', 'A2', ['F3', 'A3', 'D4']), 'Bb6': ('Bb1', 'F2', ['Bb3', 'D4', 'F4', 'G4']), 'A7': ('A1', 'E2', ['G3', 'C#4', 'E4']), 'Gm': ('G2', 'D3', ['G3', 'Bb3', 'D4']), 'Bb7': ('Bb1', 'F2', ['Ab3', 'D4', 'F4']),
}
def comp(g, b0, chords, v=66, acc=0, bass=88):
    """chords: [(nama, rentak)] ; bass tumbao + petikan pada rentak lemah"""
    b = b0
    for i, (c, d) in enumerate(chords):
        r, f, vo = CHORD[c]; nx = CHORD[chords[(i + 1) % len(chords)][0]][0]
        if d >= 4:
            note('bass', g(b), 1.35 * g.b, r, bass); note('bass', g(b + 1.5), .45 * g.b, f, bass - 14); note('bass', g(b + 2), .9 * g.b, N(r) + 12 if N(r) < 38 else r, bass - 4); note('bass', g(b + 3.5), .42 * g.b, N(nx) + (1 if N(nx) < N(r) else -1), bass - 12)
        else:
            note('bass', g(b), .9 * g.b, r, bass); note('bass', g(b + 1), .45 * g.b, f, bass - 12); note('bass', g(b + 1.5), .42 * g.b, N(nx) + (1 if N(nx) < N(r) else -1), bass - 12)
        for k in range(int(d)):
            if k % 2: note('pizz', g(b + k), .28 * g.b, vo, v); note('pizz', g(b + k + .5), .2 * g.b, vo[1:], v - 14)
        if acc: note('acc', g(b), d * g.b * .55, vo, acc)
        b += d

THEME = {
    1: [(0, 1, 'A4'), (1, .5, 'C5'), (1.5, .5, 'D5'), (2, 1, 'F5'), (3, .5, 'D5'), (3.5, .5, 'C5')],
    2: [(0, 1.5, 'A4'), (1.5, .5, 'F#4'), (2, 1, 'A4'), (3, 1, 'C5')],
    3: [(0, 1, 'Bb4'), (1, .5, 'D5'), (1.5, .5, 'F5'), (2, 1, 'G5'), (3, .5, 'F5'), (3.5, .5, 'D5')],
    4: [(0, 1.5, 'E5'), (1.5, .5, 'C5'), (2, 1, 'Bb4'), (3, 1, 'G4')],
    5: [(0, 1, 'A4'), (1, .5, 'C5'), (1.5, .5, 'D5'), (2, 1, 'F5'), (3, .5, 'G5'), (3.5, .5, 'A5')],
    6: [(0, 1.5, 'F#5'), (1.5, .5, 'D5'), (2, 1, 'C5'), (3, 1, 'A4')],
    7: [(0, .5, 'Bb4'), (.5, .5, 'D5'), (1, 1, 'F5'), (2, .5, 'E5'), (2.5, .5, 'D5'), (3, .5, 'C5'), (3.5, .5, 'E5')],
    8: [(0, 1, 'F5'), (1, .5, 'C5'), (1.5, .5, 'A4'), (2, 1.6, 'F4')],
}

# ------------------------------------------------------------------ S1 mata kail + pejabat
g0 = T('n2'); g1 = (T('n5') - .33 - g0) / 24; A = G(g0, g1); I = G(g0 - 4 * g1, g1)
for b, p in [(0, 'F2'), (1, 'C3'), (2, 'F2'), (3, 'E2')]: note('bass', I(b), .5 * g1, p, 84)
for b, p in [(.5, ['A3', 'C4']), (1.5, ['A3', 'D4']), (2.5, ['G3', 'C4'])]: note('pizz', I(b), .2, p, 64)
for b, p in [(3, 'C5'), (3.34, 'C#5'), (3.67, 'D5')]: note('clar', I(b), .3 * g1, p, 72); note('pizz', I(b), .12, p, 58)
comp(A, 0, [('F6', 4), ('D7', 4), ('Gm7', 2), ('C7', 2), ('F6', 4)], acc=44); chacha(A, 0, 16)
for bar, k in enumerate([1, 2, 7, 8]): A.seq('clar', bar * 4, THEME[k], 76); A.seq('vibes', bar * 4, THEME[k], 52, tr=12)
for b, p in [(16, 'D3'), (17, 'C#3'), (18, 'C3'), (19, 'B2'), (20, 'Bb2'), (21.5, 'Bb2'), (22, 'A2')]: note('bass', A(b), .8 * g1, p, 84); note('pizz', A(b), .2, N(p) + 12, 72)
for b, p in [(16.5, ['F4', 'A4']), (17.5, ['F4', 'A4']), (18.5, ['F4', 'A4']), (19.5, ['F4', 'A4']), (20.5, ['F4', 'Ab4']), (21, ['F4', 'Ab4'])]: note('pizz', A(b), .14, p, 52)
for b, p, d in [(22, 'C#5', .3), (22.5, 'E5', .3), (23, 'G5', .3), (23.5, 'Bb5', 1.2)]: note('vibes', A(b), d, p, 66)
for i in range(16): note('dr', A(16 + i / 2), .06, 76 if i % 2 else 77, 34)

# ------------------------------------------------------------------ S2 Evolusi masuk (tapak kaki setiap .604 s)
import math
ST = math.pi / 5.2; k0 = math.ceil((T('n5') - .33) * 5.2 / math.pi - .5); f0 = (math.pi / 2 + k0 * math.pi) / 5.2; B = G(f0, ST)
nstep = int((Wd('n5', 'Evolusi') + .1 - f0) / ST) + 1
for b in range(nstep): note('tuba', B(b), .32, 'D2' if b % 2 == 0 else 'A1', 92); note('pizz', B(b + .5), .14, ['F3', 'A3', 'D4'], 58)
B.seq('bsn', 0, [(0, .75, 'D3'), (.75, .25, 'E3'), (1, .5, 'F3'), (1.5, .5, 'D3'), (2, .75, 'A3'), (2.75, .25, 'G3'), (3, .5, 'F3'), (3.5, .5, 'E3'), (4, .5, 'D3'), (4.5, .5, 'C#3')], 88, .8)
hb = nstep - 1
note('tbn', B(hb), .9, ['D3', 'A3', 'D4'], 86); note('tuba', B(hb), .9, 'D2', 100); note('dr', B(hb), 1, 49, 62); note('str', B(hb), 1.0, ['D4', 'F4', 'A4'], 70); B.seq('bsn', hb, [(0, 1.3, 'D3'), (1.5, .25, 'A3'), (1.75, .25, 'G#3')], 86, .9)
snip = Wd('n6', 'buang') ; b = hb + 2
while B(b) < snip - .1: note('tuba', B(b), .22, 'D2' if b % 2 else 'A1', 70); note('pizz', B(b + .5), .12, ['F3', 'A3', 'D4'], 50); note('dr', B(b + .5), .05, 76, 34); b += 1
cv0, cv1 = Wd('n6', 'Ikan') - .25, T('e1') - .25
note('str', cv0, cv1 - cv0, ['D3', 'A3'], 40); C2 = G(cv0 + .25, .26)
for i, p in enumerate(['A5', 'F5', 'C#5', 'A4', 'C#5', 'F5', 'A5', 'C#6', 'A5']):
    if C2(i) < cv1 - .1: note('vibes', C2(i), .5, p, 50); note('mbox', C2(i) + .13, .3, N(p) - 1, 36)
note('pizz', Wd('n6', 'buang', 1), .4, 'D3', 92); note('bass', Wd('n6', 'buang', 1), .5, 'D2', 90)
m0, m1 = T('e1'), Wd('e1', 'Kamu') - .1; M = G(m0, (m1 - m0) / 8)
for i, p in enumerate(['Bb3', 'D4', 'F4', 'Bb4', 'A3', 'C4', 'F4', 'A4']): note('harp', M(i), .6, p, 58); note('mbox', M(i), .4, N(p) + 12, 40)
note('str', m0, 4 * M.b, ['Bb3', 'D4', 'F4'], 40); note('str', M(4), 4 * M.b, ['A3', 'C4', 'F4'], 40)
q0 = Wd('e1', 'Kamu'); Q = G(q0, ST)
for i, p in enumerate(['G2', 'G2', 'Bb2', 'B2', 'A2']): note('pizz', Q(i), .2, p, 78); note('bass', Q(i), .3, N(p) - 12 if N(p) > 40 else p, 78)
for i, p in [(.5, ['G3', 'Bb3', 'D4']), (1.5, ['G3', 'Bb3', 'D4']), (2.5, ['Ab3', 'D4', 'F4']), (3.5, ['G#3', 'D4', 'F4'])]: note('pizz', Q(i), .12, p, 48)
for i, p in enumerate(['A2', 'C#3', 'E3', 'G3']): note('bsn', E('e1') - .42 + i * .13, .12 if i < 3 else .4, p, 80)

# ------------------------------------------------------------------ S3 imbas kembali: walz peti muzik
F3 = G(T('n7') - .05, .36)
for i, p in enumerate(['F3', 'A3', 'C4', 'F4']): note('pizz', F3(i), .15, p, 62); note('clar', F3(i), .3, N(p) + 12, 54)
r0 = Wd('n7', 'lama') + .1
for i, p in enumerate(['F3', 'G3', 'A3', 'C4', 'D4', 'F4', 'G4', 'A4', 'C5', 'D5', 'F5', 'G5', 'A5', 'C6', 'D6', 'F6']): note('harp', r0 + i * .052, .9, p, 48 + i * 2, 0)
w0, w1 = r0 + .85, T('n11') - .28; bars = 12; V = G(w0, (w1 - w0) / (bars * 3))
WZ = [('F2', ['A3', 'C4', 'F4'], [(0, 1, 'C5'), (1, 1, 'F5'), (2, 1, 'A5')]), ('D2', ['A3', 'D4', 'F4'], [(0, 2, 'C6'), (2, 1, 'A5')]), ('Bb2', ['Bb3', 'D4', 'F4'], [(0, 1, 'Bb5'), (1, 1, 'A5'), (2, 1, 'F5')]), ('C3', ['Bb3', 'E4', 'G4'], [(0, 3, 'G5')]),
      ('A2', ['G3', 'C4', 'E4'], [(0, 1, 'C5'), (1, 1, 'E5'), (2, 1, 'G5')]), ('D2', ['A3', 'D4', 'F4'], [(0, 2, 'A5'), (2, 1, 'F5')]), ('G2', ['Bb3', 'D4', 'F4'], [(0, 1, 'G5'), (1, 1, 'F5'), (2, 1, 'D5')]), ('C3', ['Bb3', 'E4', 'G4'], [(0, 3, 'E5')]),
      ('F2', ['A3', 'C4', 'F4'], [(0, 1, 'C5'), (1, 1, 'F5'), (2, 1, 'A5')]), ('Bb2', ['Bb3', 'D4', 'F4'], [(0, 2, 'D6'), (2, 1, 'Bb5')]), ('C3', ['Bb3', 'E4', 'G4'], [(0, 1, 'A5'), (1, 1, 'G5'), (2, 1, 'E5')]), ('F2', ['A3', 'C4', 'F4'], [(0, 2.6, 'F5')])]
for i, (bs, vo, mel) in enumerate(WZ):
    b = i * 3; note('harp', V(b), 1.2, bs, 62); note('bass', V(b), 1.0, bs, 52); note('harp', V(b + 1), .6, vo, 44); note('harp', V(b + 2), .6, vo, 40); note('str', V(b), 3 * V.b * .98, vo, 38)
    V.seq('mbox', b, mel, 74, 1.1)
    if i >= 8: V.seq('fl', b, mel, 44, .95)

# ------------------------------------------------------------------ S4 SRY: big band kelam-kabut
s0 = Wd('n11', 'SRY'); S = G(s0, .4615)
for i, p in enumerate(['D2', 'D2', 'F2', 'F2', 'G2', 'G#2', 'A2']): note('bass', S(i - 7), .3, p, 74 + i * 4); note('pizz', S(i - 7), .12, N(p) + 12, 60 + i * 3)
for i in range(14): note('dr', S(-7 + i / 2), .1, 60 if i % 2 else 61, 34 + i * 4)
def hit(t, v=96): note('tbn', t, .22, ['D3', 'A3', 'D4'], v); note('tpt', t, .22, ['F4', 'A4', 'E5'], v); note('dr', t, .8, 49, v - 34); note('dr', t, .2, 38, v - 16); note('bass', t, .3, 'D2', 100)
hit(s0)
WB = [['D2', 'F2', 'A2', 'C3'], ['B2', 'A2', 'F2', 'E2'], ['D2', 'F2', 'A2', 'C3'], ['Bb2', 'A2', 'G2', 'A2'], ['G2', 'Bb2', 'D3', 'G2'], ['A2', 'G2', 'E2', 'A1']]
for br, l in enumerate(WB):
    for i, p in enumerate(l):
        if br or i: note('bass', S(br * 4 + i), .38, p, 88)
    for i in range(8): note('dr', S(br * 4 + i / 2 + (.08 if i % 2 else 0)), .05, 42, 36 if i % 2 else 48)
    for i in (1, 3): note('dr', S(br * 4 + i), .1, 38, 40)
    for i, d in [(.5, 60), (1.5, 61), (2.5, 60), (3, 60), (3.5, 61)]: note('dr', S(br * 4 + i), .1, d, 46)
STB = [('F4', 'A4', 'E5'), ('F4', 'A4', 'D5'), ('F4', 'A4', 'E5'), ('F4', 'Bb4', 'D5')]
for br in range(4):
    for b in ((1.5, 3) if br % 2 == 0 else (.5, 2)): note('tpt', S(br * 4 + b), .13, STB[br], 62)
S.seq('tpt', 0, [(.0, .3, 'D5'), (2, .5, 'A4'), (2.5, .5, 'C5'), (3, .5, 'D5'), (3.5, .5, 'F5')], 70, .7); S.seq('tpt', 4, [(0, 1.5, 'E5'), (2, .5, 'D5'), (2.5, .5, 'C5'), (3, 1, 'A4')], 62, .8)
for i in range(16):  # kilang testosteron
    c = ['G4', 'D4', 'Bb4', 'D4', 'G4', 'D4', 'Bb4', 'D5', 'A4', 'E4', 'C#5', 'E4', 'G4', 'E4', 'C#5', 'E5'][i]; note('mar', S(16 + i / 2), .15, c, 62); note('pizz', S(16 + i / 2), .1, N(c) - 12, 46)
hit(S(24), 80)
# lambat! trombon sedih
z = Wd('n13', 'terlambat') + .02
for i, (p, d) in enumerate([('D4', .24), ('C#4', .24), ('C4', .24), ('B3', .95)]):
    t = z + i * .29; note('tbn', t, d, p, 80, 0)
    if i == 3:
        for j in range(24): bend('tbn', t + .1 + j * .034, math.sin(j * .9) * .42 - j * .03)
        bend('tbn', t + 1.0, 0)
sp = Wd('n13', 'siap')
for i, p in enumerate(['F4', 'A4', 'C5', 'F5']): note('vibes', sp + i * .07, .6, p, 66); note('pizz', sp + i * .07, .2, p, 62)
O = G(T('n14'), .4615)
for i, p in enumerate(['F3', 'C4', 'A3', 'C4', 'D3', 'C4', 'A3', 'C4', 'G3', 'Bb3', 'D4', 'Bb3']):
    if O(i / 2) < Wd('n14', 'Itu') - .08: note('pizz', O(i / 2), .14, p, 60); note('dr', O(i / 2), .05, 77 if i % 2 else 76, 26)
mt = Wd('n14', 'mitos'); note('tbn', mt, .5, ['Bb2', 'E3'], 92); note('tuba', mt, .6, 'E2', 100); note('str', mt, .5, ['E4', 'Bb4'], 76); note('dr', mt, .6, 49, 48)
for t, d, bs, vo, top in [(Wd('n14', 'Asalnya', 1), .75, 'Bb2', ['D4', 'F4', 'Bb4'], 'D5'), (Wd('n14', 'badan'), .8, 'C3', ['E4', 'G4', 'Bb4'], 'E5'), (Wd('n14', 'sama'), 1.0, 'F2', ['F4', 'A4', 'C5'], 'F5')]:
    note('str', t, d, vo, 52); note('bass', t, d, bs, 62)
    for i, p in enumerate([bs] + vo + [top]): note('harp', t + i * .06, .9, p, 58)

# ------------------------------------------------------------------ S5 pejabat lagi, kemudian tikus
B5 = G(T('e2') - .02, .5)
for i in range(4): note('tuba', B5(i), .22, 'D2' if i % 2 == 0 else 'A1', 78); note('pizz', B5(i + .5), .12, ['F3', 'A3', 'D4'], 50)
B5.seq('bsn', 0, [(0, .5, 'D3'), (.5, .5, 'F3'), (1, .75, 'A3'), (1.75, .25, 'G3'), (2, .5, 'F3'), (2.5, .5, 'E3'), (3, .5, 'D3'), (3.5, .5, 'E3'), (4, 1, 'A2')], 74, .7)
K = G(T('k1'), (T('n15') - .3 - T('k1')) / 12); comp(K, 0, [('F6', 4), ('Gm7', 2), ('C7', 2), ('F6', 4)], acc=40); chacha(K, 0, 12, .9)
K.seq('clar', 0, THEME[5], 72); K.seq('clar', 4, THEME[7], 72); K.seq('clar', 8, THEME[8], 72); K.seq('vibes', 0, THEME[5], 46, tr=12)
R = G(T('n15') - .3, .25); te0, te1 = Wd('n15', 'padamkan') - .15, E('n15') - .35
for i in range(12):
    if R(i) < te0 - .05: p = ['D4', 'A4', 'F4', 'A4', 'D4', 'G#4', 'F4', 'G#4', 'D4', 'A4', 'F4', 'A4'][i]; note('mar', R(i), .1, p, 58); note('pizz', R(i), .1, N(p) - 12, 48)
for i in range(10):  # sepuluh tunas dipadam satu demi satu
    x = (i + .5) / 10.5; t = te0 + (te1 - te0) * (2 / math.pi * math.asin(math.sqrt(x)))  # songsang ease.sine
    note('mar', t, .14, N('A5') - i, 74, 0); note('pizz', t, .1, N('A4') - i, 50, 0)
note('bass', te1 + .02, .5, 'D2', 92); note('pizz', te1 + .02, .3, ['D3', 'A3'], 74)

# ------------------------------------------------------------------ S6 empat kerja
B6 = G(T('e3') - .02, .5)
for i in range(6): note('tuba', B6(i), .2, 'D2' if i % 2 == 0 else 'A1', 72); note('pizz', B6(i + .5), .11, ['F3', 'A3', 'D4'] if i < 4 else ['G3', 'C#4', 'E4'], 48)
B6.seq('bsn', 0, [(0, .75, 'D3'), (.75, .25, 'E3'), (1, .5, 'F3'), (1.5, .5, 'A3'), (4, .5, 'G3'), (4.5, .5, 'E3'), (5, .6, 'C#3')], 66, .7)
for t, ch, v in [(T('k2'), (['F3', 'C4'], ['A4', 'C5', 'F5']), 92), (Wd('k2', 'puan'), (['F3', 'C4'], ['C5', 'F5', 'A5']), 98)]: note('tbn', t, .16, ch[0], v); note('tpt', t, .16, ch[1], v); note('dr', t, .3, 38, 80); note('dr', t, .6, 49, 50); note('bass', t, .25, 'F2', 98)
j1, j2, j3 = T('n16'), T('n17') - .28, T('n18') - .07; J = G(j1, (j2 - j1) / 22)
comp(J, 0, [('Bb6', 4), ('Bb6', 4), ('Gm7', 4), ('C7', 4), ('F6', 4), ('C7', 2)], acc=0); chacha(J, 0, 22, .95, bell=True)
TB = [[(0, .5, 'F5'), (.5, .5, 'G5'), (1, 1, 'Bb5'), (2.5, .5, 'G5'), (3, 1, 'F5')], [(0, .5, 'D5'), (.5, .5, 'F5'), (1, 1.5, 'G5'), (3, .5, 'F5'), (3.5, .5, 'D5')], [(0, .5, 'D5'), (.5, .5, 'F5'), (1, 1, 'Bb5'), (2.5, .5, 'A5'), (3, 1, 'G5')], [(0, 1.5, 'E5'), (1.5, .5, 'G5'), (2, 1.8, 'Bb5')], [(0, .5, 'A5'), (.5, .5, 'G5'), (1, 1, 'F5'), (2, .5, 'D5'), (2.5, .5, 'C5'), (3, 1, 'A4')], [(0, .5, 'C5'), (.5, .5, 'C#5'), (1, .5, 'D5'), (1.5, .5, 'E5')]]
for i, m in enumerate(TB): J.seq('vibes', i * 4, m, 70)
eg = Wd('n16', 'erogen') + .1  # trompet nakal
note('tpt', eg, .16, 'C5', 70, 0); note('tpt', eg + .2, .5, 'F#5', 76, 0)
for j in range(14): bend('tpt', eg + .2 + j * .036, -math.sin(j / 13 * math.pi) * .9)
bend('tpt', eg + .8, 0)
D2 = G(j2, (j3 - j2) / 16); comp(D2, 0, [('F6', 4), ('D7', 4), ('Gm7', 4), ('C7', 4)]); chacha(D2, 0, 16, .8, guiro=False)
for i, k in enumerate([1, 2, 3, 4]): D2.seq('clar', i * 4, THEME[k], 60); D2.seq('mar', i * 4, [(x / 2, .4, CHORD[['F6', 'D7', 'Gm7', 'C7'][i]][2][[0, 2, 1, 2][x % 4]]) for x in range(8)], 48)
k3 = Wd('n18', 'Di') - .12; D3 = G(j3, (k3 - j3) / 6); comp(D3, 0, [('F6', 4), ('C7', 2)], v=60); chacha(D3, 0, 6, .7)
D3.seq('mbox', 0, [(0, .5, 'C6'), (.5, .5, 'A5'), (1, .5, 'F5'), (1.5, .5, 'A5'), (2, 1, 'C6'), (3, .5, 'D6'), (3.5, .5, 'C6'), (4, .5, 'Bb5'), (4.5, .5, 'G5'), (5, .5, 'E5')], 74)
af1 = T('n19') - .25; Z = G(k3 + .1, (af1 - k3 - .1) / 20)  # malam: kalimba dodoi
for i, p in enumerate(['F4', 'C5', 'A4', 'C5', 'G4', 'D5', 'C5', 'A4', 'F4', 'C5', 'D5', 'F5', 'D5', 'C5', 'A4', 'G4', 'F4', 'A4', 'G4', 'F4']): note('kal', Z(i), .7, p, 66 if i % 4 == 0 else 54)
for i in range(0, 20, 4): note('kal', Z(i), 1.4, ['F3', 'C4'], 60); note('bass', Z(i), .8, 'F2', 48)
note('str', k3 + .1, af1 - k3 - .3, ['F3', 'C4', 'A4'], 34)

# ------------------------------------------------------------------ S7 susu, hutan Krau, Malaysia!
L = G(T('n19') - .05, .45); st = Wd('n19', 'tak')
for i in range(5):
    if L(i) < st - .1: note('pizz', L(i), .14, ['G3', 'D4', 'B3', 'D4', 'C4'][i], 66); note('pizz', L(i + .5), .1, ['B4', 'D5'], 44)
L.seq('fl', 0, [(0, .5, 'D5'), (.5, .5, 'G5'), (1.5, .5, 'B5'), (2, .5, 'A5'), (2.5, .5, 'G5'), (3, .8, 'D5')], 62, .8)
note('tuba', st + .1, .4, 'C#2', 92); note('tbn', st + .1, .4, ['G2', 'C#3'], 78)
dk = Wd('n19', 'Tapi'); nx = T('n20') - .3
note('str', dk + .2, nx - dk - .1, ['D3', 'Eb3', 'A3'], 40)
for i in range(6):
    t = dk + .35 + i * .22
    if t < nx: note('dr', t, .05, 77, 40)
sc = Wd('n20', 'saintis'); t21 = T('n21'); U = G(T('n20'), (t21 - .1 - T('n20')) / 32)  # corak bonang bersilang
LO, HI = ['D3', None, 'A3', None, 'Bb3', None, 'A3', None], ['D5', 'Eb5', 'A5', 'Eb5', 'D5', 'Bb4', 'A4', 'Bb4']
for i in range(32):
    if LO[i % 8]: note('mar', U(i), .3, LO[i % 8], 62)
    note('vibes', U(i), .22, HI[i % 8], 44 + (8 if i % 4 == 0 else 0));
    if i % 2: note('mar', U(i), .12, N(HI[(i + 3) % 8]), 36)
for t in (T('n20'), sc): note('str', t, 3.2, ['D2', 'A2', 'D3'], 46); note('dr', t, 2, 49, 26)
su = Wd('n21', 'susu')
for i in range(int((su - t21) / .06)): note('dr', t21 + i * .06, .05, 61, 22 + i * 2.4, 0)
note('str', t21, su - t21, ['A3', 'E4', 'A4', 'C#5'], 58)
for i, p in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5']): note('harp', su + i * .035, 1.4, p, 74, 0)
note('tbn', su, .5, ['D3', 'A3'], 78); note('tpt', su, .5, ['F#4', 'A4', 'D5'], 74); note('dr', su, 1, 49, 58)
ja = Wd('n21', 'jantan')
for t, p in [(Wd('n21', 'Ya'), 'D3'), (ja, 'D3'), (ja + .22, 'A2')]: note('pizz', t, .2, p, 84); note('bass', t, .25, p, 84)
my = Wd('n21', 'Di'); JG = G(my, .176)  # joget: akordion laju
for i, p in enumerate(['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'Bb5', 'A5', 'G5']):
    if JG(i) < T('n22') - .2: note('acc', JG(i), .16, p, 92, 0); note('clar', JG(i), .15, p, 74, 0)
for i, (r, vo) in enumerate([('F2', ['A3', 'C4', 'F4']), ('F2', ['A3', 'C4', 'F4']), ('C3', ['Bb3', 'E4', 'G4'])]): note('bass', JG(i * 3), .3, r, 96); note('acc', JG(i * 3 + 1.5), .14, vo, 74); note('pizz', JG(i * 3 + 1.5), .1, vo, 70)
note('dr', my, 1, 49, 56)

# ------------------------------------------------------------------ S8 serius
c0 = T('n22') - .1; PR = [(c0, Wd('n22', 'payudara'), 'D2', ['D3', 'A3', 'F4']), (Wd('n22', 'payudara'), T('n23') - .05, 'Bb1', ['D3', 'Bb3', 'F4']), (T('n23') - .05, Wd('n23', 'dalam'), 'G2', ['D3', 'Bb3', 'G4']), (Wd('n23', 'dalam'), Wd('n23', 'jangan') - .05, 'A1', ['E3', 'A3', 'G4']), (Wd('n23', 'jangan') - .05, Wd('n23', 'Jumpa'), 'C2', ['E3', 'Bb3', 'G4']), (Wd('n23', 'Jumpa'), T('n24') - .1, 'F2', ['F3', 'C4', 'A4'])]
for a, b, bs, vo in PR: note('str', a, b - a + .08, vo, 50); note('bass', a, min(1.6, b - a), bs, 60); note('harp', a, 1.4, [N(bs) + 12], 50)
for t, p in [(Wd('n22', 'serius'), 'A4'), (Wd('n22', 'satu'), 'D5'), (Wd('n22', 'seratus'), 'C5'), (Wd('n22', 'lelaki'), 'F5'), (Wd('n23', 'ketulan'), 'G4'), (Wd('n23', 'tertarik'), 'D5'), (Wd('n23', 'cecair'), 'E5'), (Wd('n23', 'malu'), 'C5'), (Wd('n23', 'doktor'), 'F5')]: note('harp', t, 1.2, p, 62); note('vibes', t, 1.0, p, 40)

# ------------------------------------------------------------------ S9 penutup
B9 = G(T('n24') - .02, .5)
for i in range(4): note('tuba', B9(i), .22, 'F2' if i % 2 == 0 else 'C2', 66); note('pizz', B9(i + .5), .12, ['A3', 'C4', 'F4'], 50)
B9.seq('bsn', 0, [(0, .75, 'F3'), (.75, .25, 'G3'), (1, .5, 'A3'), (1.5, .5, 'F3'), (2, .75, 'C4'), (2.75, .25, 'Bb3'), (3, .5, 'A3'), (3.5, .5, 'G3')], 72, .8)
sb = Wd('e4', 'kekal') + .02
for i in range(int((sb - T('e4') - .5) / .055)): note('dr', T('e4') + .5 + i * .055, .04, 38, 14 + i * 2.2, 0)
note('str', T('e4'), sb - T('e4'), ['C4', 'E4', 'Bb4'], 48)
X = G(sb, (END - .04 - sb) / 32)
note('tbn', sb, .4, ['F3', 'C4'], 94); note('tpt', sb, .4, ['A4', 'C5', 'F5'], 92); note('dr', sb, 1, 49, 74)
comp(X, 0, [('F6', 4), ('D7', 4), ('Gm7', 4), ('C7', 4), ('F6', 4), ('D7', 4), ('Gm7', 2), ('C7', 2)], acc=46); chacha(X, 0, 28, 1.0, bell=True)
for i in range(7):
    lvl = 76 if i in (0, 1, 2, 6) else 62
    X.seq('clar', i * 4, THEME[i + 1], lvl); X.seq('vibes', i * 4, THEME[i + 1], 52, tr=12)
    if i >= 6: X.seq('acc', i * 4, THEME[i + 1], 74)
cr = [(28, .4, ['F4', 'A4', 'C5', 'F5'], 'F2'), (28.5, .4, ['E4', 'G4', 'Bb4', 'E5'], 'C3'), (29, .35, ['F4', 'A4', 'D5', 'F5'], 'F2')]  # cha cha cha
for b, d, vo, bs in cr: note('tpt', X(b), d * X.b, vo[1:], 90); note('acc', X(b), d * X.b, vo, 88); note('tbn', X(b), d * X.b, [N(bs) + 12, vo[0]], 84); note('bass', X(b), d * X.b, bs, 104); note('dr', X(b), .3, 38, 84); note('pizz', X(b), .15, vo, 86)
note('dr', X(29), 1.6, 49, 70); note('vibes', X(29), 1.45, ['F5', 'A5', 'C6'], 74); note('str', X(29), 1.3, ['F3', 'C4', 'A4', 'F5'], 62); [note('harp', X(29.4) + i * .07, 1.0, p, 62, 0) for i, p in enumerate(['F4', 'A4', 'C5', 'F5', 'A5', 'C6', 'F6'])]; note('bass', X(29), 1.45, 'F2', 92)

# ------------------------------------------------------------------ tulis MIDI dan render
mid = mido.MidiFile(ticks_per_beat=500); tr = mido.MidiTrack(); mid.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=500000, time=0))
last = 0
for ms, o, m in sorted(EV, key=lambda e: (e[0], e[1])): m.time = ms - last; last = ms; tr.append(m)
mid.save(f'{HERE}/music.mid')
if __name__ == '__main__':
    r = subprocess.run(['fluidsynth', '-ni', '-q', '-g', '.55', '-r', '48000', '-o', 'synth.reverb.room-size=0.55', '-o', 'synth.reverb.damp=0.35', '-o', 'synth.reverb.level=0.5', '-o', 'synth.chorus.active=0', '-O', 'float', '-T', 'wav', '-F', f'{HERE}/music.wav', '/usr/share/sounds/sf2/FluidR3_GM.sf2', f'{HERE}/music.mid'], capture_output=True, text=True)
    print(r.stdout[-300:], r.stderr[-300:]); print(f'{len(EV)} acara, tamat {END:.2f}s')
