import {test} from 'node:test';
import {deepEqual,equal,ok} from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {analogFrame} from '../src/analog.js';
const w=120,h=85;
const fx=(params={},amount=100)=>({type:'damagedVHS',amount,params:{profile:'Nastro consumato',...params}});
function frame(hidden=[255,0,0]){
 const s=new Uint8ClampedArray(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const rgb=x<24?[212,54,76]:x<56?[36,154,177]:[180,180,180];
  s.set(x>=100?[...hidden,0]:[...rgb,x>=96?112:255],(y*w+x)*4);
 }
 return s;
}
test('Legacy VHS and explicit Classico produce the frozen pre-change output',()=>{
 const s=frame(),legacy=analogFrame(s,w,h,{type:'damagedVHS',amount:83,params:{seed:91}},1,.6);
 equal(createHash('sha256').update(legacy).digest('hex'),'91465ab03276405f7257e1f05b9afd75327bc7b1cf2966f8c564cd0a87aa028a');
 deepEqual(legacy,analogFrame(s,w,h,fx({profile:'Classico',seed:91},83),1,.6));
});
test('Nastro consumato preserves transparency, hidden colours and a deterministic export frame',()=>{
 const s=frame(),other=frame([0,255,255]),a=analogFrame(s,w,h,fx()),b=analogFrame(other,w,h,fx());
 deepEqual(a,analogFrame(s,w,h,fx()));
 deepEqual(s,analogFrame(s,w,h,fx({},0)));
 deepEqual(s,analogFrame(s,w,h,fx({tracking:0,bleed:0,dropout:0,noise:0})));
 for(let i=0;i<a.length;i+=4){
  equal(a[i+3],s[i+3]);
  if(s[i+3])deepEqual(a.slice(i,i+4),b.slice(i,i+4));
  else deepEqual(a.slice(i,i+4),s.slice(i,i+4));
 }
 ok(a.some((v,i)=>i%4!==3&&v!==s[i]));
});
test('Chroma trails soften colour while edge luminance and grey neutrals hold',()=>{
 const s=frame(),a=analogFrame(s,w,h,fx({tracking:0,bleed:100,dropout:0,noise:0}));
 const x=24*4;
 ok(a[x]>s[x]+15);
 const l=(t,i)=>.299*t[i]+.587*t[i+1]+.114*t[i+2];
 ok(Math.abs(l(a,x)-l(s,x))<1);
 deepEqual(a.slice(80*4,81*4),s.slice(80*4,81*4));
 const pure=analogFrame(s,w,h,fx({tracking:0,bleed:0,dropout:80,noise:0}),1,.2);
 const later=analogFrame(s,w,h,fx({tracking:0,bleed:0,dropout:80,noise:0}),1,.4);
 ok(pure.some((v,i)=>i%4!==3&&v>s[i]));
 ok(pure.some((v,i)=>v!==later[i]));
});
