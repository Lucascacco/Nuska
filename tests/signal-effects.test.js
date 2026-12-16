import test from 'node:test';import assert from 'node:assert/strict';
import {validateSettings,applyEffects} from '../src/engine.js';
import {signalSpecs} from '../src/signal-effects.js';
import {signalPresets} from '../src/signal-presets.js';
import {corruptJpeg,entropyPositions,applyEffectsAsync} from '../src/async-effects.js';
const w=48,h=32,src=Uint8ClampedArray.from({length:w*h*4},(_,i)=>i%4===3?128:(i*19)%256);
const effect=(type,amount=80,params={})=>validateSettings({effects:[{type,amount,params,enabled:true}]}).effects[0];
for(const type of Object.keys(signalSpecs).filter(k=>!signalSpecs[k].async)){
 test(type+' strength, opacity, input ownership, finite RGBA and repeatability',()=>{
  const before=src.slice(),e=effect(type),out=applyEffects(src,w,h,[e]);assert.deepEqual(src,before);assert.equal(out.length,src.length);assert.ok(out.every(Number.isFinite));assert.notDeepEqual(out,src);assert.deepEqual(out,applyEffects(src,w,h,[e]));assert.deepEqual(applyEffects(src,w,h,[{...e,amount:0}]),src);assert.deepEqual(applyEffects(src,w,h,[{...e,opacity:0}]),src);
  for(let i=3;i<out.length;i+=4)assert.equal(out[i],128);
  const weaker=applyEffects(src,w,h,[{...e,amount:30}]),faded=applyEffects(src,w,h,[{...e,opacity:37.5}]);assert.notDeepEqual(weaker,faded);
 });
}
for(const type of ['composite','fmSignal','trackingRoll','filmTransport'])test(type+' time varies deterministically and speed zero freezes it',()=>{
 const e=effect(type),a=applyEffects(src,w,h,[e],42,1,{time:0}),b=applyEffects(src,w,h,[e],42,1,{time:1});assert.notDeepEqual(a,b);assert.deepEqual(b,applyEffects(src,w,h,[e],42,1,{time:1}));e.params.speed=0;assert.deepEqual(applyEffects(src,w,h,[e],42,1,{time:0}),applyEffects(src,w,h,[e],42,1,{time:8}));
});
test('all starting recipes validate and roundtrip',()=>{for(const [type,presets]of Object.entries(signalPresets))for(const [,params]of presets){const e=effect(type,70,params);assert.deepEqual(validateSettings(JSON.parse(JSON.stringify({effects:[e]}))).effects[0],e);}});
test('composite blur does not bleed hidden transparent RGB into opaque image',()=>{
 const s=new Uint8ClampedArray(w*h*4);for(let i=0;i<s.length;i+=4){s[i]=255;if((i/4)%w>w/2){s[i]=s[i+1]=s[i+2]=100;s[i+3]=255;}}
 const out=applyEffects(s,w,h,[effect('composite',100,{phase:0,crosstalk:0,ringing:0,delay:0,bandwidth:100})]);for(let i=0;i<out.length;i+=4)if(out[i+3])assert.ok(Math.abs(out[i]-out[i+2])<2);
});
test('JPEG mutation preserves headers, markers, stuffing and source bytes',()=>{
 const b=Uint8Array.from([255,216,255,219,0,4,12,34,255,218,0,4,1,2,20,30,255,0,40,255,208,50,255,217]);const before=b.slice(),positions=entropyPositions(b);assert.deepEqual(positions,[14,15,18,21]);const out=corruptJpeg(b,8,42);assert.deepEqual(b,before);assert.notDeepEqual(out,b);for(let i=0;i<b.length;i++)if(!positions.includes(i))assert.equal(out[i],b[i]);assert.deepEqual(out,corruptJpeg(b,8,42));assert.throws(()=>entropyPositions(new Uint8Array(8)));assert.ok(positions.every(i=>out[i]!==255));
});
test('JPEG disabled and zero strength need no encoder',async()=>{for(const e of [effect('jpegGlitch',0),{...effect('jpegGlitch'),enabled:false},{...effect('jpegGlitch'),opacity:0}])assert.deepEqual(await applyEffectsAsync(src,w,h,[e]),src);});
test('codec decoder retries are bounded, bitmap closed and fallback explicit',async()=>{
 const oldCanvas=globalThis.OffscreenCanvas,oldDecode=globalThis.createImageBitmap;let tries=0;
 globalThis.OffscreenCanvas=class{getContext(){return {createImageData:()=>({data:new Uint8ClampedArray(src.length)}),putImageData(){}}}async convertToBlob(){return new Blob([Uint8Array.from([255,216,255,218,0,2,30,40,255,217])]);}};
 globalThis.createImageBitmap=async()=>{tries++;throw Error('bad JPEG');};
 try{const warnings=[],out=await applyEffectsAsync(src,w,h,[effect('jpegGlitch')],42,1,{warnings});assert.deepEqual(out,src);assert.equal(tries,4);assert.equal(warnings.length,1);assert.match(warnings[0],/originale/);}finally{globalThis.OffscreenCanvas=oldCanvas;globalThis.createImageBitmap=oldDecode;}
});
