import {effectCatalog} from './materials.js?v=4.1.1';
import {stopFieldEditor} from './field-editor.js?v=4.1.1';

const $=s=>document.querySelector(s);
const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b;};
const heading=text=>{const h=document.createElement('h2');h.textContent=text;return h;};

/** Presentation adapter: preserves the 2.6 settings, rendering and control handlers. */
export function initStackWorkspace(){
 document.body.classList.add('stack-workspace');
 const right=$('.right'),rail=$('.left'),panels=Object.fromEntries(['source','pattern','color','effects','output'].map(k=>[k,$('#panel-'+k)]));
 const legacyTabs=$('.studio-tabs');legacyTabs.hidden=true;
 const stack=document.createElement('section');stack.id='studioStack';
 const inspector=document.createElement('section');inspector.id='studioInspector';
 const content=document.createElement('div');content.id='inspectorContent';
 const title=heading('Retino / ASCII');inspector.append(title,content);
 const stackList=document.createElement('div');stackList.id='studioStackList';
 stack.append(heading('Stack effetti'),button('＋ Aggiungi effetto · Spazio',()=>openLibrary()),stackList);
 right.prepend(inspector);
 const parking=document.createElement('div');parking.hidden=true;parking.id='controlParking';right.append(parking);
 parking.append(...Object.values(panels));
 let selected='pattern',selectedIndex=-1,lastCount=0,pendingIndex=null,workspace='image';
 const drawer=document.createElement('dialog');drawer.className='studio-drawer';
 const drawerTitle=heading('Assets'),drawerBody=document.createElement('div');
 drawer.append(button('Chiudi ×',()=>drawer.close()),drawerTitle,drawerBody);document.body.append(drawer);
 let drawerPanel=null;
 drawer.addEventListener('close',()=>{if(drawerPanel){parking.append(drawerPanel);drawerPanel.hidden=true;drawerPanel=null;}});
 function openPanel(key,label){if(drawer.open)drawer.close();const panel=panels[key];drawerPanel=panel;panel.hidden=false;drawerTitle.textContent=label;drawerBody.replaceChildren(panel);drawer.showModal();}
 // Keep legacy integration points for video export and batch launchers.
 $('#tab-output').onclick=()=>openPanel('output','Esporta');
 const exportButton=$('#export');const exportLauncher=button('Esporta ↗',()=>openPanel('output','Esporta'));exportLauncher.className='primary';exportButton.before(exportLauncher);panels.output.append(exportButton);
 const presetPanel=document.createElement('section');presetPanel.id='panel-presets';panels.presets=presetPanel;parking.append(presetPanel);
 for(const id of ['presets','savePreset','deletePreset','downloadPresets','importPresets','saveProject','openProject'])presetPanel.append($('#'+id));
 const bulkPanel=document.createElement('section');bulkPanel.id='panel-batch';panels.batch=bulkPanel;parking.append(bulkPanel);bulkPanel.append($('#bulkAction'));$('#bulkAction').open=true;
 for(const b of [...$('.header-actions').children])if(b.textContent==='Bulk action')b.remove();
 rail.replaceChildren(legacyTabs);
 const nav=document.createElement('nav');nav.className='workflow-nav';nav.ariaLabel='Strumenti';
 for(const [label,tip,fn]of [['▧','Assets',()=>openPanel('source','Assets · sorgenti e composizione')],['☷','Stack effetti',()=>showStack()],['◇','Preset e progetti',()=>openPanel('presets','Preset e progetti')],['↶','Annulla',()=>$('#undo').click()],['↷','Ripeti',()=>$('#redo').click()]]){const b=button(label,fn);b.title=tip;b.ariaLabel=tip;nav.append(b);}
 rail.append(nav,stack);
 function showStack(){document.body.classList.remove('stack-collapsed','compact-inspector');}
 function showInspector(){right.hidden=false;document.body.classList.add('compact-inspector');}
 const panelSwitch=document.createElement('div');panelSwitch.className='panel-switch';panelSwitch.ariaLabel='Pannelli di lavoro';
 panelSwitch.append(button('Stack',showStack),button('Inspector',showInspector));$('.header-actions').prepend(panelSwitch);
 const collapse=button('Nascondi stack',()=>document.body.classList.add('stack-collapsed'));collapse.className='text-button';stack.prepend(collapse);
 const modes=document.createElement('div');modes.className='workspace-modes';
 const batchArea=document.createElement('section');batchArea.id='batchWorkspace';batchArea.hidden=true;batchArea.append(heading('Batch · elaborazione immagini'));
 $('.workspace').before(batchArea);
 function setWorkspace(mode){workspace=mode;for(const b of modes.children)b.setAttribute('aria-pressed',b.dataset.mode===mode);$('.workspace').hidden=mode==='batch';batchArea.hidden=mode!=='batch';if(mode==='batch'){bulkPanel.hidden=false;batchArea.append(bulkPanel);}else{parking.append(bulkPanel);bulkPanel.hidden=true;}if(mode==='video'&&$('.video-timeline').hidden)openPanel('source','Importa un video');}
 for(const [key,label]of [['image','Immagine'],['video','Video'],['batch','Batch']]){const b=button(label,()=>setWorkspace(key));b.dataset.mode=key;modes.append(b);}
 $('.toolbar').prepend(modes);
 const modeClone=button('← Torna al canvas',()=>setWorkspace($('.video-timeline').hidden?'image':'video'));batchArea.prepend(modeClone);
 new MutationObserver(()=>{if(workspace!=='batch')setWorkspace($('.video-timeline').hidden?'image':'video');}).observe($('.video-timeline'),{attributes:true,attributeFilter:['hidden']});
 // Independent side panels: stack on the left, parameters on the right.
 const resize=document.createElement('input');resize.type='range';resize.min=280;resize.max=320;resize.value=300;resize.ariaLabel='Larghezza pannello';resize.oninput=()=>document.documentElement.style.setProperty('--inspector-width',resize.value+'px');
 const hide=button('Nascondi Inspector',()=>{right.hidden=true;document.body.classList.remove('compact-inspector');});hide.className='text-button';right.prepend(hide,resize);
 $('.brand small').textContent='2.7.1 BETA / STACK STUDIO';$('h1').textContent='Il tuo spazio creativo.';
 $('.pipeline-note').textContent='PRE → Retino e colore → POST · seleziona un blocco per modificarlo';
 function parkControls(){for(const key of ['pattern','color']){parking.append(panels[key]);panels[key].hidden=true;}content.replaceChildren();}
 function selectCore(key){stopFieldEditor();selected=key;selectedIndex=-1;parkControls();panels[key].hidden=false;content.append(panels[key]);title.textContent=key==='pattern'?'Retino / ASCII':'Colore e tono';markSelected();}
 function markSelected(){stackList.querySelectorAll('[data-selection]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.selection===(selected==='effect'?'effect-'+selectedIndex:selected)));}
 function selectEffect(i){stopFieldEditor(false);selected='effect';selectedIndex=i;parkControls();const card=$('#effectStack').children[i];if(!card){selectCore('pattern');return;}title.textContent=card.querySelector('.effect-title span')?.textContent||'Effetto';const controls=card._inspectorControls||[];content.append(...controls);markSelected();}
 function rebuild(){
  const cards=[...$('#effectStack').children];if(pendingIndex!==null){selected='effect';selectedIndex=pendingIndex;pendingIndex=null;}else if(cards.length>lastCount){selected='effect';selectedIndex=cards.length-1;}lastCount=cards.length;
  stackList.replaceChildren();
  const core=(key,label)=>{const b=button(label,()=>{showInspector();selectCore(key);});b.dataset.selection=key;b.className='stack-core';stackList.append(b);};
  const addRows=phase=>cards.forEach((card,i)=>{const summary=card.querySelector('summary'),pos=card.querySelector('[aria-label="Posizione effetto"]');if((pos?.value||'post')!==phase)return;
   const row=document.createElement('div');row.className='stack-row';const check=summary.querySelector('input');const choose=button(summary.querySelector('span').textContent,()=>{showInspector();selectEffect(i);});choose.dataset.selection='effect-'+i;
   const badge=document.createElement('small');badge.textContent=phase.toUpperCase()+(card.querySelector('[aria-label="Maschera effetto"]')?.value?' · Maschera':'');
   row.append(check,choose,badge);const actions=document.createElement('div');actions.className='stack-actions';actions.append(...summary.querySelectorAll('button'));row.append(actions);stackList.append(row);
   card._inspectorControls=[...card.children].filter(n=>n!==summary);
   // Keep common controls visible; collapse specialized controls and motion one level deep.
   const advanced=card.querySelector('.advanced-controls');if(advanced&&advanced.children.length>3){const more=document.createElement('details'),s=document.createElement('summary');s.textContent='Parametri avanzati';more.append(s,...[...advanced.children].slice(3));advanced.append(more);}
   for(const b of actions.children){const action=b.onclick;b.onclick=e=>{selected='effect';pendingIndex=+b.dataset.target;action(e);};}
  });
  addRows('pre');core('color','◐ Colore e tono · fase retino');core('pattern','▦ Retino / ASCII');addRows('post');
  if(selected==='effect')selectEffect(Math.min(selectedIndex,cards.length-1));else selectCore(selected);
 }
 document.addEventListener('dither-stack-rendered',rebuild);
 // Parameters moved into the Inspector still use the original handlers and data.
 content.addEventListener('change',e=>{if(e.target.matches('[aria-label="Posizione effetto"]')){const index=selectedIndex;$('#effectStack').onrequestrefresh();selectedIndex=index;}});
 const library=document.createElement('dialog');library.className='quick-add';
 const search=document.createElement('input');search.placeholder='Cerca effetti, retini, ASCII…';search.ariaLabel='Cerca nella libreria effetti';
 const category=document.createElement('select');category.ariaLabel='Categoria effetti';category.add(new Option('Tutte le categorie',''));category.add(new Option('Preferiti','favorites'));category.add(new Option('Retino / ASCII','pattern'));
 for(const group of new Set(Object.values(effectCatalog).map(e=>e.group)))category.add(new Option(group,group));
 const results=document.createElement('div');results.className='quick-results';const notice=document.createElement('p');notice.role='status';
 library.append(button('Chiudi ×',()=>library.close()),heading('Aggiungi effetto'),search,category,notice,results);document.body.append(library);
 let favorites=new Set();try{favorites=new Set(JSON.parse(localStorage.getItem('dither-favorites')||'[]'));}catch{}
 function list(){results.replaceChildren();const query=search.value.toLocaleLowerCase();
  const entries=[...$('#algorithms').children].map(b=>({id:'pattern:'+b.dataset.algorithm,name:b.childNodes[1]?.textContent||b.textContent,group:'pattern',apply:()=>{b.click();selectCore('pattern');}}));
  entries.push(...Object.entries(effectCatalog).map(([id,meta])=>({id,name:meta.name,group:meta.group,apply:()=>{if($('#addEffect').disabled){notice.textContent='Limite raggiunto: rimuovi un effetto (massimo 12).';return false;}$('#effectType').value=id;$('#addEffect').click();}})));
  for(const entry of entries){if(!((entry.name+' '+entry.group).toLocaleLowerCase().includes(query))||category.value&&(category.value==='favorites'?!favorites.has(entry.id):entry.group!==category.value))continue;
   const row=document.createElement('div'),add=button(entry.name,()=>{if(entry.apply()!==false){showInspector();library.close();}}),star=button(favorites.has(entry.id)?'★':'☆',()=>{favorites.has(entry.id)?favorites.delete(entry.id):favorites.add(entry.id);try{localStorage.setItem('dither-favorites',JSON.stringify([...favorites]));}catch{}list();});star.ariaLabel='Preferito: '+entry.name;star.setAttribute('aria-pressed',favorites.has(entry.id));row.append(add,star);results.append(row);
  }if(!results.children.length)notice.textContent='Nessun effetto trovato.';else notice.textContent=results.children.length+' risultati · il retino sostituisce quello attuale';
 }
 function openLibrary(){if(document.querySelector('dialog[open]'))return;search.value='';list();library.showModal();search.focus();}
 search.oninput=list;category.onchange=list;search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();results.querySelector('button')?.click();}if(e.key==='ArrowDown'){e.preventDefault();results.querySelector('button')?.focus();}};
 $('#browseFx').onclick=openLibrary;
 document.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select,button,summary,[contenteditable="true"],dialog')){e.preventDefault();openLibrary();}});
 const shared=document.createElement('details'),sharedTitle=document.createElement('summary');sharedTitle.textContent='Gestisci maschere condivise';$('#maskLibrary').hidden=false;shared.append(sharedTitle,$('#maskLibrary'));panels.source.append(shared);
 setWorkspace('image');rebuild();
}

