import test from 'node:test';
import assert from 'node:assert/strict';
import {neededFonts,prepareFonts,canvasFamily,googleFamilies,fontRequest} from '../src/google-fonts.js';
import {localKey} from '../src/local-fonts.js';
import {existsSync} from 'node:fs';
test('All bundled faces and weights are local and licensed',()=>{
 assert.equal(googleFamilies.length,11);
 for(const family of googleFamilies)for(const weight of ['normal','bold']){
  const file=fontRequest(family,weight);
  assert(file.startsWith('fonts/')&&existsSync(new URL('../'+file,import.meta.url)));
  const license=family==='Roboto Slab'?'LICENSE.txt':'OFL.txt';
  assert(existsSync(new URL(license,new URL('../'+file,import.meta.url))));
 }
});
test('Saved local identity cannot trigger enumeration, fallback or network',async()=>{
 const face={family:'Sample',style:'Bold',postscriptName:'Sample-Bold'};
 const params={family:'Local fonts',localFace:face};
 const fonts=neededFonts({nodes:[{type:'text',params}]});
 assert(fonts.has(localKey(face)));
 assert.throws(()=>localKey({}),/Invalid/);
 assert.throws(()=>canvasFamily(params),/Local font unavailable/);
 await assert.rejects(prepareFonts(fonts),/Local font unavailable/);
});
