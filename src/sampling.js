// Bilinear interpolation in premultiplied alpha; wrap each tap at boundaries.
export function sampleChannel(src,w,h,x,y,k,edge='clamp',filter='linear'){
 const index=(v,n)=>{if(edge==='transparent'&&(v<0||v>=n))return -1;if(edge==='repeat')return ((v%n)+n)%n;if(edge==='mirror'){const t=((v%(2*n))+2*n)%(2*n);return t<n?t:2*n-1-t;}return Math.max(0,Math.min(n-1,v));};
 const pixel=(xx,yy)=>{xx=index(xx,w);yy=index(yy,h);return xx<0||yy<0?-1:4*(yy*w+xx);};
 if(filter==='nearest'){const i=pixel(Math.round(x),Math.round(y));return i<0?0:src[i+k];}
 const X=Math.floor(x),Y=Math.floor(y),dx=x-X,dy=y-Y;let alpha=0,value=0;
 for(const [xx,yy,weight] of [[X,Y,(1-dx)*(1-dy)],[X+1,Y,dx*(1-dy)],[X,Y+1,(1-dx)*dy],[X+1,Y+1,dx*dy]]){const i=pixel(xx,yy);if(i<0)continue;const a=src[i+3]*weight;alpha+=a;if(k!==3)value+=src[i+k]*a;}
 return k===3?alpha:alpha?value/alpha:0;
}
