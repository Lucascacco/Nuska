/** Vectorizes horizontal pixel runs, never embeds a raster image. */
export function frameToSVG(data,w,h,maxRuns=150000){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||data.length!==w*h*4)throw Error('Frame SVG non valido');
 const shapes=[];let runs=0;
 for(let y=0;y<h;y++){let x=0;while(x<w){const i=(y*w+x)*4,r=data[i],g=data[i+1],b=data[i+2],a=data[i+3],start=x++;while(x<w){const j=(y*w+x)*4;if(data[j]!==r||data[j+1]!==g||data[j+2]!==b||data[j+3]!==a)break;x++;}if(!a)continue;if(++runs>maxRuns)throw Error('SVG troppo complesso: riduci colori, grana o dimensioni. Limite 150.000 segmenti.');shapes.push(`<rect x="${start}" y="${y}" width="${x-start}" height="1" fill="rgb(${r},${g},${b})"${a===255?'':` fill-opacity="${(a/255).toFixed(4)}"`}/>`);}}
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${shapes.join('')}</svg>`;
}
