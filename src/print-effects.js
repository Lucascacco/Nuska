import {blurScalar,hash} from './masks.js?v=4.1.1';
const n=(label,value,min,max,step=1)=>({label,value,min,max,step});
export const printSpecs={
 selectiveGlow:{name:'Glow selettivo · colore sorgente',group:'Luce',params:{threshold:n('Soglia luminanza',70,0,100),radius:n('Raggio %',2,.1,12,.1),gain:n('Energia luce',2,0,8,.1)}},
 jpegDamage:{name:'JPEG · compressione e blocchi',group:'Digitale',params:{quality:n('Qualità JPEG',25,1,100),damage:n('Blocchi danneggiati %',15,0,100),chroma:n('Riduzione cromatica',50,0,100)}},
 radialFringe:{name:'Aberrazione cromatica radiale',group:'Luce',params:{distance:n('Separazione %',3,0,20,.1),x:n('Centro X %',50,0,100),y:n('Centro Y %',50,0,100)}}
};
const linear=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;};
const encoded=v=>255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055);
const cosine=Array.from({length:8},(_,u)=>Array.from({length:8},(_,x)=>Math.cos((2*x+1)*u*Math.PI/16)*(u?1:Math.SQRT1_2)/2));
const quant=[16,11,10,16,24,40,51,61,12,12,14,19,26,58,60,55,14,13,16,24,40,57,69,56,14,17,22,29,51,87,80,62,18,22,37,56,68,109,103,77,24,35,55,64,81,104,113,92,49,64,78,87,103,121,120,101,72,92,95,98,112,100,103,99];
/** Independent block DCT simulation, not a JPEG file encoder. */
export function printFrame(src,w,h,e,seed=42){const out=src.slice(),p={...Object.fromEntries(Object.entries(printSpecs[e.type].params).map(([k,v])=>[k,v.value])),...e.params},a=e.amount/100;if(!a)return out;
 if(e.type==='selectiveGlow'){
  const mask=new Float32Array(w*h);for(let i=0;i<mask.length;i++)mask[i]=Math.max(0,(src[i*4]*.2126+src[i*4+1]*.7152+src[i*4+2]*.0722)/255-p.threshold/100)*src[i*4+3]/255;
  for(let k=0;k<3;k++){const plane=Float32Array.from(mask,(v,i)=>v*linear(src[i*4+k]));const glow=blurScalar(plane,w,h,Math.max(1,Math.round(Math.min(w,h)*p.radius/100)));for(let i=0;i<mask.length;i++)out[i*4+k]=encoded(1-(1-linear(src[i*4+k]))*Math.exp(-glow[i]*p.gain*a));}
 }else if(e.type==='radialFringe'){
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(const k of [0,2]){const f=(k===0?1:-1)*p.distance/100*a,sx=Math.max(0,Math.min(w-1,Math.round(x+(x-w*p.x/100)*f))),sy=Math.max(0,Math.min(h-1,Math.round(y+(y-h*p.y/100)*f)));out[(y*w+x)*4+k]=src[(sy*w+sx)*4+k];}
 }else if(e.type==='jpegDamage'){
  const quality=100-(100-p.quality)*a,scale=quality<50?5000/quality:200-2*quality,tmp=new Float64Array(64),coeff=new Float64Array(64),block=new Float64Array(64);
  for(let by=0;by<h;by+=8)for(let bx=0;bx<w;bx+=8){const damaged=hash(bx,by,seed)<p.damage/100*a;
   for(let k=0;k<3;k++){
    for(let y=0;y<8;y++)for(let x=0;x<8;x++){const i=(Math.min(h-1,by+y)*w+Math.min(w-1,bx+x))*4,lum=src[i]*.299+src[i+1]*.587+src[i+2]*.114;block[y*8+x]=src[i+k]+(lum-src[i+k])*p.chroma/100*a*.5-128;}
    for(let y=0;y<8;y++)for(let u=0;u<8;u++){let v=0;for(let x=0;x<8;x++)v+=block[y*8+x]*cosine[u][x];tmp[y*8+u]=v;}
    for(let v=0;v<8;v++)for(let u=0;u<8;u++){let sum=0;for(let y=0;y<8;y++)sum+=tmp[y*8+u]*cosine[v][y];const q=Math.max(1,Math.floor((quant[v*8+u]*scale+50)/100));coeff[v*8+u]=Math.round(sum/q)*q;}
    if(damaged)coeff[0]+=(hash(bx+k,by,seed+7)-.5)*1024*a;
    for(let y=0;y<8;y++)for(let u=0;u<8;u++){let v=0;for(let j=0;j<8;j++)v+=coeff[j*8+u]*cosine[j][y];tmp[y*8+u]=v;}
    for(let y=0;y<8&&by+y<h;y++)for(let x=0;x<8&&bx+x<w;x++){let v=128;for(let u=0;u<8;u++)v+=tmp[y*8+u]*cosine[u][x];out[((by+y)*w+bx+x)*4+k]=v;}
   }
  }
 }return out;
}
