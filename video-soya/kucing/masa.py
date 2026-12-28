"""Garis masa: setiap babak, setiap perkataan (tanpa tag emosi), daripada penjajaran huruf ElevenLabs."""
import json, re, subprocess, numpy as np
ID='hook gila penjuru satu dua tiga rasmi jual follow beg'.split()
SR=44100; JEDA={'hook':.2,'gila':.15,'penjuru':.22,'satu':.22,'dua':.2,'tiga':.25,'rasmi':.25,'jual':.2,'follow':.2,'beg':1.5}
# senyap dalam babak dipendekkan kepada MAKS saat, kemudian dilajukan sedikit
GANTI={'bègg':'beg'}; LAJU=1.12; MAKS=.16; t=.15; out=[]; trek=[np.zeros(int(.15*SR))]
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
        if cur is None: cur=['',s,z]
        cur[0]+=c
        if c.isalnum() or c in 'è': cur[2]=z
    if cur: w.append(cur)
    W=[]
    for x,s,z in w:
        for k,v in GANTI.items(): x=x.replace(k,v)
        W.append({'w':x,'a':round(t+max(0,s-a),3),'b':round(t+max(0,min(z,b)-a),3)})
    # pendekkan senyap: peta masa lama -> baru
    s0=y[int(a*SR):int(b*SR)]; q=np.sqrt(np.convolve(s0**2,np.ones(882)/882,'same'))<.006; sel=[]; p=0; buang=[]; j=0
    while j<len(q):
        if q[j]:
            z=j
            while z<len(q) and q[z]: z+=1
            lebih=z-j-int(MAKS*SR)
            if lebih>400 and j>0 and z<len(q): m=(j+z)//2; buang.append((m-lebih//2,m-lebih//2+lebih))
            j=z
        else: j+=1
    bah=[]; p=0
    for u,v in buang: bah.append(s0[p:u].copy()); p=v
    bah.append(s0[p:].copy()); f=int(.004*SR)
    for h in bah: h[:f]*=np.linspace(0,1,f); h[-f:]*=np.linspace(1,0,f)
    s1=np.concatenate(bah); s1=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={LAJU}','-f','f32le','-'],input=s1.astype(np.float32).tobytes(),capture_output=True,check=True).stdout,np.float32)
    def baru(x): k=x*SR; return max(0,(k-sum(min(v,max(k,u))-u for u,v in buang))/SR/LAJU)
    for w_ in W: w_['a']=round(t+baru(w_['a']-t),3); w_['b']=round(t+baru(w_['b']-t),3)
    seg=s1.copy(); n=int(.008*SR); seg[:n]*=np.linspace(0,1,n); seg[-n*3:]*=np.linspace(1,0,n*3)
    dur=len(seg)/SR; out.append({'id':i,'mula':round(t,3),'suara_tamat':round(t+dur,3),'tamat':round(t+dur+JEDA[i],3),'kata':W}); trek+= [seg,np.zeros(int(JEDA[i]*SR))]; t+=dur+JEDA[i]
out[0]['mula']=0; Y=np.concatenate(trek); json.dump({'jumlah':round(len(Y)/SR,3),'babak':out},open('masa.json','w'),ensure_ascii=False,indent=1)
import wave; f=wave.open('narasi.wav','wb'); f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(Y,-1,1)*32767).astype('<i2').tobytes()); f.close()
print('jumlah',round(len(Y)/SR,2))
for o in out: print(o['id'],o['mula'],o['tamat'],len(o['kata']),' '.join(x['w'] for x in o['kata'])[:60])
# semak: bunyi pada setiap perkataan
e=np.sqrt(np.convolve(Y**2,np.ones(882)/882,'same')); senyap=[(x['w'],x['a']) for o in out for x in o['kata'] if e[int(x['a']*SR):max(int(x['b']*SR),int(x['a']*SR)+1)].max()<.02]; print('perkataan tanpa bunyi:',senyap)
print('tertib rosak:',[(p['w'],q['w']) for o in out for p,q in zip(o['kata'],o['kata'][1:]) if q['a']<p['b']-.001])
