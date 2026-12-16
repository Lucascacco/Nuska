/** Minimal seekable WebM muxer for WebCodecs VP8 + optional Opus. No real-time clock. */
const text=s=>new TextEncoder().encode(s);
const cat=parts=>{const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let at=0;for(const p of parts){out.set(p,at);at+=p.length;}return out;};
const id=n=>{const a=[];do{a.unshift(n%256);n=Math.floor(n/256);}while(n);return new Uint8Array(a);};
export function vint(n){if(!Number.isSafeInteger(n)||n<0)throw Error('Dimensione EBML non valida');let bytes=1;while(n>=2**(bytes*7)-1)bytes++;if(bytes>8)throw Error('EBML troppo grande');const out=new Uint8Array(bytes);for(let i=bytes-1;i>=0;i--){out[i]=n%256;n=Math.floor(n/256);}out[0]|=1<<(8-bytes);return out;}
const uint=n=>id(Math.round(n));
const float=n=>{const b=new Uint8Array(8);new DataView(b.buffer).setFloat64(0,n);return b;};
const el=(key,data)=>cat([id(key),vint(data.length),data]);
const num=(key,n)=>el(key,uint(n));
const str=(key,s)=>el(key,text(s));
const group=(key,parts)=>el(key,cat(parts));
const blobEl=(key,parts)=>{const size=parts.reduce((n,p)=>n+(p.size??p.byteLength),0);return new Blob([id(key),vint(size),...parts]);};
export function opusHeader(channels=2,preSkip=312){const b=new Uint8Array(19),v=new DataView(b.buffer);b.set(text('OpusHead'));b[8]=1;b[9]=channels;v.setUint16(10,preSkip,true);v.setUint32(12,48000,true);return b;}
export class WebMMuxer{
 constructor({width,height,fps,duration,limit=128*1024*1024}){if(![width,height,fps,duration].every(v=>Number.isFinite(v)&&v>0))throw Error('Parametri video non validi');Object.assign(this,{width,height,fps,duration,limit});this.packets=[];this.bytes=0;this.audio=null;this.firstAudio=null;}
 add(data,timestamp,key=true,track=1){const bytes=data instanceof Uint8Array?data:new Uint8Array(data);if(!Number.isFinite(timestamp))throw Error('Timestamp non valido');if(this.bytes+bytes.length>this.limit)throw Error('Video oltre 128 MB: riduci intervallo, risoluzione o bitrate');if(track===2){this.firstAudio??=timestamp;timestamp-=this.firstAudio;}this.packets.push({data:bytes,timestamp:Math.max(0,Math.round(timestamp/1000)),key,track});this.bytes+=bytes.length;}
 setAudio(description,channels){this.audio={description:description?new Uint8Array(description):opusHeader(channels),channels};}
 finish(){if(!this.packets.some(p=>p.track===1))throw Error('Nessun fotogramma codificato');const header=group(0x1a45dfa3,[num(0x4286,1),num(0x42f7,1),num(0x42f2,4),num(0x42f3,8),str(0x4282,'webm'),num(0x4287,4),num(0x4285,2)]),info=group(0x1549a966,[num(0x2ad7b1,1000000),str(0x4d80,'NUSKA'),str(0x5741,'NUSKA'),el(0x4489,float(this.duration*1000))]);
 const entries=[group(0xae,[num(0xd7,1),num(0x73c5,1),num(0x83,1),str(0x86,'V_VP8'),num(0x23e383,1e9/this.fps),group(0xe0,[num(0xb0,this.width),num(0xba,this.height)])])];
 if(this.audio){const {description,channels}=this.audio;if(description.length<19||new TextDecoder().decode(description.slice(0,8))!=='OpusHead')throw Error('Header Opus non valido');const preSkip=new DataView(description.buffer,description.byteOffset,description.byteLength).getUint16(10,true);entries.push(group(0xae,[num(0xd7,2),num(0x73c5,2),num(0x83,2),str(0x86,'A_OPUS'),el(0x63a2,description),num(0x56aa,preSkip*1e9/48000),num(0x56bb,80000000),group(0xe1,[el(0xb5,float(48000)),num(0x9f,channels)])]));}
 const tracks=group(0x1654ae6b,entries),clusters=[],cueData=[];let position=info.length+tracks.length;
 for(const p of this.packets.sort((a,b)=>a.timestamp-b.timestamp||a.track-b.track)){const block=blobEl(0xa3,[new Uint8Array([0x80|p.track,0,0,p.key?0x80:0]),p.data]),cluster=blobEl(0x1f43b675,[num(0xe7,p.timestamp),block]);if(p.track===1&&p.key)cueData.push({time:p.timestamp,position});clusters.push(cluster);position+=cluster.size;}
 const makeCues=offset=>group(0x1c53bb6b,cueData.map(c=>group(0xbb,[num(0xb3,c.time),group(0xb7,[num(0xf7,1),num(0xf1,c.position+offset)])])));
 const makeSeek=offset=>group(0x114d9b74,[[0x1549a966,offset],[0x1654ae6b,offset+info.length],[0x1c53bb6b,offset+position]].map(([key,pos])=>group(0x4dbb,[el(0x53ab,id(key)),num(0x53ac,pos)])));
 let seek=makeSeek(0);for(let i=0;i<4;i++)seek=makeSeek(seek.length);const blob=new Blob([header,blobEl(0x18538067,[seek,info,tracks,...clusters,makeCues(seek.length)])],{type:'video/webm'});if(blob.size>this.limit)throw Error('Video oltre 128 MB: riduci intervallo, risoluzione o bitrate');return blob;
 }
}
