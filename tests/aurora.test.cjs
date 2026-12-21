'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {Script} = require('node:vm');
const test = require('node:test');
const assert = require('node:assert/strict');
const {supportCents,transferableSupportCents,parseAmountToCents} = require('../src/math.js');
const {languages, defaultLanguage} = require('../src/site.config.json');
const art = require('../src/locales/aurora.json');
const read = file => fs.readFileSync(path.join(__dirname,'..','docs',file),'utf8');

test('Both GPM inputs accept one euro unit without loosening cent or range checks',()=>{
  for (const [value,result] of [
    ['3 000 €',300000],['3000€',300000],['€3\u00a0000,50',300050],['3\u202f000,50 €',300050],
    ['3000 EUR',300000],['eur 3000.50',300050],[' EUR 0 ',0],['100 000 000,00 EUR',10000000000]
  ]) assert.equal(parseAmountToCents(value),result,value);
  for (const value of ['€','EUR','€3 €','3 EUR €','€€3000','2€0','E U R 20','1e3 EUR',
    '-3 €','3000 USD','3.000,50 €','3.006 EUR','100 000 000,01 €']) {
    assert.equal(parseAmountToCents(value),null,value);
  }
  assert.equal(supportCents(parseAmountToCents('3 000,50 €')),3601);
});

test('All twelve slider positions round once, to integer cents, including the €3 boundary',()=>{
  const values = [0,1,42,99,125,24958,24959,25000,300000,123456,9999999999,10000000000];
  for(let i=0;i<216;i++) values.push((i*4697299+7)*9);
  for (const cents of values) {
    for(let n=1;n<=12;n++){
      const expected=Number((BigInt(cents)*BigInt(n)+500n)/1000n);
      assert.equal(supportCents(cents,n),expected);
    }
    assert.equal(supportCents(cents,12),supportCents(cents));
  }
  for(const n of [0,-1,13,1.1,null,'6',NaN,Infinity]) assert.throws(()=>supportCents(25000,n),RangeError);
  assert.equal(supportCents(123456,6),741);
  assert.equal(transferableSupportCents(24958),0);
  assert.equal(transferableSupportCents(24959),300);
});

test('All seven public entry points contain a localized garden, calculator, and accessible instruction links',()=>{
  assert.deepEqual(Object.keys(art).sort(),[...languages].sort());
  for(const language of [...languages,'']){
    const lang=language||defaultLanguage, html=read((language?language+'/':'')+'index.html');
    assert.deepEqual(Object.keys(art[lang]).sort(),Object.keys(art.ru).sort());
    assert.match(html,/<h1 itemprop="name">/);
    assert.ok(html.includes(art[lang].heading));
    for(const id of ['intro3d','intro3d-content','sky','gallery','sculpture','gpm','gpm-hint','gpm-amount','part','part-eur','guide','weave','dusk','constellation']){
      assert.equal(html.split(`id="${id}"`).length,2,lang+' #'+id);
    }
    assert.equal(html.split('assets/js/aurora.js').length,2);
    assert.ok(html.indexOf('assets/js/math.js')<html.indexOf('assets/js/aurora.js'));
    assert.equal(html.split('data-tone=').length,4);
    assert.match(html,/id="part" type="range" min="1" max="12"/);
    assert.match(html,/href="#intro3d-content" data-intro-skip/);
  }
});

test('Artwork has no network calls or persistent calculator storage and all webfonts are bundled',()=>{
  const js=read('assets/js/aurora.js'),css=read('assets/css/intro3d.css');
  new Script(js);
  assert.doesNotMatch(js,/\b(?:fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|WebSocket)\b/);
  assert.doesNotMatch(css,/(?:https?:|@import|data:font)/);
  const fonts=[...css.matchAll(/url\(\.\.\/fonts\/([\w-]+\.woff2)\)/g)].map(m=>m[1]);
  assert.equal(new Set(fonts).size,5);
  for(const font of fonts) assert.equal(read('assets/fonts/'+font).slice(0,4),'wOF2');
  for(const family of ['Literata','Manrope']) assert.match(read('assets/fonts/'+family+'-OFL.txt'),/OPEN FONT LICENSE/i);
});

test('Stylesheet URLs from cached HTML resolve to the same bundled fonts as the current page',()=>{
  const refs = cssPath => [...read(cssPath).matchAll(/url\(([^)]+\.woff2)\)/g)].map(([,url])=>{
    const resolved = path.posix.join(path.posix.dirname(cssPath),url);
    assert.ok(resolved.startsWith('assets/fonts/'),resolved);
    assert.ok(fs.existsSync(path.join(__dirname,'..','docs',resolved)),resolved);
    return resolved;
  });
  const old = refs('assets/intro3d.css');
  assert.equal(old.length,5);
  assert.deepEqual(old,refs('assets/css/intro3d.css'));
});

test('The original Variant IV follows one continuous path from the garden to voluntary support',()=>{
  const sources=require('../src/locales/guide-iv.json');
  for(const lang of languages) {
    const html=read(lang+'/index.html');
    let pos=-1;
    for(const id of ['intro3d','intro3d-content','dates','light','steps','video','faq','sources','help','parish-details']) {
      const current=html.indexOf('id="'+id+'"');
      assert.ok(current>pos,lang+' section '+id);
      pos=current;
    }
    const header=html.match(/<header class="top">([^]*?)<\/header>/)[1];
    assert.equal(header.match(/data-language=/g).length,6);
    assert.equal(header.match(/data-ts=/g).length,3);
    assert.match(header,/hram\.lt/);
    assert.ok(header.includes('data-motion-toggle'));
    assert.equal((html.match(/ data-goto="\d"/g)||[]).length,5);
    assert.equal((html.match(/type="checkbox" data-done/g)||[]).length,5);
    assert.equal((html.match(/<div class="rail-line"/g)||[]).length,1);
    assert.equal((html.match(/<canvas data-sodas/g)||[]).length,1);
    assert.ok(html.includes('id="gloss-t">'+sources[lang].gloss));
    assert.ok(html.includes('id="gpm-hint"'));
    assert.ok(html.includes('id="recipient-verification"'));
    assert.doesNotMatch(html,/Частный макет|undefined|<a [^>]*href="https:\/\/hram\.lt\/#help"|intro3d__canvas/);
    for(const [,anchor] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes('id="'+anchor+'"'),lang+' #'+anchor);
    for(const [,label] of html.matchAll(/aria-(?:labelledby|describedby|controls)="([^"]+)"/g)){
      for(const token of label.split(/\s+/)) assert.ok(html.includes('id="'+token+'"'),lang+' aria '+token);
    }
  }
});

test('The garden stays centered on the drawing and only the interactive illustration needs a canvas',()=>{
  const js=read('assets/js/aurora.js'),css=read('assets/css/intro3d.css');
  assert.match(js,/small\?w\*\.5:w\*\.775/);
  assert.match(css,/grid-template-areas:"title fig" "lede fig" "calc fig" "cta fig" "notes cap"/);
  assert.match(css,/\.hero h1 \.leaf,.chapter h2 em/);
  assert.ok(css.includes('@keyframes drawSky')&&css.includes('@keyframes glint'));
  assert.ok(read('index.html').includes('Рассмотреть сад'));
});
