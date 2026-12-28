"""Tukar tulisan dada kepada 'Bob Lee' dalam salinan (rig_ubah/); fail asal rig/ tidak disentuh."""
import numpy as np
from PIL import Image,ImageDraw,ImageFont
import os; R=os.path.dirname(os.path.abspath(__file__))+'/'
F=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-ExtraBoldItalic.otf',66*4)
def label():
    L=Image.new('L',(1500,460),0);d=ImageDraw.Draw(L);d.text((60,60),'Bob Lee',font=F,fill=255);L=L.crop(L.getbbox());w=244;L=L.resize((w*4,int(L.height*w*4/L.width)));L=L.rotate(3.6,expand=True,resample=Image.BICUBIC);return L.resize((L.width//4,L.height//4),Image.LANCZOS)
for n in('badan','badan2'):
    im=Image.open(R+f'rig/bob/{n}.png').convert('RGBA');a=np.array(im).astype(float);x0,x1,y0,y1=896,1192,840,928
    T=a[y0-6:y0,x0:x1,:3].mean(0);B=a[y1:y1+6,x0:x1,:3].mean(0);k=np.linspace(0,1,y1-y0)[:,None,None];v=T*(1-k)+B*k
    lf=a[y0:y1,x0-6:x0,:3].mean(1)[:,None];rt=a[y0:y1,x1:x1+6,:3].mean(1)[:,None];h=np.linspace(0,1,x1-x0)[None,:,None];w=lf*(1-h)+rt*h
    dy=np.minimum(np.arange(y1-y0),np.arange(y1-y0)[::-1])[:,None,None]+1;dx=np.minimum(np.arange(x1-x0),np.arange(x1-x0)[::-1])[None,:,None]+1
    a[y0:y1,x0:x1,:3]=(v/dy+w/dx)/(1/dy+1/dx)
    im=Image.fromarray(a.round().astype(np.uint8));L=label();im.paste(Image.new('RGBA',L.size,(253,253,253,255)),(1044-L.width//2,884-L.height//2),L);im.save(R+f'rig_ubah/{n}.png')
im.crop((860,560,1500,1180)).resize((800,775)).save(R+'uji/dada.png')
