import {layouts,cellsFor} from './layouts.js';
import {localPicker} from './local-fonts.js';
import {googleFamilies,neededFonts,prepareFonts} from './google-fonts.js';
import {initCanvasEdge} from './canvas-edge.js?v=4.3.0';
import {validateSettings} from './engine.js?v=4.3.0';
import {paletteControls,sourceColors} from './palette-tools.js?v=4.3.0';
import {initRandomizer} from './randomizer.js?v=4.3.0';
import {filmFields,filmProfiles,filmParams} from './film-grain.js?v=4.3.0';
import {editorMode} from './project-mode.js?v=4.3.0';
import {specs} from './composition.js?v=4.3.0';
import {nodeCategories,nodeCategory,isTemporal} from './node-categories.js?v=4.3.0';
import {ensureGraph,connect,insertNode,removeNode,isChain,rewireChain,maskId,ports} from './graph.js?v=4.3.0';
import {makeGroup,cloneBlock,groupRange,parseGroup,importGroup,serializeGroup} from './stack-model.js?v=4.3.0';
import {migrateFlow,makePattern,makeAdjustment,nodeBase,newId,adjustmentSpecs} from './flow.js?v=4.3.0';
import {effectCatalog,blendModes} from './materials.js?v=4.3.0';
import {studioSpecs} from './experimental.js?v=4.3.0';
import {advancedControls} from './advanced-ui.js?v=4.3.0';
import {animationControls} from './experimental-ui.js?v=4.3.0';
import {editMask,maskSelector} from './mask-ui.js?v=4.3.0';
import {stopFieldEditor} from './field-editor.js?v=4.3.0';
const $=s=>document.querySelector(s);
const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text)x.textContent=text;return x;};
const btn=(text,fn,title=text)=>{const b=el('button','',text);b.type='button';b.onclick=fn;b.title=title;b.ariaLabel=title;return b;};
const icon=(text,fn,title)=>{const b=btn(text,fn,title);b.className='icon-button';const paths={
 // NUSKA RC3 · tracciati disegnati per la griglia 24 × 24 di NUSKA.
 '◧':'M5 4H19Q21 4 21 6V18Q21 20 19 20H5Q3 20 3 18V6Q3 4 5 4Z M10 4V20 M6.5 9V15',
 '◨':'M5 4H19Q21 4 21 6V18Q21 20 19 20H5Q3 20 3 18V6Q3 4 5 4Z M14 4V20 M17.5 9V15',
 '›':'M5 6L11 12L5 18 M17 5V19',
 '‹':'M19 6L13 12L19 18 M7 5V19',
 '↶':'M9 4L4 9L9 14 M4 9H13Q20 9 20 16V19',
 '↷':'M15 4L20 9L15 14 M20 9H11Q4 9 4 16V19',
 '⧉':'M8 9Q8 7 10 7H19Q21 7 21 9V19Q21 21 19 21H10Q8 21 8 19Z M4 16V5Q4 3 6 3H15 M12 14H17 M14.5 11.5V16.5',
 '×':'M4 6H20 M9 6V3H15V6 M6 6L7 20H17L18 6 M10 10V16 M14 10V16',
 '↑':'M6 4H18 M6.5 13L12 7.5L17.5 13 M12 8V21',
 '↓':'M6 20H18 M6.5 11L12 16.5L17.5 11 M12 16V3',
 '▧':'M4 4H20V20H4Z M4 16L9 11L14 16 M12 14L15 11L20 16 M13 8A1.5 1.5 0 1 0 16 8A1.5 1.5 0 1 0 13 8Z',
 '◇':'M3 7V5H10L12 8H21V19H3Z M3 11H21',
 '⚄':'M3 7H6C11 7 12 17 17 17H21 M18 14L21 17L18 20 M3 17H6Q8 17 10 14 M14 9Q15 7 18 7H21 M18 4L21 7L18 10'};
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',paths[text]||paths['◇']);svg.append(p);b.replaceChildren(svg);return b;};
const mainControls={reededGlass:['Plate position %','Plate width %','Row angle','Row pitch %','Refraction %','Doubling %','Reflections %','Irregularity %','Dispersion %','Softness %','Plate edges %'],neonSplit:['Neon profile','Color A','Color B','Direction °','Separation %','Contour thickness %','Edge threshold','Glow intensity %','Halo radius %','Base darkness %'],acidGradient:['Shadows','Midtones','Highlights','Midtone position %','Field weight %','Field direction °','Map contrast','Original detail %'],gridSplit:['Columns','Rows','Scheme','X offset %','Y offset %','Gap %','Gap finish','Gap color'],crt:['CRT profile','CRT geometry','Curve','Edge wear','Light diffusion','Phosphor mask (Diffuse)'],risoPlates:['Plate view','Paper color','Shadow ink','Warm ink','Midtone ink','Ink texture','Ink grain','Misregistration %'],fadedToner:['Paper color','Toner color','Toner wear','Toner grain','Patch scale %'],scanSmear:['Drag %','Diffusion','Band center %','Scan profile'],paperSurface:['Paper profile','Surface scale %','Paper relief','Distortion %'],vellum:['Haze','Print contact','Sheet tint','Diffusion %'],textureSoft:['Maximum radius %','Surface scale %','Map contrast'],jpegGlitch:['JPEG encoding quality','Altered bytes','Seed'],composite:['Signal profile','Standard','Color bandwidth loss','Luma/chroma crosstalk'],fmSignal:['Carrier cycles','FM Deviation','Color'],trackingRoll:['Tear position %','Tear shift %','Vertical flow %'],filmTransport:['Frame instability','Dust','Vertical scratches'],filmColor:['Response','Contrast curve','Lifted blacks','Highlight warmth'],barrelBlur:['Blur %','Sharp center %','Color dispersion'],edgeWarp:['Shift %','Edge scale %','Direction'],thermalPrint:['Print profile','Print threshold','Ink expansion','Head wear'],scaleXY:['Scale X %','Scale Y %'],skew:['Inclination °','Axis'],lensWarp:['Bulge','Radius (% of short edge)'],waveWarp:['Amplitude %','Cycle','Axis'],displace:['Shift X %','Shift Y %'],halation:['Halo profile','Highlight threshold','Radius %','Warmth'],selectiveGlow:['Highlight threshold','Radius %','Energy'],automata:['Cells on the long side','Generations','Rule'],reaction:['Iterations','Simulation resolution','Colors'],kaleido:['Sectors','Rotation °','Zoom']};
const colorMixEffects=['lut','gradientmap','duotone','invert'];
const intensityHelp={selectiveGlow:'The intensity adjusts the energy emitted by the selected lights.',jpegDamage:'The intensity increases quantization, color loss and block damage. DCT simulation: does not change a JPEG file.',radialFringe:'The intensity controls the distance between the red and blue channels.',
 automata:'Adjust generations: the new cells inherit the colors of the neighboring cells.',
 reaction:'Regular evolution, refraction and light variation of the organic field.',
 sorting:'Adjusts the length of the pixel strokes ordered.',
 displace:'Adjusts the distance of the move.',stretch:'Adjust stretching and extension of the band.',
 analogError:'Regular synchronism loss, chromatic separation and disorders.',
 acidGradient:'Mix the color reappearance with the original. At zero, the field weight turns off the directional component.',
 gridSplit:'Mix the grid with the starting image. X and Y adjust the discard in cell fractions.',
 damagedVHS:'Adjust instability, drooling and wear of the tape.',tvStatic:'Adjusts the amplitude of the signal disorder.',
 stained:'Adjusts the size of the tiles and the escapes.',stitch:'Weaving rule, points and chromatic simplification.',
 lumamesh:'Relief and inclination of the structure.',relief:'Adjusts the depth of the relief.',
 crt:'Curve, row and phosphorus rule.',kaleido:'Adjust sectors and zoom of the repetition.',
 repeater:'Rule number of copies, scale, rotation and distance.',
 edges:'Adjusts the sensitivity of the contours.',rotting:'Adjusts the amount and severity of the deterioration.',
 slitscan:'Adjusts the time gap between the bands.',feedback:'Persistence and transformation rule between frames.',
 flow:'Adjust displacement and persistence of deformation.',motion:'Rule threshold and response to movement.',
 echo:'Adjust the duration and persistence of the skis.',noiseFx:'Adjusts the width of pixel perturbation.'
};
const blendNames={normal:'Normal',multiply:'Multiply',screen:'Screen',overlay:'Overlay','soft-light':'Soft light',difference:'Difference'};
const blendOptions=blendModes.map(mode=>[mode,blendNames[mode]]);
const patternNames={bayer2:'Bayer 2 × 2',bayer4:'Bayer 4 × 4',bayer16:'Bayer 16 × 16',threshold:'Hard threshold',hex:'Hexagonal cells',modulationX:'Modulation X',modulationY:'Modulation Y',cmyk:'CMYK screen',bayer:'Bayer',floyd:'Floyd–Steinberg',atkinson:'Atkinson',ordered:'Ordered Dither',random:'Random',halftone:'Halftone',ascii:'ASCII / symbols',none:'Continuous tone',lines:'Lines',crosshatch:'Crosshatch',diamond:'Diamonds',rings:'Rings',wave:'Waves',shapes:'Shapes by brightness',jarvis:'Jarvis',stucki:'Stucki',burkes:'Burkes',sierra:'Sierra','sierra-lite':'Sierra Lite'};
const labels={brightness:'Brightness',contrast:'Contrast',black:'Black',shadows:'Shadows',midtones:'Midtones',highlights:'Highlights',white:'White',saturation:'Saturation',red:'Red / Cyan',green:'Green / Magenta',blue:'Blue / Yellow',exposure:'Exposure',gamma:'Gamma'};
export function initStudio3(api){
 document.body.classList.add('stack-workspace','studio3');const left=$('.left'),right=$('.right');
 const parking=el('div');parking.hidden=true;document.body.append(parking);
 const panels=Object.fromEntries(['source','pattern','color','effects','output'].map(k=>[k,$('#panel-'+k)]));parking.append(...Object.values(panels));
 const tabs=$('.studio-tabs');parking.append(tabs);left.replaceChildren();right.replaceChildren();
 const ascii=$('#asciiPanel');parking.append(ascii);
 const stack=el('section');stack.id='studioStack';const stackList=el('div');stackList.id='studioStackList';
 const stackHead=el('div','panel-heading');stackHead.append(el('h2','','Stack'));
 const add=btn('+ Effect',()=>openLibrary(),'Add effect');add.className='add-node';
 const stackMenu=el('details','edge-stack-menu'),stackMenuLabel=el('summary','','···');stackMenuLabel.setAttribute('aria-label','Actions Stack');stackMenuLabel.title='Actions Stack';
 const groupTools=el('div','stack-group-tools edge-local-pop');stackMenu.append(stackMenuLabel,groupTools);
 groupTools.addEventListener('click',e=>{if(e.target.closest('button'))stackMenu.open=false;});
 stackHead.append(add,stackMenu);stack.append(stackHead,stackList);
 const nav=el('nav','workflow-nav');nav.ariaLabel='Tools';left.append(nav,stack);
 const title=el('h2','','Inspector'),head=el('div','panel-heading');head.append(title,icon('›',()=>toggleInspector(),'Close Inspector'));
 const eye=btn('',()=>{},'Hold to bypass this block in preview · Space or Enter');
 eye.className='preview-eye';eye.hidden=true;eye.setAttribute('aria-pressed','false');
 eye.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M3 3L21 21"/></svg>';
 head.append(eye);
 let hold=null;
 function startHold(token){
  if(hold!==null||eye.disabled||eye.hidden)return;
  hold=token;eye.setAttribute('aria-pressed','true');api.compareBlock([...groupPath,selected]);
 }
 function stopHold(){
  if(hold===null)return;
  hold=null;eye.setAttribute('aria-pressed','false');api.compareBlock(null);
 }
 eye.onpointerdown=e=>{
  if(e.button!==0||hold!==null)return;
  eye.setPointerCapture(e.pointerId);startHold(e.pointerId);
 };
 eye.onpointerup=eye.onpointercancel=eye.onlostpointercapture=e=>{if(hold===e.pointerId)stopHold();};
 eye.onkeydown=e=>{
  if(e.key==='Escape')stopHold();
  if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)startHold(e.key);}
 };
 eye.onkeyup=e=>{if(hold===e.key)stopHold();};
 eye.onblur=stopHold;
 window.addEventListener('blur',stopHold);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopHold();});
 const content=el('section');content.id='inspectorContent';right.append(head,content);
 const dialog=el('dialog','studio-drawer'),dialogTitle=el('h2'),dialogBody=el('div');dialog.append(btn('Close ×',()=>dialog.close()),dialogTitle,dialogBody);document.body.append(dialog);let hosted=null;
 dialog.addEventListener('close',()=>{if(hosted){parking.append(hosted);hosted.hidden=true;hosted=null;}});
 function openPanel(key,label){if(dialog.open){dialog.close();if(hosted){parking.append(hosted);hosted.hidden=true;hosted=null;}}hosted=panels[key];hosted.hidden=false;dialogTitle.textContent=label;dialogBody.replaceChildren(hosted);dialog.showModal();}
 panels.presets=el('section');parking.append(panels.presets);
 for(const id of ['presets','savePreset','deletePreset','downloadPresets','importPresets','saveProject','openProject','recipes'])panels.presets.append($('#'+id));
 for(const [id,type] of [['addText','text'],['addShape','shape']])$('#'+id).onclick=()=>{dialog.close();addEntry('comp:'+type);};
 const shared=el('details'),summary=el('summary','','Shared Masks');shared.append(summary,$('#maskLibrary'));panels.source.append(shared);
 nav.append(icon('▧',()=>openPanel('source','Media'),'Media'),icon('◇',()=>openPanel('presets','Presets and projects'),'Presets and projects'),icon('↶',()=>$('#undo').click(),'Undo'),icon('↷',()=>$('#redo').click(),'Redo'));
 const exportButton=$('#export');exportButton.before(btn('Export',()=>openPanel('output','Export'),'Export'));panels.output.append(exportButton);$('#tab-output').onclick=()=>openPanel('output','Export');
 const switches=el('div','panel-switch');const stackToggle=icon('◧',()=>toggleStack(),'Show / hide stack'),inspectorToggle=icon('◨',()=>toggleInspector(),'Show / hide Inspector');switches.append(stackToggle,inspectorToggle);$('.header-actions').prepend(switches);
 const compact=()=>matchMedia('(max-width:1000px)').matches;
 const phone=()=>matchMedia('(max-width:780px)').matches;
 const movePanel=key=>{const b=document.body;b.classList.remove('edge-focus');b.dataset.edgePanel=b.dataset.edgePanel===key?'':key;updateToggles();};
 function updateToggles(){if(phone()){const panel=document.body.dataset.edgePanel;stackToggle.setAttribute('aria-pressed',String(panel==='stack'));inspectorToggle.setAttribute('aria-pressed',String(panel==='inspect'));return;}const inspecting=document.body.classList.contains('compact-inspector');stackToggle.setAttribute('aria-pressed',!document.body.classList.contains('stack-collapsed')&&(!compact()||!inspecting));inspectorToggle.setAttribute('aria-pressed',!right.hidden&&(!compact()||inspecting));}
 function toggleStack(){if(phone()){movePanel('stack');return;}document.body.classList.remove('edge-focus');if(compact()&&document.body.classList.contains('compact-inspector'))document.body.classList.remove('stack-collapsed');else document.body.classList.toggle('stack-collapsed');document.body.classList.remove('compact-inspector');updateToggles();}
 function toggleInspector(){if(phone()){right.hidden=false;movePanel('inspect');return;}document.body.classList.remove('edge-focus');if(compact()&&!document.body.classList.contains('compact-inspector'))right.hidden=false;else right.hidden=!right.hidden;document.body.classList.toggle('compact-inspector',!right.hidden);updateToggles();}
 matchMedia('(max-width:1000px)').addEventListener('change',updateToggles);
 matchMedia('(max-width:780px)').addEventListener('change',updateToggles);
 function reveal(){right.hidden=false;if(phone()){document.body.dataset.edgePanel='inspect';updateToggles();return;}document.body.classList.add('compact-inspector');updateToggles();}
 const batch=el('section');batch.id='batchWorkspace';batch.hidden=true;$('.workspace').before(batch);const bulk=$('#bulkAction');bulk.open=true;batch.append(btn('← Canvas',()=>setMode('canvas')),el('h2','','Batch'),bulk);
 for(const b of [...$('.header-actions').children])if(b.textContent==='Bulk action')b.remove();
 const modes=el('div','workspace-modes');$('.toolbar').prepend(modes);let mode='image';

 const timeline=$('.video-timeline');
 panels.video=$('.video-source');
 parking.append(panels.video);
 timeline.querySelector('.row').append($('#closeVideo'));
 $('#closeVideo').textContent='Close video & keep frame';
 $('#videoInfo').textContent='Import a clip or animate the current image. Export from the timeline.';
 $('#animateImage').textContent='Animate current image · 6 s';
 const mediaState=el('span','media-state');
 function setMode(key){
   const inBatch=key==='batch';
   mode=key;
   if(inBatch)bulk.dispatchEvent(new Event('toggle'));
   $('.workspace').hidden=inBatch;
   batch.hidden=!inBatch;
   batchButton.textContent=inBatch?'Back to canvas':'Batch';
   batchButton.ariaLabel=batchButton.title=batchButton.textContent;
   mediaState.textContent=inBatch?'Batch':timeline.hidden?'':'Video timeline';
   mediaState.hidden=!mediaState.textContent;
   if(inBatch)$('.workspace').dispatchEvent(new Event('edge-mode'));
 }
 const batchButton=btn('Batch',()=>setMode(mode==='batch'?'canvas':'batch'));
 modes.append(btn('Video & Animation',()=>{
   if(mode==='batch')setMode('canvas');
   openPanel('video','Video & Animation');
 }),batchButton);
 new MutationObserver(()=>{
   if(!timeline.hidden&&hosted===panels.video){
     dialog.close();
     if(matchMedia('(max-width:780px)').matches)document.body.removeAttribute('data-edge-panel');
   }
   if(mode!=='batch'||!timeline.hidden)setMode('canvas');
 }).observe(timeline,{attributes:true,attributeFilter:['hidden']});
 $('#generate').addEventListener('click',()=>{if(hosted===panels.source)dialog.close();});
 const paletteDialog=el('dialog','palette-extract');
 document.body.append(paletteDialog);
 const feedback=el('div','palette-feedback');
 feedback.setAttribute('role','status');feedback.hidden=true;left.append(feedback);
 let dismiss;
 api.onSync(()=>feedback.hidden=true);

 $('#extractPalette').onclick=()=>extractPalette(4);
 function extractPalette(initial){
   if(dialog.open)dialog.close();
   feedback.hidden=true;
   const nodes=state().nodes;
   const targets=nodes.filter(n=>n.kind==='pattern'&&!['none','cmyk'].includes(n.settings.algorithm));
   const picker=el('select');picker.ariaLabel='Apply to';
   picker.add(new Option('Choose a pattern…',''));
   for(const n of targets)picker.add(new Option(String(nodes.indexOf(n)+1).padStart(2,'0')+' · '+name(n),n.id));
   picker.value=targets.some(n=>n.id===selected)?selected:'';
   const preview=el('div','color-preview'),info=el('p'),choices=el('div','color-count');
   const cancel=btn('Cancel',()=>paletteDialog.close());
   let colors=[];
   const apply=btn('Apply',()=>{
     const target=state().nodes.find(n=>n.id===picker.value);
     if(!target||!targets.some(n=>n.id===target.id)||colors.length<2)return;
     target.settings.palette=colors.slice();target.settings.mode='palette';
     selected=target.id;rangeAnchor=null;change(true);paletteDialog.close();
     clearTimeout(dismiss);
     feedback.textContent=colors.length+' colors applied to '+picker.selectedOptions[0].text;
     feedback.hidden=false;dismiss=setTimeout(()=>feedback.hidden=true,4500);
   });
   apply.className='palette-apply';
   function update(){
     const target=targets.find(n=>n.id===picker.value);
     apply.disabled=!target||colors.length<2;
     apply.textContent=target?'Apply to '+name(target):'Apply palette';
     apply.ariaLabel=apply.title=apply.textContent;
     info.textContent=target?'Replace the current colors with a custom palette.':'Choose a destination in this stack.';
   }
   picker.onchange=update;
   function show(count){
     colors=[];preview.replaceChildren();
     for(const b of choices.children)b.setAttribute('aria-pressed',+b.textContent===count);
     try{
       colors=sourceColors(api.getSource(),count);
       if(colors.length<2)throw Error('At least two distinct colors are needed.');
       for(const color of colors){const chip=el('span');chip.style.background=color;chip.title=color;preview.append(chip);}
     }catch(e){preview.textContent=e.message;}
     update();
   }
   for(const count of [4,8])choices.append(btn(String(count),()=>show(count)));
   paletteDialog.replaceChildren(el('h2','','Extract palette'),el('p','',api.getSourceName()+' · before effects'),choices,preview);
   if(targets.length)paletteDialog.append(el('small','','APPLY TO'),picker,info,apply);
   else paletteDialog.append(el('p','','No compatible pattern in this stack. Add one, then extract again.'),btn('Add pattern…',()=>{paletteDialog.close();category='pattern';openLibrary();}));
   paletteDialog.append(cancel);show(initial);paletteDialog.showModal();
 }
 $('.brand small').textContent='4.3.0';$('h1').textContent='Studio';$('.pipeline-note')?.remove();$('footer').hidden=true;
 let selected=null,nodeView=null,groupPath=[],rangeAnchor=null;
 const breadcrumb=el('div','stack-breadcrumb');stackHead.after(breadcrumb);
 groupTools.append(btn('Insert at start',()=>openLibrary({after:'source'})),btn('+ Group',()=>{const s=state(),n=makeGroup();insertNode(s,n,selected||s.graph.output);selected=n.id;change(true);}),btn('Group selection',()=>{const s=state(),a=s.nodes.findIndex(n=>n.id===(rangeAnchor||selected)),b=s.nodes.findIndex(n=>n.id===selected);if(a<0||b<0)return;selected=groupRange(s,a,b).id;rangeAnchor=null;change(true);}),btn('Import group',()=>groupFile.click()));
 const groupFile=el('input');groupFile.type='file';groupFile.accept='.json';groupFile.hidden=true;stack.append(groupFile);groupFile.onchange=async()=>{try{const f=groupFile.files[0];if(!f)return;if(f.size>24000000)throw Error('Preset over 24 MB');const s=state(),n=importGroup(await f.text(),api.getSettings());insertNode(s,n,selected||s.graph.output);selected=n.id;change(true);}catch(e){$('#status').textContent=e.message;}finally{groupFile.value='';}};
 const initial=api.getSettings();if(!initial.nodes){initial.nodes=[makePattern(initial.algorithm)];initial.nodes[0].settings.dot=1;initial.flowVersion=3;initial.effects=[];initial.retinoMaskRef=null;}
 const state=()=>{const root=migrateFlow(api.getSettings());ensureGraph(root);let s=root;for(let i=0;i<groupPath.length;i++){const n=s.nodes.find(n=>n.id===groupPath[i]&&n.kind==='group');if(!n){groupPath=groupPath.slice(0,i);break;}s=n.settings;s.masks=root.masks;ensureGraph(s);}return s;};selected=state().nodes[0]?.id??null;let checkpoint=structuredClone(api.getSettings());
 const randomize=icon('⚄',initRandomizer({renderSettings:draft=>{if(!groupPath.length)return draft;const root=structuredClone(api.getSettings());let scope=root;for(const id of groupPath.slice(0,-1))scope=scope.nodes.find(n=>n.id===id).settings;scope.nodes.find(n=>n.id===groupPath.at(-1)).settings=draft;return root;},state,source:api.getSource,anchor:()=>selected,commit:(draft,id)=>{
  const current=state();current.nodes=draft.nodes;current.graph=draft.graph;selected=id;change(true);
 }}),'Randomize');groupTools.append(randomize);randomize.textContent='Randomize';randomize.hidden=editorMode!=='stack';
 const name=n=>n.name||(n.kind==='group'?(n.layer?'Layer':'Group'):n.kind==='composition'?specs[n.type].name:n.kind==='mix'?'Mixed':n.kind==='pattern'?(n.settings.algorithm==='none'?'Continuous tone':patternNames[n.settings.algorithm]):n.kind==='adjustment'?adjustmentSpecs[n.type].name:effectCatalog[n.effect.type].name);
 function change(redraw=false){try{validateSettings(api.getSettings());checkpoint=structuredClone(api.getSettings());}catch(e){const root=api.getSettings();for(const key of Object.keys(root))delete root[key];Object.assign(root,structuredClone(checkpoint));draw();$('#status').textContent=e.message;return;}api.schedule();if(redraw)draw();else document.dispatchEvent(new Event('studio-graph-changed'));}
 function editBlockName(n){
  if(!n||head.querySelector('.inline-name'))return;
  if(selected!==n.id)pick(n.id);
  const input=el('input','inline-name');
  input.type='text';input.maxLength=80;input.value=name(n);input.ariaLabel='Block name';
  title.hidden=true;title.after(input);
  let done=false;
  function finish(save){
   if(done)return;
   done=true;input.remove();title.hidden=false;
   if(save&&input.value!==name(n)){n.name=input.value.trim()||undefined;change(true);}
   title.focus({preventScroll:true});
  }
  input.onkeydown=e=>{
   e.stopPropagation();
   if(!e.isComposing&&['Enter','Escape'].includes(e.key)){e.preventDefault();finish(e.key==='Enter');}
  };
  input.onblur=()=>finish(true);
  input.focus();input.select();
 }
 title.ondblclick=()=>editBlockName(state().nodes.find(n=>n.id===selected));
 title.onkeydown=e=>{if(['Enter','F2'].includes(e.key)){e.preventDefault();title.ondblclick();}};
 function pick(id,extend=false){stopFieldEditor();rangeAnchor=extend?(rangeAnchor||selected):null;selected=id;if(id)reveal();draw();}
 function draw(){
  title.tabIndex=-1;title.removeAttribute('title');
  stopHold();eye.hidden=true;stopFieldEditor(false);const s=state();parking.append(ascii);api.setPattern(null);content.replaceChildren();stackList.replaceChildren();
  breadcrumb.hidden=!groupPath.length;breadcrumb.replaceChildren(btn(groupPath.length?'← Main Stack':'Main Stack',()=>{groupPath=[];selected=null;draw();}));
  breadcrumb.toggleAttribute('data-nested',groupPath.length>1);
  if(groupPath.length)breadcrumb.append(btn('← Higher Level',()=>{selected=groupPath.pop();draw();}),el('small','',groupPath.reduce(({scope,path},id)=>{const group=scope.nodes.find(x=>x.id===id);return {scope:group.settings,path:[...path,name(group)]};},{scope:api.getSettings(),path:[]}).path.join(' / ')));
  if(selected&&selected!=='source'&&!s.nodes.some(n=>n.id===selected))selected=null;
  s.nodes.forEach((n,i)=>{
   const row=el('div','stack-row');row.classList.toggle('selected',selected===n.id);row.classList.toggle('disabled-node',!n.enabled);row.draggable=true;row.dataset.id=n.id;
   const toggle=el('input','node-toggle');toggle.type='checkbox';toggle.setAttribute('role','switch');toggle.checked=n.enabled;toggle.ariaLabel='Enable '+name(n);toggle.onchange=()=>{if(toggle.checked&&n.kind==='effect'&&studioSpecs[n.effect.type]?.temporal&&s.nodes.filter(x=>x.enabled&&x.kind==='effect'&&studioSpecs[x.effect.type]?.temporal).length>=4){toggle.checked=false;$('#status').textContent='Maximum four active time effects.';return;}n.enabled=toggle.checked;row.classList.toggle('disabled-node',!n.enabled);change();};
   const choose=btn(name(n),e=>pick(n.id,e.shiftKey));choose.ondblclick=()=>{if(n.kind==='group'){groupPath.push(n.id);selected=null;rangeAnchor=null;draw();}};
   if(rangeAnchor){const a=s.nodes.findIndex(n=>n.id===rangeAnchor),b=s.nodes.findIndex(n=>n.id===selected);row.classList.toggle('range-selected',i>=Math.min(a,b)&&i<=Math.max(a,b));}choose.setAttribute('aria-pressed',selected===n.id);const badge=el('small','',n.maskRef||n.effect?.maskRef?'Mask':n.kind==='group'?(n.layer?'Layer':'Group')+' · '+n.settings.nodes.length:n.kind==='pattern'?'Pattern':n.kind==='adjustment'?'Adjustment':n.kind==='mix'?'Mixed':n.kind==='composition'?(specs[n.type].inputs?'Composition':'Source'):studioSpecs[n.effect.type]?.temporal?'Temporal':'Effect');
   const menu=el('details','edge-stack-row-menu'),trigger=el('summary','','···');trigger.setAttribute('aria-label','Actions: '+name(n));trigger.title='Block actions';
   const actions=el('div','stack-actions edge-local-pop');menu.append(trigger,actions);actions.addEventListener('click',e=>{if(e.target.closest('button'))menu.open=false;});
   const renameAction=btn('Rename',()=>editBlockName(n));renameAction.className='rename-action';actions.append(renameAction);
   for(const [glyph,label,fn,disabled]of [['↑','Move up',()=>move(i,i-1),i===0],['↓','Move down',()=>move(i,i+1),i===s.nodes.length-1],['⧉','Duplicate',()=>{const chain=isChain(s),copy=cloneBlock(n);s.nodes.splice(i+1,0,copy);s.graph.inputs[copy.id]={...s.graph.inputs[n.id]};if(chain)rewireChain(s);const p=s.graph.positions[n.id];if(p)s.graph.positions[copy.id]={x:Math.min(12000,p.x+36),y:Math.min(12000,p.y+220)};selected=copy.id;change(true);},s.nodes.length>=32||(n.enabled&&n.kind==='effect'&&studioSpecs[n.effect.type]?.temporal&&s.nodes.filter(x=>x.enabled&&x.kind==='effect'&&studioSpecs[x.effect.type]?.temporal).length>=4)],['×','Delete',()=>{removeNode(s,n.id);change(true);},false]]){const b=icon(glyph,fn,label);b.disabled=disabled;actions.append(b);}
   choose.oncontextmenu=e=>{
    e.preventDefault();
    stackList.querySelectorAll('.edge-stack-row-menu[open]').forEach(other=>other.open=false);
    menu.open=true;renameAction.focus({preventScroll:true});
   };
   actions.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();menu.open=false;choose.focus();}});
   row.ondragstart=e=>{e.dataTransfer.setData('text/plain',n.id);e.dataTransfer.effectAllowed='move';};row.ondragover=e=>e.preventDefault();row.ondrop=e=>{e.preventDefault();const from=s.nodes.findIndex(x=>x.id===e.dataTransfer.getData('text/plain'));if(from>=0)move(from,i);};
   row.dataset.category=nodeCategory(n);choose.classList.add('category-title');if(isTemporal(n))badge.textContent='Temporal';choose.title=badge.textContent?name(n)+' · '+badge.textContent:name(n);row.append(toggle,choose,badge,menu);const links=el('small','stack-inputs');links.textContent=Object.entries(s.graph.inputs[n.id]).filter(([,v])=>v).map(([k,v])=>`${k==='mask'?'M':k.toUpperCase()}: ${refName(v)}`).join(' · ');stackList.append(row);const insert=btn('＋',()=>openLibrary({after:n.id}),'Enter after '+name(n));insert.className='stack-insert';stackList.append(insert);
  });
  const outputField=el('label','field','Output'),outputSelect=el('select');outputSelect.ariaLabel='Output node';outputSelect.add(new Option('Unplugged · transparent',''));outputSelect.add(new Option('Source','source'));for(const n of s.nodes)outputSelect.add(new Option(name(n),n.id));outputSelect.value=s.graph.output||'';outputSelect.onchange=()=>{connect(s,'output','a',outputSelect.value||null);change(true);};outputField.append(outputSelect);if(editorMode==='nodes')stackList.append(outputField);
  if(!isChain(s))stackList.append(el('p','hint','Branching graph. Reordering the list does not change connections.'));
  if(!s.nodes.length&&selected!=='source'){stackList.append(el('p','hint','Add an effect to start.'));title.textContent='Inspector';content.append(el('p','hint','Select a stack block.'));document.dispatchEvent(new Event('studio-graph-changed'));return;}
  if(selected==='source'){title.textContent='Image / Video';const thumb=el('canvas','source-inspector');thumb.width=240;thumb.height=160;const source=api.getSource();if(source){const scale=Math.min(240/source.width,160/source.height);thumb.getContext('2d').drawImage(source,(240-source.width*scale)/2,(160-source.height*scale)/2,source.width*scale,source.height*scale);}content.append(thumb,el('p','hint',api.getSourceName()),btn('Replace image / video',()=>$('#file').click()));document.dispatchEvent(new Event('studio-graph-changed'));return;}const n=s.nodes.find(n=>n.id===selected);if(!n){title.textContent='Inspector';content.append(el('p','hint','Select a block. Shift + click select a range to group. Double click opens a group.'));document.dispatchEvent(new Event('studio-graph-changed'));return;}title.textContent=name(n);
  title.tabIndex=0;title.title='Double-click or press F2 to rename';
  const rename=el('input');rename.type='text';rename.maxLength=80;rename.value=name(n);rename.ariaLabel='Block name';rename.onchange=()=>{n.name=rename.value.trim()||undefined;change(true);};content.append(rename);
  eye.hidden=false;eye.disabled=!n.enabled;
  if(n.kind==='group'){content.append(btn('Edit content',()=>{groupPath.push(n.id);selected=null;rangeAnchor=null;draw();}),el('p','hint',n.layer?'The internal effects only act on this level. The external effects act on the composition.':'The internal blocks are applied in sequence. Opacity and mask control the whole group.'),btn('Save group presets',()=>{const blob=new Blob([serializeGroup(n,api.getSettings().masks)],{type:'application/json'}),url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download='nuska-group.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}));content.lastElementChild.classList.add('group-save');rename.nextElementSibling.classList.add('group-edit');if(n.layer)choice('Blend mode',n,'blend',blendOptions);}
  else if(n.kind==='pattern')patternControls(n);
  else if(n.kind==='adjustment')adjustmentControls(n);
  else if(n.kind==='composition'){
   if(!n.layer&&!specs[n.type].inputs&&s.graph.output!==n.id)content.append(btn('Connect to Output',()=>{
    connect(s,'output','a',n.id);change(true);
   }));
   if(n.layer)choice('Blend mode',n,'blend',blendOptions);
   const controlGroups=new Map();
   if(Object.hasOwn(layouts,n.type)){
    for(const [id,label] of [['main','Layout'],['copy','Text and numbering'],['colors','Colors']]){
     const section=el('details');section.open=id!=='colors';
     section.append(el('summary','',label));controlGroups.set(id,section);content.append(section);
    }
    if(n.type==='archiveSheet')archiveControls(n,controlGroups.get('main'),controlGroups.get('copy'));
    content.append(el('p','hint','Keep this layout last for page-sized still exports. Earlier effects process the image inside the page.'));
   }
   if(n.type==='receiptLayout')for(const [group,label] of [['paper','Paper and margins'],['header','Header'],['footer','Footer'],['exterior','External background']]){
    const details=el('details');details.open=group!=='exterior';details.append(el('summary','',label));content.append(details);controlGroups.set(group,details);
   }
   for(const [key,[label,initial,lo,hi]] of Object.entries(specs[n.type].fields)){
    const p=n.params, group=key.startsWith('header')?'header':key.startsWith('footer')?'footer':['exterior','background'].includes(key)?'exterior':'paper';
    if(key==='cells')continue;
    const layoutGroup=key==='text'||key.endsWith('Text')||['digits','start'].includes(key)?'copy':typeof initial==='string'&&initial.startsWith('#')?'colors':'main';
    const host=controlGroups.get(layoutGroup)||controlGroups.get(group)||content;
    if(typeof initial==='number')range(label,p,key,lo,hi,key.endsWith('Size')&&n.type==='receiptLayout'?.5:1,host);
    else if(key==='family'&&n.type==='text'){
     const wrap=el('label','field','Font'),select=el('select'),search=el('input');
     select.ariaLabel='Text font';
     search.type='search';search.placeholder='Search Google Fonts';search.ariaLabel=search.placeholder;
     const hint=el('p','hint','Google Fonts · Search, then select a family below. Normal 400 / Bold 700.');
     function list(){
      select.replaceChildren();
      for(const label of ['Offline','Google Fonts']){
       const group=el('optgroup');group.label=label;
       for(const name of lo){
        if(name==='Local fonts')continue;
        if(googleFamilies.includes(name)!==(label==='Google Fonts'))continue;
        if(label==='Google Fonts'&&name!==p.family&&!name.toLowerCase().includes(search.value.trim().toLowerCase()))continue;
        group.append(new Option(name,name));
       }
       select.append(group);
      }
      if(p.family==='Local fonts')select.add(new Option('Local · '+p.localFace.family+' · '+p.localFace.style,'Local fonts'));
      select.value=p.family;
     }
     select.onchange=()=>{p.family=select.value;delete p.localFace;change(true);};
     search.oninput=list;list();wrap.append(select);host.append(hint,search,wrap);localPicker(host,p,change);
    }
    else if(key==='weight'&&p.family==='Local fonts')continue;
    else if(Array.isArray(lo))choice(label,p,key,lo.map(v=>[v,v]),false,host);
    else {const isText=key==='text'||key.endsWith('Text'),wrap=el('label','field',label),input=el(isText?'textarea':'input');wrap.append(input);host.append(wrap);
     if(key==='asset'){input.type='file';input.accept='image/png,image/jpeg,image/webp';input.onchange=async()=>{const file=input.files[0];if(!file)return;if(file.size>23000000){$('#status').textContent='Image over 23 MB';return;}const reader=new FileReader();reader.onload=()=>{p.asset=reader.result;change(true);};reader.readAsDataURL(file);};}
     else{if(!isText)input.type='color';input.maxLength=2000;input.value=p[key];input.oninput=()=>{p[key]=input.value;change();};}
    }
   }
   if(n.type==='archiveSheet')controlGroups.get('copy').append(el('p','hint','Individual codes override automatic numbering. Clear a code to reset it.'));
   if(n.type==='receiptLayout')content.append(el('p','hint','The upstream printing does not change. For the transparent outside, it exports to PNG. Displays up to 4 lines per text block.'));
   if(n.type==='noise')content.append(btn('Regenerate',()=>{n.params.seed=Math.floor(Math.random()*65536);change(true);}));
  }
  else if(n.kind==='mix'){range('A / B',n,'mix',0,100);choice('Blend mode',n,'blend',blendOptions);content.append(el('p','hint','0%: A · 100%: B in Normal mode. In other methods the cursor gives the fusion of B on A.'));}
  else if(n.effect?.type==='grain'){
   const e=n.effect,label=el('label','field','Profile film'),select=el('select');
   for(const profile of ['Classic',...Object.keys(filmProfiles)])select.add(new Option(profile,profile));
   select.value=e.params?.profile||'Classic';select.onchange=()=>{e.params=select.value==='Classic'?{profile:'Classic'}:filmParams(select.value);change(true);};
   label.append(select);content.append(label);range('Intensity',e,'amount',0,100);
   if(select.value!=='Classic'){const more=el('details');more.append(el('summary','','Advanced parameters'));
    for(const [key,title,min,max,step] of filmFields)range(title,e.params,key,min,max,step,key==='size'?content:more);
    choice('Video grain',e.params,'motion',['Fixed','Per frame'].map(v=>[v,v]),false,more);content.append(more);}
   choice('Blend',e,'blend',blendOptions);content.append(animationControls(e,change));
  }
  else if(n.effect?.type==='noiseFx'){
   const e=n.effect;e.params??=Object.fromEntries(Object.entries(specs.noise.fields).map(([k,v])=>[k,v[1]]));
   for(const [key,[label,initial,lo,hi]] of Object.entries(specs.noise.fields)){
    if(Array.isArray(lo))choice(label,e.params,key,lo.map(v=>[v,v]));else range(label,e.params,key,lo,hi);
   }
   content.append(btn('Regenerate',()=>{e.params.seed=Math.floor(Math.random()*65536);change(true);}));
   range('Intensity',e,'amount',0,100);content.append(el('p','hint',intensityHelp.noiseFx));choice('Blend mode',e,'blend',blendOptions);
  }
  else{const e=n.effect;if(!colorMixEffects.includes(e.type)||e.amount!==100)range(colorMixEffects.includes(e.type)?'Previous color mix':'Intensity',e,'amount',0,100);if(intensityHelp[e.type])content.append(el('p','hint',intensityHelp[e.type]));const advanced=advancedControls(e,change);if(advanced.children.length>4){const more=el('details'),summary=el('summary','','Advanced parameters');const primary=mainControls[e.type];more.append(summary,...[...advanced.children].filter((child,index)=>primary?!primary.includes(child.querySelector('input,select')?.ariaLabel)&&!child.matches('p,button')&&child.querySelector('select')?.ariaLabel!=='Starting point':index>=3));advanced.append(more);}content.append(advanced);if(e.opacity!==100)range('Original Opacity',e,'opacity',0,100);choice('Blend',e,'blend',blendOptions);content.append(animationControls(e,change));}
  if(n.kind!=='group'){content.append(btn('Restore block parameters',()=>{if(n.kind==='pattern')n.settings=makePattern(n.settings.algorithm).settings;else if(n.kind==='adjustment')n.params=makeAdjustment(n.type).params;else if(n.kind==='composition')n.params=Object.fromEntries(Object.entries(specs[n.type].fields).map(([k,v])=>[k,v[1]]));else if(n.effect)n.effect=entries.find(e=>e.id===n.effect.type).create().effect;change(true);}));}
  if(n.kind!=='mix')range('Opacity',n,'opacity',0,100);
  if(editorMode==='nodes')connectionControls(n);if(ports(n).includes('mask'))content.append(maskSelector(s,n,'maskRef',()=>{connect(s,n.id,'mask',n.maskRef?maskId(n.maskRef):null);change(true);}));
  enhanceControls();document.dispatchEvent(new Event('studio-graph-changed'));
  if(n.effect?.maskRef){content.append(el('p','hint','Mask inherited from the previous project.'));content.append(maskSelector(s,n.effect,'maskRef',change));}
 }
 function enhanceControls(){for(const slider of content.querySelectorAll('input[type=range]')){if(slider.parentElement.classList.contains('control'))continue;const number=el('input');number.type='number';for(const k of ['min','max','step','value'])number[k]=slider[k];number.ariaLabel=(slider.ariaLabel||'Parameter')+' · value';number.className='parameter-number';const initial=slider.value;number.onchange=()=>{if(number.value===''||!Number.isFinite(+number.value)){number.value=slider.value;return;}slider.value=number.value;slider.dispatchEvent(new Event('input',{bubbles:true}));number.value=slider.value;};slider.addEventListener('input',()=>number.value=slider.value);slider.after(number,btn('↺',()=>{slider.value=initial;slider.dispatchEvent(new Event('input',{bubbles:true}));},'Reset '+(slider.ariaLabel||'parameter')+' to the opening value'));}}
 function move(from,to){const s=state(),chain=isChain(s),nodes=s.nodes;if(to<0||to>=nodes.length||from===to)return;const [node]=nodes.splice(from,1);nodes.splice(to,0,node);if(chain)rewireChain(s);selected=node.id;change(true);}
 function refName(id){const s=state();return id==='source'?'Source':id?.startsWith('mask:')?s.masks.find(m=>maskId(m.id)===id)?.name||'Mask':name(s.nodes.find(n=>n.id===id)||{kind:'mix'});}
 function connectionControls(n){const s=state(),box=el('details','connection-controls');box.open=true;box.append(el('summary','','Links'));for(const port of ports(n)){const label=el('label','field',n.type==='over'&&port!=='mask'?(port==='a'?'Background (A)':'Foreground (B)'):port==='mask'?'Mask input':ports(n).includes('b')?'Input '+port.toUpperCase():'Image input'),select=el('select');select.ariaLabel=label.textContent;select.add(new Option(port==='mask'?'None':'Unplugged · transparent',''));for(const [id,title]of [['source','Source'],...s.nodes.filter(x=>x.id!==n.id).map(x=>[x.id,name(x)]),...(port==='mask'||n.type==='maskCombine'?s.masks.map(m=>[maskId(m.id),m.name]):[])])select.add(new Option(title,id));select.value=s.graph.inputs[n.id][port]||'';select.onchange=()=>{try{connect(s,n.id,port,select.value||null);change(true);}catch(e){select.value=s.graph.inputs[n.id][port]||'';$('#status').textContent=e.message;}};label.append(select);box.append(label);}content.append(box);}
 function archiveControls(node,host,copySection){
  const p=node.params;
  const regen=btn('Regenerate unlocked cells',()=>{p.seed=(p.seed+1)%100000;change(true);});
  host.append(regen);
  const panel=el('details'),cell=el('select'),code=el('input'),lock=el('input'),file=el('input'),hint=el('p','hint');
  panel.open=true;panel.append(el('summary','','Archive cells'));content.append(panel);
  function field(title,input){
   const wrap=el('label','field',title);input.ariaLabel=title;wrap.append(input);panel.append(wrap);
  }
  field('Cell',cell);code.type='text';code.maxLength=32;field('Cell code',code);
  lock.type='checkbox';field('Lock variation',lock);
  file.type='file';file.hidden=true;file.accept='image/png,image/jpeg,image/webp';
  const clear=btn('Use stack image',()=>save(cell.selectedIndex,{asset:undefined}));
  panel.append(file,btn('Choose cell image…',()=>file.click()),clear,hint);
  function save(i,patch){
   const cells=cellsFor(p.cells);
   while(cells.length<=i)cells.push({});
   Object.assign(cells[i],patch);
   const data=JSON.stringify(cells);
   if(data.length>24000000){hint.textContent='Archive image limit reached.';return;}
   p.cells=data;change();refresh();
  }
  function refresh(){
   const cells=cellsFor(p.cells),i=Math.max(0,Math.min(cell.selectedIndex,p.columns*p.rows-1));
   cell.replaceChildren();
   for(let j=0;j<p.columns*p.rows;j++){
    const item=cells[j]||{};
    cell.add(new Option(String(j+1).padStart(2,'0')+(item.asset?' · Image':item.lock?' · Locked':''),j));
   }
   cell.selectedIndex=i;const item=cells[i]||{};
   code.value=item.code||'';code.placeholder=p.prefixText+String(p.start+i).padStart(p.digits,'0');
   lock.checked=!!item.lock;lock.disabled=!!item.asset;clear.disabled=!item.asset;
   hint.textContent=item.asset?'Cell image · embedded at up to 1024 px. Unaffected by seed changes.':'Uses the stack image. Lock to keep this variation when changing seed or variety.';
  }
  code.oninput=()=>save(cell.selectedIndex,{code:code.value||undefined});
  lock.onchange=()=>save(cell.selectedIndex,{lock:lock.checked?{seed:p.seed,variety:p.variety}:undefined});
  cell.onchange=refresh;
  file.onchange=async()=>{
   const f=file.files[0],i=cell.selectedIndex;file.value='';if(!f)return;
   try{
    const image=await createImageBitmap(f);
    const scale=Math.min(1,1024/Math.max(image.width,image.height)),canvas=el('canvas');
    canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
    canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);image.close();
    if(panel.isConnected)save(i,{asset:canvas.toDataURL('image/webp',.94)});
   }catch{hint.textContent='Unable to open this image.';}
  };
  for(const e of ['input','change'])host.addEventListener(e,refresh);
  for(const e of ['input','change'])copySection.addEventListener(e,refresh);
  refresh();
 }
 function range(label,obj,key,min,max,step=1,host=content){const wrap=el('div','control'),line=el('span','',label),number=el('input'),input=el('input');const initial=obj[key];
  for(const field of [input,number]){field.type=field===input?'range':'number';field.min=min;field.max=max;field.step=step;field.value=obj[key];field.ariaLabel=field===input?label:label+' · value';}
  const update=value=>{if(!Number.isFinite(value))return;value=Math.max(min,Math.min(max,Math.round((value-min)/step)*step+min));obj[key]=Number(value.toFixed(6));input.value=number.value=obj[key];change();if(obj===state().nodes.find(n=>n.id===selected)?.params&&state().nodes.find(n=>n.id===selected)?.type==='curves')drawCurve(obj);};
  input.oninput=()=>update(+input.value);number.onchange=()=>{if(number.value===''){number.value=obj[key];return;}update(+number.value);};
  const reset=btn('↺',()=>update(initial),'Reset '+label+' to the opening value');reset.className='control-reset';line.append(number,reset);wrap.append(line,input);host.append(wrap);
 }
 function choice(label,obj,key,options,redraw=false,host=content){const wrap=el('label','field',label),select=el('select');select.ariaLabel=label;for(const [value,text]of options)select.add(new Option(text,value));select.value=obj[key];select.onchange=()=>{obj[key]=select.value;change(redraw);};wrap.append(select);host.append(wrap);}
 function patternControls(n){const p=n.settings;choice('Pattern',p,'algorithm',Object.entries(patternNames),true);if(p.algorithm==='ascii'){api.setPattern(p);content.append(ascii);ascii.hidden=false;api.refreshAscii();}
  else if(p.algorithm!=='none'){
   for(const [key,label,min,max,step]of [['dot','Dot size',1,32,1],['scale','Scale',10,200,1],['intensity','Pattern intensity',0,100,1]])range(label,p,key,min,max,step);
   if(p.algorithm!=='cmyk'){choice('Palette',p,'mode',[['mono','Black and white'],['duotone','Two colors'],['palette','Custom palette'],['color','Full color RGB']],true);
   if(p.mode==='color')range('Levels per channel',p,'levels',2,16);
   if(p.mode!=='mono'&&p.mode!=='color'){const colors=el('div','palette-editor');p.palette.forEach((color,i)=>{const input=el('input');input.type='color';input.value=color;input.ariaLabel='Color '+(i+1);input.oninput=()=>{p.palette[i]=input.value;change();};colors.append(input);});content.append(colors);if(p.mode==='palette'){const row=el('div','row');const plus=btn('+ Color',()=>{p.palette.push('#ffffff');change(true);});plus.disabled=p.palette.length>=32;const minus=btn('− Color',()=>{p.palette.pop();change(true);});minus.disabled=p.palette.length<=2;row.append(plus,minus);content.append(row);}}
   const paletteTools=el('details','palette-tools');paletteTools.append(el('summary','','Palette editor'));paletteControls(paletteTools,p,api.getSource,change,()=>extractPalette(8));content.append(paletteTools);}
   if(p.algorithm==='cmyk'){for(const [index,label] of [[-1,'Paper'],[0,'Ink C'],[1,'M ink'],[2,'Ink Y'],[3,'Ink K']]){const wrap=el('label','field',label),color=el('input');color.type='color';color.ariaLabel=label;color.value=index<0?p.paperColor:p.inkColors[index];color.oninput=()=>{if(index<0)p.paperColor=color.value;else p.inkColors[index]=color.value;change();};wrap.append(color);content.append(wrap);}}
   if(['hex','modulationX','modulationY','cmyk','halftone','lines','crosshatch','diamond','rings','wave','shapes'].includes(p.algorithm)){for(const [k,l,lo,hi]of [['angle','Angle',-180,180],['cell','Cell pitch',2,64],['shapeSize','Coverage',10,180],['spacing','Spacing',25,200]])range(l,p,k,lo,hi);range('Soft print edges',p,'printSoftness',0,100);if(p.algorithm==='wave')range('Wave width',p,'wave',0,20,.25);if(p.algorithm==='shapes')p.bands.forEach((_,i)=>choice('Band '+(i+1),p.bands,i,['circle','diamond','cross','square','line'].map(v=>[v,v])));}
  }
  if(['ascii','hex','modulationX','modulationY','cmyk','halftone','lines','crosshatch','diamond','rings','wave','shapes'].includes(p.algorithm)){const motion=el('details');motion.append(el('summary','','Dithering / ASCII animation'));for(const [k,l,lo,hi,step]of [['motionX','Scrolling X · cells/s',-20,20,.25],['motionY','Scrolling Y · cells/s',-20,20,.25],['revealSpeed','ASCII reveal · cycles/s',0,5,.05]])if((k==='revealSpeed')===(p.algorithm==='ascii'))range(l,p,k,lo,hi,step,motion);motion.append(el('p','hint','Reveal only ASCII. Use Anima image or import a video.'));content.append(motion);}
  if(n.legacy){const details=el('details'),summary=el('summary','','Original adjustments');details.append(summary,el('p','hint','Keep in the pattern to maintain the result of the old project. For new interventions add a Regulation block.'));for(const [k,l,lo,hi,step]of [['brightness','Brightness',-100,100,1],['contrast','Contrast',-100,100,1],['gamma','Gamma',.2,3,.05]])range(l,p,k,lo,hi,step,details);content.append(details);}
 }
 function adjustmentControls(n){if(n.type==='curves'){const canvas=el('canvas','curve-preview');canvas.width=260;canvas.height=180;canvas.id='curvePreview';content.append(canvas);drawCurve(n.params);content.append(el('p','hint','RGB curve: five outlet points, linear interpolation.'));}for(const [key,[,lo,hi,step]]of Object.entries(adjustmentSpecs[n.type].params))range(labels[key],n.params,key,lo,hi,step??1);const reset=btn('Restore adjustment',()=>{n.params=makeAdjustment(n.type).params;change(true);});reset.className='text-button';content.append(reset);}
 function drawCurve(p){const canvas=$('#curvePreview');if(!canvas)return;const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;ctx.fillStyle='#151515';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#303030';for(let i=1;i<4;i++){ctx.beginPath();ctx.moveTo(w*i/4,0);ctx.lineTo(w*i/4,h);ctx.moveTo(0,h*i/4);ctx.lineTo(w,h*i/4);ctx.stroke();}ctx.strokeStyle='#ddd';ctx.lineWidth=2;ctx.beginPath();[p.black,p.shadows,p.midtones,p.highlights,p.white].forEach((v,i)=>{const x=[0,64,128,192,255][i]/255*w,y=h-v/255*h;i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.stroke();}
 // Search uses a single catalog; categories do not alter the execution order.
 const library=el('dialog','quick-add'),search=el('input'),categories=el('div','library-tabs'),results=el('div','quick-results'),notice=el('p','hint');search.placeholder='Look for an effect...';search.ariaLabel='Search for effects';library.append(btn('Close ×',()=>library.close()),el('h2','','Add effect'),search,categories,notice,results);document.body.append(library);
 let category='all',favorites=new Set();try{favorites=new Set(JSON.parse(localStorage.getItem('dither-favorites-v3')||'[]'));}catch{}
 search.type='search';
 search.placeholder='Search all effects';
 search.ariaLabel=search.placeholder;
 notice.setAttribute('role','status');
 const recentKey='nuska.recentEffects.v1';
 let recent=[];
 try{
  const saved=JSON.parse(localStorage.getItem(recentKey)||'[]');
  if(Array.isArray(saved))recent=[...new Set(saved.filter(id=>typeof id==='string'))].slice(0,12);
 }catch{}
 function remember(id){
  recent=[id,...recent.filter(item=>item!==id)].slice(0,12);
  try{localStorage.setItem(recentKey,JSON.stringify(recent));}catch{}
 }
 const effectTabs=[['all','All'],['favorites','★ Favorites'],['recent','Recent'],
  ...Object.entries(nodeCategories).map(([id,m])=>[id,m.name]),
  ['analog','Analog'],['print','Print'],['light','Light'],['digital','Digital'],
  ['warps','Deformations'],['looks','Ready-made looks']];
 for(const [key,label] of effectTabs){
  const b=btn(label,()=>{category=key;search.value='';results.scrollTop=0;list();});
  b.dataset.category=key;categories.append(b);
 }

 const entries=[...Object.entries(specs).map(([type,spec])=>({id:'comp:'+type,name:spec.name,category:spec.inputs?'composition':'source',create:()=>({...nodeBase('composition'),type,params:Object.fromEntries(Object.entries(spec.fields).map(([k,v])=>[k,v[1]]))})})),{id:'mix',name:'Mixed',category:'composition',create:()=>({...nodeBase('mix'),mix:50,blend:'normal'})},...Object.entries(patternNames).filter(([k])=>k!=='none').map(([id,name])=>({id:'pattern:'+id,name,category:'pattern',create:()=>makePattern(id)})),...Object.entries(adjustmentSpecs).map(([id,meta])=>({id:'adjustment:'+id,name:meta.name,category:'adjustment',create:()=>makeAdjustment(id)})),...Object.entries(effectCatalog).map(([id,meta])=>({id,name:meta.name,category:['lut','gradientmap','duotone','invert','posterize'].includes(id)?'adjustment':'effect',temporal:!!studioSpecs[id]?.temporal,create:()=>({...nodeBase('effect'),effect:{type:id,amount:[...colorMixEffects,'repeater','edges','gridSplit','acidGradient','neonSplit'].includes(id)?100:40,enabled:true,opacity:100,blend:'normal',stage:'post',mask:'all'}})}))];
 const effect=(type,amount,params)=>({...nodeBase('effect'),effect:{type,amount,params,enabled:true,opacity:100,blend:'normal',stage:'post',mask:'all'}});
 const testina=()=>effect('thermalPrint',100,{profile:'Print head',threshold:51,spread:33,wear:44,paper:44});
 for(const [id,label,create] of [
  ['reeded-natural','Reeded glass · natural',()=>[effect('reededGlass',100,{center:54,band:59,angle:0,pitch:2.6,bend:34,chroma:0,haze:23,seam:5,depth:50,reflection:74,variation:100})]],
  ['smudged-scan','Scanner drag',()=>[effect('scanSmear',100,{profile:'Stepped'}),effect('paperSurface',45,{relief:20,warp:.05,grain:25,warmth:12})]],
  ['thin-paper','Printing on thin paper',()=>[effect('paperSurface',100,{scale:16,relief:60,warp:.3,grain:45,warmth:20})]],
  ['thin-paper-fine','Printing on thin paper · fiber',()=>[effect('paperSurface',100,{profile:'Fine paper',scale:18,relief:75,warp:0,grain:78,warmth:12})]],
  ['riso-plates','Three-color risograph',()=>[effect('risoPlates',100)]],
  ['faded-copy','Faded copy',()=>{const p=makePattern('bayer4');p.settings.palette=['#354951','#ebdfb9'];return [effect('gaussianSoft',100,{radius:.25}),p,effect('paperSurface',80,{relief:35,grain:50,warp:.08,warmth:20})];}],
  ['faded-toner','Faded copy · toner',()=>[effect('fadedToner',100),effect('paperSurface',38,{relief:22,grain:19,warp:0,warmth:0})]],
  ['tracing-paper','Tracing paper',()=>[effect('textureSoft',85,{radius:1.2,scale:18}),effect('paperSurface',60,{relief:25,warp:.08,grain:30,warmth:8})]],
  ['tracing-veil','Tracing paper · haze',()=>[effect('vellum',100)]],
  ['print','Editorial print',()=>{const p=makePattern('halftone');Object.assign(p.settings,{dot:1,cell:7,printSoftness:55,palette:['#223028','#eee6d2']});return [p,effect('paper',18)];}],
  ['film','Hot film',()=>[effect('halation',25),effect('grain',24,filmParams('Color 400'))]],
  ['instant-print','Instant film',()=>[effect('filmColor',100,{profile:'Instant',contrast:30,fade:34,warmth:40}),effect('grain',12,filmParams('Color 400'))]],
  ['analog','Analog signal',()=>[effect('damagedVHS',28),effect('tvStatic',12)]],
  ['type','Type poster',()=>{const p=makePattern('ascii');Object.assign(p.settings.ascii,{columns:90,colorMode:'mono',foreground:'#28251f',background:'#f2e6cc',font:'serif',bold:true,entries:Array.from(' .:TYPE#',value=>({kind:'char',value}))});return [p,effect('paper',12)];}],
  ['numbers','Numeric field',()=>{const p=makePattern('ascii');Object.assign(p.settings.ascii,{columns:85,colorMode:'mono',foreground:'#f2eee5',background:'#191c25',font:'serif',entries:Array.from(' .0123456789',value=>({kind:'char',value}))});return [p];}],
  ['phosphor','Luminous screen',()=>{const p=makePattern('bayer4');p.settings.palette=['#151b32','#7de7b1'];return [p,effect('selectiveGlow',55,{threshold:40,radius:1.2,gain:2})];}],
  ['broadcast','Color TV · broadcast',()=>[effect('composite',65,{bandwidth:55,crosstalk:30,phase:5}),effect('crt',25)]],
  ['archive','Projection archive',()=>[effect('filmColor',75,{profile:'Faded'}),effect('halation',18),effect('grain',28,filmParams('Color 400')),effect('filmTransport',65)]],
  ['antenna','Antenna out of tune',()=>[effect('composite',85,{crosstalk:80,phase:30}),effect('trackingRoll',55),effect('tvStatic',18)]],
  ['fm','FM Engraving',()=>[effect('fmSignal',85,{frequency:110,drive:85,color:'mono'}),effect('paper',15)]],
  ['receipt','Thermal receipt',()=>[effect('thermalPrint',100),effect('paper',12)]],
  ['receipt-head','Thermal receipt · head',()=>[testina()]],
  ['receipt-layout','Custom receipt',()=>[testina(),entries.find(e=>e.id==='comp:receiptLayout').create()]],
  ['cheap-lens','Imperfect optics',()=>[effect('filmColor',50),effect('barrelBlur',65),effect('halation',20)]],
  ['duo','Graphic duotone',()=>{const p=makePattern('atkinson');p.settings.palette=['#26224d','#f0bf8a'];return [p];}]
 ])entries.push({id:'look:'+id,name:label,category:'looks',create:()=>makeGroup(create(),false,label)});
 function addEntry(id,options=null){const entry=entries.find(e=>e.id===id);if(!entry)throw Error('Node not available');const s=state();if(s.nodes.length>=32)throw Error('Maximum 32 blocks.');if(entry.temporal&&s.nodes.filter(n=>n.enabled&&isTemporal(n)).length>=4)throw Error('Maximum four active time effects.');
  const before=structuredClone(s.graph),oldNodes=s.nodes.slice();let node=entry.create();if(entry.category==='source'){node.layer=true;node.blend='normal';node=makeGroup([node],true,entry.name);}const after=!node.layer&&node.kind==='composition'&&!specs[node.type].inputs?null:options&&Object.hasOwn(options,'after')?options.after:selected;
  try{insertNode(s,node,editorMode==='stack'?(after||s.graph.output):ports(node).includes('a')?after:null);if(options?.from){const ref=options.from.id;connect(s,node.id,ref.startsWith('mask:')?'mask':'a',ref);if(ref.startsWith('mask:'))connect(s,node.id,'a','source');}if(options?.to){const dest=options.to;const prior=dest.id==='output'?before.output:before.inputs[dest.id][dest.port];if(ports(node).includes('a')&&!prior?.startsWith('mask:'))connect(s,node.id,'a',prior);connect(s,dest.id,dest.port,node.id);}if(options?.position)s.graph.positions[node.id]={x:Math.max(0,Math.min(12000,options.position.x)),y:Math.max(0,Math.min(12000,options.position.y))};else if(!after&&nodeView)nodeView.place(node.id);
  }catch(e){s.graph=before;s.nodes=oldNodes;throw e;}selected=node.id;reveal();change(true);if(node.kind==='composition'&&!specs[node.type].inputs)nodeView?.showSourcePreview(node.id);nodeView?.focusNode(node.id);remember(id);return node.id;
 }
 let previewWorker=null,galleryReady;
 const thumbs=new Map(),pending=new Set(),visible=new Map();
 // Keep at most one running job and one queued job. Scrolling removes
 // offscreen requests before they consume worker time.
 function pumpGallery(){
  const worker=previewWorker;
  if(!worker)return;
  for(const [id,target] of visible){
   if(pending.size>=2)break;
   visible.delete(id);
   if(!target.isConnected||pending.has(id))continue;
   pending.add(id);
   galleryReady.then(ready=>{
    if(ready&&previewWorker===worker)worker.postMessage({id,node:entries.find(entry=>entry.id===id).create()});
   });
  }
 }
 const observer=new IntersectionObserver(records=>{
  for(const {target,isIntersecting} of records){
   if(!previewWorker||!target.isConnected)continue;
   const id=target.dataset.preview;
   if(!isIntersecting){visible.delete(id);continue;}
   if(thumbs.has(id)){observer.unobserve(target);paintThumb(target,thumbs.get(id));continue;}
   if(!pending.has(id))visible.set(id,target);
  }
  pumpGallery();
 },{root:results});
 const scratch=el('canvas');
 function paintThumb(canvas,image){const c=scratch;if(c.width!==image.width||c.height!==image.height){c.width=image.width;c.height=image.height;}c.getContext('2d').putImageData(image,0,0);const ctx=canvas.getContext('2d');ctx.clearRect(0,0,120,80);ctx.drawImage(c,(120-image.width)/2,(80-image.height)/2);}
 function startGallery(){
  const sample=el('canvas'),src=api.getSource(),q=src?Math.min(120/src.width,80/src.height):1;sample.width=src?Math.max(1,Math.round(src.width*q)):120;sample.height=src?Math.max(1,Math.round(src.height*q)):80;
  const ctx=sample.getContext('2d'),source=api.getSource();
  if(source?.width&&source?.height){
   ctx.drawImage(source,0,0,sample.width,sample.height);
  }else{
   const g=ctx.createLinearGradient(0,0,120,80);g.addColorStop(0,'#182444');g.addColorStop(1,'#eca16a');
   ctx.fillStyle=g;ctx.fillRect(0,0,120,80);ctx.fillStyle='#e8dbbc';ctx.beginPath();ctx.arc(48,40,23,0,2*Math.PI);ctx.fill();
  }
  previewWorker=new Worker(new URL('./gallery-worker.js?v=perf4',import.meta.url),{type:'module'});
  const worker=previewWorker;
  worker.onmessage=({data:{id,image,fontError}})=>{
   if(worker!==previewWorker)return;
   if(fontError){notice.textContent=fontError;return;}
   pending.delete(id);
   if(image)thumbs.set(id,image);
   const thumb=results.querySelector('canvas[data-preview="'+CSS.escape(id)+'"]');
   if(thumb)observer.unobserve(thumb);
   pumpGallery();
   if(thumb&&image)paintThumb(thumb,image);
   else if(thumb)thumb.replaceWith(el('small','','Unavailable Preview'));
  };
  const init={frame:ctx.getImageData(0,0,sample.width,sample.height),settings:structuredClone(api.getSettings()),path:groupPath.slice(),after:libraryContext?.after||selected,ratio:source?sample.width/source.width:1};
  galleryReady=prepareFonts(neededFonts(init.settings)).then(fonts=>{
   if(worker!==previewWorker)return false;
   worker.postMessage({...init,fonts},[init.frame.data.buffer]);
   return true;
  }).catch(error=>{
   if(worker===previewWorker)notice.textContent=error.message;
   return false;
  });
 }
 function stopGallery(){
  observer.disconnect();
  observer.takeRecords();
  visible.clear();
  previewWorker?.terminate();
  previewWorker=null;
  pending.clear();
  thumbs.clear();
 }
 library.addEventListener('close',stopGallery);
 const galleryKey='nuska.effectView';
 let previews=false;
 try {previews=localStorage.getItem(galleryKey)==='previews';} catch {}
 const views=el('div','effect-views');
 views.setAttribute('role','group');
 views.setAttribute('aria-label','Effect display');
 function reflectView(){
  library.dataset.view=previews?'previews':'names';
  for(const b of views.children)b.setAttribute('aria-pressed',b.dataset.mode===library.dataset.view);
 }
 for(const mode of ['names','previews']){
  const choice=btn(mode==='names'?'Names':'Previews',()=>{
   if(mode===library.dataset.view)return;
   const top=results.scrollTop;
   stopGallery();
   previews=mode==='previews';
   reflectView();
   try {localStorage.setItem(galleryKey,mode);} catch {}
   if(previews)startGallery();
   list();
   results.scrollTop=top;
  });
  choice.dataset.mode=mode;
  views.append(choice);
 }
 search.after(views);
 reflectView();
 const tip=el('div','effect-tip');
 tip.hidden=true;
 tip.setAttribute('role','tooltip');
 library.append(tip);
 function hideTip(){tip.hidden=true;}
 library.addEventListener('close',hideTip);
 results.addEventListener('scroll',hideTip);
 library.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!tip.hidden){event.preventDefault();hideTip();}
 });
 function describe(add,entry){
  const description=studioSpecs[entry.id]?.description||effectCatalog[entry.id]?.description;
  const label=el('span','effect-name');
  const text=[...add.childNodes].find(n=>n.nodeType===Node.TEXT_NODE);
  if(!text)return;
  text.replaceWith(label);
  label.append(text);
  if(description)add.setAttribute('aria-description',description);
  function showTip(){
   const clipped=label.scrollHeight>label.clientHeight+1;
   if(!description&&!clipped)return;
   const bounds=library.getBoundingClientRect(),r=add.getBoundingClientRect();
   tip.textContent=[clipped?entry.name:'',description].filter(Boolean).join(' · ');
   tip.hidden=false;
   const x=Math.max(bounds.left+8,Math.min(r.left+8,bounds.right-tip.offsetWidth-8));
   tip.style.left=x+'px';
   tip.style.top=(r.bottom+tip.offsetHeight+10<bounds.bottom?r.bottom+4:r.top-tip.offsetHeight-4)+'px';
  }
  add.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')showTip();});
  add.addEventListener('pointerleave',hideTip);
  add.addEventListener('focus',()=>{if(add.matches(':focus-visible'))showTip();});
  add.addEventListener('blur',hideTip);
  add.addEventListener('pointerdown',hideTip);
 }
 const aliases={
  repeater:'copies clone tiling tiles duplicate repetition griglia ripeti copie ripetizione specchio mirror spiral radial',
  grain:'film grain grana pellicola',noiseFx:'noise rumore',gradientmap:'gradient map mappa sfumatura',
  'comp:transform':'rotate resize scale ruota ridimensiona', 'comp:text':'type typography testo',
  'pattern:atkinson':'dithering retino', 'look:receipt':'receipt scontrino termico',
  fmSignal:'frequency modulation modulazione frequenza',pixelate:'pixelation mosaico',
  'adjustment:curves':'curve tonali', 'comp:gradient':'sfumatura'
 };
 const normalize=value=>value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const groups={analog:['Analog'],print:['Print','Materials'],light:['Light'],digital:['Digital'],warps:['Distortion']};
 const labelOrder=new Intl.Collator('en',{sensitivity:'base',numeric:true});
 const catalog=entries.filter(e=>e.category!=='composition'||Object.hasOwn(layouts,e.id.slice(5))||['comp:transform','comp:receiptLayout'].includes(e.id)).map(entry=>{
  const meta=effectCatalog[entry.id],group=meta?.group;
  const section=nodeCategories[entry.category]?.name||'Ready-made looks';
  const name=normalize(entry.name);
  const keywords=normalize([name,section,group,aliases[entry.id],studioSpecs[entry.id]?.description,meta?.description].filter(Boolean).join(' '));
  return {entry,section,name,keywords,group};
 });
 function matchesCategory({entry,group}){
  if(category==='all')return true;
  if(category==='recent')return recent.includes(entry.id);
  if(category==='favorites')return favorites.has(entry.id);
  if(category==='warps'&&entry.id==='comp:transform')return true;
  if(groups[category])return groups[category].includes(group);
  return category===entry.category;
 }
 function list(){
  hideTip();observer.disconnect();visible.clear();results.replaceChildren();
  const raw=search.value.trim(),query=normalize(raw),terms=query.split(' ');
  for(const b of categories.children)b.setAttribute('aria-pressed',(raw?'all':category)===b.dataset.category);
  const matches=raw?catalog.filter(item=>query&&terms.every(word=>item.keywords.includes(word))):catalog.filter(matchesCategory);
  if(raw){
   const rank=({name})=>name===query?0:name.startsWith(query)?1:name.includes(query)?2:3;
   matches.sort((a,b)=>rank(a)-rank(b));
  }else if(category==='recent')matches.sort((a,b)=>recent.indexOf(a.entry.id)-recent.indexOf(b.entry.id));
  else matches.sort((a,b)=>labelOrder.compare(a.entry.name,b.entry.name));
  for(const {entry,section} of matches){
   const row=el('div'),add=btn((entry.temporal?'◷ ':'')+entry.name,()=>{try{addEntry(entry.id,libraryContext);library.close();}catch(e){notice.textContent=e.message;}});const star=btn(favorites.has(entry.id)?'★':'☆',()=>{favorites.has(entry.id)?favorites.delete(entry.id):favorites.add(entry.id);try{localStorage.setItem('dither-favorites-v3',JSON.stringify([...favorites]));}catch{}
   if(category==='favorites'&&!raw){
    const index=[...results.children].indexOf(row);list();
    (results.children[Math.min(index,results.children.length-1)]?.lastElementChild||search).focus({preventScroll:true});
   }else{
    star.textContent=favorites.has(entry.id)?'★':'☆';star.setAttribute('aria-pressed',favorites.has(entry.id));
   }
  },'Favorite: '+entry.name);star.setAttribute('aria-pressed',favorites.has(entry.id));row.dataset.category=entry.category;add.classList.add('category-title');if(previews&&['effect','adjustment','pattern','looks'].includes(entry.category)){
   if(entry.temporal)add.prepend(el('small','video-thumb','Video only'));
   else{const thumb=el('canvas');thumb.width=120;thumb.height=80;thumb.dataset.preview=entry.id;thumb.setAttribute('aria-hidden','true');add.prepend(thumb);observer.observe(thumb);}
  }if(studioSpecs[entry.id]?.description)add.append(el('small','effect-description',studioSpecs[entry.id].description));if(entry.category==='looks'){const recipe=entry.create().settings.nodes.map(n=>n.kind==='effect'?effectCatalog[n.effect.type]?.name:n.kind==='composition'?specs[n.type]?.name:patternNames[n.settings?.algorithm]).filter(Boolean).join(' → ');add.append(el('small','effect-description',recipe));}describe(add,entry);
   if(raw||['recent','favorites'].includes(category)){
    const tag=el('small','result-section',section);
    add.append(tag);
   }
   row.append(add,star);results.append(row);
  }
  const count=matches.length;
  notice.textContent=(raw?'All categories · ':'')+count+(count===1?' result':' results');
  if(!count){
   const message=raw?'No matches. Try a shorter name or another keyword.':
    category==='favorites'?'Select the star on an effect to save it here.':
    category==='recent'?'Your last 12 effects will appear here.':'No effects in this category.';
   const empty=el('p','catalog-empty',message);
   empty.append(btn('Show all effects',()=>{category='all';search.value='';list();search.focus();}));
   results.append(empty);
  }
 }
 let libraryContext=null;
 function openLibrary(context=null){libraryContext=context instanceof Event?null:context;if(document.querySelector('dialog[open]'))return;search.value='';results.scrollTop=0;if(previews)startGallery();list();library.showModal();search.focus();}
 const starters=el('div','opening-shortcuts');
 starters.append(el('small','','Try a starting point'));
 for(const [key,label] of [['pattern','Dithering'],['analog','Analog'],['print','Print'],['digital','Glitch']]){
  starters.append(btn(label,()=>{category=key;openLibrary();if(key==='digital'){search.value='glitch';list();}}));
 }
 stackList.after(starters);
 const refreshStarters=()=>{starters.hidden=api.getSettings().nodes?.length!==1||groupPath.length>0;};
 new MutationObserver(refreshStarters).observe(stackList,{childList:true});
 refreshStarters();
 search.oninput=()=>{results.scrollTop=0;list();if(search.value.trim())categories.scrollLeft=0;};
 search.onkeydown=e=>{if(e.isComposing)return;if(e.key==='Enter'){e.preventDefault();results.querySelector('button')?.click();}if(e.key==='ArrowDown'){e.preventDefault();results.querySelector('button')?.focus();}};
 document.addEventListener('keydown',e=>{if(e.code==='Space'&&!document.body.classList.contains('nodes-view')&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.target.closest('input,textarea,select,button,summary,[contenteditable],dialog')){e.preventDefault();openLibrary();}});
 $('#browseFx').onclick=()=>{category='effect';openLibrary();};
 document.addEventListener('studio-project-mode',()=>{groupPath=[];rangeAnchor=null;randomize.hidden=editorMode!=='stack';selected=state().nodes[0]?.id??null;stackToggle.hidden=editorMode==='nodes';for(const id of ['addText','addShape'])$('#'+id).hidden=false;draw();});api.onSync(()=>{checkpoint=structuredClone(api.getSettings());draw();});draw();initCanvasEdge({api,projectPanel:panels.presets,modes,switches,openPanel,stackToggle,inspectorToggle});$('.edge-project').append(mediaState);updateToggles();setMode('canvas');
}
