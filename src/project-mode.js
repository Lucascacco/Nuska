import {isChain} from './graph.js?v=4.1.1';
export function requiresNodes(settings){return Boolean(settings.graph&&!isChain(settings))||(settings.nodes||[]).some(n=>n.kind==='group'&&requiresNodes(n.settings));}
export function savedMode(project){return requiresNodes(project.settings)?'nodes':'stack';}
export let editorMode='stack';
export function enterProject(){editorMode='stack';document.body.dataset.projectMode='stack';document.dispatchEvent(new Event('studio-project-mode'));}
export async function chooseMode(){return 'stack';}
