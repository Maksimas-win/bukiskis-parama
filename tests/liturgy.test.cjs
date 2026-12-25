const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const files=['index.html','motion.js','reader-public.js','style.css','assets/OFL-CormorantGaramond.txt','assets/OFL-Lora.txt','assets/OFL-Manrope.txt','assets/chrysostom.webp','assets/parish-exterior.webp','assets/reading-bold.ttf','assets/reading-italic.ttf','assets/reading.ttf','assets/sans-bold.ttf','assets/sans.ttf','assets/serif-bold.ttf','assets/serif.ttf'].sort();
const read=rel=>fs.readFileSync(path.join(root,rel),'utf8');
test('Publish only reviewed, indexable Russian liturgy guide files, not private material',()=>{
  const source=path.join(root,'src/liturgiya'), output=path.join(root,'docs/liturgiya');
  for(const directory of [source,output]) {
    const actual=fs.readdirSync(directory,{recursive:true,withFileTypes:true}).filter(x=>x.isFile()).map(x=>path.relative(directory,path.join(x.parentPath??x.path,x.name)).split(path.sep).join('/')).sort();
    assert.deepEqual(actual,files);
  }
  for(const rel of files) assert.deepEqual(fs.readFileSync(path.join(source,rel)),fs.readFileSync(path.join(output,rel)),rel);
  const html=read('docs/liturgiya/index.html');
  assert.match(html,/<html lang="ru"/);
  assert.match(html,/<link rel="canonical" href="https:\/\/hram.lt\/liturgiya\/">/);
  assert.match(html,/<meta name="robots" content="index,follow,max-image-preview:large">/);
  assert.equal((html.match(/class="chapter"/g)||[]).length,31);
  assert.ok(html.includes('самостоятельный русскоязычный приходской путеводитель, а не официальное полное издание Служебника'));
  assert.doesNotMatch(html,/scan-data|base64|facsimile|факсимиле|\.pdf["']/i);
  for(const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)){
    if(/^(?:https?:|tel:)/.test(match[1]))continue;
    assert.ok(fs.existsSync(path.resolve(output,match[1].split('#')[0])),match[1]);
  }
});
test('Every GPM locale offers one clearly marked Russian-language link to the guide',()=>{
  for(const rel of ['index.html','ru/index.html','lt/index.html','en/index.html','pl/index.html','de/index.html','uk/index.html']) {
    const html=read('docs/'+rel);
    const matches=[...html.matchAll(/<a href="([.\/]*liturgiya\/)" hreflang="ru">([^<]+)<\/a>/g)];
    assert.equal(matches.length,1,rel);
    assert.ok(matches[0][2].endsWith('(RU)'),rel);
    assert.ok(fs.existsSync(path.resolve(root,'docs',path.dirname(rel),matches[0][1],'index.html')),rel);
  }
});
