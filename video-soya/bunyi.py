"""Kesan bunyi numpy pada masa animasi, kemudian campuran akhir -14 LUFS."""
import json,re,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
from scipy.ndimage import minimum_filter1d,uniform_filter1d
SR=48000; M=json.load(open('masa.json')); B={b['id']:b for b in M['babak']}; N=int(M['jumlah']*SR); K=lambda i,n:B[i]['kata'][n]['a']; S=np.zeros((N,2)); R=np.random.default_rng(3)
f=lambda x,lo,hi:sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x); T=lambda d:np.arange(int(d*SR))/SR
def letak(t,x,g=.5,p=0.):
    a=int(max(0,t)*SR); x=x[:max(0,N-a)]; S[a:a+len(x)]+=np.outer(x*g,[np.sqrt((1-p)/2),np.sqrt((1+p)/2)])
def pop(h=480,d=.09): t=T(d); return np.sin(2*np.pi*(h*t+h*4*t*t))*np.exp(-t/.028)*np.minimum(1,t/.002)
def whoosh(d=.34,a=400,b=5000): t=T(d); x=R.standard_normal(len(t)); u=t/d; return (f(x,a,b*.5)*(1-u)+f(x,b*.4,b)*u)*np.sin(np.pi*u)**2*.9
def thud(d=.3): t=T(d); return np.sin(2*np.pi*(60*t+16*(1-np.exp(-t/.03))*.15*20/16))*np.exp(-t/.09)+.35*f(R.standard_normal(len(t)),200,1600)*np.exp(-t/.02)
def ding(h=1318,d=.9): t=T(d); return sum(a*np.sin(2*np.pi*h*k*t)*np.exp(-t/(.28/k)) for k,a in((1,1),(2,.4),(3.01,.18)))*np.minimum(1,t/.002)
def klik(): t=T(.03); return f(R.standard_normal(len(t)),1500,7000)*np.exp(-t/.005)*2
def kertas(): t=T(.09); return f(R.standard_normal(len(t)),1200,6500)*np.exp(-t/.022)*1.4
def pintu(): t=T(.5); return thud(.5)*.9+.12*np.sin(2*np.pi*(300*t+60*np.sin(9*t)))*np.exp(-t/.12)
def dengung(): t=T(.5); return (np.sign(np.sin(2*np.pi*120*t))*.12+f(R.standard_normal(len(t)),2000,7000)*.25)*(np.floor(t*18)%3!=1)*np.exp(-t/.25)
def salah(): t=T(.32); return np.sign(np.sin(2*np.pi*np.where(t<.14,196,147)*t))*.3*np.exp(-t/.2)
for b in M['babak'][1:]: letak(b['mula']-.06,whoosh(),.34)
letak(.02,whoosh(.25),.3,-.5)
letak(K('hook',1),pop(300),.5); letak(K('hook',3),pop(420),.55); letak(K('hook',6)+.1,thud(),1.0); letak(K('hook',4)-.05,whoosh(.2),.3)
letak(K('amir',5)+.55,thud(.2),.4,.4); letak(K('amir',8)+.52,pintu(),.8,.4); tk=K('amir',10); [letak(tk+x,kertas(),.6,-.5) for x in(0,.42,.62)]; letak(tk-.1,pop(380),.4)
letak(K('bob',1),dengung(),.6); letak(K('bob',1)+.05,ding(880,.7),.16)
letak(K('punca',0)+.05,pop(500),.5,-.2); letak(K('punca',4),pop(620),.5,.4); letak(K('punca',7),pop(260),.4); letak(K('punca',10)-.1,whoosh(),.3); letak(K('punca',12),salah(),.3)
a,n=K('bukti',0),K('bukti',8); [letak(a+.7+i/41*(n-.1-a)+.3,kertas(),.2+.004*i,(i%7-3)/4) for i in range(41)]; letak(n+.5,ding(1318),.24); letak(K('bukti',14)-.15,whoosh(),.3); letak(K('bukti',15)+.16,thud(.2),.55); letak(K('bukti',15)+.2,ding(1175),.22); letak(K('bukti',17)-.15,whoosh(),.25); letak(K('bukti',18)+.16,thud(.2),.55); letak(K('bukti',18)+.2,ding(1480),.22)
letak(K('kes',7),pop(300),.5); letak(K('kes',10)-.2,whoosh(),.34); l,hh,bb=K('kes',13),K('kes',18),K('kes',20); [letak(l+i*.22,thud(.2),.45,.2+.2*i) for i in range(3)]; [letak(hh+i*.07,pop(380+i*60),.28,.1*i) for i in range(7)]; letak(bb-.15,whoosh(.4),.34); letak(K('kes',23)+.2,ding(1318),.25,.3)
letak(K('sukat',2)-.15,pop(460),.45); letak(K('sukat',2),pop(560),.35,-.5); letak(K('sukat',7)-.1,pop(400),.4,-.5); letak(K('sukat',7)+.36,salah(),.3)
letak(K('doktor',4),pop(300),.35); letak(K('doktor',10),ding(988,1.),.25)
letak(K('produk',3),ding(1568),.2); letak(K('produk',5),pop(460),.45,-.4); letak(K('produk',13)-.25,pop(600),.45,.4); letak(K('produk',13),ding(1760),.2,.4); letak(K('produk',17)-.12,salah(),.26); letak(K('produk',19)+.18,thud(),.8)
d=K('follow',3)+.15; letak(d,klik(),.7); letak(d+.03,ding(1568),.26)
letak(B['beg']['mula']+.25,pintu(),.3,.4); letak(K('beg',2),whoosh(.4),.26); letak(K('beg',2)+.45,ding(1760),.24); letak(K('beg',6)-.15,whoosh(.36),.34); letak(K('beg',8),pop(420),.5); letak(K('beg',9),pop(620),.5,.5); letak(K('beg',9)+.06,ding(1976,1.2),.26,.4)
v,_=sf.read('narasi.wav'); v=resample_poly(v,160,147)[:N]; v=np.pad(v,(0,N-len(v))); v=sosfilt(butter(2,75,'high',fs=SR,output='sos'),v); v+=.2*f(v,2600,5200)
m,_=sf.read('muzik_mentah.wav'); m=m[:N]; m=np.pad(m,((0,N-len(m)),(0,0))); H=480; tg=np.arange(0,N,H)/SR
rms=lambda x,w:np.sqrt(uniform_filter1d((x**2).mean(1) if x.ndim>1 else x**2,int(w*SR))[::H]+1e-12); lv=20*np.log10(rms(m,2.4)); vr=20*np.log10(np.sqrt(np.mean(v[np.abs(v)>.01]**2)))
act=uniform_filter1d((rms(v,.08)>.006).astype(float),30); g=np.clip((vr-14-lv)*.9,-30,18)-6*act; g[tg>B['beg']['suara_tamat']+.1]+=1.5; g+=np.where(tg>M['jumlah']-.5,(tg-M['jumlah']+.5)/.5*-30,0)
m2=(m-.3*f(m.T,900,3600).T)*10**(np.interp(np.arange(N)/SR,tg,g)/20)[:,None]
s2=S*10**((vr+13-20*np.log10(np.abs(S).max()))/20*1)*(1-.3*np.interp(np.arange(N)/SR,tg,act))[:,None]
x=m2+s2+v[:,None]
def ukur(x):
    p=subprocess.run(['ffmpeg','-hide_banner','-nostats','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','ebur128=peak=true','-f','null','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stderr.decode(); q=p[p.rindex('Summary'):]; return float(re.search(r'I:\s+(-?[\d.]+)',q)[1]),float(re.search(r'Peak:\s+(-?[\d.]+)',q)[1])
def had(x,c): w=192; q=np.minimum(1,c/np.maximum(np.abs(x).max(1),1e-9)); return x*uniform_filter1d(minimum_filter1d(q,2*w+1),w)[:,None]
G=-14-ukur(x)[0]
for _ in range(4):
    y=had(x*10**(G/20),10**(-1.6/20)); I,pk=ukur(y)
    if abs(I+14)<.12: break
    G+=-14-I
sf.write('campuran.wav',y.astype(np.float32),SR,subtype='PCM_24'); print('LUFS',I,'puncak',pk)
bd=lambda z,a,b:20*np.log10(np.sqrt(np.mean(f(z.T,300,4000).T[int(a*SR):int(b*SR)]**2))+1e-9); V2=np.repeat(v[:,None],2,1)
print('suara atas muzik / kesan (dB):',' '.join(f"{b['id']}:{bd(V2,b['mula'],b['suara_tamat'])-bd(m2,b['mula'],b['suara_tamat']):.0f}/{bd(V2,b['mula'],b['suara_tamat'])-bd(s2,b['mula'],b['suara_tamat']):.0f}" for b in M['babak']))
