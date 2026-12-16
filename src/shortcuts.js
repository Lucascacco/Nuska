/** Keep native text undo while allowing project undo from sliders and buttons. */
export function historyShortcut(event){
 if(event.defaultPrevented||event.isComposing||event.altKey||!(event.ctrlKey||event.metaKey))return null;
 const target=event.target;
 if(target?.isContentEditable||target?.closest?.('textarea,select,[role="textbox"]'))return null;
 if(target?.tagName==='INPUT'&&!['range','checkbox','radio','button','submit','reset','color','file'].includes(target.type))return null;
 const key=event.key.toLowerCase();
 if(key==='z')return event.shiftKey?'redo':'undo';
 if(key==='y'&&!event.shiftKey)return 'redo';
 return null;
}
