const choice=(label,v,...opts)=>[label,v,[v,...opts]], paper=['Paper','#faf8ef'],ink=['Ink','#181815'];
const fit=choice('Image fit','Contain','Cover'),grid={columns:['Columns',5,1,6],rows:['Rows',3,1,5],gap:['Spacing %',12,0,30],start:['First number',1,0,9999]};
export const layouts={
 contactSheet:{name:'Contact sheet',fields:{...grid,columns:['Columns',3,1,6],gap:['Spacing %',4,0,20],fit:choice('Image fit','Cover','Contain'),zoom:['Detail zoom %',65,0,200],holes:choice('Perforations','On','Off'),headerText:['Roll','ROLL 01'],footerText:['Format','35 MM'],paper:['Film','#151513'],ink:['Markings','#ebe1c6']}},
 zineCover:{name:'Zine cover',fields:{headerText:['Masthead','FORM'],text:['Subtitle','INDEPENDENT PRINT'],footerText:['Issue','ISSUE 01'],titleSize:['Masthead height %',24,10,40],fit:choice('Image fit','Cover','Contain'),inset:['Margin %',0,0,12],accent:['Band','#ff572b'],paper,ink}},
 specimenCard:{name:'Specimen card',fields:{headerText:['Collection','SPECIMEN'],codeText:['Reference','NO. 0042'],text:['Title','Study 01'],footerText:['Fields · one per line','Series / A\nFormat / Print\nIndex / 042'],inset:['Margin %',5,1,12],fit,paper:['Paper','#e3ddcb'],ink:['Ink','#202b41']}},
 faxPage:{name:'Fax',fields:{headerText:['Heading','FAX TRANSMISSION'],codeText:['Page','P. 01/01'],text:['Optional details','FROM ______   TO ______'],footerText:['Footer','END OF PAGE'],thermal:['Thermal printing %',85,0,100],scan:['Scanlines %',15,0,100],inset:['Margin %',5,1,12],fit,paper,ink}},
 archiveSheet:{name:'Archival composition',fields:{seed:['Seed',42,0,99999],variety:['Variety %',85,0,100],...grid,prefixText:['Code prefix','Arc.'],digits:['Number digits',2,1,5],fit,paper:['Paper','#faf6e9'],ink,cells:['Cells','[]']}}
};
for(const item of Object.values(layouts))item.inputs=1;
export function cellsFor(value){
 const cells=JSON.parse(value);
 if(!Array.isArray(cells)||cells.length>30||value.length>24000000)throw Error('Archive limit · 30 cells / 18 MB');
 for(const c of cells){
  if(!c||typeof c!=='object'||(c.code!=null&&(typeof c.code!=='string'||c.code.length>32))||
   (c.asset!=null&&(typeof c.asset!=='string'||!/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(c.asset)))||
   (c.lock!=null&&(!Number.isInteger(c.lock.seed)||!Number.isInteger(c.lock.variety)||c.lock.variety<0||c.lock.variety>100)))throw Error('Invalid archive cell');
 }
 return cells;
}
export function page(type,w,h){
 const aspect=type==='archiveSheet'?1.5:type==='faxPage' ? .75 : 5/6;
 const W=Math.max(1,Math.min(w,Math.round(h*aspect))),H=Math.max(1,Math.min(h,Math.round(w/aspect)));
 return [Math.floor((w-W)/2),Math.floor((h-H)/2),W,H];
}
export function outputPage(s,w,h){
 const node=s.nodes?.find(n=>n.id===s.graph?.output);
 // Color and pattern passes preserve the archive page on the primary input.
 let current=node;
 for(let i=0;current&&i<s.nodes.length;i++){
  if(current.enabled&&current.kind==='composition'){
   if(current.type==='archiveSheet')return page(current.type,w,h);
   break;
  }
  if(current.enabled&&!['effect','adjustment','pattern'].includes(current.kind))break;
  const input=s.graph?.inputs?.[current.id]?.a;
  current=s.nodes.find(n=>n.id===input);
 }
 return node?.enabled&&Object.hasOwn(layouts,node.type)&&node.kind==='composition'?page(node.type,w,h):[0,0,w,h];
}
const palettes=[['#161715','#db4932','#fcebcf'],['#13214b','#357b9d','#fff1bf'],['#102918','#34996d','#ffda64'],['#461e32','#ed7380','#ffead2'],['#160f36','#7345c6','#e6f3aa'],['#1a1918','#958875','#fffdf1']];
function variant(seed,i){
 let x=Math.imul(i+11,0x9e3779b1)^Math.imul(seed+1,0x85ebca6b);
 x=Math.imul(x^(x>>>16),0x7feb352d);return (x^(x>>>15))>>>0;
}
export async function drawLayout(ctx,img,type,p,ratio){
 const [left,top,w,h]=page(type,img.width,img.height);
 ctx.save();ctx.translate(left,top);ctx.fillStyle=p.paper;ctx.fillRect(0,0,w,h);
 const u=Math.min(w,h),m=w*(p.inset??4)/100,inner=w-2*m;
 function print(text,x,y,size,width,align='left',font='monospace'){
  if(!text)return;
  ctx.fillStyle=p.ink;ctx.font=font.includes('SIZE')?font.replace('SIZE',size+'px'):size+'px '+font;
  ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(text,x,y,width);
 }
 function line(y){ctx.fillStyle=p.ink;ctx.fillRect(m,y,inner,Math.max(1,u*.002));}
 async function place(x,y,W,H,fx=[],seed=0,source=img,zoom=1,ax=.5,ay=.5){
  let im=source;
  if(typeof source==='string')im=await createImageBitmap(await (await fetch(source)).blob());
  try{
   const scale=(p.fit==='Cover'?Math.max:Math.min)(W/im.width,H/im.height)*zoom;
   const dw=im.width*scale,dh=im.height*scale;
   const X=(W-dw)*ax,Y=(H-dh)*ay;
   if(!fx.length){ctx.save();ctx.beginPath();ctx.rect(x,y,W,H);ctx.clip();ctx.drawImage(im,x+X,y+Y,dw,dh);ctx.restore();return;}
   const tw=Math.max(1,Math.round(Math.min(dw,W))),th=Math.max(1,Math.round(Math.min(dh,H)));
   const tile=new OffscreenCanvas(tw,th),tc=tile.getContext('2d');
   tc.drawImage(im,Math.min(X,0),Math.min(Y,0),dw,dh);
   const frame=tc.getImageData(0,0,tw,th),{applyEffects}=await import('./engine.js?v=4.1.1');
   frame.data.set(applyEffects(frame.data,tw,th,fx.map(e=>({...e,enabled:true})),seed,ratio));
   tc.putImageData(frame,0,0);ctx.drawImage(tile,x+Math.max(X,0),y+Math.max(Y,0),Math.min(dw,W),Math.min(dh,H));
  }finally{if(im!==img)im.close();}
 }
 if(type==='archiveSheet'||type==='contactSheet'){
  const film=type==='contactSheet',cells=film?[]:cellsFor(p.cells);
  const cols=Math.round(p.columns),rows=Math.round(p.rows),cw=inner/cols,ch=h*(film ? .86 : .92)/rows;
  const gap=Math.min(cw,ch)*p.gap/100,fs=Math.min(u*.022,ch*.102,cw*.15);
  if(film){print(p.headerText,m,h*.041,u*.035,inner*.55);print(p.footerText,w-m,h*.041,u*.035,inner*.42,'right');}
  for(let i=0;i<cols*rows;i++){
   const col=i%cols,row=Math.floor(i/cols),x=m+col*cw,y=h*(film ? .09 : .04)+row*ch;
   const c=cells[i]||{},v=c.lock||p,r=variant(v.seed,i),fx=[];
   if(!film&&!c.asset&&v.variety){
    const colors=palettes[r%palettes.length].slice();
    if(r&256)colors.reverse();
    if(r&128)colors[1]=palettes[(r+1+(r>>>18)%5)%palettes.length][1];
    fx.push({type:'gradientmap',amount:v.variety*(.78+(r>>>19)/8191*.22),params:{stops:colors.map((color,k)=>({color,position:k===1?22+((r>>>9)%57):k*50}))}});
   }
   const holes=film&&p.holes==='On';
   if(holes&&!col){
    ctx.fillStyle=p.ink;
    for(let j=0;j<32;j++)ctx.fillRect(m+j*inner/32,y,inner/56,ch*.043);
   }
   const inset=holes?ch*.09:0;
   const z=film&&p.fit==='Cover'?1+((i*7)%11)*p.zoom/350:1;
   await place(x+gap/2,y+inset+gap/2,cw-gap,ch-inset-fs*1.65-gap,fx,r,c.asset||img,z,z===1 ? .5 : col/Math.max(1,cols-1),z===1 ? .5 : row/Math.max(1,rows-1));
   const code=c.code??((p.prefixText??'')+String(Math.round(p.start)+i).padStart(p.digits??2,'0'));
   print(code,x+cw/2,y+ch-fs*.85-gap*.3,fs,cw-gap,'center');
  }
 }else if(type==='zineCover'){
  const band=h*p.titleSize/100,bh=h*.075;
  print(p.headerText,w/2,m+band*.53,band*1.02,inner,'center','900 SIZE Arial');
  ctx.fillStyle=p.accent;ctx.fillRect(m,m+band,inner,bh);
  print(p.text,m+inner*.025,m+band+bh/2,w*.034,inner*.62);print(p.footerText,w-m-inner*.025,m+band+bh/2,w*.034,inner*.29,'right');
  await place(m,m+band+bh,inner,h-2*m-band-bh);
 }else if(type==='specimenCard'){
  print(p.headerText,m,m+h*.025,u*.034,inner*.62);print(p.codeText,w-m,m+h*.025,u*.033,inner*.36,'right');line(m+h*.052);
  const lines=p.footerText.split('\n').slice(0,4),bottom=h-m-lines.length*h*.052;
  await place(m,m+h*.08,inner,bottom-m-h*.19);
  print(p.text,m,bottom-h*.055,u*.09,inner,'left','serif');
  lines.forEach((s,i)=>{line(bottom+i*h*.052);print(s,m,bottom+(i+.5)*h*.052,u*.031,inner);});
 }else{
  print(p.headerText,m,m+h*.024,u*.04,inner*.67);print(p.codeText,w-m,m+h*.024,u*.034,inner*.3,'right');
  const y=m+h*(p.text ? .116 : .06),end=h-m-h*.06;
  print(p.text,m,m+h*.079,u*.032,inner);line(y);line(end);
  const fx=[{type:'thermalPrint',amount:p.thermal},{type:'scanlines',amount:p.scan}].filter(e=>e.amount);
  await place(m,y+h*.016,inner,end-y-h*.032,fx,42);
  print(p.footerText,m,end+h*.036,u*.034,inner);
 }
 ctx.restore();
}
