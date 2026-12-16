import test from 'node:test';import assert from 'node:assert/strict';
import {historyShortcut} from '../src/shortcuts.js';
const event=(props={})=>({key:'z',ctrlKey:true,target:{tagName:'INPUT',type:'range',closest:()=>null},...props});
test('undo and redo work from parameter sliders on Windows and Mac',()=>{
 assert.equal(historyShortcut(event()),'undo');assert.equal(historyShortcut(event({key:'Z',shiftKey:true})),'redo');assert.equal(historyShortcut(event({key:'y'})),'redo');assert.equal(historyShortcut(event({ctrlKey:false,metaKey:true})),'undo');
});
test('text editing and editable descendants retain native undo',()=>{
 for(const type of ['text','number','search','password'])assert.equal(historyShortcut(event({target:{tagName:'INPUT',type,closest:()=>null}})),null);
 assert.equal(historyShortcut(event({target:{isContentEditable:true}})),null);
 assert.equal(historyShortcut(event({target:{closest:()=>({})}})),null);
});
test('unmodified keys, composition and handled events do not touch history',()=>{
 for(const props of [{ctrlKey:false},{altKey:true},{isComposing:true},{defaultPrevented:true},{key:'s'}])assert.equal(historyShortcut(event(props)),null);
});
