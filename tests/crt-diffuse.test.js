import {test} from 'node:test';
import {deepEqual,equal,ok} from 'node:assert/strict';
import {studioFrame} from '../src/experimental.js';
const w=120,h=80,center=(40*w+60)*4,near=center+4;
function fixture(hidden){
 const s=new Uint8ClampedArray(w*h*4);
 for(let i=3;i<s.length;i+=4)s[i]=255;
 s.fill(255,center,center+4);s.set([...hidden,0],center+8);return s;
}
const draw=(s,p,amt=100)=>studioFrame(s,w,h,{type:'crt',amount:amt,params:{curve:0,...p}});
test('Legacy CRT does not spread light; Diffused light gives a neutral halo controlled by bloom',()=>{
 const s=fixture([236,70,120]);
 for(const bloom of [0,100])equal(draw(s,{bloom})[near],0);
 const fx={profile:'Diffused light',phosphor:0,bloom:100};
 equal(draw(s,{...fx,bloom:0})[near],0);
 const a=draw(s,fx);ok(a[near]>0);equal(a[near],a[near+1]);equal(a[near],a[near+2]);
 deepEqual(draw(s,fx,0),s);ok(draw(s,fx,40)[near]<a[near]);
 for(let i=3;i<s.length;i+=4)equal(a[i],s[i]);
 const b=draw(fixture([0,255,255]),fx);
 for(let i=0;i<s.length;i+=4)if(s[i+3])deepEqual(a.slice(i,i+4),b.slice(i,i+4));
});
test('Phosphor mask is independent of light bloom and resolves only at measurable pitch',()=>{
 const s=fixture([0,0,0]),p={profile:'Diffused light',bloom:0};
 deepEqual(draw(s,{...p,phosphor:0}),draw(s,{...p,phosphor:100}));
 const a=draw(s,{...p,density:40,phosphor:0}),b=draw(s,{...p,density:40,phosphor:100});
 ok(a[center]!==b[center]||a[center+1]!==b[center+1]);equal(b[near],0);
});
test('Spherical warps the outer grid without moving the centre and bends the cutout with it',()=>{
 const w=181,h=141,s=new Uint8ClampedArray(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,v=(x%25===15||y%20===10)?220:30;
  s.set([v,v,v,x>=135&&y>=91?0:255],i);
 }
 const fx=(screen,curve,profile='Diffused light')=>studioFrame(s,w,h,{type:'crt',amount:100,params:{profile,screen,curve,bloom:0,phosphor:0}});
 deepEqual(fx('Original',0),fx('Spherical',0));
 deepEqual(fx('Original',70,'Classic'),fx('Spherical',70,'Classic'));
 const orig=fx('Original',65),sph=fx('Spherical',65);
 const m=(70*w+90)*4;deepEqual(orig.slice(m,m+4),sph.slice(m,m+4));
 ok(orig.some((p,i)=>i%4!==3&&p!==sph[i]));
 ok(sph.some((v,i)=>i%4===3&&v!==s[i]));
 equal(sph[3],255);equal(sph[sph.length-1],0);
});
test('Peripheral wear preserves the center and alpha while removing fine edge detail',()=>{
 const w=260,h=200,s=new Uint8ClampedArray(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,v=x%2?215:25;
  s.set([v,v,v,x>=253&&y>=145?0:255],i);
 }
 const fx=(peripheral,phosphor=0)=>studioFrame(s,w,h,{type:'crt',amount:100,params:{profile:'Diffused light',curve:0,bloom:0,phosphor,peripheral,density:40}});
 const orig=fx(0),aged=fx(100),mask=fx(100,50);
 const idx=(x,y)=>(y*w+x)*4;
 deepEqual(orig.slice(idx(115,100),idx(145,100)),aged.slice(idx(115,100),idx(145,100)));
 let contrastBefore=0,contrastAfter=0;for(let x=12;x<47;x++){
  contrastBefore+=Math.abs(orig[idx(x,12)]-orig[idx(x+1,12)]);
  contrastAfter+=Math.abs(aged[idx(x,12)]-aged[idx(x+1,12)]);
 }
 ok(contrastAfter<contrastBefore*.8);
 ok(mask[idx(32,12)]!==mask[idx(32,12)+1]);
 for(let i=3;i<s.length;i+=4)equal(aged[i],s[i]);
});
test('Spherical CRT follows the same projection for scanline and phosphor phase',()=>{
 const w=301,h=201,s=new Uint8ClampedArray(w*h*4).fill(255),density=55,period=w/density;
 const render=(curve,screen)=>studioFrame(s,w,h,{type:'crt',amount:100,params:{profile:'Diffused light',curve,screen,density,bloom:0,peripheral:0,phosphor:100}});
 deepEqual(render(0,'Spherical'),render(0,'Original'));
 const image=render(78,'Spherical'),aspect=h/w;
 for(const [x,y] of [[150,100],[35,43],[232,27],[245,145]]){
  const X=(x+.5)/w*2-1,Y=(y+.5)/h*2-1;
  const r2=(X*X+(Y*aspect)**2)/(1+aspect*aspect);
  const bend=2/(1+Math.sqrt(1-.89*.78*r2))-1;
  const sx=x+X*bend*w/2,sy=y+Y*bend*h/2;
  const edge=1-.78*(1-Math.min(1,(1-Math.max(Math.abs(X),Math.abs(Y)))*8));
  const beam=1-.22*(1-Math.cos((sy+.5)/period*Math.PI*2));
  for(let k=0;k<3;k++){
   const expected=255*edge*beam*(1-.24*(1-Math.cos((sx+.5)/period*Math.PI*2-k*2*Math.PI/3)));
   ok(Math.abs(image[(y*w+x)*4+k]-expected)<1);
  }
  equal(image[(y*w+x)*4+3],255);
 }
});
