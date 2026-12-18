// https://developer.chrome.com/docs/capabilities/web-apis/local-fonts
const faces=new Map();
export function localKey(face){
 const fields=[face?.postscriptName,face?.family,face?.style];
 if(fields.some(s=>typeof s!=='string'||!s.trim()||s.length>256))throw Error('Invalid local font identity');
 return 'local:'+JSON.stringify(fields);
}
export function localAlias(key){
 return 'Local'+Array.from(new TextEncoder().encode(key),b=>b.toString(16).padStart(2,'0')).join('');
}
export function localError(){return Error('Local font unavailable. In Text, click Local fonts to grant access or select a different font.')}
export async function localBytes(key){
 const face=faces.get(key);
 if(!face)throw localError();
 const blob=await face.blob();
 return blob.arrayBuffer();
}
export function localPicker(host,p,change){
 const note=document.createElement('p'),button=document.createElement('button');
 note.className='hint';button.type='button';button.textContent='Local fonts';
 note.setAttribute('role','status');
 const active=p.family==='Local fonts';
 const supported=typeof window.queryLocalFonts==='function';
 const search=document.createElement('input'),list=document.createElement('select');
 search.type='search';search.placeholder='Search local fonts';search.ariaLabel=search.placeholder;
 list.ariaLabel='Local family and style';
 function show(){
  const q=search.value.trim().toLowerCase();
  list.replaceChildren(new Option('Choose a family and style',''));
  for(const [key,face] of faces){
   if(![face.family,face.style,face.postscriptName].join(' ').toLowerCase().includes(q))continue;
   list.add(new Option(face.family+' · '+face.style+' ('+face.postscriptName+')',key));
  }
  if(active&&faces.has(localKey(p.localFace))&&[...list.options].some(o=>o.value===localKey(p.localFace)))list.value=localKey(p.localFace);
  search.hidden=list.hidden=false;
 }
 search.hidden=list.hidden=true;
 search.oninput=show;
 list.onchange=()=>{
  const face=faces.get(list.value);
  if(!face)return;
  const {postscriptName,family,style}=face;
  p.localFace={postscriptName,family,style};p.family='Local fonts';p.weight='normal';change(true);
 };
 note.textContent='Allow access to installed fonts. Files stay on this computer. Projects save only the font name and style.';
 if(active)note.textContent=p.localFace.family+' · '+p.localFace.style+(faces.has(localKey(p.localFace))?'':' — click Local fonts to reconnect before exporting.');
 if(!supported){
  button.disabled=true;
  note.textContent='Local fonts require a supported desktop browser on localhost or HTTPS. Choose a bundled or system font instead.';
 }
 if(faces.size)show();
 button.onclick=async()=>{
  button.disabled=true;
  try{
   const found=await window.queryLocalFonts();
   faces.clear();
   if(!found.length){search.hidden=list.hidden=true;note.textContent='No fonts accessible. Check Local fonts permission in site settings or choose a bundled font.';return}
   for(const f of found.sort((a,b)=>a.family.localeCompare(b.family)||a.style.localeCompare(b.style))){
    try{faces.set(localKey(f),f)}catch{}
   }
   show();
   if(active&&faces.has(localKey(p.localFace))){change(true);return}
   note.textContent=active?'Saved face missing. Select another font.':faces.size+' faces available on this device.';
  }catch{
   note.textContent='Access denied or unavailable. Allow local fonts in site settings, or choose a bundled font.';
  }finally{button.disabled=false}
 };
 host.append(button,note,search,list);
}
