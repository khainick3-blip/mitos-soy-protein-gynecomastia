import sys,subprocess,numpy as np
from scipy.signal import medfilt
SR=16000
def load(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,dtype=np.float32)
def f0(x):
    n=int(.04*SR);h=int(.01*SR);out=[]
    for i in range(0,len(x)-n,h):
        s=x[i:i+n]*np.hanning(n)
        if np.sqrt((s**2).mean())<.012: out.append(0);continue
        r=np.fft.irfft(np.abs(np.fft.rfft(s,2*n))**2)[:n];lo,hi=int(SR/480),int(SR/80);k=lo+np.argmax(r[lo:hi]);out.append(SR/k if r[k]>.42*r[0] else 0)
    return medfilt(np.array(out),5)
for f in sys.argv[1:]:
    x=load(f);p=f0(x);v=p[p>0]
    fr=x[:len(x)//160*160].reshape(-1,160);db=20*np.log10(np.sqrt((fr**2).mean(1))+1e-6)
    q=db<-42;runs=[];s=None
    for i,b in enumerate(np.append(q,False)):
        if b and s is None:s=i
        if not b and s is not None:
            if i-s>=25:runs.append((round(s/100,2),round((i-s)/100,2)))
            s=None
    print(f"{f}: {len(x)/SR:.2f}s puncak {np.abs(x).max():.2f} nada median {np.median(v):.0f}Hz (10-90%: {np.percentile(v,10):.0f}-{np.percentile(v,90):.0f}) senyap>=.25s: {runs}")
