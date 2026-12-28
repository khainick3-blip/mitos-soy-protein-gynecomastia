import mido,subprocess,sys,numpy as np,soundfile as sf,os
from concurrent.futures import ThreadPoolExecutor
D='/tmp/claude-0/s/297496409300/scratchpad/solo'; os.makedirs(D,exist_ok=True)
names={0:'pizz',1:'bass',2:'clar',3:'bsn',4:'vibes',5:'acc',6:'str',7:'harp',8:'mbox',9:'dr',10:'mar',11:'tpt',12:'tuba',13:'fl',14:'kal',15:'tbn'}
def one(ch):
    m=mido.MidiFile('audio/music.mid'); t=mido.MidiTrack(); acc=0
    for x in m.tracks[0]:
        acc+=x.time
        if x.is_meta or x.channel==ch: t.append(x.copy(time=acc)); acc=0
    o=mido.MidiFile(ticks_per_beat=500); o.tracks.append(t); o.save(f'{D}/{ch}.mid')
    subprocess.run(['fluidsynth','-ni','-q','-g','.55','-r','24000','-o','synth.reverb.active=0','-o','synth.chorus.active=0','-O','float','-T','wav','-F',f'{D}/{ch}.wav','/usr/share/sounds/sf2/FluidR3_GM.sf2',f'{D}/{ch}.mid'],capture_output=True)
    y,sr=sf.read(f'{D}/{ch}.wav'); y=y.mean(1); n=sr//10; r=np.sqrt(np.mean(y[:len(y)//n*n].reshape(-1,n)**2,1)); a=r[r>r.max()*.05]
    return names[ch],20*np.log10(np.percentile(a,80)),20*np.log10(np.abs(y).max()),len(a)/10
with ThreadPoolExecutor(4) as ex:
    for n,l,p,d in sorted(ex.map(one,range(16)),key=lambda r:-r[1]): print(f'{n:6s} kuat {l:6.1f} dB  puncak {p:6.1f}  aktif {d:5.1f}s')
y,sr=sf.read('audio/music.wav'); y=y.mean(1)
import json
print('tiap babak (RMS dB):',' '.join(f"{a}:{20*np.log10(np.sqrt(np.mean(y[int(a*sr):int(b*sr)]**2))+1e-9):.0f}" for a,b in [(0,2.2),(2.3,10),(10,14),(14,17),(17,20.4),(20.6,23.4),(23.7,26.3),(26.3,29.6),(29.7,32),(32,50),(50,53),(53,64),(64,69),(69,72),(72,75.5),(75.5,78.4),(78.5,84.5),(84.6,89.8),(90,93),(93,94.3),(94.4,105),(105.4,113.8),(114,117),(117,122.6),(122.7,127.2),(127.6,134.8),(135,138.4),(138.5,140),(140,146),(146,151.6),(151.7,155.4),(155.5,161.5),(161.5,167),(167,170.9)]))
