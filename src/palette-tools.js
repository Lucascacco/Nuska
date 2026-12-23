export const palettes={
 'Paper and ink':['#17191b','#e2e4d8'],
 'Phosphors':['#09120d','#17482c','#62a65a','#dcf4a3'],
 'Electric night':['#130f2b','#43316c','#d452ad','#f5b787','#e8f5ed'],
 'Hot print':['#24232b','#9c4146','#df8556','#efc980','#f5eed8'],
 'Grays · 8':Array.from({length:8},(_,i)=>'#'+Math.round(i*255/7).toString(16).padStart(2,'0').repeat(3))
};
export function parsePalette(text){let colors;if(text.trim().startsWith('GIMP Palette'))colors=text.split(/\r?\n/).flatMap(line=>{const m=line.match(/^\s*(\d+)\s+(\d+)\s+(\d+)(?:\s|$)/);if(!m)return[];const v=m.slice(1).map(Number);if(v.some(x=>x>255))throw Error('GPL color not valid');return['#'+v.map(x=>x.toString(16).padStart(2,'0')).join('')];});else{const doc=JSON.parse(text);colors=Array.isArray(doc)?doc:doc.colors;}if(!Array.isArray(colors)||colors.length<2||colors.length>32||colors.some(c=>typeof c!=='string'||!/^#[0-9a-f]{6}$/i.test(c)))throw Error('Palette: 2 to 32 colors HEX');return colors;}
export function paletteGPL(colors){return 'GIMP Palette\nName: NUSKA\nColumns: 8\n#\n'+colors.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)).join(' ')+'\t'+c).join('\n');}
export function extractColors(data,count=8){const bins=new Map();for(let i=0;i<data.length;i+=4){if(data[i+3]<128)continue;const c=[0,1,2].map(k=>Math.min(255,Math.round(data[i+k]/24)*24)),key=c.join(',');bins.set(key,(bins.get(key)||0)+1);}const colors=[];for(const [key]of [...bins].sort((a,b)=>b[1]-a[1])){const c=key.split(',').map(Number);if(colors.every(v=>v.reduce((s,x,k)=>s+(x-c[k])**2,0)>1200))colors.push(c);if(colors.length===count)break;}if(colors.length<2)throw Error('At least two distinct colors are needed in the source');return colors.map(c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join(''));}
export function paletteControls(host,p,source,change,extract){const select=document.createElement('select');select.ariaLabel='Built-in palettes';select.add(new Option('Built-in palettes…',''));for(const key of Object.keys(palettes))select.add(new Option(key,key));select.onchange=()=>{if(select.value){p.palette=[...palettes[select.value]];p.mode='palette';change(true);}};host.append(select);
 const button=(label,run)=>{const b=document.createElement('button');b.textContent=label;b.onclick=async()=>{try{await run();}catch(e){document.querySelector('#status').textContent=e.message;}};host.append(b);};
 const save=(text,name,type)=>{const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);};
 button('Extract palette…',extract);
 button('Export JSON palette',()=>save(JSON.stringify({colors:p.palette},null,2),'palette.json','application/json'));
 button('Export GPL palette',()=>save(paletteGPL(p.palette),'palette.gpl','text/plain'));
 const input=document.createElement('input');input.type='file';input.accept='.json,.gpl';input.hidden=true;input.onchange=async()=>{try{const file=input.files[0];if(!file)return;if(file.size>64000)throw Error('Palette over 64 KB');p.palette=parsePalette(await file.text());p.mode='palette';change(true);}catch(e){document.querySelector('#status').textContent=e.message;}finally{input.value='';}};host.append(input);button('Import JSON / GPL palette',()=>input.click());
}

export function sourceColors(s,count){
 if(!s)throw Error("Open an image first");
 if(count===4){const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d');ctx.drawImage(s,0,0,64,64);const d=ctx.getImageData(0,0,64,64).data,bins=new Map();for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;const rgb=[d[i],d[i+1],d[i+2]].map(v=>Math.min(255,Math.round(v/32)*32));const key=rgb.join(',');bins.set(key,(bins.get(key)||0)+1);}const ranked=[...bins].sort((a,b)=>b[1]-a[1]),chosen=[];for(const [key]of ranked){const color=key.split(',').map(Number);if(chosen.every(c=>c.reduce((sum,v,k)=>sum+(v-color[k])**2,0)>2000))chosen.push(color);if(chosen.length===4)break;}return chosen.map(c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join(''));}
 const image=s;const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');ctx.drawImage(image,0,0,128,128);return extractColors(ctx.getImageData(0,0,128,128).data);
}
