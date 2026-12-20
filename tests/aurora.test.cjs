'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {Script} = require('node:vm');
const test = require('node:test');
const assert = require('node:assert/strict');
const {supportCents,transferableSupportCents} = require('../src/math.js');
const {languages, defaultLanguage} = require('../src/site.config.json');
const art = require('../src/locales/aurora.json');
const read = file => fs.readFileSync(path.join(__dirname,'..','docs',file),'utf8');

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
