const fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.DITHER_PLAYWRIGHT_MODULE||'playwright');
(async()=>{const root=path.resolve(__dirname,'..'),server=http.createServer((q,r)=>{try{const p=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);r.setHeader('Content-Type',p.endsWith('.js')?'text/javascript':p.endsWith('.css')?'text/css':p.endsWith('.html')?'text/html':'application/octet-stream');r.end(fs.readFileSync(p));}catch{r.statusCode=404;r.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,executablePath:process.env.DITHER_BROWSER_PATH,args:['--no-sandbox','--disable-dev-shm-usage']}),page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
const wait=()=>page.waitForFunction(()=>/×.*px/.test(document.querySelector('#status').textContent)&&!document.querySelector('#status').textContent.includes('Processing'),{timeout:30000});
const add=async(name)=>{await page.getByRole('button',{name:'Add effect',exact:true}).click();await page.locator('.quick-add').getByRole('textbox',{name:'Search for effects'}).fill(name);await page.locator('.quick-results').getByRole('button',{name,exact:true}).click();await wait();};
try{
 await page.goto('http://127.0.0.1:'+server.address().port);
 await wait();
 await add('Text');
 const button=name=>page.getByRole('button',{name,exact:true});
 await button('Edit content').click();
 await page.locator('#studioStackList .stack-row>button').first().click();
 await page.getByLabel('Text font',{exact:true}).selectOption('Space Grotesk');
 await wait();
 for(const scope of ['nested','main']){
  if(scope==='main')await button('← Main Stack').click();
  await button('Add effect').click();
  const grid=page.locator('.quick-results');
  const thumbs=grid.locator('canvas[data-preview]');
  assert(await thumbs.count()>5);
  for(const thumb of [thumbs.first(),thumbs.last()]){
   await thumb.scrollIntoViewIfNeeded();
   await thumb.evaluate(c=>new Promise((resolve,reject)=>{
    const start=performance.now();
    function check(){
     if(!c.isConnected||performance.now()-start>15000)return reject(Error('Missing gallery preview '+c.dataset.preview));
     if(c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(x=>x))return resolve();
     requestAnimationFrame(check);
    }
    check();
   }));
  }
  assert(!(await grid.innerText()).includes('Unavailable Preview'));
  await page.keyboard.press('Escape');
 }
 assert.deepEqual(errors,[]);
 console.log('Gallery with bundled Text in nested and main stacks PASS');
}finally{await browser.close();server.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
