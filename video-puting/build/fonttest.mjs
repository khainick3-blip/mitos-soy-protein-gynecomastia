import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import fs from 'fs';
const F='node_modules/@fontsource/';
const reg=(p,w,name)=>{const f=`${F}${p}/files/${p}-latin-${w}-normal.woff2`; const ok=GlobalFonts.registerFromPath(f,name); if(!ok) console.log('fail',f);};
reg('sansita',800,'Sansita X');reg('sansita',900,'Sansita B');
reg('bricolage-grotesque',800,'Brico');reg('baloo-2',800,'Baloo');
reg('courier-prime',700,'CourierP');reg('special-elite',400,'Elite');
reg('shrikhand',400,'Shrik');reg('chango',400,'Chango');reg('lilita-one',400,'Lilita');
reg('bowlby-one',400,'Bowlby');reg('caprasimo',400,'Capra');reg('grandstander',900,'Grand');
const c=createCanvas(1080,1920),x=c.getContext('2d');
x.fillStyle='#9FC9B1';x.fillRect(0,0,1080,1920);
let y=40;
for(const [n,l] of [['Shrik','Shrikhand'],['Chango','Chango'],['Lilita','Lilita One'],['Bowlby','Bowlby One'],['Capra','Caprasimo'],['Grand','Grandstander 900'],['Sansita B','Sansita 900']]){
  x.fillStyle='#1B2440';x.textBaseline='top';
  x.font=`26px CourierP`;x.fillText(l,40,y);y+=30;
  x.font=`84px "${n}"`;x.fillText('Kenapa lelaki ada puting?',40,y);y+=110;
}
for(const [n,l] of [['Sansita X','Sansita 800'],['Brico','Bricolage 800'],['Baloo','Baloo2 800'],['Grand','Grandstander'],['Lilita','Lilita']]){
  x.fillStyle='#1B2440';x.font=`26px CourierP`;x.fillText(l,40,y);y+=28;
  x.font=`62px "${n}"`;x.fillText('Kiri dan Kanan dah siap dipasang',40,y);y+=90;
}
x.font='34px CourierP';x.fillText('BORANG AUDIT · Nama: Kiri & Kanan',40,y);y+=44;
x.font='34px Elite';x.fillText('BORANG AUDIT · Nama: Kiri & Kanan',40,y);
fs.writeFileSync('build/fonttest.png',c.toBuffer('image/png'));
