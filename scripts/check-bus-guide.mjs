import assert from 'node:assert/strict';

export async function checkBusGuide(page,base) {
  const field=key=>page.locator('#tg-'+key);
  const trips=page.locator('.example:visible');
  const routes=page.locator('.directory-card:visible');
  const switchTo=async lang=>{
    const link=page.locator('.languages a[lang="'+lang+'"]');
    assert.ok(await link.evaluate(el=>{
      const {top,bottom,left,right}=el.getBoundingClientRect();
      return top>=0 && bottom<=innerHeight && el.contains(document.elementFromPoint((left+right)/2,(top+bottom)/2));
    }),lang+' must be reachable without scrolling');
    // Click in place. Locator.click() can scroll a sticky link back to its original position.
    const box=await link.boundingBox();
    await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
    await page.locator('html[lang="'+lang+'"] #transport-guide.enhanced').waitFor();
    assert.ok(!page.url().includes('?bus='));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  };
  await page.goto(base+'ru.html#after-sun');
  assert.equal(await trips.count(),7);
  await field('mode').selectOption('direct');
  await switchTo('lt');
  await switchTo('en');
  assert.ok(await field('mode').evaluate(el=>el.getBoundingClientRect().top<innerHeight));
  assert.equal(await field('mode').inputValue(),'direct');
  assert.equal(await trips.count(),3);
  await field('mode').selectOption('all');
  await field('search').fill('87');
  await field('region').selectOption('north');
  await switchTo('pl');
  assert.equal(await field('search').inputValue(),'87');
  assert.equal(await field('region').inputValue(),'north');
  assert.equal(await field('after').getAttribute('aria-pressed'),'true');
  assert.equal(await trips.count(),1);
  await field('route').fill('110');
  await field('kind').selectOption('district');
  await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));
  await switchTo('uk');
  assert.equal(await field('date').inputValue(),'20270103');
  assert.equal(await field('kind').inputValue(),'district');
  assert.equal(await field('route').inputValue(),'110');
  assert.equal(await routes.count(),1);
  assert.equal(await trips.count(),1);
  await field('reset').click();
  await field('before').click();
  await field('early').check();
  await page.locator('#trip-controls').evaluate(el=>el.scrollIntoView());
  await switchTo('de');
  await page.waitForURL('**/de.html#plan-sun');
  assert.ok(await field('early').evaluate(el=>el.getBoundingClientRect().top>0));
  assert.ok(await field('early').isChecked());
  assert.equal(await field('region').inputValue(),'all');
  assert.equal(await field('search').inputValue(),'');
  assert.equal(await field('route').inputValue(),'110');
  await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));
  await switchTo('pl');
  await page.waitForURL('**/pl.html#plan-sun');
  assert.ok(await page.locator('#sources').evaluate(el=>el.getBoundingClientRect().top<innerHeight),
    'Switching at the footer must not jump to the service heading');
  await field('times-reset').click();
  await field('date').selectOption('20270109');
  await switchTo('ru');
  assert.equal(await field('date').inputValue(),'20270109');
  assert.equal(await field('kind').inputValue(),'all');
  assert.equal(await field('route').inputValue(),'');
  assert.equal(await routes.count(),19);
  assert.equal(await trips.count(),0);
  await page.locator('[data-choice="night"]').click();
  await switchTo('lt');
  assert.equal(await page.locator('[data-choice][aria-current]').getAttribute('data-choice'),'night');
}
