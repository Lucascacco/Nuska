import test from 'node:test';
import assert from 'node:assert/strict';
import {canvasFamily,fontRequest,neededFonts} from '../src/google-fonts.js';
test('Text only requests allowlisted families and weights, never content',()=>{
 const params={text:'private',family:'Space Grotesk',weight:'bold'};
 const n={type:'text',params};
 assert.deepEqual([...neededFonts({nodes:[n,{settings:{nodes:[n]}}]}).keys()],['fonts/spacegrotesk/SpaceGrotesk[wght].ttf']);
 assert.equal(neededFonts({nodes:[{...n,enabled:false},{type:'text',params:{family:'serif'}}]}).size,0);
 assert.throws(()=>fontRequest('Space Grotesk&text=x','bold'));
 assert.throws(()=>canvasFamily(params),/unavailable/);
 assert.equal(canvasFamily({family:'monospace'}),'monospace');
});
