import fs from 'node:fs';
import {aurora} from './aurora.mjs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const config=JSON.parse(fs.readFileSync(path.join(root,'src/site.config.json'),'utf8'));
const copy=JSON.parse(fs.readFileSync(path.join(root,'src/locales/intro3d.json'),'utf8'));
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const keys=['kicker','title','description','primary','secondary','skip','scroll','arrival','arrivalNote'];
for(const lang of config.languages){
  const t=copy[lang];
  if(!t||Object.keys(t).sort().join()!==[...keys].sort().join()) throw Error(`Incomplete 3D locale: ${lang}`);
  for(const key of keys){
    const expected=(key==='title'||key==='arrival')?2:1;
    const strings=Array.isArray(t[key])?t[key]:[t[key]];
    if(strings.length!==expected||strings.some(s=>typeof s!=='string'||!s.trim())) throw Error(`Invalid 3D locale: ${lang}.${key}`);
  }
}
function markup(lang){
  return aurora(lang,config,copy[lang].skip).intro;
}
const files=[['index.html',config.defaultLanguage,''],...config.languages.map(lang=>[`${lang}/index.html`,lang,'../'])];
for(const [relative,lang,prefix] of files){
  const file=path.join(root,'docs',relative);
  let html=fs.readFileSync(file,'utf8');
  if(html.includes('id="intro3d"')) continue;
  if(!html.includes('<section class="hero">')||!html.includes('</head>')) throw Error(`Unexpected template: ${relative}`);
  html=html.replace('<!-- reading-mode:styles -->',`<link rel="stylesheet" href="${prefix}assets/css/intro3d.css"><script src="${prefix}assets/js/percent3d-mesh.js" defer></script><script src="${prefix}assets/js/intro3d.js" defer></script><script src="${prefix}assets/js/aurora.js" defer></script><!-- reading-mode:styles -->`);
  html=html.replace('<section class="hero">',markup(lang)+'<section class="hero">');
  fs.writeFileSync(file,html);
}
console.log('Added the Aurora garden to the root and all six languages.');
