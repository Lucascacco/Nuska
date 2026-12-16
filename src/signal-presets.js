// Recipes remain ordinary editable Stack groups; no hidden rendering path.
export const signalPresets={
 composite:[['Broadcast pulito',{bandwidth:35,delay:.2,crosstalk:15,phase:3,ringing:15}],['Antenna instabile',{bandwidth:75,delay:1.2,crosstalk:85,phase:28,ringing:55}],['PAL morbido',{standard:'PAL',bandwidth:75,delay:.5,crosstalk:35,phase:12}]],
 fmSignal:[['Incisione elettronica',{frequency:120,drive:80,color:'mono'}],['Onde cromatiche',{frequency:45,drive:60,color:'source'}]],
 trackingRoll:[['Nastro leggero',{tear:5,roll:0,jitter:12,width:8}],['Vertical hold perso',{tear:30,roll:35,jitter:40,width:20}]],
 filmTransport:[['Proiezione pulita',{weave:12,flicker:10,dust:12,scratches:8}],['Archivio consumato',{weave:45,flicker:35,dust:65,scratches:70}]],
 filmColor:[['Negativo caldo',{profile:'Negativo caldo',contrast:35,fade:10,warmth:25}],['Diapositiva intensa',{profile:'Diapositiva',contrast:55,fade:0,warmth:5}],['Fotografia sbiadita',{profile:'Sbiadita',contrast:10,fade:30,warmth:35}],['Sviluppo incrociato',{profile:'Cross process',contrast:65,fade:4,warmth:-15}],['Istantanea',{profile:'Istantanea',contrast:30,fade:34,warmth:40}]],
 barrelBlur:[['Ottica morbida',{radius:3,clear:45,fringe:15}],['Lente economica',{radius:9,clear:20,fringe:70}]],
 edgeWarp:[['Contorni liquidi',{distance:10,scale:1,direction:'Normale'}],['Turbolenza tangente',{distance:18,scale:2,direction:'Tangente'}]],
 thermalPrint:[['Scontrino',{profile:'Classico',threshold:55,spread:50,wear:35,paper:45}],['Fax consumato',{profile:'Classico',threshold:60,spread:75,wear:70,paper:10}],['Testina termica',{profile:'Testina',threshold:51,spread:33,wear:44,paper:44}]]
};
