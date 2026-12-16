const $=s=>document.querySelector(s);
const create=(tag,cls='',text='')=>Object.assign(document.createElement(tag),{className:cls,textContent:text});
const makeButton=(text,label,handler,cls='')=>{
 const b=create('button',cls,text);b.type='button';b.setAttribute('aria-label',label);b.title=label;b.onclick=handler;return b;
};
export function initCanvasEdge({api,modes,switches,openPanel,stackToggle,inspectorToggle}){
 const body=document.body,workspace=$('.workspace'),left=$('.left'),toolbar=$('.toolbar'),lower=$('.canvas-bottom'),header=$('header');
 const main=$('main'),nav=left.querySelector('.workflow-nav'),headerActions=$('.header-actions'),state=$('#status');
 const project=create('div','edge-project'),name=create('h1','edge-name','NUSKA demo');name.tabIndex=-1;
 const meta=$('.recovery-bar');project.append(name,meta);left.prepend(project);
 api.onSource?.(()=>{const n=api.getSourceName?.()||'NUSKA demo';name.textContent=n==='NUSKA demo'?'Demo image':n;name.title=n;});
 const [media,projects]=nav.children;
 projects.textContent='Project';media.textContent='Media';
 const logo=create('img','opening-logo');logo.src='./docs/assets/nuska.svg';logo.alt='NUSKA';project.prepend(logo);
 const importer=$('#open');
 const updateImport=({demo=false}={})=>{
  const label=demo?'Open image or video':'Replace image or video';
  importer.title=label;importer.setAttribute('aria-label',label);
  importer.textContent=demo?'＋ Open file':'↻ Replace';
 };
 updateImport({demo:true});api.onSource(updateImport);
 nav.prepend(importer,projects,media);left.insertBefore(modes,$('#studioStack'));
 const recovery=create('details','edge-recovery'),recoveryLabel=create('summary','','Recovery'),recoveryActions=create('div','edge-local-pop');
 recoveryLabel.title='Take or discard a local session';recovery.append(recoveryLabel,recoveryActions);
 recovery.hidden=true;meta.append(recovery);
 const recoveryState=$('#saveState'),syncRecovery=()=>{
  for(const b of meta.querySelectorAll(':scope > button'))recoveryActions.append(b);
  recovery.hidden=!recoveryActions.childElementCount;if(recovery.hidden)recovery.open=false;
  recoveryState.title=recoveryState.textContent;
 };
 new MutationObserver(syncRecovery).observe(meta,{childList:true,subtree:true,characterData:true});syncRecovery();
 const exportButton=[...headerActions.children].find(e=>e.tagName==='BUTTON'&&e.textContent.trim()==='Export');
 exportButton?.classList.add('edge-export');
 const compare=toolbar.querySelector('.view-switch'),slider=lower.querySelector('#compare');
 const compareControls=create('div','edge-compare');
 compare.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.classList.contains('active'))));
 compareControls.append(compare,slider.closest('div'));
 const topStatus=create('div','edge-status');
 topStatus.append(state);
 const utility=create('details','edge-utility'),summary=create('summary','','···');summary.title='Options for canvas';summary.setAttribute('aria-label','Options for canvas');
 const utilityPanel=create('div','edge-pop edge-utility-panel'),statusDetail=create('p','edge-status-detail');utilityPanel.append(statusDetail,$('#previewQuality'),$('#inspectPixels'),$('#diagnostics'),$('#retry'),$('#safeReset'));
 utility.append(summary,utilityPanel);
 const variants=$('.variants');variants.classList.add('edge-pop','edge-variants');variants.id='edge-variants';variants.hidden=true;
 const variantsButton=makeButton('Variants','Variants',()=>setVariants(variants.hidden),'edge-variants-toggle');
 variantsButton.setAttribute('aria-controls',variants.id);variantsButton.setAttribute('aria-expanded','false');
 const count=()=>{const n=$('#variantGrid').childElementCount;variantsButton.textContent=n?'Variants '+n+' ▴':'Variants ▴';};
 new MutationObserver(count).observe($('#variantGrid'),{childList:true});
 const closeVariants=makeButton('×','Close variants',()=>setVariants(false,true),'edge-variants-close');
 variants.querySelector('.variant-heading').append(closeVariants);
 function setVariants(open,restore=false){variants.hidden=!open;variantsButton.setAttribute('aria-expanded',String(open));if(open){utility.open=false;$('#captureVariant').focus();}else if(restore)variantsButton.focus();}
 const tools=create('div','edge-tools');
 tools.append($('#zoom'),$('#finalPreview'),variantsButton,utility,$('#cancelExport'));if(exportButton)tools.append(exportButton);
 const focus=makeButton('⛶','Focus on canvas',()=>setFocus(!body.classList.contains('edge-focus')),'edge-focus-toggle');
 focus.setAttribute('aria-pressed','false');
 function setFocus(on){body.classList.toggle('edge-focus',on);focus.setAttribute('aria-pressed',String(on));setVariants(false);utility.open=false;if(on)body.removeAttribute('data-edge-panel');}
 const dock=create('div','edge-dock');dock.append(switches,focus,topStatus);
 lower.replaceChildren(dock,compareControls,tools,variants);
 const mobileModes=makeButton('Menu','Menu and stack',()=>stackToggle.click(),'edge-mobile-menu');dock.prepend(mobileModes);
 const mobileOpen=makeButton('Open','Open image or video',()=>importer.click(),'opening-mobile');
 const mobileBar=create('div','opening-bar');
 mobileOpen.textContent='＋ Open image or video';
 mobileBar.append(logo.cloneNode(),mobileOpen);workspace.prepend(mobileBar);
 api.onSource(({demo=false}={})=>{mobileOpen.textContent=demo?'＋ Open image or video':'↻ Replace image or video';mobileOpen.setAttribute('aria-label',importer.title);mobileOpen.title=importer.title;});
 const batchBack=$('#batchWorkspace').firstElementChild;
 main.classList.add('edge-layout');body.classList.add('edge-workspace');
 toolbar.remove();header.hidden=true;
 const expandCompare=()=>{const split=compare.querySelector('[data-view=split]');slider.closest('div').hidden=split?.getAttribute('aria-pressed')!=='true';};
 if(compare.querySelector('[data-view=split]'))new MutationObserver(expandCompare).observe(compare.querySelector('[data-view=split]'),{attributes:true,attributeFilter:['aria-pressed']});
 expandCompare();
 const setIssue=()=>{const issue=/error|unavailable|failed|exceeds|invalid|retry|maximum|interrupted/i.test(state.textContent);topStatus.classList.toggle('edge-issue',issue);state.title=state.textContent;statusDetail.textContent=state.textContent;summary.setAttribute('aria-label',issue?'Canvas options · '+state.textContent:'Options for canvas');summary.textContent=issue?'Options!':'···';};
 new MutationObserver(setIssue).observe(state,{childList:true,characterData:true,subtree:true});setIssue();
 new MutationObserver(()=>{focus.setAttribute('aria-pressed',String(body.classList.contains('edge-focus')));}).observe(body,{attributes:true,attributeFilter:['class']});
 const sidebarPop='.edge-recovery,.edge-stack-menu,.edge-stack-row-menu';
 document.addEventListener('pointerdown',e=>{for(const menu of left.querySelectorAll(sidebarPop))if(menu.open&&!menu.contains(e.target))menu.open=false;if(!variants.hidden&&!variants.contains(e.target)&&!variantsButton.contains(e.target))setVariants(false);if(utility.open&&!utility.contains(e.target))utility.open=false;});
 utility.addEventListener('toggle',()=>{if(utility.open)setVariants(false);});
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.isComposing||document.querySelector('dialog[open]'))return;
  if(e.key==='Escape'){
   const menu=[...left.querySelectorAll(sidebarPop)].find(d=>d.open);if(menu){menu.open=false;menu.querySelector('summary').focus();return;}
   if(!variants.hidden)setVariants(false,true);
   else if(utility.open){utility.open=false;summary.focus();}
   else if(body.classList.contains('edge-focus')){setFocus(false);focus.focus();}
   else if(body.getAttribute('data-edge-panel')){const panel=body.getAttribute('data-edge-panel');body.removeAttribute('data-edge-panel');(panel==='stack'?stackToggle:inspectorToggle).focus();}
  }else if(e.key.toLowerCase()==='f'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.target.closest('input,textarea,select,[contenteditable]')&&!workspace.hidden){
   e.preventDefault();focus.click();
  }
 });
 workspace.addEventListener('edge-mode',()=>{if(workspace.hidden){setVariants(false);setFocus(false);batchBack.focus();}});
}
