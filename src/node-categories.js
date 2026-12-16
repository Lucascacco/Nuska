import {specs} from './composition.js?v=4.1.1';
import {studioSpecs} from './experimental.js?v=4.1.1';
export const nodeCategories={source:{name:'Sorgenti',color:'#8ab28b'},composition:{name:'Composizione',color:'#7ca9e8'},pattern:{name:'Retini',color:'#b59be5'},adjustment:{name:'Regolazioni',color:'#d5b16f'},effect:{name:'Effetti',color:'#78bdb2'}};
export const isTemporal=n=>n?.kind==='effect'&&!!studioSpecs[n.effect.type]?.temporal;
export function nodeCategory(n){if(n?.kind==='group')return n.layer?'source':'composition';if(n?.kind==='composition')return specs[n.type].inputs?'composition':'source';if(!n||n.kind==='mix')return'composition';if(n.kind==='pattern')return'pattern';if(n.kind==='adjustment'||['lut','gradientmap','duotone','invert','posterize'].includes(n.effect?.type))return'adjustment';return'effect';}
