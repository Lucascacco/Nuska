import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
import {effectCatalog} from '../../src/materials.js';import {algorithms} from '../../src/engine.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),guide=path.join(root,'docs/guida');
const manifest=JSON.parse(fs.readFileSync(path.join(guide,'assets/manifest.json'),'utf8'));
assert.deepEqual(Object.keys(manifest.effects).sort(),Object.keys(effectCatalog).sort());assert.deepEqual(Object.keys(manifest.patterns).sort(),[...algorithms].sort());
const descriptions=JSON.parse(fs.readFileSync(path.join(root,'docs/tools/descriptions.json'),'utf8'));assert.deepEqual(Object.keys(descriptions).sort(),Object.keys(effectCatalog).sort());
function walk(p){return fs.readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(p,e.name)):[path.join(p,e.name)]);}
const files=[path.join(root,'README.md'),...walk(path.join(root,'docs')).filter(p=>p.endsWith('.md'))];let links=0;
function anchors(text){const ids=new Set([...text.matchAll(/<a id="([^"]+)"/g)].map(m=>m[1]));const seen=new Map();for(const m of text.matchAll(/^#{1,6} (.+)$/gm)){let id=m[1].toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu,'').replace(/ /g,'-');const n=seen.get(id)||0;seen.set(id,n+1);ids.add(id+(n?'-'+n:''));}return ids;}
for(const file of files){const text=fs.readFileSync(file,'utf8');for(const m of text.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g)){const url=m[1];if(/^https?:/.test(url))continue;const [relative,fragment]=url.split('#'),target=relative?path.resolve(path.dirname(file),relative):file;assert.ok(fs.existsSync(target),file+': missing '+url);if(fragment&&target.endsWith('.md'))assert.ok(anchors(fs.readFileSync(target,'utf8')).has(fragment),file+': missing anchor '+url);links++;}}
const patterns=fs.readFileSync(path.join(guide,'retini.md'),'utf8');for(const id of algorithms)assert.ok(patterns.includes(`<a id="${id}"></a>`));
const pages=files.filter(f=>path.basename(f).startsWith('effetti-')).map(f=>fs.readFileSync(f,'utf8')).join('\n');for(const {name}of Object.values(effectCatalog))assert.ok(pages.includes(name),'Missing effect '+name);
const pngs=walk(path.join(guide,'assets')).filter(p=>p.endsWith('.png'));for(const p of pngs)assert.equal(fs.readFileSync(p).subarray(0,8).toString('hex'),'89504e470d0a1a0a');
console.log(`PASS: ${files.length} Markdown pages, ${links} local links, ${pngs.length} PNGs, ${Object.keys(effectCatalog).length} effects, ${algorithms.length} patterns.`);
