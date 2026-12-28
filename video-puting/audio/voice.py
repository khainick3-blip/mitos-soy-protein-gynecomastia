# Potong rakaman mentah ikut ayat, rapatkan jeda, ubah nada watak, susun atas garis masa.
import json,subprocess,sys,re,os
import numpy as np, soundfile as sf
from scipy.signal import lfilter, butter, sosfilt
R=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))+'/'; sys.path.insert(0,R+'audio'); from words import words
SR=48000; os.makedirs(R+'audio/tmp',exist_ok=True)
TEMPO=float(os.environ.get('TEMPO','1.2')); GAP=float(os.environ.get('GAP','.72'))
cfg=json.loads(subprocess.run(['node','-e',"import('%ssrc/script.mjs').then(m=>console.log(JSON.stringify({L:m.LINES,LEAD:m.LEAD,TAIL:m.TAIL})))"%R],capture_output=True,text=True,check=True).stdout)
LINES={l['id']:l for l in cfg['L']}; ORDER=[l['id'] for l in cfg['L']]
SRC={'a1':['n%d'%i for i in range(1,7)],'a2':['n%d'%i for i in range(7,15)],'a3':['n%d'%i for i in range(15,19)],'a4':['n%d'%i for i in range(19,27)],'e':['e1','e2','e3','e4'],'k':['k1','k2'],'s1':['s1']}
norm=lambda s:re.sub('[^a-z0-9]','',s.lower())
def dec(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,dtype=np.float32).astype(np.float64)
def env(x,h=240): n=len(x)//h; return 20*np.log10(np.sqrt((x[:n*h].reshape(n,h)**2).mean(1))+1e-7)   # setiap 5ms
def kw(x):
    x=lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],x); return lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],x)
def lufs(x):
    y=kw(x); n=int(.4*SR); h=n//4
    if len(y)<n: y=np.pad(y,(0,n-len(y)))
    p=np.array([(y[i:i+n]**2).mean() for i in range(0,len(y)-n+1,h)]); l=-.691+10*np.log10(p+1e-12); g=p[l>-70]; g2=g[-.691+10*np.log10(g)>-.691+10*np.log10(g.mean())-10]; return -.691+10*np.log10(g2.mean())
def sox(x,fx,name):
    a,b=R+f'audio/tmp/{name}_i.wav',R+f'audio/tmp/{name}_o.wav'; sf.write(a,x,SR,subtype='FLOAT'); subprocess.run(['sox','-V1',a,b]+fx,check=True); return sf.read(b)[0]
FX={'N':(['tempo','-s',str(TEMPO)],TEMPO),'E':(['speed','0.80','tempo','-s','1.32'],.80*1.32),'K':(['speed','1.15'],1.15),'S':(['tempo','-s','1.06'],1.06)}
seg={}
for src,ids in SRC.items():
    x=dec(R+f'audio/raw/{src}.mp3'); W=words(src); e=env(x); thr=max(-46,np.percentile(e,95)-34); i=0
    for idn,ID in enumerate(ids):
        L=LINES[ID]; toks=(L.get('say') or L['cap']).split(); pre=post=None; got=[]
        while W[i][0] in('[gasps]','[chuckles]'): pre=W[i]; i+=1
        for t in toks: assert norm(W[i][0])==norm(t),(ID,W[i],t); got.append(W[i]); i+=1
        if i<len(W) and W[i][0]=='[giggles]': post=W[i]; i+=1
        a0=(pre or got[0])[1]; b0=(post or got[-1])[2]
        lo=max(0,int((a0-.14)*200)); hi=min(len(e),int((b0+.16)*200)); prevEnd=W[W.index((pre or got[0]))-1][2] if W.index((pre or got[0]))>0 else 0
        nxt=W[i][1] if i<len(W) else len(x)/SR; hi=min(hi,int((nxt-.02)*200)) if nxt>b0 else hi
        act=np.where(e[lo:hi]>thr)[0]; A=(lo+act[0])/200; B=(lo+act[-1]+1)/200
        if prevEnd and A<prevEnd-.18: A=a0-.02
        A=max(0,A-.03); B=min(len(x)/SR,B+.09)
        # rapatkan jeda dalam ayat
        m=e[int(A*200):int(B*200)]<=thr; runs=[]; s=None
        for j,q in enumerate(np.append(m,False)):
            if q and s is None: s=j
            if not q and s is not None:
                if s>0 and j<len(m) and j-s>20: runs.append((A+s/200,A+j/200))
                s=None
        pieces=[]; cur=A
        for (p,q) in runs:
            bef=[w for w in got if w[1]<p+.05]; strong=bool(bef) and bef[-1][0][-1] in '.?!'; keep=.27 if strong else .15
            if q-p>keep: pieces.append((cur,p+keep*.55)); cur=q-keep*.45
        pieces.append((cur,B)); fd=int(.006*SR); out=[]; tm=[]; o=0
        for (p,q) in pieces:
            c=x[int(p*SR):int(q*SR)].copy(); r=np.linspace(0,1,fd); c[:fd]*=r; c[-fd:]*=r[::-1]; out.append(c); tm.append((p,q,o)); o+=len(c)/SR
        def mp(t):
            for (p,q,oo) in tm:
                if t<p: return oo
                if t<=q: return oo+t-p
            return tm[-1][2]+tm[-1][1]-tm[-1][0]
        fx,rate=FX[L['who']]; y=sox(np.concatenate(out),fx,ID); k=len(y)/SR/(o/rate)
        W2=[(w,mp(a)/rate*k,mp(b)/rate*k) for w,a,b in got]
        # warna suara
        y=sosfilt(butter(2,85,'hp',fs=SR,output='sos'),y)
        if L['who']=='S':
            y=sosfilt(butter(3,[480,3600],'bp',fs=SR,output='sos'),y); y=np.tanh(y/np.abs(y).max()*3.2)*.5; d=int(.085*SR); z=np.concatenate([y,np.zeros(int(.35*SR))]); z[d:d+len(y)]+=y*.3; z[2*d:2*d+len(y)]+=y*.12; y=z
        else:
            hi_=sosfilt(butter(1,3200,'hp',fs=SR,output='sos'),y); y=y+hi_*(.28 if L['who']!='E' else .5)
        a=np.abs(y); g=lfilter([1-np.exp(-1/(.012*SR))],[1,-np.exp(-1/(.012*SR))],a); cmpr=np.minimum(1,(np.maximum(g,1e-6)/(.42*g.max()))**-.38); y=y*cmpr
        y*=10**((-18-lufs(y))/20)
        lim=.72; n_=int(.004*SR); pkh=np.maximum.reduceat(np.abs(y),np.arange(0,len(y),n_)); gn=np.minimum(1,lim/np.maximum(pkh,1e-6)); gn=np.minimum.reduce([np.roll(gn,-1),gn,np.roll(gn,1)]); gn=np.convolve(np.pad(gn,3,mode='edge'),np.hanning(7)[0:7]/np.hanning(7).sum(),'valid'); y=np.tanh(y*np.interp(np.arange(len(y)),np.arange(len(gn))*n_+n_/2,gn)/.95)*.95
        crest=20*np.log10(np.abs(y).max())-lufs(y); seg[ID]=dict(y=y,w=W2,dur=len(y)/SR-(.35 if L['who']=='S' else 0),crest=crest)
def cap_words(L,w):
    out=[]; j=0; sp={'sry':3,'t4':2}
    for c in L['cap'].split():
        n=sp.get(norm(c),1) if L.get('say') else 1; out.append((c,w[j][1],w[j+n-1][2])); j+=n
    assert j==len(w); return out
t=cfg['LEAD']; res=[]; tot=0
place=[]
for ID in ORDER:
    s=seg[ID]; L=LINES[ID]; cw=cap_words(L,s['w']); place.append((ID,t))
    # hujung perkataan akhir = hujung bunyi sebenar
    ws=[dict(w=c,t0=round(t+a,3),t1=round(t+b,3)) for c,a,b in cw]
    for a,b in zip(ws,ws[1:]): a['t1']=min(a['t1'],b['t0'])
    res.append(dict(id=ID,t0=ws[0]['t0'],t1=min(ws[-1]['t1'],round(t+s['dur'],3)),words=ws)); t+=s['dur']+L['gap']*GAP
total=res[-1]['t1']+cfg['TAIL']; N=int(np.ceil(total*SR)); v=np.zeros(N+SR)
for ID,p in place: y=seg[ID]['y']; i=int(p*SR); v[i:i+len(y)]+=y
v=v[:N]; pk=np.abs(v).max(); sf.write(R+'audio/voice.wav',v/max(1,pk/.98),SR,subtype='PCM_24')
json.dump({'lines':res},open(R+'audio/timing.json','w'),ensure_ascii=False)
f=SR//30; n=N//f; r=np.sqrt((v[:n*f].reshape(n,f)**2).mean(1)); vv=np.zeros(n)
for l in res:
    a,b=int(l['t0']*30),int(l['t1']*30)+2; q=np.percentile(r[a:b],92)+1e-6; vv[a:b]=np.clip((r[a:b]/q-.12)/.88,0,1)**.8
json.dump({'fps':30,'v':[round(float(z),2) for z in vv]},open(R+'audio/env.json','w'))
print(f'jumlah {total:.1f}s  puncak {pk:.2f}  suara {sum(s["dur"] for s in seg.values()):.1f}s')
for l in res: print(l['id'],f"{l['t0']:.2f}-{l['t1']:.2f}",end='  ')
print(); print('puncak/kuat tiap ayat:',' '.join(f"{k}:{v['crest']:.0f}" for k,v in seg.items()))
print()
