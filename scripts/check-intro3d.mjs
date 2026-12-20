// Development-only browser QA. Playwright is installed in a temporary directory by CI.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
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
  const info=await page.evaluate(()=>{
   const r=document.querySelector('.intro3d'),a=r.querySelector('.intro3d__actions');
   return {webgl:r.classList.contains('has-webgl'),animated:r.classList.contains('is-animated'),
    overflow:document.documentElement.scrollWidth>innerWidth+1,actionsBottom:a.getBoundingClientRect().bottom,
    introHeight:r.getBoundingClientRect().height,pinHeight:r.querySelector('.intro3d__pin').getBoundingClientRect().height,
    viewport:innerHeight,canvas:[r.querySelector('canvas').width,r.querySelector('canvas').height]};
  });
  assert.ok(info.webgl,`${name}: WebGL must initialize in CI`);
  assert.equal(info.overflow,false,`${name}: horizontal overflow`);
  if(info.animated) assert.ok(info.actionsBottom<=height+2,`${name}: actions clipped`);
  if(width<=730) {
   assert.equal(info.animated,false,`${name}: no sticky animation spacer on phones`);
   assert.ok(Math.abs(info.introHeight-info.pinHeight)<3,`${name}: the mobile introduction must not reserve empty scroll space`);
   assert.ok(info.introHeight<=height,`${name}: the mobile introduction must fit one screen`);
  }
  if(motion==='reduce') assert.equal(info.animated,false);
  assert.deepEqual(errors,[],`${name}: JS/CSP errors`);assert.deepEqual(external,[],`${name}: external initial request`);
  await page.screenshot({path:path.join(output,`${name}.png`)});
  if(name==='desktop') {
   for(const [label,fraction] of [['scroll',.47],['arrival',.94]]){
    await page.evaluate(f=>{const r=document.querySelector('.intro3d'),pin=r.querySelector('.intro3d__pin');
     window.scrollTo({top:(r.offsetHeight-pin.offsetHeight)*f,behavior:'instant'});},fraction);
    await page.waitForFunction(f=>Math.abs(Number(document.querySelector('.intro3d').dataset.progress)-f*100)<3,fraction,{timeout:5000});
    await page.screenshot({path:path.join(output,`${name}-${label}.png`)});
    info[label]=await page.locator('.intro3d').getAttribute('data-progress');
    assert.ok(Math.abs(Number(info[label])-fraction*100)<3,`${label}: scroll does not drive the scene`);
   }
   await page.locator('.intro3d__primary').click();
   // Wait for the anchor to arrive before reversing the scroll. A fixed delay
   // races smooth scrolling when the CI renderer is using software WebGL.
   await page.waitForFunction(()=>{
    const target=document.getElementById('guide');
    const inset=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)+parseFloat(getComputedStyle(target).scrollMarginTop);
    return Math.abs(target.getBoundingClientRect().top-inset)<3;
   },null,{timeout:15000});
   assert.equal(new URL(page.url()).hash,'#guide');
   info.guideTop=await page.locator('#guide').evaluate(el=>el.getBoundingClientRect().top);
   // Use the site's return link so Chromium finishes its anchor navigation
   // before starting the reverse animation, just as a visitor would.
   await page.locator('.site-header .brand').click();
   try {
    await page.waitForFunction(()=>scrollY<2&&Number(document.querySelector('.intro3d').dataset.progress)<2,null,{timeout:10000});
   } catch(error) {
    info.reverseFailure=await page.evaluate(()=>{
     const root=document.querySelector('.intro3d');
     return {scrollY,progress:root.dataset.progress,top:root.getBoundingClientRect().top,
      classes:root.className,bodyClass:document.body.className,visibility:document.visibilityState,hash:location.hash};
    });
    results.push({name,...info,errors,external});
    await page.screenshot({path:path.join(output,'reverse-failure.png')});
    console.error('Reverse-scroll state:',JSON.stringify(info.reverseFailure));
    throw error;
   }
   assert.ok(Number(await page.locator('.intro3d').getAttribute('data-progress'))<2,'Reverse scroll must reassemble the numerals');
   await page.locator('.intro3d__skip').click();await page.waitForTimeout(800);
   assert.equal(new URL(page.url()).hash,'#intro3d-content');
   assert.equal(await page.evaluate(()=>document.activeElement.id),'intro3d-content');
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
   assert.equal(await page.locator('.guide-panel:visible').count(),5);
   await click(page.locator('[data-mode="one"]'));
   assert.equal(await page.locator('.guide-panel:visible').count(),1);
   await click(page.locator('button[data-ts="1.3"]'));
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
  assert.ok(await page.locator('.intro3d__fallback').isVisible());
  assert.ok(await page.locator('.intro3d__primary').isVisible());
  assert.ok(!await page.locator('.mobile-cta').isVisible(),variant+': keep the first screen clear of the floating toolbar');
  if(variant==='no-webgl'){
   await page.locator('#gpm').fill('250');
   assert.equal(await page.locator('#gpm-amount').inputValue(),'250');
   assert.match(await page.locator('#part-eur').textContent(),/3,00/);
  }else{
   assert.equal(await page.locator('.guide-panel:visible').count(),5);
   assert.ok(!await page.locator('[data-gallery]').isVisible());
  }
  assert.equal(await page.locator('.intro3d').evaluate(el=>el.classList.contains('is-animated')),false);
  await page.screenshot({path:path.join(output,variant+'.png')});results.push({name:variant,fallback:true});await page.close();
 }
 console.log(JSON.stringify(results,null,2));
} finally {
 fs.writeFileSync(path.join(output,'results.json'),JSON.stringify(results,null,2));
 if(browser) await browser.close(); await new Promise(resolve=>server.close(resolve));
}
