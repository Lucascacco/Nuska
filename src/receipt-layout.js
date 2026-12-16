// Lay out incoming art without touching the upstream print settings.
const choice=(label,value,options)=>[label,value,options];
const number=(label,value,min,max)=>[label,value,min,max];
const toggle=label=>choice(label,'Mostra',['Mostra','Nascondi']);
export const receiptFields={
 width:number('Larghezza carta %',55,25,100),
 length:number('Altezza carta %',91,34,100),
 margin:number('Margine laterale %',8,3,22),
 edge:choice('Taglio carta','Strappato',['Dritto','Strappato']),
 tear:number('Irregolarità bordo %',42,0,100),
 seed:number('Seed bordo',42,0,65535),
 exterior:choice('Esterno','Trasparente',['Trasparente','Tinta unita']),
 background:['Colore esterno','#242322'],
 header:toggle('Intestazione'),
 headerText:['Testo intestazione','NUSKA / PRINT'],
 headerSize:number('Dimensione intestazione %',8,3,12),
 footer:toggle('Chiusura'),
 footerText:['Testo chiusura','PROVA DI STAMPA\nN. 0042  /  FINE RULLO'],
 footerSize:number('Dimensione chiusura %',4.5,2,9)
};
export function receiptGeometry(w,h,p){
 const paperH=h*p.length/100,paperW=Math.min(w,paperH)*p.width/100;
 const left=(w-paperW)/2,top=(h-paperH)/2,margin=paperW*p.margin/100;
 const innerW=paperW-2*margin,head=p.header==='Mostra'&&p.headerText.trim()!=='',foot=p.footer==='Mostra'&&p.footerText.trim()!=='';
 // Reserve text by height, not just width: safe even in panoramic work.
 const innerTop=top+paperH*(head ? .22 : .07),innerBottom=top+paperH*(foot ? .79 : .92);
 return {left,top,paperW,paperH,margin,innerW,innerTop,innerBottom,head,foot};
}
function random(index,seed){
 let x=Math.imul(index+1,0x45d9f3b)^Math.imul(seed+1,0x119de1f3);
 x=Math.imul(x^(x>>>16),0x45d9f3b);
 return ((x^(x>>>16))>>>0)/4294967296;
}
export function receiptEdge(p,left,y,width,maxDepth){
 if(p.edge!=='Strappato'||!p.tear)return [[left+width,y],[left,y]];
 return Array.from({length:65},(_,i)=>[left+width*(1-i/64),y-maxDepth*p.tear/100*(i%2 ? .55+.45*random(i,p.seed) : .20*random(i,p.seed))]);
}
export function drawReceipt(ctx,art,w,h,p){
 const g=receiptGeometry(w,h,p),{left,top,paperW:pw,paperH:ph,margin,innerW,innerTop,innerBottom}=g;
 if(p.exterior==='Tinta unita'){ctx.fillStyle=p.background;ctx.fillRect(0,0,w,h);}
 ctx.beginPath();ctx.moveTo(left,top);ctx.lineTo(left+pw,top);
 for(const [x,y] of receiptEdge(p,left,top+ph,pw,Math.min(pw*.025,ph*.026)))ctx.lineTo(x,y);
 ctx.closePath();ctx.save();ctx.clip();
 // This is the neutral point of the existing Testina look, so its highlights
 // meet the paper without a visible rectangle. Incoming alpha is respected.
 ctx.fillStyle='#fcf6eb';ctx.fillRect(left,top,pw,ph);
 const fit=Math.min(innerW/art.width,(innerBottom-innerTop)/art.height);
 const aw=art.width*fit,ah=art.height*fit;
 ctx.imageSmoothingQuality='high';
 ctx.drawImage(art,(w-aw)/2,(innerTop+innerBottom-ah)/2,aw,ah);
 const ink='#302d28',x=left+margin;
 const type=(text,mid,height,size,bold)=> {
  const lines=text.replace(/\r/g,'').split('\n').slice(0,4);
  const px=Math.max(.5,Math.min(size,height/(1.32*lines.length)));
  ctx.font=(bold?'bold ':'')+px+'px monospace';ctx.fillStyle=ink;ctx.textBaseline='middle';
  lines.forEach((line,i)=>ctx.fillText(line,x,mid+(i-(lines.length-1)/2)*px*1.32,innerW));
 };
 const rule=y=>{ctx.beginPath();ctx.lineWidth=Math.max(.35,pw*.003);ctx.strokeStyle='#7a7165';ctx.setLineDash([pw*.022,pw*.014]);ctx.moveTo(x,y);ctx.lineTo(x+innerW,y);ctx.stroke();ctx.setLineDash([]);};
 if(g.head){type(p.headerText,top+ph*.119,ph*.11,pw*p.headerSize/100,true);rule(top+ph*.187);}
 if(g.foot){rule(top+ph*.818);type(p.footerText,top+ph*.89,ph*.105,pw*p.footerSize/100,false);}
 ctx.restore();
}
