import {test} from 'node:test';import assert from 'node:assert/strict';import {asciiDefaults,validateAscii,splitCharset,asciiGrid,toneIndex,renderAscii} from '../src/ascii.js';import {defaults,validateSettings} from '../src/engine.js';import {makeProject,parseProject} from '../src/project.js';
test('charset handles graphemes and preserves spaces',()=>{assert.deepEqual(splitCharset(' A😀'),[' ','A','😀']);assert.equal(splitCharset('e\u0301').length,1);});
test('tonal endpoints and inversion',()=>{assert.equal(toneIndex(0,10),9);assert.equal(toneIndex(1,10),0);assert.equal(toneIndex(1,10,true),9);assert.equal(toneIndex(.4,1),0);});
test('grid preserves target aspect with character cell proportions',()=>{const g=asciiGrid(1200,1400,{columns:100,aspect:1.7});assert.equal(g.columns,100);assert.equal(g.rows,69);assert.throws(()=>asciiGrid(1,900,{columns:400,aspect:.5}),/troppo densa/);});
test('legacy settings receive independent ASCII defaults',()=>{const a=validateSettings({algorithm:'bayer'}),b=validateSettings({algorithm:'floyd'});a.ascii.entries[0].value='X';assert.notEqual(a.ascii.entries[0].value,b.ascii.entries[0].value);});
test('rejects invalid charset, external stamp URLs and bad parameters',()=>{for(const a of [{entries:[]},{entries:[{kind:'char',value:'AB'}]},{entries:[{kind:'char',value:'\n'}]},{entries:[{kind:'shape',value:'wrong'}]},{entries:[{kind:'image',value:'https://example.com/x.png'}]},{columns:0},{size:Infinity}])assert.throws(()=>validateAscii(a));});
test('mixed symbols survive preset and project roundtrip',()=>{const s={...defaults,algorithm:'ascii',ascii:{...asciiDefaults,entries:[{kind:'char',value:' '},{kind:'shape',value:'circle'},{kind:'image',value:'data:image/png;base64,AAAA'}]}};const d=parseProject(makeProject('ASCII','data:image/png;base64,AAAA',s));assert.deepEqual(d.settings.ascii.entries,s.ascii.entries);});
let native;try{native=await import(process.env.DITHER_CANVAS_MODULE||'@napi-rs/canvas');}catch{}
test('Canvas ASCII: characters, forms, image stamps, transparency and 2x export',{skip:!native},async()=>{
 const {createCanvas,loadImage}=native;globalThis.OffscreenCanvas=class{constructor(w,h){return createCanvas(w,h);}};globalThis.createImageBitmap=async blob=>{const image=await loadImage(Buffer.from(await blob.arrayBuffer()));image.close=()=>{};return image;};
 const source=createCanvas(160,120),ctx=source.getContext('2d');ctx.fillStyle='#eee';ctx.fillRect(0,0,160,120);
 const stamp=createCanvas(32,32),sc=stamp.getContext('2d');sc.fillStyle='red';sc.fillRect(8,8,16,16);const stampURL=stamp.toDataURL('image/png');
 for(const entry of [{kind:'char',value:'@'},{kind:'shape',value:'star'},{kind:'image',value:stampURL}]){
 const c=createCanvas(160,120),target=c.getContext('2d');const s={...defaults,algorithm:'ascii',ascii:{...asciiDefaults,columns:16,transparent:true,colorMode:'original',entries:[entry]}};
 const meta=await renderAscii(source,target,s),d=target.getImageData(0,0,160,120).data;assert.ok(d.some((v,i)=>i%4===3&&v>0));assert.ok(d.some((v,i)=>i%4===3&&v===0));assert.equal(meta.columns,16);assert.equal(meta.hasSymbols,entry.kind!=='char');
 const big=createCanvas(320,240),b=await renderAscii(source,big.getContext('2d'),s);assert.equal(b.columns,meta.columns);assert.equal(b.rows,meta.rows);assert.equal(b.text,meta.text);
 }
 const white=createCanvas(100,100);white.getContext('2d').fillStyle='white';white.getContext('2d').fillRect(0,0,100,100);const s={...defaults,ascii:{...asciiDefaults,entries:[{kind:'char',value:' '},{kind:'char',value:'@'}]}};let a=await renderAscii(white,white.getContext('2d'),s);assert.ok(a.text.includes('@'));
});
