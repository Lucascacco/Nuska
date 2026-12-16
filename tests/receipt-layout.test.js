import test from 'node:test';
import assert from 'node:assert/strict';
import {receiptFields,receiptEdge,receiptGeometry} from '../src/receipt-layout.js';
import {checkParams} from '../src/composition.js';
const p=Object.fromEntries(Object.entries(receiptFields).map(([k,v])=>[k,v[1]]));
test('receipt fits every canvas and leaves space for print and type',()=>{
 for(const [w,h] of [[3840,2901],[900,680],[2,1],[1,30],[16000,220],[220,16000]]){
  const g=receiptGeometry(w,h,p);
  assert.ok(g.left>=0&&g.top>=0&&g.left+g.paperW<=w&&g.top+g.paperH<=h);
  assert.ok(g.innerW>0&&g.innerTop<g.innerBottom);
  const bare=receiptGeometry(w,h,{...p,header:'Nascondi',footerText:' '});
  assert.ok(bare.innerTop<g.innerTop&&bare.innerBottom>g.innerBottom);
 }
});
test('torn edge is repeatable and isolated from straight cut',()=>{
 const edge=q=>receiptEdge(q,20,200,100,4);
 assert.deepEqual(edge(p),edge({...p}));assert.notDeepEqual(edge(p),edge({...p,seed:43}));
 assert.ok(edge(p).every(([x,y])=>x>=20&&x<=120&&y>=196&&y<=200));
 assert.deepEqual(edge({...p,edge:'Dritto'}),edge({...p,tear:0}));
});
test('receipt text, toggles, cut and paper controls validate',()=>{
 const valid=params=>checkParams({type:'receiptLayout',params});
 assert.doesNotThrow(()=>valid({...p,headerText:'Una prova\n42',footerText:'','background':'#012345'}));
 for(const changes of [{width:0},{seed:-1},{header:true},{footerText:'x'.repeat(2001)},{background:'orange'}])assert.throws(()=>valid({...p,...changes}));
});
