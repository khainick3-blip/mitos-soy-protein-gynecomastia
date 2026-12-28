"""Muzik asal: tegang (mitos) -> lo-fi santai (Bob) -> cerah (beg kuning). Setempat, 0 kredit. 1 tick = 1 ms."""
import json, random, subprocess, mido
random.seed(5); M=json.load(open('masa.json')); B={b['id']:b for b in M['babak']}; END=M['jumlah']
CH={'ep':(0,4,92,54),'bass':(1,33,106,64),'pizz':(2,45,98,80),'pad':(3,89,62,64),'bell':(4,11,80,86),'bsn':(5,70,96,46),'gtr':(6,27,66,96),'trem':(7,44,92,60),'mar':(8,12,90,40)}
EV=[]; put=lambda s,o,m:EV.append((max(0,int(round(s*1000))),o,m))
for c,p,v,pan in CH.values(): put(0,0,mido.Message('program_change',channel=c,program=p)); [put(0,0,mido.Message('control_change',channel=c,control=k,value=x)) for k,x in((7,v),(10,pan),(91,42))]
put(0,0,mido.Message('control_change',channel=9,control=7,value=100))
def n(ch,p,s,d,v=80):
    c=9 if ch=='dr' else CH[ch][0]; h=random.uniform(-.006,.006) if s>.01 else 0; put(s+h,2,mido.Message('note_on',channel=c,note=p,velocity=int(max(1,min(127,v+random.uniform(-6,6)))))); put(s+h+d,1,mido.Message('note_off',channel=c,note=p))
# 1. mitos: tegang
for p in(38,44,50,56): n('trem',p,0,B['hook']['tamat']-.2,84)
h=B['hook']; 
for i in range(12): n('dr',37 if i%2 else 36,.15+i*.3,.1,64)
for p in(39,45,51,57,63): n('trem',p,h['kata'][4]['a']-.05,1.6,104)
# 2. Amir: lucu sedih
a=B['amir']; q=.36; t=a['mula']+.05; tk=a['kata'][10]['a']; i=0; L=[45,52,48,52,43,50,47,50]; ml=[(0,69),(1.5,72),(2,71),(3,68),(4,67),(5.5,71),(6,69),(7,65),(8,64)]
while t+i*q<tk-.2: n('pizz',L[i%8],t+i*q,.25,82); (n('pizz',L[i%8]+15,t+i*q+q/2,.15,58)); i+=1
for b,p in ml:
    if t+b*q*1.5<tk-.3: n('bsn',p-12,t+b*q*1.5,.42,82)
for k,p in enumerate((57,56,55)): n('bsn',p,tk+k*.42,.36 if k<2 else 1.0,90)
# 3. lo-fi: 88 bpm, bermula tepat bila Bob masuk
bt=60/88; bar=bt*4; g0=B['bob']['mula']; CD=[((53,57,60,64),41),((52,55,59,62),40),((50,53,57,60),38),((55,58,62,65),43)]; CT=[((53,57,60,64),41),((55,59,62,65),43),((52,55,59,62),40),((57,60,64,67),45)]
terang=B['produk']['mula']; dok=(B['doktor']['mula'],B['doktor']['tamat']); lit=(B['kes']['kata'][10]['a'],B['kes']['kata'][19]['b']); tm=B['beg']['kata'][8]['a']
r=random.Random(9); k=0; akhir=END-2.2
while g0+k*bar<akhir:
    s=g0+k*bar; C,bs=(CT if s>=terang-bar/2 else CD)[k%4]; sunyi=dok[0]-.4<=s+bar/2<dok[1]; comel=lit[0]<=s+bar/2<lit[1]; cer=s>=terang-bar/2
    for p in C: n('pad',p,s,bar*.98,58); 
    for z,d in((0,1.4),(1.75,.6),(2.75,1.1)):
        if s+z*bt<akhir:
            for j,p in enumerate(C): n('ep',p+(12 if p<55 else 0),s+z*bt+j*.012,d*bt,62 if sunyi else 72)
    if not sunyi:
        for z,p in((0,bs),(1.5,bs),(2,bs+7),(3.25,bs+12 if cer else bs+5)): n('bass',p,s+z*bt,.42*bt*(2 if z in(0,2) else 1),92)
        for z in range(8): n('dr',42,s+z*bt/2+(.05 if z%2 else 0),.05,50 if z%2 else 62)
        for z in((0,1.75,2.5) if not cer else (0,1.5,2,2.75)): n('dr',36,s+z*bt,.1,96)
        for z in(1,3): n('dr',38 if not cer else 39,s+z*bt,.1,80); (n('dr',38,s+z*bt,.1,70) if cer else None)
    else: n('bass',bs,s,bar*.9,70)
    if comel:
        for z in range(4): n('mar',C[z%4]+12,s+z*bt+bt/2,.2,86)
    elif not sunyi and k%2==1:
        for z in range(3): n('bell' if cer else 'mar',C[r.randrange(4)]+(24 if cer else 12),s+(1.5+z*.75)*bt,.5,70)
    if cer:
        for z in(1,3): [n('gtr',p+12,s+z*bt,.1,70) for p in C[1:]]
    k+=1
for j,p in enumerate((41,53,60,64,69,72)): n('ep' if j else 'bass',p,akhir+j*.03,2.1,92)
for j,p in enumerate((77,81,84,89)): n('bell',p,akhir+.1+j*.09,1.6,84)
n('dr',49,akhir,1.5,72); n('dr',36,akhir,.1,100)
EV.sort(key=lambda e:(e[0],e[1])); mf=mido.MidiFile(ticks_per_beat=500); tr=mido.MidiTrack(); mf.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo',tempo=500000)); c=0
for ms,_,m in EV: tr.append(m.copy(time=ms-c)); c=ms
mf.save('muzik.mid')
import glob; sf=[f for f in glob.glob('/usr/share/sounds/sf2/*') if 'FluidR3_GM' in f] or glob.glob('/usr/share/sounds/sf2/*')
subprocess.run(['fluidsynth','-ni','-q','-g','.55','-r','48000','-F','muzik_mentah.wav',sf[0],'muzik.mid'],check=True); print('bar',k,'| akhir',round(akhir,2),sf[0])
