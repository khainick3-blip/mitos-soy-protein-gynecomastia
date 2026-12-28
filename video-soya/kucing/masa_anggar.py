"""Garis masa ANGGARAN (sebelum suara dijana) supaya animasi boleh dibina dan dilihat dulu."""
import json,re
ID='hook gila penjuru satu dua saintis tiga rasmi jual follow beg'.split();T=open('skrip-elevenlabs.txt').read().strip().split('\n\n');assert len(T)==len(ID);t=.15;O=[]
for i,x in zip(ID,T):
    m=t;K=[]
    for w in re.sub(r'\[.*?\]','',x).replace('bègg','beg').split():
        d=.10+.047*len(re.sub(r'\W','',w));K.append(dict(w=w,a=round(t,3),b=round(t+d,3)));t+=d+(.42 if w.endswith('...') else .34 if w[-1] in '.?!' else .16 if w[-1]==',' else .015)
    O.append(dict(id=i,mula=round(m,3),suara_tamat=round(K[-1]['b'],3),tamat=round(t+.12,3),kata=K));t+=.12
O[0]['mula']=0;t+=1.2;O[-1]['tamat']=round(t,3);json.dump(dict(jumlah=round(t,3),babak=O),open('masa.json','w'),ensure_ascii=False,indent=1);print(round(t,1),[(b['id'],b['mula'],len(b['kata'])) for b in O])
