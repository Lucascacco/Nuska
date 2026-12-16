/** Pure fit geometry: no minimum scale that can overflow a small viewport. */
export function fitSize(width,height,availableWidth,availableHeight,zoom='fit'){
 if(width<=0||height<=0||availableWidth<=0||availableHeight<=0)return null;
 const scale=zoom==='fit'?Math.min(availableWidth/width,availableHeight/height,1):Number(zoom);
 if(!Number.isFinite(scale)||scale<=0)return null;
 return [Math.round(width*scale*100)/100,Math.round(height*scale*100)/100];
}
export function isResizeObserverWarning(message=''){
 return /^ResizeObserver loop (completed with undelivered notifications\.|limit exceeded)/.test(message);
}
