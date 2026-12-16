// Original procedural surfaces. All spatial scales use the shorter output side.
import {hash} from './masks.js?v=4.1.1';
const color=(label,value)=>({label,value,color:true});
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
const n=(label,value,min=0,max=100,step=1)=>({label,value,min,max,step});
export const surfaceSpecs={
 gaussianSoft:{name:'Sfocatura gaussiana',group:'Luce',description:'Diffusione uniforme pesata, con gestione dei bordi trasparenti.',params:{radius:n('Raggio %',2,0,5,.05)}},
 directionalSoft:{name:'Sfocatura direzionale',group:'Luce',description:'Trascina tutti i dettagli lungo una direzione, mantenendo separata l’opacità.',params:{radius:n('Lunghezza %',3,0,20,.1),angle:n('Angolo °',0,-180,180)}},
 textureSoft:{name:'Sfocatura di superficie',group:'Luce',description:'La struttura procedurale della carta determina il raggio locale di sfocatura.',params:{radius:n('Raggio massimo %',1.2,0,5,.05),scale:n('Scala superficie %',12,1,60),contrast:n('Contrasto mappa',60),seed:n('Seed',42,0,65535)}},
 vellum:{name:'Lucido · velatura',group:'Stampa',description:'Un velo traslucido attenua il contrasto senza cancellare il segno. Il contatto varia lungo il foglio.',params:{veil:n('Velatura',68),contact:n('Contatto con la stampa',58),color:color('Tinta del foglio','#e7e4dd'),radius:n('Diffusione %',.62,0,2,.02),fiber:n('Fibra del foglio',26),seed:n('Seed',42,0,65535)}},
 paperSurface:{name:'Carta · superficie e deformazione',group:'Stampa',description:'Fibre, ondulazioni, ombreggiatura e deformazione condividono la stessa superficie.',params:{scale:n('Scala superficie %',12,1,60),relief:n('Rilievo carta',40),warp:n('Deformazione %',.2,0,2,.05),grain:n('Fibre e grana',35),warmth:n('Calore carta',25,-100,100),profile:{label:'Profilo carta',value:'Ondulata',options:['Ondulata','Carta fine']},seed:n('Seed',42,0,65535)}},
 fadedToner:{name:'Toner sbiadito',group:'Stampa',description:'Densità irregolare del toner: i mezzitoni si consumano prima delle ombre.',params:{paperColor:color('Colore carta','#ede6d4'),inkColor:color('Colore toner','#323e41'),loss:n('Toner consumato',58),grain:n('Grana del toner',56),scale:n('Scala delle chiazze %',26,5,80),seed:n('Seed',42,0,65535)}},
 scanSmear:{name:'Scansione · trascinamento',group:'Stampa',description:'Scansione irregolare con diffusione localizzata. Interpretazione originale del riferimento Smudged Scan.',params:{distance:n('Trascinamento %',9,0,30,.1),diffusion:n('Diffusione',65),position:n('Centro fascia %',35),width:n('Larghezza fascia %',65,5,150),irregularity:n('Irregolarità righe',65),profile:{label:'Profilo scansione',value:'Morbido',options:['Morbido','A scatti']},angle:n('Angolo °',0,-180,180),seed:n('Seed',42,0,65535)}}
};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function noise(x,y,seed){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return (hash(ix,iy,seed)*(1-u)+hash(ix+1,iy,seed)*u)*(1-v)+(hash(ix,iy+1,seed)*(1-u)+hash(ix+1,iy+1,seed)*u)*v;}
function field(x,y,scale,seed){return .58*noise(x/scale,y/scale,seed)+.28*noise(x/scale*3,y/scale*3,seed+17)+.14*noise(x/scale*11,y/scale*11,seed+39);}
function premultiply(src){const out=Float32Array.from(src);for(let i=0;i<out.length;i+=4)for(let k=0;k<3;k++)out[i+k]*=out[i+3]/255;return out;}
function encode(src){const out=new Uint8ClampedArray(src.length);for(let i=0;i<src.length;i+=4){out[i+3]=src[i+3];for(let k=0;k<3;k++)out[i+k]=src[i+3]>1e-6?src[i+k]*255/src[i+3]:0;}return out;}
function sample(s,w,h,x,y,k){x=clamp(x,0,w-1);y=clamp(y,0,h-1);const ix=Math.floor(x),iy=Math.floor(y),jx=Math.min(ix+1,w-1),jy=Math.min(iy+1,h-1),u=x-ix,v=y-iy;return (s[(iy*w+ix)*4+k]*(1-u)+s[(iy*w+jx)*4+k]*u)*(1-v)+(s[(jy*w+ix)*4+k]*(1-u)+s[(jy*w+jx)*4+k]*u)*v;}
// Area prefilter at large radii prevents sparse-kernel aliasing; discrete Gaussian below 4px.
function gaussian(src,w,h,sigma){if(sigma<.01)return src.slice();if(sigma>4&&w>1&&h>1){
 const factor=Math.ceil(sigma/4),sw=Math.ceil(w/factor),sh=Math.ceil(h/factor),small=new Float32Array(sw*sh*4);
 for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){let count=0;for(let yy=y*factor;yy<Math.min(h,(y+1)*factor);yy++)for(let xx=x*factor;xx<Math.min(w,(x+1)*factor);xx++){count++;for(let k=0;k<4;k++)small[(y*sw+x)*4+k]+=src[(yy*w+xx)*4+k];}for(let k=0;k<4;k++)small[(y*sw+x)*4+k]/=count;}
 const blurred=gaussian(small,sw,sh,sigma/factor),result=new Float32Array(src.length);for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let k=0;k<4;k++)result[(y*w+x)*4+k]=sample(blurred,sw,sh,(x+.5)/factor-.5,(y+.5)/factor-.5,k);return result;
 }const radius=Math.ceil(sigma*3),count=Math.min(radius,16),taps=[];let sum=0;for(let j=-count;j<=count;j++){const d=j*radius/count,weight=Math.exp(-.5*(d/sigma)**2);taps.push([d,weight]);sum+=weight;}const tmp=new Float32Array(src.length),out=new Float32Array(src.length);for(const [input,output,axis]of [[src,tmp,0],[tmp,out,1]])for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let k=0;k<4;k++){let val=0;for(const [d,weight]of taps)val+=sample(input,w,h,x+(axis?0:d),y+(axis?d:0),k)*weight;output[(y*w+x)*4+k]=val/sum;}return out;}
// A scanner loses registration in strips. Keep a sharp displaced read and a
// shorter exposure tail instead of averaging the whole streak.
function slipScan(input,out,w,h,p,amount,dx,dy){
 const short=Math.min(w,h),span=Math.abs(dx)*w+Math.abs(dy)*h;
 const irregular=p.irregularity/100,diff=p.diffusion/100;
 const travel=short*p.distance/100*amount;
 if(!travel)return input;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,cx=x+.5-w/2,cy=y+.5-h/2;
  const u=(cx*dx+cy*dy)/span*100+50,v=-(cx*dy)+cy*dx;
  const strip=Math.floor(v/short*175),slow=noise(v/short*18,0,p.seed);
  const mid=noise(v/short*69,0,p.seed+17),fine=hash(strip,0,p.seed+43);
  const center=p.position+(slow-.5)*8*irregular;
  const d=(u-center)/Math.max(p.width/2,.01);
  const feather=clamp(1-Math.abs(d-(d>0?.11:0)));
  if(!feather){for(let k=0;k<4;k++)out[i+k]=input[i+k];continue;}
  const zone=feather*feather*(3-2*feather);
  const catches=Math.max(0,(mid-.44)*1.6)+Math.max(0,(fine-.77)*2.1);
  const shift=travel*zone*.78*(.14+irregular*(.18*slow+.9*catches));
  const tail=travel*zone*diff*(.45+irregular*.26*mid);
  const ghost=diff*zone*(.2+.22*irregular*mid);
  const d1=shift+tail*.24,d2=shift+tail*.55,d3=shift+tail;
  for(let k=0;k<4;k++){
   const core=sample(input,w,h,x+dx*shift,y+dy*shift,k);
   const smear=sample(input,w,h,x+dx*d1,y+dy*d1,k)*.53+
    sample(input,w,h,x+dx*d2,y+dy*d2,k)*.31+
    sample(input,w,h,x+dx*d3,y+dy*d3,k)*.16;
   out[i+k]=core+(smear-core)*ghost;
  }
 }
 return out;
}
// Optical density and uneven transfer are computed on the printed image.
// Short-side coordinates keep roughness comparable across preview and export.
function fadedToner(src,w,h,p,a){
 const out=src.slice(),short=Math.min(w,h),loss=p.loss/100,grain=p.grain/100;
 const scale=Math.max(2,short*p.scale/100),speck=Math.max(1.35,short/465);
 const step=Math.max(1,Math.floor(short/200)),cols=Math.ceil(w/step)+1,rows=Math.ceil(h/step)+1;
 const density=new Float32Array(cols*rows);
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  const u=x*step/scale,v=y*step/scale;
  density[y*cols+x]=.7*noise(u,v,p.seed)+.3*noise(u*3.1,v*3.1,p.seed+19);
 }
 const paper=rgb(p.paperColor),ink=rgb(p.inkColor);
 for(let y=0;y<h;y++){
  const fy=y/step,iy=Math.floor(fy),vy=fy-iy;
  for(let x=0;x<w;x++){
   const i=(y*w+x)*4;
   if(!src[i+3]){out[i]=out[i+1]=out[i+2]=0;continue;}
   const fx=x/step,ix=Math.floor(fx),ux=fx-ix,j=iy*cols+ix;
   const d=(density[j]*(1-ux)+density[j+1]*ux)*(1-vy)+(density[j+cols]*(1-ux)+density[j+cols+1]*ux)*vy;
   const luminance=(.2126*src[i]+.7152*src[i+1]+.0722*src[i+2])/255;
   const original=Math.pow(1-luminance,1.12);
   const patch=clamp((d-.22)*1.7);
   const lifted=clamp(original-loss*a*(.1+.44*patch)*Math.pow(original,.48));
   const t=noise((x+y*.3)/speck,(y-x*.3)/speck,p.seed+53);
   const fleck=clamp((t-.52)*2.65);
   const dropout=grain*a*fleck*(.16+.84*patch)*(1-.68*original)*Math.min(1,lifted*5);
   const coverage=clamp(lifted-dropout);
   const paperNoise=(t-.5)*8*grain*a;
   for(let c=0;c<3;c++){
    const printed=paper[c]+(ink[c]-paper[c])*coverage+paperNoise*(1-coverage);
    out[i+c]=src[i+c]+(printed-src[i+c])*a;
   }
  }
 }
 return out;
}
// Sheet shading and pulp are independent from image geometry. The light
// crosses the paper at an angle; fine fibers use two crossing orientations.
function finePaper(src,w,h,p,a){
 const out=src.slice(),short=Math.min(w,h),scale=Math.max(2,short*p.scale/100);
 const warp=short*p.warp*a/100,grain=p.grain*a/100,relief=p.relief*a/100;
 const f=Math.max(.82,short/780),step=Math.max(1,Math.floor(short/168));
 const cols=Math.ceil(w/step)+1,rows=Math.ceil(h/step)+1;
 const pulp=new Float32Array(cols*rows),slope=new Float32Array(cols*rows);
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  const i=y*cols+x,u=x*step,v=y*step;
  const height=field(u,v,scale,p.seed);
  pulp[i]=height;
  slope[i]=height-field(u-scale*.06,v-scale*.08,scale,p.seed);
 }
 const input=warp?premultiply(src):null;
 const c0=.035*p.warmth*a,c1=.012*p.warmth*a,c2=-.05*p.warmth*a;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,ux=x/step,uy=y/step,ix=Math.floor(ux),iy=Math.floor(uy);
  const fx=ux-ix,fy=uy-iy,j=iy*cols+ix;
  const m00=(1-fx)*(1-fy),m10=fx*(1-fy),m01=(1-fx)*fy,m11=fx*fy;
  const tone=pulp[j]*m00+pulp[j+1]*m10+pulp[j+cols]*m01+pulp[j+cols+1]*m11;
  const shade=slope[j]*m00+slope[j+1]*m10+slope[j+cols]*m01+slope[j+cols+1]*m11;
  const dx=warp*(tone-.5)*1.5,dy=warp*shade*2;
  const alpha=warp?sample(input,w,h,x+dx,y+dy,3):src[i+3];
  out[i+3]=alpha;
  if(!alpha){out[i]=out[i+1]=out[i+2]=0;continue;}
  const fiber1=noise((x+y*.6)/(f*8),(y-x*.6)/f,p.seed+113);
  const fiber2=noise((y+x*.34)/(f*5.2),(x-y*.34)/(f*1.25),p.seed+53);
  const fleck=noise(x/(f*2.7),y/(f*2.7),p.seed+71)-.5;
  const fibers=(fiber1-.5)*17+(fiber2-.5)*10+fleck*12;
  const paper=relief*(shade*51+(tone-.5)*24);
  for(let k=0;k<3;k++){
   const val=warp?sample(input,w,h,x+dx,y+dy,k)*255/alpha:src[i+k];
   const response=.42+.58*val/255;
   out[i+k]=val+(paper+grain*fibers)*response+(k===0?c0:k===1?c1:c2);
  }
 }
 return out;
}
// A translucent sheet scatters a fraction of the print. Keep the unscattered
// core and the original alpha rather than blurring the silhouette or the type away.
function vellumFrame(src,w,h,p,a){
 const out=src.slice(),short=Math.min(w,h),veil=p.veil/100*a,contact=p.contact/100;
 const scatter=(.2+(1-contact)*.62)*a;
 const mist=p.radius>0?gaussian(premultiply(src),w,h,short*p.radius/100*a):null;
 const tint=rgb(p.color),sheet=Math.max(2,short*.31),fiber=p.fiber/100*a;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;
  if(!src[i+3]){out[i]=out[i+1]=out[i+2]=0;continue;}
  const u=(x+y*.52)/short,v=(y-x*.52)/short;
  const density=field(x,y,sheet,p.seed)-.5;
  const texture=fiber?noise(u*104,v*455,p.seed+43)-.5:0;
  const weight=scatter*(.7+clamp(.3+density));
  const l=(src[i]*.2126+src[i+1]*.7152+src[i+2]*.0722)/255;
  const veilWeight=veil*(.12+.31*(1-l)+density*.23);
  for(let k=0;k<3;k++){
   const softened=mist&&mist[i+3]>1e-6?mist[i+k]*255/mist[i+3]:src[i+k];
   const transmitted=src[i+k]+(softened-src[i+k])*weight;
   out[i+k]=transmitted+(tint[k]-transmitted)*veilWeight+texture*fiber*11;
  }
 }
 return out;
}
export function surfaceFrame(src,w,h,e){const a=clamp(e.amount/100);if(!a)return src.slice();const p={...Object.fromEntries(Object.entries(surfaceSpecs[e.type].params).map(([k,v])=>[k,v.value])),...e.params};if(e.type==='vellum')return vellumFrame(src,w,h,p,a);if(e.type==='fadedToner')return fadedToner(src,w,h,p,a);if(e.type==='paperSurface'&&p.profile==='Carta fine')return finePaper(src,w,h,p,a);const short=Math.min(w,h),input=premultiply(src),out=new Float32Array(src.length),scale=short*(p.scale??12)/100;
 if(e.type==='gaussianSoft')return encode(gaussian(input,w,h,short*p.radius/100*a));
 if(e.type==='textureSoft'){
  const sigma=short*p.radius/100*a,levels=[input,...[.25,.5,1].map(f=>gaussian(input,w,h,sigma*f))];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const t=clamp(.5+(field(x,y,scale,p.seed)-.5)*(1+p.contrast/15))*3,lo=Math.min(2,Math.floor(t)),f=t-lo;for(let k=0;k<4;k++)out[(y*w+x)*4+k]=levels[lo][(y*w+x)*4+k]*(1-f)+levels[lo+1][(y*w+x)*4+k]*f;}return encode(out);
 }
 const angle=(p.angle??0)*Math.PI/180,dx=Math.cos(angle),dy=Math.sin(angle);
 if(e.type==='scanSmear'&&p.profile==='A scatti')return encode(slipScan(input,out,w,h,p,a,dx,dy));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;
  if(e.type==='paperSurface'){
   const f=field(x,y,scale,p.seed),gx=field(x+scale*.04,y,scale,p.seed)-field(x-scale*.04,y,scale,p.seed),gy=field(x,y+scale*.04,scale,p.seed)-field(x,y-scale*.04,scale,p.seed),warp=short*p.warp/100*a,sx=x+gx*warp*12,sy=y+gy*warp*12;
   const fibers=noise(x/short*850,y/short*120,p.seed+87)-.5,shade=(gx-gy)*p.relief*.7+(f-.5)*p.relief*.1+fibers*p.grain*.15;
   const alpha=sample(input,w,h,sx,sy,3);out[i+3]=alpha;for(let k=0;k<3;k++)out[i+k]=clamp(sample(input,w,h,sx,sy,k)+(shade+[.035,.012,-.05][k]*p.warmth)*a*alpha/255,0,alpha);
  }else{
   let length=short*(p.radius??p.distance)/100*a,shift=0,oneSided=false;
   if(e.type==='scanSmear'){
    const u=(x-w/2)*dx+(y-h/2)*dy+w/2,v=-(x-w/2)*dy+(y-h/2)*dx,mask=Math.exp(-.5*((u/w*100-p.position)/(p.width/3))**2),irregular=p.irregularity/100;
    const row=.65*noise(v/short*35,0,p.seed)+.35*noise(v/short*170,0,p.seed+9);length*=mask*(1-irregular+irregular*row*1.8);shift=length*(row-.5)*.8;length*=p.diffusion/100;oneSided=true;
   }
   const count=25;for(let k=0;k<4;k++){let val=0,weight=0;for(let t=0;t<count;t++){const u=t/(count-1),d=shift+length*(oneSided?u:u-.5),wt=oneSided?Math.exp(-u*3):1;val+=sample(input,w,h,x+d*dx,y+d*dy,k)*wt;weight+=wt;}out[i+k]=val/weight;}
  }
 }return encode(out);
}
