import {specs} from './composition.js?v=4.1.1';
/** Connections are independent from the stack's display order and canvas layout. */
export const SOURCE='source', OUTPUT='output';
export const maskId=id=>'mask:'+id;
export function ensureGraph(s){
 if(s.graph)return s.graph;
 const inputs={};let previous=SOURCE;
 for(const n of s.nodes){inputs[n.id]={a:previous,mask:n.maskRef?maskId(n.maskRef):null};if(n.kind==='mix')inputs[n.id].b=SOURCE;previous=n.id;}
 s.graph={version:1,inputs,output:previous,positions:{}};return s.graph;
}
export function ports(n){if(n.kind==='composition'){const count=n.layer?1:specs[n.type].inputs||0;return count===2?['a','b','mask']:count===1?['a','mask']:[];}return n.kind==='mix'?['a','b','mask']:['a','mask'];}
export function validateGraph(s){
 const g=s.graph;if(!g)return;
 const plain=o=>o&&typeof o==='object'&&!Array.isArray(o);
 if(!s.nodes||!plain(g)||g.version!==1||!plain(g.inputs)||!plain(g.positions))throw Error('Grafo non valido');
 const ids=new Set(s.nodes.map(n=>n.id)),masks=new Set(s.masks.map(m=>maskId(m.id)));
 const image=r=>r===null||r===SOURCE||ids.has(r);
 if(g.camera&&(!plain(g.camera)||!Number.isFinite(g.camera.zoom)||g.camera.zoom<.2||g.camera.zoom>1.5||!['left','top'].every(k=>Number.isFinite(g.camera[k])&&g.camera[k]>=0)))throw Error('Inquadratura non valida');
 if(!image(g.output))throw Error('Output non valido');
 if(Object.keys(g.inputs).length!==ids.size||Object.keys(g.inputs).some(id=>!ids.has(id)))throw Error('Ingressi del grafo non validi');
 if(g.outputSize!==undefined&&(!plain(g.outputSize)||!Number.isFinite(g.outputSize.width)||!Number.isFinite(g.outputSize.height)||g.outputSize.width<320||g.outputSize.height<300||g.outputSize.width>2400||g.outputSize.height>2400))throw Error('Dimensioni preview non valide');
 for(const n of s.nodes){const p=g.inputs[n.id];if(!plain(p)||Object.keys(p).some(k=>!ports(n).includes(k))||!ports(n).every(k=>Object.hasOwn(p,k)))throw Error('Porte del nodo non valide');
  for(const k of ports(n))if(!(image(p[k])||((k==='mask'||n.type==='maskCombine')&&masks.has(p[k]))))throw Error('Collegamento non valido: '+k);
 }
 const visiting=new Set(),done=new Set();
 function visit(id){if(!ids.has(id)||done.has(id))return;if(visiting.has(id))throw Error('Il collegamento creerebbe un ciclo');visiting.add(id);for(const r of Object.values(g.inputs[id]))visit(r);visiting.delete(id);done.add(id);}
 for(const id of ids)visit(id);
 for(const [id,p]of Object.entries(g.positions)){if(!(ids.has(id)||masks.has(id)||id===SOURCE||id===OUTPUT)||!plain(p)||!['x','y'].every(k=>Number.isFinite(p[k])&&p[k]>=0&&p[k]<=12000))throw Error('Posizione nodo non valida');}
}
export function connect(s,target,port,source){
 const g=ensureGraph(s),old=target===OUTPUT?g.output:g.inputs[target]?.[port];
 if(target!==OUTPUT&&(!g.inputs[target]||!ports(s.nodes.find(n=>n.id===target)).includes(port)))throw Error('Porta non valida');
 if(target===OUTPUT)g.output=source;else g.inputs[target][port]=source;
 try{validateGraph(s);}catch(e){if(target===OUTPUT)g.output=old;else g.inputs[target][port]=old;throw e;}
 if(port==='mask'){const n=s.nodes.find(n=>n.id===target);n.maskRef=source?.startsWith('mask:')?source.slice(5):null;}
}
export function appendNode(s,n){const g=ensureGraph(s);s.nodes.push(n);g.inputs[n.id]=Object.fromEntries(ports(n).map(k=>[k,k==='a'?g.output:k==='b'?SOURCE:null]));g.output=n.id;}
/** Insert on the selected image path, leaving mask branches attached to their original source. */
export function insertNode(s,n,selected=null){
 const g=ensureGraph(s),index=s.nodes.findIndex(x=>x.id===selected),after=index>=0||selected===SOURCE?selected:null;
 // Freeze default positions before changing the display order.
 const ids=[SOURCE,...s.nodes.map(x=>x.id),OUTPUT,...s.masks.map(m=>maskId(m.id))];
 ids.forEach((id,i)=>g.positions[id]??={x:40+(i%5)*260,y:40+Math.floor(i/5)*260});
 if(after){for(const p of Object.values(g.inputs))for(const key of ['a','b'])if(p[key]===after)p[key]=n.id;if(g.output===after)g.output=n.id;}
 s.nodes.splice(after?index+1:s.nodes.length,0,n);g.inputs[n.id]=Object.fromEntries(ports(n).map(k=>[k,k==='a'?after:null]));
 const origin=after?g.positions[after]:{x:g.positions[SOURCE].x,y:g.positions[SOURCE].y};let p={x:Math.min(12000,origin.x+(after?260:0)),y:origin.y};
 while(Object.entries(g.positions).some(([id,q])=>{const size=id===OUTPUT?(g.outputSize||{width:520,height:500}):{width:200,height:210};return p.x<q.x+size.width+20&&p.x+220>q.x&&p.y<q.y+size.height+20&&p.y+230>q.y;})&&p.y<11750)p.y+=250;
 g.positions[n.id]=p;
}
export function removeNode(s,id){const g=ensureGraph(s),fallback=g.inputs[id].a??null;for(const p of Object.values(g.inputs))for(const k of Object.keys(p))if(p[k]===id)p[k]=k==='mask'?null:fallback;if(g.output===id)g.output=fallback;delete g.inputs[id];delete g.positions[id];s.nodes=s.nodes.filter(n=>n.id!==id);}
export function isChain(s){let previous=SOURCE;for(const n of s.nodes){const p=s.graph.inputs[n.id];if(ports(n).includes('b')||p.a!==previous||(p.mask&&!p.mask.startsWith('mask:')))return false;previous=n.id;}return s.graph.output===previous;}
export function rewireChain(s){let previous=SOURCE;for(const n of s.nodes){s.graph.inputs[n.id].a=previous;previous=n.id;}s.graph.output=previous;}
export function imageMask(data,w,h){const values=new Uint8ClampedArray(w*h);for(let i=0;i<values.length;i++){const j=i*4;values[i]=(.2126*data[j]+.7152*data[j+1]+.0722*data[j+2])*data[j+3]/255;}return{width:w,height:h,data:values};}
export function arrangeGraph(s,getSize){
 const g=ensureGraph(s),depths=new Map([[SOURCE,0],...s.masks.map(m=>[maskId(m.id),0])]);
 function depth(id){if(id===null)return-1;if(depths.has(id))return depths.get(id);const refs=Object.values(g.inputs[id]);const d=refs.length?1+Math.max(0,...refs.map(depth)):0;depths.set(id,d);return d;}
 for(const n of s.nodes)depth(n.id);depths.set(OUTPUT,1+Math.max(0,...depths.values()));
 const layers=[];for(const [id,d]of depths)(layers[d]??=[]).push(id);
 const incoming=id=>id===OUTPUT?[g.output]:Object.values(g.inputs[id]||{}).filter(Boolean);
 const successors=id=>[...depths.keys()].filter(k=>incoming(k).includes(id));
 const order=id=>{const col=layers[depths.get(id)];return col?.indexOf(id)??0;};
 // Alternating barycentre sweeps group related branches and reduce crossings.
 for(let pass=0;pass<4;pass++){for(const [reverse,columns] of [[false,layers.slice(1)],[true,layers.slice(0,-1).reverse()]])for(const col of columns){if(!col)continue;const score=id=>{const refs=(reverse?successors(id):incoming(id)).filter(x=>depths.has(x));return refs.length?refs.reduce((sum,r)=>sum+order(r),0)/refs.length:order(id);};const scores=new Map(col.map(id=>[id,score(id)]));col.sort((a,b)=>scores.get(a)-scores.get(b));}}
 const size=id=>getSize?getSize(id):id===OUTPUT?(g.outputSize||{width:520,height:500}):{width:200,height:210};
 const heights=layers.map(col=>(col||[]).reduce((h,id)=>h+size(id).height+60,0)-60),maxHeight=Math.max(...heights);
 let x=40;layers.forEach((col,i)=>{if(!col)return;let y=40+(maxHeight-heights[i])/2;for(const id of col){g.positions[id]={x,y};y+=size(id).height+60;}x+=Math.max(...col.map(id=>size(id).width))+100;});
}
/** Move an existing processing node onto one wire, atomically. */
export function insertOnWire(s,id,target,port){
 const g=ensureGraph(s),saved=structuredClone(g),input=g.inputs[id];
 if(!input||!Object.hasOwn(input,'a')||target===id)throw Error('Scegli un collegamento esterno al nodo');
 const source=target===OUTPUT?g.output:g.inputs[target]?.[port];
 if(source===id||source===undefined||source?.startsWith('mask:'))throw Error('Il nodo richiede un collegamento immagine');
 try{for(const [other,p]of Object.entries(g.inputs))if(other!==id)for(const k of ['a','b'])if(p[k]===id)p[k]=input.a;if(g.output===id)g.output=input.a;
  input.a=source;if(target===OUTPUT)g.output=id;else g.inputs[target][port]=id;validateGraph(s);
 }catch(e){s.graph=saved;throw e;}
}
