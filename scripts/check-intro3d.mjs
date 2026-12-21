// Development-only browser QA. Playwright is installed in a temporary directory by CI.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {checkThread} from './check-thread.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const require=createRequire(process.env.PLAYWRIGHT_PACKAGE_JSON||'/tmp/intro3d-qa/package.json');
const {chromium}=require('playwright');
const directory=path.join(root,'docs'), output=path.join(root,'qa/intro3d-review');
fs.mkdirSync(output,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
 let pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 if(pathname.endsWith('/')) pathname+='index.html';
 const file=path.resolve(directory,'.'+pathname);
 if(!file.startsWith(directory+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()) {res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base=`http://127.0.0.1:${server.address().port}`, results=[];
let browser;
try {
 browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const [name,width,height,lang,motion] of [
  ['desktop',1440,1000,'ru','no-preference'],['laptop',1366,768,'ru','no-preference'],
  ['mobile',390,844,'ru','no-preference'],['small',320,640,'ru','no-preference'],
  ['lt-mobile',390,844,'lt','no-preference'],['de-mobile',390,844,'de','no-preference'],
  ['en-desktop',1440,1000,'en','no-preference'],['pl-mobile',390,844,'pl','no-preference'],
  ['uk-mobile',390,844,'uk','no-preference'],['reduced-motion',1440,1000,'ru','reduce']
 ]) {
  const page=await browser.newPage({viewport:{width,height},reducedMotion:motion,deviceScaleFactor:1});
  const errors=[],external=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('favicon')) errors.push(m.text());});
  page.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:')) external.push(r.url());});
  await page.goto(`${base}/${lang}/index.html`,{waitUntil:'networkidle'});
  if(await page.locator('#photo-dialog').isVisible()) {
   await page.keyboard.press('Escape');
   await page.locator('#cookie-notice').waitFor({state:'visible'});
  }
  if(await page.locator('[data-cookie-confirm]').isVisible()) await page.locator('[data-cookie-confirm]').click();
  await page.waitForTimeout(1350);
  await page.evaluate(()=>document.fonts.ready);
  const info=await page.evaluate(()=>{
   const box=q=>document.querySelector(q).getBoundingClientRect();
   const hero=box('.hero'),title=box('.hero-title'),fig=box('[data-sodas]');
   const canvas=document.querySelector('[data-sodas]');
   const rgba=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
   let pixels=0;
   for(let i=3;i<rgba.length;i+=4) if(rgba[i])pixels++;
   return {overflow:document.documentElement.scrollWidth>innerWidth+1,langCount:document.querySelectorAll('.langs a').length,
    sideBySide:fig.left>=title.right-1,header:box('.top').height,firstField:box('#gpm').bottom,
    canvas:[canvas.width,canvas.height],gardenPixels:pixels,viewport:innerHeight,
    hero:hero.height,motion:document.documentElement.dataset.motion,
    progress:document.querySelectorAll('.rail [data-goto]').length};
  });
  assert.equal(info.overflow,false,`${name}: horizontal overflow ${JSON.stringify(info)}`);
  assert.equal(info.langCount,6);
  assert.equal(info.progress,5);
  assert.ok(info.sideBySide,`${name}: garden must be to the right of the title`);
  assert.ok(info.gardenPixels>50,`${name}: artwork was not drawn`);
  assert.ok(info.firstField<=height,`${name}: calculator must be in the first viewport`);
  assert.deepEqual(errors,[],`${name}: startup errors ${errors.join(' | ')}`);
  assert.equal(info.motion,motion==='reduce'?'off':'on');
  assert.equal(await page.locator('.step:visible').count(),1);
  assert.ok(await page.locator('.hero h1 .leaf').isVisible());
  assert.deepEqual(errors,[],`${name}: JS/CSP errors`);assert.deepEqual(external,[],`${name}: external initial request`);
  await page.screenshot({path:path.join(output,`${name}.png`)});
  if(name==='desktop'){
   await page.locator('.hero-cta a').click();
   await page.waitForFunction(()=>location.hash==='#steps'&&Math.abs(document.getElementById('steps').getBoundingClientRect().top-16)<3);
   await page.locator('.step.is-current [data-done]').check();
   assert.ok(await page.locator('.rail [data-goto="0"]').evaluate(el=>el.classList.contains('is-done')));
   await page.locator('[data-next]').click();
   assert.equal(await page.locator('[aria-current="step"]').getAttribute('data-goto'),'1');
   await page.locator('[data-goto="1"]').press('ArrowRight');
   assert.equal(await page.locator('[aria-current="step"]').getAttribute('data-goto'),'2');
   await page.locator('[data-goto="2"]').press('End');
   assert.equal(await page.locator('[aria-current="step"]').getAttribute('data-goto'),'4');
   await page.locator('[data-prev]').click();
   assert.equal(await page.locator('[aria-current="step"]').getAttribute('data-goto'),'3');
   await page.locator('[data-goto="0"]').click();
   assert.ok(await page.locator('.step.is-current [data-done]').isChecked());
   await page.screenshot({path:path.join(output,'five-steps.png')});
   await page.locator('.foot .back').click();
   await page.waitForFunction(()=>scrollY<2&&location.hash==='#top');
   await page.locator('.hero [data-replay]').click();
   await page.locator('.lede a').click();
   await page.waitForFunction(()=>location.hash==='#dates'&&Math.abs(document.getElementById('dates').getBoundingClientRect().top-16)<3);
   await page.screenshot({path:path.join(output,'calendar.png')});
   await page.locator('#guide-notes>summary').click();
   assert.ok(await page.locator('#campaign-status').isVisible());
   await page.locator('#guide-notes>summary').click();
   info.stepsAndDates=true;
  }
  if(name==='desktop'||name==='small'){
   const button=page.locator('[data-gallery]'),amount=page.locator('#gpm'),group=page.locator('#gpm-amount');
   const click=async locator=>{
    await locator.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    await locator.click({timeout:8000});
   };
   await click(button);
   assert.ok(await page.locator('#gallery').isVisible());
   await page.waitForFunction(()=>document.querySelector('#sculpture').width>0);
   await click(page.locator('[data-tone="1"]'));
   assert.equal(await page.locator('[data-tone="1"]').getAttribute('aria-pressed'),'true');
   await click(page.locator('[data-turn="1"]'));
   await page.screenshot({path:path.join(output,name+'-amber.png')});
   await click(page.locator('#leave'));
   await page.waitForFunction(()=>document.activeElement===document.querySelector('[data-gallery]'));
   await click(page.locator('[data-motion-toggle]'));
   assert.equal(await page.locator('html').getAttribute('data-motion'),'off');
   await amount.fill('3000');
   const slider=page.locator('#part'),share=page.locator('#part-eur');
   await slider.press('End');
   for(let j=0;j<6;j++) await slider.press('ArrowLeft');
   assert.match(await share.textContent(),/18,00/);
   assert.match(await page.locator('#lights-label').textContent(),/^6 из/);
   await click(page.locator('#calculator > summary'));
   await group.fill('1234,56');
   assert.equal(await amount.inputValue(),'1234,56');
   assert.match(await share.textContent(),/7,41/);
   await amount.fill('249,58');
   assert.equal(await group.inputValue(),'249,58');
   assert.match(await page.locator('[data-calc-formula]').textContent(),/Менее 3/);
   await amount.fill('100000001');
   assert.equal(await amount.getAttribute('aria-invalid'),'true');
   assert.equal(await group.getAttribute('aria-invalid'),'true');
   assert.equal(await share.textContent(),'—');
   await click(page.locator('[data-calc-set="6000"]'));
   assert.equal((await group.inputValue()).replace(/\s/g,''),'6000');
   assert.match(await share.textContent(),/36,00/);
   await click(page.locator('[data-mode="all"]'));
   assert.equal(await page.locator('.step:visible').count(),5);
   await click(page.locator('[data-mode="one"]'));
   assert.equal(await page.locator('.step:visible').count(),1);
   await click(page.locator('button[data-ts="1.3"]'));
   assert.equal(await page.locator('html').getAttribute('data-ts'),'1.3');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
   assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   info.gardenAndCalculator=true;
  }
  results.push({name,...info,errors,external});await page.close();
 }
 for(const variant of ['no-js','no-webgl']){
  const page=await browser.newPage({viewport:{width:390,height:844},javaScriptEnabled:variant!=='no-js'});
  if(variant==='no-webgl') await page.addInitScript(()=>{
   const original=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(type,...args){return /webgl/i.test(type)?null:original.call(this,type,...args);};
  });
  await page.goto(`${base}/ru/index.html`);
  if(await page.locator('#photo-dialog').isVisible()) {
   await page.keyboard.press('Escape');
   await page.locator('#cookie-notice').waitFor({state:'visible'});
  }
  if(await page.locator('[data-cookie-confirm]').isVisible()) await page.locator('[data-cookie-confirm]').click();await page.waitForTimeout(300);
  assert.ok(await page.locator('.hero h1 .leaf').isVisible());
  assert.ok(await page.locator('.hero-cta .btn').isVisible());
  assert.equal(await page.locator('.hero h1 .leaf').innerText().then(s=>s.replace(/\s/g,'')),'1,2%GPM');
  if(variant==='no-webgl'){
   await page.locator('#gpm').fill('250');
   assert.equal(await page.locator('#gpm-amount').inputValue(),'250');
   assert.match(await page.locator('#part-eur').textContent(),/3,00/);
  }else{
   assert.equal(await page.locator('.step:visible').count(),5);
   assert.ok(!await page.locator('[data-gallery]').isVisible());
  }
  assert.ok(await page.locator('#dates').isVisible());
  assert.ok(await page.locator('#steps').isVisible());
  assert.equal(await page.locator('.hero').evaluate(el=>getComputedStyle(el).position),'relative');
  await page.screenshot({path:path.join(output,variant+'.png')});results.push({name:variant,fallback:true});await page.close();
 }
 results.push(...await checkThread(browser,base,output));
 console.log(JSON.stringify(results,null,2));
} finally {
 fs.writeFileSync(path.join(output,'results.json'),JSON.stringify(results,null,2));
 if(browser) await browser.close(); await new Promise(resolve=>server.close(resolve));
}
