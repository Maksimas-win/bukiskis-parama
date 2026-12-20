import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const config=JSON.parse(fs.readFileSync(path.join(root,'src/site.config.json'),'utf8'));
for(const lang of ['',...config.languages]){
  const file=path.join(root,'docs',lang,'index.html'),prefix=lang?'../':'';
  const page=fs.readFileSync(file,'utf8');
  if(page.includes('/js/aurora.js')) continue;
  const styles=`<link rel="stylesheet" href="${prefix}assets/css/styles.css">`;
  if(!page.includes('data-player')||!page.includes('data-sodas')||!page.includes(styles)) throw Error('Missing Variant IV markup in '+file);
  const html=page.replace(styles,styles+`<link rel="stylesheet" href="${prefix}assets/css/intro3d.css">`)
    .replace('<!-- reading-mode:styles -->',`<script src="${prefix}assets/js/aurora.js" defer></script><script src="${prefix}assets/js/intro3d.js" defer></script><!-- reading-mode:styles -->`);
  fs.writeFileSync(file,html);
}
console.log('Added local garden, sky and step controls for Variant IV.');
