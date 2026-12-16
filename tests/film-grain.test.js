import {test} from 'node:test';
import {deepEqual,equal,ok} from 'node:assert/strict';
import {filmFrame,filmParams,validateFilm} from '../src/film-grain.js';
const w=120,h=60;
const src=new Uint8ClampedArray(w*h*4);
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const c=[0,24,128,231,255,140][Math.floor(x/20)];
 src.set([c,c,c,x<100?255:x<110?96:0],(y*w+x)*4);
}
const fx=(name,amt=100)=>validateFilm({amount:amt,params:{profile:name}});
const run=(name,amt)=>filmFrame(src,w,h,fx(name,amt),42,1,0);
test('Argento fine stays deterministic, preserves alpha, and bypasses at zero',()=>{
 const a=run('Argento fine');
 deepEqual(a,run('Argento fine')); deepEqual(run('Argento fine',0),src);
 equal(filmParams('Argento fine').chroma,2);
 for(let i=0;i<src.length;i+=4){equal(a[i+3],src[i+3]);if(!src[i+3])deepEqual(a.slice(i,i+4),src.slice(i,i+4));}
});
test('Argento fine protects black and white while retaining material in shadows and midtones',()=>{
 const a=run('Argento fine'),b=run('Colore 400');
 const energy=(p,j)=>{let n=0;for(let y=0;y<h;y++)for(let x=j*20;x<(j+1)*20;x++){
  const i=(y*w+x)*4;n+=(p[i]-src[i])**2;
 }return n;};
 equal(energy(a,0),0);equal(energy(a,4),0);
 ok(energy(a,1)>0&&energy(a,2)>0);
 ok(energy(a,3)<energy(b,3));ok(energy(a,2)>energy(a,3));
});
