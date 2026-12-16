const number=(label,value,min,max,step=1)=>({label,value,min,max,step});
const color=(label,value)=>({label,value,color:true});
export const neonSpecs={neonSplit:{name:'Neon Split',group:'Luce',params:{
 mode:{label:'Profilo Neon',value:'Direzionale',options:['Direzionale','Doppio contorno']},
 cyan:color('Colore A','#16eaff'),pink:color('Colore B','#ff2a92'),
 angle:number('Direzione neon °',30,-180,180),
 separation:number('Separazione %',1.2,0,8,.1),
 width:number('Spessore contorno %',.35,.1,2.4,.05),
 threshold:number('Soglia contorni',18,0,95),
 glow:number('Intensità alone %',55,0,100),
 radius:number('Raggio alone %',1.4,0,6,.1),
 darken:number('Oscuramento base %',63,0,100)
}}};
const saturate=x=>Math.max(0,Math.min(1,x));
const limit=(v,n)=>Math.max(0,Math.min(n-1,v));
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
function smooth(v,cut){
 const t=saturate((v-cut)/Math.max(.06,Math.min(.38,1-cut)));
 return t*t*(3-2*t);
}
// Two separable passes, clamped to the image edge. Three boxes yield a
// softly tapered halo without allocating a canvas or doing per-pixel kernels.
function blur(data,w,h,r,temp){
 const size=r*2+1;
 for(let y=0;y<h;y++){
  const row=y*w;
  let sum=data[row]*(r+1);
  for(let k=1;k<=r;k++)sum+=data[row+Math.min(k,w-1)];
  for(let x=0;x<w;x++){
   temp[row+x]=sum/size;
   sum+=data[row+Math.min(x+r+1,w-1)]-data[row+Math.max(x-r,0)];
  }
 }
 for(let x=0;x<w;x++){
  let sum=temp[x]*(r+1);
  for(let k=1;k<=r;k++)sum+=temp[Math.min(k,h-1)*w+x];
  for(let y=0;y<h;y++){
   data[y*w+x]=sum/size;
   sum+=temp[Math.min(y+r+1,h-1)*w+x]-temp[Math.max(y-r,0)*w+x];
  }
 }
}
export function neonFrame(src,w,h,p,amount){
 const out=src.slice();
 if(!amount||!w||!h)return out;
 const pixels=w*h,light=new Uint8ClampedArray(pixels),a=new Uint8ClampedArray(pixels),b=new Uint8ClampedArray(pixels);
 const t=p.angle*Math.PI/180,cos=Math.cos(t),sin=Math.sin(t),short=Math.min(w,h);
 const step=Math.max(1,Math.round(short*p.width/200)),cut=p.threshold/100,doubled=p.mode==='Doppio contorno';
 for(let i=0,j=0;i<pixels;i++,j+=4)
  light[i]=(.2126*src[j]+.7152*src[j+1]+.0722*src[j+2])*src[j+3]/255;
 for(let y=0;y<h;y++){
  const row=y*w,up=limit(y-step,h)*w,down=limit(y+step,h)*w;
  for(let x=0;x<w;x++){
   const dx=(light[row+limit(x+step,w)]-light[row+limit(x-step,w)])/255;
   const dy=(light[down+x]-light[up+x])/255;
   if(doubled)a[row+x]=b[row+x]=255*smooth(Math.hypot(dx,dy),cut);
   else{
    const signed=dx*cos+dy*sin;
    a[row+x]=255*smooth(signed,cut);b[row+x]=255*smooth(-signed,cut);
   }
  }
 }
 const radius=Math.round(short*p.radius/100),glow=p.glow/100;
 let hazeA=null,hazeB=null;
 if(radius&&glow){
  hazeA=a.slice();hazeB=doubled?hazeA:b.slice();
  const temp=new Float32Array(pixels),r=Math.max(1,Math.round(radius*.55));
  for(let n=0;n<3;n++){blur(hazeA,w,h,r,temp);if(!doubled)blur(hazeB,w,h,r,temp);}
 }
 const offset=short*p.separation/200;
 const sx=Math.round(cos*offset),sy=Math.round(sin*offset),mix=amount/100,base=1-p.darken/100;
 const cA=rgb(p.cyan),cB=rgb(p.pink);
 for(let y=0;y<h;y++){
  const yA=y-sy,yB=y+sy;
  for(let x=0;x<w;x++){
   const j=(y*w+x)*4;if(!src[j+3])continue;
   const xA=x-sx,xB=x+sx;
   // No replicated light beyond the artwork. The original alpha is never changed.
   const ia=yA>=0&&yA<h&&xA>=0&&xA<w?yA*w+xA:-1,ib=yB>=0&&yB<h&&xB>=0&&xB<w?yB*w+xB:-1;
   const A=ia<0?0:saturate((a[ia]*.96+(hazeA?hazeA[ia]*glow*1.9:0))/255);
   const B=ib<0?0:saturate((b[ib]*.96+(hazeB?hazeB[ib]*glow*1.9:0))/255);
   const total=A+B,power=1-(1-A)*(1-B);
   for(let j2=0;j2<3;j2++){
    const v=src[j+j2],tint=total?(cA[j2]*A+cB[j2]*B)/total:0;
    out[j+j2]=v+(v*base*(1-power)+tint*power-v)*mix;
   }
  }
 }
 return out;
}
