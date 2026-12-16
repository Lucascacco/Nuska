import {defaults} from './engine.js?v=4.1.1';
export const adjustmentSpecs={
 tone:{name:'Luminosità / Contrasto',params:{brightness:[0,-100,100],contrast:[0,-100,100]}},
 curves:{name:'Curve',params:{black:[0,0,255],shadows:[64,0,255],midtones:[128,0,255],highlights:[192,0,255],white:[255,0,255]}},
 saturation:{name:'Saturazione',params:{saturation:[0,-100,100]}},
 balance:{name:'Bilanciamento colore',params:{red:[0,-100,100],green:[0,-100,100],blue:[0,-100,100]}},
 exposure:{name:'Esposizione',params:{exposure:[0,-4,4,.1],gamma:[1,.2,3,.05]}}
};
export const patternKeys=['printSoftness','paperColor','inkColors','motionX','motionY','revealSpeed','levels','algorithm','dot','scale','contrast','brightness','gamma','intensity','mode','palette','seed','angle','cell','shapeSize','spacing','wave','bands','ascii'];
let serial=0;
export const newId=()=>`n${Date.now().toString(36)}-${serial++}`;
export function nodeBase(kind){return{id:newId(),kind,enabled:true,opacity:100,maskRef:null};}
export function patternSettings(s=defaults){return Object.fromEntries(patternKeys.map(k=>[k,structuredClone(s[k]??defaults[k])]));}
export function makePattern(algorithm){return{...nodeBase('pattern'),settings:{...patternSettings(),algorithm,contrast:0,brightness:0,gamma:1}};}
export function makeAdjustment(type){return{...nodeBase('adjustment'),type,params:Object.fromEntries(Object.entries(adjustmentSpecs[type].params).map(([k,v])=>[k,v[0]]))};}
export function migrateFlow(s){
 if(s.nodes)return s;
 const wrap=e=>({...nodeBase('effect'),enabled:e.enabled,effect:structuredClone(e)});
 const pattern={...nodeBase('pattern'),settings:patternSettings(s),maskRef:s.retinoMaskRef??null,legacy:true};
 s.nodes=[...s.effects.filter(e=>e.stage==='pre').map(wrap),pattern,...s.effects.filter(e=>e.stage!=='pre').map(wrap)];
 s.flowVersion=3;s.effects=[];s.retinoMaskRef=null;return s;
}
const clamp=v=>Math.max(0,Math.min(255,v));
export function adjustmentFrame(data,type,p,precise=false){
 const out=precise?Float32Array.from(data):data.slice();const curve=[p.black,p.shadows,p.midtones,p.highlights,p.white];
 for(let i=0;i<out.length;i+=4){const l=.2126*data[i]+.7152*data[i+1]+.0722*data[i+2];
  for(let k=0;k<3;k++){let v=data[i+k];
   if(type==='tone')v=(v-127.5)*Math.pow((p.contrast+100)/100,2)+127.5+p.brightness*2.55;
   if(type==='saturation')v=l+(v-l)*(1+p.saturation/100);
   if(type==='balance')v+=p[['red','green','blue'][k]]*2.55;
   if(type==='exposure')v=255*Math.pow(clamp(v*2**p.exposure)/255,1/p.gamma);
   if(type==='curves'){const x=[0,64,128,192,255];let j=0;while(j<3&&v>x[j+1])j++;v=curve[j]+(curve[j+1]-curve[j])*(v-x[j])/(x[j+1]-x[j]);}
   out[i+k]=clamp(v);
  }
 }return out;
}
