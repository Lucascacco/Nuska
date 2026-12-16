import {glassSpecs,reededFrame} from './reeded-glass.js?v=4.1.1';
import {neonSpecs,neonFrame} from './neon-split.js?v=4.1.1';
import {acidSpecs,acidFrame} from './acid-gradient.js?v=4.1.1';
import {gridSpecs,splitFrame} from './grid-split.js?v=4.1.1';
import {risoSpecs,printRisograph} from './risograph.js?v=4.1.1';
import {surfaceSpecs,surfaceFrame} from './surface-effects.js?v=4.1.1';
import {signalSpecs,signalFrame} from './signal-effects.js?v=4.1.1';
import {sampleChannel} from './sampling.js?v=4.1.1';
import {printSpecs,printFrame} from './print-effects.js?v=4.1.1';
import {analogSpecs,analogFrame} from './analog.js?v=4.1.1';
import {clamp,hash,mapSample,blurScalar,validateMap} from './masks.js?v=4.1.1';
// Shared descriptors drive validation and controls; bounds cap iterative workloads.
const n=(label,value,min,max,step=1)=>({label,value,min,max,step});
const choice=(label,value,options)=>({label,value,options});
const pivot={x:n('Pivot X %',50,0,100),y:n('Pivot Y %',50,0,100)};
export const studioSpecs={
 ...analogSpecs,...signalSpecs,...printSpecs,...surfaceSpecs,...risoSpecs,...gridSpecs,...acidSpecs,...neonSpecs,...glassSpecs,
 scaleXY:{name:'Scale X / Y',group:'Distortion',params:{...pivot,horizontal:n('Scale X %',125,5,400),vertical:n('Scale Y %',85,5,400)}},
 skew:{name:'Inclination / Shear',group:'Distortion',params:{...pivot,angle:n('Inclination °',20,-75,75),axis:choice('Axis','X',['X','Y'])}},
 lensWarp:{name:'Lens / Bulge and Pinch',group:'Distortion',params:{...pivot,radius:n('Radius (% of short edge)',50,1,150),strength:n('Bulge',65,-100,100)}},
 waveWarp:{name:'Wave Warp',group:'Distortion',params:{amplitude:n('Amplitude %',8,0,50),cycles:n('Cycle',3,.25,20,.25),phase:n('Phase °',0,-180,180),axis:choice('Axis','X',['X','Y'])}},
 lumamesh:{name:'Luma Mesh / Rutt-Etra',group:'Surfaces',params:{mode:choice('Drawing','lines',['lines','points','mesh']),density:n('Density',70,12,160),height:n('Relief %',25,0,70),tilt:n('Inclination',35,0,80),color:choice('Color','source',['source','white','green'])}},
 relief:{name:'Bas-relief/light',group:'Surfaces',params:{depth:n('Depth',5,0,20,.1),angle:n('Light °',-45,-180,180),softness:n('Softness',2,0,10),finish:choice('Finish','source',['plaster','paper','metal','source'])}},
 reaction:{name:'Reaction diffusion',group:'Organic',params:{iterations:n('Iterations',500,1,600),scale:n('Simulation resolution',180,48,320),feed:n('Feed',.036,.01,.09,.001),kill:n('Kill',.058,.03,.08,.001),color:choice('Colors','source',['source','mono'])}},
 automata:{name:'Cellular automata',group:'Organic',params:{cells:n('Cells on the long side',120,20,240),steps:n('Generations',8,0,80),threshold:n('Threshold',50,0,100),rule:choice('Rule','life',['life','seeds','majority']),color:choice('Colors','source',['source','mono'])}},
 stretch:{name:'Pixel stretch',group:'Distortion',params:{angle:n('Direction °',0,-180,180),position:n('Sample line %',50,0,100),width:n('Sample band %',1,0,100),reach:n('Extension %',100,0,100)}},
 displace:{name:'Displacement map',group:'Distortion',params:{x:n('Shift X %',8,-40,40),y:n('Shift Y %',8,-40,40),scale:n('Map repetition',1,.25,10,.25),edge:choice('Edges','clamp',['clamp','repeat','mirror']),maskData:{value:null,asset:true}}},
 kaleido:{name:'Kaleidoscope',group:'Composition',params:{sectors:n('Sectors',6,2,24),angle:n('Rotation °',0,-180,180),zoom:n('Zoom',1,.2,4,.1),x:n('Center X %',50,0,100),y:n('Center Y %',50,0,100)}},
 stained:{name:'Stained glass / irregular mosaic',group:'Surfaces',params:{density:n('Tiles on long edge',35,5,100),jitter:n('Irregularity',80,0,100),border:n('Gap %',10,0,40)}},
 stitch:{name:'Embroidery / cross-stitch',group:'Mark',params:{density:n('Stitches on long edge',80,10,200),width:n('Thread thickness %',18,4,45),levels:n('Color levels',6,2,16)}},
 halation:{name:'Halation',group:'Light',params:{profile:choice('Halo profile','Classic',['Classic','Film Edge']),threshold:n('Highlight threshold',70,0,100),radius:n('Radius %',2,.1,10,.1),warmth:n('Warmth',85,0,100)}},
 streak:{name:'Anamorphic streaks',group:'Light',params:{threshold:n('Highlight threshold',75,0,100),length:n('Length %',15,1,50),angle:n('Angle °',0,-180,180)}},
 crt:{name:'CRT / phosphors',group:'Digital',params:{profile:choice('CRT profile','Classic',['Classic','Diffused light']),screen:choice('CRT geometry','Original',['Original','Spherical']),phosphor:n('Phosphor mask (Diffuse)',45,0,100),peripheral:n('Edge wear',0,0,100),density:n('Rows on the long side',280,40,700),curve:n('Curve',20,0,100),bloom:n('Light diffusion',25,0,100)}},
 slitscan:{name:'Time Slit-scan',group:'Video / time',temporal:true,params:{frames:n('Frame history',12,2,24),angle:n('Direction °',90,-180,180)}},
 echo:{name:'Time echo / trails',group:'Video / time',temporal:true,params:{frames:n('Frame history',8,2,24),decay:n('Persistence',70,0,95)}},
 feedback:{name:'Feedback / tunnel',group:'Video / time',temporal:true,params:{decay:n('Persistence',80,0,98),zoom:n('Zoom per frame %',102,90,110,.1),angle:n('Rotation per frame °',1,-10,10,.1)}},
 motion:{name:'Motion extraction',group:'Video / time',temporal:true,params:{threshold:n('Motion threshold',10,0,100),gain:n('Amplification',4,1,20)}},
 flow:{name:'Optical-flow melting · blocks',group:'Video / time',temporal:true,params:{block:n('Blocks on long edge',45,12,100),distance:n('Motion search px',4,1,8),decay:n('Persistence',85,0,98)}}
};
for(const type of ['scaleXY','skew','lensWarp','waveWarp','stretch','displace','kaleido'])Object.assign(studioSpecs[type].params,{edge:choice('Edges','clamp',['clamp','repeat','mirror','transparent']),sampling:choice('Sampling','linear',['linear','nearest'])});
export const studioCatalog=Object.fromEntries(Object.entries(studioSpecs).map(([k,v])=>[k,{name:v.name,group:v.group}]));
export const studioDefaults=Object.fromEntries(Object.entries(studioSpecs).map(([k,v])=>[k,Object.fromEntries(Object.entries(v.params).map(([key,s])=>[key,s.value]))]));
// Accept option labels stored by the original Italian release.
const legacyOptions={"Classico": "Classic", "Nastro consumato": "Worn tape", "Ricezione morbida": "Soft reception", "Negativo caldo": "Hot Negative", "Diapositiva": "Slide", "Sbiadita": "Faded", "Cross process": "Cross-process", "Istantanea": "Instant", "Normale": "Normal", "Tangente": "Tangent", "Testina": "Print head", "Ondulata": "Undulating", "Carta fine": "Fine paper", "Morbido": "Soft", "A scatti": "Stepped", "Composita": "Composite", "Solo ombre": "Only shadows", "Solo toni caldi": "Only warm tones", "Solo mezzitoni": "Midtones only", "Regolare": "Regular", "Porosa": "Porous", "Per fasce": "Bands", "A scacchiera": "Chessboard", "Colore": "Color", "Trasparente": "Transparent", "Direzionale": "Directional", "Doppio contorno": "Double outline", "Bordo pellicola": "Film Edge", "Luce diffusa": "Diffused light", "Originale": "Original", "Sferica": "Spherical"};
export function validateStudio(e){const p={...studioDefaults[e.type],...e.params};for(const[k,d]of Object.entries(studioSpecs[e.type].params)){if(d.asset){validateMap(p[k]);continue;}if(d.color){if(typeof p[k]!=='string'||!/^#[0-9a-f]{6}$/i.test(p[k]))throw Error('Invalid color: '+k);p[k]=p[k].toLowerCase();continue;}if(d.options && Object.hasOwn(legacyOptions,p[k]) && d.options.includes(legacyOptions[p[k]]))p[k]=legacyOptions[p[k]];if(d.options?!d.options.includes(p[k]):!Number.isFinite(p[k])||p[k]<d.min||p[k]>d.max)throw Error('Parameter '+k+' invalid');}return {...e,params:p};}
const lum=(s,i)=>(s[i]*.2126+s[i+1]*.7152+s[i+2]*.0722)/255;
const sample=sampleChannel;
// Keep display glow neutral and independent of the RGB phosphor mask.
function diffuseCRT(src,out,w,h,p,a){
 const period=Math.max(w,h)/p.density,short=Math.min(w,h),mask=a*p.phosphor/100*clamp((period-2.4)/2.6);
 const scanStrength=a*.22*clamp((period-1.6)/1.8);
 const curvature=p.curve/100*a,sphere=p.screen==='Spherical';
 const wear=p.peripheral/100*a;
 const stretch=.89*curvature,aspect=w>=h?[1,h/w]:[w/h,1],maxR2=aspect[0]**2+aspect[1]**2;
 const energy=p.bloom/100*a,emission=energy?new Float32Array(w*h):null;
 for(let y=0;y<h;y++){
  const scan=1-scanStrength*(1-Math.cos((y+.5)/period*Math.PI*2));
  for(let x=0;x<w;x++){
   const j=y*w+x,i=j*4;
   const X=(x+.5)/w*2-1,Y=(y+.5)/h*2-1;
   // Project a spherical cap on a flat face in square-pixel coordinates.
   const r2=((X*aspect[0])**2+(Y*aspect[1])**2)/maxR2;
   const bend=sphere?(2/(1+Math.sqrt(1-stretch*r2))-1):curvature*.18*(X*X+Y*Y);
   const sx=x+X*bend*w/2,sy=y+Y*bend*h/2;
   const alpha=sphere&&bend?sample(src,w,h,sx,sy,3):src[i+3];
   if(sphere)out[i+3]=alpha;
   if(!alpha)continue;
   let r=bend?sample(src,w,h,sx,sy,0):src[i],g=bend?sample(src,w,h,sx,sy,1):src[i+1],b=bend?sample(src,w,h,sx,sy,2):src[i+2];
   const edge=wear?clamp((Math.sqrt(r2)-.42)/.58):0;
   const loss=wear*edge*edge*(3-2*edge);
   if(loss){
    // Soft electron-beam focus, before the screen mask; invisible taps cannot cast colour.
    const spacing=short*.015*loss,cx=Math.round(sx),cy=Math.round(sy);
    const dx=Math.round(spacing),dy=Math.round(spacing*.68);
    if(dx||dy){
     let rr=0,gg=0,bb=0,sum=0;
     for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){
      const q=4*(clamp(cy+dy*v,0,h-1)*w+clamp(cx+dx*u,0,w-1));
      const m=(u?1:2)*(v?1:2)*src[q+3];
      sum+=m;rr+=m*src[q];gg+=m*src[q+1];bb+=m*src[q+2];
     }
     if(sum){r+=(rr/sum-r)*loss;g+=(gg/sum-g)*loss;b+=(bb/sum-b)*loss;}
    }
   }
   if(emission){
    const l=clamp(((r*.2126+g*.7152+b*.0722)/255-.64)/.36);
    emission[j]=l*l*alpha/255;
   }
   const curveEdge=1-a*p.curve/100*(1-clamp((1-Math.max(Math.abs(X),Math.abs(Y)))*8));
   // Scanlines and RGB mask use the same curved screen coordinates as the image.
   // Keep the oscillator continuous through the edge even where picture taps clamp.
   const rasterX=sphere?sx:x,rasterY=sphere?sy:y;
   const rasterScan=sphere&&bend?1-scanStrength*(1-Math.cos((rasterY+.5)/period*Math.PI*2)):scan;
   const phase=(rasterX+.5)/period*2*Math.PI,gain=rasterScan*curveEdge;
   const maskAtPixel=clamp(mask*(1+1.6*loss));
   out[i]=r*gain*(1-maskAtPixel*.24*(1-Math.cos(phase)));
   out[i+1]=g*gain*(1-maskAtPixel*.24*(1-Math.cos(phase-2*Math.PI/3)));
   out[i+2]=b*gain*(1-maskAtPixel*.24*(1-Math.cos(phase+2*Math.PI/3)));
  }
 }
 if(!emission)return out;
 const blur=r=>blurScalar(blurScalar(emission,w,h,r),w,h,r);
 const near=blur(Math.max(1,Math.round(short*.0018))),far=blur(Math.max(1,Math.round(short*.0045)));
 for(let j=0;j<emission.length;j++){
  const i=j*4;if(!out[i+3])continue;
  const glow=clamp(energy*(near[j]*.55+far[j]*.24));
  for(let k=0;k<3;k++)out[i+k]+=(255-out[i+k])*glow;
 }
 return out;
}
export function studioFrame(src,w,h,e,seed=42){if(risoSpecs[e.type])return printRisograph(src,w,h,e);if(surfaceSpecs[e.type])return surfaceFrame(src,w,h,e);if(signalSpecs[e.type])return signalFrame(src,w,h,e);if(printSpecs[e.type])return printFrame(src,w,h,e,seed);if(analogSpecs[e.type])return analogFrame(src,w,h,e,e.renderRatio??1,e.renderTime??0);const p={...studioDefaults[e.type],...e.params};if(gridSpecs[e.type])return splitFrame(src,w,h,p,e.amount);if(acidSpecs[e.type])return acidFrame(src,w,h,p,e.amount);if(neonSpecs[e.type])return neonFrame(src,w,h,p,e.amount);if(glassSpecs[e.type])return reededFrame(src,w,h,p,e.amount);const out=src.slice(),a=e.amount/100;if(!a)return out;if(studioSpecs[e.type].temporal)return out;
 const long=Math.max(w,h),short=Math.min(w,h);
 if(e.type==='lumamesh'){p.height*=a;p.tilt*=a;}
 if(e.type==='relief')p.depth*=a;
 if(e.type==='stretch'){p.width=100+(p.width-100)*a;p.reach*=a;}
 if(e.type==='displace'){p.x*=a;p.y*=a;}
 if(e.type==='kaleido'&&p.sectors>1){p.sectors=1+Math.round((p.sectors-1)*a);p.zoom=1+(p.zoom-1)*a;}
 if(e.type==='stained'||e.type==='stitch')p.density=long/(1+(long/p.density-1)*a);
 if(e.type==='stained')p.border*=a;
 if(e.type==='stitch'){p.width*=a;p.levels=Math.round(256+(p.levels-256)*a);}
 if(e.type==='crt'){if(p.profile==='Diffused light')return diffuseCRT(src,out,w,h,p,a);p.curve*=a;p.bloom*=a;}

 if(['scaleXY','skew','lensWarp','waveWarp'].includes(e.type)){
  const cx=(w-1)*p.x/100,cy=(h-1)*p.y/100;
  const radius=short*p.radius/100,slope=Math.tan((p.angle||0)*Math.PI/180)*a;
  const horizontal=1+(p.horizontal/100-1)*a,vertical=1+(p.vertical/100-1)*a;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let sx=x,sy=y;
   if(e.type==='scaleXY'){sx=cx+(x-cx)/horizontal;sy=cy+(y-cy)/vertical;}
   if(e.type==='skew'){if(p.axis==='X')sx-=slope*(y-cy);else sy-=slope*(x-cx);}
   if(e.type==='lensWarp'){
    const distance=Math.hypot(x-cx,y-cy)/radius;
    if(distance>=1)continue;
    const factor=Math.exp(-p.strength/100*a*(1-distance)**2);
    sx=cx+(x-cx)*factor;sy=cy+(y-cy)*factor;
   }
   if(e.type==='waveWarp'){
    const t=p.axis==='X'?y/h:x/w;
    const displacement=short*p.amplitude/100*a*Math.sin(t*p.cycles*2*Math.PI+p.phase*Math.PI/180);
    if(p.axis==='X')sx-=displacement;else sy-=displacement;
   }
   const i=(y*w+x)*4;
   for(let k=0;k<4;k++)out[i+k]=sample(src,w,h,sx,sy,k,p.edge,p.sampling);
  }
  return out;
 }
 if(e.type==='reaction'||e.type==='automata'){
 const size=Math.round(e.type==='reaction'?p.scale:p.cells),gw=Math.max(3,Math.round(w/long*size)),gh=Math.max(3,Math.round(h/long*size)),len=gw*gh;let A=new Float32Array(len).fill(1),B=new Float32Array(len),C=new Float32Array(len),D=new Float32Array(len);
 for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const i=(clamp(Math.floor(y/gh*h),0,h-1)*w+clamp(Math.floor(x/gw*w),0,w-1))*4,l=lum(src,i);B[y*gw+x]=e.type==='reaction'?((x%12>=4&&x%12<=8&&y%12>=4&&y%12<=8&&hash(Math.floor(x/12),Math.floor(y/12),seed)<.2+(1-l)*.8)?.35:0):l>p.threshold/100?1:0;if(e.type==='reaction')A[y*gw+x]=B[y*gw+x]>.1?.5:1;}
 let origins=Int32Array.from({length:len},(_,i)=>i),nextOrigins=new Int32Array(len);
 const steps=Math.round((e.type==='reaction'?p.iterations:p.steps)*a);for(let step=0;step<steps;step++){for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const i=y*gw+x;let la=-A[i],lb=-B[i],neighbors=0,donor=i,donorScore=-1;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const j=clamp(y+dy,0,gh-1)*gw+clamp(x+dx,0,gw-1),weight=dx&&dy?.05:.2;la+=A[j]*weight;lb+=B[j]*weight;neighbors+=B[j];
 if(B[j]>.5){const score=hash(j,step,seed);if(score>donorScore){donorScore=score;donor=j;}}
}if(e.type==='reaction'){const reaction=A[i]*B[i]*B[i];C[i]=clamp(A[i]+la-reaction+p.feed*(1-A[i]));D[i]=clamp(B[i]+.5*lb+reaction-(p.kill+p.feed)*B[i]);}else D[i]=p.rule==='life'?(neighbors===3||B[i]&&neighbors===2?1:0):p.rule==='seeds'?(!B[i]&&neighbors===2?1:0):(neighbors+B[i]>=5?1:0);nextOrigins[i]=B[i]>.5?origins[i]:origins[donor];
 }[A,C]=[C,A];[B,D]=[D,B];[origins,nextOrigins]=[nextOrigins,origins];}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,j=Math.min(gh-1,Math.floor(y/h*gh))*gw+Math.min(gw-1,Math.floor(x/w*gw)),v=e.type==='reaction'?clamp((A[j]-B[j]-.2)*1.7)*255:B[j]*255;if(p.color==='mono'){for(let k=0;k<3;k++)out[i+k]=v;continue;}
   const gx=j%gw,gy=Math.floor(j/gw);
   if(e.type==='automata'){
    // New live cells inherit a live neighbor's original image location.
    if(B[j]>.5){
     const origin=origins[j],sx=x+(origin%gw-gx)*w/gw,sy=y+(Math.floor(origin/gw)-gy)*h/gh;
     for(let k=0;k<4;k++)out[i+k]=sample(src,w,h,sx,sy,k,p.edge,p.sampling);
    }
   }else{
    // The chemical field refracts the source and modulates its local exposure.
    const field=(xx,yy)=>B[clamp(yy,0,gh-1)*gw+clamp(xx,0,gw-1)];
    const dx=field(gx+1,gy)-field(gx-1,gy),dy=field(gx,gy+1)-field(gx,gy-1);
    const gain=2**((B[j]-.15)*a*2);
    for(let k=0;k<4;k++)out[i+k]=sample(src,w,h,x+dx*w*.12*a,y+dy*h*.12*a,k)*(k===3?1:gain);
   }
  }
 }else if(e.type==='lumamesh'){
 const canvas=new OffscreenCanvas(w,h),ctx=canvas.getContext('2d');ctx.fillStyle='#080a10';ctx.fillRect(0,0,w,h);const dx=long/p.density,dy=dx*1.4;ctx.lineWidth=Math.max(.6,long/1000);for(let y=0;y<h;y+=dy){let previous=null;for(let x=0;x<w;x+=dx){const l=lum(src,(Math.floor(y)*w+Math.floor(x))*4),xx=w/2+(x-w/2)*(1-p.tilt/150),yy=h*.08+y*(1-p.tilt/130)-l*h*p.height/100+h*p.height/200,i=(Math.floor(y)*w+Math.floor(x))*4;ctx.strokeStyle=ctx.fillStyle=p.color==='white'?'#ffffff':p.color==='green'?'#9dffba':`rgb(${src[i]},${src[i+1]},${src[i+2]})`;if(p.mode==='points')ctx.fillRect(xx,yy,Math.max(1,dx*.2),Math.max(1,dx*.2));else if(previous){ctx.beginPath();ctx.moveTo(...previous);ctx.lineTo(xx,yy);ctx.stroke();}if(p.mode==='mesh'&&y>=dy){const ly=lum(src,(Math.floor(y-dy)*w+Math.floor(x))*4),py=h*.08+(y-dy)*(1-p.tilt/130)-ly*h*p.height/100+h*p.height/200;ctx.beginPath();ctx.moveTo(xx,py);ctx.lineTo(xx,yy);ctx.stroke();}previous=[xx,yy];}}out.set(ctx.getImageData(0,0,w,h).data);
 }else if(e.type==='halation'&&p.profile==='Film Edge'){
  // Two diffusion scales, using only above-threshold, visible source pixels.
  const source=new Float32Array(w*h),threshold=p.threshold/100;
  const radius=Math.max(1,Math.round(short*p.radius/100));
  for(let j=0;j<source.length;j++){
    const i=j*4,t=clamp((lum(src,i)-threshold)/Math.max(.01,1-threshold));
    source[j]=t*t*(3-2*t)*src[i+3]/255;
  }
  const diffuse=r=>blurScalar(blurScalar(source,w,h,r),w,h,r);
  const near=diffuse(Math.max(1,Math.round(radius*.32)));
  const far=diffuse(Math.max(1,Math.round(radius*.70)));
  const heat=p.warmth/100;
  const tight=[1,1-.48*heat,1-.83*heat],tail=[1,1-.79*heat,1-.94*heat];
  for(let j=0;j<source.length;j++){
    const i=j*4;if(!src[i+3])continue;
    // Subtract local emission to preserve bright interiors rather than washing them out.
    const edge=Math.max(0,near[j]-source[j]),spread=Math.max(0,far[j]-source[j]);
    for(let k=0;k<3;k++){
      const glow=clamp(a*(1.15*edge*tight[k]+.86*spread*tail[k]));
      out[i+k]=src[i+k]+(255-src[i+k])*glow;
    }
  }
 }else if(['relief','halation','streak'].includes(e.type)){
 let l=new Float32Array(w*h);for(let j=0;j<l.length;j++)l[j]=lum(src,j*4)*(src[j*4+3]/255);if(e.type==='relief')l=blurScalar(l,w,h,Math.round(p.softness*short/800));else for(let j=0;j<l.length;j++)l[j]=Math.max(0,l[j]-p.threshold/100)/Math.max(.01,1-p.threshold/100);
 let b=e.type==='halation'?blurScalar(l,w,h,Math.max(1,Math.round(short*p.radius/100))):null;const angle=(p.angle||0)*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle),at=(x,y)=>l[clamp(Math.round(y),0,h-1)*w+clamp(Math.round(x),0,w-1)];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(e.type==='relief'){const d=Math.max(1,long/900),nx=(at(x+d,y)-at(x-d,y))*p.depth,ny=(at(x,y+d)-at(x,y-d))*p.depth,light=clamp((nx*c+ny*s+.7)/Math.sqrt(nx*nx+ny*ny+1)),spec=Math.pow(light,12);for(let k=0;k<3;k++)out[i+k]=p.finish==='source'?src[i+k]*(1+light-.7):p.finish==='metal'?35+light*120+spec*140:p.finish==='paper'?[224,216,198][k]*(.35+light*.7):35+light*210;}else {let glow=b?.[y*w+x]||0;if(e.type==='streak'){let weight=0;for(let j=-16;j<=16;j++){const t=j/16,wt=1-Math.abs(t)*.8;glow+=at(x+t*p.length/100*long*c,y+t*p.length/100*long*s)*wt;weight+=wt;}glow/=weight;}for(let k=0;k<3;k++){const tint=e.type==='halation'?[1,1-p.warmth/100*.75,1-p.warmth/100*.95][k]:[.75,.85,1][k];out[i+k]=255-(255-src[i+k])*(1-clamp(glow*3*tint*a));}}}
 }else{
 const angle=(p.angle||0)*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,u=x/w,v=y/h;let xx=x,yy=y,remap=false;
 if(e.type==='stretch'){const nx=(x-w/2)*c+(y-h/2)*s,ny=-(x-w/2)*s+(y-h/2)*c,origin=(p.position/100-.5)*long,d=nx-origin;if(Math.abs(d)<=long*p.reach/200){const sampled=origin+d*p.width/100;xx=w/2+sampled*c-ny*s;yy=h/2+sampled*s+ny*c;remap=true;}}
 if(e.type==='displace'){const mx=((u*p.scale)%1+1)%1,my=((v*p.scale)%1+1)%1,value=p.maskData?mapSample(p.maskData,mx,my):(.5+.5*Math.sin(mx*25+Math.sin(my*18)));xx+=((value-.5)*2)*p.x/100*w;yy+=((value-.5)*2)*p.y/100*h;remap=true;}
 if(e.type==='kaleido'&&p.sectors>1){const X=x-w*p.x/100,Y=y-h*p.y/100,r=Math.hypot(X,Y)/p.zoom,sector=Math.PI*2/Math.round(p.sectors),t=((Math.atan2(Y,X)-angle)%sector+sector)%sector,fold=Math.min(t,sector-t);xx=w*p.x/100+Math.cos(fold+angle)*r;yy=h*p.y/100+Math.sin(fold+angle)*r;remap=true;}
 if(e.type==='stained'){const cell=long/p.density,gx=Math.floor(x/cell),gy=Math.floor(y/cell);let d1=Infinity,d2=Infinity,sx=x,sy=y;for(let Y=gy-1;Y<=gy+1;Y++)for(let X=gx-1;X<=gx+1;X++){const px=(X+.5+(hash(X,Y,seed)-.5)*p.jitter/100)*cell,py=(Y+.5+(hash(X,Y,seed+1)-.5)*p.jitter/100)*cell,d=Math.hypot(x-px,y-py);if(d<d1){d2=d1;d1=d;sx=px;sy=py;}else d2=Math.min(d2,d);}for(let k=0;k<3;k++)out[i+k]=d2-d1<cell*p.border/100?22:sample(src,w,h,sx,sy,k,p.edge,p.sampling);}
 if(e.type==='stitch'){const cell=long/p.density,fx=(x/cell)%1,fy=(y/cell)%1,d=Math.min(Math.abs(fx-fy),Math.abs(1-fx-fy)),thread=d<p.width/100&&fx>.08&&fx<.92&&fy>.08&&fy<.92;for(let k=0;k<3;k++)out[i+k]=thread?Math.round(sample(src,w,h,(Math.floor(x/cell)+.5)*cell,(Math.floor(y/cell)+.5)*cell,k)/255*(p.levels-1))/(p.levels-1)*255*(.75+.25*Math.cos(d/p.width*100*Math.PI)):src[i+k]*(1-a*.3)+Math.sin(fx*25)*3*a;}
 if(e.type==='crt'){const X=u*2-1,Y=v*2-1,bend=1+p.curve/100*.18*(X*X+Y*Y);xx=(X*bend+1)*w/2;yy=(Y*bend+1)*h/2;const period=long/p.density,scan=1-a*.35*(1-Math.cos(y/period*Math.PI*2)),triad=Math.floor(x/Math.max(1,period/3))%3,edge=clamp((1-Math.max(Math.abs(X),Math.abs(Y)))*8);for(let k=0;k<3;k++)out[i+k]=sample(src,w,h,xx,yy,k)*(k===triad?1:1-a*(.45-p.bloom/300))*scan*(1-a*(1-edge));}
 if(remap)for(let k=0;k<4;k++)out[i+k]=sample(src,w,h,xx,yy,k,p.edge,p.sampling);
 }}
 return out;
}
// Bounded history per effect, owned by one video worker. Static previews stay unchanged.
export function temporalFrame(src,w,h,e,state){const p={...studioDefaults[e.type],...e.params},out=src.slice(),a=e.amount/100,previous=state.previous;
 if(!a)return out;
 if(e.type==='motion'){p.threshold*=a;p.gain*=.25+.75*a;}
 if(e.type==='feedback'){p.zoom=100+(p.zoom-100)*a;p.angle*=a;p.decay*=a;}
 if(e.type==='flow'){p.distance*=a;p.decay*=a;}
 if(e.type==='echo')p.decay*=a;
 p.frames=1+Math.round(((p.frames||2)-1)*a);
 if(!state.initialized){state.initialized=true;if(['motion','flow'].includes(e.type))state.previous=src.slice();if(['feedback','flow'].includes(e.type))state.feedback=src.slice();if(['echo','slitscan'].includes(e.type))state.frames=[src.slice()];return out;}
 const at=(s,x,y,k)=>sample(s,w,h,x,y,k);
 if(e.type==='motion')for(let i=0;i<src.length;i+=4){const diff=Math.abs(lum(src,i)-lum(previous,i)),v=clamp((diff-p.threshold/100)*p.gain);for(let k=0;k<3;k++)out[i+k]=src[i+k]*v;}
 if(e.type==='feedback'){const angle=p.angle*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle),z=p.zoom/100;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=(x-w/2)/z,Y=(y-h/2)/z,i=(y*w+x)*4;for(let k=0;k<3;k++)out[i+k]=src[i+k]*(1-p.decay/100)+at(state.feedback,w/2+X*c+Y*s,h/2-X*s+Y*c,k)*p.decay/100;}}
 if(e.type==='slitscan'||e.type==='echo'){const maxFrames=Math.min(Math.round(p.frames),Math.max(1,Math.floor(24*1024*1024/src.byteLength)));state.frames.push(src.slice());while(state.frames.length>maxFrames)state.frames.shift();const frames=state.frames,c=Math.cos(p.angle*Math.PI/180),s=Math.sin(p.angle*Math.PI/180);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(e.type==='slitscan'){const pos=clamp(.5+((x/w-.5)*c+(y/h-.5)*s)/(Math.abs(c)+Math.abs(s)));const f=frames[Math.round(pos*(frames.length-1))];for(let k=0;k<4;k++)out[i+k]=f[i+k];}else for(let k=0;k<3;k++){let sum=0,weight=0;for(let j=0;j<frames.length;j++){const wt=(p.decay/100)**(frames.length-j-1);sum+=frames[j][i+k]*wt;weight+=wt;}out[i+k]=sum/weight;}}}
 if(e.type==='flow'){const block=Math.max(4,Math.round(Math.max(w,h)/p.block)),step=Math.max(1,Math.round(Math.max(w,h)/640)),r=Math.round(p.distance);for(let by=0;by<h;by+=block)for(let bx=0;bx<w;bx+=block){let best=Infinity,dx=0,dy=0;for(let sy=-r;sy<=r;sy++)for(let sx=-r;sx<=r;sx++){let error=(sx*sx+sy*sy)*.001;for(const [px,py]of [[.25,.25],[.75,.25],[.5,.5],[.25,.75],[.75,.75]]){const x=clamp(Math.floor(bx+block*px),0,w-1),y=clamp(Math.floor(by+block*py),0,h-1),i=(y*w+x)*4;error+=Math.abs(src[i]-at(previous,x+sx*step,y+sy*step,0))+Math.abs(src[i+1]-at(previous,x+sx*step,y+sy*step,1));}if(error<best){best=error;dx=sx*step;dy=sy*step;}}for(let y=by;y<Math.min(h,by+block);y++)for(let x=bx;x<Math.min(w,bx+block);x++){const i=(y*w+x)*4;for(let k=0;k<3;k++)out[i+k]=src[i+k]*(1-p.decay/100)+at(state.feedback,x+dx,y+dy,k)*p.decay/100;}}}
 if(['motion','flow'].includes(e.type))state.previous=src.slice();if(['feedback','flow'].includes(e.type))state.feedback=out.slice();return out;
}
