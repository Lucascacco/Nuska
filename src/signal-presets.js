// Recipes remain ordinary editable Stack groups; no hidden rendering path.
export const signalPresets={
 composite:[['Broadcast clean',{bandwidth:35,delay:.2,crosstalk:15,phase:3,ringing:15}],['Unstable antenna',{bandwidth:75,delay:1.2,crosstalk:85,phase:28,ringing:55}],['Soft PAL',{standard:'PAL',bandwidth:75,delay:.5,crosstalk:35,phase:12}]],
 fmSignal:[['Electronic engraving',{frequency:120,drive:80,color:'mono'}],['Color waves',{frequency:45,drive:60,color:'source'}]],
 trackingRoll:[['Lightweight tape',{tear:5,roll:0,jitter:12,width:8}],['Vertical hold lost',{tear:30,roll:35,jitter:40,width:20}]],
 filmTransport:[['Clean projection',{weave:12,flicker:10,dust:12,scratches:8}],['Consumed archive',{weave:45,flicker:35,dust:65,scratches:70}]],
 filmColor:[['Hot Negative',{profile:'Hot Negative',contrast:35,fade:10,warmth:25}],['Intense deposition',{profile:'Slide',contrast:55,fade:0,warmth:5}],['Photography faded',{profile:'Faded',contrast:10,fade:30,warmth:35}],['Cross development',{profile:'Cross-process',contrast:65,fade:4,warmth:-15}],['Instant',{profile:'Instant',contrast:30,fade:34,warmth:40}]],
 barrelBlur:[['Soft optics',{radius:3,clear:45,fringe:15}],['Budget lens',{radius:9,clear:20,fringe:70}]],
 edgeWarp:[['Liquid contours',{distance:10,scale:1,direction:'Normal'}],['Tangent Turbolency',{distance:18,scale:2,direction:'Tangent'}]],
 thermalPrint:[['Receipt',{profile:'Classic',threshold:55,spread:50,wear:35,paper:45}],['Fax Consumed',{profile:'Classic',threshold:60,spread:75,wear:70,paper:10}],['Thermal head',{profile:'Print head',threshold:51,spread:33,wear:44,paper:44}]]
};
