import {chooseMode,enterProject,editorMode,requiresNodes} from './project-mode.js?v=4.1.1';
import {initStudio3} from './studio3-ui.js?v=4.2.0';
import {initMasks} from './mask-ui.js?v=4.1.1';
import {initVideo} from './video-ui.js?v=4.1.1';
import {initBulk} from './bulk-ui.js?v=4.1.1';
import {organizeWorkspace} from './workspace-ui.js?v=4.1.1-previewpng';
import {initAsciiUI} from './ascii-ui.js?v=4.1.1';
import {fitSize,isResizeObserverWarning} from './viewport.js?v=4.1.1';
import {WorkerTask} from './worker-task.js?v=4.1.1';
import {initLab,renderEffectStack} from './lab.js?v=4.2.0';
import {defaults,validateSettings,dimensions} from './engine.js?v=4.1.1';
const $=s=>document.querySelector(s),canvas=$('#original'),result=$('#result'),status=$('#status');
const editListeners=[],syncListeners=[],sourceListeners=[],renderListeners=[];let lastRendered=-1;
let activePattern=null,asciiRefresh=()=>{};
let lastFailure=null,bulkBusy=false,videoBusy=false,videoTools;
let sourceTime;
let settings=structuredClone(defaults),source,sourceName='studio-demo',previewWorker,previewTimer,revision=0,view='processed',exporting=false;
// Keep one warm worker for consecutive drafts, never a full-resolution job.
let draftTask, idleTimer, importVersion=0;
function releaseDraft(){
 clearTimeout(idleTimer);
 draftTask?.cancel();
 draftTask=null;
}
function makeWorker(){
 return new Worker(new URL('./worker.js?v=4.1.1',import.meta.url),{type:'module'});
}
function recordFailure(error){lastFailure={message:error?.message||String(error),stack:error?.stack||'',time:new Date().toISOString()};}
window.addEventListener('error',e=>{if(isResizeObserverWarning(e.message)){e.preventDefault();return;}recordFailure(e.error||e.message);status.textContent='Errore interfaccia: '+lastFailure.message+' · usa Senza effetti o scarica Diagnostica.';});
window.addEventListener('unhandledrejection',e=>{if(e.reason?.name==='AbortError')return;recordFailure(e.reason);status.textContent='Operazione interrotta: '+lastFailure.message;});
// Include only structural details. Nested nodes can contain photos, text and LUTs.
function describeStack(scope){
 return scope.nodes?.map(n=>({
  kind:n.kind,enabled:n.enabled,opacity:n.opacity,
  type:n.effect?.type??n.type,algorithm:n.settings?.algorithm,
  children:n.settings?.nodes?describeStack(n.settings):undefined
 }));
}
$('#diagnostics').onclick=()=>{
 const report={
  version:'4.2.0-beta.1',browser:navigator.userAgent,lastFailure,
  settings:{algorithm:settings.algorithm,nodes:describeStack(settings)},
  source:source?{width:source.width,height:source.height}:null,
  preview:{width:result.width,height:result.height,final:finalRevision===revision}
 };
 download(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}),'nuska-diagnostica.json');
};
const names={bayer:['▦','Bayer','8 × 8'],floyd:['░','Floyd–Steinberg','DIFFUSION'],atkinson:['▧','Atkinson','DIFFUSION'],ordered:['▤','Ordered Dither','4 × 4'],random:['⁙','Random','NOISE'],halftone:['⠿','Halftone','DOTS']};
const hints={bayer:'Matrice dispersa 8 × 8. Trama geometrica, precisa e regolare.',floyd:'Diffusione dell’errore. Transizioni morbide e dettaglio fotografico.',atkinson:'Diffusione ridotta a sei vicini. Luci aperte e contrasto netto.',ordered:'Matrice raggruppata 4 × 4. Una trama più compatta e tipografica.',random:'Rumore deterministico. La grana resta stabile tra preview ed export.',halftone:'Retino radiale con celle di 8 campioni. Il tono modula la superficie dei punti.'};
Object.assign(names,{ascii:['Aa','ASCII / simboli','CELL'],none:['◉','Immagine continua','NO DITHER'],
 lines:['≡','Linee','PATTERN'],crosshatch:['╳','Tratteggio','PATTERN'],diamond:['◇','Rombi','PATTERN'],rings:['◎','Anelli','PATTERN'],wave:['≈','Onde modulate','PATTERN'],shapes:['◈','Forme per luminosità','PATTERN'],jarvis:['░','Jarvis–Judice–Ninke','DIFFUSION'],stucki:['░','Stucki','DIFFUSION'],burkes:['░','Burkes','DIFFUSION'],sierra:['░','Sierra','DIFFUSION'],'sierra-lite':['░','Sierra Lite','DIFFUSION']});
Object.assign(hints,{ascii:'Caratteri, forme e timbri su una griglia personalizzata.',none:'Mantieni i colori originali. Applica materiali e distorsioni senza dithering.',lines:'Linee ruotate: il tono modula lo spessore.',crosshatch:'Incrocio di tratti orizzontali e verticali.',diamond:'Celle a rombo, orientabili.',rings:'Retino concentrico a fasce.',wave:'Linee ondulate. Regola ampiezza, angolo e passo.',shapes:'Quattro fasce di luminosità scelgono quattro forme diverse.',jarvis:'Diffusione su dodici vicini, tre righe.',stucki:'Diffusione ampia con pesi Stucki.',burkes:'Diffusione compatta su due righe.',sierra:'Diffusione su tre righe.', 'sierra-lite':'Diffusione leggera su tre vicini.'});
for(const [key,[icon,name,tag]] of Object.entries(names)){const b=document.createElement('button');b.innerHTML=`<span>${icon}</span>${name}<small>${tag}</small>`;b.dataset.algorithm=key;b.onclick=()=>{settings.algorithm=key;sync();schedule();};$('#algorithms').append(b);}
const controls=[['angle','Angolo retino',-180,180,1,'°'],['cell','Passo cella',2,64,1,''],['shapeSize','Copertura forma',10,180,1,'%'],['spacing','Spaziatura',25,200,1,'%'],['wave','Ampiezza onda',0,20,.25,''],['dot','Dimensione punto',1,32,1,' px'],['scale','Scala retino',10,200,1,'%'],['contrast','Contrasto',-100,100,1,''],['brightness','Luminosità',-100,100,1,''],['gamma','Gamma',.2,3,.05,''],['intensity','Intensità dithering',0,100,1,'%']];
for(const [key,label,min,max,step,unit] of controls){const el=document.createElement('label');el.className='control';el.innerHTML=`<span>${label}<output id="value-${key}"></output></span><input aria-label="${label}" id="control-${key}" type="range" min="${min}" max="${max}" step="${step}">`;el.querySelector('input').oninput=e=>{settings[key]=+e.target.value;$('#value-'+key).textContent=settings[key]+unit;schedule();};$('#controls').append(el);}
function sync(){for(const key of ['dot','scale','intensity']){$('#control-'+key).closest('label').hidden=settings.algorithm==='ascii';}for(const[key,,,,,unit]of controls){$('#control-'+key).value=settings[key];$('#value-'+key).textContent=settings[key]+unit;}document.querySelectorAll('[data-algorithm]').forEach(b=>{b.classList.toggle('active',b.dataset.algorithm===settings.algorithm);b.setAttribute('aria-pressed',b.dataset.algorithm===settings.algorithm);});$('#algorithmHint').textContent=hints[settings.algorithm];$('#mode').value=settings.mode;renderColors();syncCreative();}
function renderColors(){const box=$('#colors');box.replaceChildren();const count=settings.mode==='palette'?settings.palette.length:2;for(let i=0;i<count;i++){const row=document.createElement('div');row.className='color-row';const color=document.createElement('input');color.type='color';color.value=settings.mode==='mono'?['#000000','#ffffff'][i]:settings.palette[i];color.ariaLabel='Colore '+(i+1);const hex=document.createElement('input');hex.type='text';hex.value=color.value;hex.ariaLabel='HEX colore '+(i+1);hex.maxLength=7;const change=v=>{settings.palette[i]=v;hex.value=v;color.value=v;schedule();};color.oninput=()=>change(color.value);hex.onchange=()=>{if(/^#[0-9a-f]{6}$/i.test(hex.value))change(hex.value);else{hex.value=color.value;status.textContent='Usa un colore HEX valido: #RRGGBB';}};color.disabled=hex.disabled=settings.mode==='mono';row.append(color,hex);if(settings.mode==='palette'&&count>2){const remove=document.createElement('button');remove.textContent='×';remove.ariaLabel='Rimuovi colore '+(i+1);remove.onclick=()=>{settings.palette.splice(i,1);renderColors();schedule();};row.append(remove);}box.append(row);}$('#addColor').disabled=settings.mode!=='palette'||count>=8;}
$('#addColor').onclick=()=>{settings.palette.push('#888888');renderColors();schedule();};$('#mode').onchange=e=>{settings.mode=e.target.value;renderColors();schedule();};document.querySelectorAll('[data-palette]').forEach(b=>b.onclick=()=>{settings.palette=b.dataset.palette.split(',');settings.mode=settings.palette.length===2?'duotone':'palette';sync();schedule();});$('#reset').onclick=()=>{settings=structuredClone(defaults);sync();schedule();};
let finalRevision=-1,displayGeneration=0,displayKey='';
const reduced=document.createElement('canvas');
reduced.style.cssText='position:absolute;inset:0;pointer-events:none;image-rendering:auto';
result.after(reduced);
function reduceDisplay(w,h){
 let input=result;
 while(input.width>=w*2&&input.height>=h*2){
  const step=new OffscreenCanvas(Math.ceil(input.width/2),Math.ceil(input.height/2));
  step.getContext('2d').drawImage(input,0,0,step.width,step.height);input=step;
 }
 reduced.width=w;reduced.height=h;const ctx=reduced.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(input,0,0,w,h);
}
function fit(){
 const stage=$('#stage'),art=$('#art'),style=getComputedStyle(stage);
 const availableWidth=stage.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
 const availableHeight=stage.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
 const mode=$('#zoom').value;
 const panelScale=stage.offsetWidth?stage.getBoundingClientRect().width/stage.offsetWidth:1;
 const density=(window.devicePixelRatio||1)*(panelScale||1);
 const displayWidth=source?source.width*Number($('#exportSize').value):result.width,displayHeight=source?source.height*Number($('#exportSize').value):result.height;
 const size=fitSize(displayWidth,displayHeight,availableWidth,availableHeight,mode==='fit'?'fit':Number(mode)/density);
 if(size)result.style.imageRendering=size[0]*density<result.width-.5?'auto':'pixelated';
 if(!size)return;
 const [w,h]=size;
 const physicalWidth=Math.max(1,Math.round(w*density)),physicalHeight=Math.max(1,Math.round(h*density));
 const shrink=physicalWidth<result.width;
 const key=[displayGeneration,physicalWidth,physicalHeight].join('/');
 if(shrink&&key!==displayKey){reduceDisplay(physicalWidth,physicalHeight);displayKey=key;}
 reduced.hidden=!shrink;reduced.style.display=shrink&&view!=='original'?'block':'none';reduced.style.clipPath=result.style.clipPath;
 result.style.visibility=shrink?'hidden':'visible';
 if(Math.abs((parseFloat(art.style.width)||0)-w)>.1)art.style.width=w+'px';
 if(Math.abs((parseFloat(art.style.height)||0)-h)>.1)art.style.height=h+'px';
}
let fitFrame=0;
new ResizeObserver(()=>{cancelAnimationFrame(fitFrame);fitFrame=requestAnimationFrame(fit);}).observe($('#stage'));
document.addEventListener('studio-output-scale',fit);$('#zoom').onchange=fit;$('#previewQuality').onchange=schedule;$('#retry').onclick=schedule;$('#safeReset').onclick=()=>{settings={...structuredClone(defaults),algorithm:'none',contrast:0};sync();schedule();};
function updateView(){canvas.style.visibility=view==='processed'?'hidden':'visible';canvas.style.clipPath=view==='split'?`inset(0 ${100-$('#compare').value}% 0 0)`:'none';result.style.display=view==='original'?'none':'block';result.style.clipPath=view==='split'?`inset(0 0 0 ${$('#compare').value}%)`:'none';$('#divider').style.display=view==='split'?'block':'none';$('#divider').style.left=$('#compare').value+'%';reduced.style.display=!reduced.hidden&&view!=='original'?'block':'none';reduced.style.clipPath=result.style.clipPath;$('#compare').disabled=view!=='split';document.querySelectorAll('[data-view]').forEach(b=>{b.classList.toggle('active',b.dataset.view===view);b.setAttribute('aria-pressed',b.dataset.view===view);});}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{view=b.dataset.view;updateView();});$('#compare').oninput=updateView;
let historyTimer,comparePath=null;
 const finalButton=document.createElement('button');finalButton.id='finalPreview';finalButton.textContent='Verifica pixel finali';$('#previewQuality').after(finalButton);finalButton.onclick=async()=>{if(!source||bulkBusy||videoBusy)return;const scale=Number($('#exportSize').value);
 if(source.width*source.height*scale*scale>24000000||Math.max(source.width,source.height)*scale>16384){
  status.textContent='Scala export oltre il limite · scegli una scala inferiore';return;
 }
 clearTimeout(previewTimer);previewWorker?.cancel();releaseDraft();revision++;finalButton.disabled=true;status.textContent='Calcolo pixel finali…';try{await render(true);}finally{finalButton.disabled=false;}};
 const inspectButton=document.createElement('button');inspectButton.id='inspectPixels';inspectButton.textContent='Dettaglio 100%';finalButton.after(inspectButton);inspectButton.onclick=async()=>{await finalButton.onclick();if(finalRevision===revision){$('#zoom').value='1';fit();}};
function schedule(){clearTimeout(historyTimer);historyTimer=setTimeout(()=>{for(const fn of editListeners){try{fn();}catch(e){console.error(e);}}},250);revision++;clearTimeout(previewTimer);previewWorker?.cancel();if(source&&!bulkBusy&&!videoBusy){status.textContent='Elaborazione…';previewTimer=setTimeout(render,90);}}
async function render(exact=false){
 const rev=revision;let bitmap;
 try{
 const maxEdge=+$('#previewQuality').value;
 const factor=Number($('#exportSize').value);
 const size=exact?[source.width*factor,source.height*factor]:dimensions(source.width,source.height,maxEdge);
 if(exact&&(size[0]*size[1]>24000000||Math.max(...size)>16384)){status.textContent+=' · Scala export oltre il limite';return;}
 // Downsample before copying; never duplicate the full source for a preview.
 if(exact){bitmap=await createImageBitmap(source);}else{const preview=new OffscreenCanvas(size[0],size[1]),previewContext=preview.getContext('2d');
 previewContext.imageSmoothingEnabled=true;previewContext.imageSmoothingQuality='high';previewContext.drawImage(source,0,0,...size);
 bitmap=preview.transferToImageBitmap();}
 if(rev!==revision){bitmap.close();return;}
 clearTimeout(idleTimer);
 const task=exact?new WorkerTask(makeWorker,180000):(draftTask??=new WorkerTask(makeWorker,20000,true));
 previewWorker=task;
 const start=performance.now();const m=await task.run({id:rev,kind:'preview',time:sourceTime,bitmap,size,ratio:size[0]/source.width,settings:previewSettings()},[bitmap]);bitmap=null;
 if(previewWorker===task){
  previewWorker=null;
  if(!exact)idleTimer=setTimeout(releaseDraft,15000);
 }
 if(rev!==revision){m.bitmap?.close();return;}
 if(!m.bitmap)throw Error('Il motore non ha restituito l’anteprima');
 if(result.width!==size[0])result.width=size[0];
 if(result.height!==size[1])result.height=size[1];
 const ctx=result.getContext('2d');
 try{
  ctx.globalCompositeOperation='copy';
  ctx.drawImage(m.bitmap,0,0);
 }finally{ctx.globalCompositeOperation='source-over';m.bitmap.close();}
 displayGeneration++;lastRendered=rev;
 status.textContent=`${size[0]} × ${size[1]} px · ${Math.round(performance.now()-start)} ms${m.warnings?.length?' · '+m.warnings.join(' / '):' · Anteprima'}`;
 if(exact&&!comparePath){finalRevision=rev;status.textContent+=' · Pixel finali';}else{finalRevision=-1;status.textContent+=' · Bozza: verifica i pixel finali prima di esportare';}
 renderListeners.forEach(fn=>fn(m));updateView();fit();
 
 }catch(e){try{bitmap?.close();}catch{}if(rev===revision&&e.name!=='AbortError'){recordFailure(e);status.textContent='Preview interrotta: '+e.message+' Usa Riprova o Senza effetti.';}}
}

function previewSettings(){if(!comparePath)return settings;const copy=structuredClone(settings);let scope=copy;for(const id of comparePath.slice(0,-1)){scope=scope.nodes?.find(n=>n.id===id)?.settings;if(!scope)return settings;}const n=scope.nodes?.find(n=>n.id===comparePath.at(-1));if(n)n.enabled=false;return copy;}
function outputInfo(){if(!source)return;const f=+$('#exportSize').value;$('#outputInfo').textContent=`${source.width*f} × ${source.height*f} px · ${exportFormat.value==='png'?'PNG RGBA':exportFormat.value==='jpg'?'JPG · fondo bianco':'SVG vettoriale'}`;}
async function installSource(bitmap,name,options={}){if(videoBusy&&!options.videoFrame){bitmap.close();throw Error('Attendi o annulla il render video');}importVersion++;revision++;previewWorker?.cancel();releaseDraft();source?.close();source=bitmap;sourceTime=options.videoFrame?options.time:undefined;sourceName=options.videoFrame?name:name.replace(/\.[^.]+$/,'');const [w,h]=dimensions(source.width,source.height,1400);canvas.width=w;canvas.height=h;result.width=w;result.height=h;canvas.getContext('2d').drawImage(source,0,0,w,h);result.getContext('2d').clearRect(0,0,w,h);$('#fileInfo').textContent=`${name} · ${source.width} × ${source.height} px`;fit();outputInfo();sourceListeners.forEach(fn=>fn(options));schedule();}
async function importFile(file){if(!file)return;if(videoBusy||videoTools?.isLoading()){status.textContent='Attendi o annulla l’operazione video';return;}const version=++importVersion;if(file.type.startsWith('video/')||/\.(mp4|webm|mov|m4v)$/i.test(file.name)){try{await videoTools.load(file);}catch(e){status.textContent=e.message;}return;}if(!['image/jpeg','image/png','image/webp'].includes(file.type)){status.textContent='Formato non supportato. Usa JPG, PNG o WebP.';return;}if(file.size>100*1024*1024){status.textContent='File oltre 100 MB: riduci la sorgente.';return;}try{const bitmap=await createImageBitmap(file);if(version!==importVersion){bitmap.close();return;}if(bitmap.width*bitmap.height>80000000){bitmap.close();throw Error('Sorgente oltre 80 megapixel. Riduci l’immagine.');}await installSource(bitmap,file.name);}catch(e){if(version===importVersion)status.textContent='Importazione: '+e.message;}}
$('#open').onclick=$('#drop').onclick=()=>$('#file').click();$('#file').onchange=e=>{importFile(e.target.files[0]);e.target.value='';};document.addEventListener('dragover',e=>{if(!e.dataTransfer?.types.includes('Files'))return;e.preventDefault();$('#stage').classList.add('dragging');});document.addEventListener('dragleave',e=>{if(!e.relatedTarget)$('#stage').classList.remove('dragging');});document.addEventListener('drop',e=>{if(!e.dataTransfer?.types.includes('Files'))return;e.preventDefault();$('#stage').classList.remove('dragging');importFile(e.dataTransfer.files[0]);});
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),10000);}
$('#exportSize').onchange=()=>{outputInfo();schedule();};
const exportFormat=document.createElement('select');exportFormat.ariaLabel='Formato esportazione';for(const [v,label]of [['png','PNG · trasparenza'],['jpg','JPG · qualità 95%'],['svg','SVG · tutti i colori'],['black','SVG · solo nero su trasparente']])exportFormat.add(new Option(label,v));$('#export').before(exportFormat);$('#export').textContent='Esporta immagine ↗';exportFormat.onchange=outputInfo;
let exportTask,exportController;
$('#cancelExport').onclick=()=>{
 exportController?.abort();
 exportTask?.cancel();
};
$('#export').onclick=async()=>{
 if(!source||exporting||bulkBusy||videoBusy)return;
 const factor=+$('#exportSize').value,w=source.width*factor,h=source.height*factor;
 if(w*h>24000000||w>16384||h>16384){status.textContent='Export massimo: 24 MP e 16384 px per lato. Scegli una scala inferiore.';return;}
 const snapshot=structuredClone(settings),name=sourceName,time=sourceTime,format=exportFormat.value,ext=['black','svg'].includes(format)?'svg':format;let bitmap;
 exportController=new AbortController();
 const {signal}=exportController;
 exporting=true;$('#export').disabled=true;$('#cancelExport').hidden=false;$('#export').textContent='Esportazione…';
 try{
 if(format==='png'&&finalRevision===revision&&result.width===w&&result.height===h){
  const blob=await new Promise(resolve=>result.toBlob(resolve,'image/png'));
  signal.throwIfAborted();
  if(!blob)throw Error('PNG non disponibile');download(blob,name+'-nuska.png');status.textContent='PNG esportato · '+w+' × '+h+' px';return;
 }
 status.textContent='Calcolo immagine alla risoluzione finale…';bitmap=await createImageBitmap(source);
 signal.throwIfAborted();
 exportTask=new WorkerTask(makeWorker,180000);
 const m=await exportTask.run({id:0,kind:'export',format,time,bitmap,size:[w,h],ratio:factor,settings:snapshot},[bitmap]);bitmap=null;
 signal.throwIfAborted();
 if(!m.blob)throw Error('File non restituito dal motore');
 download(m.blob,name+'-nuska.'+ext);status.textContent=`${ext.toUpperCase()} esportato · ${w} × ${h} px${m.warnings?.length?' · '+m.warnings.join(' / '):''}`;
 }catch(e){status.textContent=e.name==='AbortError'?'Esportazione annullata':'Export interrotto: '+e.message;}
 finally{try{bitmap?.close();}catch{}exportTask?.cancel();exportTask=null;exportController=null;exporting=false;$('#export').disabled=false;$('#cancelExport').hidden=true;$('#export').textContent='Esporta immagine ↗';}
};

const storageKey='dither-studio-presets-v4';let presets=[];try{presets=JSON.parse(localStorage.getItem(storageKey)??localStorage.getItem('dither-studio-presets-v3')??localStorage.getItem('dither-studio-presets-v1')??'[]');if(!Array.isArray(presets))presets=[];presets=presets.filter(p=>{try{validateSettings(p.settings);return typeof p.name==='string';}catch{return false;}});}catch{status.textContent='Archivio preset non disponibile';}
function listPresets(){const select=$('#presets');select.replaceChildren(new Option('Seleziona un preset',''));presets.forEach((p,i)=>select.add(new Option(p.name,String(i))));}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(presets));listPresets();status.textContent='Preset salvati sul dispositivo';}catch{status.textContent='Impossibile salvare: esporta i preset JSON per conservarli.';}}
$('#presets').onchange=e=>{if(e.target.value==='')return;const preset=validateSettings(structuredClone(presets[+e.target.value].settings));if(editorMode==='stack'&&requiresNodes(preset)){status.textContent='Questo preset richiede un progetto Nodi';return;}settings=preset;sync();schedule();};$('#savePreset').onclick=()=>{$('#presetName').value='';$('#presetDialog').showModal();};$('#presetDialog').addEventListener('close',()=>{if($('#presetDialog').returnValue!=='save')return;const name=$('#presetName').value.trim();if(!name)return;presets.push({name,settings:structuredClone(settings)});persist();});$('#deletePreset').onclick=()=>{if($('#presets').value==='')return;presets.splice(+$('#presets').value,1);persist();};$('#downloadPresets').onclick=()=>download(new Blob([JSON.stringify({version:4,presets},null,2)],{type:'application/json'}),'nuska-presets.json');$('#importPresets').onclick=()=>$('#presetFile').click();$('#presetFile').onchange=async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>24000000)throw Error('File troppo grande');const doc=JSON.parse(await file.text());if(![1,3,4].includes(doc.version)||!Array.isArray(doc.presets)||doc.presets.length>100)throw Error('Formato preset non valido');const items=doc.presets.map(p=>{if(typeof p.name!=='string'||!p.name.trim()||p.name.length>60)throw Error('Nome preset non valido');return{name:p.name,settings:validateSettings(p.settings)};});presets.push(...items);persist();}catch(e){status.textContent='Importazione preset: '+e.message;}finally{$('#presetFile').value='';}};
function demo(){const c=document.createElement('canvas');c.width=1200;c.height=1400;const x=c.getContext('2d');x.fillStyle='#e3e5d7';x.fillRect(0,0,c.width,c.height);let g=x.createLinearGradient(0,0,1200,1000);g.addColorStop(0,'#eceee6');g.addColorStop(.4,'#b5beb2');g.addColorStop(1,'#172d28');x.fillStyle=g;x.fillRect(180,220,840,940);x.save();x.translate(600,670);for(let i=15;i>=0;i--){x.save();x.rotate(-.6+i*.045);const r=420-i*14;g=x.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#f3f3e3');g.addColorStop(.45,'#879d89');g.addColorStop(1,'#14221e');x.fillStyle=g;x.beginPath();x.ellipse(0,i*7,r,r*.56,0,0,Math.PI*2);x.fill();x.restore();}x.restore();x.fillStyle='#26342c';x.font='22px monospace';x.fillText('FORM / 001',80,110);x.fillText('STUDIES IN LIGHT AND PATTERN',80,1300);return createImageBitmap(c);}
initCreative();initAsciiUI({getSettings:()=>activePattern??settings,schedule,download,getName:()=>sourceName,isReady:()=>lastRendered===revision,status:message=>status.textContent=message,onSync:fn=>{asciiRefresh=fn;syncListeners.push(fn);},onRender:fn=>renderListeners.push(fn)});initLab({getSettings:()=>settings,getSource:()=>source,getName:()=>sourceName,setSettings:s=>{settings=validateSettings(structuredClone(s));sync();schedule();},schedule,install:installSource,download,status:message=>status.textContent=message,isReady:()=>lastRendered===revision,onEdit:fn=>editListeners.push(fn),onSync:fn=>syncListeners.push(fn),onSource:fn=>sourceListeners.push(fn)});organizeWorkspace();$('#exportSize').closest('label').before(Object.assign(document.createElement('label'),{className:'field',textContent:'Formato'}));$('#exportSize').closest('label').previousElementSibling.append(exportFormat);initMasks({getSettings:()=>settings,sync,schedule,onSync:fn=>syncListeners.push(fn)});initBulk({getSettings:()=>settings,getPresets:()=>presets,download,isBusy:()=>exporting||bulkBusy||videoBusy||videoTools?.isLoading(),setBusy:value=>{bulkBusy=value;if(value){revision++;clearTimeout(previewTimer);previewWorker?.cancel();status.textContent='Bulk attivo · anteprima in pausa';}else schedule();$('#export').disabled=value;}});videoTools=initVideo({getSource:()=>source,getName:()=>sourceName,getSettings:()=>settings,install:installSource,download,status:message=>status.textContent=message,onSource:fn=>sourceListeners.push(fn),isBusy:()=>exporting||bulkBusy||videoBusy,setBusy:value=>{videoBusy=value;for(const id of ['open','generate','openProject','openVideo','demoVideo','closeVideo'])$('#'+id).disabled=value;if(value){revision++;clearTimeout(previewTimer);previewWorker?.cancel();status.textContent='Render video · anteprima in pausa';}else schedule();$('#export').disabled=value;}});initStudio3({compareBlock:path=>{comparePath=path;schedule();},getSettings:()=>settings,getSource:()=>source,getSourceTime:()=>sourceTime,getSourceName:()=>sourceName,onSource:fn=>sourceListeners.push(fn),onRender:fn=>renderListeners.push(fn),schedule,onSync:fn=>syncListeners.push(fn),setPattern:p=>activePattern=p,refreshAscii:()=>asciiRefresh()});sync();listPresets();updateView();demo().then(b=>installSource(b,'NUSKA demo')).then(async()=>{const mode=await chooseMode('Nuovo progetto',()=>$('#openProject').click());if(mode)enterProject(mode);document.dispatchEvent(new Event('studio-ready'));}).catch(e=>status.textContent=e.message);

function initCreative(){
 const section=document.createElement('section');section.id='creative';
 section.innerHTML=`<div class="section-heading">FORME PER LUMINOSITÀ</div><div id="bands"></div><div class="section-heading">EFFETTI IN SEQUENZA</div><p class="hint">Prima o dopo il retino. Ordine dall’alto al basso in ciascuna fase.</p><select id="effectType" aria-label="Tipo di effetto"><option value="rgb">Separazione RGB</option><option value="glitch">Spostamento bande</option><option value="scanlines">Scanlines</option><option value="grain">Grana</option><option value="glow">Glow</option><option value="invert">Inversione</option></select><button id="addEffect">＋ Aggiungi</button><div id="effectStack"></div>`;
 document.querySelector('.right').append(section);
 for(let i=0;i<4;i++){const label=document.createElement('label');label.className='field band';label.textContent=['Ombre · 0–25%','Scuri · 25–50%','Chiari · 50–75%','Luci · 75–100%'][i];const select=document.createElement('select');select.ariaLabel=label.textContent;for(const [value,name] of [['circle','Cerchio'],['diamond','Rombo'],['cross','Croce'],['square','Quadrato'],['line','Linea']])select.add(new Option(name,value));select.dataset.band=i;select.onchange=()=>{settings.bands[i]=select.value;schedule();};label.append(select);$('#bands').append(label);}
 $('#addEffect').onclick=()=>{if(settings.effects.length>=12)return;settings.effects.push({type:$('#effectType').value,amount:['edges','gradientmap','repeater'].includes($('#effectType').value)?100:40,enabled:true});syncCreative();schedule();};
 const recipes=document.createElement('select');recipes.id='recipes';recipes.ariaLabel='Ricette creative';recipes.add(new Option('Ricette creative…',''));for(const [key,name]of [['engraving','Incisione'],['acid','Acid print'],['signal','Segnale disturbato'],['symbols','Geometrie'],['orbit','Onde luminose'],['xerox','Xerox su carta'],['riso','Risograph'],['glasslab','Vetro e luce'],['blueprint','Cianotipia']])recipes.add(new Option(name,key));$('#algorithmHint').after(recipes);recipes.onchange=()=>{if(!recipes.value)return;const common={...structuredClone(defaults),dot:2};const recipesMap={xerox:{algorithm:'none',contrast:5,effects:[{type:'toner',amount:65,enabled:true},{type:'paper',amount:50,enabled:true}]},riso:{algorithm:'halftone',dot:2,cell:6,effects:[{type:'riso',amount:65,enabled:true},{type:'paper',amount:40,enabled:true}]},glasslab:{algorithm:'none',contrast:0,effects:[{type:'glass',amount:60,enabled:true},{type:'glow',amount:40,enabled:true,opacity:45}]},blueprint:{algorithm:'none',contrast:0,effects:[{type:'cyanotype',amount:50,enabled:true},{type:'paper',amount:45,enabled:true}]},engraving:{algorithm:'crosshatch',angle:35,cell:12,contrast:30},acid:{algorithm:'diamond',cell:10,palette:['#182319','#d4f784'],effects:[{type:'grain',amount:15,enabled:true}]},signal:{algorithm:'bayer',effects:[{type:'glitch',amount:50,enabled:true},{type:'rgb',amount:45,enabled:true},{type:'scanlines',amount:40,enabled:true}]},symbols:{algorithm:'shapes',cell:18,shapeSize:110},orbit:{algorithm:'wave',cell:12,wave:6,palette:['#101723','#9be4ed'],effects:[{type:'glow',amount:55,enabled:true}]}};settings=validateSettings({...common,...recipesMap[recipes.value]});sync();schedule();};
}
function syncCreative(){
 if(!$('#creative'))return;
 const pattern=['halftone','lines','crosshatch','diamond','rings','wave','shapes'].includes(settings.algorithm);
 for(const key of ['angle','cell','shapeSize','spacing','wave'])$('#control-'+key).closest('label').hidden=!pattern||(key==='wave'&&settings.algorithm!=='wave');
 $('#bands').hidden=settings.algorithm!=='shapes';document.querySelectorAll('[data-band]').forEach(el=>el.value=settings.bands[+el.dataset.band]);
 $('#addEffect').disabled=settings.effects.length>=12;
 renderEffectStack(settings,rebuild=>{if(rebuild)syncCreative();schedule();});
 syncListeners.forEach(fn=>fn());
}
