"""masa.json -> mulut.json: bentuk mulut setiap bingkai 30 fps daripada ejaan Melayu. [buka,lebar,bulat,gigi,gigit,lidah,bercakap]
Jika perkataan ada 'h' (masa setiap huruf daripada ElevenLabs), masa itu dipakai; jika tidak, huruf dibahagi rata."""
import json,re,numpy as np
VK=dict(a=(.95,1,0,0,0,.2),e=(.5,1,.05,.05,0,.25),i=(.32,1.1,0,.5,0,.3),o=(.6,.62,.8,0,0,0),u=(.36,.5,1,0,0,0))
KS={**dict.fromkeys('mbp',(0,.95,0,0,0,0)),**dict.fromkeys('fv',(.14,.95,0,0,1,0)),**dict.fromkeys('szcj',(.24,.98,.1,.95,0,0)),**dict.fromkeys('tdn',(.26,1,0,.6,0,.6)),'l':(.38,.96,0,.1,0,1),'r':(.32,.86,.25,.2,0,.5),'w':(.18,.45,1,0,0,0),'y':(.28,1.08,0,.5,0,.4)}
LAIN=(.34,.96,0,.1,0,.2);REHAT=np.array((0,1,0,0,0,0));HZ=240;FPS=30
EJA=dict(whey='wei',soy='soi',protein='protin',gym='jim',blend='blen',follow='folo',khalim='halim')
hn=lambda ms:(lambda h:h/h.sum())(np.hanning(int(ms/1000*HZ)|1));sm=lambda x,ms:np.convolve(np.pad(x,200,'edge'),hn(ms),'same')[200:-200]
M=json.load(open('masa.json'));OUT={}
for b in M['babak']:
    n=int((b['tamat']-b['mula']+1)*HZ);X=np.tile(REHAT,(n,1)).astype(float);tk=np.zeros(n);rapat=[];ix=lambda t:int(np.clip(round((t-b['mula'])*HZ),0,n))
    for k in b['kata']:
        a0=re.sub(r'[^a-z]','',k['w'].lower());e=EJA.get(a0,a0);tk[ix(k['a']-.05):ix(k['b']+.05)]=1
        if k.get('h') and e==a0 and len(k['h'])==len(a0):J=[(c,s,z) for c,(s,z) in zip(a0,k['h'])]
        else:
            w=np.array([1.5 if c in VK else .8 for c in e]);u=k['a']+(k['b']-k['a'])*np.r_[0,np.cumsum(w)/w.sum()];J=list(zip(e,u[:-1],u[1:]))
        for c,s,z in J:
            X[ix(s):max(ix(z),ix(s)+1)]=VK.get(c) or KS.get(c,LAIN)
            if c in 'mbp':rapat.append((s,max(z,s+.05)))
    Y=np.stack([sm(X[:,j],(85,130,130,80,70,90)[j]) for j in range(6)],1);t=np.arange(n)/HZ+b['mula']
    for s,z in rapat:d=np.clip(np.maximum(np.maximum(s-t,t-z),0)/.04,0,1);Y[:,0]*=d*d*(3-2*d)
    f0=int(np.ceil(b['mula']*FPS-1e-6));ft=np.arange(f0,int(np.ceil(b['tamat']*FPS))+2)/FPS+.012
    O=np.stack([np.interp(ft,t,Y[:,j]) for j in range(6)]+[np.interp(ft,t,sm(tk,120))],1);O[O[:,0]<.035,0]=0;OUT[b['id']]=dict(f0=f0,m=O.round(3).tolist())
json.dump(OUT,open('mulut.json','w'));print('mulut',sum(len(v['m']) for v in OUT.values()),'bingkai')
