import test from 'node:test';
import assert from 'node:assert/strict';
import {printRisograph} from '../src/risograph.js';
import {applyEffects,validateSettings} from '../src/engine.js';
const w=156,h=119;
const source=Uint8ClampedArray.from({length:w*h*4},(_,i)=>i%4===3?(i%19?255:105):(i*9)%256);
const e={type:'risoPlates',enabled:true,amount:100,params:{}};
const render=(params={},amount=100)=>printRisograph(source,w,h,{...e,amount,params});
test('ink plates work in the engine, validate colors, persist and retain alpha',()=>{
 const fx=validateSettings({effects:[e]}).effects[0];
 assert.deepEqual(validateSettings({effects:JSON.parse(JSON.stringify([fx]))}).effects[0],fx);
 assert.deepEqual(applyEffects(source,w,h,[fx]),render());
 assert.notDeepEqual(render({warmColor:'#c7444c'}),render());
 assert.notDeepEqual(render({seed:43}),render());
 assert.deepEqual(render({},0),source);
 assert.throws(()=>validateSettings({effects:[{...e,params:{warmColor:'red'}}]}),/Invalid color/);
 for(let i=3;i<source.length;i+=4)assert.equal(rendered[i],source[i]);
});
const rendered=render();
test('switching inks off leaves paper; registered and shifted plates differ',()=>{
 const paper=render({warm:0,mid:0,shadows:0,grain:0});
 assert.deepEqual([...paper.slice(0,3)],[243,234,212]);
 assert.notDeepEqual(render({warm:0}),rendered);
 assert.notDeepEqual(render({registration:0}),render({registration:2}));
 assert.deepEqual(render(),rendered);
});

test('porous texture is opt-in, deterministic and coupled to grain',()=>{
 const porosa=render({texture:'Porous'});
 assert.deepEqual(render({texture:'Regular'}),rendered);
 assert.notDeepEqual(porosa,rendered);
 assert.deepEqual(porosa,render({texture:'Porous'}));
 assert.deepEqual(render({texture:'Porous',grain:0}),render({grain:0}));
 for(let i=3;i<source.length;i+=4)assert.equal(porosa[i],source[i]);
});

test('solo views keep the same plate geometry as composite and are opt-in',()=>{
 const opt={texture:'Porous',registration:1.5};
 assert.deepEqual(render({...opt,plateView:'Composite'}),render(opt));
 for(const [plateView,disabled] of [['Only shadows',{warm:0,mid:0}],['Only warm tones',{shadows:0,mid:0}],['Midtones only',{shadows:0,warm:0}]]){
  assert.deepEqual(render({...opt,plateView}),render({...opt,...disabled}));
  assert.notDeepEqual(render({...opt,plateView}),render(opt));
 }
});
