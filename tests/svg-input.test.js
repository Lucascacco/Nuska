import {svgSize} from '../src/svg-input.js';
import test from 'node:test';
import assert from 'node:assert/strict';
test('Static SVG raster size respects intrinsic dimensions and limits',()=>{
 assert.deepEqual(svgSize(null,null,'-10 20 512 256'),[512,256]);
 assert.deepEqual(svgSize('2in',null,'0,0,4,3'),[192,144]);
 assert.deepEqual(svgSize(null,'200px','0 0 3 2'),[300,200]);
 for(const args of [[null,null,null],['0','1'],['16385','1'],['10000','8001'],[null,null,'0 0 1 Infinity']])assert.throws(()=>svgSize(...args));
});
