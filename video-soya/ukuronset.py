import json,wave,numpy as np
from scipy.signal import butter,sosfiltfilt
f=wave.open('narasi.wav');sr=f.getframerate();x=np.frombuffer(f.readframes(f.getnframes()),np.int16)/32768
y=sosfiltfilt(butter(3,[90,7000],'band',fs=sr,output='sos'),x);n=int(sr*.005);e=np.sqrt(np.convolve(y**2,np.ones(2*n)/(2*n),'same')[::n]);db=20*np.log10(e/np.percentile(e,98)+1e-9)
P=json.load(open('fonem.json'));T=json.load(open('masa.json'));A=[];B=[]
for b in T['babak']:
    st=[p[0] for i,p in enumerate(P[b['id']]) if p[2]!='SIL' and (i==0 or P[b['id']][i-1][3]!=p[3] or P[b['id']][i-1][2]=='SIL')]
    if len(st)!=len(b['kata']):continue
    for s,k in zip(st,b['kata']):
        i=int(min(s,k['a'])/.005);lo=i-30
        on=[j for j in range(max(12,i-40),i+60) if db[j]>-30 and (db[j-12:j]<-36).all()]
        if on:o=on[0]*.005;A.append(s-o);B.append(k['a']-o);print(b['id'],k['w'],round(o,2),'fonem',round(1000*(s-o)),'11L',round(1000*(k['a']-o)))
print(len(A),'fonem med',np.median(A),np.percentile(np.abs(A),90),'11L med',np.median(B),np.percentile(np.abs(B),90))
