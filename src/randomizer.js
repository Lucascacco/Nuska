import {insertNode} from './graph.js?v=4.1.1';
import {nodeBase} from './flow.js?v=4.1.1';
import {effectCatalog} from './materials.js?v=4.1.1';

const families={
 Analogico:['analogError','damagedVHS','tvStatic','composite','fmSignal','trackingRoll','filmTransport','filmColor'],
 Colore:['cyanotype','duotone','posterize','invert','riso'],
 Deformazioni:['waveWarp','swirl','skew','glass','lensWarp','scaleXY','edgeWarp'],
 Texture:['grain','paper','litho','toner','scanlines','thermalPrint'],
 Luce:['glow','vignette','emboss','blur','barrelBlur']
};
const pick=list=>list[Math.floor(Math.random()*list.length)];

export function initRandomizer({state,source,anchor,commit,renderSettings=s=>s}){
 const dialog=document.createElement('dialog');
 dialog.className='studio-drawer randomizer';
 dialog.innerHTML='<button type="button" data-close>Chiudi ×</button><h2>Randomizza</h2><fieldset><legend>Categorie</legend></fieldset><label>Intensità <input type="range" min="5" max="100" value="60"></label><div class="random-actions"><button data-generate>Genera combinazioni</button><button data-vary>Varia parametri</button></div><div class="random-grid"></div><div data-locks></div><p role="status"></p><button data-apply>Applica allo stack</button>';
 document.body.append(dialog);
 const get=s=>dialog.querySelector(s),grid=get('.random-grid'),status=get('[role=status]'),locks=get('[data-locks]');
 for(const name of Object.keys(families)){
  const label=document.createElement('label'),check=document.createElement('input');
  check.type='checkbox';check.checked=true;check.value=name;label.append(check,name);get('fieldset').append(label);
 }
 let recipes=[],selected=0,locked=new Set(),worker=null,version=0,base,after,frame,ratio;
 function stop(){version++;worker?.terminate();worker=null;}
 dialog.onclose=()=>{stop();frame=null;base=null;recipes=[];};
 get('[data-close]').onclick=()=>dialog.close();
 function draft(recipe){
  const s=structuredClone(base);let id=after;
  for(const effect of recipe){
   const node={...nodeBase('effect'),effect:{...effect,enabled:true,stage:'post',opacity:100,blend:'normal',mask:'all'}};
   insertNode(s,node,id);id=node.id;
  }
  return {s,id};
 }
 function choose(index){
  selected=index;
  [...grid.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  locks.replaceChildren('Blocca nella prossima generazione ');
  for(const effect of recipes[index]){
   const label=document.createElement('label'),check=document.createElement('input');
   check.type='checkbox';check.checked=locked.has(effect.type);
   check.onchange=()=>check.checked?locked.add(effect.type):locked.delete(effect.type);
   label.append(check,effectCatalog[effect.type].name);locks.append(label);
  }
  locked=new Set(recipes[index].filter(e=>locked.has(e.type)).map(e=>e.type));
  get('[data-vary]').disabled=false;
  get('[data-apply]').disabled=false;
 }
 async function generate(vary=false){
  const pool=[...dialog.querySelectorAll('fieldset :checked')].flatMap(c=>families[c.value]);
  const prior=recipes[selected]||[],capacity=Math.min(3,32-base.nodes.length);
  if(!capacity||!pool.length&&!vary&&!locked.size){status.textContent=capacity?'Seleziona almeno una categoria.':'Stack pieno (32 blocchi).';return;}
  stop();const generation=version;
  const amount=()=>Math.max(1,Math.round(+get('[type=range]').value*(.25+.75*Math.random())));
  recipes=Array.from({length:4},()=>{
   if(vary)return prior.map(e=>locked.has(e.type)?{...e}:{type:e.type,amount:amount()});
   const length=Math.min(capacity,Math.max(...prior.map((e,i)=>locked.has(e.type)?i+1:0),2+Math.floor(Math.random()*2)));
   const available=pool.filter(type=>!locked.has(type)),recipe=[];
   for(let i=0;i<length;i++){
    const fixed=prior[i];
    if(fixed&&locked.has(fixed.type)){recipe.push(fixed);continue;}
    if(!available.length)continue;
    const type=pick(available);
    available.splice(available.indexOf(type),1);
    recipe.push({type,amount:amount()});
   }
   return recipe;
  });
  grid.replaceChildren();locks.replaceChildren();get('[data-apply]').disabled=get('[data-vary]').disabled=true;
  status.textContent='Calcolo delle quattro anteprime…';
  worker=new Worker(new URL('./worker.js?v=4.1.1',import.meta.url),{type:'module'});
  const active=worker;
  try{
   for(const [index,recipe] of recipes.entries()){
    const bitmap=await createImageBitmap(frame);
    if(generation!==version){bitmap.close();return;}
    const result=await new Promise((resolve,reject)=>{
     active.onmessage=({data})=>data.error?reject(Error(data.error)):resolve(data.bitmap);
     active.onerror=()=>reject(Error('Anteprima indisponibile'));
     active.postMessage({id:index,bitmap,size:[frame.width,frame.height],ratio,settings:renderSettings(draft(recipe).s)},[bitmap]);
    });
    if(generation!==version){result.close();return;}
    const button=document.createElement('button'),canvas=document.createElement('canvas');
    canvas.width=result.width;canvas.height=result.height;canvas.getContext('2d').drawImage(result,0,0);result.close();
    button.append(canvas,recipe.map(e=>effectCatalog[e.type].name).join(' → '));
    button.onclick=()=>choose(index);grid.append(button);
   }
   choose(0);status.textContent='Seleziona una variante.';
  }catch(e){if(generation===version)status.textContent=e.message;}
  finally{active.terminate();if(worker===active)worker=null;}
 }
 get('[data-generate]').onclick=()=>generate();
 get('[data-vary]').onclick=()=>generate(true);
 get('[data-apply]').onclick=()=>{const {s,id}=draft(recipes[selected]);commit(s,id);dialog.close();};
 return ()=>{
  const image=source();if(!image)return;
  base=structuredClone(state());after=anchor()||base.graph.output||'source';locked.clear();recipes=[];selected=0;
  frame=document.createElement('canvas');ratio=Math.min(1,320/Math.max(image.width,image.height));
  frame.width=Math.max(1,Math.round(image.width*ratio));frame.height=Math.max(1,Math.round(image.height*ratio));
  frame.getContext('2d').drawImage(image,0,0,frame.width,frame.height);
  grid.replaceChildren();locks.replaceChildren();get('[data-apply]').disabled=get('[data-vary]').disabled=true;
  dialog.showModal();generate();
 };
}
