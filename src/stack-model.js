import {defaults,validateSettings} from './engine.js?v=4.1.1';
import {nodeBase,newId} from './flow.js?v=4.1.1';
import {ensureGraph,rewireChain,isChain} from './graph.js?v=4.1.1';
export function makeGroup(nodes=[],layer=false,name=layer?'Livello':'Gruppo'){
 const settings={...structuredClone(defaults),algorithm:'none',contrast:0,flowVersion:3,nodes};
 ensureGraph(settings);rewireChain(settings);
 return {...nodeBase('group'),name,layer,blend:'normal',settings};
}
export function cloneBlock(node){
 const copy=structuredClone(node);copy.id=newId();
 if(copy.kind==='group'){copy.settings.nodes=copy.settings.nodes.map(cloneBlock);delete copy.settings.graph;ensureGraph(copy.settings);rewireChain(copy.settings);}
 return copy;
}
export function groupRange(settings,first,last){
 if(!isChain(settings))throw Error('Il raggruppamento richiede uno stack lineare');
 const lo=Math.min(first,last),hi=Math.max(first,last);
 if(lo<0||hi>=settings.nodes.length)throw Error('Selezione non valida');
 const group=makeGroup(settings.nodes.splice(lo,hi-lo+1));
 settings.nodes.splice(lo,0,group);delete settings.graph;ensureGraph(settings);rewireChain(settings);return group;
}
export function assertStack(settings){
 if(settings.graph&&!isChain(settings))throw Error('Questo progetto contiene collegamenti a Nodi. Aprilo nella versione Stack/Nodi. Nessuna modifica è stata applicata.');
 for(const n of settings.nodes||[])if(n.kind==='group')assertStack(n.settings);
 return settings;
}
export function parseGroup(text,masks=[]){
 if(text.length>24000000)throw Error('Preset gruppo oltre 24 MB');
 const data=JSON.parse(text);if(data.format!=='dither-group'||data.version!==1||data.node?.kind!=='group')throw Error('Preset gruppo non valido');
 const group=cloneBlock(data.node),s=makeGroup([group]).settings;s.masks=masks;
 const valid=validateSettings(s);assertStack(valid);return valid.nodes[0];
}
export function serializeGroup(node,masks){
 const refs=new Set();const visit=n=>{if(n.maskRef)refs.add(n.maskRef);if(n.effect?.maskRef)refs.add(n.effect.maskRef);if(n.kind==='group')n.settings.nodes.forEach(visit);};visit(node);
 const copy=structuredClone(node);const strip=n=>{if(n.kind==='group'){n.settings.masks=[];n.settings.nodes.forEach(strip);}};strip(copy);
 return JSON.stringify({format:'dither-group',version:1,node:copy,masks:masks.filter(m=>refs.has(m.id))},null,2);
}
export function importGroup(text,root){
 if(text.length>24000000)throw Error('Preset gruppo oltre 24 MB');
 const doc=JSON.parse(text),masks=doc.masks||[];
 if(!Array.isArray(masks)||root.masks.length+masks.length>16)throw Error('Massimo 16 maschere condivise');
 const mapping=new Map(masks.map(m=>[m.id,newId()]));
 const remap=JSON.parse(JSON.stringify(doc,(key,value)=>{
  if(key==='id'&&mapping.has(value))return mapping.get(value);
  if(key==='maskRef'&&mapping.has(value))return mapping.get(value);
  if(typeof value==='string'&&value.startsWith('mask:')&&mapping.has(value.slice(5)))return 'mask:'+mapping.get(value.slice(5));
  return value;
 }));
 const combined=[...root.masks,...remap.masks||[]],node=parseGroup(JSON.stringify(remap),combined);
 // Validation completes before mutating the current document.
 root.masks=validateSettings({...root,masks:combined}).masks;return node;
}
export function removeMaskReferences(settings,id){
 settings.masks=settings.masks.filter(m=>m.id!==id);
 if(settings.graph){for(const p of Object.values(settings.graph.inputs))if(p.mask==='mask:'+id)p.mask=null;delete settings.graph.positions['mask:'+id];}
 for(const e of settings.effects||[])if(e.maskRef===id)e.maskRef=null;
 if(settings.retinoMaskRef===id)settings.retinoMaskRef=null;
 for(const n of settings.nodes||[]){if(n.maskRef===id)n.maskRef=null;if(n.effect?.maskRef===id)n.effect.maskRef=null;if(n.kind==='group')removeMaskReferences(n.settings,id);}
}
