"""Salin hanya bunyi sfx-kit yang dipakai + datanya (titik segerak, tahap bawah suara)."""
import json,shutil
G='/tmp/claude-0/s/297496409300/scratchpad/github/wyzowl_sfx-kit/';S={s['id']:s for s in json.load(open(G+'sounds.json'))['sounds']};P=sorted({e['id'] for e in json.load(open('peristiwa.json'))});D={}
import os
for p in P:
    if p in S:shutil.copy(G+S[p]['file'],f'sfx/{p}.wav');D[p]=dict(at=S[p]['sync']['at'],bawah=S[p]['under_voiceover_db'])
    elif not os.path.exists(f'sfx/{p}.wav'):raise SystemExit('tiada bunyi '+p)
json.dump(D,open('sfx/data.json','w'),indent=1);print(len(P),'jenis bunyi')
