import {renderPipeline} from './pipeline.js?v=4.1.1';
import {insertNode,ensureGraph} from './graph.js?v=4.1.1';
let frame,settings,path,after,ratio,queue=Promise.resolve();
self.onmessage=({data})=>{
 if(data.frame){({frame,settings,path,after,ratio}=data);return;}
 queue=queue.then(async()=>{const {node,id}=data;try{
  const s=structuredClone(settings);let scope=s;for(const key of path)scope=scope.nodes.find(n=>n.id===key).settings;
  ensureGraph(scope);insertNode(scope,node,after||scope.graph.output);
  const c=new OffscreenCanvas(frame.width,frame.height);c.getContext('2d').putImageData(frame,0,0);c.close=()=>{};
  const result=await renderPipeline({bitmap:c,settings:s,size:[frame.width,frame.height],ratio});
  self.postMessage({id,image:result.canvas.getContext('2d').getImageData(0,0,frame.width,frame.height)});
 }catch{self.postMessage({id});}});
};
