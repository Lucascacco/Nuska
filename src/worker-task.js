import {neededFonts,prepareFonts} from './google-fonts.js';
/** One isolated render request: every terminal path frees the worker and timer. */
export class WorkerTask {
 constructor(factory,timeoutMs=20000,keepAlive=false){this.keepAlive=keepAlive;this.factory=factory;this.timeoutMs=timeoutMs;this.worker=null;this.finish=null;}
 run(message,transfer=[]){
 if(this.finish)this.cancel();return new Promise((resolve,reject)=>{
 let settled=false,timer;const finish=(error,value)=>{if(settled)return;settled=true;clearTimeout(timer);if(error||!this.keepAlive){this.worker?.terminate();this.worker=null;}this.finish=null;error?reject(error):resolve(value);};this.finish=finish;
 try{const worker=this.worker||this.factory();this.worker=worker;worker.onmessage=({data})=>{if(!data||data.id!==message.id){data?.bitmap?.close();finish(Error('Response of the invalid engine'));return;}if(data.error)finish(Error(data.error));else finish(null,data);};worker.onerror=e=>{e.preventDefault?.();finish(Error(e.message||'Engine loading error'));};worker.onmessageerror=()=>finish(Error('Can\'t read the engine result'));
 timer=setTimeout(()=>finish(Error('Timed out. Reduce the number of effects or preview quality and try again.')),this.timeoutMs);const requests=neededFonts(message.settings);
 if(!requests.size)worker.postMessage(message,transfer);
 else prepareFonts(requests).then(fonts=>{
  if(!settled)worker.postMessage({...message,fonts},transfer);
 }).catch(error=>finish(error));
 }catch(e){finish(e);}
 });
 }
 cancel(){if(this.finish){const error=new Error('Render canceled');error.name='AbortError';this.finish(error);}else{this.worker?.terminate();this.worker=null;}}
}
