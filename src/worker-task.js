/** One isolated render request: every terminal path frees the worker and timer. */
export class WorkerTask {
 constructor(factory,timeoutMs=20000,keepAlive=false){this.keepAlive=keepAlive;this.factory=factory;this.timeoutMs=timeoutMs;this.worker=null;this.finish=null;}
 run(message,transfer=[]){
 if(this.finish)this.cancel();return new Promise((resolve,reject)=>{
 let settled=false,timer;const finish=(error,value)=>{if(settled)return;settled=true;clearTimeout(timer);if(error||!this.keepAlive){this.worker?.terminate();this.worker=null;}this.finish=null;error?reject(error):resolve(value);};this.finish=finish;
 try{const worker=this.worker||this.factory();this.worker=worker;worker.onmessage=({data})=>{if(!data||data.id!==message.id){data?.bitmap?.close();finish(Error('Risposta del motore non valida'));return;}if(data.error)finish(Error(data.error));else finish(null,data);};worker.onerror=e=>{e.preventDefault?.();finish(Error(e.message||'Errore di caricamento del motore'));};worker.onmessageerror=()=>finish(Error('Impossibile leggere il risultato del motore'));
 timer=setTimeout(()=>finish(Error('Tempo massimo superato. Riduci gli effetti o la qualità della preview e riprova.')),this.timeoutMs);worker.postMessage(message,transfer);
 }catch(e){finish(e);}
 });
 }
 cancel(){if(this.finish){const error=new Error('Render annullato');error.name='AbortError';this.finish(error);}else{this.worker?.terminate();this.worker=null;}}
}
