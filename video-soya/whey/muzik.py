"""Muzik asal: komedi pizzicato -> lo-fi santai -> funk cerah (beg kuning). FluidSynth setempat, 0 kredit. 1 tick = 1 ms."""
import json,random,subprocess,glob,mido
random.seed(11);M=json.load(open('masa.json'));B={b['id']:b for b in M['babak']};END=M['jumlah'];EV=[]
CH=dict(piz=(0,45,104,52),bass=(1,33,104,64),tuba=(2,58,96,64),mar=(3,12,92,84),clav=(4,7,78,40),br=(5,61,88,70),ep=(6,4,70,60),kl=(7,71,84,76))
put=lambda s,o,m:EV.append((max(0,int(round(s*1000))),o,m))
for c,p,v,pan in CH.values():put(0,0,mido.Message('program_change',channel=c,program=p));[put(0,0,mido.Message('control_change',channel=c,control=k,value=x)) for k,x in((7,v),(10,pan),(91,30))]
def n(ch,p,s,d,v=84):
    c=9 if ch=='dr' else CH[ch][0];h=random.uniform(-.004,.004) if s>.01 else 0;put(s+h,2,mido.Message('note_on',channel=c,note=p,velocity=int(max(1,min(127,v+random.uniform(-7,7))))));put(s+h+d,1,mido.Message('note_off',channel=c,note=p))
def lucu(a,z,bpm=116):   # mengendap: tuba oom-pah, pizz, klarinet
    b=60/bpm;P=[(43,(58,62)),(38,(57,60)),(43,(58,62)),(39,(58,63)),(43,(58,62)),(38,(57,60)),(36,(60,63)),(38,(57,60))];Q=[(0,67),(.5,70),(1,74),(1.5,73),(2,74),(3,70),(4,69),(4.5,70),(5,72),(5.5,69),(6,66),(7,62)];i=0
    while a+i*b<z-.05:
        r,ch=P[(i//2)%8];s=a+i*b
        if i%2==0:n('tuba',r-12+12,s,.22,92);n('dr',36,s,.05,72)
        else:[n('piz',x,s,.15,86) for x in ch];n('dr',37,s,.05,66)
        n('dr',42,s+b/2,.04,46);i+=1
    k=0
    while a+k*8*b<z:
        for x,p in Q:
            s=a+(k*8+x)*b
            if s<z-.1:n('kl' if k%2==0 else 'mar',p,s,b*.4,74);n('piz',p+12 if k%2 else p,s,.12,60)
        k+=1
def santai(a,z,bpm=92,cerah=0):   # lo-fi / funk: piano elektrik, bes, dram
    b=60/bpm;R=[(41,(57,60,64,67)),(43,(59,62,65,69)),(40,(55,59,62,67)),(45,(57,60,64,67))] if cerah else [(38,(57,60,65)),(43,(59,62,65)),(36,(59,64,67)),(45,(55,60,64))];i=0
    while a+i*b*4<z-.05:
        g=a+i*4*b;r,ch=R[i%4]
        for x,d in((0,1.3),(1.5,.4),(2.5,1.2)):
            if g+x*b<z-.05:[n('ep',p,g+x*b+q*.01,d*b,80 if cerah else 68) for q,p in enumerate(ch)]
        for x in((0,.75,1.5,2.5,3.5) if cerah else (0,1.5,2.5)):
            if g+x*b<z-.05:n('bass',r+(12 if x==3.5 else 0),g+x*b,.38*b,98)
        for x in(0,2.5) if not cerah else (0,1.5,2,3.5):g+x*b<z-.05 and n('dr',36,g+x*b,.1,100)
        for x in(1,3):g+x*b<z-.05 and n('dr',38 if not cerah else 39,g+x*b,.1,88)
        for x in range(8):g+(x+(.12 if x%2 else 0))*b/2<z-.05 and n('dr',42,g+(x+(.12 if x%2 else 0))*b/2,.04,44+16*(x%2==0))
        M=((0,84),(.5,81),(1.5,79),(2,76),(3,79)) if cerah else ((1,72),(2.25,69),(3,67))
        for x,p in M:
            if g+x*b<z-.05 and (cerah or i%2):n('mar',p+(0,2,-1,0)[i%4]*(1 if cerah else 0),g+x*b,.3*b,70);cerah and n('piz',p-12,g+x*b,.2,58)
        i+=1
if __name__=='__main__':
    J=dict(hook='l',amir='l',laktosa='s',soya='s',bukti='s',harga='c',jujur='s',rasa='l',produk='c',beg='c');seg=[];cur=None
    for x in M['babak']:
        j=J[x['id']]
        if cur and cur[0]==j:cur[2]=x['tamat']
        else:cur=[j,x['mula'],x['tamat']];seg.append(cur)
    for j,a,z in seg:
        z=min(z,END-1.0)
        if j=='l':lucu(a+.02,z,120)
        else:santai(a+.02,z,96 if j=='s' else 108,j=='c')
    for p in(43,55,62,67,71):n('piz',p,END-1.0,.6,100);n('tuba' if p<50 else 'mar',p,END-1.0,.7,90)
    n('dr',49,END-1.0,.8,70);EV.sort(key=lambda e:(e[0],e[1]));mf=mido.MidiFile(ticks_per_beat=500);tr=mido.MidiTrack();mf.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=500000));c=0
    for ms,_,m in EV:tr.append(m.copy(time=ms-c));c=ms
    mf.save('muzik.mid');sf=[f for f in glob.glob('/usr/share/sounds/sf2/*') if 'FluidR3_GM' in f] or glob.glob('/usr/share/sounds/sf2/*');subprocess.run(['fluidsynth','-ni','-q','-g','.6','-r','48000','-F','muzik.wav',sf[0],'muzik.mid'],check=True)
