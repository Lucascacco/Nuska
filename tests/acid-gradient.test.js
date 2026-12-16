import {test} from 'node:test';
import {deepEqual,equal,notDeepEqual,throws,ok} from 'node:assert/strict';
import {applyEffects,validateSettings} from '../src/engine.js';
const w=120,h=80,at=(x,y)=>(y*w+x)*4;
const frame=(value=122)=>{const s=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++)s.set([value,value,value,x<100?255:x<110?120:0],at(x,y));return s;};
const fx=(params={},amount=100)=>validateSettings({effects:[{type:'acidGradient',enabled:true,amount,params}]}).effects[0];
const run=(s,p,a)=>applyEffects(s,w,h,[fx(p,a)]);
const pixel=(s,x,y)=>Array.from(s.slice(at(x,y),at(x,y)+4));
test('Palette stop edits are independent; pure tonal mode is spatially invariant',()=>{
 const s=frame(),p={field:0,pivot:48,contrast:0,detail:0,mid:'#00ff00'};
 const o=run(s,p);
 deepEqual(pixel(o,10,10),[0,255,0,255]);
 deepEqual(pixel(o,10,10),pixel(o,90,70));
 deepEqual(pixel(o,10,10),pixel(run(s,{...p,angle:-75}),10,10));
 notDeepEqual(pixel(run(s,{...p,mid:'#ff0000'}),10,10),pixel(o,10,10));
 throws(()=>fx({mid:'red'}));throws(()=>fx({field:110}));
});
test('Directional field is adjustable independently from tone',()=>{
 const s=frame(),a=run(s,{field:100,angle:0}),b=run(s,{field:100,angle:180});
 notDeepEqual(pixel(a,4,36),pixel(a,92,36));
 deepEqual(pixel(a,25,36),pixel(b,94,36));
 deepEqual(a,run(s,{field:100,angle:0}));
});
test('The original detail control ignores fully transparent pixels and preserves alpha',()=>{
 const s=frame(),t=s.slice();
 for(let y=0;y<h;y++){s.set([255,0,0,0],at(110,y));t.set([0,255,255,0],at(110,y));s.set([40,40,40,255],at(30,y));t.set([40,40,40,255],at(30,y));}
 const a=run(s,{detail:100}),b=run(t,{detail:100}),soft=run(s,{detail:0});
 for(let i=0;i<a.length;i+=4){equal(a[i+3],s[i+3]);if(s[i+3])deepEqual(a.slice(i,i+4),b.slice(i,i+4));}
 ok(a.some((v,i)=>i%4!==3&&v!==soft[i]));
 deepEqual(run(s,{},0),s);
});
