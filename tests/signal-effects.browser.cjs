const fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.DITHER_PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const root=path.resolve(__dirname,'..'),server=http.createServer((q,r)=>{try{const p=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);r.setHeader('Content-Type',p.endsWith('.js')?'text/javascript':p.endsWith('.css')?'text/css':p.endsWith('.html')?'text/html':'application/octet-stream');r.end(fs.readFileSync(p));}catch{r.statusCode=404;r.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,executablePath:process.env.DITHER_BROWSER_PATH,args:['--no-sandbox','--disable-dev-shm-usage']}),page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const wait=()=>page.waitForFunction(()=>/×.*px/.test(document.querySelector('#status').textContent)&&!document.querySelector('#status').textContent.includes('Processing'));
 try{
  await page.goto('http://127.0.0.1:'+server.address().port);await wait();
  const report=await page.evaluate(async()=>{
   const {validateSettings}=await import('./src/engine.js?v=4.1.1'),{applyEffectsAsync}=await import('./src/async-effects.js?v=4.1.1'),{renderPipeline}=await import('./src/pipeline.js?v=4.1.1'),{nodeBase}=await import('./src/flow.js?v=4.1.1'),{makeGroup}=await import('./src/stack-model.js?v=4.1.1');
   const w=128,h=96,src=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;src[i]=x*2;src[i+1]=y*2;src[i+2]=(x*7+y*3)%256;src[i+3]=150;}
   const e=validateSettings({effects:[{type:'jpegGlitch',amount:70,enabled:true,params:{damage:8}}]}).effects[0],warnings=[];
   const out=await applyEffectsAsync(src,w,h,[e],42,1,{warnings}),again=await applyEffectsAsync(src,w,h,[e]);
   const makeBitmap=()=>{const c=new OffscreenCanvas(w,h),cx=c.getContext('2d'),f=cx.createImageData(w,h);f.data.set(src);cx.putImageData(f,0,0);return c.transferToImageBitmap();};
   const node={...nodeBase('effect'),effect:e},s=makeGroup([node]).settings;
   const rendered=await renderPipeline({bitmap:makeBitmap(),size:[w,h],ratio:1,settings:s});
   const nested=await renderPipeline({bitmap:makeBitmap(),size:[w,h],ratio:1,settings:makeGroup([makeGroup([node])]).settings});
   const fallback=warnings.some(x=>x.includes('original'));
   return {changed:out.some((v,i)=>i%4!==3&&v!==src[i]),deterministic:out.every((v,i)=>v===again[i]),alpha:out.every((v,i)=>i%4!==3||v===150),fallback,warnings:rendered.warnings,nested:nested.warnings,width:rendered.canvas.width};
  });
  assert.equal(report.changed,true);assert.equal(report.deterministic,true);assert.equal(report.alpha,true);assert.equal(report.fallback,false);assert.equal(report.width,128);assert.ok(!report.warnings.some(x=>x.includes('original')));assert.ok(!report.nested.some(x=>x.includes('original')));
  await page.getByRole('button',{name:'Add effect',exact:true}).click();await page.locator('.library-tabs').getByRole('button',{name:'Analog',exact:true}).click();assert.equal(await page.locator('.quick-results>div').count(),8);
  await page.locator('.quick-results').getByRole('button',{name:'Composite signal · NTSC / PAL',exact:true}).click();await wait();
  await page.getByRole('combobox',{name:'Starting point',exact:true}).selectOption({label:'Unstable antenna'});await wait();assert.equal(await page.getByRole('slider',{name:'Color bandwidth loss',exact:true}).inputValue(),'75');
  await page.getByRole('button',{name:'Advanced parameters',exact:true}).count();
  await page.locator('#inspectorContent details').filter({has:page.getByText('Advanced parameters',{exact:true})}).evaluate(e=>e.open=true);
  const seed=page.locator('#inspectorContent input[type=range][aria-label=Seed]'),prior=await seed.inputValue();await page.getByRole('button',{name:'New seed',exact:true}).click();await wait();assert.notEqual(await seed.inputValue(),prior);assert.equal(await page.getByRole('slider',{name:'Color bandwidth loss',exact:true}).inputValue(),'75');
  await page.getByRole('button',{name:'Add effect',exact:true}).click();await page.locator('.library-tabs').getByRole('button',{name:'All',exact:true}).click();await page.getByRole('textbox',{name:'Search for effects'}).fill('carrier');assert.equal(await page.locator('.quick-results>div').count(),1);await page.locator('.quick-add').getByRole('button',{name:'Close ×',exact:true}).click();
  await page.getByRole('button',{name:'Add effect',exact:true}).click();await page.locator('.library-tabs').getByRole('button',{name:'Ready-made looks',exact:true}).click();assert.ok(await page.locator('.quick-results>div').count()>=24);assert.equal(await page.locator('canvas[data-preview="look:reeded-natural"]').count(),1);await page.locator('.quick-results').getByRole('button',{name:'Type poster',exact:true}).click();await wait();await page.getByRole('button',{name:'Edit content',exact:true}).click();assert.equal(await page.locator('#studioStackList .stack-row').count(),2);
  await page.getByRole('button',{name:'Add effect',exact:true}).click();await page.getByRole('textbox',{name:'Search for effects'}).fill('Scanner drag');await page.locator('.quick-results').getByRole('button',{name:'Scanner drag',exact:true}).click();await wait();await page.getByRole('button',{name:'Edit content',exact:true}).click();assert.equal(await page.locator('#studioStackList .stack-row').count(),2);
  await page.screenshot({path:path.join(require('node:os').tmpdir(),'dither-signal-ui.png')});assert.deepEqual(errors,[]);console.log('Signal UI: actual JPEG codec, nested pipeline, categories, recipes, seed, search, editable looks PASS');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
