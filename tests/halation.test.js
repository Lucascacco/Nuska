import {test} from 'node:test';
import {deepEqual,equal,ok} from 'node:assert/strict';
import {studioFrame,validateStudio} from '../src/experimental.js';
const w=120,h=60;
const make=()=>{const p=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const i=(y*w+x)*4; p.set(x>=100?[250,250,250,0]:x>=20&&x<50?[236,236,236,255]:[35,36,37,x===99?128:255],i);
}return p;};
const effect=(profile,amount=100)=>({type:'halation',amount,params:{profile,threshold:70,radius:8,warmth:85}});
test('Halation defaults to Classico and legacy payload renders identically',()=>{
 const p=make(),e=effect('Classico'),{profile,...params}=e.params;
 equal(validateStudio({...e,params}).params.profile,'Classico');
 deepEqual(studioFrame(p,w,h,{...e,params}),studioFrame(p,w,h,e));
});
test('Bordo pellicola preserves alpha, unlit regions, translucent edge and highlight interiors',()=>{
 const p=make(),a=studioFrame(p,w,h,effect('Bordo pellicola')),b=studioFrame(p,w,h,effect('Classico'));
 const px=(src,x)=>Array.from(src.slice((30*w+x)*4,(30*w+x)*4+4));
 deepEqual(px(a,32),px(p,32));ok(px(b,32)[0]>px(a,32)[0]);ok(px(a,51)[0]>px(p,51)[0]);ok(px(a,51)[0]-35>px(a,51)[1]-36);
 for(const x of [70,99,100])deepEqual(px(a,x),px(p,x));
 for(let i=3;i<p.length;i+=4)equal(a[i],p[i]);
 deepEqual(studioFrame(p,w,h,effect('Bordo pellicola',0)),p);
 deepEqual(studioFrame(p,w,h,effect('Bordo pellicola')),a);
});
