export const palettes={
 'Carta e inchiostro':['#17191b','#e2e4d8'],
 'Fosfori':['#09120d','#17482c','#62a65a','#dcf4a3'],
 'Notte elettrica':['#130f2b','#43316c','#d452ad','#f5b787','#e8f5ed'],
 'Stampa calda':['#24232b','#9c4146','#df8556','#efc980','#f5eed8'],
 'Grigi · 8':Array.from({length:8},(_,i)=>'#'+Math.round(i*255/7).toString(16).padStart(2,'0').repeat(3))
};
export function parsePalette(text){let colors;if(text.trim().startsWith('GIMP Palette'))colors=text.split(/\r?\n/).flatMap(line=>{const m=line.match(/^\s*(\d+)\s+(\d+)\s+(\d+)(?:\s|$)/);if(!m)return[];const v=m.slice(1).map(Number);if(v.some(x=>x>255))throw Error('Colore GPL non valido');return['#'+v.map(x=>x.toString(16).padStart(2,'0')).join('')];});else{const doc=JSON.parse(text);colors=Array.isArray(doc)?doc:doc.colors;}if(!Array.isArray(colors)||colors.length<2||colors.length>32||colors.some(c=>typeof c!=='string'||!/^#[0-9a-f]{6}$/i.test(c)))throw Error('Palette: da 2 a 32 colori HEX');return colors;}
export function paletteGPL(colors){return 'GIMP Palette\nName: NUSKA\nColumns: 8\n#\n'+colors.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)).join(' ')+'\t'+c).join('\n');}
export function extractColors(data,count=8){const bins=new Map();for(let i=0;i<data.length;i+=4){if(data[i+3]<128)continue;const c=[0,1,2].map(k=>Math.min(255,Math.round(data[i+k]/24)*24)),key=c.join(',');bins.set(key,(bins.get(key)||0)+1);}const colors=[];for(const [key]of [...bins].sort((a,b)=>b[1]-a[1])){const c=key.split(',').map(Number);if(colors.every(v=>v.reduce((s,x,k)=>s+(x-c[k])**2,0)>1200))colors.push(c);if(colors.length===count)break;}if(colors.length<2)throw Error('Servono almeno due colori distinti nella sorgente');return colors.map(c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join(''));}
export function paletteControls(host,p,source,change){const select=document.createElement('select');select.ariaLabel='Palette pronte';select.add(new Option('Palette pronte…',''));for(const key of Object.keys(palettes))select.add(new Option(key,key));select.onchange=()=>{if(select.value){p.palette=[...palettes[select.value]];p.mode='palette';change(true);}};host.append(select);
 const button=(label,run)=>{const b=document.createElement('button');b.textContent=label;b.onclick=async()=>{try{await run();}catch(e){document.querySelector('#status').textContent=e.message;}};host.append(b);};
 const save=(text,name,type)=>{const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);};
 button('Estrai 8 colori dalla sorgente',()=>{const image=source();if(!image)throw Error('Importa una sorgente');const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');ctx.drawImage(image,0,0,128,128);p.palette=extractColors(ctx.getImageData(0,0,128,128).data);p.mode='palette';change(true);});
 button('Esporta palette JSON',()=>save(JSON.stringify({colors:p.palette},null,2),'palette.json','application/json'));
 button('Esporta palette GPL',()=>save(paletteGPL(p.palette),'palette.gpl','text/plain'));
 const input=document.createElement('input');input.type='file';input.accept='.json,.gpl';input.hidden=true;input.onchange=async()=>{try{const file=input.files[0];if(!file)return;if(file.size>64000)throw Error('Palette oltre 64 KB');p.palette=parsePalette(await file.text());p.mode='palette';change(true);}catch(e){document.querySelector('#status').textContent=e.message;}finally{input.value='';}};host.append(input);button('Importa palette JSON / GPL',()=>input.click());
}
