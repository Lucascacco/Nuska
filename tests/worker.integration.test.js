import {test} from 'node:test';import assert from 'node:assert/strict';
import {defaults} from '../src/engine.js';import {effectCatalog} from '../src/materials.js';
let native;try{native=await import(process.env.DITHER_CANVAS_MODULE||'@napi-rs/canvas');}catch{}
test('Canvas pipeline: every effect in PRE/POST, export and error recovery',{skip:!native},async()=>{
 const {createCanvas}=native;let reply;
 globalThis.OffscreenCanvas=class{constructor(w,h){const c=createCanvas(w,h);c.transferToImageBitmap=()=>{c.close=()=>{};return c;};c.convertToBlob=async()=>new Blob([await c.encode('png')],{type:'image/png'});return c;}};
 globalThis.self={postMessage:m=>{reply=m;}};await import('../src/worker.js');
 let id=0;const source=()=>{const c=createCanvas(160,120),ctx=c.getContext('2d');const g=ctx.createLinearGradient(0,0,160,120);g.addColorStop(0,'#031c31');g.addColorStop(1,'#eed899');ctx.fillStyle=g;ctx.fillRect(0,0,160,120);c.close=()=>{};return c;};
 for(const type of Object.keys(effectCatalog))for(const stage of ['pre','post']){const m={id:++id,bitmap:source(),size:[160,120],ratio:.2,settings:{...defaults,algorithm:'none',effects:[{type,stage,amount:70,enabled:true}]}};await self.onmessage({data:m});assert.ok(!reply.error,type+' '+stage+': '+reply.error);assert.ok(reply.bitmap,type+' '+stage);}
 await self.onmessage({data:{id:++id,bitmap:source(),size:[160,120],ratio:1,kind:'export',settings:{...defaults,effects:[{type:'paper',amount:40,enabled:true}]}}});assert.equal(reply.blob.type,'image/png');assert.ok(reply.blob.size>0);
 await self.onmessage({data:{id:++id,bitmap:source(),size:[160,120],ratio:1,settings:{...defaults,gamma:0}}});assert.ok(reply.error);
 await self.onmessage({data:{id:++id,bitmap:source(),size:[160,120],ratio:1,settings:defaults}});assert.ok(reply.bitmap);assert.ok(!reply.error);
});
