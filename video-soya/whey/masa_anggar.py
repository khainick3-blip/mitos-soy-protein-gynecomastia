"""Garis masa ANGGARAN (sebelum suara dijana). Kadar diukur daripada suara video mitos soya."""
import json,re
from id import ID
T=open('skrip-elevenlabs.txt').read().strip().split('\n\n');assert len(T)==len(ID);t=.15;O=[]
for i,x in zip(ID,T):
    m=t;K=[]
    for w in re.sub(r'\[.*?\]','',x).replace('bègg','beg').split():
        d=.085+.040*len(re.sub(r'\W','',w));K.append(dict(w=w,a=round(t,3),b=round(t+d,3)));t+=d+(.42 if w[-1] in '.?!' else .30 if w[-1]==',' else .07)
    O.append(dict(id=i,mula=round(m,3),suara_tamat=round(K[-1]['b'],3),tamat=round(t,3),kata=K))
O[0]['mula']=0;t+=1.0;O[-1]['tamat']=round(t,3);json.dump(dict(jumlah=round(t,3),anggaran=True,babak=O),open('masa.json','w'),ensure_ascii=False,indent=1)
print(round(t,1),'s')
for b in O:print(b['id'],b['mula'],b['tamat'],' '.join(f"{n}:{k['w']}" for n,k in enumerate(b['kata'])))
