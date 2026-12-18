export function svgSize(width,height,viewBox){
 const units={'':1,px:1,in:96,cm:96/2.54,mm:96/25.4,pt:96/72,pc:16};
 function length(value){
  if(value==null||value.trim()==='100%')return null;
  const match=value.trim().match(/^((?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(px|in|cm|mm|pt|pc)?$/i);
  if(!match||!(+match[1]>0))throw Error('SVG needs positive absolute dimensions or a viewBox.');
  return Number(match[1])*units[(match[2]||'').toLowerCase()];
 }
 let w=length(width),h=length(height);
 if(viewBox!=null){
  const box=viewBox.trim().split(/[\s,]+/).map(Number);
  const [,,vw,vh]=box;
  if(box.length!==4||!box.every(Number.isFinite)||vw<=0||vh<=0)throw Error('Invalid SVG viewBox.');
  w??=h==null?vw:h*vw/vh;
  h??=w*vh/vw;
 }
 if(w==null||h==null)throw Error('Set SVG width and height or include a viewBox.');
 w=Math.round(w);h=Math.round(h);
 if(!(w>=1&&h>=1&&w<=16384&&h<=16384&&w*h<=80000000))throw Error('SVG raster must fit 80 MP and 16384 px per side.');
 return [w,h];
}
export async function svgBitmap(file){
 if(file.size>4*1024*1024)throw Error('SVG exceeds 4 MiB.');
 const xml=await file.text();
 if(xml.includes('<!DOCTYPE'))throw Error('SVG with a document type is unsupported.');
 // Inspect detached XML only. Never insert SVG nodes into the page.
 const doc=new DOMParser().parseFromString(xml,'application/xml'),root=doc.documentElement;
 if(root.localName!=='svg'||root.namespaceURI!=='http://www.w3.org/2000/svg'||doc.querySelector('parsererror'))throw Error('Invalid SVG document.');
 if(doc.getElementsByTagName('*').length>20000)throw Error('SVG exceeds 20,000 elements.');
 for(const element of doc.getElementsByTagName('*')){
  if(['animate','animateMotion','animateTransform','set','foreignObject'].includes(element.localName))throw Error('Use a static SVG without animation or foreignObject.');
 }
 const [w,h]=svgSize(root.getAttribute('width'),root.getAttribute('height'),root.getAttribute('viewBox'));
 root.setAttribute('width',String(w));root.setAttribute('height',String(h));
 // HTML image mode disables scripts and external resources. Only pixels leave this function.
 const blob=new Blob([new XMLSerializer().serializeToString(root)],{type:'image/svg+xml'});
 const url=URL.createObjectURL(blob),img=new Image();
 try{
  img.src=url;
  await img.decode();
  const canvas=new OffscreenCanvas(w,h);
  canvas.getContext('2d').drawImage(img,0,0,w,h);
  return canvas.transferToImageBitmap();
 }finally{URL.revokeObjectURL(url)}
}
