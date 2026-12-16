import test from 'node:test';
import assert from 'node:assert/strict';
import {signalFrame} from '../src/signal-effects.js';
const frame=(s,params,amount=100)=>signalFrame(s,s.length/4,1,{type:'filmColor',amount,params});
const pixels=Uint8ClampedArray.from([0,0,0,255,36,36,36,128,134,106,82,255,208,38,28,255,255,255,255,255,13,31,66,0]);
const p={profile:'Istantanea',contrast:30,fade:34,warmth:40};
test('instant film is opt-in, deterministic, and leaves alpha unchanged',()=>{
 const o=frame(pixels,p);
 assert.deepEqual(frame(pixels,{}),frame(pixels,{profile:'Negativo caldo'}));
 assert.notDeepEqual(o,frame(pixels,{}));
 assert.deepEqual(o,frame(pixels,p));
 assert.deepEqual(frame(pixels,p,0),pixels);
 assert.deepEqual(o.filter((_,i)=>i%4===3),pixels.filter((_,i)=>i%4===3));
 assert.deepEqual(o.slice(-4),pixels.slice(-4));
});
test('instant print lifts shadows, rolls off whites, and allows warmth changes',()=>{
 const o=frame(pixels,p);
 assert.ok(o[0]>0 && o[2]>o[0]);
 assert.ok(o[16]>o[18] && o[16]<255);
 assert.notDeepEqual(o,frame(pixels,{...p,warmth:-40}));
 assert.notDeepEqual(o,frame(pixels,{...p,fade:0}));
});
