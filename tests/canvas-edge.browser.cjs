const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.DITHER_PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const root=path.resolve(__dirname,'..'),server=http.createServer((q,r)=>{
  try{const p=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);r.setHeader('content-type',p.endsWith('.js')?'text/javascript':p.endsWith('.css')?'text/css':p.endsWith('.html')?'text/html':p.endsWith('.svg')?'image/svg+xml':p.endsWith('.jpg')?'image/jpeg':'application/octet-stream');r.end(fs.readFileSync(p));}catch{r.statusCode=404;r.end();}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true,executablePath:process.env.DITHER_BROWSER_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:1366,height:768}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const wait=()=>page.waitForFunction(()=>/×.*px/.test(document.querySelector('#status').textContent)&&document.querySelector('#status').textContent.includes('Preview'));
 const size=async()=>{const r=await page.locator('#art').boundingBox();return {w:Math.round(r.width),h:Math.round(r.height),y:Math.round(r.y)}};
 try{
  await page.goto('http://127.0.0.1:'+server.address().port);await wait();
  assert.equal(await page.locator('#previewQuality').inputValue(),'900');
  assert.equal(await page.locator('#zoom').inputValue(),'fit');
  assert.equal(await page.locator('#compare').inputValue(),'50');
  assert.equal(await page.locator('#divider').isVisible(),true);
  assert.equal(await page.locator('.left .opening-logo').evaluate(img=>img.naturalWidth>0),true);
  assert.equal(await page.locator('#open').isVisible(),true);
  if(process.env.DITHER_EDGE_SOURCE){
   await page.locator('#file').setInputFiles(process.env.DITHER_EDGE_SOURCE);await wait();
   await page.getByRole('switch',{name:'Enable Atkinson',exact:true}).uncheck();
   await page.getByRole('button',{name:'Add effect',exact:true}).click();
   await page.locator('.library-tabs').getByRole('button',{name:'Ready-made looks',exact:true}).click();
   await page.locator('.quick-add').getByRole('textbox',{name:'Search for effects'}).fill('Reeded glass · natural');
   await page.locator('.quick-results .category-title').filter({hasText:'Reeded glass · natural'}).first().click();await wait();
  }
  assert.equal(await page.locator('header').isVisible(),false);
  assert.equal(await page.locator('.left .workspace-modes').isVisible(),true);
  assert.equal(await page.locator('.left .edge-mark').count(),0);
  assert.equal(await page.locator('.left .edge-name').isVisible(),true);
  assert.equal(Math.round((await page.locator('.left').boundingBox()).width),232);
  await page.getByRole('button',{name:'Show / hide stack',exact:true}).click();
  assert.equal(Math.round((await page.locator('.left').boundingBox()).width),52);
  await page.getByRole('button',{name:'Show / hide stack',exact:true}).click();
  assert.equal(Math.round((await page.locator('.left').boundingBox()).width),232);
  assert.equal(await page.locator('.canvas-bottom .view-switch').isVisible(),true);
  const a=await size();assert.equal(a.y,0);assert.ok(a.h>500);
  await page.waitForFunction(()=>document.querySelector('#studioStackList .stack-row'));
  const first=await page.locator('#studioStackList .stack-row').first().boundingBox();assert.ok(first.y<170);
  assert.equal(await page.getByRole('button',{name:'Main Stack',exact:true}).isVisible(),false);
  await page.locator('.edge-stack-menu summary').click();
  assert.equal(await page.getByRole('button',{name:'Insert at start',exact:true}).isVisible(),true);
  assert.equal((await page.locator('#studioStackList .stack-row').first().boundingBox()).y,first.y);
  await page.keyboard.press('Escape');
  await page.locator('.edge-stack-row-menu summary').first().click();
  assert.equal(await page.locator('.edge-stack-row-menu[open]').getByRole('button',{name:'Duplicate',exact:true}).isVisible(),true);
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Variants',exact:true}).click();
  for(let i=0;i<3;i++)await page.locator('#captureVariant').click();
  assert.equal(await page.locator('#variantGrid>div').count(),3);
  assert.deepEqual(await size(),a);
  const popup=await page.locator('#edge-variants').boundingBox();assert.ok(popup.y>0&&popup.y+popup.height<768);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#edge-variants').isVisible(),false);
  await page.getByRole('button',{name:'Comparison',exact:true}).click();
  assert.equal(await page.locator('#compare').isVisible(),true);
  await page.locator('#compare').fill('66');assert.equal(await page.locator('#divider').evaluate(e=>e.style.left),'66%');
  await page.getByRole('button',{name:'Processed',exact:true}).click();assert.equal(await page.locator('#compare').isVisible(),false);
  if(!process.env.DITHER_EDGE_SOURCE){
   const fixture=await page.evaluate(()=>{
    const c=document.createElement('canvas');c.width=1200;c.height=480;const ctx=c.getContext('2d');
    ctx.fillStyle='#336699';ctx.fillRect(0,0,500,480);
    ctx.fillStyle='rgba(204,102,51,0.5)';ctx.fillRect(500,0,500,480);
    return c.toDataURL('image/png').split(',')[1];
   });
   await page.locator('[data-view=split]').click();
   const [picker]=await Promise.all([page.waitForEvent('filechooser'),page.locator('#open').click()]);
   await picker.setFiles({name:'trasparenza.png',mimeType:'image/png',buffer:Buffer.from(fixture,'base64')});
   await page.waitForFunction(()=>document.querySelector('#open').textContent.includes('Replace'));await wait();
   assert.equal(await page.locator('#divider').isVisible(),false);
   assert.equal(await page.locator('.opening-shortcuts').isVisible(),false);
   await page.getByRole('switch',{name:'Enable Atkinson',exact:true}).uncheck();await wait();
   await page.getByRole('button',{name:'Export',exact:true}).click();
   const preview=page.getByRole('group',{name:'Export preview'});
   const blocked=await page.evaluate(()=>{
    const q=document.querySelector('#previewQuality');q.value='600';q.dispatchEvent(new Event('change'));
    document.querySelector('#exportPNG').click();return document.querySelector('#status').textContent;
   });
   assert.equal(blocked,'Wait for the preview');await wait();
   const pngEvent=page.waitForEvent('download');await preview.getByRole('button',{name:'Preview PNG ↓'}).click();
   const png=await pngEvent;assert.equal(png.suggestedFilename(),'trasparenza-preview.png');
   const bytes=fs.readFileSync(await png.path());assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
   const verified=await page.evaluate(async data=>{
    const rendered=document.querySelector('#result'),{width,height}=rendered;
    const source=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
    const bitmap=await createImageBitmap(new Blob([source],{type:'image/png'}));
    const decoded=new OffscreenCanvas(bitmap.width,bitmap.height),ctx=decoded.getContext('2d');ctx.drawImage(bitmap,0,0);bitmap.close();
    const actual=ctx.getImageData(0,0,width,height).data,expected=rendered.getContext('2d').getImageData(0,0,width,height).data;
    let equal=true;for(let i=0;i<actual.length;i++)if(actual[i]!==expected[i]){equal=false;break;}
    return [decoded.width,decoded.height,equal,actual[4*300+3],actual[4*550+3]];
   },bytes.toString('base64'));
   assert.deepEqual(verified,[600,240,true,128,0]);
   const svgEvent=page.waitForEvent('download');await preview.getByRole('button',{name:'Preview SVG ↓'}).click();
   const svg=await svgEvent;assert.equal(svg.suggestedFilename(),'trasparenza-preview.svg');
   assert.match(fs.readFileSync(await svg.path(),'utf8'),/^<svg\b/);
   await page.locator('.studio-drawer').getByRole('button',{name:'Close ×',exact:true}).click();
  }
  if(process.env.DITHER_EDGE_SCREEN){
   if(process.env.DITHER_EDGE_SOURCE){await page.getByRole('button',{name:'Edit content',exact:true}).click();await page.locator('#studioStackList .stack-row').getByRole('button',{name:'Reeded glass',exact:true}).click();}
   await page.screenshot({path:process.env.DITHER_EDGE_SCREEN});
   if(process.env.DITHER_EDGE_SOURCE)await page.getByRole('button',{name:'← Main Stack',exact:true}).click();
  }
  await page.locator('.edge-name').click();await page.keyboard.press('f');
  assert.equal(await page.locator('.left').isVisible(),false);assert.equal(await page.locator('.right').isVisible(),false);
  await page.keyboard.press('Escape');assert.equal(await page.locator('.left').isVisible(),true);
  // Delay the first decoder until the second file is installed.
  await page.evaluate(()=>{
   const decode=window.createImageBitmap.bind(window);
   window.createImageBitmap=async(input,...args)=>{
    if(input.name!=='slow.png')return decode(input,...args);
    await new Promise(resolve=>window.releaseSlow=resolve);
    const bitmap=await decode(input,...args);
    window.lateBitmap=bitmap;
    return bitmap;
   };
   const c=document.createElement('canvas');c.width=64;c.height=64;
   c.toBlob(blob=>{
    for(const name of ['slow.png','latest.png']){
     const dt=new DataTransfer();dt.items.add(new File([blob],name,{type:'image/png'}));
     document.dispatchEvent(new DragEvent('drop',{dataTransfer:dt}));
    }
   });
  });
  await page.waitForFunction(()=>document.querySelector('.edge-name').textContent==='latest');
  await page.evaluate(()=>window.releaseSlow());
  await page.waitForFunction(()=>window.lateBitmap?.width===0);await wait();
  assert.equal(await page.locator('.edge-name').textContent(),'latest');
  let launches=0;
  page.on('worker',worker=>{if(worker.url().includes('/worker.js'))launches++;});
  for(let i=0;i<3;i++){await page.locator('#retry').evaluate(b=>b.click());await wait();}
  assert.equal(launches,0,'drafts should share the idle worker');
  await page.locator('#finalPreview').evaluate(b=>b.click());
  await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('Final pixels'));
  const cancelled=await page.evaluate(async()=>{
   const result=document.querySelector('#result'),save=document.querySelector('#export');
   const original=result.toBlob,click=HTMLAnchorElement.prototype.click;
   let downloads=0,encoded=false;
   try{
    HTMLAnchorElement.prototype.click=()=>downloads++;
    result.toBlob=function(cb,type){
     encoded=true;
     document.querySelector('#cancelExport').click();
     original.call(this,cb,type);
    };
    await save.onclick();
    return [encoded,downloads,save.disabled,document.querySelector('#status').textContent];
   }finally{result.toBlob=original;HTMLAnchorElement.prototype.click=click;}
  });
  assert.deepEqual(cancelled,[true,0,false,'Export cancelled']);
  await page.locator('.edge-focus-toggle').focus();await page.keyboard.press('f');
  assert.equal(await page.locator('body.edge-focus').count(),1);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.edge-focus-toggle:focus').count(),1);
  for(const w of [1024,780,390,320]){
   await page.setViewportSize({width:w,height:844});await page.waitForTimeout(100);
   assert.equal(await page.locator('.opening-mobile').isVisible(),w<=780);
   const fit=await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight]);
   assert.deepEqual(fit,[w,844]);
   const b=await page.locator('.edge-export').boundingBox();assert.ok(b.x>=0&&b.x+b.width<=w);
  }
  await page.getByRole('button',{name:'Menu and stack',exact:true}).click();
  assert.equal(await page.locator('.left').isVisible(),true);
  await page.getByRole('button',{name:'Batch',exact:true}).click();
  assert.equal(await page.locator('#batchWorkspace').isVisible(),true);
  await page.getByRole('button',{name:'← Canvas',exact:true}).click();
  assert.equal(await page.locator('.workspace').isVisible(),true);
  if(!(await page.locator('.left').isVisible()))await page.getByRole('button',{name:'Menu and stack',exact:true}).click();
  await page.getByRole('button',{name:'Video',exact:true}).click();
  await page.locator('#animateImage').click();await page.waitForFunction(()=>!document.querySelector('.video-timeline').hidden);
  await page.locator('.studio-drawer').getByRole('button',{name:'Close ×',exact:true}).click();
  assert.equal(await page.locator('.video-timeline').isVisible(),true);
  // An earlier still must not become the recovered image of a video project.
  await page.waitForFunction(()=>document.querySelector('#saveState').textContent.includes('Updated'));
  await page.locator('#demoVideo').evaluate(b=>b.click());
  await page.waitForFunction(()=>document.querySelector('.edge-name').textContent.includes('video-demo'));
  await page.evaluate(async()=>{
   const {recoveryStore}=await import('./src/recovery.js?v=4.2.0');
   for(let i=0;i<50;i++){
    if((await recoveryStore('get'))?.name.includes('video-demo'))return;
    await new Promise(resolve=>setTimeout(resolve,200));
   }
   throw Error('Video frame was not saved');
  });
  assert.deepEqual(await page.evaluate(async()=>{
   const {recoveryStore}=await import('./src/recovery.js?v=4.2.0');
   const image=await createImageBitmap((await recoveryStore('get')).image);
   const size=[image.width,image.height];image.close();return size;
  }),[320,240]);
  assert.deepEqual(errors,[]);console.log('Canvas layout: top edge, variants without reflow, compare, focus, PNG/SVG preview, mobile 320px, Batch, video timeline PASS');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
