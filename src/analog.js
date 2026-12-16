import {hash,clamp} from './masks.js?v=4.1.1';
const number=(label,value,min=0,max=100)=>({label,value,min,max,step:1});
const common={speed:number('Velocità',35),seed:number('Seed',42,0,65535)};
export const analogSpecs={
 analogError:{name:'Analog Error',group:'Analogico',params:{distortion:number('Perdita sincronismo',70),chroma:number('Separazione colore',75),bands:number('Bande di disturbo',60),noise:number('Rumore',35),...common}},
 damagedVHS:{name:'VHS rovinata',group:'Analogico',params:{profile:{label:'Profilo VHS',value:'Classico',options:['Classico','Nastro consumato']},tracking:number('Tracking',55),bleed:number('Sbavatura colore',65),dropout:number('Usura nastro',45),noise:number('Rumore',25),...common}},
 tvStatic:{name:'Statica TV',group:'Analogico',params:{density:number('Densità',85),size:number('Dimensione grana',2,1,12),bands:number('Interferenze',35),color:{label:'Colore',value:'Mono',options:['Mono','RGB']},...common}}
};
const tapeOffsets=[0,.42,1,-.28],tapeWeights=[.28,.32,.28,.12];
function wornTape(src,w,h,p,amount,tick,seed,out){
 const tracking=p.tracking/100,bleed=p.bleed/100,wear=p.dropout/100,noise=p.noise/100;
 if(!tracking&&!bleed&&!wear&&!noise)return out;
 const delay=w*.018*bleed;
 for(let y=0;y<h;y++){
  const v=(y+.5)/h,row=Math.floor(v*480);
  const bottom=Math.max(0,1-(1-v)/(.018+.046*tracking));
  const slip=Math.sin(v*28+tick*.19)*.0015+(hash(row,0,seed)-.5)*.003;
  const shift=w*tracking*(slip+bottom*bottom*(.011+(hash(row,1,seed)-.5)*.052));
  // Short, row-local losses of signal, rather than bright rectangular blocks.
  const lost=wear>0&&hash(row,2,seed)<wear*.145;
  const start=hash(row,3,seed)*.88,length=(.025+hash(row,4,seed)*.24)*(.45+.55*wear);
  for(let x=0;x<w;x++){
   const i=(y*w+x)*4;
   if(!src[i+3])continue;
   let y0=0,baseWeight=0,r=0,g=0,b=0,cw=0;
   // Weight neighbouring colour by coverage so cutouts cannot pick up hidden RGB.
   for(let j=0;j<(delay?4:1);j++){
    const sx=clamp(x+shift-delay*tapeOffsets[j],0,w-1),ix=Math.floor(sx),f=sx-ix;
    const a=(y*w+ix)*4,d=ix+1<w?a+4:a;
    const wa=(1-f)*src[a+3],wb=f*src[d+3],weight=wa+wb;
    if(!weight)continue;
    const rr=(src[a]*wa+src[d]*wb),gg=(src[a+1]*wa+src[d+1]*wb),bb=(src[a+2]*wa+src[d+2]*wb);
    if(j===0){y0=.299*rr+.587*gg+.114*bb;baseWeight=weight;}
    const t=tapeWeights[j];
    r+=rr*t;g+=gg*t;b+=bb*t;cw+=weight*t;
   }
   const original=.299*src[i]+.587*src[i+1]+.114*src[i+2];
   const luma=baseWeight?y0/baseWeight:original;
   const avg=cw?(.299*r+.587*g+.114*b)/cw:original;
   const saturation=1-.33*bleed-.18*bottom*tracking;
   const dust=noise?(hash(Math.floor(x/w*960),row,seed+313)-.5)*22*noise:0;
   const local=x/w-start;
   const streak=lost&&local>0&&local<length?Math.min(1,local/(length*.15),1-local/length)*wear*73:0;
   const base=luma+dust+streak;
   const cr=cw?r/cw-avg:src[i]-original,cg=cw?g/cw-avg:src[i+1]-original,cb=cw?b/cw-avg:src[i+2]-original;
   out[i]+=amount*(base+cr*saturation-src[i]);
   out[i+1]+=amount*(base+cg*saturation-src[i+1]);
   out[i+2]+=amount*(base+cb*saturation-src[i+2]);
  }
 }
 return out;
}
export function analogFrame(src,w,h,e,ratio=1,time=0){
 const spec=analogSpecs[e.type],p={...Object.fromEntries(Object.entries(spec.params).map(([k,v])=>[k,v.value])),...e.params};
 const out=src.slice(),amount=e.amount/100;
 if(!amount)return out;
 if(e.type==='damagedVHS'&&p.profile==='Nastro consumato'){
  const tick=Math.floor(time*p.speed*.6);
  return wornTape(src,w,h,p,amount,tick,p.seed+tick*101,out);
 }
 for(const key of ['distortion','chroma','bands','noise','tracking','bleed','dropout'])if(key in p)p[key]*=amount;
 const tick=Math.floor(time*p.speed*.6),seed=p.seed+tick*101;
 const at=(x,y,k)=>src[(y*w+clamp(Math.round(x),0,w-1))*4+k];
 for(let y=0;y<h;y++){
  const v=y/h,row=Math.floor(v*480),band=Math.floor(v*24);
  const bandNoise=hash(band,0,seed),lineNoise=hash(row,1,seed)-.5;
  const tear=bandNoise>.74?lineNoise*w*.18:0;
  const wave=Math.sin(v*31+Math.sin(v*127)*2+tick*.3);
  for(let x=0;x<w;x++){
   const i=(y*w+x)*4;
   if(e.type==='tvStatic'){
    const cell=Math.max(.5,p.size*ratio),xx=Math.floor(x/cell),yy=Math.floor(y/cell);
    const interference=Math.sin(v*90+tick*.4)*p.bands*.6;
    for(let k=0;k<3;k++){
     const snow=hash(xx,yy,seed+(p.color==='RGB'?k*991:0))*255+interference;
     const affected=hash(xx,yy,seed+7919)<p.density/100;
     out[i+k]=src[i+k]+(affected?(snow-127.5)*amount*2:0);
    }
    continue;
   }
   const analog=e.type==='analogError';
   const shift=analog?(wave*w*.045+tear*p.bands/100)*p.distortion/100
    :(lineNoise*w*.012+tear*.3)*p.tracking/100;
   const separation=w*(analog?p.chroma*.00022:p.bleed*.00008);
   const noise=(hash(Math.floor(x/Math.max(1,ratio)),row,seed)-.5)*p.noise*1.6;
   const drop=!analog&&hash(Math.floor(x/w*32),row,seed+5)>1-p.dropout*.0008;
   const headSwitch=!analog&&v>1-amount*(.09-Math.sin(tick*.12)*.015);
   for(let k=0;k<3;k++){
    const sx=x+shift+(k-1)*separation;
    let value=at(sx,y,k);
    if(!analog){
     value=value*.6+at(sx-separation,y,k)*.25+at(sx-2*separation,y,k)*.15;
     value=value*(1-.14*amount)+15*amount;
    }
    if(analog){
     const carrier=Math.sin(x/w*230+v*140+(k*2.094)+wave*4);
     value+=carrier*p.chroma*.85;
     if(bandNoise>.74)value*=1-p.bands*.009;
    }
    if(drop)value=210+noise;
    if(headSwitch)value=at(x+shift+w*.04*amount,y,k)*.5+hash(x,row,seed)*100;
    value+=noise;
    value*=1-(row%2)*.12*amount;
    out[i+k]=clamp(value,0,255);
   }
  }
 }
 return out;
}
