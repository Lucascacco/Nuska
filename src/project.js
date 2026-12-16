import {validateSettings} from './engine.js?v=4.1.1';
export function parseProject(text){
 if(text.length>90000000)throw Error('Progetto oltre 90 MB');const d=JSON.parse(text);
 if(d.format!=='dither-studio'||![2,3,4,5].includes(d.version)||typeof d.name!=='string'||d.name.length>120||typeof d.image!=='string'||!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(d.image))throw Error('File progetto non valido');
 return {...d,settings:validateSettings(d.settings),variants:validateVariants(d.variants)};
}
export function makeProject(name,image,settings,editorMode,variants=[]){return JSON.stringify({format:'dither-studio',editorMode,version:settings.nodes?.some(n=>n.kind==='group')?5:settings.graph?4:settings.nodes?3:2,variants,name:name.slice(0,120),image,settings:validateSettings(settings)});}

export function validateVariants(items=[]){if(!Array.isArray(items)||items.length>8)throw Error('Massimo 8 varianti');return items.map(v=>{if(typeof v.name!=='string'||v.name.length>80||typeof v.image!=='string'||v.image.length>2000000||!/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v.image))throw Error('Variante non valida');return {...v,settings:validateSettings(v.settings)};});}
