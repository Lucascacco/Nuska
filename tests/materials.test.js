import {studioCatalog} from '../src/experimental.js';
import {graphicCatalog} from '../src/graphic-filters.js';
import {advancedCatalog} from '../src/advanced.js';
import {test} from 'node:test';import assert from 'node:assert/strict';import {effectCatalog,blendFrames,blendModes} from '../src/materials.js';import {applyEffects,processFrame,validateSettings,defaults} from '../src/engine.js';import {makeProject,parseProject} from '../src/project.js';
const w=36,h=32,src=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;src.set([x*7,y*8,(x+y)*3,x%3?255:0],i);}
for(const type of Object.keys(effectCatalog).filter(type=>!studioCatalog[type]&&!advancedCatalog[type]&&!graphicCatalog[type]))test(type+' material: deterministic, nonmutating, alpha intact, bypass',()=>{const before=src.slice(),e={type,amount:70,enabled:true},a=applyEffects(src,w,h,[e]);assert.notDeepEqual(a,src);assert.deepEqual(a,applyEffects(src,w,h,[e]));assert.deepEqual(src,before);for(let i=3;i<a.length;i+=4)assert.equal(a[i],src[i]);assert.deepEqual(applyEffects(src,w,h,[{...e,opacity:0}]),src);});
test('continuous mode with neutral adjustments preserves original',()=>assert.deepEqual(processFrame(src,w,h,{...defaults,algorithm:'none',contrast:0}),src));
test('blend modes, opacity endpoints and tonal masks',()=>{const b=new Uint8ClampedArray([0,0,0,90,255,255,255,180]),f=new Uint8ClampedArray([100,150,200,255,100,150,200,255]);for(const mode of blendModes){assert.deepEqual(blendFrames(b,f,0,mode),b);assert.equal(blendFrames(b,f,80,mode)[3],222);}assert.deepEqual([...blendFrames(b,f,100,'normal','lights').slice(0,4)],[0,0,0,90]);assert.deepEqual([...blendFrames(b,f,100,'normal','shadows').slice(4)],[255,255,255,180]);assert.deepEqual([...blendFrames(b,f,100,'normal').slice(0,3)],[100,150,200]);});
test('all new settings migrate legacy defaults',()=>{const s=validateSettings({algorithm:'floyd'});assert.deepEqual(s.overlays,[]);const e=validateSettings({...defaults,effects:[{type:'paper',amount:50,enabled:true}]}).effects[0];assert.equal(e.opacity,100);assert.equal(e.stage,'post');assert.equal(e.mask,'all');assert.equal(e.blend,'normal');});
test('project roundtrip includes source, effects and composition',()=>{const s={...defaults,algorithm:'none',effects:[{type:'glass',amount:45,enabled:true,stage:'pre'}],overlays:[{kind:'text',text:'Hello',x:10,y:30,size:10,rotation:0,opacity:100,color:'#aabbcc',enabled:true}]};const d=parseProject(makeProject('Test','data:image/png;base64,AAAA',s));assert.equal(d.settings.overlays[0].text,'Hello');assert.equal(d.settings.effects[0].stage,'pre');assert.equal(d.image,'data:image/png;base64,AAAA');});
test('projects reject external sources and invalid state',()=>{assert.throws(()=>parseProject('{bad}'));assert.throws(()=>parseProject(JSON.stringify({format:'dither-studio',version:2,name:'X',image:'https://example.com/image.png',settings:defaults})));for(const s of [{effects:[{type:'paper',amount:40,enabled:true,blend:'bad'}]},{effects:[{type:'paper',amount:40,enabled:true,opacity:200}]},{overlays:[{kind:'evil'}]}])assert.throws(()=>validateSettings(s));});

test('film profiles preserve classic grain and give repeatable static and moving frames',async()=>{
 const {filmProfiles,filmParams}=await import('../src/film-grain.js');
 const base={type:'grain',amount:65,enabled:true};
 const frame=(params,time)=>applyEffects(src,w,h,[{...base,params}],42,1,{time});
 assert.deepEqual(frame({profile:'Classica'},1),applyEffects(src,w,h,[base]));
 const distinct=new Set();
 for(const profile of Object.keys(filmProfiles)){
  const params=filmParams(profile),a=frame(params,0);distinct.add(Buffer.from(a).toString('base64'));
  assert.deepEqual(frame(params,1),a);
  params.motion='Per fotogramma';assert.notDeepEqual(frame(params,.04),a);assert.deepEqual(frame(params,.04),frame(params,.04));
 }
 assert.deepEqual(Object.keys(filmProfiles).sort(),[
  'Argento fine','Bianco e nero 400','Bianco e nero tirato','Colore 400','Colore 50','Colore 800'
 ]);
 assert.equal(distinct.size,Object.keys(filmProfiles).length);
});
