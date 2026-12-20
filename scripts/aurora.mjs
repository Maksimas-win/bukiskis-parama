import fs from 'node:fs';

const read = file => JSON.parse(fs.readFileSync(new URL('../src/'+file,import.meta.url),'utf8'));
const labels = read('locales/aurora.json');
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function aurora(lang,settings,skip) {
  const values=labels[lang], t=read('locales/'+lang+'.json');
  if(!values || Object.keys(values).sort().join()!==Object.keys(labels.ru).sort().join() ||
     Object.values(values).some(s=>typeof s!=='string'||!s.trim())) throw Error('Incomplete artwork labels for '+lang);
  const a=Object.fromEntries(Object.entries(values).map(([k,v])=>[k,esc(v)]));
  const pct=lang==='en'?'1.2%':'1,2 %';
  const currency=n=>esc(new Intl.NumberFormat(t.locale,{style:'currency',currency:'EUR'}).format(n));
  const val=n=>esc(new Intl.NumberFormat(t.locale).format(n));
  const sky=(prefix='')=>`<div class="world" aria-hidden="true"><canvas id="${prefix}sky"></canvas><canvas id="${prefix}stars"></canvas></div>`;
  const intro=`
<section id="intro3d" class="intro3d aurora" aria-labelledby="aurora-heading">
 <div class="intro3d__pin aurora-front">
  ${sky()}
  <div class="art-toolbar">
    <a class="intro3d__skip" href="#intro3d-content" data-intro-skip>${esc(skip)} ↓</a>
    <div class="art-size js-only" role="group" aria-label="${a.size}">${[1,1.15,1.3].map(n=>`<button type="button" data-ts="${n}" aria-label="${a.size} ${Math.round(n*100)}%" aria-pressed="${n===1}">A</button>`).join('')}</div>
    <button class="js-only art-motion" type="button" data-motion-toggle aria-pressed="true">${a.motion}</button>
  </div>
  <div class="art-title" id="aurora-heading">
   <h1 itemprop="name">${a.heading} <span class="sr-only">${pct} GPM</span></h1>
   <div class="art-number" aria-hidden="true">
    <div class="intro3d__stage">
     <canvas class="intro3d__canvas" width="360" height="180"></canvas>
     <span class="intro3d__fallback">${pct}</span>
    </div>
    <span class="intro3d__copy">GPM</span><span class="intro3d__arrival">FR0512</span>
   </div>
  </div>
  <p class="art-lede">${a.year} · <a href="#intro3d-content">${a.dates}</a><br>${a.lead}</p>
  <div class="hero-fig" data-fig>
   <canvas data-sodas aria-hidden="true"></canvas>
   <div class="replay-wrap js-only" data-replay-wrap>
    <button type="button" class="replay" data-replay aria-label="${a.replay}"><span aria-hidden="true">↻</span><span class="replay-t">${a.replay}</span></button>
   </div>
  </div>
  <div class="quick-calc js-only" data-calc>
   <label for="gpm" class="calc-l">${a.tax}</label>
   <div class="art-field" data-calc-field><input id="gpm" data-calc-input type="text" inputmode="decimal" value="3000" spellcheck="false" maxlength="15" autocomplete="off" aria-describedby="gpm-hint"><span aria-hidden="true">€</span></div>
   <div class="out-l" id="out-l">${a.maximum}</div>
   <output class="art-out" for="gpm" aria-labelledby="out-l"><span class="sr-only" data-calc-sr>${currency(36)}</span><span aria-hidden="true" data-calc-vis>${currency(36)}</span></output>
   <p class="err" role="alert" id="gpm-err" data-calc-error></p>
   <p class="formula" data-calc-formula>${currency(3000)} × ${pct} = ${currency(36)}</p>
   <p class="chips-l" id="amounts-example">${a.examples}</p>
   <div class="chips" role="group" aria-labelledby="amounts-example">${[1000,3000,6000,12000].map(n=>`<button class="chip" type="button" data-calc-set="${n}" aria-pressed="${n===3000}">${val(n)}</button>`).join('')}</div>
  </div>
  <div class="intro3d__actions">
   <a class="intro3d__primary" href="#guide">${a.steps}</a>
   <button class="view-garden js-only" type="button" data-gallery><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15M12 6L17 12L12 18L7 12Z"/></svg>${a.view}</button>
  </div>
  <span class="intro3d__progress-fill" aria-hidden="true"></span>
 </div>
</section>
<div class="art-notes aurora" id="intro3d-content" tabindex="-1">
 <div><h2 class="eyebrow">${a.prepare}</h2><p id="gpm-hint">${a.check} ${a.local}</p><a class="detail-link" href="#calculator">${esc(t.info.link)} ↓</a></div>
 <div><h2 class="eyebrow">${a.title}</h2><p>${a.story}</p><a class="detail-link" href="#light">${a.lights} ↓</a></div>
</div>`;
  const example=`
<section class="light chapter aurora" id="light" aria-labelledby="light-h">
  <div class="light-copy">
   <p class="eyebrow">${esc(t.info.badge)}</p>
   <h2 id="light-h">${a.lights}<br><em>${a.share}</em></h2>
   <p class="js-only">${a.explain}</p>
   <p class="basis">${a.tax} <strong id="sum-basis">${currency(3000)}</strong> <a class="js-only" href="#gpm">${a.change}</a></p>
  </div>
  <div class="art-plot"><canvas id="constellation" aria-hidden="true"></canvas><p id="lights-label" data-of="${a.of}">12 ${a.of} 1 000</p></div>
  <div class="share-select js-only">
   <div class="values"><label for="part">${a.portion} <b id="part-pct">${pct}</b></label><output id="part-eur" for="gpm part" aria-label="${a.share}">${currency(36)}</output></div>
   <input id="part" type="range" min="1" max="12" value="12" step="1" aria-describedby="range-help lights-label">
   <div class="range-ends" aria-hidden="true"><span>${lang==='en'?'0.1%':'0,1 %'}</span><span>${pct}</span></div>
   <p id="range-help">${a.threshold}</p>
   <a class="detail-link" href="#guide">${a.steps} ↓</a>
  </div>
</section>`;
  const gallery=`
<dialog class="aurora" id="gallery" aria-labelledby="gallery-title">
 <div class="theatre">
  ${sky('gallery-')}
  <div class="theatre-top"><div><p class="eyebrow">${a.subtitle}</p><h2 id="gallery-title">${a.title}</h2></div>
   <button id="leave" type="button" aria-label="${a.close}" autofocus>×</button></div>
  <div class="model"><canvas id="sculpture" aria-hidden="true"></canvas></div>
  <div class="studio-panel">
   <p class="studio-copy">${a.rotate}</p>
   <div class="studio-controls">
    <div class="light-chooser" role="group" aria-label="${a.title}">${[a.aurora,a.amber,a.moon].map((s,k)=>`<button type="button" data-tone="${k}" aria-pressed="${k===0}">${s}</button>`).join('')}</div>
    <div class="angles">
     <button type="button" data-turn="-1" aria-label="${a.left}">↶</button>
     <button type="button" id="reset-garden">${a.restart}</button>
     <button type="button" data-turn="1" aria-label="${a.right}">↷</button>
    </div>
    <button type="button" id="reduce" aria-pressed="true">${a.motion}</button>
   </div>
  </div>
 </div>
</dialog>`;
  const status=`<p class="eds-followup">${a.status} <span lang="lt">Pateikti dokumentai ir formos → Pateiktos formos</span>.</p>`;
  const stepSwitch=`<div class="step-switch js-only"><button type="button" aria-pressed="true" data-mode="one">${a.one}</button><button type="button" aria-pressed="false" data-mode="all">${a.all}</button></div>`;
  return {intro,example,gallery,stepSwitch,status};
}
