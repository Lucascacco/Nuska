import {test} from 'node:test';
import {deepEqual,equal,ok} from 'node:assert/strict';
import {signalFrame} from '../src/signal-effects.js';
const w=120,h=32;
function make(hidden) {
 const s=new Uint8ClampedArray(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const rgb=x<24?[212,54,76]:x<56?[36,154,177]:[180,180,180];
  s.set(x>=100?[...hidden,0]:[...rgb,x>=96?112:255],(y*w+x)*4);
 }
 return s;
}
const fx=(profile,amount=80)=>({type:'composite',amount,params:{profile,bandwidth:90,delay:0,phase:0}});
test('Ricezione morbida is deterministic and ignores hidden RGB without changing alpha',()=>{
 const s=make([255,0,0]),t=make([0,255,255]),a=signalFrame(s,w,h,fx('Ricezione morbida')),b=signalFrame(t,w,h,fx('Ricezione morbida'));
 deepEqual(a,signalFrame(s,w,h,fx('Ricezione morbida')));
 deepEqual(s,signalFrame(s,w,h,fx('Ricezione morbida',0)));
 for(let j=0;j<a.length;j+=4){
  equal(a[j+3],s[j+3]);if(s[j+3])deepEqual(a.slice(j,j+4),b.slice(j,j+4));
  else deepEqual(a.slice(j,j+4),s.slice(j,j+4));
 }
 ok(a[24*4]>s[24*4],'chroma bleeds into neighbouring colour');
});
test('Saved composite without a profile still defaults to the old treatment',()=>{
 const s=make([50,55,60]),e=fx('Classico');
 deepEqual(signalFrame(s,w,h,e),signalFrame(s,w,h,{...e,params:{bandwidth:90,delay:0,phase:0}}));
});
