// Original CPU image treatments inspired by analog signal and optical processes.
// These are artistic models, not broadcast-standard encoders or film-stock profiles.
import {sampleChannel} from './sampling.js?v=4.1.1';
import {hash,clamp} from './masks.js?v=4.1.1';
const n=(label,value,min=0,max=100,step=1)=>({label,value,min,max,step});
const c=(label,value,options)=>({label,value,options});
const clock={speed:n('Velocità',25),seed:n('Seed',42,0,65535)};
export const signalSpecs={
 jpegGlitch:{name:'JPEG glitch · byte corruption',group:'Digitale',async:true,description:'Corrompe i dati compressi di una copia JPEG; diverso dalla simulazione DCT.',params:{quality:n('Qualità codifica JPEG',70,5,95),damage:n('Byte alterati',12,1,80),seed:n('Seed',42,0,65535)}},
 composite:{name:'Segnale composito · NTSC / PAL',group:'Analogico',description:'Sbavatura cromatica, dot crawl e interferenza fra luminanza e colore.',params:{profile:c('Profilo segnale','Classico',['Classico','Ricezione morbida']),standard:c('Standard','NTSC',['NTSC','PAL']),bandwidth:n('Perdita banda colore',60),delay:n('Ritardo colore %',.6,-3,3,.1),crosstalk:n('Diafonia luma / croma',45),phase:n('Errore fase °',12,-90,90),ringing:n('Ringing dei contorni',25),...clock}},
 fmSignal:{name:'FM · sintetizzatore video',group:'Analogico',description:'La luminanza modula una portante: incisioni, bande e contorni elettronici.',params:{frequency:n('Cicli portante',80,2,240),drive:n('Deviazione FM',65),phase:n('Fase °',0,-180,180),axis:c('Scansione','X',['X','Y']),color:c('Colore','source',['source','mono']),...clock}},
 trackingRoll:{name:'Tracking / vertical hold',group:'Analogico',description:'Scorrimento verticale, strappo localizzato e jitter delle righe.',params:{position:n('Posizione strappo %',75),width:n('Altezza strappo %',12,1,80),tear:n('Spostamento strappo %',18,-50,50),roll:n('Scorrimento verticale %',8,-100,100),jitter:n('Instabilità righe',20),...clock}},
 filmTransport:{name:'Pellicola · polvere e trascinamento',group:'Analogico',description:'Gate weave, variazioni di esposizione, polvere e graffi indipendenti dalla grana.',params:{weave:n('Instabilità fotogramma',20),flicker:n('Sfarfallio esposizione',15),dust:n('Polvere',35),scratches:n('Graffi verticali',30),...clock}},
 filmColor:{name:'Pellicola · risposta colore',group:'Analogico',description:'Curva di densità, compressione luci e dominanti separate per ombre e luci.',params:{profile:c('Risposta','Negativo caldo',['Negativo caldo','Diapositiva','Sbiadita','Cross process','Istantanea']),contrast:n('Contrasto curva',40),fade:n('Nero sollevato',12),warmth:n('Calore luci',25,-100,100)}},
 barrelBlur:{name:'Lente · morbidezza periferica',group:'Luce',description:'Sfocatura radiale progressiva ai bordi, con centro ottico regolabile.',params:{radius:n('Sfocatura %',4,0,15,.1),clear:n('Centro nitido %',35,0,95),fringe:n('Dispersione cromatica',20),x:n('Centro X %',50),y:n('Centro Y %',50)}},
 edgeWarp:{name:'Edge Warp · deformazione contorni',group:'Distorsione',description:'Il gradiente di luminosità della sorgente sposta i pixel lungo i contorni.',params:{distance:n('Spostamento %',8,-30,30,.1),scale:n('Scala contorni %',1,.1,8,.1),direction:c('Direzione','Normale',['Normale','Tangente']),edge:c('Bordi','clamp',['clamp','mirror','repeat','transparent'])}},
 thermalPrint:{name:'Stampa termica / fax',group:'Stampa',description:'Profilo classico o testina a punti: soglia, diffusione del calore, usura e carta.',params:{profile:c('Profilo stampa','Classico',['Classico','Testina']),threshold:n('Soglia stampa',55),spread:n('Espansione inchiostro',45),wear:n('Usura testina',30),paper:n('Carta invecchiata',25),seed:n('Seed',42,0,65535)}}
};
const defaults=type=>Object.fromEntries(Object.entries(signalSpecs[type].params).map(([k,v])=>[k,v.value]));
const luma=(s,i)=>(s[i]*.299+s[i+1]*.587+s[i+2]*.114)/255;
const thermalScreen=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
// Artistic instant-print response: a soft shoulder and lifted, cool shadows,
// with separate luminance and chroma so fine detail is not blurred.
function instantPrint(src,out,i,p,a){
 if(!src[i+3])return;
 const y=(src[i]*.2126+src[i+1]*.7152+src[i+2]*.0722)/255;
 const contrast=p.contrast/100,fade=p.fade/100,warm=p.warmth/100;
 const toe=.025+.18*fade,shoulder=.9+.07*contrast;
 const shaped=y+(.36-.19*contrast)*y*(1-y)*(1-2*y);
 const density=toe+(shoulder-toe)*shaped;
 const cool=(1-y)*(1-y)*(.035+.055*fade),heat=warm*y*y*.115;
 const saturation=.74+.13*contrast-.15*fade;
 for(let k=0;k<3;k++){
  const v=src[i+k]/255;
  const tint=(k===0?-.72*cool+heat:k===1?.44*cool+heat*.26:.86*cool-heat*.7);
  const target=clamp(density+(v-y)*saturation+tint);
  out[i+k]=255*clamp(v+(target-v)*a);
 }
}
function thermalHead(src,out,w,h,p,a,seed){
 // Screen pitch is relative to the sheet, not the current preview dimensions.
 const pitch=Math.min(w,h)/320,step=Math.max(1,Math.round(pitch*.72));
 const spread=p.spread/100*a*.82,wear=p.wear/100*a,warm=p.paper/100*a;
 const columns=Array.from({length:Math.ceil(w/pitch)},(_,col)=>{
  const defect=hash(col,83,seed);
  return defect>.978?((defect-.978)/.022)**1.4*wear*.78:0;
 });
 const paper=[252,251-12*warm,248-30*warm],ink=[27,26,24];
 for(let y=0;y<h;y++){
  const row=Math.floor((y+.5)/pitch),band=hash(81,Math.floor(row/5),seed);
  const feed=band>.94?((band-.94)/.06)*wear*.2:0;
  for(let x=0;x<w;x++){
   const i=(y*w+x)*4;
   if(!src[i+3])continue;
   const col=Math.floor((x+.5)/pitch),light=luma(src,i);
   // Heat blooms only into adjacent visible material; transparent RGB cannot print.
   const before=(y*w+Math.max(0,x-step))*4,above=(Math.max(0,y-step)*w+x)*4;
   const shoulder=Math.max((light-luma(src,before))*src[before+3]/255,(light-luma(src,above))*src[above+3]/255*.65,0);
   const dot=thermalScreen[(row&3)*4+(col&3)];
   const effective=light-shoulder*spread;
   const white=clamp((.95-effective)/.13),solid=clamp((.14-effective)/.14);
   const coverage=solid+(1-solid)*white*white*clamp(.5+(p.threshold/100-effective)*1.6);
   const noise=hash(col,row,seed)-.5;
   const spot=(dot+.5)/16+noise*(.065+.09*wear);
   const activation=coverage<=0?0:coverage>=1?1:clamp((coverage-spot)*10+.5);
   const broken=(1-columns[col])*(1-feed);
   const mark=activation*broken*(.97+.05*noise);
   const grain=noise*(3+4*warm);
   for(let k=0;k<3;k++){
    const print=paper[k]+grain+(ink[k]-paper[k])*mark;
    out[i+k]=src[i+k]+(print-src[i+k])*a;
   }
  }
 }
 return out;
}
export function signalFrame(src,w,h,e){
 const p={...defaults(e.type),...e.params},out=src.slice(),a=e.amount/100;
 if(!a)return out;
 if(e.type==='jpegGlitch')throw Error('JPEG glitch richiede il renderer asincrono');
 const time=e.renderTime??0,t=time*(p.speed??0)/25,tick=Math.floor(t*12),seed=(p.seed??42),long=Math.max(w,h);
 if(e.type==='thermalPrint'&&p.profile==='Testina')return thermalHead(src,out,w,h,p,a,seed);
 const sample=(x,y,k,edge='clamp')=>sampleChannel(src,w,h,x,y,k,edge);
 const light=(x,y)=>(sample(x,y,0)*.299+sample(x,y,1)*.587+sample(x,y,2)*.114)/255;
 if(e.type==='composite'){
  // One scanline of YIQ plus prefix sums: bounded O(width * height), not a 2D blur.
  const Y=new Float32Array(w),I=new Float32Array(w),Q=new Float32Array(w),pi=new Float64Array(w+1),pq=new Float64Array(w+1),pa=new Float64Array(w+1);
  const radius=Math.round(w*.025*p.bandwidth/100*a),delay=w*p.delay/100*a,phase=p.phase*Math.PI/180*a;
  const soft=p.profile==='Ricezione morbida';
  const span=w*.027*p.bandwidth/100*a,taps=[1,3,6,9,10,9,6,3,1];
  const phaseShift=hash(0,0,seed);

  for(let y=0;y<h;y++){
   for(let x=0;x<w;x++){const j=(y*w+x)*4,r=src[j]/255,g=src[j+1]/255,b=src[j+2]/255,alpha=src[j+3]/255;
    Y[x]=.299*r+.587*g+.114*b;I[x]=.596*r-.274*g-.322*b;Q[x]=.211*r-.523*g+.312*b;
    pi[x+1]=pi[x]+I[x]*alpha;pq[x+1]=pq[x]+Q[x]*alpha;pa[x+1]=pa[x]+alpha;
   }
   if(soft){
    const readL=(pos,center)=>{const u=clamp(pos,0,w-1),k=Math.floor(u),f=u-k,z=Math.min(w-1,k+1);
     return center+(Y[k]-center)*(1-f)*src[(y*w+k)*4+3]/255+(Y[z]-center)*f*src[(y*w+z)*4+3]/255;};
    const sign=p.standard==='PAL'&&y%2?-1:1,co=Math.cos(phase*sign),si=Math.sin(phase*sign),pitch=w/900;
    for(let x=0;x<w;x++){
     const j=(y*w+x)*4;if(!src[j+3])continue;
     let iSum=0,qSum=0,ws=0;
     for(let q=0;q<9;q++){
      const u=clamp(x-delay+(q-4)*span/4,0,w-1),k=Math.floor(u),f=u-k,z=Math.min(w-1,k+1);
      const b=taps[q]*(1-f)*src[(y*w+k)*4+3]/255,d=taps[q]*f*src[(y*w+z)*4+3]/255;
      ws+=b+d;iSum+=I[k]*b+I[z]*d;qSum+=Q[k]*b+Q[z]*d;
     }
     const ii=ws?iSum/ws:I[x],qq=ws?qSum/ws:Q[x];
     const center=Y[x],left=readL(x-pitch,center),right=readL(x+pitch,center);
     const phaseGrid=2*Math.PI*((x+.5)/w*225+(y+.5)/h*260+t*.6+phaseShift);
     const cross=(right-left)*p.crosstalk/100*a*(p.standard==='PAL'?.27:.62);
     const yy=center+(2*center-left-right)*p.ringing/100*a*.30+cross*Math.sin(phaseGrid);
     const ci=ii*co-qq*si+cross*Math.cos(phaseGrid),cq=ii*si+qq*co+cross*Math.sin(phaseGrid)*.33;
     out[j]=(yy+.956*ci+.621*cq)*255;out[j+1]=(yy-.272*ci-.647*cq)*255;out[j+2]=(yy-1.106*ci+1.703*cq)*255;
    }
    continue;
   }
   for(let x=0;x<w;x++){const j=(y*w+x)*4,cx=clamp(Math.round(x-delay),0,w-1),lo=Math.max(0,cx-radius),hi=Math.min(w,cx+radius+1),weight=pa[hi]-pa[lo];
    const ii=weight?(pi[hi]-pi[lo])/weight:0,qq=weight?(pq[hi]-pq[lo])/weight:0;
    const sign=p.standard==='PAL'?(y%2?-1:1):1,ph=phase*sign,cr=ii*Math.cos(ph)-qq*Math.sin(ph),cq=ii*Math.sin(ph)+qq*Math.cos(ph);
    const left=Y[Math.max(0,x-1)],right=Y[Math.min(w-1,x+1)],edge=(right-left),carrier=2*Math.PI*(x*.25+y*.5+t*.6+hash(0,0,seed));
    const cross=edge*p.crosstalk/100*a*(p.standard==='PAL'?.45:1),yy=Y[x]+(2*Y[x]-left-right)*p.ringing/100*a*.7+cross*Math.sin(carrier);
    const ci=cr+cross*Math.cos(carrier),q=cq+cross*Math.sin(carrier);
    out[j]=(yy+.956*ci+.621*q)*255;out[j+1]=(yy-.272*ci-.647*q)*255;out[j+2]=(yy-1.106*ci+1.703*q)*255;
   }
  }return out;
 }
 if(e.type==='fmSignal'){
  const vertical=p.axis==='Y',length=vertical?h:w,lines=vertical?w:h;
  for(let row=0;row<lines;row++){
   let phase=p.phase*Math.PI/180+t*.7+hash(row,0,seed)*.02*a;
   for(let col=0;col<length;col++){
    const x=vertical?row:col,y=vertical?col:row,i=(y*w+x)*4,l=luma(src,i);
    // Integrated brightness changes the instantaneous frequency, not an overlay mask.
    phase+=2*Math.PI*p.frequency/length*(1+(l-.5)*p.drive/100*a*1.8);
    const carrier=Math.sin(phase),exposure=Math.pow(2,carrier*p.drive/100*a*3);
    for(let k=0;k<3;k++){const base=p.color==='mono'?l*255:src[i+k];out[i+k]=255*(1-Math.pow(1-base/255,exposure));}
   }
  }return out;
 }
 const dustCount=Math.round(p.dust/100*a*80)||0;
 const dust=Array.from({length:dustCount},(_,j)=>({x:hash(j,1,seed+tick)*w,y:hash(j,2,seed+tick)*h,r:(.001+hash(j,3,seed)*.004)*long}));
 const scratchCount=Math.round((p.scratches??0)/100*a*12);
 // Rasterize sparse defects once; avoid a per-pixel search through particles.
 const damage=e.type==='filmTransport'?new Float32Array(w*h):null;
 if(damage){
  for(const d of dust)for(let y=Math.max(0,Math.floor(d.y-d.r));y<Math.min(h,d.y+d.r+1);y++)for(let x=Math.max(0,Math.floor(d.x-d.r));x<Math.min(w,d.x+d.r+1);x++){
   const q=Math.hypot(x-d.x,y-d.y)/Math.max(.4,d.r);if(q<1)damage[y*w+x]=Math.max(damage[y*w+x],(1-q)*.9);
  }
  for(let j=0;j<scratchCount;j++){const sx=hash(j,8,seed)*w+Math.sin(t*.4+j)*w*.001,sw=Math.max(.5,long*.0007);for(let y=0;y<h;y++){
   if(hash(Math.floor(y/h*80),j,seed+tick)>.88)continue;
   for(let x=Math.max(0,Math.floor(sx-sw));x<Math.min(w,sx+sw+1);x++)damage[y*w+x]=-.5*(1-Math.min(1,Math.abs(x-sx)/sw));
  }}
 }
 const wx=(hash(tick,9,seed)-.5)*w*(p.weave??0)/100*a*.012,wy=(hash(tick,10,seed)-.5)*h*(p.weave??0)/100*a*.012;
 const filmExposure=Math.pow(2,(hash(tick,11,seed)-.5)*(p.flicker??0)/100*a*1.5);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;
  if(e.type==='trackingRoll'){
   const v=y/h,center=(p.position/100+t*.09)%1,d=Math.min(Math.abs(v-center),1-Math.abs(v-center)),envelope=Math.exp(-Math.pow(d/Math.max(.005,p.width/100/2),2));
   const sx=x+a*w*(p.tear/100*envelope+(hash(Math.floor(v*480),0,seed+tick)-.5)*p.jitter/100*.025),sy=y+a*h*(p.roll/100+t*.12);
   for(let k=0;k<4;k++)out[i+k]=sample(sx,sy,k,'repeat');
  }else if(e.type==='filmTransport'){
   const d=damage[y*w+x];for(let k=0;k<3;k++){let v=sample(x+wx,y+wy,k)*filmExposure;out[i+k]=d>=0?v*(1-d):v+(255-v)*(-d);}
   out[i+3]=sample(x+wx,y+wy,3);
  }else if(e.type==='filmColor'){
   if(p.profile==='Istantanea'){instantPrint(src,out,i,p,a);continue;}
   const l=luma(src,i),profile=p.profile,contrast=1+p.contrast/100*a*(profile==='Diapositiva'?1.8:.8);
   for(let k=0;k<3;k++){
    let v=src[i+k]/255;
    // Symmetric density curve (bounded, monotonic) with independent lift and tint.
    v=Math.pow(v,contrast)/(Math.pow(v,contrast)+Math.pow(1-v,contrast));
    const lift=(p.fade/100+(profile==='Sbiadita'?.12:0))*a*.45;v=lift+v*(1-lift);
    const warm=[1,.1,-1][k]*p.warmth/100*l*a*.12;
    const tint=profile==='Cross process'?[-.07,.06,.10][k]*(1-l)*a:profile==='Negativo caldo'?[-.015,.005,.035][k]*(1-l)*a:0;
    out[i+k]=(v+warm+tint)*255;
   }
  }else if(e.type==='barrelBlur'){
   const dx=x-(w-1)*p.x/100,dy=y-(h-1)*p.y/100,r=Math.hypot(dx/w,dy/h)*Math.SQRT2;
   const edge=clamp((r-p.clear/100)/(1-p.clear/100)),span=p.radius/100*a*edge*edge;
   if(!span)continue;
   // Fixed 9-tap optical ray fan; accumulate premultiplied color to avoid alpha halos.
   let alpha=0;const rgb=[0,0,0];
   for(let j=0;j<9;j++){const f=(j/8-.5)*span,aa=sample(x+dx*f,y+dy*f,3);alpha+=aa;
    for(let k=0;k<3;k++){const split=(k-1)*p.fringe/100*span*.25;rgb[k]+=sample(x+dx*(f+split),y+dy*(f+split),k)*aa;}}
   for(let k=0;k<3;k++)out[i+k]=alpha?rgb[k]/alpha:0;out[i+3]=alpha/9;
  }else if(e.type==='edgeWarp'){
   const r=Math.max(.5,long*p.scale/100),gx=(light(x+r,y)-light(x-r,y))*.5,gy=(light(x,y+r)-light(x,y-r))*.5,s=long*p.distance/100*a;
   const tx=p.direction==='Tangente'?-gy:gx,ty=p.direction==='Tangente'?gx:gy;
   for(let k=0;k<4;k++)out[i+k]=sample(x+s*tx,y+s*ty,k,p.edge);
  }else if(e.type==='thermalPrint'){
   const l=luma(src,i),grain=hash(Math.floor(x/Math.max(1,long/1000)),Math.floor(y/Math.max(1,long/1000)),seed)-.5;
   const line=hash(Math.floor(x/w*600),1,seed),threshold=p.threshold/100+(p.spread/100-.5)*.3*a+grain*.18*a;
   const shifted=clamp(l+(.5-threshold)*a),gain=1+a*12;
   const v=Math.pow(shifted,gain)/(Math.pow(shifted,gain)+Math.pow(1-shifted,gain));
   const dropout=line>1-p.wear/100*.12*a?1-p.wear/100*a:1;
   const density=(1-v)*dropout,warm=p.paper/100*a;
   for(let k=0;k<3;k++){
    // Strength increases response slope and paper contamination, opacity stays separate.
    const paper=255-a*[5,7+15*warm,11+40*warm][k],black=a*[28,25,24][k];
    const printed=paper*(1-density)+black*density;
    const chroma=(src[i+k]-l*255)*(1-a);
    out[i+k]=printed+chroma;
   }
  }
 }
 return out;
}
