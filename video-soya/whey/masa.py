"""Garis masa: setiap babak, setiap perkataan (tanpa tag emosi), daripada penjajaran huruf ElevenLabs."""
import json, os, re, subprocess, sys, numpy as np
from id import ID
SR=44100; JEDA={i:.24 for i in ID}|{'beg':.9}
SENYAP=.17; LAJU=float(sys.argv[1]) if len(sys.argv)>1 else 1.0   # senyap paling lama dalam ayat (saat); kelajuan suara
def ketat(y,W,t):
    """Potong tengah setiap senyap yang lebih panjang daripada SENYAP, lajukan tanpa ubah nada, dan alih masa perkataan."""
    e=np.sqrt(np.convolve(y**2,np.ones(882)/882,'same'))<.008; d=np.diff(np.r_[0,e.astype(int),0]); simpan=np.ones(len(y),bool); n=int(SENYAP*SR); f=int(.006*SR); y=y.copy()
    for p,q in zip(np.where(d==1)[0],np.where(d==-1)[0]):
        if q-p>n: u,v=p+n//2,q-(n-n//2); simpan[u:v]=False; y[u-f:u]*=np.linspace(1,0,f); y[v:v+f]*=np.linspace(0,1,f)
    peta=np.r_[0,np.cumsum(simpan)]; y=y[simpan]; L=len(y)
    if LAJU!=1: y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'rubberband=tempo={LAJU}:formant=preserved','-f','f32le','-'],input=y.astype(np.float32).tobytes(),capture_output=True,check=True).stdout,np.float32).copy()
    k=len(y)/L; al=lambda x:round(t+float(peta[min(len(peta)-1,max(0,int((x-t)*SR)))])*k/SR,3)
    return y,[{'w':w['w'],'a':al(w['a']),'b':al(w['b']),'h':[[al(p),al(q)] for p,q in w['h']]} for w in W]
BETUL=json.load(open('masa_betul.json')) if os.path.exists('masa_betul.json') else {}
GANTI={'bègg':'beg'}; t=.15; out=[]; trek=[np.zeros(int(.15*SR))]
for i in ID:
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'suara/{i}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
    e=np.sqrt(np.convolve(y**2,np.ones(882)/882,'same')); a=max(0,np.where(e>.008)[0][0]/SR-.05); b=min(len(y)/SR,np.where(e>.008)[0][-1]/SR+.10)
    d=json.load(open(f'suara/{i}.json')); C,S,E=(d[k] for k in('characters','character_start_times_seconds','character_end_times_seconds'))
    w=[]; cur=None; tag=False
    for c,s,z in zip(C,S,E):
        if c=='[': tag=True
        if tag:
            if c==']': tag=False
            continue
        if c.isspace():
            if cur: w.append(cur); cur=None
            continue
        if cur is None: cur=['',s,z,[]]
        cur[0]+=c; c.isalpha() and cur[3].append((s,z))
        if c.isalnum() or c in 'è': cur[2]=z
    if cur: w.append(cur)
    for k,(p,q) in BETUL.get(i,{}).items():   # penjajaran ElevenLabs tersasar (cth. selepas keluhan): guna masa transkrip
        k=int(k); n=len(w[k][3]); w[k]=[w[k][0],p,q,[(p+(q-p)*j/n,p+(q-p)*(j+1)/n) for j in range(n)]]
    W=[]
    for x,s,z,h in w:
        for k,v in GANTI.items(): x=x.replace(k,v)
        W.append({'w':x,'a':round(t+max(0,s-a),3),'b':round(t+max(0,min(z,b)-a),3),'h':[[round(t+max(0,p-a),3),round(t+max(0,q-a),3)] for p,q in h]})
    seg,W=ketat(y[int(a*SR):int(b*SR)].copy(),W,t); n=int(.008*SR); seg[:n]*=np.linspace(0,1,n); seg[-n*3:]*=np.linspace(1,0,n*3)
    dur=len(seg)/SR; out.append({'id':i,'mula':round(t,3),'suara_tamat':round(t+dur,3),'tamat':round(t+dur+JEDA[i],3),'kata':W}); trek+= [seg,np.zeros(int(JEDA[i]*SR))]; t+=dur+JEDA[i]
out[0]['mula']=0; Y=np.concatenate(trek); json.dump({'jumlah':round(len(Y)/SR,3),'babak':out},open('masa.json','w'),ensure_ascii=False,indent=1)
import wave; f=wave.open('narasi.wav','wb'); f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(Y,-1,1)*32767).astype('<i2').tobytes()); f.close()
print('jumlah',round(len(Y)/SR,2))
for o in out: print(o['id'],o['mula'],o['tamat'],len(o['kata']),' '.join(x['w'] for x in o['kata'])[:60])
# semak: bunyi pada setiap perkataan
e=np.sqrt(np.convolve(Y**2,np.ones(882)/882,'same')); senyap=[(x['w'],x['a']) for o in out for x in o['kata'] if e[int(x['a']*SR):max(int(x['b']*SR),int(x['a']*SR)+1)].max()<.02]; print('perkataan tanpa bunyi:',senyap)
print('tertib rosak:',[(p['w'],q['w']) for o in out for p,q in zip(o['kata'],o['kata'][1:]) if q['a']<p['b']-.001])
