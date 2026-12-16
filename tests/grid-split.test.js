import {test} from 'node:test';
import {equal,deepEqual,notDeepEqual,ok,throws} from 'node:assert/strict';
import {validateSettings,applyEffects} from '../src/engine.js';
import {studioDefaults} from '../src/experimental.js';
const w=120,h=80,fixture=()=>{
 const src=new Uint8ClampedArray(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)src.set([x,y,(x+y)%128,255],4*(y*w+x));
 return src;
};
const effect=(params,amount=100)=>validateSettings({effects:[{type:'gridSplit',enabled:true,amount,params}]}).effects[0];
const run=(s,p={},a=100)=>applyEffects(s,w,h,[effect(p,a)]);
const at=(s,x,y)=>Array.from(s.slice((y*w+x)*4,(y*w+x+1)*4));
test('Grid Split is optional and its zero settings are identity',()=>{
 const s=fixture();
 deepEqual(run(s,{},0),s); deepEqual(run(s,{gap:0,offsetX:0,offsetY:0}),s);
 equal(effect({}).params.columns,studioDefaults.gridSplit.columns);
 throws(()=>effect({columns:0})); throws(()=>effect({finish:'bad'})); throws(()=>effect({tint:'red'}));
});
test('Grid offsets are per axis and schemes differ predictably on the same cell',()=>{
 const src=fixture(),p={columns:4,rows:4,offsetX:20,offsetY:25,gap:0};
 const bands=run(src,p),chess=run(src,{...p,order:'A scacchiera'});
 deepEqual(at(bands,45,13),at(src,51,8));
 deepEqual(at(chess,45,13),at(src,39,8));
 deepEqual(run(src,p),bands);
});
test('Transparent gaps cut alpha, colour gaps cover it and partial intensity is premultiplied',()=>{
 const src=fixture(),p={columns:4,rows:4,offsetX:0,offsetY:0,gap:40};
 const color=run(src,{...p,tint:'#712234'});
 const cut=run(src,{...p,finish:'Trasparente'});
 const half=run(src,{...p,finish:'Trasparente'},50);
 deepEqual(at(color,29,10),[113,34,52,255]);
 deepEqual(at(cut,29,10),[0,0,0,0]);
 deepEqual(at(half,29,10),[29,10,39,128]);
 deepEqual(at(cut,15,10),at(src,15,10));
 ok(run(src,{...p,gap:1,finish:'Trasparente'})[4*(10*w+29)+3]<255);
});
test('No hidden RGB bleeds when transparent areas move across a tile',()=>{
 const s=fixture(),t=s.slice();
 for(let y=0;y<h;y++){s.set([255,0,0,0],4*(y*w+11));t.set([0,255,255,0],4*(y*w+11));}
 const p={offsetX:26,offsetY:6,gap:0};
 deepEqual(run(s,p),run(t,p));notDeepEqual(run(s,p),s);
});
