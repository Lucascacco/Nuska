const pixels=24000000,side=16384;
export function fits(w,h){
 return Number.isInteger(w)&&Number.isInteger(h)&&w>0&&h>0&&w<=side&&h<=side&&w*h<=pixels;
}
export function maximum(width,height){
 const long=Math.max(width,height),short=Math.min(width,height);
 const other=n=>Math.max(1,Math.round(n*short/long));
 let lo=1,hi=side;
 while(lo<hi){
  const mid=Math.ceil((lo+hi)/2);
  if(fits(mid,other(mid)))lo=mid;
  else hi=mid-1;
 }
 const [w,h]=width>=height?[lo,other(lo)]:[other(lo),lo];
 return {w,h,factor:lo/long};
}
export function outputLimit(width,height,scale){
 const w=width*scale,h=height*scale;
 if(fits(w,h))return '';
 const best=maximum(width,height);
 return w+' × '+h+' px exceeds 24 MP or 16384 px per side. Maximum in Export: '+best.w+' × '+best.h+' px.';
}
