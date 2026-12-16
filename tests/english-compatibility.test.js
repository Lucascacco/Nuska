import test from 'node:test';
import assert from 'node:assert/strict';
import {validateSettings} from '../src/engine.js';
import {specs,checkParams} from '../src/composition.js';

test('Italian film and tape options open with English labels',()=>{
  const effects=[
    {type:'grain',enabled:true,amount:50,params:{profile:'Argento fine',motion:'Per fotogramma'}},
    {type:'damagedVHS',enabled:true,amount:80,params:{profile:'Nastro consumato'}}
  ];
  const [film,tape]=validateSettings({effects}).effects;
  assert.equal(film.params.profile,'Silver');
  assert.equal(film.params.motion,'Per frame');
  assert.equal(tape.params.profile,'Worn tape');
  assert.equal(effects[0].params.profile,'Argento fine');
});

test('legacy composition choices migrate without translating user text',()=>{
  for(const [type,key,oldValue,newValue] of [
    ['shape','shape','Cerchio','Circle'],['gradient','shape','Radiale','Radial'],
    ['noise','type','Gaussiano','Gaussian'],['receiptLayout','edge','Strappato','Torn'],
    ['maskCombine','operation','Intersezione','Intersection']
  ]){
    const params=Object.fromEntries(Object.entries(specs[type].fields).map(([k,v])=>[k,v[1]]));
    params[key]=oldValue;
    if(type==='receiptLayout')params.headerText='Cerchio';
    checkParams({type,params});
    assert.equal(params[key],newValue);
    if(type==='receiptLayout')assert.equal(params.headerText,'Cerchio');
  }
});
