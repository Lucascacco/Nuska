import {installFonts} from './google-fonts.js';
import {renderPipeline} from './pipeline.js?v=4.1.1';
import {insertNode,ensureGraph} from './graph.js?v=4.1.1';
let source,frame,settings,path,after,ratio,queue=Promise.resolve();
self.onmessage=({data})=>{
 if(data.frame){
  ({frame,settings,path,after,ratio}=data);
  source=new OffscreenCanvas(frame.width,frame.height);
  source.getContext('2d').putImageData(frame,0,0);
  source.close=()=>{};
  // This worker has its own FontFaceSet. Install once before processing the queue.
  queue=installFonts(data.fonts).catch(error=>{
   frame=null;
   self.postMessage({fontError:error.message});
  });
  return;
 }
 queue=queue.then(async()=>{if(!frame)return;const {node,id}=data;try{
  const s=structuredClone(settings);let scope=s;for(const key of path)scope=scope.nodes.find(n=>n.id===key).settings;
  ensureGraph(scope);insertNode(scope,node,after||scope.graph.output);

  const result=await renderPipeline({bitmap:source,settings:s,size:[frame.width,frame.height],ratio});
  const image=result.canvas.getContext('2d').getImageData(0,0,frame.width,frame.height);
  self.postMessage({id,image},[image.data.buffer]);
 }catch{self.postMessage({id});}});
};
