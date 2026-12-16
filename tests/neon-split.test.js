import test from 'node:test';
import assert from 'node:assert/strict';
import {neonFrame,neonSpecs} from '../src/neon-split.js';
import {studioFrame} from '../src/experimental.js';

const defaults=Object.fromEntries(Object.entries(neonSpecs.neonSplit.params).map(([k,v])=>[k,v.value]));
const w=120,h=32,idx=(x,y)=>4*(y*w+x);
const image=fn=>Uint8ClampedArray.from({length:w*h*4},(_,j)=>fn((j>>2)%w,Math.floor((j>>2)/w),j%4));
const bars=image((x,y,c)=>c===3?255:x>=35&&x<80?240:20);
const neutral={...defaults,angle:0,separation:0,glow:0,cyan:'#ff0000',pink:'#0000ff',darken:100};
const pixel=(out,x,y=16)=>[...out.slice(idx(x,y),idx(x,y)+4)];
test('directional contours assign colours to opposite polarities and rotate coherently',()=>{
 const straight=neonFrame(bars,w,h,neutral,100),reverse=neonFrame(bars,w,h,{...neutral,angle:180},100);
 assert.ok(pixel(straight,35)[0]>200&&pixel(straight,35)[2]===0);
 assert.ok(pixel(straight,80)[2]>200&&pixel(straight,80)[0]===0);
 assert.ok(pixel(reverse,35)[2]>200&&pixel(reverse,80)[0]>200);
 assert.deepEqual(pixel(straight,60),[0,0,0,255]);
});
test('double contour offsets both colours separately, and halos spread past the core',()=>{
 const p={...neutral,mode:'Doppio contorno',separation:8};
 const a=neonFrame(bars,w,h,p,100),b=neonFrame(bars,w,h,{...p,glow:100,radius:6},100);
 assert.ok(pixel(a,36)[0]>200&&pixel(a,36)[2]===0);
 assert.ok(pixel(a,33)[2]>200&&pixel(a,33)[0]===0);
 assert.deepEqual(pixel(a,38),[0,0,0,255]);assert.ok(pixel(b,38)[0]>0);
});
test('zero amount is pixel identical; hidden RGB does not bleed and alpha is exact',()=>{
 const a=image((x,y,c)=>c===3?(x<12?0:x<38?87:255):x<12?0:bars[idx(x,y)+c]);
 const b=image((x,y,c)=>c===3?a[idx(x,y)+3]:x<12?255:a[idx(x,y)+c]);
 assert.deepEqual(studioFrame(a,w,h,{type:'neonSplit',amount:0}),a);
 const na=studioFrame(a,w,h,{type:'neonSplit',amount:100}),nb=studioFrame(b,w,h,{type:'neonSplit',amount:100});
 for(let j=0;j<a.length;j+=4){
  assert.equal(na[j+3],a[j+3]);assert.equal(nb[j+3],b[j+3]);
  if(a[j+3])assert.deepEqual(na.subarray(j,j+4),nb.subarray(j,j+4));
  else assert.deepEqual(nb.subarray(j,j+4),b.subarray(j,j+4));
 }
 assert.deepEqual(na,studioFrame(a,w,h,{type:'neonSplit',amount:100}));
});
