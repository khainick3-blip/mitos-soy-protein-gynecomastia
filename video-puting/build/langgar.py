# cari not yang berlanggar setengah ton terlalu lama antara alat muzik
import mido
m=mido.MidiFile('audio/music.mid'); t=0; on={}; seg=[]
nm={0:'pizz',1:'bass',2:'clar',3:'bsn',4:'vibes',5:'acc',6:'str',7:'harp',8:'mbox',10:'mar',11:'tpt',12:'tuba',13:'fl',14:'kal',15:'tbn'}
for x in m.tracks[0]:
    t+=x.time
    if x.is_meta or x.type not in('note_on','note_off') or x.channel==9: continue
    k=(x.channel,x.note)
    if x.type=='note_on' and x.velocity: on[k]=t
    elif k in on: seg.append((on.pop(k),t,*k))
P='C C# D D# E F F# G G# A Bb B'.split(); out=[]
seg.sort()
for i,a in enumerate(seg):
    for b in seg[i+1:]:
        if b[0]>=a[1]: break
        d=(a[3]-b[3])%12; ov=min(a[1],b[1])-max(a[0],b[0])
        if d in(1,11) and ov>230: out.append((max(a[0],b[0])/1000,ov,f"{nm[a[2]]} {P[a[3]%12]}{a[3]//12-1}",f"{nm[b[2]]} {P[b[3]%12]}{b[3]//12-1}"))
print(len(seg),'not;',len(out),'pertembungan setengah ton > .23s')
for o in out: print(f"{o[0]:7.2f}s {o[1]:5d}ms  {o[2]} × {o[3]}")
