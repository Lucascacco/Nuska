import test from 'node:test';
import assert from 'node:assert/strict';
import {glassSpecs,reededFrame} from '../src/reeded-glass.js';
import {studioFrame} from '../src/experimental.js';
const p=Object.fromEntries(Object.entries(glassSpecs.reededGlass.params).map(([k,v])=>[k,v.value]));
const w=120,h=80,src=new Uint8ClampedArray(w*h*4);
for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=4*(y*w+x);src[i]=x*13%256;src[i+1]=y*7%256;src[i+2]=x*3%256;src[i+3]=x<7?0:y+160;}
test('reeded pane is deterministic, bypasses exactly, and preserves exterior and alpha',()=>{
 const render=(q=p)=>reededFrame(src,w,h,q,100),out=render();
 assert.deepEqual(reededFrame(src,w,h,p,0),src);
 assert.deepEqual(render({...p,bend:0,chroma:0,haze:0}),src);
 assert.deepEqual(render(),out);assert.notDeepEqual(out,src);
 assert.deepEqual(studioFrame(src,w,h,{type:'reededGlass',amount:100}),out);
 for(let x=0;x<w;x++)for(let y=0;y<h;y++){
  const i=4*(y*w+x); assert.equal(out[i+3],src[i+3]);
  if(x<24||x>96)assert.deepEqual(out.subarray(i,i+4),src.subarray(i,i+4));
 }
 assert.notDeepEqual(render({...p,center:20}),out);
 assert.notDeepEqual(render({...p,chroma:85}),out);
 assert.notDeepEqual(render({...p,haze:85}),out);
});

test('reflection lights uniform glass independently of refraction, confined to the pane',()=>{
 const field=new Uint8ClampedArray(src.length).fill(48);
 const base={...p,bend:0,chroma:0,haze:0};
 assert.deepEqual(reededFrame(field,w,h,{...base,depth:100},100),field);
 const opts={...base,center:50,band:40,reflection:100};
 const result=reededFrame(field,w,h,opts,100);
 assert.deepEqual(result,reededFrame(field,w,h,opts,100));
 assert.ok(result.some((v,i)=>i%4!==3 && v>100));
 for(let x=0;x<w;x++)for(let y=0;y<h;y++){
  const i=4*(y*w+x);assert.equal(result[i+3],48);
  if(x<36||x>=84) assert.deepEqual(result.subarray(i,i+4),field.subarray(i,i+4));
 }
 assert.notDeepEqual(reededFrame(src,w,h,{...p,depth:90},100),reededFrame(src,w,h,p,100));
});

test('irregular glass varies along vertical flutes, preserving source and alpha outside',()=>{
 const field=new Uint8ClampedArray(src.length).fill(54);
 const opts={...p,center:50,band:40,reflection:85,variation:100};
 const result=reededFrame(field,w,h,opts,100);
 assert.deepEqual(result,reededFrame(field,w,h,opts,100));
 assert.notDeepEqual(result,reededFrame(field,w,h,{...opts,variation:0},100));
 let hasVariation=false;
 for(let x=0;x<w;x++)for(let y=0;y<h;y++){
  const i=4*(y*w+x); assert.equal(result[i+3],54);
  if(x<36||x>=84) assert.deepEqual(result.subarray(i,i+4),field.subarray(i,i+4));
  if(y && result[i]!==result[4*x])hasVariation=true;
 }
 assert.equal(hasVariation,true);
});
