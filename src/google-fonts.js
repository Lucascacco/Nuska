import {localKey,localAlias,localBytes,localError} from './local-fonts.js';
const files={
 "Archivo": {
  "variable": "fonts/archivo/Archivo[wdth,wght].ttf"
 },
 "Bitter": {
  "variable": "fonts/bitter/Bitter[wght].ttf"
 },
 "DM Sans": {
  "variable": "fonts/dmsans/DMSans[opsz,wght].ttf"
 },
 "IBM Plex Mono": {
  "bold": "fonts/ibmplexmono/IBMPlexMono-Bold.ttf",
  "normal": "fonts/ibmplexmono/IBMPlexMono-Regular.ttf"
 },
 "Inconsolata": {
  "variable": "fonts/inconsolata/Inconsolata[wdth,wght].ttf"
 },
 "Lora": {
  "variable": "fonts/lora/Lora[wght].ttf"
 },
 "Oswald": {
  "variable": "fonts/oswald/Oswald[wght].ttf"
 },
 "Roboto Slab": {
  "variable": "fonts/robotoslab/RobotoSlab[wght].ttf"
 },
 "Space Grotesk": {
  "variable": "fonts/spacegrotesk/SpaceGrotesk[wght].ttf"
 },
 "Space Mono": {
  "bold": "fonts/spacemono/SpaceMono-Bold.ttf",
  "normal": "fonts/spacemono/SpaceMono-Regular.ttf"
 },
 "Work Sans": {
  "variable": "fonts/worksans/WorkSans[wght].ttf"
 }
};
export const googleFamilies=Object.keys(files);
export function fontRequest(family,weight){
 if(!googleFamilies.includes(family)||!['normal','bold'].includes(weight))throw Error('Unsupported font');
 const f=files[family];
 return f.variable||f[weight];
}
export function neededFonts(settings,result=new Map()){
 for(const node of settings?.nodes||[]){
  if(node.enabled===false)continue;
  const p=node.params;
  if(node.type==='text'&&googleFamilies.includes(p?.family)){
   const key=fontRequest(p.family,p.weight);
   result.set(key,{family:p.family,weight:files[p.family].variable?'400 700':p.weight});
  }
  if(node.type==='text'&&p?.family==='Local fonts'){
   const key=localKey(p.localFace);
   result.set(key,{family:localAlias(key),weight:'normal',local:true});
  }
  if(node.settings)neededFonts(node.settings,result);
 }
 return result;
}
const cache=new Map(),installed=new Set();
function unavailable(name){return Error(name+' unavailable. Check the extracted fonts folder or select a system font.')}
async function readBundled(key,family){
 const r=await fetch(new URL('../'+key,import.meta.url),{mode:'same-origin',redirect:'error'});
 if(!r.ok)throw unavailable(family);
 return r.arrayBuffer();
}
export async function prepareFonts(requests){
 return Promise.all([...requests].map(async ([key,{family,weight,local}])=>{
  if(local){
   try{return {key,family,weight,bytes:await localBytes(key)}}catch{throw localError()}
  }
  if(!cache.has(key))cache.set(key,readBundled(key,family).catch(()=>{cache.delete(key);throw unavailable(family)}));
  return {key,family,weight,bytes:await cache.get(key)};
 }));
}
export async function installFonts(fonts=[]){
 for(const {key,family,weight,bytes} of fonts){
  if(installed.has(key))continue;
  try{
   self.fonts.add(await new FontFace('Nuska '+family,bytes,{weight}).load());
   installed.add(key);
  }catch{throw key.startsWith('local:')?localError():unavailable(family)}
 }
}
export function canvasFamily(p){
 if(p.family==='Local fonts'){
  const key=localKey(p.localFace);
  if(!installed.has(key))throw localError();
  return '"Nuska '+localAlias(key)+'"';
 }
 if(!googleFamilies.includes(p.family))return p.family??'sans-serif';
 if(!installed.has(fontRequest(p.family,p.weight)))throw unavailable(p.family);
 return '"Nuska '+p.family+'"';
}
