import {layouts,drawLayout,cellsFor} from './layouts.js';
import {localKey} from './local-fonts.js';
import {googleFamilies,canvasFamily} from './google-fonts.js';
import {receiptFields,drawReceipt} from './receipt-layout.js';
const color=['Color','#ffffff'], end=['Final color','#000000'];
const size=['Size %',35,1,200], angle=['Angle',0,-180,180];
const placement={x:['Position X %',50,-100,200],y:['Position Y %',50,-100,200],angle,outline:['Edge','#000000'],stroke:['Edge thickness (% of the short side)',0,0,15]};
export const sourceExtras={
 text:{...placement,family:['Character','sans-serif',['sans-serif','serif','monospace',...googleFamilies,'Local fonts']],weight:['Weight','bold',['normal','bold']],align:['Alignment','center',['left','center','right']],leading:['Line spacing %',115,50,250]},
 shape:{...placement,aspect:['Relative width %',100,5,400]}
};
export const specs={
 ...layouts,
 image:{name:'Image',fields:{asset:['File','']}},
 text:{name:'Text',fields:{text:['Text','NUSKA'],color,size,...sourceExtras.text}},
 shape:{name:'Shape',fields:{shape:['Shape','Circle',['Circle','Rectangle','Triangle','Diamond']],color,size,...sourceExtras.shape}},
 gradient:{name:'Gradient',fields:{color,end,angle,shape:['Shape','Linear',['Linear','Radial']]}},
 solid:{name:'Solid color',fields:{color}},
 noise:{name:'Noise',fields:{type:['Type','Uniform',['Uniform','Gaussian','Perlin','Cellular']],channels:['Channels','Mono',['Mono','RGB']],scale:['Scale (px)',8,1,256],octaves:['Perlin octaves',3,1,6],seed:['Seed',42,0,65535]}},
 receiptLayout:{name:'Receipt layout',inputs:1,fields:receiptFields},
 transform:{name:'Transform',inputs:1,fields:{x:['Shift X %',0,-100,100],y:['Shift Y %',0,-100,100],anchorX:['Pivot X %',50,0,100],anchorY:['Pivot Y %',50,0,100],scale:['Scale %',100,1,400],angle}},
 over:{name:'Overlay',inputs:2,fields:{}},
 maskCombine:{name:'Combine masks',inputs:2,fields:{operation:['Operation','Union',['Union','Intersection','Subtract']]}}
};
// Only migrate known choice values. Never rewrite user text or project names.
const legacyChoices={
 Cerchio:'Circle',Rettangolo:'Rectangle',Triangolo:'Triangle',Rombo:'Diamond',
 Lineare:'Linear',Radiale:'Radial',Uniforme:'Uniform',Gaussiano:'Gaussian',Cellulare:'Cellular',
 Strappato:'Torn',Dritto:'Straight',Trasparente:'Transparent','Tinta unita':'Solid color',
 Mostra:'Show',Nascondi:'Hide',Unione:'Union',Intersezione:'Intersection',Sottrazione:'Subtract'
};
export function checkParams(n){
 if(n.type==='text'&&n.params?.family==='Local fonts')localKey(n.params.localFace);
 const fields=Object.hasOwn(specs,n.type)?specs[n.type].fields:null;
 if(!fields||!n.params)throw Error('Node composition not valid');
 for(const [key,[,initial,lo,hi]] of Object.entries(fields)){
  let v=n.params[key];
  if(Array.isArray(lo)&&typeof v==='string'&&Object.hasOwn(legacyChoices,v)&&lo.includes(legacyChoices[v])){
   v=legacyChoices[v];n.params[key]=v;
  }
  let valid=typeof v===typeof initial;
  if(typeof initial==='number')valid=Number.isFinite(v)&&v>=lo&&v<=hi;
  else if(Array.isArray(lo))valid=lo.includes(v);
  else if(key==='asset')valid=v===''||(typeof v==='string'&&v.length<32000000&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v));
  else if(key==='cells'){if(valid)cellsFor(v);}
  else if(key==='text'||key.endsWith('Text'))valid=valid&&v.length<=2000;
  else valid=/^#[0-9a-f]{6}$/i.test(v);
  if(!valid)throw Error('Not valid parameter: '+key);
 }
}
function hash(x,y,seed){
 let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(seed,144269);
 h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;
}
function sample(x,y,seed,type){
 const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,r=hash(i,j,seed);
 if(type==='Uniform')return r;
 if(type==='Gaussian')return .5+.16*Math.sqrt(-2*Math.log(Math.max(1e-10,r)))*Math.cos(2*Math.PI*hash(i,j,seed+1));
 if(type==='Cellular'){
  let d=2;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)d=Math.min(d,Math.hypot(a+hash(i+a,j+b,seed)-u,b+hash(i+a,j+b,seed+1)-v));return d;
 }
 const dot=(a,b)=>{const t=hash(i+a,j+b,seed)*Math.PI*2;return Math.cos(t)*(u-a)+Math.sin(t)*(v-b);};
 const fade=t=>t*t*t*(t*(t*6-15)+10),mix=(a,b,t)=>a+(b-a)*t;
 return .5+.7*mix(mix(dot(0,0),dot(1,0),fade(u)),mix(dot(0,1),dot(1,1),fade(u)),fade(v));
}
export function noiseFrame(w,h,p,ratio){
 const data=new Uint8ClampedArray(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;
   for(let k=0;k<(p.channels==='Mono'?1:3);k++){
    let sum=0,weight=0;const oct=p.type==='Perlin'?p.octaves:1;
    for(let o=0;o<oct;o++){const f=2**o;sum+=sample(x*f/(ratio*p.scale),y*f/(ratio*p.scale),p.seed+k*1009+o*131,p.type)/f;weight+=1/f;}
    data[i+k]=255*sum/weight;if(p.channels==='Mono')data.fill(data[i],i+1,i+3);
   }
  data[i+3]=255;
 }
 return data;
}
export async function compositionFrame(n,a,b,w,h,ratio){
 if(!n.layer)return sourceFrame(n,a,b,w,h,ratio);
 const generated=await sourceFrame(n,a,b,w,h,ratio);
 const canvas=new OffscreenCanvas(w,h),ctx=canvas.getContext('2d');
 const image=new OffscreenCanvas(w,h),layer=image.getContext('2d'),frame=layer.createImageData(w,h);
 frame.data.set(a);ctx.putImageData(frame,0,0);
 frame.data.set(generated);layer.putImageData(frame,0,0);
 ctx.globalCompositeOperation=n.blend==='normal'?'source-over':n.blend;
 ctx.drawImage(image,0,0);
 return ctx.getImageData(0,0,w,h).data;
}
async function sourceFrame(n,a,b,w,h,ratio){
 if(n.type==='noise')return noiseFrame(w,h,n.params,ratio);
 const p=n.params,c=new OffscreenCanvas(w,h),ctx=c.getContext('2d'),frame=ctx.createImageData(w,h);
 const layer=data=>{const l=new OffscreenCanvas(w,h);frame.data.set(data);l.getContext('2d').putImageData(frame,0,0);return l;};
 if(n.type==='maskCombine'){
  const lum=(data,i)=>(.2126*data[i]+.7152*data[i+1]+.0722*data[i+2])*data[i+3]/255;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4;
   const l=lum(a,i),r=lum(b,i);frame.data.fill(p.operation==='Union'?Math.max(l,r):p.operation==='Intersection'?Math.min(l,r):Math.max(0,l-r),i,i+3);
   frame.data[i+3]=255;
  }return frame.data;
 }
 if(n.type==='image'&&p.asset){const blob=await (await fetch(p.asset)).blob(),im=await createImageBitmap(blob);try{const scale=Math.min(w/im.width,h/im.height);ctx.drawImage(im,(w-im.width*scale)/2,(h-im.height*scale)/2,im.width*scale,im.height*scale);}finally{im.close();}}
 if(Object.hasOwn(layouts,n.type)){await drawLayout(ctx,layer(a),n.type,p,ratio);return ctx.getImageData(0,0,w,h).data;}
 if(n.type==='receiptLayout'){drawReceipt(ctx,layer(a),w,h,p);return ctx.getImageData(0,0,w,h).data;}
 if(n.type==='over'){ctx.drawImage(layer(a),0,0);ctx.drawImage(layer(b),0,0);}
 if(n.type==='transform'){const ax=w*p.anchorX/100,ay=h*p.anchorY/100;ctx.translate(ax+w*p.x/100,ay+h*p.y/100);ctx.rotate(p.angle*Math.PI/180);ctx.scale(p.scale/100,p.scale/100);ctx.drawImage(layer(a),-ax,-ay);}
 ctx.fillStyle=p.color||'#fff';
 if(n.type==='solid'||n.type==='gradient'){
  if(n.type==='gradient'){const t=p.angle*Math.PI/180,dx=Math.cos(t),dy=Math.sin(t),d=(Math.abs(w*dx)+Math.abs(h*dy))/2;const g=p.shape==='Radial'?ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.hypot(w,h)/2):ctx.createLinearGradient(w/2-d*dx,h/2-d*dy,w/2+d*dx,h/2+d*dy);g.addColorStop(0,p.color);g.addColorStop(1,p.end);ctx.fillStyle=g;}ctx.fillRect(0,0,w,h);
 }
 const size=Math.min(w,h)*p.size/100;
 if(n.type==='shape'||n.type==='text'){
  ctx.translate(w*(p.x??50)/100,h*(p.y??50)/100);
  ctx.rotate((p.angle??0)*Math.PI/180);
  ctx.strokeStyle=p.outline??'#000000';
  ctx.lineWidth=Math.min(w,h)*(p.stroke||0)/100;
  ctx.lineJoin='round';
  if(n.type==='shape'){
   ctx.scale((p.aspect??100)/100,1);
   const r=size/2;
   ctx.beginPath();
   if(p.shape==='Circle')ctx.arc(0,0,r,0,2*Math.PI);
   else if(p.shape==='Rectangle')ctx.rect(-r,-r*.6,size,size*.6);
   else{
    ctx.moveTo(0,-r);
    ctx.lineTo(r,p.shape==='Diamond'?0:r);
    if(p.shape==='Diamond')ctx.lineTo(0,r);
    ctx.lineTo(-r,p.shape==='Diamond'?0:r);
    ctx.closePath();
   }
   ctx.fill();
   if(p.stroke)ctx.stroke();
  }else{
   ctx.font=(p.weight??'bold')+' '+size+'px '+canvasFamily(p);
   ctx.textBaseline='middle';
   ctx.textAlign=p.align??'center';
   const lines=p.text.split(/\r?\n/),spacing=size*(p.leading??115)/100;
   lines.forEach((line,i)=>{
    const y=(i-(lines.length-1)/2)*spacing;
    if(p.stroke)ctx.strokeText(line,0,y);
    ctx.fillText(line,0,y);
   });
  }
 }
 return ctx.getImageData(0,0,w,h).data;
}
