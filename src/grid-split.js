import {clamp} from './masks.js?v=4.1.1';
const n=(label,value,min,max)=>({label,value,min,max,step:1});
const choices=(label,value,options)=>({label,value,options});
export const gridSpecs={gridSplit:{name:'Griglia sfasata / Grid Split',group:'Distorsione',params:{
 columns:n('Colonne',6,1,24),rows:n('Righe',5,1,24),
 offsetX:n('Sfasamento X %',25,-100,100),offsetY:n('Sfasamento Y %',12,-100,100),
 order:choices('Schema','Per fasce',['Per fasce','A scacchiera']),
 gap:n('Fuga %',5,0,50),finish:choices('Finitura fughe','Colore',['Colore','Trasparente']),
 tint:{label:'Colore fughe',value:'#171a20',color:true}
}}};

function gridAxis(size,count,gap,offset){
 const pitch=size/count,cell=new Uint8Array(size),coverage=new Float32Array(size),
 minus=new Float64Array(size),plus=new Float64Array(size);
 const solid=p=>{const cell=Math.floor(p/pitch);return cell*(pitch-gap)+clamp(p-cell*pitch-gap*.5,0,pitch-gap);};
 for(let i=0;i<size;i++){
  const p=i+.5,t=Math.min(count-1,Math.floor(p/pitch));
  cell[i]=t;
  // Integrate gaps in pixel space, including subpixel-width lines.
  coverage[i]=gap>0?clamp(solid(i+1)-solid(i)):1;
  minus[i]=clamp(i-offset*pitch,0,size-1);
  plus[i]=clamp(i+offset*pitch,0,size-1);
 }
 return {cell,coverage,minus,plus};
}
export function splitFrame(src,w,h,p,amount){
 if(!amount||(!p.gap&&!p.offsetX&&!p.offsetY))return src.slice();
 const out=new Uint8ClampedArray(src.length),a=amount/100;
 const cols=Math.round(p.columns),rows=Math.round(p.rows),gap=Math.min(w/cols,h/rows)*p.gap/100;
 const C=gridAxis(w,cols,gap,p.offsetX/100),R=gridAxis(h,rows,gap,p.offsetY/100);
 const chess=p.order==='A scacchiera',colored=p.finish==='Colore';
 const color=parseInt(p.tint.slice(1),16),r=color>>16,g=color>>8&255,b=color&255;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=4*(y*w+x),cx=C.cell[x],cy=R.cell[y],odd=(cx+cy)%2;
  const sx=(chess?odd:cy%2)?C.minus[x]:C.plus[x];
  const sy=(chess?odd:cx%2)?R.minus[y]:R.plus[y];
  const X=Math.floor(sx),Y=Math.floor(sy),u=sx-X,v=sy-Y;
  const j=4*(Y*w+X),k=X+1<w?j+4:j,m=Y+1<h?j+w*4:j,n=Y+1<h?k+w*4:k;
  const cover=C.coverage[x]*R.coverage[y];
  const A=src[j+3]*a*cover*(1-u)*(1-v),B=src[k+3]*a*cover*u*(1-v);
  const D=src[m+3]*a*cover*(1-u)*v,E=src[n+3]*a*cover*u*v;
  const O=src[i+3]*(1-a),G=colored?255*a*(1-cover):0,sum=A+B+D+E+O+G;
  out[i+3]=sum;
  if(out[i+3]){
   out[i]=(src[j]*A+src[k]*B+src[m]*D+src[n]*E+src[i]*O+r*G)/sum;
   out[i+1]=(src[j+1]*A+src[k+1]*B+src[m+1]*D+src[n+1]*E+src[i+1]*O+g*G)/sum;
   out[i+2]=(src[j+2]*A+src[k+2]*B+src[m+2]*D+src[n+2]*E+src[i+2]*O+b*G)/sum;
  }
 }
 return out;
}
