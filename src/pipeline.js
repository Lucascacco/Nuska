import {applyEffectsAsync} from './async-effects.js?v=4.1.1';
import {compositionFrame} from './composition.js?v=4.3.0';
import {adjustmentFrame} from './flow.js?v=4.1.1';
import {imageMask} from './graph.js?v=4.1.1';
import {buildMask,mapSample} from './masks.js?v=4.1.1';
import {blendFrames} from './materials.js?v=4.1.1';
import {studioSpecs} from './experimental.js?v=4.1.1';
import {renderAscii} from './ascii.js?v=4.1.1';
import {processFrame,validateSettings,applyEffects} from './engine.js?v=4.1.1';
import {effectCatalog} from './materials.js?v=4.1.1';
function overlays(ctx,items,w,h){for(const o of items){if(!o.enabled)continue;ctx.save();ctx.globalAlpha=o.opacity/100;ctx.translate(o.x/100*w,o.y/100*h);ctx.rotate(o.rotation*Math.PI/180);ctx.fillStyle=ctx.strokeStyle=o.color;const size=o.size/100*Math.min(w,h);if(o.kind==='text'){ctx.font=`700 ${size}px Arial, sans-serif`;ctx.textBaseline='middle';ctx.fillText(o.text,0,0,w*2);}if(o.kind==='circle'){ctx.beginPath();ctx.arc(0,0,size/2,0,Math.PI*2);ctx.fill();}if(o.kind==='rectangle')ctx.fillRect(-size/2,-size/4,size,size/2);if(o.kind==='line'){ctx.lineWidth=Math.max(1,size/30);ctx.beginPath();ctx.moveTo(-size/2,0);ctx.lineTo(size/2,0);ctx.stroke();}ctx.restore();}}
// Wrap existing RGBA bytes directly where the canvas implementation permits it.
function frameFor(ctx,data,w,h){
 if(typeof ImageData==='function'&&data instanceof Uint8ClampedArray)return new ImageData(data,w,h);
 const frame=ctx.createImageData(w,h);frame.data.set(data);return frame;
}
export async function renderPipeline(m,videoState=null){
 const s=validateSettings(m.settings),[w,h]=m.size,warnings=[];
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w*h>24000000||w>16384||h>16384)throw Error('Size render invalid');
 if(!Number.isFinite(m.ratio)||m.ratio<=0)throw Error('Invalid render scale');
 const maps=new Map(m.maskMaps||[]);
 const runStage=async(data,effects)=>{let out=data;for(const e of effects){try{if(!e.enabled)continue;if(studioSpecs[e.type]?.temporal&&!videoState){warnings.push(studioSpecs[e.type].name+': visible in the video preview and in the export, not on the single frame');continue;}const key=s.effects.indexOf(e);if(videoState&&!videoState.has(key))videoState.set(key,{});out=await applyEffectsAsync(out,w,h,[e],s.seed,m.ratio,{warnings,mask:maps.get(e.maskRef),temporal:videoState?.get(key),time:m.time});}catch(error){warnings.push((effectCatalog[e.type]?.name||e.type)+': effect skipped ('+error.message+')');}}return out;};
 const full=new OffscreenCanvas(w,h),ctx=full.getContext('2d',{willReadFrequently:true});ctx.drawImage(m.bitmap,0,0,w,h);m.bitmap.close();overlays(ctx,s.overlays,w,h);
 const sourceData=(s.graph||s.masks.length)?ctx.getImageData(0,0,w,h).data:null;const used=new Set([s.retinoMaskRef,...s.effects.filter(e=>e.enabled).map(e=>e.maskRef)]);for(const mask of s.masks)if(used.has(mask.id)){try{maps.set(mask.id,buildMask(mask,sourceData,w,h));}catch(error){warnings.push(mask.name+': '+error.message+'. Masked effect skipped');maps.set(mask.id,{width:1,height:1,data:[0]});}}
 if(s.nodes){
  // All masks use the same source coordinates, independent of node order.
  for(const mask of s.masks)if(!maps.has(mask.id))maps.set(mask.id,buildMask(mask,sourceData,w,h));
  if(s.graph){
   // Evaluate only the output's dependencies, once per frame. Release cached
   // branches after their final consumer to bound memory on long chains.
   const g=s.graph,byId=new Map(s.nodes.map(n=>[n.id,n])),cache=new Map(),uses=new Map(),active=new Set();
   const dependencies=id=>{const n=byId.get(id);if(!n)return[];const p=g.inputs[id];return n.enabled?[p.a,...(Object.hasOwn(p,'b')?[p.b]:[]),p.mask]:[p.a];};
   function collect(id){uses.set(id,(uses.get(id)||0)+1);if(active.has(id)||!byId.has(id))return;active.add(id);for(const ref of dependencies(id))collect(ref);}
   collect(g.output);
   let empty;
   async function take(id){const value=await evaluate(id);uses.set(id,uses.get(id)-1);if(!uses.get(id))cache.delete(id);return value;}
   async function evaluate(id){
    if(id==null)return{data:empty??=new Uint8ClampedArray(w*h*4),ascii:null};if(id==='source')return{data:sourceData,ascii:null};
    if(id.startsWith('mask:')){
     const mask=maps.get(id.slice(5));return {mask,get data(){
      const out=new Uint8ClampedArray(w*h*4);
      for(let i=0;i<w*h;i++){const v=255*mapSample(mask,(i%w+.5)/w,(Math.floor(i/w)+.5)/h);out.fill(v,4*i,4*i+3);out[4*i+3]=255;}
      return out;
     }};
    }
    if(cache.has(id))return cache.get(id);
    const n=byId.get(id),p=g.inputs[id],input=await take(p.a),pixels=input.data;
    // Keep adjustment precision but preserve the old byte conversion at other boundaries.
    const readOnly=!n.enabled||n.kind==='pattern'||n.kind==='group';
    const base=n.kind==='adjustment'||(readOnly&&pixels instanceof Uint8ClampedArray)?pixels:new Uint8ClampedArray(pixels);
    let result=base,ascii=input.ascii;
    if(n.enabled){
     if(n.kind==='group'){
      const copy=new OffscreenCanvas(w,h),cx=copy.getContext('2d'),f=frameFor(cx,base,w,h);
      if(!n.layer){cx.putImageData(f,0,0);}copy.close=()=>{};
      let childState=null;if(videoState){if(!videoState.has(n.id))videoState.set(n.id,new Map());childState=videoState.get(n.id);}
      const rendered=await renderPipeline({...m,bitmap:copy,settings:{...n.settings,masks:s.masks},maskMaps:maps},childState);
      if(n.layer){cx.putImageData(f,0,0);cx.globalCompositeOperation=n.blend==='normal'?'source-over':n.blend;cx.drawImage(rendered.canvas,0,0);result=cx.getImageData(0,0,w,h).data;}
      else result=rendered.canvas.getContext('2d').getImageData(0,0,w,h).data;
      warnings.push(...rendered.warnings);ascii=null;
     }else if(n.kind==='composition'){const b=Object.hasOwn(p,'b')?await take(p.b):null;result=await compositionFrame(n,base,b?.data,w,h,m.ratio);ascii=null;}
     else if(n.kind==='mix'){const b=await take(p.b);result=blendFrames(base,new Uint8ClampedArray(b.data),n.mix,n.blend,'all',null,w,h);ascii=null;}
     else if(n.kind==='adjustment'){result=adjustmentFrame(base,n.type,n.params,true);ascii=null;}
     else if(n.kind==='pattern'){
      const copy=new OffscreenCanvas(w,h),cx=copy.getContext('2d'),f=frameFor(cx,base,w,h);cx.putImageData(f,0,0);copy.close=()=>{};
      const rendered=await renderPipeline({...m,bitmap:copy,settings:{...n.settings,effects:[],overlays:[],masks:[],retinoMaskRef:null}},null);
      result=rendered.canvas.getContext('2d').getImageData(0,0,w,h).data;ascii=rendered.ascii;warnings.push(...rendered.warnings);
     }else{
      const e=n.effect;if(studioSpecs[e.type]?.temporal&&!videoState)warnings.push(effectCatalog[e.type].name+': requires video preview');
      else{if(videoState&&!videoState.has(n.id))videoState.set(n.id,{});result=await applyEffectsAsync(base,w,h,[{...e,enabled:true}],s.seed,m.ratio,{warnings,mask:maps.get(e.maskRef),temporal:videoState?.get(n.id),time:m.time});ascii=null;}
     }
     const maskValue=p.mask?await take(p.mask):null,mask=p.mask?(maskValue.mask||imageMask(maskValue.data,w,h)):null;
     if(n.opacity!==100||mask)result=blendFrames(base,result,n.opacity,'normal','all',mask,w,h);
     if(p.mask||n.opacity!==100)ascii=null;
    }
    const value={data:result,ascii};cache.set(id,value);return value;
   }
   const result=await take(g.output),frame=frameFor(ctx,result.data,w,h);ctx.putImageData(frame,0,0);
   return{canvas:full,warnings,ascii:result.ascii};
  }
  let asciiResult=null;
  for(const n of s.nodes){if(!n.enabled)continue;const before=ctx.getImageData(0,0,w,h),base=before.data;
   let result;
   if(n.kind==='pattern'){
    const copy=new OffscreenCanvas(w,h);copy.getContext('2d').drawImage(full,0,0);copy.close=()=>{};
    const rendered=await renderPipeline({...m,bitmap:copy,settings:{...n.settings,effects:[],overlays:[],masks:[],retinoMaskRef:null}},null);
    result=rendered.canvas.getContext('2d').getImageData(0,0,w,h).data;asciiResult=rendered.ascii;warnings.push(...rendered.warnings);
   }else if(n.kind==='adjustment')result=adjustmentFrame(base,n.type,n.params);
   else{
    const e=n.effect;if(studioSpecs[e.type]?.temporal&&!videoState){warnings.push(effectCatalog[e.type].name+': requires video preview');continue;}
    if(videoState&&!videoState.has(n.id))videoState.set(n.id,{});
    result=await applyEffectsAsync(base,w,h,[{...e,enabled:true}],s.seed,m.ratio,{warnings,mask:maps.get(e.maskRef),temporal:videoState?.get(n.id),time:m.time});
   }
   before.data.set(blendFrames(base,result,n.opacity,'normal','all',maps.get(n.maskRef),w,h));ctx.putImageData(before,0,0);
  }return {canvas:full,warnings,ascii:asciiResult};
 }
 const pre=s.effects.filter(e=>e.stage==='pre'),post=s.effects.filter(e=>e.stage!=='pre');
 if(pre.some(e=>e.enabled)){const f=ctx.getImageData(0,0,w,h);f.data.set(await runStage(f.data,pre));ctx.putImageData(f,0,0);}
 const beforePattern=s.retinoMaskRef?ctx.getImageData(0,0,w,h).data:null;
 let asciiResult=null;
 if(s.algorithm==='ascii'){const input=new OffscreenCanvas(w,h);input.getContext('2d').drawImage(full,0,0);asciiResult=await renderAscii(input,ctx,{...s,ascii:{...s.ascii,reveal:s.revealSpeed?50-50*Math.cos((m.time||0)*s.revealSpeed*Math.PI*2):s.ascii.reveal}});}
 else {
 const cell=s.algorithm==='none'?1:Math.max(1,s.dot*100/s.scale*m.ratio),gw=Math.max(1,Math.round(w/cell)),gh=Math.max(1,Math.round(h/cell));
 const sample=new OffscreenCanvas(gw,gh),r=sample.getContext('2d',{willReadFrequently:true});r.drawImage(full,0,0,gw,gh);const frame=r.getImageData(0,0,gw,gh);frame.data.set(processFrame(frame.data,gw,gh,{...s,renderTime:m.time||0,effects:[]}));r.putImageData(frame,0,0);
 ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=false;ctx.drawImage(sample,0,0,w,h);
 }
 if(beforePattern){const f=ctx.getImageData(0,0,w,h);f.data.set(blendFrames(beforePattern,f.data,100,'normal','all',maps.get(s.retinoMaskRef),w,h));ctx.putImageData(f,0,0);}
 if(post.some(e=>e.enabled)){const f=ctx.getImageData(0,0,w,h);f.data.set(await runStage(f.data,post));ctx.putImageData(f,0,0);}
 return {canvas:full,warnings,ascii:asciiResult};
}
