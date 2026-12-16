// Profiles describe artistic responses. Coordinates are measured in source pixels.
export const filmProfiles={
 'Color 50':[0.8,35,15,8,65,80,45],
 'Color 400':[1.4,28,32,16,90,100,55],
 'Color 800':[2.1,35,56,32,125,110,70],
 'Silver':[1.15,87,20,2,112,92,32],
 'Black and white 400':[1.5,22,38,0,90,115,60],
 'Pushed B&W':[2.6,15,75,0,125,145,75]
};
export const filmFields=[
 ['size','Size',0.4,8,0.1],['soft','Softness',0,100,1],
 ['rough','Irregularity',0,100,1],['chroma','Color component',0,100,1],
 ['shadows','Shadows',0,200,1],['mids','Midtones',0,200,1],['highs','Highlights',0,200,1]
];
export function filmParams(profile){
 if(!Object.hasOwn(filmProfiles,profile))throw Error('Unknown film profile');
 return {profile,motion:'Fixed',...Object.fromEntries(filmFields.map(([key],i)=>[key,filmProfiles[profile][i]]))};
}
const legacyProfiles={'Colore 50':'Color 50','Colore 400':'Color 400','Colore 800':'Color 800','Argento fine':'Silver','Bianco e nero 400':'Black and white 400','Bianco e nero tirato':'Pushed B&W','Classica':'Classic'};
export function validateFilm(e){
 if(e.params?.profile){
  const {profile,motion}=e.params;
  const params={...e.params};
  if(Object.hasOwn(legacyProfiles,profile))params.profile=legacyProfiles[profile];
  if(motion==='Fissa'||motion==='Per fotogramma')params.motion=motion==='Fissa'?'Fixed':'Per frame';
  e={...e,params};
 }
 if(!e.params?.profile||e.params.profile==='Classic')return e;
 const p={...filmParams(e.params.profile),...e.params};
 for(const [key,,min,max] of filmFields)if(!Number.isFinite(p[key])||p[key]<min||p[key]>max)throw Error('Non-valid Grain Parameter: '+key);
 if(!['Fixed','Per frame'].includes(p.motion))throw Error('Invalid grain motion');
 return {...e,params:p};
}
function grain(x,y,seed){
 let h=Math.imul(x,374761393)^Math.imul(y,668265263)^seed;
 h=Math.imul(h^(h>>>13),1274126177);
 return ((h^(h>>>16))>>>0)/4294967296-.5;
}
function field(x,y,seed,soft){
 const ix=Math.floor(x),iy=Math.floor(y),u=x-ix,v=y-iy;
 const a=grain(ix,iy,seed),b=grain(ix+1,iy,seed),c=grain(ix,iy+1,seed),d=grain(ix+1,iy+1,seed);
 return a+soft*((b-a)*u+(c-a)*v+(a-b-c+d)*u*v);
}
export function filmFrame(src,w,h,e,seed,ratio,time){
 const p=e.params,out=src.slice(),unit=p.size*ratio,soft=p.soft/100,chroma=p.chroma/100;
 const fine=p.profile==='Silver';
 const smooth=t=>t*t*(3-2*t);
 const salt=seed^(p.motion==='Per frame'?Math.imul(Math.round((time||0)*1000000),1103515245):0);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,l=(.2126*src[i]+.7152*src[i+1]+.0722*src[i+2])/255;
  if(fine&&!src[i+3])continue;
  const t=l<.5?2*l:2*l-1;
  let response=fine
   ? (l<.5?p.shadows+(p.mids-p.shadows)*smooth(t):p.mids+(p.highs-p.mids)*smooth(t))
   : (l<.5?p.shadows+(p.mids-p.shadows)*2*l:p.mids+(p.highs-p.mids)*(2*l-1));
  // Smooth the tails at black and white to avoid noisy clipping at either end.
  if(fine)response*=smooth(Math.min(1,l/.14))*smooth(Math.min(1,(1-l)/.09));
  const X=(x+.5)/unit,Y=(y+.5)/unit;
  const gaussian=(seed)=> (field(X,Y,seed,soft)+field(X,Y,seed+104729,soft)+field(X,Y,seed+130363,soft))*0.577350269;
  const mono=gaussian(salt);
  const amp=e.amount*.018*response*(1+p.rough/100*field(X/3,Y/3,salt+37,1));
  for(let k=0;k<3;k++)out[i+k]=src[i+k]+amp*(mono*(1-chroma)+(chroma?chroma*gaussian(salt+7919*(k+1)):0));
 }return out;
}
