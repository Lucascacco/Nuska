const n=(label,value,min,max,step=1)=>({label,value,min,max,step});
export const glassSpecs={reededGlass:{name:'Vetro rigato',group:'Distorsione',params:{
 center:n('Posizione lastra %',51,0,100),band:n('Larghezza lastra %',48,5,100),angle:n('Rotazione righe °',0,-180,180),
 pitch:n('Passo righe %',3.6,.6,12,.1),bend:n('Rifrazione %',37,0,100),chroma:n('Dispersione %',9,0,100),
 haze:n('Morbidezza %',14,0,100),seam:n('Bordi della lastra %',9,0,50),
 depth:n('Sdoppiamento %',0,0,100),reflection:n('Riflessi %',0,0,100), variation:n('Irregolarità %',0,0,100)
}}};
const unit=x=>Math.max(0,Math.min(1,x));
function smooth(x){x=unit(x);return x*x*(3-2*x);}
export function reededFrame(src,w,h,p,amount){
 const out=src.slice(),depth=(p.depth||0)/100,refl=(p.reflection||0)/100,variation=(p.variation||0)/100;
 if(!amount||!w||!h||(!p.bend&&!p.chroma&&!p.haze&&!depth&&!refl))return out;
 const r=p.angle*Math.PI/180,nx=Math.cos(r),ny=Math.sin(r),span=Math.abs(nx)*w+Math.abs(ny)*h;
 const mid=(p.center/100-.5)*span,half=p.band/200*span,pitch=Math.min(w,h)*p.pitch/100;
 const edge=p.seam*half/50,mix=amount/100,soft=p.haze/100,shift=p.bend/100,prism=p.chroma/100;
 const xs=new Float64Array(w);for(let x=0;x<w;x++)xs[x]=(x+.5-w/2)*nx-mid;
 const extent=Math.abs(ny)*w+Math.abs(nx)*h;
 const toLinear=x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;};
 const toByte=x=>255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055);
 const reflected=[.81,.88,.95];
 // Premultiplied filtering: transparent neighboring RGB cannot bleed into the pane.
 function optic(x,y,k,fallback,ds){
  x=Math.max(0,Math.min(w-1,x+nx*ds));y=Math.max(0,Math.min(h-1,y+ny*ds));
  const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,x1=Math.min(X+1,w-1),y1=Math.min(Y+1,h-1);
  const a=(Y*w+X)*4,b=(Y*w+x1)*4,c=(y1*w+X)*4,d=(y1*w+x1)*4;
  const A=src[a+3]*(1-u)*(1-v),B=src[b+3]*u*(1-v),C=src[c+3]*(1-u)*v,D=src[d+3]*u*v,den=A+B+C+D;
  return den?(src[a+k]*A+src[b+k]*B+src[c+k]*C+src[d+k]*D)/den:fallback;
 }
 for(let y=0;y<h;y++){
  const yp=(y+.5-h/2)*ny;
  for(let x=0;x<w;x++){
   const j=(y*w+x)*4,q=xs[x]+yp,dist=half-Math.abs(q);if(dist<=0||!src[j+3])continue;
   const strength=mix*(edge?smooth(dist/edge):1);
   const along=(-(x+.5-w/2)*ny+(y+.5-h/2)*nx)/extent,u=q/half;
   const cell=q/pitch;
   const irregularity=variation*(.10*Math.sin(cell*.52+along*6.7)+.062*Math.sin(cell*.97-along*4.4));
   const phi=(cell+.5+irregularity)*Math.PI*2;
   const normal=Math.sin(phi),slope=Math.cos(phi),shoulder=Math.abs(slope);
   const ds=normal*pitch*(.95+.24*shoulder)*shift,spread=normal*prism*pitch*.48;
   // A second transmitted path widens and duplicates edges along the flute normal.
   const ghost=ds-pitch*depth*(.38+.96*normal),veil=depth*(.17+.28*shoulder);
   const softness=soft*pitch*(.065+.18*(1-shoulder))+depth*pitch*(.035+.13*shoulder);
   let light=0,shade=0,natural=0;
   if(refl){
    // A broad off-axis window reflected in the rounded ribs, not sampled from the artwork.
    const v=along;
    const window=smooth((.39-v-.20*u)/.40)*smooth((v+.57+.09*u)/.23);
    const across=.64+.36*smooth((u+1)/1.8);
    const spec=smooth(1-Math.abs(normal-.50)/.25)*smooth((slope+.24)/.78);
    const secondary=smooth(1-Math.abs(normal+.79)/.32)*smooth((slope+.33)/.92);
    const face=smooth((normal+.6)/1.6)*smooth((slope+.25)/1.1);
    light=refl*(window*across*(.56*spec+.14*secondary+.16*face)+.28*smooth(1-dist/Math.max(1,pitch*.20)));
    shade=refl*(.12+.05*(1-window))*smooth((-normal+.18)/1.10);
    if(variation){
     // The reflected window occupies a patch of the surface; the highlight
     // responds to the local normal and softly disappears beyond that patch.
     const acrossWindow=smooth((u+.72)/.39)*smooth((.83-u)/.48);
     const windowEnd=smooth((.07-along-.34*u)/.44);
     const broken=.31+.69*smooth(.48+.30*Math.sin(cell*1.72+along*6.2)+.18*Math.sin(cell*.71-along*9.5));
     const peak=.66+.16*Math.sin(cell*.57+along*4.7);
     const lobe=smooth(1-Math.abs(normal-peak)/(.29+.09*broken))*smooth((slope+.1)/.75);
     const spill=smooth(1-Math.abs(normal-peak+.18)/.56)*smooth((slope+.26)/.90);
     natural=refl*acrossWindow*windowEnd*broken*(.145*lobe+.038*spill);
    }
   }
   for(let k=0;k<3;k++){
    const v=src[j+k],d=ds+spread*(k===0?1:k===2?-1:0);let sample=optic(x,y,k,v,d);
    if(softness)sample=.56*sample+.22*(optic(x,y,k,v,d-softness)+optic(x,y,k,v,d+softness));
    if(veil)sample+=(optic(x,y,k,v,ghost)-sample)*veil;
    if(refl){
     const straight=sample*(1-shade),graphic=straight+((k===0?246:k===1?252:255)-straight)*light;
     if(variation){
      const real=toByte(toLinear(sample)*(1-(.035*refl+natural*.25))+reflected[k]*natural);
      sample=graphic+(real-graphic)*variation;
     }else sample=graphic;
    }
    out[j+k]=v+(sample-v)*strength;
   }
  }
 }
 return out;
}
