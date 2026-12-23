import {validateFilm,filmFrame} from './film-grain.js?v=4.1.1';
import {noiseFrame,specs,checkParams,sourceExtras} from './composition.js?v=4.3.0';
import {adjustmentSpecs} from './flow.js?v=4.1.1';
import {validateGraph} from './graph.js?v=4.1.1';
import {studioCatalog,validateStudio,studioSpecs,temporalFrame} from './experimental.js?v=4.1.1';
import {validateMasks} from './masks.js?v=4.1.1';
import {graphicCatalog,validateGraphic} from './graphic-filters.js?v=4.1.1';
import {validateAdvanced} from './advanced.js?v=4.1.1';
import {asciiDefaults,validateAscii} from './ascii.js?v=4.1.1';
import {effectCatalog,blendModes,materialFrame,blendFrames} from './materials.js?v=4.1.1';
export const defaults = {printSoftness:0,paperColor:'#ffffff',inkColors:['#00ffff','#ff00ff','#ffff00','#000000'],motionX:0,motionY:0,revealSpeed:0,levels:4,algorithm:'bayer',dot:3,scale:100,contrast:15,brightness:0,gamma:1,intensity:100,mode:'duotone',palette:['#17191b','#e2e4d8'],seed:42,angle:0,cell:8,shapeSize:100,spacing:100,wave:3,bands:['circle','diamond','cross','square'],effects:[],masks:[],retinoMaskRef:null,overlays:[],ascii:asciiDefaults};
export const algorithms=['ascii','none','bayer','floyd','atkinson','ordered','random','halftone','lines','crosshatch','diamond','rings','wave','shapes','jarvis','stucki','burkes','sierra','sierra-lite','bayer2','bayer4','bayer16','threshold','hex','modulationX','modulationY','cmyk'];
const clamp=(v)=>Math.max(0,Math.min(255,v));
const frac=n=>((n%1)+1)%1;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export function validateSettings(input={}, depth=0, budget={nodes:0,temporal:0}) {
 if(depth>6)throw Error('Maximum 6 levels of groups');
 const s={...defaults,...input};
 if(!algorithms.includes(s.algorithm))throw Error('Not valid algorithm');
 for(const [k,a,b] of [['printSoftness',0,100],['motionX',-20,20],['motionY',-20,20],['revealSpeed',0,5],['levels',2,16],['dot',1,32],['scale',10,200],['contrast',-100,100],['brightness',-100,100],['gamma',.2,3],['intensity',0,100],['seed',0,2147483647],['angle',-180,180],['cell',2,64],['shapeSize',10,180],['spacing',25,200],['wave',0,20]]){s[k]=Number(s[k]);if(!Number.isFinite(s[k])||s[k]<a||s[k]>b)throw Error('Not valid parameter: '+k);}
 if(!/^#[0-9a-f]{6}$/i.test(s.paperColor)||!Array.isArray(s.inkColors)||s.inkColors.length!==4||s.inkColors.some(c=>!/^#[0-9a-f]{6}$/i.test(c)))throw Error('Print colors not valid');
 if(!['mono','duotone','palette','color'].includes(s.mode))throw Error('Not valid');
 if(!Array.isArray(s.palette)||s.palette.length<2||s.palette.length>32||s.palette.some(c=>!/^#[0-9a-f]{6}$/i.test(c)))throw Error('Palette: 2 to 32 colors HEX');
 if(!Array.isArray(s.bands)||s.bands.length!==4||s.bands.some(b=>!['circle','diamond','cross','square','line'].includes(b)))throw Error('Forms not valid');
 if(!Array.isArray(s.effects)||s.effects.length>12)throw Error('Maximum 12 effects');
 s.palette=[...s.palette];s.bands=[...s.bands];
 s.masks=validateMasks(s.masks);const checkRef=ref=>{if(ref!=null&&!s.masks.some(m=>m.id===ref))throw Error('Connected mask not found');};checkRef(s.retinoMaskRef);
 s.effects=s.effects.map(e=>{if(!e||!Object.hasOwn(effectCatalog,e.type)||!Number.isFinite(e.amount)||e.amount<0||e.amount>100||typeof e.enabled!=='boolean')throw Error('Effect not valid');const opacity=e.opacity??100,blend=e.blend??'normal',stage=e.stage??'post',mask=e.mask??'all';if(!Number.isFinite(opacity)||opacity<0||opacity>100||!blendModes.includes(blend)||!['pre','post'].includes(stage)||!['all','lights','shadows'].includes(mask))throw Error('Invalid blend mode');checkRef(e.maskRef);if(e.animate){for(const[k,lo,hi]of [['speed',0,5],['depth',0,100]])if(!Number.isFinite(e.animate[k])||e.animate[k]<lo||e.animate[k]>hi)throw Error('Animation not valid');}if(e.type==='grain')return validateFilm({...e,opacity,blend,stage,mask});
 if(e.type==='noiseFx'){const params={...Object.fromEntries(Object.entries(specs.noise.fields).map(([k,v])=>[k,v[1]])),...e.params};checkParams({type:'noise',params});return {...e,params,opacity,blend,stage,mask};}
 return studioCatalog[e.type]?validateStudio({...e,opacity,blend,stage,mask}):graphicCatalog[e.type]?validateGraphic({...e,opacity,blend,stage,mask}):validateAdvanced({...e,opacity,blend,stage,mask});});
 if(s.effects.filter(e=>e.enabled&&studioSpecs[e.type]?.temporal).length>4)throw Error('Maximum 4 active temporal effects to contain memory');
 if(!Array.isArray(s.overlays)||s.overlays.length>12)throw Error('Maximum 12 graphical elements');
 s.overlays=s.overlays.map(o=>{if(!o||!['text','circle','rectangle','line'].includes(o.kind)||typeof o.text!=='string'||o.text.length>500||!/^#[0-9a-f]{6}$/i.test(o.color)||typeof o.enabled!=='boolean')throw Error('invalid graphical element');for(const[k,min,max]of [['x',0,100],['y',0,100],['size',1,100],['rotation',-180,180],['opacity',0,100]])if(!Number.isFinite(o[k])||o[k]<min||o[k]>max)throw Error('Not valid geometry');return {...o};});
 s.ascii=validateAscii(s.ascii);
 if(input.nodes!==undefined){
  if(input.flowVersion!==3||!Array.isArray(input.nodes)||input.nodes.length>32)throw Error('Stack not valid: maximum 32 blocks');
  const ids=new Set();s.nodes=input.nodes.map(n=>{
   if(++budget.nodes>128)throw Error('Maximum 128 blocks in the project');
   if(n?.name!==undefined&&(typeof n.name!=='string'||n.name.length>80))throw Error('Name block not valid');
   if(n?.enabled&&n.kind==='effect'&&studioSpecs[n.effect?.type]?.temporal&&++budget.temporal>4)throw Error('Maximum 4 active temporal effects');
   if(!n||typeof n.id!=='string'||!n.id.length||n.id.length>100||['source','output','__proto__','constructor','prototype'].includes(n.id)||n.id.startsWith('mask:')||ids.has(n.id)||typeof n.enabled!=='boolean'||!Number.isFinite(n.opacity)||n.opacity<0||n.opacity>100)throw Error('Non-valid block');ids.add(n.id);checkRef(n.maskRef);
   if(n.kind==='group'){if(!input.graph||!n.settings?.graph||!n.settings?.nodes||typeof n.layer!=='boolean'||!blendModes.includes(n.blend))throw Error('Invalid group');return {...n,settings:validateSettings({...n.settings,masks:s.masks},depth+1,budget)};}
   if(n.kind==='composition'){if(!input.graph)throw Error('Required Graph');if(n.layer&&(specs[n.type]?.inputs||!blendModes.includes(n.blend)))throw Error('Invalid layer');const extra=sourceExtras[n.type];
    const node=extra?{...n,params:{...Object.fromEntries(Object.entries(extra).map(([key,field])=>[key,field[1]])),...n.params}}:{...n,params:n.params?{...n.params}:n.params};
    checkParams(node);return node;}
   if(n.kind==='mix'){if(!input.graph||!Number.isFinite(n.mix)||n.mix<0||n.mix>100||!blendModes.includes(n.blend))throw Error('Mix not valid');return {...n};}
   if(n.kind==='pattern'){if(!n.settings||n.settings.nodes!==undefined)throw Error('Invalid screen');const p=validateSettings({...n.settings,effects:[],overlays:[],masks:[],retinoMaskRef:null});return {...n,settings:p};}
   if(n.kind==='effect'){const p=validateSettings({...defaults,masks:s.masks,effects:[n.effect]});return {...n,effect:p.effects[0]};}
   if(n.kind==='adjustment'&&Object.hasOwn(adjustmentSpecs,n.type)){for(const [k,[,lo,hi]]of Object.entries(adjustmentSpecs[n.type].params))if(!Number.isFinite(n.params?.[k])||n.params[k]<lo||n.params[k]>hi)throw Error('Invalid adjustment');return {...n,params:{...n.params}};}
   throw Error('Type block not valid');
  });
  if(s.nodes.filter(n=>n.enabled&&n.kind==='effect'&&studioSpecs[n.effect.type]?.temporal).length>4)throw Error('Maximum 4 active temporal effects');
 }
 validateGraph(s);
 return s;
}
function bayer(n){let m=[[0]];while(m.length<n){const l=m.length;const a=Array.from({length:l*2},()=>[]);for(let y=0;y<l*2;y++)for(let x=0;x<l*2;x++)a[y][x]=4*m[y%l][x%l]+[[0,2],[3,1]][Math.floor(y/l)][Math.floor(x/l)];m=a;}return m;}
const matrices={bayer2:bayer(2),bayer4:bayer(4),bayer16:bayer(16)};
const matrix=bayer(8),cluster=[[12,5,6,13],[4,0,1,7],[11,3,2,8],[15,10,9,14]];
/** Pure RGBA frame stage: browser/worker independent; reusable for timed video frames. */
export function processFrame(data,w,h,input){
 const s=validateSettings(input),p=(s.mode==='mono'?['#000000','#ffffff']:s.mode==='duotone'?s.palette.slice(0,2):s.palette).map(rgb),out=new Uint8ClampedArray(data.length),strength=s.intensity/100;
 const paper=rgb(s.paperColor),printInks=s.inkColors.map(rgb);
 const theta=s.angle*Math.PI/180,co=Math.cos(theta),si=Math.sin(theta),period=s.cell*s.spacing/100;
 const c=Math.pow((s.contrast+100)/100,2);
 // Preserve Float32 rounding and scan order. Only rows reached by the
 // current error kernel must coexist; recycle each row after its last read.
 const taps=kernels[s.algorithm]||[];
 const depth=Math.min(h,1+Math.max(0,...taps.map(t=>t[1])));
 const rows=Array.from({length:depth},()=>new Float32Array(3*w));
 const tone=new Float32Array(256);
 for(let v=0;v<256;v++)tone[v]=clamp((Math.pow(v/255,1/s.gamma)*255-127.5)*c+127.5+s.brightness*2.55);
 function loadRow(y){
  const row=rows[y%depth];
  for(let x=0,i=y*w*4;x<w;x++,i+=4){
   row[3*x]=tone[data[i]];row[3*x+1]=tone[data[i+1]];row[3*x+2]=tone[data[i+2]];
  }
 }
 for(let y=0;y<depth;y++)loadRow(y);
 // Common two-ink diffusion: keep the original squared distances,
 // tie handling and per-tap rounding, without per-pixel array allocation.
 if((s.mode==='mono'||s.mode==='duotone')&&(s.algorithm==='atkinson'||s.algorithm==='floyd')){
  const atkinson=s.algorithm==='atkinson',lo=p[0],hi=p[1];
  for(let y=0;y<h;y++){
   const row=rows[y%depth],next=y+1<h?rows[(y+1)%depth]:null,far=atkinson&&y+2<h?rows[(y+2)%depth]:null;
   for(let x=0,x3=0,i=y*w*4;x<w;x++,x3+=3,i+=4){
    const r=clamp(row[x3]),g=clamp(row[x3+1]),b=clamp(row[x3+2]);
    const d0=(r-lo[0])**2+(g-lo[1])**2+(b-lo[2])**2;
    const d1=(r-hi[0])**2+(g-hi[1])**2+(b-hi[2])**2;
    const v=d1<d0?hi:lo;
    out[i]=v[0];out[i+1]=v[1];out[i+2]=v[2];out[i+3]=data[i+3];
    for(let j=x3;j<x3+3;j++){
     const e=row[j]-v[j-x3];
     if(atkinson){
      const d=e*(1/8)*strength;
      if(x+1<w)row[j+3]+=d;
      if(x+2<w)row[j+6]+=d;
      if(next){if(x)next[j-3]+=d;next[j]+=d;if(x+1<w)next[j+3]+=d;}
      if(far)far[j]+=d;
     }else{
      if(x+1<w)row[j+3]+=e*(7/16)*strength;
      if(next){if(x)next[j-3]+=e*(3/16)*strength;next[j]+=e*(5/16)*strength;if(x+1<w)next[j+3]+=e*(1/16)*strength;}
     }
    }
   }
   if(y+depth<h)loadRow(y+depth);
  }
  return applyEffects(out,w,h,s.effects,s.seed);
 }
 let seed=s.seed|0;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296;};
 for(let y=0;y<h;y++){
 const row=rows[y%depth];
 for(let x=0;x<w;x++){
 const i=y*w+x,base=[row[x*3],row[x*3+1],row[x*3+2]];
 let t=0;
 if(s.algorithm==='bayer')t=((matrix[y%8][x%8]+.5)/64-.5)*255;
 if(matrices[s.algorithm]){const m=matrices[s.algorithm],n=m.length;t=((m[y%n][x%n]+.5)/(n*n)-.5)*255;}
 if(s.algorithm==='ordered')t=((cluster[y%4][x%4]+.5)/16-.5)*255;
 if(s.algorithm==='random')t=(rand()-.5)*255;
 const px=x+.5+(s.renderTime||0)*s.motionX,py=y+.5+(s.renderTime||0)*s.motionY;
 const u=px*co+py*si,v=-px*si+py*co;
 const dx=frac(u/period)-.5,dy=frac(v/period)-.5;
 let metric;
 if(s.algorithm==='hex'){const row=Math.floor(v/(period*.866)),hx=frac(u/period-(row%2)*.5)-.5,hy=frac(v/(period*.866))-.5;metric=Math.min(1,Math.max(Math.abs(hx)*2,(Math.abs(hx)+Math.sqrt(3)*Math.abs(hy)*.866)));}
 if(s.algorithm==='modulationX')metric=Math.abs(Math.sin(v/period*Math.PI));
 if(s.algorithm==='modulationY')metric=Math.abs(Math.sin(u/period*Math.PI));
 if(s.algorithm==='cmyk'){const rgb=base.map(v=>clamp(v)/255),black=1-Math.max(...rgb),inks=rgb.map(v=>black>=1?0:(1-v-black)/(1-black));inks.push(black);const dots=inks.map((ink,k)=>{const a=([15,75,0,45][k]+s.angle)*Math.PI/180,xx=frac((px*Math.cos(a)+py*Math.sin(a))/period)-.5,yy=frac((-px*Math.sin(a)+py*Math.cos(a))/period)-.5;const threshold=ink*(.1+.9*strength)*s.shapeSize/100,metric=Math.min(.999999,Math.PI*(xx*xx+yy*yy)),aa=2*s.printSoftness/100/period;return ink===0?0:ink===1?1:aa?Math.max(0,Math.min(1,.5+(threshold-metric)/aa)):metric<threshold?1:0;});for(let k=0;k<3;k++)out[i*4+k]=paper[k]*dots.reduce((v,d,j)=>v*(1-d+d*printInks[j][k]/255),1);out[i*4+3]=data[i*4+3];continue;}
 if(s.algorithm==='halftone')metric=Math.min(1,Math.PI*(dx*dx+dy*dy));
 if(s.algorithm==='lines')metric=Math.abs(dy)*2;
 if(s.algorithm==='crosshatch')metric=Math.min(Math.abs(dx),Math.abs(dy))*2;
 if(s.algorithm==='diamond')metric=Math.min(1,Math.abs(dx)+Math.abs(dy));
 if(s.algorithm==='rings')metric=frac(Math.hypot(u-w/2,v-h/2)/period);
 if(s.algorithm==='wave')metric=Math.abs(frac((v+s.wave*Math.sin(u/period))/period)-.5)*2;
 if(s.algorithm==='shapes'){
 const lum=clamp(.2126*base[0]+.7152*base[1]+.0722*base[2])/256;
 const shape=s.bands[Math.min(3,Math.floor(lum*4))];
 metric=shape==='circle'?Math.min(1,Math.PI*(dx*dx+dy*dy)):shape==='diamond'?Math.abs(dx)+Math.abs(dy):shape==='cross'?Math.min(Math.abs(dx),Math.abs(dy))*2:shape==='line'?Math.abs(dy)*2:Math.max(Math.abs(dx),Math.abs(dy))*2;
 }
 if(metric!==undefined&&s.printSoftness>0&&['mono','duotone'].includes(s.mode)){const l=clamp(.2126*base[0]+.7152*base[1]+.0722*base[2])/255,dark=(.5+(.5-l)/Math.max(.001,strength))*s.shapeSize/100,aa=2*s.printSoftness/100/period,coverage=l===0?1:l===1?0:Math.max(0,Math.min(1,.5+(dark-metric)/aa));for(let k=0;k<3;k++)out[i*4+k]=p[0][k]*coverage+p[1][k]*(1-coverage);out[i*4+3]=data[i*4+3];continue;}
 if(metric!==undefined)t=(Math.max(0,Math.min(1,metric*100/s.shapeSize))-.5)*254;
 if(s.algorithm==='none'||s.algorithm==='ascii'){for(let k=0;k<3;k++)out[i*4+k]=base[k];out[i*4+3]=data[i*4+3];continue;}
 let best=p[0],dist=Infinity;for(const color of p){let d=0;for(let k=0;k<3;k++)d+=(clamp(base[k]+t*strength)-color[k])**2;if(d<dist){dist=d;best=color;}}
 if(s.mode==='color')best=base.map(v=>Math.round(clamp(v+t*strength)/255*(s.levels-1))*255/(s.levels-1));
 for(let k=0;k<3;k++){
 out[i*4+k]=best[k];const e=base[k]-best[k];
 for(let a=0;a<taps.length;a++){
  const tap=taps[a],tx=x+tap[0],ty=y+tap[1];
  if(tx>=0&&tx<w&&ty<h)rows[ty%depth][tx*3+k]+=e*tap[2]*strength;
 }
 }out[i*4+3]=data[i*4+3];
 }
 if(y+depth<h)loadRow(y+depth);
 }return applyEffects(out,w,h,s.effects,s.seed);
}
export function dimensions(width,height,maxEdge){const ratio=Math.min(1,maxEdge/Math.max(width,height));return [Math.max(1,Math.round(width*ratio)),Math.max(1,Math.round(height*ratio))];}

const kernel=(rows,divisor)=>rows.flatMap((row,y)=>row.map((n,x)=>[x-2,y,n/divisor]).filter(([x,y,n])=>n&&(y>0||x>0)));
const kernels={
 floyd:[[1,0,7/16],[-1,1,3/16],[0,1,5/16],[1,1,1/16]],
 atkinson:[[1,0],[2,0],[-1,1],[0,1],[1,1],[0,2]].map(([x,y])=>[x,y,1/8]),
 jarvis:kernel([[0,0,0,7,5],[3,5,7,5,3],[1,3,5,3,1]],48),
 stucki:kernel([[0,0,0,8,4],[2,4,8,4,2],[1,2,4,2,1]],42),
 burkes:kernel([[0,0,0,8,4],[2,4,8,4,2]],32),
 sierra:kernel([[0,0,0,5,3],[2,4,5,4,2],[0,2,3,2,0]],32),
 'sierra-lite':[[1,0,.5],[-1,1,.25],[0,1,.25]]
};
/** Ordered raster effects. Each stage reads an immutable previous frame. */
function legacyEffects(data,w,h,effects=[],seed=42,ratio=1,context={}){
 let out=data;
 const noise=(x,y)=>{let n=Math.imul(x+seed,374761393)^Math.imul(y+1,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296;};
 for(const original of effects){const e=original.animate&&context.time!=null?{...original,amount:original.amount*(1-original.animate.depth/100*(.5-.5*Math.cos(context.time*original.animate.speed*Math.PI*2)))}:original;if(!e.enabled||e.amount===0)continue;const src=out;out=src.slice();const a=e.amount/100;
 if(e.type==='glow'){
 const radius=Math.max(1,Math.round(a*12*ratio));let temp=new Float32Array(w*h*3);
 // Separable box glow: linear complexity, bounded radius, RGB light bleed.
 for(let y=0;y<h;y++)for(let k=0;k<3;k++){let sum=0;for(let dx=-radius;dx<=radius;dx++)sum+=src[(y*w+Math.max(0,Math.min(w-1,dx)))*4+k];for(let x=0;x<w;x++){temp[(y*w+x)*3+k]=sum/(radius*2+1);sum-=src[(y*w+Math.max(0,x-radius))*4+k];sum+=src[(y*w+Math.min(w-1,x+radius+1))*4+k];}}
 for(let x=0;x<w;x++)for(let k=0;k<3;k++){let sum=0;for(let dy=-radius;dy<=radius;dy++)sum+=temp[(Math.max(0,Math.min(h-1,dy))*w+x)*3+k];for(let y=0;y<h;y++){const i=(y*w+x)*4+k,b=sum/(radius*2+1);out[i]=255-(255-src[i])*(1-b*a/255);sum-=temp[(Math.max(0,y-radius)*w+x)*3+k];sum+=temp[(Math.min(h-1,y+radius+1)*w+x)*3+k];}}
 continue;
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;
 if(e.type==='rgb'){const d=Math.round(a*20*ratio),left=(y*w+Math.max(0,x-d))*4,right=(y*w+Math.min(w-1,x+d))*4;out[i]=src[left];out[i+2]=src[right+2];}
 if(e.type==='glitch'){const band=Math.floor(y/Math.max(1,Math.round(h/45))),shift=noise(0,band)>.65?Math.round((noise(1,band)-.5)*a*w*.4):0;const j=(y*w+((x+shift)%w+w)%w)*4;for(let k=0;k<3;k++)out[i+k]=src[j+k];}
 if(e.type==='scanlines'){const v=Math.floor(y/ratio)%3===0?1-a*.85:1;for(let k=0;k<3;k++)out[i+k]=src[i+k]*v;}
 if(e.type==='grain'){const n=(noise(Math.floor(x/ratio),Math.floor(y/ratio))-.5)*a*150;for(let k=0;k<3;k++)out[i+k]=src[i+k]+n;}
 if(e.type==='invert')for(let k=0;k<3;k++)out[i+k]=src[i+k]*(1-a)+(255-src[i+k])*a;
 }
 }return out;
}

export function applyEffects(data,w,h,effects=[],seed=42,ratio=1,context={}){
 let out=data;
 for(const original of effects){const e=original.animate&&context.time!=null?{...original,amount:original.amount*(1-original.animate.depth/100*(.5-.5*Math.cos(context.time*original.animate.speed*Math.PI*2)))}:original;if(!e.enabled||!e.amount||e.opacity===0)continue;
 if(e.type==='noiseFx'){
  const params=e.params||Object.fromEntries(Object.entries(specs.noise.fields).map(([k,v])=>[k,v[1]]));
  const fx=noiseFrame(w,h,params,ratio);
  for(let i=0;i<fx.length;i+=4){
   for(let k=0;k<3;k++)fx[i+k]=out[i+k]+(fx[i+k]-127.5)*e.amount/100;
   fx[i+3]=out[i+3];
  }
  out=blendFrames(out,fx,e.opacity??100,e.blend??'normal',e.mask??'all',context.mask,w,h);continue;
 }
 const fx=e.type==='grain'&&e.params?.profile&&e.params.profile!=='Classic'?filmFrame(out,w,h,e,seed,ratio,context.time):studioSpecs[e.type]?.temporal&&context.temporal?temporalFrame(out,w,h,e,context.temporal):['rgb','glitch','scanlines','grain','glow','invert'].includes(e.type)?legacyEffects(out,w,h,[e],seed,ratio):materialFrame(out,w,h,{...e,renderRatio:ratio,renderTime:context.time??0},seed,ratio);
 out=(e.opacity??100)===100&&(e.blend??'normal')==='normal'&&(e.mask??'all')==='all'&&!context.mask?fx:blendFrames(out,fx,e.opacity??100,e.blend??'normal',e.mask??'all',context.mask,w,h);
 }return out;
}
