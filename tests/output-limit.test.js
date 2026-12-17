import test from 'node:test';
import assert from 'node:assert/strict';
import {fits,maximum,outputLimit} from '../src/output-limit.js';
test('Export boundaries and fractional maximum',()=>{
 assert.equal(outputLimit(6000,4000,1),'');
 assert.match(outputLimit(6000,4000,2),/12000 × 8000.*6000 × 4000/);
 assert.equal(outputLimit(3000,2000,2),'');
 assert.equal(outputLimit(1500,1000,4),'');
 assert(!fits(6001,4000));
 assert(fits(16384,60));
 assert(!fits(16385,60));
 for(const [x,y,w,h] of [[4000,4000,4898,4898],[6000,4000,6000,4000],[6001,4000,6000,3999],[60,16385,60,16384],[80000000,1,16384,1]]){
  assert.deepEqual(maximum(x,y),{w,h,factor:Math.max(w,h)/Math.max(x,y)});
  assert(fits(w,h));
 }
});
