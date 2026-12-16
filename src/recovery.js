// One atomic IndexedDB record: source pixels, settings and named variants.
const database='dither-stack-recovery-v1';
async function db(){return new Promise((resolve,reject)=>{const r=indexedDB.open(database,1);r.onupgradeneeded=()=>r.result.createObjectStore('work');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
export async function recoveryStore(action,value){const d=await db();try{return await new Promise((resolve,reject)=>{const tx=d.transaction('work',action==='get'?'readonly':'readwrite'),store=tx.objectStore('work'),r=action==='get'?store.get('latest'):action==='delete'?store.delete('latest'):store.put(value,'latest');tx.oncomplete=()=>resolve(r.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Salvataggio annullato'));});}finally{d.close();}}
export function initRecovery(api){
 const bar=document.createElement('div');bar.className='recovery-bar';const label=document.createElement('span');label.id='saveState';label.textContent='Progetto locale';bar.append(label);document.querySelector('.toolbar').after(bar);
 let ready=false,pending=false,dirty=false,timer,serial=0,saved='',sourceBlob=null,sourceGeneration=0,savedSourceGeneration=0;
 const signature=()=>JSON.stringify([api.getSettings(),api.getVariants()]);
 const markSaved=()=>{saved=signature();savedSourceGeneration=sourceGeneration;dirty=false;label.textContent='Progetto scaricato · recupero locale attivo';};
 async function save(){if(!ready||pending)return;const token=++serial,generation=sourceGeneration,settings=structuredClone(api.getSettings()),variants=structuredClone(api.getVariants()),name=api.getName();try{
  if(!sourceBlob){const source=api.getSource();if(!source)return;if(source.width*source.height>24000000)throw Error('Sorgente oltre 24 MP: salva una copia ridotta');const c=document.createElement('canvas');c.width=source.width;c.height=source.height;c.getContext('2d').drawImage(source,0,0);const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)throw Error('Immagine non salvabile');if(generation!==sourceGeneration)return;sourceBlob=blob;}
  if(token!==serial||generation!==sourceGeneration)return;
  await recoveryStore('put',{image:sourceBlob,settings,variants,name,time:Date.now()});
  if(token!==serial||generation!==sourceGeneration)return;
  label.textContent=(dirty?'● Modifiche non scaricate · ':'')+'Recupero locale aggiornato';
 }catch(e){if(token===serial)label.textContent='Recupero non disponibile: '+e.message;}}
 const changed=()=>{if(!ready)return;serial++;dirty=signature()!==saved||sourceGeneration!==savedSourceGeneration;label.textContent=dirty?'● Modifiche non scaricate':'Progetto scaricato';clearTimeout(timer);timer=setTimeout(save,1200);};
 api.onEdit(changed);document.addEventListener('studio-variants-changed',changed);document.addEventListener('studio-project-saved',markSaved);
 api.onSource(()=>{sourceGeneration++;serial++;sourceBlob=null;if(ready){dirty=true;clearTimeout(timer);timer=setTimeout(save,1600);}});
 window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&dirty){clearTimeout(timer);save();}});
 document.addEventListener('studio-project-opened',()=>{pending=false;bar.querySelectorAll('button').forEach(b=>b.remove());markSaved();changed();});
 document.addEventListener('studio-ready',async()=>{saved=signature();savedSourceGeneration=sourceGeneration;ready=true;pending=true;try{const record=await recoveryStore('get');if(!pending)return;if(!record){pending=false;return;}label.textContent='Sessione recuperabile · '+new Date(record.time).toLocaleString();
  const recover=document.createElement('button'),discard=document.createElement('button');recover.textContent='Riprendi sessione';discard.textContent='Scarta recupero';bar.append(recover,discard);
  recover.onclick=async()=>{recover.disabled=true;try{await api.restoreRecovery(record);sourceBlob=record.image;pending=false;dirty=true;recover.remove();discard.remove();label.textContent='● Sessione recuperata · salva il progetto';}catch(e){label.textContent=e.message;recover.disabled=false;}};
  discard.onclick=async()=>{try{await recoveryStore('delete');pending=false;recover.remove();discard.remove();changed();}catch(e){label.textContent=e.message;}};
 }catch(e){pending=false;label.textContent='Recupero locale non disponibile';}} ,{once:true});
}
