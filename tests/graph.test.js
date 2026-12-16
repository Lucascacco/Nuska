import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,validateSettings} from '../src/engine.js?v=4.1.0';
import {makeAdjustment,makePattern,nodeBase,migrateFlow} from '../src/flow.js?v=4.1.0';
import {ensureGraph,connect,appendNode,insertNode,insertOnWire,arrangeGraph,removeNode,rewireChain,isChain} from '../src/graph.js?v=4.1.0';
import {renderPipeline} from '../src/pipeline.js?v=4.1.0';
import {newMask} from '../src/masks.js?v=4.1.0';
import {parseProject,makeProject} from '../src/project.js?v=4.1.0';
import {blendFrames,blendModes} from '../src/materials.js?v=4.1.0';
import {studioSpecs} from '../src/experimental.js?v=4.1.0';
let native;try{native=await import(process.env.DITHER_CANVAS_MODULE||'@napi-rs/canvas');}catch{}
if(native)globalThis.OffscreenCanvas=class{constructor(w,h){return native.createCanvas(w,h);}};
const settings=()=>{const s=structuredClone(defaults);s.nodes=[];s.flowVersion=3;ensureGraph(s);return s;};
const mix=()=>({...nodeBase('mix'),mix:50,blend:'normal'});
async function render(s,videoState){const c=native.createCanvas(8,8),cx=c.getContext('2d'),f=cx.createImageData(8,8);for(let i=0;i<f.data.length;i+=4)f.data.set([64,128,192,255],i);cx.putImageData(f,0,0);c.close=()=>{};const out=await renderPipeline({settings:s,size:[8,8],ratio:1,bitmap:c,time:0},videoState);return out.canvas.getContext('2d').getImageData(0,0,8,8).data;}
test('graph migrates ordered projects without changing pixels',{skip:!native},async()=>{const s=migrateFlow(structuredClone(defaults));s.nodes.push(makeAdjustment('tone'));s.nodes[1].params.brightness=20;const before=await render(s);ensureGraph(s);assert.deepEqual(await render(s),before);assert.ok(isChain(s));});
test('normal Mix interpolates A/B, all blend modes use the same endpoints and formula',{skip:!native},async()=>{const s=settings(),a=makeAdjustment('balance'),b=makeAdjustment('tone'),m=mix();a.params.red=20;b.params.brightness=-15;appendNode(s,a);appendNode(s,b);connect(s,b.id,'a','source');appendNode(s,m);connect(s,m.id,'a',a.id);connect(s,m.id,'b',b.id);s.graph.output=a.id;const A=await render(s);s.graph.output=b.id;const B=await render(s);s.graph.output=m.id;for(const mode of blendModes)for(const amount of [0,50,100]){m.blend=mode;m.mix=amount;assert.deepEqual(await render(s),blendFrames(A,B,amount,mode),`${mode} ${amount}`);}m.enabled=false;assert.deepEqual(await render(s),A);});
test('mask library and image-luminance ports modulate Mix relative to A',{skip:!native},async()=>{const s=settings(),b=makeAdjustment('balance'),m=mix();b.params.red=40;appendNode(s,b);appendNode(s,m);connect(s,m.id,'a','source');connect(s,m.id,'b',b.id);m.mix=100;const full=await render(s);s.graph.output='source';const plain=await render(s);s.graph.output=m.id;const mask=newMask('zero');mask.opacity=0;s.masks.push(mask);connect(s,m.id,'mask','mask:zero');assert.deepEqual(await render(s),plain);connect(s,m.id,'mask','source');const partial=await render(s);assert.ok(partial[0]>plain[0]&&partial[0]<full[0]);});
test('disconnected images/output are transparent; disconnected masks apply everywhere',{skip:!native},async()=>{const s=settings(),m=mix();appendNode(s,m);connect(s,m.id,'a',null);connect(s,m.id,'b','source');m.mix=0;assert.equal((await render(s))[3],0);m.mix=100;assert.equal((await render(s))[3],255);connect(s,'output','a',null);assert.ok((await render(s)).every(x=>x===0));});
test('cycles through images and masks, wrong port types and missing references are rejected atomically',()=>{const s=settings(),a=makeAdjustment('tone'),b=mix();appendNode(s,a);appendNode(s,b);const before=structuredClone(s.graph);assert.throws(()=>connect(s,a.id,'a',b.id),/ciclo/);assert.deepEqual(s.graph,before);assert.throws(()=>connect(s,a.id,'mask',b.id),/ciclo/);assert.throws(()=>connect(s,a.id,'a','missing'));s.masks.push(newMask('m'));assert.throws(()=>connect(s,b.id,'b','mask:m'));assert.throws(()=>connect(s,'output','a','mask:m'));assert.throws(()=>validateSettings({...s,graph:{...s.graph,positions:{[a.id]:{x:NaN,y:0}}}}));});
test('layout and stack display order never change branch processing',{skip:!native},async()=>{const s=settings(),a=makePattern('atkinson'),b=makeAdjustment('balance'),m=mix();b.params.blue=30;appendNode(s,a);appendNode(s,b);connect(s,b.id,'a','source');appendNode(s,m);connect(s,m.id,'b',a.id);const before=await render(s);s.nodes.reverse();s.graph.positions[a.id]={x:900,y:600};assert.deepEqual(await render(s),before);assert.equal(isChain(s),false);});
test('remove reconnects image consumers to A and disconnects dependent masks',()=>{const s=settings(),a=makeAdjustment('tone'),b=mix();appendNode(s,a);appendNode(s,b);connect(s,b.id,'mask',a.id);removeNode(s,a.id);assert.equal(s.graph.inputs[b.id].a,'source');assert.equal(s.graph.inputs[b.id].mask,null);assert.doesNotThrow(()=>validateSettings(s));});
test('linear stack reordering rewires only simple chains',()=>{const s=settings();appendNode(s,makePattern('atkinson'));appendNode(s,makeAdjustment('tone'));assert.ok(isChain(s));s.nodes.reverse();rewireChain(s);assert.ok(isChain(s));assert.equal(s.graph.output,s.nodes[1].id);});
test('source insertion rewires image consumers and the empty output',()=>{const s=settings(),a=makeAdjustment('tone');insertNode(s,a,'source');assert.equal(s.graph.inputs[a.id].a,'source');assert.equal(s.graph.output,a.id);const b=makePattern('bayer');insertNode(s,b,'source');assert.equal(s.graph.inputs[a.id].a,b.id);assert.equal(s.graph.inputs[b.id].a,'source');assert.doesNotThrow(()=>validateSettings(s));});
test('wire insertion detaches the old image path and preserves the destination source',()=>{const s=settings(),a=makeAdjustment('tone'),b=makePattern('bayer'),c=makeAdjustment('balance');appendNode(s,a);appendNode(s,b);appendNode(s,c);insertOnWire(s,a.id,'output','a');assert.equal(s.graph.inputs[b.id].a,'source');assert.equal(s.graph.inputs[a.id].a,c.id);assert.equal(s.graph.output,a.id);assert.doesNotThrow(()=>validateSettings(s));});
test('wire insertion rolls back atomically if a mask dependency would create a cycle',()=>{const s=settings(),a=makeAdjustment('tone'),b=makePattern('bayer'),c=makeAdjustment('balance');appendNode(s,a);appendNode(s,b);appendNode(s,c);connect(s,c.id,'mask',a.id);const before=structuredClone(s.graph);assert.throws(()=>insertOnWire(s,a.id,'output','a'),/ciclo/);assert.deepEqual(s.graph,before);});
test('automatic layout is deterministic, non-overlapping and does not touch connections',()=>{const s=settings(),a=makeAdjustment('tone'),b=makePattern('bayer'),c=mix();appendNode(s,a);appendNode(s,b);connect(s,b.id,'a','source');appendNode(s,c);connect(s,c.id,'b',a.id);s.masks.push(newMask('m'));connect(s,c.id,'mask','mask:m');s.graph.outputSize={width:1000,height:1000};const before=structuredClone(s.graph.inputs),output=s.graph.output;arrangeGraph(s);const positions=structuredClone(s.graph.positions);arrangeGraph(s);assert.deepEqual(s.graph.positions,positions);assert.deepEqual(s.graph.inputs,before);assert.equal(s.graph.output,output);const rects=Object.entries(positions).map(([id,p])=>({...p,...(id==='output'?s.graph.outputSize:{width:200,height:210})}));for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){const a=rects[i],b=rects[j];assert.ok(a.x+a.width<=b.x||b.x+b.width<=a.x||a.y+a.height<=b.y||b.y+b.height<=a.y);}assert.doesNotThrow(()=>validateSettings(s));});
test('inserting after selection keeps all image successors and leaves mask branches unchanged',()=>{const s=settings(),a=makeAdjustment('tone'),b=makeAdjustment('balance'),m=mix(),inserted=makePattern('atkinson');appendNode(s,a);appendNode(s,b);appendNode(s,m);connect(s,m.id,'b',a.id);connect(s,m.id,'mask',a.id);insertNode(s,inserted,a.id);assert.deepEqual(s.nodes.map(n=>n.id),[a.id,inserted.id,b.id,m.id]);assert.equal(s.graph.inputs[inserted.id].a,a.id);assert.equal(s.graph.inputs[b.id].a,inserted.id);assert.equal(s.graph.inputs[m.id].b,inserted.id);assert.equal(s.graph.inputs[m.id].mask,a.id);assert.equal(s.graph.output,m.id);assert.doesNotThrow(()=>validateSettings(s));});
test('inserting after output updates output; no selection leaves the new node fully disconnected',{skip:!native},async()=>{const s=settings(),a=makePattern('bayer'),m=mix();insertNode(s,a,null);assert.equal(s.graph.output,'source');assert.equal(s.graph.inputs[a.id].a,null);s.graph.output=a.id;connect(s,a.id,'a','source');insertNode(s,m,a.id);assert.equal(s.graph.output,m.id);assert.equal(s.graph.inputs[m.id].b,null);const before=await render(s),n=makeAdjustment('tone');n.params.brightness=100;insertNode(s,n,null);assert.equal(s.graph.output,m.id);assert.equal(s.graph.inputs[n.id].a,null);assert.deepEqual(await render(s),before);});
test('output preview size persists and invalid sizes are rejected',()=>{const s=settings();s.graph.outputSize={width:900,height:720};assert.deepEqual(parseProject(makeProject('Output','data:image/png;base64,AA==',s)).settings.graph.outputSize,s.graph.outputSize);for(const value of [{width:0,height:400},{width:600,height:Infinity},{width:2500,height:400}])assert.throws(()=>validateSettings({...s,graph:{...s.graph,outputSize:value}}));});
test('graph project roundtrip preserves branches, mask, output and free positions',()=>{const s=settings(),a=makeAdjustment('tone'),m=mix();appendNode(s,a);appendNode(s,m);connect(s,m.id,'b','source');s.graph.positions[a.id]={x:123,y:456};s.masks.push(newMask('m'));connect(s,m.id,'mask','mask:m');const doc=parseProject(makeProject('Graph','data:image/png;base64,AA==',s));assert.equal(doc.version,4);assert.deepEqual(doc.settings.graph,s.graph);assert.equal(doc.settings.nodes[1].mix,50);});
test('unreachable temporal branches are not evaluated; shared branches run once',{skip:!native},async()=>{const s=settings(),type=Object.keys(studioSpecs).find(k=>studioSpecs[k].temporal),e={...nodeBase('effect'),effect:{type,amount:50,enabled:true}},m=mix();appendNode(s,e);appendNode(s,m);connect(s,m.id,'b',e.id);const shared=new Map();await render(s,shared);const single=new Map();s.graph.output=e.id;await render(s,single);assert.deepEqual(shared,single);s.graph.output='source';const unused=new Map();await render(s,unused);assert.equal(unused.size,0);});

test('procedural sources, mask arithmetic and transformed alpha layers round-trip', {skip: !native}, async () => {
 const {specs}=await import('../src/composition.js');
 const s=settings();
 function add(type,params={}){
  const node={...nodeBase('composition'),type,params:{...Object.fromEntries(Object.entries(specs[type].fields).map(([key,field])=>[key,field[1]])),...params}};
  appendNode(s,node);return node;
 }
 const white=add('solid'),black=add('solid',{color:'#000000'}),mask=add('maskCombine');
 connect(s,mask.id,'a',white.id);connect(s,mask.id,'b',black.id);
 for(const [op,value] of [['Unione',255],['Intersezione',0],['Sottrazione',255]]){
  mask.params.operation=op;assert.deepEqual([...(await render(s)).slice(0,4)],[value,value,value,255]);
 }
 const shape=add('shape',{color:'#ff0000'}),move=add('transform',{x:25}),over=add('over');
 connect(s,over.id,'a',white.id);connect(s,over.id,'b',move.id);
 const pixels=await render(s);assert.equal(pixels[1],255);assert.ok(pixels.some((x,i)=>i%4===1&&x<200));
 assert.deepEqual(await render(parseProject(makeProject('Layers','data:image/png;base64,AA==',s)).settings),pixels);
 removeNode(s,shape.id);assert.equal(s.graph.inputs[move.id].a,null);
 for(const type of ['text','gradient']){add(type);assert.ok((await render(s)).some(x=>x));}
 const noise=add('noise',{scale:1,channels:'RGB'});
 for(const type of ['Uniforme','Gaussiano','Perlin','Cellulare']){
  noise.params.type=type;noise.params.scale=3;
  const first=await render(s);assert.deepEqual(await render(s),first);
  noise.params.seed++;assert.notDeepEqual(await render(s),first);
 }
});

test('stack sources composite in sequence and keep their editor mode on reload',{skip:!native},async()=>{
 const s=settings(),text={...nodeBase('composition'),layer:true,blend:'normal',type:'text',params:{text:'A',color:'#ff0000',size:90}};
 appendNode(s,text);const pattern=makePattern('bayer');appendNode(s,pattern);
 const before=await render(s);
 s.nodes.reverse();rewireChain(s);const after=await render(s);
 assert.notDeepEqual(before,after);assert.ok(isChain(s));
 const saved=parseProject(makeProject('Stack','data:image/png;base64,AA==',s,'stack'));
 assert.equal(saved.editorMode,'stack');assert.deepEqual(await render(saved.settings),after);
 text.opacity=0;assert.notDeepEqual(await render(s),after);
});
