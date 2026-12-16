import assert from 'node:assert/strict';
import test from 'node:test';
import {signalFrame} from '../src/signal-effects.js';
const w=143,h=173,src=new Uint8ClampedArray(w*h*4);
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const i=(y*w+x)*4,v=x/w*255;
 src.set([v,v*.94,v*.86,x<4?0:x<9?110:255],i);
}
const render=(params={},amount=100,source=src)=>signalFrame(source,w,h,{type:'thermalPrint',amount,params});
test('thermal legacy default matches explicit Classic',()=>{
 assert.deepEqual(render(),render({profile:'Classic'}));
 assert.notDeepEqual(render({profile:'Print head'}),render());
});
test('thermal head is deterministic, amount zero is identity and partial alpha is copied exactly',()=>{
 const p={profile:'Print head',seed:42},out=render(p);
 assert.deepEqual(out,render(p)); assert.deepEqual(render(p,0),src);
 assert.notDeepEqual(out,render({...p,seed:87}));
 assert.deepEqual(out.filter((_,i)=>i%4===3),src.filter((_,i)=>i%4===3));
 const alter=src.map((v,i)=>src[i-(i%4)+3]===0&&i%4!==3?255-v:v);
 const remapped=render(p,100,alter);
 for(let i=0;i<out.length;i+=4)if(src[i+3])assert.deepEqual(out.subarray(i,i+4),remapped.subarray(i,i+4));
});
test('thermal heat spread and wear materially change the marks',()=>{
 const p={profile:'Print head',wear:35};
 assert.notDeepEqual(render({...p,spread:0}),render({...p,spread:100}));
 assert.notDeepEqual(render({...p,wear:0}),render({...p,wear:100}));
});
