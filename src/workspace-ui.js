import {stopFieldEditor} from './field-editor.js?v=4.1.1';
/** Reorganize existing controls without duplicating state or event handlers. */
export function organizeWorkspace(){
 const $=s=>document.querySelector(s),left=$('.left'),right=$('.right');
 const tabs=document.createElement('nav');tabs.className='studio-tabs';tabs.ariaLabel='Aree dello studio';tabs.setAttribute('role','tablist');
 const panels={};for(const[key,label]of [['source','01 Sorgente'],['pattern','02 Retino / ASCII'],['color','03 Colore'],['effects','04 Effetti'],['output','05 Output']]){const panel=document.createElement('section');panel.className='studio-panel';panel.id='panel-'+key;panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby','tab-'+key);panels[key]=panel;const b=document.createElement('button');b.textContent=label;b.id='tab-'+key;b.setAttribute('role','tab');b.setAttribute('aria-controls',panel.id);b.onclick=()=>activate(key);tabs.append(b);}
 function activate(key){stopFieldEditor();for(const[k,p]of Object.entries(panels))p.hidden=k!==key;[...tabs.children].forEach((b,i)=>{const active=Object.keys(panels)[i]===key;b.setAttribute('aria-selected',active);b.classList.toggle('active',active);b.tabIndex=active?0:-1;});}
 tabs.onkeydown=e=>{if(!['ArrowDown','ArrowUp','ArrowRight','ArrowLeft'].includes(e.key))return;e.preventDefault();const keys=Object.keys(panels),index=[...tabs.children].indexOf(document.activeElement),next=(index+(['ArrowDown','ArrowRight'].includes(e.key)?1:-1)+keys.length)%keys.length;activate(keys[next]);tabs.children[next].focus();};
 // Move contiguous semantic sections into their destination.
 let target='source';for(const node of [...left.children]){if(node.classList.contains('section-heading')){if(node.textContent.includes('ALGORITMO'))target='pattern';if(node.textContent.includes('PRESET'))target='output';}if(node.classList.contains('lab-tools'))continue;panels[target].append(node);}
 target='pattern';for(const node of [...right.children]){if(node.id==='creative'){panels.effects.append(node);continue;}if(node.id==='asciiPanel'){panels.pattern.append(node);continue;}if(node.classList.contains('section-heading')){if(node.textContent.includes('REGOLAZIONI'))target='pattern';if(node.textContent.includes('COLORE'))target='color';if(node.textContent.includes('OUTPUT'))target='output';}panels[target].append(node);}
 right.append(...Object.values(panels));
 const lab=$('.lab-tools');if(lab){target='source';for(const node of [...lab.children]){if(node.classList.contains('section-heading')){if(node.textContent.includes('COMPOSIZIONE'))target='source';if(node.textContent.includes('SORGENTE'))target='source';if(node.textContent.includes('LAB /'))continue;}
 const id=node.id;if(['browseFx'].includes(id))panels.effects.prepend(node);else if(['previewExports','saveProject','openProject'].includes(id))panels.output.append(node);else panels[target].append(node);}lab.remove();}
 for(const key of ['contrast','brightness','gamma'])panels.color.prepend($('#control-'+key).closest('label'));
 const bands=$('#bands'),heading=bands.previousElementSibling;panels.pattern.append(heading,bands);
 const colorHint=document.createElement('p');colorHint.className='hint';colorHint.textContent='Le regolazioni tonali precedono il retino. Aggiungi un LUT per il color grading, prima o dopo gli altri effetti.';panels.color.prepend(colorHint);
 const lut=document.createElement('button');lut.textContent='＋ LUT / color grading';lut.onclick=()=>{activate('effects');$('#effectType').value='lut';$('#addEffect').click();};panels.color.append(lut);
 left.replaceChildren(tabs);left.classList.add('navigation-rail');right.replaceChildren(...Object.values(panels));
 const legend=document.createElement('p');legend.className='pipeline-note';legend.textContent='Sorgente → effetti PRE → retino / ASCII → effetti POST → export';$('.toolbar').after(legend);
 document.querySelector('h1').textContent='Forma, colore, materia.';$('.brand small').textContent='2.6 / MASK & MOTION';activate('effects');
}
