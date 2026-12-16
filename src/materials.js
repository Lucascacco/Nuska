import {studioCatalog,studioFrame} from './experimental.js?v=4.1.1';
import {mapSample} from './masks.js?v=4.1.1';
import {graphicCatalog,graphicFrame} from './graphic-filters.js?v=4.1.1';
import {advancedCatalog,advancedFrame} from './advanced.js?v=4.1.1';
export const effectCatalog={
 ...studioCatalog,...graphicCatalog,...advancedCatalog,
 rgb:{name:'Separazione RGB',group:'Digitale'},glitch:{name:'Spostamento bande',group:'Digitale'},scanlines:{name:'Scanlines',group:'Digitale'},noiseFx:{name:'Rumore procedurale',group:'Digitale'},grain:{name:'Grana',group:'Digitale'},glow:{name:'Glow',group:'Luce'},invert:{name:'Inversione',group:'Colore'},
 paper:{name:'Carta e fibre',group:'Stampa'},ink:{name:'Espansione inchiostro',group:'Stampa'},toner:{name:'Toner / Xerox',group:'Stampa'},riso:{name:'Risograph · fuori registro',group:'Stampa'},offset:{name:'Retino offset RGB',group:'Stampa'},woodcut:{name:'Incisione su legno',group:'Stampa'},cyanotype:{name:'Cianotipia',group:'Stampa'},litho:{name:'Grana litografica',group:'Stampa'},
 glass:{name:'Vetro scanalato',group:'Distorsione'},ripple:{name:'Rifrazione a onde',group:'Distorsione'},swirl:{name:'Vortice',group:'Distorsione'},pixelate:{name:'Mosaico',group:'Distorsione'},
 sobel:{name:'Contorni Sobel',group:'Segno'},emboss:{name:'Rilievo',group:'Segno'},blur:{name:'Sfocatura',group:'Luce'},duotone:{name:'Mappa bicromatica',group:'Colore'},posterize:{name:'Posterizzazione',group:'Colore'},vignette:{name:'Vignettatura',group:'Luce'}
};
export const blendModes=['normal','multiply','screen','overlay','soft-light','difference'];
const clamp=v=>Math.max(0,Math.min(255,v));
export const noise=(x,y,seed=42)=>{let n=Math.imul(x+seed,374761393)^Math.imul(y+1,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296;};
const luminance=(d,i)=>(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2])/255;
export function blendFrames(base,fx,opacity=100,mode='normal',mask='all',map=null,w=0,h=0){
 const out=base.slice(),a=opacity/100;
 for(let i=0;i<base.length;i+=4){const lum=luminance(base,i),coverage=(mask==='lights'?lum:mask==='shadows'?1-lum:1)*(map?mapSample(map,((i/4)%w+.5)/w,(Math.floor(i/4/w)+.5)/h):1);const weight=a*coverage,alpha=base[i+3]*(1-weight)+fx[i+3]*weight;if(weight===0)continue;
 for(let k=0;k<3;k++){const b=base[i+k]/255,f=fx[i+k]/255;let v=f;
 if(mode==='multiply')v=b*f;if(mode==='screen')v=1-(1-b)*(1-f);if(mode==='overlay')v=b<.5?2*b*f:1-2*(1-b)*(1-f);if(mode==='difference')v=Math.abs(b-f);
 if(mode==='soft-light')v=f<=.5?b-(1-2*f)*b*(1-b):b+(2*f-1)*((b<=.25?((16*b-12)*b+4)*b:Math.sqrt(b))-b);
 out[i+k]=alpha?255*(b*base[i+3]*(1-weight)+v*fx[i+3]*weight)/alpha:0;
 }out[i+3]=alpha;}return out;
}
/** Resolution-aware deterministic materials; q is the output/source scale. */
export function materialFrame(src,w,h,e,seed=42,q=1){
 if(studioCatalog[e.type])return studioFrame(src,w,h,e,seed);
 if(graphicCatalog[e.type])return graphicFrame(src,w,h,e,q);
 if(advancedCatalog[e.type])return advancedFrame(src,w,h,e,seed);
 const out=src.slice(),a=e.amount/100,unit=Math.max(.125,q),at=(x,y,k)=>src[(Math.max(0,Math.min(h-1,Math.round(y)))*w+Math.max(0,Math.min(w-1,Math.round(x))))*4+k];
 if(e.type==='blur'){
 const r=Math.max(1,Math.round(a*12*unit)),tmp=new Uint8ClampedArray(src.length);
 for(let y=0;y<h;y++)for(let k=0;k<3;k++){let sum=0;for(let d=-r;d<=r;d++)sum+=at(d,y,k);for(let x=0;x<w;x++){tmp[(y*w+x)*4+k]=sum/(2*r+1);sum-=at(x-r,y,k);sum+=at(x+r+1,y,k);}}
 for(let x=0;x<w;x++)for(let k=0;k<3;k++){let sum=0;const get=y=>tmp[(Math.max(0,Math.min(h-1,y))*w+x)*4+k];for(let d=-r;d<=r;d++)sum+=get(d);for(let y=0;y<h;y++){out[(y*w+x)*4+k]=sum/(2*r+1);sum-=get(y-r);sum+=get(y+r+1);}}return out;
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const i=(y*w+x)*4,X=x/unit,Y=y/unit,l=luminance(src,i),n=noise(Math.floor(X),Math.floor(Y),seed),grain=(n-.5),hash=noise(Math.floor(X/9),Math.floor(Y/2),seed+31);
 if(e.type==='paper'){const fiber=Math.sin(X*.75+Math.sin(Y*.05)*4)*Math.sin(Y*2.7);for(let k=0;k<3;k++)out[i+k]=src[i+k]*(1-a*.08)+a*(grain*35+fiber*7+[8,5,-4][k]);}
 if(e.type==='ink'){const r=Math.max(1,Math.round((1+a*3)*unit));for(let k=0;k<3;k++){let v=src[i+k];for(const [dx,dy]of [[r,0],[-r,0],[0,r],[0,-r]])v=Math.min(v,at(x+dx,y+dy,k));out[i+k]=src[i+k]+(v-src[i+k])*a;}}
 if(e.type==='toner'){let v=clamp((l-.5)*(1+a*4)*255+128+grain*a*90);if(hash>1-a*.12)v=Math.max(v,210);for(let k=0;k<3;k++)out[i+k]=v;}
 if(e.type==='riso'){const d=a*7*unit;const red=at(x-d,y,0)/255,green=at(x+d,y+d/2,1)/255;out[i]=245-(1-red)*35-(1-green)*155;out[i+1]=239-(1-red)*160-(1-green)*100;out[i+2]=222-(1-red)*150-(1-green)*20;for(let k=0;k<3;k++)out[i+k]+=grain*a*22;}
 if(e.type==='offset'){for(let k=0;k<3;k++){const t=[.26,1.31,.78][k],u=X*Math.cos(t)+Y*Math.sin(t),v=-X*Math.sin(t)+Y*Math.cos(t),period=4+a*12,dx=((u/period%1)+1)%1-.5,dy=((v/period%1)+1)%1-.5;out[i+k]=Math.PI*(dx*dx+dy*dy)<src[i+k]/255?255:0;}}
 if(e.type==='woodcut'){const line=(Math.sin(Y*(.3+a*.8)+Math.sin(X*.04)*2)+1)/2;const v=line>l?25:239;out[i]=v;out[i+1]=v*.96;out[i+2]=v*.85;}
 if(e.type==='cyanotype'){const v=clamp((l-.5)*(1+a)*255+127+grain*a*15)/255;out[i]=10+v*217;out[i+1]=37+v*198;out[i+2]=85+v*151;}
 if(e.type==='litho'){const v=l+grain*a*.65;const tone=v>.5?235:32;out[i]=tone;out[i+1]=tone*.98;out[i+2]=tone*.91;}
 if(['glass','ripple','swirl','pixelate'].includes(e.type)){let xx=x,yy=y;
 if(e.type==='glass'){const p=(8+a*45)*unit;xx+=Math.sin(x/p*Math.PI*2)*a*22*unit;}
 if(e.type==='ripple'){xx+=Math.sin(Y*.06)*a*25*unit;yy+=Math.sin(X*.045)*a*18*unit;}
 if(e.type==='swirl'){const cx=x-w/2,cy=y-h/2,r=Math.hypot(cx,cy),theta=Math.atan2(cy,cx)+a*4*Math.max(0,1-r/Math.max(w,h));xx=w/2+Math.cos(theta)*r;yy=h/2+Math.sin(theta)*r;}
 if(e.type==='pixelate'){const p=Math.max(1,Math.round((2+a*30)*unit));xx=Math.floor(x/p)*p+p/2;yy=Math.floor(y/p)*p+p/2;}
 for(let k=0;k<3;k++)out[i+k]=at(xx,yy,k);}
 if(e.type==='sobel'){const lum=(dx,dy)=>(.2126*at(x+dx,y+dy,0)+.7152*at(x+dx,y+dy,1)+.0722*at(x+dx,y+dy,2)),d=Math.max(1,Math.round(unit));const gx=-lum(-d,-d)+lum(d,-d)-2*lum(-d,0)+2*lum(d,0)-lum(-d,d)+lum(d,d),gy=-lum(-d,-d)-2*lum(0,-d)-lum(d,-d)+lum(-d,d)+2*lum(0,d)+lum(d,d);for(let k=0;k<3;k++)out[i+k]=255-clamp(Math.hypot(gx,gy)*(.3+a*2));}
 if(e.type==='emboss'){const d=Math.max(1,Math.round(unit));for(let k=0;k<3;k++)out[i+k]=128+(at(x+d,y+d,k)-at(x-d,y-d,k))*(.5+a*3);}
 if(e.type==='duotone'){const colors=[25+l*220,30+l*185,65+l*105];for(let k=0;k<3;k++)out[i+k]=src[i+k]+(colors[k]-src[i+k])*a;}
 if(e.type==='posterize'){const levels=Math.max(2,Math.round(12-a*10));for(let k=0;k<3;k++)out[i+k]=Math.round(src[i+k]/255*(levels-1))/(levels-1)*255;}
 if(e.type==='vignette'){const r=Math.hypot((x-w/2)/(w/2),(y-h/2)/(h/2)),v=Math.max(0,1-a*r*r*.65);for(let k=0;k<3;k++)out[i+k]=src[i+k]*v;}
 }return out;
}
