window.addEventListener('load', () => {
  const $ = s => document.querySelector(s);
  const left = $('.left'), right = $('.right'), list = $('#studioStackList');
  if (!list || !$('.edge-project')) return;
  function button(parent, label, run) {
    const b = document.createElement('button');
    b.className = 'compact-only';
    b.textContent = label;
    b.onclick = run;
    parent.append(b);
    return b;
  }
  const menu = button(left,'☰  NUSKA',()=> {
    menu.setAttribute('aria-expanded',left.classList.toggle('tools-open'));
  });
  menu.id='compactMenu';
  const historyBar=document.createElement('div');historyBar.id='compactHistory';left.append(historyBar);
  for(const key of ['Undo','Redo']){const b=left.querySelector('.workflow-nav [title='+key+']');if(b)historyBar.append(b);}
  menu.setAttribute('aria-expanded','false');
  const openButton=button(left,'OPEN',()=>$('#open').click());
  openButton.id='compactOpen';
  openButton.title='Open image or video';
  function drawSymbol(target,path){
    if(!target)return;
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 18 18');
    svg.setAttribute('aria-hidden','true');
    const line=document.createElementNS(svg.namespaceURI,'path');
    line.setAttribute('d',path);
    svg.append(line);
    target.querySelector('svg')?.remove();
    target.append(svg);
  }

  drawSymbol(historyBar.querySelector('[title=Undo]'),'M7 2L2 7l5 5M2 7h8q6 0 6 6v3');
  drawSymbol(historyBar.querySelector('[title=Redo]'),'M11 2l5 5-5 5M16 7h-8q-6 0-6 6v3');
  button(right,'Export',()=>$('.edge-export').click()).id='compactExport';
  button(right,'RESET',()=>[...right.querySelectorAll('#inspectorContent>button')].find(b=>b.textContent==='Restore block parameters')?.click()).id='compactReset';
  const workspace=$('.workspace');
  const tools=button(workspace,'CANVAS  +',()=>{
    const open=workspace.classList.toggle('show-controls');
    tools.setAttribute('aria-expanded',open);
    tools.textContent=open?'CANVAS  −':'CANVAS  +';
  });
  tools.id='compactTools';
  tools.setAttribute('aria-expanded','false');
  button(workspace,'COMPARE',()=>{
    const split=$('[data-view=split]');
    (split.classList.contains('active') ? $('[data-view=processed]') : split).click();
  }).id='compactCompare';
  const stackToggle=$('.panel-switch button:first-child');
  const inspectorToggle=$('.panel-switch button:last-child');
  const bar=$('.opening-bar');
  function shortcut(parent,id,label,control) {
    const trigger=button(parent,label,()=>{
      control.click();
      closeCanvas();
    });
    trigger.id=id;
    trigger.className='panel-shortcut';
    return trigger;
  }
  shortcut(workspace,'restoreLayers','Layers',stackToggle);
  shortcut(workspace,'restoreInspector','Inspector',inspectorToggle);
  shortcut(bar,'mobileLayers','Layers',stackToggle);
  shortcut(bar,'mobileInspector','Inspector',inspectorToggle);
  function closeCanvas(){
    workspace.classList.remove('show-controls');
    tools.setAttribute('aria-expanded','false');
    tools.textContent='CANVAS  +';
  }
  bar.addEventListener('click',closeCanvas);
  $('.edge-focus-toggle').addEventListener('click',()=>{
    closeCanvas();tools.focus({preventScroll:true});
  });
  $('.panel-switch').addEventListener('click',()=>{
    closeCanvas();tools.focus({preventScroll:true});
  });
  new MutationObserver(()=>{
    for(const [id,control] of [['mobileLayers',stackToggle],['mobileInspector',inspectorToggle]]) {
      $('#'+id).setAttribute('aria-expanded',control.getAttribute('aria-pressed')||'false');
    }
  }).observe($('.panel-switch'),{attributes:true,subtree:true,attributeFilter:['aria-pressed']});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && workspace.classList.contains('show-controls') &&
      !document.querySelector('dialog[open],.edge-variants:not([hidden]),.edge-utility[open]')){
      e.preventDefault();closeCanvas();tools.focus();
    }
  },true);
  function sync() {
    const content=$('#inspectorContent');
    if (!content.querySelector('.more-settings') && content.querySelector('select[aria-label=Pattern]')) {
      const more=button(content,'ADVANCED    +',()=>{
        const open=more.getAttribute('aria-expanded')!=='true';
        more.setAttribute('aria-expanded',open);
        more.textContent=open?'ADVANCED    −':'ADVANCED    +';
      });
      more.classList.add('more-settings');
      more.setAttribute('aria-expanded','false');
      const primary=['Dot size','Angle','Coverage','Spacing','Pattern intensity','Palette'];
      for (const item of content.children) {
        const field=item.querySelector('input[type=range],select');
        const index=primary.indexOf(field?.ariaLabel);
        if(index>=0) item.dataset.priority=index;
        else if(item.matches('.palette-editor')) item.dataset.priority=6;
      }
      content.scrollTop=0;
    }
    const nameField=content.querySelector(':scope > input[aria-label="Block name"]');
    if (nameField && getComputedStyle(tools).display!=='none') {
      const rename=document.createElement('details');
      const label=document.createElement('summary');
      label.textContent='Rename block';
      nameField.replaceWith(rename);
      rename.className='block-rename';
      rename.append(label,nameField);
      const edit=content.querySelector(':scope > .group-edit');
      if (edit) {
        const save=content.querySelector('.group-save');
        const opacity=content.querySelector(':scope > .control');
        opacity.after(rename,save);
      }
      content.scrollTop=0;
    }
    const selected=list.querySelector('.stack-row.selected');
    const rows=[...list.querySelectorAll('.stack-row')];
    rows.forEach((r,i)=>r.dataset.caption=String(i+1).padStart(2,'0')+' / '+(r.dataset.category==='pattern'?'screen':r.dataset.category));
    right.querySelector('.panel-heading').dataset.caption=selected?.dataset.caption||'';
    left.querySelector('.edge-project').dataset.source=String(rows.length+1).padStart(2,'0')+' / SOURCE';
  }
  new MutationObserver(sync).observe($('#inspectorContent'),{childList:true});
  sync();
});
