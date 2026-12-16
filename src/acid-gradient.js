import {clamp} from './masks.js?v=4.1.1';
const n=(label,value,min,max)=>({label,value,min,max,step:1});
const swatch=(label,value)=>({label,value,color:true});
export const acidSpecs={acidGradient:{name:'Gradiente acido / Acid Gradient',group:'Luce',params:{
 dark:swatch('Ombre','#30106a'),mid:swatch('Mezzitoni','#adf52c'),light:swatch('Luci','#ff5e88'),
 pivot:n('Posizione mezzitoni %',48,5,95),contrast:n('Contrasto mappa',24,-80,80),
 field:n('Peso del campo %',35,0,100),angle:n('Direzione campo °',32,-180,180),
 detail:n('Dettaglio originale %',62,0,100)
}}};
const luma=(s,i)=>(.2126*s[i]+.7152*s[i+1]+.0722*s[i+2])/255;
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
function ramp(p){
 const stops=[rgb(p.dark),rgb(p.mid),rgb(p.light)],mid=p.pivot/100,vals=new Float32Array(1025*3);
 for(let i=0;i<=1024;i++){
  const t=i/1024,low=t<mid,u=low?t/mid:(t-mid)/(1-mid),f=u*u*(3-2*u);
  const a=stops[low?0:1],b=stops[low?1:2];
  for(let k=0;k<3;k++)vals[i*3+k]=a[k]+(b[k]-a[k])*f;
 }
 return vals;
}
export function acidFrame(src,w,h,p,amount){
 const out=src.slice();
 if(!amount)return out;
 const c=Math.cos(p.angle*Math.PI/180),s=Math.sin(p.angle*Math.PI/180);
 const span=Math.abs(c)*w+Math.abs(s)*h,detail=p.detail/100,field=p.field/100,
  contrast=2**(p.contrast/50),a=amount/100,colors=ramp(p),dx=new Float32Array(w);
 const step=Math.max(1,Math.round(Math.min(w,h)*.003));
 for(let x=0;x<w;x++)dx[x]=(x+.5-w/2)*c/span;
 for(let y=0;y<h;y++){
  const dy=(y+.5-h/2)*s/span+.5;
  const up=Math.max(0,y-step)*w,dn=Math.min(h-1,y+step)*w;
  for(let x=0;x<w;x++){
   const j=(y*w+x)*4;
   if(!src[j+3])continue;
   const tone=luma(src,j),mapped=clamp(.5+(tone-.5)*contrast);
   const v=clamp(mapped*(1-field)+(dy+dx[x])*field);
   const index=Math.round(v*1024)*3;
   // Exactly preserve alpha, and retain local structure without reading hidden RGB.
   let local=0;
   if(detail){
    const L=(y*w+Math.max(0,x-step))*4,R=(y*w+Math.min(w-1,x+step))*4,
     U=(up+x)*4,D=(dn+x)*4;
    const al=src[L+3],ar=src[R+3],au=src[U+3],ad=src[D+3],weight=al+ar+au+ad;
    if(weight)local=clamp(tone-(luma(src,L)*al+luma(src,R)*ar+luma(src,U)*au+luma(src,D)*ad)/weight,-.20,.20)*detail*170;
   }
   for(let k=0;k<3;k++)out[j+k]=src[j+k]+(clamp(colors[index+k]+local,0,255)-src[j+k])*a;
  }
 }
 return out;
}
