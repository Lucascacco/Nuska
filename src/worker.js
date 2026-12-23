import {outputPage} from './layouts.js';
import {installFonts} from './google-fonts.js';
import {frameToSVG} from './svg.js?v=4.1.1';
import {renderPipeline} from './pipeline.js?v=4.1.1';
const videoState=new Map();
/** Isolated worker boundary: errors always settle, bitmaps always release. */
self.onmessage=async({data:m})=>{
 try{
 await installFonts(m.fonts);
 let {canvas,warnings,ascii}=await renderPipeline(m,m.video?videoState:null);
 if(!m.video){
  const [x,y,w,h]=outputPage(m.settings,canvas.width,canvas.height);
  if(w!==canvas.width||h!==canvas.height){
   const page=new OffscreenCanvas(w,h);
   page.getContext('2d').drawImage(canvas,x,y,w,h,0,0,w,h);canvas=page;
  }
 }
 if(m.kind==='export'){let blob;if(m.format==='svg'||m.format==='black'){const data=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;if(m.format==='black')for(let i=0;i<data.length;i+=4){if(data[i]*.2126+data[i+1]*.7152+data[i+2]*.0722>=128)data[i+3]=0;data[i]=data[i+1]=data[i+2]=0;}blob=new Blob([frameToSVG(data,canvas.width,canvas.height)],{type:'image/svg+xml'});}else{if(m.format==='jpg'){const ctx=canvas.getContext('2d');ctx.globalCompositeOperation='destination-over';ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);}blob=await canvas.convertToBlob({type:m.format==='jpg'?'image/jpeg':'image/png',quality:.95});}self.postMessage({id:m.id,blob,warnings,ascii});}
 else {const bitmap=canvas.transferToImageBitmap();self.postMessage({id:m.id,bitmap,warnings,ascii},[bitmap]);}
 }catch(e){self.postMessage({id:m.id,error:e.message||'Processing error'});}
 finally{try{m.bitmap?.close();}catch{}}
};
