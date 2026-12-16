import {WorkerTask} from './worker-task.js?v=4.1.1';
import {WebMMuxer} from './webm.js?v=4.1.1';
import {checkAbort,seekFrame,frameTime,bounded} from './video-core.js?v=4.1.1';
/** Offline sampling: rendering latency never changes output timestamps. */
export async function renderVideo({video,image,file,plan,settings,bitrate=5000000,audio=false,signal,onProgress=()=>{}}){
 if(!globalThis.VideoEncoder||!globalThis.VideoFrame)throw Error('Export video: usa Chrome/Edge recente su localhost o HTTPS (WebCodecs)');
 if(audio){if(!globalThis.AudioEncoder||!globalThis.AudioData)throw Error('AudioEncoder non disponibile: disattiva Mantieni audio');if(file.size>150*1024*1024||video.duration>180)throw Error('Audio: sorgente massima 150 MB / 180 secondi; disattiva audio o accorcia il file sorgente');}
 const config={codec:'vp8',width:plan.width,height:plan.height,framerate:plan.fps,bitrate,latencyMode:'quality'};if(!(await VideoEncoder.isConfigSupported(config)).supported)throw Error('Codifica VP8 non disponibile su questo browser');
 const mux=new WebMMuxer(plan),warnings=new Set(),canvas=document.createElement('canvas');canvas.width=plan.width;canvas.height=plan.height;const ctx=canvas.getContext('2d',{alpha:false});let encoder,task,encoderError=null;
 const onAbort=()=>{task?.cancel();try{encoder?.close();}catch{}};signal.addEventListener('abort',onAbort);
 try{
 checkAbort(signal);encoder=new VideoEncoder({output:chunk=>{try{const bytes=new Uint8Array(chunk.byteLength);chunk.copyTo(bytes);mux.add(bytes,chunk.timestamp,chunk.type==='key');}catch(e){encoderError=e;}},error:e=>{encoderError=e;}});encoder.configure(config);
 task=new WorkerTask(()=>new Worker(new URL('./worker.js?v=4.1.1',import.meta.url),{type:'module'}),60000,true);
 for(let i=0;i<plan.frames;i++){checkAbort(signal);if(encoderError)throw encoderError;const timing=frameTime(plan,i);if(!image)await seekFrame(video,timing.source,signal);ctx.drawImage(image||video,0,0,plan.width,plan.height);let bitmap=await createImageBitmap(canvas);if(signal.aborted){bitmap.close();checkAbort(signal);}
 let rendered;try{rendered=await task.run({id:i,kind:'preview',bitmap,size:[plan.width,plan.height],ratio:plan.ratio,settings,video:true,time:timing.source},[bitmap]);bitmap=null;}finally{bitmap?.close();}
 try{checkAbort(signal);if(!rendered.bitmap)throw Error('Fotogramma non restituito dal motore');ctx.fillStyle='#000';ctx.fillRect(0,0,plan.width,plan.height);ctx.drawImage(rendered.bitmap,0,0);for(const w of rendered.warnings||[])warnings.add(w);}finally{rendered.bitmap?.close();}
 const frame=new VideoFrame(canvas,{timestamp:timing.timestamp,duration:timing.duration});try{encoder.encode(frame,{keyFrame:i%(plan.fps*2)===0});}finally{frame.close();}if(encoder.encodeQueueSize>=4)await bounded(encoder.flush(),signal);onProgress({phase:'video',done:i+1,total:plan.frames});
 }
 await bounded(encoder.flush(),signal);if(encoderError)throw encoderError;encoder.close();encoder=null;
 if(audio){onProgress({phase:'audio',done:plan.frames,total:plan.frames});await encodeAudio(file,video.duration,plan,mux,signal);}
 checkAbort(signal);return {blob:mux.finish(),warnings:[...warnings]};
 }finally{signal.removeEventListener('abort',onAbort);task?.cancel();try{encoder?.close();}catch{}canvas.width=canvas.height=1;}
}
async function encodeAudio(file,sourceDuration,plan,mux,signal){
 if(!globalThis.AudioEncoder||!globalThis.AudioData)throw Error('AudioEncoder non disponibile: disattiva Mantieni audio');if(file.size>150*1024*1024||sourceDuration>180)throw Error('Audio: sorgente massima 150 MB / 180 secondi; disattiva audio o accorcia il file sorgente');
 const context=new AudioContext({sampleRate:48000});let encoder,error=null,channels;
 const cancel=()=>{try{encoder?.close();}catch{}};signal.addEventListener('abort',cancel);
 try{let buffer;try{buffer=await bounded(context.decodeAudioData(await file.arrayBuffer()),signal,60000);}catch(e){checkAbort(signal);throw Error('Traccia audio assente o non decodificabile: disattiva Mantieni audio per esportare senza suono');}checkAbort(signal);if(buffer.sampleRate!==48000)throw Error('Audio: frequenza non supportata; disattiva Mantieni audio');channels=Math.min(2,buffer.numberOfChannels);const config={codec:'opus',sampleRate:48000,numberOfChannels:channels,bitrate:128000};if(!(await AudioEncoder.isConfigSupported(config)).supported)throw Error('Opus non disponibile: disattiva Mantieni audio');
 encoder=new AudioEncoder({output:(chunk,metadata)=>{try{if(metadata?.decoderConfig?.description)mux.setAudio(metadata.decoderConfig.description,channels);const bytes=new Uint8Array(chunk.byteLength);chunk.copyTo(bytes);mux.add(bytes,chunk.timestamp,true,2);}catch(e){error=e;}},error:e=>{error=e;}});encoder.configure(config);mux.setAudio(null,channels);
 const count=Math.round((plan.end-plan.start)*48000),start=Math.round(plan.start*48000),planes=Array.from({length:channels},(_,c)=>buffer.getChannelData(c));
 for(let offset=0;offset<count;offset+=960){checkAbort(signal);if(error)throw error;const length=Math.min(960,count-offset),data=new Float32Array(length*channels);for(let c=0;c<channels;c++){const available=Math.max(0,Math.min(length,planes[c].length-start-offset));if(available)data.set(planes[c].subarray(start+offset,start+offset+available),c*length);}const frame=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:length,numberOfChannels:channels,timestamp:Math.round(offset*1e6/48000),data});try{encoder.encode(frame);}finally{frame.close();}if(encoder.encodeQueueSize>=8)await bounded(encoder.flush(),signal);}
 await bounded(encoder.flush(),signal);if(error)throw error;
 }finally{signal.removeEventListener('abort',cancel);try{encoder?.close();}catch{}await context.close().catch(()=>{});}
}
