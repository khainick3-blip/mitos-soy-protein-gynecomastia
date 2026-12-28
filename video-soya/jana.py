"""Jana suara babak demi babak. Had keras kredit; babak yang sudah ada tidak dijana semula."""
import json, re, os, sys, base64, urllib.request, urllib.error
HAD = 690; VID = 'ycMmN8fmMkZtlu4oNgjs'; MODEL = 'eleven_v4_turbo'; L = 'suara/lejar.json'
T = [x.strip() for x in open('skrip-elevenlabs.txt').read().strip().split('\n\n')]
ID = 'hook amir bob punca bukti kes sukat doktor produk follow beg'.split(); assert len(T) == len(ID)
lej = json.load(open(L)) if os.path.exists(L) else []
def guna(): return sum(x['kos'] for x in lej)
for i, t in zip(ID, T):
    f = f'suara/{i}.mp3'
    if os.path.exists(f): continue
    est = len(t) * .5 + 1
    if guna() + est > HAD: print('BERHENTI: had', guna(), est); break
    r = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VID}/with-timestamps?output_format=mp3_44100_128', data=json.dumps({'text': t, 'model_id': MODEL, 'language_code': 'ms'}).encode(), headers={'content-type': 'application/json'})
    try:
        with urllib.request.urlopen(r, timeout=90) as q: h = q.headers; d = json.loads(q.read())
    except urllib.error.HTTPError as e: print(i, 'RALAT', e.code, e.read()[:400]); break
    open(f, 'wb').write(base64.b64decode(d['audio_base64'])); json.dump(d.get('alignment'), open(f'suara/{i}.json', 'w'))
    k = h.get('character-cost'); kos = float(k) if k else len(t); lej.append({'id': i, 'aksara': len(t), 'kos': kos, 'dari_header': bool(k)}); json.dump(lej, open(L, 'w'))
    print(i, len(t), 'aksara, kos', kos, 'jumlah', guna(), flush=True)
    if kos > est + 3: print('BERHENTI: kos lebih tinggi daripada anggaran'); break
