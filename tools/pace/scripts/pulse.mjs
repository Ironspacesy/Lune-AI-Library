// Small original 124 BPM practice loop, built locally so no music file is redistributed.
import {writeFileSync} from 'node:fs';
const rate=22050,beat=60/124,n=Math.round(rate*beat*32),wav=Buffer.alloc(44+n*2);
wav.write("RIFF");wav.writeUInt32LE(36+n*2,4);wav.write("WAVEfmt ",8);
for(const [i,v] of [[16,16],[24,rate],[28,rate*2],[40,n*2]])wav.writeUInt32LE(v,i);
for(const [i,v] of [[20,1],[22,1],[32,2],[34,16]])wav.writeUInt16LE(v,i);
wav.write("data",36);
const sin=x=>Math.sin(2*Math.PI*x);
for(let i=0;i<n;i++){
 const b=i/rate/beat,t=b%1*beat,x=b%.5*beat,f=[73.42,58.27,87.31,65.41][Math.floor(b/8)%4];
 const bass=sin(t*f)*Math.min(1,t*100)*Math.exp(-t*9);
 const kick=sin(48*t+3.5*(1-Math.exp(-30*t)))*Math.exp(-t*20);
 const pluck=sin(x*f*[4,6,8,9,12,8,6,8][Math.floor(b*2)%8])*Math.exp(-x*27);
 const hat=sin(x*7600)*sin(x*4381)*Math.exp(-x*84);
 wav.writeInt16LE(Math.round(22000*(.32*bass+.45*kick+.2*pluck+.16*hat)*Math.min(1,(n-i)/300)),44+2*i);
}
writeFileSync(new URL('../public/pulse.wav',import.meta.url),wav);
