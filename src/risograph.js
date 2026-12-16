import {hash} from './masks.js?v=4.1.1';

const n=(label,value,min=0,max=100,step=1)=>({label,value,min,max,step});
const color=(label,value)=>({label,value,color:true});
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
const plateViews=['Composita','Solo ombre','Solo toni caldi','Solo mezzitoni'];
export const risoSpecs={
 risoPlates:{
  name:'Risograph · tre inchiostri',group:'Stampa',
  description:'Stampa in tre passaggi: ombre, toni caldi e mezzitoni si sovrappongono sulla carta.',
  params:{
   paperColor:color('Colore carta','#f3ead4'),
   plateView:{label:'Vista lastre',value:plateViews[0],options:plateViews},
   shadowsColor:color('Inchiostro ombre','#253962'),shadows:n('Copertura ombre',94),
   warmColor:color('Inchiostro toni caldi','#df543a'),warm:n('Copertura toni caldi',78),
   midColor:color('Inchiostro mezzitoni','#deb050'),mid:n('Copertura mezzitoni',64),
   texture:{label:'Trama inchiostro',value:'Regolare',options:['Regolare','Porosa']},grain:n('Grana inchiostro',62),screen:n('Passo retino %',.95,.3,2.4,.05),
   registration:n('Fuori registro %',.38,0,2,.02),seed:n('Seed',42,0,65535)
  }
 }
};
const plates=[
 {angle:15,shift:[0,0],ink:'shadowsColor',amount:'shadows'},
 {angle:52,shift:[1,-.46],ink:'warmColor',amount:'warm'},
 {angle:79,shift:[-.74,.62],ink:'midColor',amount:'mid'}
];

// An ordered threshold on each rotated plate with seed-stable irregular ink transfer.
function dotTransfer(c,u,v,aa,grain,seed){
 if(c<=0)return 0;
 const row=Math.floor(v),col=Math.floor(u);
 const fx=u-col-.5,fy=v-row-.5;
 const d=Math.min(1,Math.abs(fx)+Math.abs(fy));
 const ordered=d<.5?2*d*d:1-2*(1-d)*(1-d);
 const mottled=hash(col,row,seed)-.5;
 const threshold=clamp(ordered+mottled*.18*grain);
 const dot=clamp(.5+(c-threshold)/aa);
 return .39*c+.61*dot;
}

// Two scales of paper contact produce clustered pinholes and uneven deposits.
function contact(x,y,seed){
 const ix=Math.floor(x),iy=Math.floor(y);
 const u=x-ix,v=y-iy,fx=u*u*(3-2*u),fy=v*v*(3-2*v);
 const a=hash(ix,iy,seed),b=hash(ix+1,iy,seed),c=hash(ix,iy+1,seed),d=hash(ix+1,iy+1,seed);
 return (a+(b-a)*fx)*(1-fy)+(c+(d-c)*fx)*fy;
}
function porousTransfer(c,u,v,aa,grain,seed){
 const broad=contact(u*.13,v*.16,seed+129);
 const pore=contact(u*2.15,v*2.15,seed+173);
 const patch=(broad-.5)*.48*grain;
 const shiftU=(contact(u*.35,v*.31,seed+211)-.5)*.96*grain;
 const shiftV=(contact(u*.31,v*.36,seed+317)-.5)*.96*grain;
 const transfer=dotTransfer(clamp(c+patch*c),u+shiftU,v+shiftV,aa,grain,seed);
 const loss=clamp((pore-.45)*2.65)*grain*(.14+.66*broad);
 return transfer*(1-loss);
}

export function printRisograph(src,w,h,e){
 const a=clamp(e.amount/100);
 if(!a)return src.slice();
 const p={...Object.fromEntries(Object.entries(risoSpecs.risoPlates.params).map(([k,v])=>[k,v.value])),...e.params};
 const out=src.slice(),short=Math.min(w,h),paper=rgb(p.paperColor);
 const pitch=Math.max(2.4,short*p.screen/100),aa=clamp(1.05/pitch,.13,.46),grain=p.grain/100*a;
 const displacement=short*p.registration/100*a;
 const inkTransfer=p.texture==='Porosa'&&grain>0?porousTransfer:dotTransfer;
 // A solo proof shares the composite’s exact screen phase and displacement.
 const solo=plateViews.indexOf(p.plateView)-1;
 const networks=plates.map(({angle,shift,ink,amount},j)=>{
  const phaseX=hash(j,8,p.seed)*.99,phaseY=hash(j,21,p.seed)*.99;
  const ix=Math.round(shift[0]*displacement),iy=Math.round(shift[1]*displacement);
  return {phaseX,phaseY,ix,iy,seed:p.seed+113*j,
   c:Math.cos(angle*Math.PI/180)/pitch,s:Math.sin(angle*Math.PI/180)/pitch,
   tint:rgb(p[ink]).map(k=>1-k/255),strength:p[amount]/100};
 });
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;
  if(!src[i+3]){out[i]=out[i+1]=out[i+2]=0;continue;}
  let tr=1,tg=1,tb=1;
  for(let j=0;j<3;j++){
   const k=networks[j];if(!k.strength||(solo>=0&&j!==solo))continue;
   const o=(clamp(y+k.iy,0,h-1)*w+clamp(x+k.ix,0,w-1))*4;
   if(!src[o+3])continue;
   const r=src[o]/255,g=src[o+1]/255,b=src[o+2]/255,dark=1-(r*.2126+g*.7152+b*.0722);
   const temperature=r-b,chroma=Math.max(r,g,b)-Math.min(r,g,b);
   let coverage;
   if(j===0)coverage=clamp((dark-.16)*1.25-temperature*.47);
   else if(j===1)coverage=clamp(dark*(1.17-.52*dark)+temperature*.69-.10);
   else coverage=clamp(dark*(1.32-.78*dark)+temperature*.26+chroma*.10-.085);
   coverage*=k.strength*src[o+3]/255;
   const u=x*k.c+y*k.s+k.phaseX,v=-x*k.s+y*k.c+k.phaseY;
   const transfer=inkTransfer(coverage,u,v,aa,grain,k.seed);
   // Each film absorbs light transmitted by the previous film.
   tr*=1-transfer*k.tint[0];tg*=1-transfer*k.tint[1];tb*=1-transfer*k.tint[2];
  }
  const sc=Math.max(1,short/780),flutter=(hash(Math.floor(x/sc),Math.floor(y/sc),p.seed+499)-.5)*grain*8;
  out[i]=src[i]+(paper[0]*tr+flutter-src[i])*a;
  out[i+1]=src[i+1]+(paper[1]*tg+flutter-src[i+1])*a;
  out[i+2]=src[i+2]+(paper[2]*tb+flutter-src[i+2])*a;
 }
 return out;
}
