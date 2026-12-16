import test from 'node:test';
import assert from 'node:assert/strict';
import {renderVideo} from '../src/video-render.js';
import {videoPlan} from '../src/video-core.js';
// Browser API doubles exercise the real orchestration, worker lifecycle and timestamp contract.
test('offline renderer handles slow frames, worker failure, cancel and subsequent restart',async()=>{
 const names=['VideoEncoder','VideoFrame','Worker','document','createImageBitmap'];const previous=Object.fromEntries(names.map(k=>[k,globalThis[k]]));
 let stamps=[],closed=0,terminated=0,failWorker=false,abortOnBitmap=null;const ctx={drawImage(){},fillRect(){}};
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 globalThis.createImageBitmap=async()=>{abortOnBitmap?.abort();return {close(){closed++;}};};
 globalThis.VideoFrame=class {constructor(canvas,options){Object.assign(this,options);}close(){closed++;}};
 globalThis.VideoEncoder=class {static async isConfigSupported(){return{supported:true};}constructor(callbacks){this.callbacks=callbacks;this.encodeQueueSize=0;}configure(){}encode(frame,options){stamps.push(frame.timestamp);this.callbacks.output({byteLength:1,timestamp:frame.timestamp,type:options.keyFrame?'key':'delta',copyTo:b=>b[0]=1});}async flush(){}close(){}};
 globalThis.Worker=class {postMessage(m){m.bitmap.close();setTimeout(()=>this.onmessage?.({data:failWorker?{id:m.id,error:'failed effect'}:{id:m.id,bitmap:{close(){closed++;}},warnings:[]}}),2);}terminate(){terminated++;}};
 const video=new EventTarget();video.readyState=2;video.duration=1;let current=0;Object.defineProperty(video,'currentTime',{get:()=>current,set:v=>{current=v;queueMicrotask(()=>video.dispatchEvent(new Event('seeked')));}});
 const plan=videoPlan({width:16,height:16,duration:1,end:.25,fps:12}),args={video,file:{},plan,settings:{},signal:new AbortController().signal};
 try{const progress=[];const result=await renderVideo({...args,onProgress:p=>progress.push(p.done)});assert.equal(result.blob.type,'video/webm');assert.deepEqual(stamps,[0,83333,166667]);assert.deepEqual(progress,[1,2,3]);assert.equal(terminated,1);
 failWorker=true;await assert.rejects(renderVideo(args),/failed effect/);failWorker=false;
 const c=new AbortController();await assert.rejects(renderVideo({...args,signal:c.signal,onProgress:()=>c.abort()}),{name:'AbortError'});
 const early=new AbortController(),before=closed;abortOnBitmap=early;await assert.rejects(renderVideo({...args,signal:early.signal}),{name:'AbortError'});assert.equal(closed,before+1);abortOnBitmap=null;
 stamps=[];await renderVideo(args);assert.equal(stamps.length,3);
 }finally{for(const name of names)if(previous[name]===undefined)delete globalThis[name];else globalThis[name]=previous[name];}
});
