import {hash} from './masks.js?v=4.1.1';
/** Static cell renderer shared by preview, PNG and text export. */
export const asciiDefaults={jitter:0,angleJitter:0,reveal:0,columns:100,aspect:1.7,size:90,rotation:0,invert:true,autoSort:false,colorMode:'source',foreground:'#e3ead9',background:'#101112',transparent:false,font:'monospace',bold:false,gap:5,entries:Array.from(' .:-=+*#%@',value=>({kind:'char',value}))};
export const shapeNames=['circle','square','diamond','cross','line','triangle','ring','star'];
export function splitCharset(text){return typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text)].map(s=>s.segment):Array.from(text);}
export function validateAscii(input={}){
 const a={...structuredClone(asciiDefaults),...input};
 for(const[k,min,max]of [['jitter',0,100],['angleJitter',0,180],['reveal',0,100],['columns',8,400],['aspect',.5,3],['size',10,180],['rotation',-180,180],['gap',0,70]])if(!Number.isFinite(a[k])||a[k]<min||a[k]>max)throw Error('Parametro ASCII non valido: '+k);
 for(const k of ['invert','autoSort','transparent','bold'])if(typeof a[k]!=='boolean')throw Error('Opzione ASCII non valida');
 if(!['source','mono','original'].includes(a.colorMode)||!['monospace','serif','sans-serif'].includes(a.font))throw Error('Colore/font ASCII non valido');
 for(const k of ['foreground','background'])if(!/^#[a-f0-9]{6}$/i.test(a[k]))throw Error('Colore ASCII non valido');
 if(!Array.isArray(a.entries)||a.entries.length<1||a.entries.length>64)throw Error('La sequenza ASCII deve contenere da 1 a 64 elementi');
 let bytes=0;
 a.entries=a.entries.map(e=>{if(!e||!['char','shape','image'].includes(e.kind)||typeof e.value!=='string')throw Error('Elemento ASCII non valido');
 if(e.kind==='char'&&(splitCharset(e.value).length!==1||/[\r\n\t]/.test(e.value)))throw Error('Inserisci un solo carattere per cella');
 if(e.kind==='shape'&&!shapeNames.includes(e.value))throw Error('Forma ASCII non valida');
 if(e.kind==='image'){if(e.value.length>2000000||!/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(e.value))throw Error('Timbro non valido o troppo grande');bytes+=e.value.length;}
 return {...e};});
 if(bytes>16000000)throw Error('La libreria timbri supera 16 MB');return a;
}
export function asciiGrid(w,h,a){const columns=Math.round(a.columns),rows=Math.max(1,Math.round(h/w*columns/a.aspect));if(columns*rows>160000||rows>2000)throw Error('Griglia ASCII troppo densa: riduci le colonne o aumenta il rapporto della cella');return {columns,rows,cellWidth:w/columns,cellHeight:h/rows};}
export function toneIndex(luminance,length,invert=false){const density=invert?luminance:1-luminance;return Math.max(0,Math.min(length-1,Math.round(density*(length-1))));}
function shape(ctx,kind){ctx.beginPath();if(kind==='circle'||kind==='ring')ctx.arc(0,0,.43,0,Math.PI*2);if(kind==='square')ctx.rect(-.43,-.43,.86,.86);if(kind==='diamond'){ctx.moveTo(0,-.48);ctx.lineTo(.48,0);ctx.lineTo(0,.48);ctx.lineTo(-.48,0);ctx.closePath();}if(kind==='triangle'){ctx.moveTo(0,-.48);ctx.lineTo(.48,.4);ctx.lineTo(-.48,.4);ctx.closePath();}if(kind==='star'){for(let i=0;i<10;i++){const r=i%2?.2:.48,angle=i*Math.PI/5-Math.PI/2;i?ctx.lineTo(Math.cos(angle)*r,Math.sin(angle)*r):ctx.moveTo(Math.cos(angle)*r,Math.sin(angle)*r);}ctx.closePath();}if(kind==='cross'){ctx.rect(-.12,-.43,.24,.86);ctx.rect(-.43,-.12,.86,.24);}if(kind==='line')ctx.rect(-.43,-.07,.86,.14);if(kind==='ring'){ctx.lineWidth=.1;ctx.stroke();}else ctx.fill();}
async function tile(entry,a){const c=new OffscreenCanvas(96,96),ctx=c.getContext('2d',{willReadFrequently:true});ctx.fillStyle=ctx.strokeStyle='#ffffff';
 if(entry.kind==='char'){ctx.font=`${a.bold?'700':'400'} 78px ${a.font}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(entry.value,48,51,90);}
 if(entry.kind==='shape'){ctx.translate(48,48);ctx.scale(96,96);shape(ctx,entry.value);}
 if(entry.kind==='image'){const raw=atob(entry.value.split(',')[1]),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0)),bitmap=await createImageBitmap(new Blob([bytes],{type:entry.value.slice(5,entry.value.indexOf(';'))}));try{const scale=90/Math.max(bitmap.width,bitmap.height);ctx.drawImage(bitmap,(96-bitmap.width*scale)/2,(96-bitmap.height*scale)/2,bitmap.width*scale,bitmap.height*scale);}finally{bitmap.close();}}
 const data=ctx.getImageData(0,0,96,96).data;let density=0;for(let i=3;i<data.length;i+=4)density+=data[i]/255;
 return {canvas:c,entry,density:density/(96*96)};
}
export async function renderAscii(source,target,settings){
 const a=validateAscii(settings.ascii),w=target.canvas.width,h=target.canvas.height,{columns,rows,cellWidth:cw,cellHeight:ch}=asciiGrid(w,h,a);
 const sample=new OffscreenCanvas(columns,rows),ctx=sample.getContext('2d',{willReadFrequently:true});ctx.drawImage(source,0,0,columns,rows);const data=ctx.getImageData(0,0,columns,rows).data;
 const tiles=await Promise.all(a.entries.map(e=>tile(e,a)));if(a.autoSort)tiles.sort((x,y)=>x.density-y.density);
 target.clearRect(0,0,w,h);if(!a.transparent){target.fillStyle=a.background;target.fillRect(0,0,w,h);}
 const tint=new OffscreenCanvas(96,96),t=tint.getContext('2d'),lines=[];const maxSize=a.size/100*(1-a.gap/100);
 for(let y=0;y<rows;y++){let line='';for(let x=0;x<columns;x++){
 const i=(y*columns+x)*4,alpha=data[i+3]/255;
 const c=Math.pow((settings.contrast+100)/100,2),values=[0,1,2].map(k=>Math.max(0,Math.min(255,(Math.pow(data[i+k]/255,1/settings.gamma)*255-127.5)*c+127.5+settings.brightness*2.55)));
 const lum=(.2126*values[0]+.7152*values[1]+.0722*values[2])/255;
 const selected=tiles[toneIndex(lum,tiles.length,a.invert)];line+=alpha===0?' ':selected.entry.kind==='char'?selected.entry.value:' ';if(alpha===0)continue;
 if(a.reveal>0&&lum>=1-a.reveal/100){target.drawImage(source,x*cw,y*ch,cw,ch,x*cw,y*ch,cw,ch);continue;}
 t.clearRect(0,0,96,96);t.globalCompositeOperation='source-over';t.drawImage(selected.canvas,0,0);
 if(a.colorMode!=='original'||selected.entry.kind!=='image'){t.globalCompositeOperation='source-in';t.fillStyle=a.colorMode==='mono'?a.foreground:`rgb(${values.map(Math.round).join(',')})`;t.fillRect(0,0,96,96);t.globalCompositeOperation='source-over';}
 target.save();target.globalAlpha=alpha;target.translate((x+.5+(hash(x,y,settings.seed)-.5)*a.jitter/100)*cw,(y+.5+(hash(x,y,settings.seed+1)-.5)*a.jitter/100)*ch);target.rotate((a.rotation+(hash(x,y,settings.seed+2)-.5)*2*a.angleJitter)*Math.PI/180);
 const baseSize=selected.entry.kind==='char'?ch:Math.min(cw,ch);const ww=baseSize*maxSize,hh=baseSize*maxSize;target.drawImage(tint,-ww/2,-hh/2,ww,hh);target.restore();
 }lines.push(line);}
 return {text:lines.join('\n'),columns,rows,hasSymbols:tiles.some(t=>t.entry.kind!=='char')};
}
