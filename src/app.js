import {outputPage} from './layouts.js';
import {svgBitmap} from './svg-input.js';
import {chooseMode,enterProject,editorMode,requiresNodes} from './project-mode.js?v=4.3.0';
import {initStudio3} from './studio3-ui.js?v=4.3.0';
import {initMasks} from './mask-ui.js?v=4.3.0';
import {initVideo} from './video-ui.js?v=4.3.0';
import {initBulk} from './bulk-ui.js?v=4.3.0';
import {organizeWorkspace} from './workspace-ui.js?v=4.3.0';
import {initAsciiUI} from './ascii-ui.js?v=4.3.0';
import {fitSize,isResizeObserverWarning} from './viewport.js?v=4.3.0';
import {WorkerTask} from './worker-task.js?v=4.3.0';
import {initLab,renderEffectStack} from './lab.js?v=4.3.0';
import {outputLimit,maximum,fits} from './output-limit.js';
import {defaults,validateSettings,dimensions} from './engine.js?v=4.3.0';
const $=s=>document.querySelector(s),canvas=$('#original'),result=$('#result'),status=$('#status');
const editListeners=[],syncListeners=[],sourceListeners=[],renderListeners=[];let lastRendered=-1;
let activePattern=null,asciiRefresh=()=>{};
let lastFailure=null,bulkBusy=false,videoBusy=false,videoTools;
let sourceTime;
let settings={...structuredClone(defaults),algorithm:'atkinson'},source,sourceName='studio-demo',previewWorker,previewTimer,revision=0,view='split',exporting=false;
// Keep one warm worker for consecutive drafts, never a full-resolution job.
let draftTask, idleTimer, importVersion=0;
function releaseDraft(){
 clearTimeout(idleTimer);
 draftTask?.cancel();
 draftTask=null;
}
function makeWorker(){
 return new Worker(new URL('./worker.js?v=4.3.0',import.meta.url),{type:'module'});
}
function recordFailure(error){lastFailure={message:error?.message||String(error),stack:error?.stack||'',time:new Date().toISOString()};}
window.addEventListener('error',e=>{if(isResizeObserverWarning(e.message)){e.preventDefault();return;}recordFailure(e.error||e.message);status.textContent='Interface Error: '+lastFailure.message+' · Use No Effects or Download Diagnostic.';});
window.addEventListener('unhandledrejection',e=>{if(e.reason?.name==='AbortError')return;recordFailure(e.reason);status.textContent='Interrupted operation: '+lastFailure.message;});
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
  version:'4.3.0',browser:navigator.userAgent,lastFailure,
  settings:{algorithm:settings.algorithm,nodes:describeStack(settings)},
  source:source?{width:source.width,height:source.height}:null,
  preview:{width:result.width,height:result.height,final:finalRevision===revision}
 };
 download(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}),'nuska-diagnostica.json');
};
const names={bayer:['▦','Bayer','8 × 8'],floyd:['░','Floyd–Steinberg','DIFFUSION'],atkinson:['▧','Atkinson','DIFFUSION'],ordered:['▤','Ordered Dither','4 × 4'],random:['⁙','Random','NOISE'],halftone:['⠿','Halftone','DOTS']};
const hints={bayer:'Matrix dispersed 8 × 8. Geometrical, precise and regular texture.',floyd:'Error diffusion with smooth transitions and photographic detail.',atkinson:'Diffuse error to six neighbors for brighter highlights and stronger contrast.',ordered:'Clustered 4×4 matrix for a compact print texture.',random:'The grain remains stable between preview and export.',halftone:'Radial pattern with cells of 8 samples. The tone modulates the surface of the points.'};
Object.assign(names,{ascii:['Aa','ASCII / symbols','CELL'],none:['◉','Continuous tone','NO DITHER'],
 lines:['≡','Lines','PATTERN'],crosshatch:['╳','Crosshatch','PATTERN'],diamond:['◇','Diamonds','PATTERN'],rings:['◎','Rings','PATTERN'],wave:['≈','Modulated waves','PATTERN'],shapes:['◈','Shapes by brightness','PATTERN'],jarvis:['░','Jarvis–Judice–Ninke','DIFFUSION'],stucki:['░','Stucki','DIFFUSION'],burkes:['░','Burkes','DIFFUSION'],sierra:['░','Sierra','DIFFUSION'],'sierra-lite':['░','Sierra Lite','DIFFUSION']});
Object.assign(hints,{ascii:'Characters, shapes and stamps on a custom grid.',none:'Keep the original colors. Apply materials and distortions without dithering.',lines:'Rotated lines: the tone modulates the thickness.',crosshatch:'Intersecting horizontal and vertical strokes.',diamond:'Rotatable diamond cells.',rings:'Concentric rings.',wave:'Corrugated lines. Adjust amplitude, angle and step.',shapes:'Four light bands choose four different shapes.',jarvis:'Spread over twelve neighbors, three rows.',stucki:'Large spread with Stucki weights.',burkes:'Compact spread over two lines.',sierra:'Spread over three lines.', 'sierra-lite':'Light spread over three neighbors.'});
for(const [key,[icon,name,tag]] of Object.entries(names)){const b=document.createElement('button');b.innerHTML=`<span>${icon}</span>${name}<small>${tag}</small>`;b.dataset.algorithm=key;b.onclick=()=>{settings.algorithm=key;sync();schedule();};$('#algorithms').append(b);}
const controls=[['angle','Screen angle',-180,180,1,'°'],['cell','Cell pitch',2,64,1,''],['shapeSize','Shape coverage',10,180,1,'%'],['spacing','Spacing',25,200,1,'%'],['wave','Wave width',0,20,.25,''],['dot','Dot size',1,32,1,' px'],['scale','Screen scale',10,200,1,'%'],['contrast','Contrast',-100,100,1,''],['brightness','Brightness',-100,100,1,''],['gamma','Gamma',.2,3,.05,''],['intensity','Intensity of dithering',0,100,1,'%']];
for(const [key,label,min,max,step,unit] of controls){const el=document.createElement('label');el.className='control';el.innerHTML=`<span>${label}<output id="value-${key}"></output></span><input aria-label="${label}" id="control-${key}" type="range" min="${min}" max="${max}" step="${step}">`;el.querySelector('input').oninput=e=>{settings[key]=+e.target.value;$('#value-'+key).textContent=settings[key]+unit;schedule();};$('#controls').append(el);}
function sync(){for(const key of ['dot','scale','intensity']){$('#control-'+key).closest('label').hidden=settings.algorithm==='ascii';}for(const[key,,,,,unit]of controls){$('#control-'+key).value=settings[key];$('#value-'+key).textContent=settings[key]+unit;}document.querySelectorAll('[data-algorithm]').forEach(b=>{b.classList.toggle('active',b.dataset.algorithm===settings.algorithm);b.setAttribute('aria-pressed',b.dataset.algorithm===settings.algorithm);});$('#algorithmHint').textContent=hints[settings.algorithm];$('#mode').value=settings.mode;renderColors();syncCreative();}
function renderColors(){const box=$('#colors');box.replaceChildren();const count=settings.mode==='palette'?settings.palette.length:2;for(let i=0;i<count;i++){const row=document.createElement('div');row.className='color-row';const color=document.createElement('input');color.type='color';color.value=settings.mode==='mono'?['#000000','#ffffff'][i]:settings.palette[i];color.ariaLabel='Color '+(i+1);const hex=document.createElement('input');hex.type='text';hex.value=color.value;hex.ariaLabel='HEX color '+(i+1);hex.maxLength=7;const change=v=>{settings.palette[i]=v;hex.value=v;color.value=v;schedule();};color.oninput=()=>change(color.value);hex.onchange=()=>{if(/^#[0-9a-f]{6}$/i.test(hex.value))change(hex.value);else{hex.value=color.value;status.textContent='Use valid HEX color: #RRGGBB';}};color.disabled=hex.disabled=settings.mode==='mono';row.append(color,hex);if(settings.mode==='palette'&&count>2){const remove=document.createElement('button');remove.textContent='×';remove.ariaLabel='Remove Color '+(i+1);remove.onclick=()=>{settings.palette.splice(i,1);renderColors();schedule();};row.append(remove);}box.append(row);}$('#addColor').disabled=settings.mode!=='palette'||count>=8;}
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
 const [,,pageWidth,pageHeight]=outputPage(previewSettings(),displayWidth,displayHeight);
 canvas.style.objectFit=pageWidth!==displayWidth||pageHeight!==displayHeight?'contain':'';
 const size=fitSize(pageWidth,pageHeight,availableWidth,availableHeight,mode==='fit'?'fit':Number(mode)/density);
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
const divider=$('#divider');
function dragComparison(e){
 const bounds=$('#art').getBoundingClientRect();
 if(!bounds.width)return;
 $('#compare').value=Math.round(100*(e.clientX-bounds.left)/bounds.width);
 updateView();
}
divider.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();divider.setPointerCapture(e.pointerId);dragComparison(e);};
divider.onpointermove=e=>{if(divider.hasPointerCapture(e.pointerId))dragComparison(e);};
let historyTimer,comparePath=null;
 const finalButton=document.createElement('button');finalButton.id='finalPreview';finalButton.textContent='Check final pixels';$('#previewQuality').after(finalButton);finalButton.onclick=async()=>{if(!source||bulkBusy||videoBusy)return;const scale=Number($('#exportSize').value);
 const limit=outputLimit(source.width,source.height,scale);if(limit){
  status.textContent=limit;return;
 }
 clearTimeout(previewTimer);previewWorker?.cancel();releaseDraft();revision++;finalButton.disabled=true;status.textContent='Calculation of final pixels...';try{await render(true);}finally{finalButton.disabled=false;}};
 const inspectButton=document.createElement('button');inspectButton.id='inspectPixels';inspectButton.textContent='100% detail';finalButton.after(inspectButton);inspectButton.onclick=async()=>{await finalButton.onclick();if(finalRevision===revision){$('#zoom').value='1';fit();}};
function schedule(){clearTimeout(historyTimer);historyTimer=setTimeout(()=>{for(const fn of editListeners){try{fn();}catch(e){console.error(e);}}},250);schedulePreview();}
function schedulePreview(){revision++;clearTimeout(previewTimer);previewWorker?.cancel();if(source&&!bulkBusy&&!videoBusy){status.textContent='Processing...';previewTimer=setTimeout(render,90);}}
async function render(exact=false){
 const rev=revision;let bitmap;
 try{
 const maxEdge=+$('#previewQuality').value;
 const factor=Number($('#exportSize').value);
 const size=exact?[source.width*factor,source.height*factor]:dimensions(source.width,source.height,maxEdge);
 if(exact){const limit=outputLimit(source.width,source.height,factor);if(limit){status.textContent=limit;return;}}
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
 if(!m.bitmap)throw Error('The engine did not return the preview');
 size[0]=m.bitmap.width;size[1]=m.bitmap.height;
 if(result.width!==size[0])result.width=size[0];
 if(result.height!==size[1])result.height=size[1];
 const ctx=result.getContext('2d');
 try{
  ctx.globalCompositeOperation='copy';
  ctx.drawImage(m.bitmap,0,0);
 }finally{ctx.globalCompositeOperation='source-over';m.bitmap.close();}
 displayGeneration++;lastRendered=rev;
 status.textContent=`${size[0]} × ${size[1]} px ${Math.round(performance.now()-start)} ms${m.warnings?.length?' · '+m.warnings.join(' / '):' · Preview'}`;
 if(exact&&!comparePath){finalRevision=rev;status.textContent+=' · Final pixels';}else{finalRevision=-1;status.textContent+=' · Draft: Check the final pixels before exporting';}
 renderListeners.forEach(fn=>fn(m));updateView();fit();outputInfo();
 
 }catch(e){try{bitmap?.close();}catch{}if(rev===revision&&e.name!=='AbortError'){recordFailure(e);status.textContent='Preview interrupted: '+e.message+' Use Retry or No effects.';}}
}

function previewSettings(){if(!comparePath)return settings;const copy=structuredClone(settings);let scope=copy;for(const id of comparePath.slice(0,-1)){scope=scope.nodes?.find(n=>n.id===id)?.settings;if(!scope)return settings;}const n=scope.nodes?.find(n=>n.id===comparePath.at(-1));if(n)n.enabled=false;return copy;}
function outputInfo(){
 if(!source)return;
 const f=+$('#exportSize').value,format=exportFormat.value;
 const limit=outputLimit(source.width,source.height,f);
 const label=format==='png'?'PNG RGBA':format==='jpg'?'JPG · white background':'SVG · up to 150,000 segments';
 const [,,pw,ph]=outputPage(settings,source.width*f,source.height*f);
 $('#outputInfo').textContent=(limit||`${pw} × ${ph} px`)+' '+label;
 maxButton.hidden=!limit;
 maxButton.disabled=exporting||!limit;
 maxButton.onclick=null;
 if(limit){
  const original=source,best=maximum(source.width,source.height);
  maxButton.textContent=`Export at maximum size · ${best.w} × ${best.h} px · ${format==='black'?'Black SVG':format.toUpperCase()}`;
  maxButton.onclick=()=>{
   if(original!==source||format!==exportFormat.value||f!==+$('#exportSize').value){outputInfo();return;}
   return exportImage(best);
  };
 }
}
async function installSource(bitmap,name,options={}){if(videoBusy&&!options.videoFrame){bitmap.close();throw Error('Wait or cancel the video rendering');}importVersion++;revision++;previewWorker?.cancel();releaseDraft();source?.close();source=bitmap;if(!options.demo&&document.body.classList.contains('opening-demo')){document.body.classList.remove('opening-demo');view='processed';updateView();}sourceTime=options.videoFrame?options.time:undefined;sourceName=options.videoFrame?name:name.replace(/\.[^.]+$/,'');const [w,h]=dimensions(source.width,source.height,1400);canvas.width=w;canvas.height=h;result.width=w;result.height=h;canvas.getContext('2d').drawImage(source,0,0,w,h);result.getContext('2d').clearRect(0,0,w,h);$('#fileInfo').textContent=`${name} · ${source.width} × ${source.height} px`+(options.svg?' · SVG rasterized for effects':'');fit();outputInfo();sourceListeners.forEach(fn=>fn(options));schedule();}
async function importFile(file){if(!file)return;if(videoBusy||videoTools?.isLoading()){status.textContent='Wait or cancel the video operation';return;}const version=++importVersion;if(file.type.startsWith('video/')||/\.(mp4|webm|mov|m4v)$/i.test(file.name)){try{await videoTools.load(file);}catch(e){status.textContent=e.message;}return;}const svg=file.type==='image/svg+xml'||file.name.toLowerCase().endsWith('.svg');if(!svg&&!['image/jpeg','image/png','image/webp'].includes(file.type)){status.textContent='Unsupported format. Use JPG, PNG, WebP or static SVG.';return;}if(file.size>100*1024*1024){status.textContent='Files over 100 MB: reduce the source.';return;}try{const bitmap=svg?await svgBitmap(file):await createImageBitmap(file);if(version!==importVersion){bitmap.close();return;}if(bitmap.width*bitmap.height>80000000){bitmap.close();throw Error('Source over 80 megapixels. Reduce the image.');}await installSource(bitmap,file.name,{svg});}catch(e){if(version===importVersion)status.textContent='Import: '+e.message;}}
$('#open').onclick=$('#drop').onclick=()=>$('#file').click();$('#file').onchange=e=>{importFile(e.target.files[0]);e.target.value='';};document.addEventListener('dragover',e=>{if(!e.dataTransfer?.types.includes('Files'))return;e.preventDefault();$('#stage').classList.add('dragging');});document.addEventListener('dragleave',e=>{if(!e.relatedTarget)$('#stage').classList.remove('dragging');});document.addEventListener('drop',e=>{if(!e.dataTransfer?.types.includes('Files'))return;e.preventDefault();$('#stage').classList.remove('dragging');importFile(e.dataTransfer.files[0]);});
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),10000);}
$('#exportSize').onchange=()=>{outputInfo();schedule();};
const exportFormat=document.createElement('select');exportFormat.ariaLabel='Export format';for(const [v,label]of [['png','PNG · transparency'],['jpg','JPG · 95% quality'],['svg','SVG · all colors'],['black','SVG · only black on transparent']])exportFormat.add(new Option(label,v));$('#export').before(exportFormat);$('#export').textContent='Export image →';exportFormat.onchange=outputInfo;
const maxButton=document.createElement('button');
maxButton.id='exportMaximum';
maxButton.hidden=true;
// The toolbar cancel action is outside the modal dialog.
const cancelInPanel=document.createElement('button');
cancelInPanel.id='cancelInPanel';
cancelInPanel.textContent='Cancel export';
cancelInPanel.hidden=true;
$('#outputInfo').after(maxButton,cancelInPanel);
let exportTask,exportController;
cancelInPanel.onclick=$('#cancelExport').onclick=()=>{
 exportController?.abort();
 exportTask?.cancel();
};
$('#export').onclick=()=>exportImage();
async function exportImage(proposal){
 if(!source||exporting||bulkBusy||videoBusy)return;
 const scale=+$('#exportSize').value;
 const {factor,w,h}=proposal??{factor:scale,w:source.width*scale,h:source.height*scale};
 if(!fits(w,h)){outputInfo();status.textContent=outputLimit(source.width,source.height,scale);return;}
 const snapshot=structuredClone(settings),name=sourceName,time=sourceTime,format=exportFormat.value,ext=['black','svg'].includes(format)?'svg':format;let bitmap;
 exportController=new AbortController();
 const {signal}=exportController;
 exporting=true;maxButton.disabled=true;$('#export').disabled=true;cancelInPanel.hidden=$('#cancelExport').hidden=false;$('#export').textContent='Export...';
 try{
 if(format==='png'&&finalRevision===revision&&result.width===w&&result.height===h){
  const blob=await new Promise(resolve=>result.toBlob(resolve,'image/png'));
  signal.throwIfAborted();
  if(!blob)throw Error('PNG not available');download(blob,name+'-nuska.png');status.textContent='Exported PNG · '+w+' × '+h+' px';return;
 }
 status.textContent='Calculation image to the final resolution...';bitmap=await createImageBitmap(source);
 signal.throwIfAborted();
 exportTask=new WorkerTask(makeWorker,180000);
 const m=await exportTask.run({id:0,kind:'export',format,time,bitmap,size:[w,h],ratio:factor,settings:snapshot},[bitmap]);bitmap=null;
 signal.throwIfAborted();
 if(!m.blob)throw Error('No file returned by the engine');
 const [,,ow,oh]=outputPage(snapshot,w,h);download(m.blob,name+'-nuska.'+ext);status.textContent=`${ext.toUpperCase()} exported · ${ow} × ${oh} px${m.warnings?.length?' · '+m.warnings.join(' / '):''}`;
 }catch(e){status.textContent=e.name==='AbortError'?'Export cancelled':'Export interrupted: '+e.message;}
 finally{try{bitmap?.close();}catch{}exportTask?.cancel();exportTask=null;exportController=null;exporting=false;outputInfo();$('#export').disabled=false;cancelInPanel.hidden=$('#cancelExport').hidden=true;$('#export').textContent='Export image →';}
};

const storageKey='dither-studio-presets-v4';let presets=[];try{presets=JSON.parse(localStorage.getItem(storageKey)??localStorage.getItem('dither-studio-presets-v3')??localStorage.getItem('dither-studio-presets-v1')??'[]');if(!Array.isArray(presets))presets=[];presets=presets.filter(p=>{try{validateSettings(p.settings);return typeof p.name==='string';}catch{return false;}});}catch{status.textContent='Preset Archives not available';}
function listPresets(){const select=$('#presets');select.replaceChildren(new Option('Select a preset',''));presets.forEach((p,i)=>select.add(new Option(p.name,String(i))));}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(presets));listPresets();status.textContent='Preset saved on the device';}catch{status.textContent='Can\'t save: Export JSON presets to store them.';}}
$('#presets').onchange=e=>{if(e.target.value==='')return;const preset=validateSettings(structuredClone(presets[+e.target.value].settings));if(editorMode==='stack'&&requiresNodes(preset)){status.textContent='This preset requires a Nodes project';return;}settings=preset;sync();schedule();};$('#savePreset').onclick=()=>{$('#presetName').value='';$('#presetDialog').showModal();};$('#presetDialog').addEventListener('close',()=>{if($('#presetDialog').returnValue!=='save')return;const name=$('#presetName').value.trim();if(!name)return;presets.push({name,settings:structuredClone(settings)});persist();});$('#deletePreset').onclick=()=>{if($('#presets').value==='')return;presets.splice(+$('#presets').value,1);persist();};$('#downloadPresets').onclick=()=>download(new Blob([JSON.stringify({version:4,presets},null,2)],{type:'application/json'}),'nuska-presets.json');$('#importPresets').onclick=()=>$('#presetFile').click();$('#presetFile').onchange=async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>24000000)throw Error('File too large');const doc=JSON.parse(await file.text());if(![1,3,4].includes(doc.version)||!Array.isArray(doc.presets)||doc.presets.length>100)throw Error('Non-valid preset format');const items=doc.presets.map(p=>{if(typeof p.name!=='string'||!p.name.trim()||p.name.length>60)throw Error('Name non-valid preset');return{name:p.name,settings:validateSettings(p.settings)};});presets.push(...items);persist();}catch(e){status.textContent='Import presets '+e.message;}finally{$('#presetFile').value='';}};
async function demo(){
 try{
  const response=await fetch('./examples/lilies.jpg');
  if(response.ok)return await createImageBitmap(await response.blob());
 }catch{/* Offline copies without the photograph use the built-in drawing. */}
 return fallbackDemo();
}
function fallbackDemo(){const c=document.createElement('canvas');c.width=1200;c.height=1400;const x=c.getContext('2d');x.fillStyle='#e3e5d7';x.fillRect(0,0,c.width,c.height);let g=x.createLinearGradient(0,0,1200,1000);g.addColorStop(0,'#eceee6');g.addColorStop(.4,'#b5beb2');g.addColorStop(1,'#172d28');x.fillStyle=g;x.fillRect(180,220,840,940);x.save();x.translate(600,670);for(let i=15;i>=0;i--){x.save();x.rotate(-.6+i*.045);const r=420-i*14;g=x.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#f3f3e3');g.addColorStop(.45,'#879d89');g.addColorStop(1,'#14221e');x.fillStyle=g;x.beginPath();x.ellipse(0,i*7,r,r*.56,0,0,Math.PI*2);x.fill();x.restore();}x.restore();x.fillStyle='#26342c';x.font='22px monospace';x.fillText('FORM / 001',80,110);x.fillText('STUDIES IN LIGHT AND PATTERN',80,1300);return createImageBitmap(c);}
initCreative();initAsciiUI({getSettings:()=>activePattern??settings,schedule,download,getName:()=>sourceName,isReady:()=>lastRendered===revision,status:message=>status.textContent=message,onSync:fn=>{asciiRefresh=fn;syncListeners.push(fn);},onRender:fn=>renderListeners.push(fn)});initLab({getSettings:()=>settings,getSource:()=>source,getName:()=>sourceName,setSettings:s=>{settings=validateSettings(structuredClone(s));sync();schedule();},schedule,install:installSource,download,status:message=>status.textContent=message,isReady:()=>lastRendered===revision,onEdit:fn=>editListeners.push(fn),onSync:fn=>syncListeners.push(fn),onSource:fn=>sourceListeners.push(fn)});organizeWorkspace();$('#exportSize').closest('label').before(Object.assign(document.createElement('label'),{className:'field',textContent:'Format'}));$('#exportSize').closest('label').previousElementSibling.append(exportFormat);initMasks({getSettings:()=>settings,sync,schedule,onSync:fn=>syncListeners.push(fn)});initBulk({getSettings:()=>settings,getPresets:()=>presets,download,isBusy:()=>exporting||bulkBusy||videoBusy||videoTools?.isLoading(),setBusy:value=>{bulkBusy=value;if(value){revision++;clearTimeout(previewTimer);previewWorker?.cancel();status.textContent='Batch running · preview paused';}else schedule();$('#export').disabled=value;}});videoTools=initVideo({getSource:()=>source,getName:()=>sourceName,getSettings:()=>settings,install:installSource,download,status:message=>status.textContent=message,onSource:fn=>sourceListeners.push(fn),isBusy:()=>exporting||bulkBusy||videoBusy,setBusy:value=>{videoBusy=value;for(const id of ['open','generate','openProject','openVideo','demoVideo','closeVideo'])$('#'+id).disabled=value;if(value){revision++;clearTimeout(previewTimer);previewWorker?.cancel();status.textContent='Video render · preview paused';}else schedule();$('#export').disabled=value;}});initStudio3({compareBlock:path=>{comparePath=path;schedulePreview();},getSettings:()=>settings,getSource:()=>source,getSourceTime:()=>sourceTime,getSourceName:()=>sourceName,onSource:fn=>sourceListeners.push(fn),onRender:fn=>renderListeners.push(fn),schedule,onSync:fn=>syncListeners.push(fn),setPattern:p=>activePattern=p,refreshAscii:()=>asciiRefresh()});sync();listPresets();updateView();document.body.classList.add('opening-demo');
const initialImport=importVersion;
demo().then(b=>{if(initialImport!==importVersion){b.close();return;}return installSource(b,'NUSKA demo',{demo:true});}).then(async()=>{const mode=await chooseMode('New project',()=>$('#openProject').click());if(mode)enterProject(mode);document.dispatchEvent(new Event('studio-ready'));}).catch(e=>status.textContent=e.message);

function initCreative(){
 const section=document.createElement('section');section.id='creative';
 section.innerHTML=`<div class="section-heading">SHAPES BY BRIGHTNESS</div><div id="bands"></div><div class="section-heading">EFFETTI IN SEQUENZA</div><p class="hint">Before or after the pattern. Order from top to bottom at each stage.</p><select id="effectType" aria-label="Type of effect"><option value="rgb">RGB separation</option><option value="glitch">Band shift</option><option value="scanlines">Scanlines</option><option value="grain">Grain</option><option value="glow">Glow</option><option value="invert">Inversion</option></select><button id="addEffect">+ Add</button><div id="effectStack"></div>`;
 document.querySelector('.right').append(section);
 for(let i=0;i<4;i++){const label=document.createElement('label');label.className='field band';label.textContent=['Shadows · 0–25%','Darks · 25–50%','Lights · 50–75%','Highlights · 75–100%'][i];const select=document.createElement('select');select.ariaLabel=label.textContent;for(const [value,name] of [['circle','Circle'],['diamond','Diamond'],['cross','Cross'],['square','Square'],['line','Line']])select.add(new Option(name,value));select.dataset.band=i;select.onchange=()=>{settings.bands[i]=select.value;schedule();};label.append(select);$('#bands').append(label);}
 $('#addEffect').onclick=()=>{if(settings.effects.length>=12)return;settings.effects.push({type:$('#effectType').value,amount:['edges','gradientmap','repeater'].includes($('#effectType').value)?100:40,enabled:true});syncCreative();schedule();};
 const recipes=document.createElement('select');recipes.id='recipes';recipes.ariaLabel='Creative recipes';recipes.add(new Option('Creative recipes...',''));for(const [key,name]of [['engraving','Engraving'],['acid','Acid print'],['signal','Disturbed signal'],['symbols','Geometrics'],['orbit','Light waves'],['xerox','Photocopy on paper'],['riso','Risograph'],['glasslab','Glass and light'],['blueprint','Cyanotype']])recipes.add(new Option(name,key));$('#algorithmHint').after(recipes);recipes.onchange=()=>{if(!recipes.value)return;const common={...structuredClone(defaults),dot:2};const recipesMap={xerox:{algorithm:'none',contrast:5,effects:[{type:'toner',amount:65,enabled:true},{type:'paper',amount:50,enabled:true}]},riso:{algorithm:'halftone',dot:2,cell:6,effects:[{type:'riso',amount:65,enabled:true},{type:'paper',amount:40,enabled:true}]},glasslab:{algorithm:'none',contrast:0,effects:[{type:'glass',amount:60,enabled:true},{type:'glow',amount:40,enabled:true,opacity:45}]},blueprint:{algorithm:'none',contrast:0,effects:[{type:'cyanotype',amount:50,enabled:true},{type:'paper',amount:45,enabled:true}]},engraving:{algorithm:'crosshatch',angle:35,cell:12,contrast:30},acid:{algorithm:'diamond',cell:10,palette:['#182319','#d4f784'],effects:[{type:'grain',amount:15,enabled:true}]},signal:{algorithm:'bayer',effects:[{type:'glitch',amount:50,enabled:true},{type:'rgb',amount:45,enabled:true},{type:'scanlines',amount:40,enabled:true}]},symbols:{algorithm:'shapes',cell:18,shapeSize:110},orbit:{algorithm:'wave',cell:12,wave:6,palette:['#101723','#9be4ed'],effects:[{type:'glow',amount:55,enabled:true}]}};settings=validateSettings({...common,...recipesMap[recipes.value]});sync();schedule();};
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
