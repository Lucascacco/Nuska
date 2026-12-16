import test from 'node:test';import assert from 'node:assert/strict';
import {validateSettings,applyEffects} from '../src/engine.js';
import {surfaceSpecs,surfaceFrame} from '../src/surface-effects.js';
const w=40,h=32,src=Uint8ClampedArray.from({length:w*h*4},(_,i)=>i%4===3?255:(i*19)%256);
for(const type of Object.keys(surfaceSpecs))test(type+' integrates, roundtrips, deterministic, independent intensity/opacity',()=>{
 const e=validateSettings({effects:[{type,amount:80,enabled:true}]}).effects[0],before=src.slice(),out=applyEffects(src,w,h,[e]);assert.deepEqual(src,before);assert.notDeepEqual(out,src);assert.deepEqual(out,applyEffects(src,w,h,[e]));assert.deepEqual(applyEffects(src,w,h,[{...e,amount:0}]),src);assert.deepEqual(applyEffects(src,w,h,[{...e,opacity:0}]),src);assert.notDeepEqual(applyEffects(src,w,h,[{...e,amount:20}]),applyEffects(src,w,h,[{...e,opacity:25}]));assert.deepEqual(validateSettings(JSON.parse(JSON.stringify({effects:[e]}))).effects[0],e);
});
test('Gaussian is symmetric and preserves constant color',()=>{
 const w=65,h=1,s=new Uint8ClampedArray(w*4);for(let x=0;x<w;x++)s[x*4+3]=255;s[32*4]=255;const o=surfaceFrame(s,w,h,{type:'gaussianSoft',amount:100,params:{radius:300}});for(let x=0;x<32;x++)assert.equal(o[x*4],o[(64-x)*4]);
 const flat=Uint8ClampedArray.from({length:25*25*4},(_,i)=>[90,120,160,255][i%4]);assert.deepEqual(surfaceFrame(flat,25,25,{type:'gaussianSoft',amount:100,params:{radius:5}}),flat);
});
test('hidden transparent RGB does not contaminate any surface sampler',()=>{
 const a=src.slice(),b=src.slice();for(let y=0;y<h;y++)for(let x=0;x<w/2;x++){let i=(y*w+x)*4;a.set([255,0,0,0],i);b.set([0,255,255,0],i);}
 for(const type of Object.keys(surfaceSpecs))assert.deepEqual(surfaceFrame(a,w,h,{type,amount:100}),surfaceFrame(b,w,h,{type,amount:100}));
});
test('paper and scan seed change geometry; amount zero is exact even with transparent RGB',()=>{
 for(const type of ['paperSurface','scanSmear','textureSoft']){assert.notDeepEqual(surfaceFrame(src,w,h,{type,amount:100,params:{seed:1}}),surfaceFrame(src,w,h,{type,amount:100,params:{seed:2}}));assert.deepEqual(surfaceFrame(src,w,h,{type,amount:0}),src);}
});
test('scan line slip is opt-in, deterministic, and leaves distant image areas intact',()=>{
 const e={type:'scanSmear',amount:100,params:{position:50,width:24,seed:42}};
 const classic=surfaceFrame(src,w,h,e),slip=params=>surfaceFrame(src,w,h,{...e,params:{...e.params,profile:'A scatti',...params}});
 assert.deepEqual(classic,surfaceFrame(src,w,h,{...e,params:{...e.params,profile:'Morbido'}}));
 assert.deepEqual(slip(),slip());
 assert.notDeepEqual(slip(),classic);
 assert.notDeepEqual(slip(),slip({seed:43}));
 const horizontal=slip(),vertical=slip({angle:90});
 assert.deepEqual(horizontal.subarray(0,4),src.subarray(0,4));
 assert.deepEqual(vertical.subarray(0,w*4),src.subarray(0,w*4));
 assert.notDeepEqual(vertical,horizontal);
 assert.deepEqual(slip({distance:0}),src);
});

test('faded toner changes density with amount and seed without changing alpha',()=>{
 const frame=(amount,seed)=>surfaceFrame(src,w,h,{type:'fadedToner',amount,params:{seed}});
 const a=frame(100,42),b=frame(100,43);
 assert.notDeepEqual(a,b);assert.notDeepEqual(a,frame(50,42));assert.deepEqual(frame(0,42),src);
 const transparent=src.slice();for(let i=3;i<transparent.length;i+=4)transparent[i]=i%255;
 const result=surfaceFrame(transparent,w,h,{type:'fadedToner',amount:100});
 for(let i=3;i<result.length;i+=4)assert.equal(result[i],transparent[i]);
});

test('fine paper is deterministic, can preserve exact alpha and is opt-in',()=>{
 const e={type:'paperSurface',amount:100,params:{warp:0,grain:78,seed:42}};
 const a=src.slice();for(let i=3;i<a.length;i+=4)a[i]=(i*7)%256;
 const render=params=>surfaceFrame(a,w,h,{...e,params:{...e.params,...params}});
 assert.deepEqual(render({profile:'Ondulata'}),render({}));
 const fine=render({profile:'Carta fine'});
 assert.deepEqual(fine,render({profile:'Carta fine'}));assert.notDeepEqual(fine,render({profile:'Carta fine',seed:43}));
 assert.notDeepEqual(fine,render({}));assert.deepEqual(surfaceFrame(a,w,h,{...e,amount:0,params:{profile:'Carta fine'}}),a);
 for(let i=3;i<a.length;i+=4)assert.equal(fine[i],a[i]);
});

test('toner colors default to the original recipe and accept editable validated hex',()=>{
 const make=params=>validateSettings({effects:[{type:'fadedToner',amount:100,enabled:true,params}]}).effects[0];
 const base=make({}),explicit=make({paperColor:'#EDE6D4',inkColor:'#323E41'}),custom=make({paperColor:'#faf6f1',inkColor:'#2d3e4e'});
 assert.deepEqual(explicit,base);
 assert.notDeepEqual(applyEffects(src,w,h,[base]),applyEffects(src,w,h,[custom]));
 assert.deepEqual(make(JSON.parse(JSON.stringify(custom.params))),custom);
 assert.throws(()=>make({inkColor:'red'}),/Colore non valido/);
});

test('vellum retains the original alpha and separates color, contact and diffusion',()=>{
 const s=src.slice(); for(let i=3;i<s.length;i+=4)s[i]=i%255;
 const render=params=>surfaceFrame(s,w,h,{type:'vellum',amount:100,params});
 const base=render({});
 assert.equal(base.filter((_,i)=>i%4===3).join(),s.filter((_,i)=>i%4===3).join());
 assert.notDeepEqual(base,render({color:'#dddfe8'}));
 assert.notDeepEqual(render({radius:2,contact:100}),render({radius:2,contact:0}));
 assert.notDeepEqual(base,render({radius:0}));
});
