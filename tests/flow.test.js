import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,validateSettings} from '../src/engine.js?v=4.1.0';
import {migrateFlow,makePattern,makeAdjustment,nodeBase,adjustmentFrame} from '../src/flow.js?v=4.1.0';
import {makeProject,parseProject} from '../src/project.js?v=4.1.0';
import {renderPipeline} from '../src/pipeline.js?v=4.1.0';
import {newMask} from '../src/masks.js?v=4.1.0';
let native;try{native=await import(process.env.DITHER_CANVAS_MODULE||'@napi-rs/canvas');}catch{}
if(native)globalThis.OffscreenCanvas=class{constructor(w,h){return native.createCanvas(w,h);}};
const old=()=>structuredClone(defaults);
const rgba=new Uint8ClampedArray([30,90,170,70,180,50,220,255,0,128,255,128]);
test('adjustments are identity at default and preserve alpha and source',()=>{
 for(const type of ['tone','curves','saturation','balance','exposure']){const n=makeAdjustment(type),copy=rgba.slice();assert.deepEqual(adjustmentFrame(rgba,type,n.params),rgba);assert.deepEqual(rgba,copy);}
});
test('saturation, curves and balance change intended channels',()=>{
 const sat=adjustmentFrame(rgba,'saturation',{saturation:-100});assert.equal(sat[0],sat[1]);assert.equal(sat[1],sat[2]);assert.equal(sat[3],70);
 const balance=adjustmentFrame(rgba,'balance',{red:30,green:0,blue:0});assert.ok(balance[0]>rgba[0]);assert.equal(balance[1],rgba[1]);
 const curve=adjustmentFrame(rgba,'curves',{black:255,shadows:191,midtones:127,highlights:63,white:0});assert.equal(curve[0],225);assert.equal(curve[3],70);
});
test('migration preserves PRE / pattern / POST ordering and masks',()=>{
 const s=old();s.effects=[{type:'grain',amount:30,enabled:true,stage:'post'},{type:'invert',amount:100,enabled:false,stage:'pre'}];const flow=migrateFlow(s);assert.deepEqual(flow.nodes.map(n=>n.effect?.type||n.kind),['invert','pattern','grain']);assert.equal(flow.nodes[0].enabled,false);assert.equal(flow.nodes[1].settings.contrast,defaults.contrast);assert.equal(flow.effects.length,0);assert.equal(migrateFlow(flow),flow);
});
test('flow validation rejects malformed graphs, parameters and IDs',()=>{
 const s=migrateFlow(old());assert.doesNotThrow(()=>validateSettings(s));assert.throws(()=>validateSettings({...s,nodes:[s.nodes[0],s.nodes[0]]}));assert.throws(()=>validateSettings({...s,nodes:[{...makeAdjustment('tone'),params:{brightness:Infinity,contrast:0}}]}));assert.throws(()=>validateSettings({...s,nodes:[{...s.nodes[0],settings:{nodes:[]}}]}));assert.throws(()=>validateSettings({...s,nodes:[{...s.nodes[0],maskRef:'missing'}]}));
});
test('new project roundtrip retains node IDs order masks and bypass',()=>{
 const s=migrateFlow(old());s.nodes.push(makeAdjustment('curves'));s.nodes[0].enabled=false;const doc=parseProject(makeProject('Flow','data:image/png;base64,AA==',s));assert.equal(doc.version,3);assert.deepEqual(doc.settings.nodes.map(n=>n.id),s.nodes.map(n=>n.id));assert.equal(doc.settings.nodes[0].enabled,false);
 assert.equal(parseProject(makeProject('Legacy','data:image/png;base64,AA==',old())).version,2);
});
async function render(settings){const c=native.createCanvas(40,32),ctx=c.getContext('2d');const f=ctx.createImageData(40,32);for(let i=0;i<f.data.length;i+=4)f.data.set([(i*7)%256,(i*13+90)%256,(i*3+40)%256,i%12?255:90],i);ctx.putImageData(f,0,0);c.close=()=>{};const out=await renderPipeline({settings,size:[40,32],ratio:1,bitmap:c});return out.canvas.getContext('2d').getImageData(0,0,40,32).data;}
test('legacy and migrated pipelines produce exactly equal pixels',{skip:!native},async()=>{
 for(const algorithm of ['bayer','atkinson','none','ascii']){const s=old();s.algorithm=algorithm;s.brightness=8;s.gamma=.8;s.effects=[{type:'grain',amount:15,enabled:true,stage:'pre'},{type:'invert',amount:30,enabled:true,stage:'post',opacity:43}];assert.deepEqual(await render(migrateFlow(structuredClone(s))),await render(s),algorithm);}
});
test('moving adjustment across retino changes pixels; bypass restores previous output',{skip:!native},async()=>{
 const s=old();s.flowVersion=3;s.nodes=[makePattern('atkinson'),makeAdjustment('tone')];s.nodes[1].params.brightness=35;const after=await render(s);s.nodes.reverse();assert.notDeepEqual(await render(s),after);s.nodes[0].enabled=false;assert.deepEqual(await render(s),await render({...s,nodes:[s.nodes[1]]}));
});
test('multiple retini and source masks render in one pipeline',{skip:!native},async()=>{
 const s=migrateFlow(old());s.nodes.push(makePattern('halftone'),makeAdjustment('balance'));s.nodes[2].params.blue=30;s.nodes[1].opacity=30;const out=await render(s);assert.equal(out.length,40*32*4);s.nodes.forEach(n=>n.enabled=false);const plain=old();plain.algorithm='none';plain.contrast=0;assert.deepEqual(await render(s),await render(plain));
});
test('legacy shared retino and effect masks retain pixel equivalence',{skip:!native},async()=>{
 const s=old();const mask=newMask('shared');s.masks=[mask];s.retinoMaskRef='shared';s.effects=[{type:'invert',amount:90,enabled:true,stage:'pre',maskRef:'shared'}];assert.deepEqual(await render(migrateFlow(structuredClone(s))),await render(s));
});
test('adjustment mask and opacity zero preserve input pixels',{skip:!native},async()=>{
 const s=migrateFlow(old()),node=makeAdjustment('balance');node.params.red=80;s.nodes.push(node);const expected=await render({...s,nodes:s.nodes.slice(0,1)});node.opacity=0;assert.deepEqual(await render(s),expected);node.opacity=100;const mask=newMask('zero');mask.opacity=0;s.masks=[mask];node.maskRef='zero';assert.deepEqual(await render(s),expected);
});
test('temporal limits apply across the unified stack, including duplicated nodes',()=>{
 const s=migrateFlow(old());const temporal='slitscan';
 // Obtain a supported temporal type from the effect definitions.
 return import('../src/experimental.js?v=4.1.0').then(({studioSpecs})=>{const type=Object.keys(studioSpecs).find(k=>studioSpecs[k].temporal);s.nodes=Array.from({length:5},()=>({...nodeBase('effect'),effect:{type,amount:50,enabled:true}}));assert.throws(()=>validateSettings(s),/temporal effects/);s.nodes[0].enabled=false;assert.doesNotThrow(()=>validateSettings(s));});
});
