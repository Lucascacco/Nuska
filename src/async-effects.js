import {applyEffects} from './engine.js?v=4.1.1';
import {blendFrames} from './materials.js?v=4.1.1';
import {hash} from './masks.js?v=4.1.1';
// Parse JPEG segment lengths; never corrupt headers, tables, markers or byte stuffing.
export function entropyPositions(bytes){
 if(bytes[0]!==255||bytes[1]!==216)throw Error('Il browser non ha prodotto un JPEG');
 const positions=[];let i=2,scan=false;
 while(i<bytes.length-1){
  if(scan){if(bytes[i]!==255){positions.push(i++);continue;}
   const marker=bytes[i+1];if(marker===0||(marker>=208&&marker<=215)){i+=2;continue;}scan=false;
  }
  if(bytes[i]!==255){i++;continue;}
  while(bytes[i+1]===255)i++;
  const marker=bytes[i+1];if(marker===217)break;
  if(marker===216||marker===1||(marker>=208&&marker<=215)){i+=2;continue;}
  const length=(bytes[i+2]<<8)|bytes[i+3];if(length<2||i+2+length>bytes.length)throw Error('JPEG non valido');
  i+=2+length;scan=marker===218;
 }
 return positions;
}
export function corruptJpeg(bytes,count,seed){
 const positions=entropyPositions(bytes),out=bytes.slice();if(!positions.length)throw Error('JPEG senza dati compressi');
 for(let j=0;j<count;j++){const index=positions[Math.min(positions.length-1,Math.floor(hash(j,0,seed)*positions.length))];let value=out[index]^(1<<Math.floor(hash(j,1,seed)*7));if(value===255)value=254;out[index]=value;}
 return out;
}
async function jpegFrame(src,w,h,e,context){
 const p={quality:70,damage:12,seed:42,...e.params},c=new OffscreenCanvas(w,h),ctx=c.getContext('2d'),f=ctx.createImageData(w,h);f.data.set(src);ctx.putImageData(f,0,0);
 const blob=await c.convertToBlob({type:'image/jpeg',quality:p.quality/100}),bytes=new Uint8Array(await blob.arrayBuffer()),count=Math.max(1,Math.round(p.damage*e.amount/100));
 for(let attempt=0;attempt<4;attempt++){
  let bitmap;
  try{
   bitmap=await createImageBitmap(new Blob([corruptJpeg(bytes,Math.max(1,count>>attempt),p.seed)],{type:'image/jpeg'}));
   ctx.clearRect(0,0,w,h);ctx.drawImage(bitmap,0,0,w,h);const out=ctx.getImageData(0,0,w,h).data;
   for(let i=3;i<out.length;i+=4)out[i]=src[i];
   if(attempt)context.warnings?.push('JPEG glitch: danno ridotto per ottenere una copia decodificabile');
   return out;
  }catch(error){if(attempt===3){context.warnings?.push('JPEG glitch: copia non decodificabile, mantenuto il frame originale');return src.slice();}}
  finally{bitmap?.close?.();}
 }
}
export async function applyEffectsAsync(data,w,h,effects=[],seed=42,ratio=1,context={}){
 let out=data;
 for(const original of effects){
  if(original.type!=='jpegGlitch'){out=applyEffects(out,w,h,[original],seed,ratio,context);continue;}
  const e=original.animate&&context.time!=null?{...original,amount:original.amount*(1-original.animate.depth/100*(.5-.5*Math.cos(context.time*original.animate.speed*Math.PI*2)))}:original;
  if(!e.enabled||!e.amount||e.opacity===0)continue;
  const fx=await jpegFrame(out,w,h,e,context);out=blendFrames(out,fx,e.opacity??100,e.blend??'normal',e.mask??'all',context.mask,w,h);
 }
 return out;
}
