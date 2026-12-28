"""peristiwa.json + sfx/ + muzik (+ narasi.wav jika ada) -> campuran.wav, -14 LUFS. guna: campur.py [tamat]"""
import json,os,re,subprocess,sys,base64,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
from scipy.ndimage import minimum_filter1d,uniform_filter1d
SR=48000;TM=json.load(open('masa.json'));T=float(sys.argv[1]) if len(sys.argv)>1 else TM['jumlah'];N=int(T*SR);D=json.load(open('../kucing/sfx/data.json'));S=np.zeros((N,2));C={}
SUARA=os.path.exists('narasi.wav')
def ambil(i):
    if i not in C:
        x,sr=sf.read(f'../kucing/sfx/{i}.wav',always_2d=True);x=np.repeat(x,2,1) if x.shape[1]==1 else x[:,:2]
        if sr!=SR:x=resample_poly(x,SR,sr)
        if i not in D:   # samakan tahap dengan sfx-kit (~ -21 dB, 150 ms paling kuat)
            e=np.sqrt(uniform_filter1d((x**2).mean(1),int(.15*SR)).max());x=x*10**((-21-20*np.log10(e))/20)
        C[i]=x
    return C[i]
for e in json.load(open('peristiwa.json')):
    x=ambil(e['id']);r=e.get('r',1)
    if r!=1:n=int(len(x)/r);x=np.stack([np.interp(np.arange(n)*r,np.arange(len(x)),x[:,k]) for k in(0,1)],1)
    d=D.get(e['id'],{});a=int((e['t']-d.get('at',0)/r)*SR);g=10**((e.get('g',0)+(d.get('bawah',-3) if SUARA else 0)-(1 if e.get('sk') else 0))/20)
    if a<0:x=x[-a:];a=0
    if a>=N:continue
    x=x[:N-a];S[a:a+len(x)]+=x*g
def muzik():return sf.read('muzik.wav',always_2d=True)[0]
m=muzik();m=np.pad(m[:N],((0,max(0,N-len(m))),(0,0)));m*=10**((-31 if not SUARA else -33)/20)/np.sqrt((m**2).mean());k=int(.6*SR);m[-k:]*=np.linspace(1,0,k)[:,None];x=S+m
if SUARA:
    v,sr=sf.read('narasi.wav');v=resample_poly(v,160,147)[:N];v=np.pad(v,(0,N-len(v)));v=sosfilt(butter(2,75,'high',fs=SR,output='sos'),v);v*=10**(-17/20)/np.sqrt((v[np.abs(v)>.01]**2).mean());x=x+v[:,None]
def ukur(x):
    p=subprocess.run(['ffmpeg','-hide_banner','-nostats','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','ebur128=peak=true','-f','null','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stderr.decode();q=p[p.rindex('Summary'):];return float(re.search(r'I:\s+(-?[\d.]+)',q)[1]),float(re.search(r'Peak:\s+(-?[\d.]+)',q)[1])
def had(x,c):w=192;q=np.minimum(1,c/np.maximum(np.abs(x).max(1),1e-9));return x*uniform_filter1d(minimum_filter1d(q,2*w+1),w)[:,None]
SAS=-14 if SUARA else -17;G=SAS-ukur(x)[0]
for _ in range(4):
    y=had(x*10**(G/20),10**(-1.6/20));I,pk=ukur(y)
    if abs(I-SAS)<.12:break
    G+=SAS-I
sf.write('campuran.wav',y.astype(np.float32),SR,subtype='PCM_24');print('LUFS',I,'puncak',pk)
bd=lambda z:20*np.log10(np.sqrt((sosfilt(butter(2,[300,4000],'band',fs=SR,output='sos'),z.T).T**2).mean())+1e-9);print('sfx lawan muzik dB',round(bd(S)-bd(m),1))
