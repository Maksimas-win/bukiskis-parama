// Runs against the built site on the existing CI loopback server.
import assert from 'node:assert/strict';
import path from 'node:path';

async function checkButtons(page, label) {
  const issues = await page.evaluate(() => {
    const errors = [];
    for (const button of document.querySelectorAll('#steps .nav button, #steps .seg button')) {
      const box = button.getBoundingClientRect();
      if (!box.width || box.x < -1 || box.right > innerWidth + 1 ||
          button.scrollWidth > button.clientWidth + 1 ||
          (button.matches('[data-next]') && box.height > 82)) {
        errors.push([button.textContent,box.x,box.width,box.height,button.scrollWidth]);
      }
      const walker = document.createTreeWalker(button,NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        for (const word of node.data.matchAll(/\S+/g)) {
          const range = document.createRange();
          range.setStart(node,word.index);
          range.setEnd(node,word.index + word[0].length);
          const rects = [...range.getClientRects()];
          if (rects.some(r => r.left < box.left-1 || r.right > box.right+1 ||
                               Math.abs(r.top-rects[0].top)>3)) errors.push(word[0]);
        }
      }
    }
    return errors;
  });
  assert.deepEqual(issues,[],label+' control sizing and word wrapping');
}

export async function checkThread(browser,base,output) {
  const results = [];
  for (const lang of ['ru','lt','en','pl','de','uk']) {
    const page = await browser.newPage({viewport:{width:320,height:568},reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(base+'/'+lang+'/');
    await page.evaluate(()=>document.fonts.ready);
    const bar = page.locator('#cookie-notice');
    const bounds = await bar.boundingBox();
    assert.ok(bounds && bounds.height <= 96 && bounds.y >= 0,lang+' inline privacy notice');
    for (const item of ['#gpm','.out','.hero-cta .btn']) {
      assert.ok(bounds.y + bounds.height <= (await page.locator(item).boundingBox()).y,lang+' '+item);
    }
    const primary = await page.locator('.hero-cta a.btn').first().boundingBox();
    const viewport = page.viewportSize();
    assert.ok(primary.height >= 44 && primary.y + primary.height <= viewport.height,
      lang+' first action fits with notice '+JSON.stringify({primary,viewport}));
    assert.ok(await page.locator('.hero h1 .leaf').first().evaluate(el => {
      const style = getComputedStyle(el);
      return style.backgroundImage === 'none' && style.color !== 'rgba(0, 0, 0, 0)';
    }),lang+' mobile gold must remain visible without a background image');
    await page.screenshot({path:path.join(output,lang+'-first-320.png')});
    for (let i=0;i<3;i++) await page.keyboard.press('Tab');
    assert.ok(await bar.locator('summary').evaluate(el=>document.activeElement===el),lang+' tab order');
    await page.keyboard.press('Enter');
    assert.ok(await bar.locator('p').isVisible() && await bar.locator('a').isVisible());
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    assert.ok(await bar.isHidden());
    assert.ok(await page.locator('header.top .mark').evaluate(el=>document.activeElement===el));
    await page.locator('button[data-ts="1.3"]').click();
    if (lang === 'ru') {
      assert.equal(await page.locator('#video-t').evaluate(el => {
        const range = document.createRange();
        range.setStart(el.firstChild,0);
        range.setEnd(el.firstChild,'Видеоинструкция'.length);
        return range.getClientRects().length;
      }),1,'keep the Russian video title intact at 130%');
    }
    await page.locator('.hero-cta a').click();
    assert.equal(await page.locator('.straw').count(),0);
    for (let step=0;step<5;step++) {
      await checkButtons(page,lang+' step '+(step+1));
      if (step === 1) {
        await page.locator('[data-next]').scrollIntoViewIfNeeded();
        await page.screenshot({path:path.join(output,lang+'-step-320.png')});
      }
      if (step<4) await page.locator('[data-next]').click();
    }
    await page.locator('[data-mode=all]').click();
    assert.equal(await page.locator('.step:visible').count(),5);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.deepEqual(errors,[]);
    results.push({lang,firstVisit:true,largeControls:5});
    await page.close();
  }

  const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'});
  const errors = [];
  page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>{
    const frame = window.requestAnimationFrame.bind(window);
    window.framesRequested = 0;
    window.requestAnimationFrame = fn => { window.framesRequested++; return frame(fn); };
  });
  await page.goto(base+'/ru/');
  await page.locator('[data-cookie-confirm]').click();
  const amount=page.locator('#gpm'), group=page.locator('#gpm-amount');
  await amount.fill('3 000,50 €');
  assert.equal(await group.inputValue(),'3 000,50');
  await page.waitForFunction(()=>document.querySelector('[data-calc-sr]').textContent.includes('36,01'));
  assert.match(await page.locator('#single-result').textContent(),/36,01/);
  await page.locator('#calculator > summary').click();
  await group.fill('200 EUR');
  assert.equal(await amount.inputValue(),'200');
  assert.match(await page.locator('[data-calc-sr]').textContent(),/2,40.+Менее 3/);
  await amount.fill('1000');
  await page.locator('#part').press('Home');
  assert.match(await page.locator('#part').getAttribute('aria-valuetext'),/Менее 3/);
  await page.locator('#part').press('End');
  assert.equal(await page.locator('#minimum.minimum-note').count(),0);

  const cta = page.locator('.hero-cta a');
  await page.evaluate(()=>{
    window.threadEvents=[];
    for (const type of ['popstate','hashchange','wheel','touchstart','keydown','pointerdown']) {
      window.addEventListener(type,()=>window.threadEvents.push(type+':'+location.hash),{passive:true});
    }
    document.addEventListener('animationstart',event=>{
      if(event.animationName==='strawDrop') window.threadEvents.push('strawDrop');
    });
  });
  await cta.click();
  const straw = page.locator('[data-rail-wrap].straw');
  try {
    await straw.waitFor({state:'attached',timeout:3300});
  } catch (error) {
    console.log(await page.evaluate(()=>({
      events:window.threadEvents,hash:location.hash,motion:document.documentElement.dataset.motion,
      top:document.querySelector('[data-rail-wrap]').getBoundingClientRect().top
    })),errors);
    throw error;
  }
  assert.equal(await page.locator('[aria-current=step] .node').evaluate(
    el=>getComputedStyle(el,'::before').animationName),'strawDrop');
  assert.equal(await page.locator('.hero h1 .leaf').first().evaluate(
    el=>getComputedStyle(el).animationName),'goldLight');
  await page.waitForTimeout(300);
  await page.screenshot({path:path.join(output,'ru-thread-390.png')});
  await straw.waitFor({state:'detached',timeout:2100});
  const events=await page.evaluate(()=>window.threadEvents);
  assert.equal(events.filter(e=>e==='strawDrop').length,1);
  assert.ok(await page.evaluate(()=>location.hash==='#steps' && document.activeElement.id==='steps'));
  await page.locator('.foot .back').click();
  await page.waitForFunction(()=>scrollY<2);
  await page.waitForTimeout(9400);
  const idle = await page.evaluate(()=>window.framesRequested);
  await page.waitForTimeout(750);
  assert.equal(await page.evaluate(()=>window.framesRequested),idle,'idle artwork should stop requesting frames');
  await page.mouse.move(160,220);
  await page.waitForFunction(n=>window.framesRequested>n,idle,{polling:100,timeout:1600});
  await cta.click();
  await page.mouse.wheel(0,200);
  await page.waitForTimeout(450);
  assert.equal(await straw.count(),0,'manual scroll cancels pending glint');
  await page.locator('[data-reading-toggle]').click();
  await cta.click();
  assert.equal(await page.locator('html').getAttribute('data-motion'),'off');
  assert.equal(await straw.count(),0);
  assert.deepEqual(errors,[]);
  await page.close();
  results.push({lang:'ru',currency:true,threshold:true,nativeLink:true,events,idle:true,reading:true});

  // Start a real touch navigation independently of the wheel-cancellation
  // scenario. A previous fragment and a pending scroll can affect the result.
  const phone = await browser.newPage({viewport:{width:750,height:342},isMobile:true,
    hasTouch:true,reducedMotion:'no-preference'});
  phone.on('pageerror',error=>errors.push(error.message));
  await phone.goto(base+'/ru/');
  await phone.evaluate(()=>document.fonts.ready);
  await phone.locator('[data-cookie-confirm]').tap();
  await phone.locator('button[data-ts="1.3"]').tap();
  await phone.evaluate(()=>{
    window.drops = [];
    document.addEventListener('animationstart', event=>{
      if (event.animationName==='strawDrop') window.drops.push(event.target.matches('[aria-current=step] .node'));
    },true);
  });
  await phone.locator('.hero-cta a.btn').tap();
  await phone.waitForFunction(()=>window.drops.length>0, null, {timeout:4500});
  await phone.locator('[data-rail-wrap].straw').waitFor({state:'detached',timeout:3500});
  assert.deepEqual(await phone.evaluate(()=>window.drops),[true],'one glint on the active diamond in landscape');
  await phone.setViewportSize({width:390,height:844});
  await phone.waitForFunction(()=>{
    const section = document.querySelector('#steps');
    return document.activeElement===section &&
      Math.abs(section.getBoundingClientRect().top-parseFloat(getComputedStyle(section).scrollMarginTop))<3;
  }, null, {timeout:3500});
  assert.deepEqual(errors,[]);
  await phone.close();
  results.push({lang:'ru',landscapeGlint:true,rotation:true});
  return results;
}
