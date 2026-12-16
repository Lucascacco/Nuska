import test from 'node:test';
import assert from 'node:assert/strict';
import {applyEffects,validateSettings,defaults} from '../src/engine.js';
import {studioFrame,temporalFrame,validateStudio} from '../src/experimental.js';
import {advancedFrame} from '../src/advanced.js';

const w=48,h=32;
const source=new Uint8ClampedArray(w*h*4);
for(let y=0;y<h;y++)for(let x=0;x<w;x++)source.set([x*5,y*7,(x^y)*4,255],(y*w+x)*4);
const effect=(type,amount,params)=>({type,amount,params,enabled:true,opacity:100,blend:'normal'});
test('displacement intensity scales coordinates rather than dissolving two images',()=>{
 const params={x:20,y:10};
 const half=studioFrame(source,w,h,effect('displace',50,params));
 assert.deepEqual(half,studioFrame(source,w,h,effect('displace',100,{x:10,y:5})));
 const full=studioFrame(source,w,h,effect('displace',100,params));
 assert.notDeepEqual(half,Uint8ClampedArray.from(source,(v,i)=>(v+full[i])/2));
});
test('partial sorting moves existing RGBA pixels without inventing blended colors',()=>{
 const input=new Uint8ClampedArray([210,20,10,255,80,200,30,255,180,40,0,255,10,60,180,255]);
 const pixels=data=>Array.from({length:4},(_,i)=>Array.from(data.slice(i*4,i*4+4)).join(',')).sort();
 const out=advancedFrame(input,4,1,effect('sorting',50,{low:0,high:100}));
 assert.deepEqual(pixels(out),pixels(input));
 assert.notDeepEqual(out,input);
});
test('organic defaults keep source chroma and support explicit monochrome output',()=>{
 const colored=source.slice();
 for(let i=0;i<colored.length;i+=4){colored[i+1]=0;colored[i+2]=0;colored[i+3]=255;}
 for(const type of ['automata','reaction']){
  const params={threshold:15,scale:48,cells:24,iterations:100};
  const out=studioFrame(colored,w,h,effect(type,80,params));
  assert.ok(out.some((v,i)=>i%4===0&&v>0));
  assert.ok(out.every((v,i)=>i%4!==1&&i%4!==2||v===0));
  const mono=studioFrame(colored,w,h,effect(type,80,{...params,color:'mono'}));
  for(let i=0;i<mono.length;i+=4)assert.equal(mono[i],mono[i+1]);
 }
});
test('revised effects have deterministic bypass and opacity remains an independent final mix',()=>{
 for(const type of ['automata','reaction','sorting','displace','stretch','analogError','damagedVHS','tvStatic','crt','stained','stitch','relief','kaleido','rotting','noiseFx']){
  assert.deepEqual(applyEffects(source,w,h,[effect(type,0)]),source,type);
  assert.deepEqual(applyEffects(source,w,h,[{...effect(type,80),opacity:0}]),source,type);
  const result=applyEffects(source,w,h,[effect(type,65)]);
  const mixed=applyEffects(source,w,h,[{...effect(type,65),opacity:50}]);
  for(let i=0;i<result.length;i++)assert.ok(Math.abs(mixed[i]-(source[i]+result[i])/2)<=1,type);
 }
});
test('temporal intensity adjusts processing, keeps bounded history and bypasses zero',()=>{
 for(const type of ['slitscan','feedback','flow','motion','echo']){
  const e=validateStudio(effect(type,50)),state={};
  assert.deepEqual(temporalFrame(source,w,h,{...e,amount:0},state),source);
  for(let i=0;i<6;i++)temporalFrame(source,w,h,e,state);
  assert.ok(!state.frames||state.frames.length<=Math.round((e.params.frames-1)*.5)+1);
 }
});
test('saved parameters without new color fields validate and roundtrip',()=>{
 for(const type of ['automata','reaction','relief']){
  const settings=validateSettings({...defaults,effects:[effect(type,60,{})]});
  assert.deepEqual(validateSettings(JSON.parse(JSON.stringify(settings))),settings);
 }
});
