import fs from 'node:fs';

const read = file => JSON.parse(fs.readFileSync(new URL('../src/locales/'+file,import.meta.url),'utf8'));
const labels=read('aurora.json'), guide=read('guide-iv.json');
const stepsRu=read('guide-steps.ru.json');
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function translated(fields,lang) {
  const values=fields[lang];
  if(!values || Object.keys(values).sort().join()!==Object.keys(fields.ru).sort().join() ||
     Object.values(values).some(s=>typeof s!=='string'||!s.trim())) throw Error('Incomplete artwork labels for '+lang);
  return Object.fromEntries(Object.entries(values).map(([k,v])=>[k,esc(v)]));
}

// Variant IV. The pages share a single composition and the same controls in all six languages.
const busLabels={
  "ru": "Автобусы к храму",
  "lt": "Autobusu į bažnyčią",
  "en": "Buses to church",
  "pl": "Autobusem do cerkwi",
  "uk": "Автобуси до храму",
  "de": "Mit dem Bus zur Kirche"
};
export function aurora({lang,isRoot,settings,t,languages,reading,more,screen,external,dateText}){
  const values=labels[lang], a=translated(labels,lang), z=translated(guide,lang);
  const pct=lang==='en'?'1.2%':'1,2 %', smallPct=lang==='en'?'0.1%':'0,1 %';
  const money=n=>esc(new Intl.NumberFormat(t.locale,{style:'currency',currency:'EUR'}).format(n));
  const number=n=>esc(new Intl.NumberFormat(t.locale).format(n));
  const factor=number(.012), caption=z.caption.replace('{sum}',money(3000)).replace('{total}',money(36));
  const rail=z.rail.split('/');
  if (rail.length!==5 || t.steps.length!==5) throw Error('Invalid step count in '+lang);
  const playText=lang==='ru'?'Смотреть видео налоговой инспекции на YouTube':esc(t.videoExternal);
  function step(index) {
    if(lang==='ru'){
      const {title,paragraphs}=stepsRu[index];
      // The fixed markup contains only the EDS link and the Lithuanian form labels.
      return `<h3 tabindex="-1">${esc(title)}</h3>`+paragraphs.map((p,i)=>`<p${index===0&&i===1?' class="warn"':''}>${p}</p>`).join('');
    }
    const [title,body]=t.steps[index];
    const link=index===0?`<p>${external('https://deklaravimas.vmi.lt/',t.edsLink,'detail-link')}</p>`:'';
    const status=index===4&&!body.includes('Pateiktos formos')?`<p>${a.status} <span lang="lt">Pateikti dokumentai ir formos → Pateiktos formos</span>.</p>`:'';
    return `<h3 tabindex="-1">${esc(title)}</h3><p>${esc(body)}</p>${link}${status}`;
  }
  const head=`
<a class="skip" href="#main">${esc(t.skip)}</a>
<a class="skip" href="#intro3d-content" data-intro-skip>${esc(t.menu)}</a>
<header class="top">
  <a class="mark" href="#top"><svg viewBox="0 0 22 22" aria-hidden="true" focusable="false"><path d="M11 1.5L20.5 11 11 20.5 1.5 11Z" fill="none" stroke="#EDB95E" stroke-width="1.3" stroke-linejoin="round"/><path d="M1.5 11L13.2 13.4 20.5 11M11 1.5L13.2 13.4 11 20.5" fill="none" stroke="#EDB95E" stroke-width="1.3" stroke-linejoin="round"/><path d="M1.5 11L8.8 8.6 20.5 11M11 1.5L8.8 8.6 11 20.5" fill="none" stroke="#EDB95E" stroke-width=".8" stroke-opacity=".45"/></svg>hram.lt <span class="mark-sub">${pct} GPM</span></a>
  <nav class="langs" id="language-control" aria-label="${esc(t.language)}"><ul>${languages}</ul></nav>
  <div class="tools js-only">
    <div class="ts" role="group" aria-labelledby="ts-l">
      <span class="ts-l" id="ts-l">${a.size}</span>
      <button type="button" data-ts="1" aria-pressed="true" aria-label="${a.size} 100%">A</button>
      <button type="button" data-ts="1.15" aria-pressed="false" aria-label="${a.size} 115%">A</button>
      <button type="button" data-ts="1.3" aria-pressed="false" aria-label="${a.size} 130%">A</button>
    </div>
    <button type="button" class="motion" data-motion-toggle aria-pressed="true"><span class="motion-dot" aria-hidden="true"></span>${a.motion}</button>
  </div>
  ${reading}
</header>`;
  const hero=`
<section class="hero" aria-labelledby="start" id="intro3d"><div class="world" aria-hidden="true"><canvas id="sky"></canvas><canvas id="stars"></canvas></div>
  <div class="hero-title" id="start">
    <h1 itemprop="name">${a.heading} <span class="leaf">${pct} GPM</span></h1>
  </div>
  <p class="lede">${a.year} · <a href="#dates">${a.dates}</a><br>${a.lead}</p>
  <div class="hero-fig" data-fig><canvas data-sodas aria-hidden="true"></canvas>
    <div class="replay-wrap js-only" data-replay-wrap>
      <button type="button" class="replay" data-replay aria-label="${a.replay}"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M5 3v4.6h4.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="replay-t">${a.replay}</span></button>
      <span class="replay-off">${z.off}</span>
    </div>
  </div>

  <div class="calc" data-calc>
    <label class="calc-l" for="gpm">${a.tax}</label>
    <div class="field" data-calc-field><input id="gpm" maxlength="15" data-calc-input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" value="3000" aria-describedby="gpm-hint"><span aria-hidden="true">€</span></div>
    <p class="out-l" id="out-l">${a.maximum}</p>
    <output class="out" for="gpm" aria-labelledby="out-l" data-calc-out><span class="vh" data-calc-sr>${money(36)}</span><span aria-hidden="true" data-calc-vis>${money(36)}</span></output>
    <p class="err" id="gpm-err" data-calc-error role="alert"></p>
    <p class="formula" data-calc-formula>${money(3000)} × ${factor} = ${money(36)}</p>
    <p class="chips-l js-only" id="chips-l">${a.examples}</p>
    <div class="chips js-only" role="group" aria-labelledby="chips-l">
      <button type="button" class="chip" data-calc-set="1000" aria-pressed="false">${number(1000)}<span class="vh">&nbsp;€</span></button>
      <button type="button" class="chip" data-calc-set="3000" aria-pressed="true">${number(3000)}<span class="vh">&nbsp;€</span></button>
      <button type="button" class="chip" data-calc-set="6000" aria-pressed="false">${number(6000)}<span class="vh">&nbsp;€</span></button>
      <button type="button" class="chip" data-calc-set="12000" aria-pressed="false">${number(12000)}<span class="vh">&nbsp;€</span></button>
    </div>
  </div>

  <div class="hero-cta" data-primary-actions>
    <a class="btn" href="#steps">${a.steps}</a>
    <button type="button" class="view-garden js-only" data-gallery><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15M12 6L17 12L12 18L7 12Z"/></svg>${a.view}</button>
  </div>

  <div class="hero-cap">
    <p class="eyebrow"><span aria-hidden="true">✦</span> ${a.title}</p><p>${a.story}</p>
    <p data-calc-cap data-template="${z.caption}">${caption}</p>
  </div>

  <div class="hero-notes">
    <p class="eyebrow"><span aria-hidden="true">✦</span> ${z.input}</p><p id="gpm-hint">${z.hint}</p><p>${z.unit} ${a.local}</p><a class="detail-link" href="#video">${z.watch} <span aria-hidden="true">↓</span></a></div>
</section>

<nav class="chapter-nav" id="intro3d-content" aria-label="${esc(t.menu)}">
  <a href="#dates">${z.navDates}</a><a href="#light">${z.navPart}</a><a href="#steps">${z.navSteps}</a><a href="#video">${esc(t.nav[1])}</a><a href="#faq">${esc(t.nav[2])}</a><a href="#help">${esc(t.nav[3])}</a>
  <!-- chapter:helper -->
</nav>
<div class="bus-directions"><p class="eyebrow">${isRoot?'<a href="/bus/">Как доехать до храма</a>':`<a href="/bus/guide/${lang}.html">${busLabels[lang]}</a>`}</p></div>`;
  const dates=`
<section id="dates" class="dates chapter" aria-labelledby="dates-h" tabindex="-1">
  <div class="date-main">
    <p class="eyebrow"><span aria-hidden="true">✦</span> ${z.calendar}</p>
    <h2 id="dates-h">${z.from}<br>${z.to} <em>2027</em></h2>
    <p>${z.calendarText.replace("2026","<strong>2026</strong>")}</p>
    <a class="detail-link" href="https://www.vmi.lt/evmi/paramos-skyrimas-34-str.-1" target="_blank" rel="noopener noreferrer">${z.vmiDates} <span aria-hidden="true">↗</span></a>
  </div>
  <div class="prep">
    <h3>${a.prepare}</h3>
    <ul class="preflight">
      <li><span>01</span><div><strong>${z.who}</strong> ${z.whoText}</div></li>
      <li><span>02</span><div><strong>${z.how}</strong> ${z.howText}</div></li>
      <li><span>03</span><div><strong>${z.prior}</strong> ${z.priorText}</div></li>
    </ul>
  </div>
</section>
${more}
<section class="light chapter" id="light" aria-labelledby="light-h" tabindex="-1">
  <div class="light-copy">
    <p class="eyebrow"><span aria-hidden="true">✦</span> ${z.interactive}</p>
    <h2 id="light-h">${a.lights}<br><em>${a.share}</em></h2>
    <p>${z.lightsText}</p>
    <p class="basis">${a.tax} <strong id="sum-basis">${money(3000)}</strong><a class="js-only" href="#gpm">${a.change}</a></p>
  </div>
  <div class="art-plot">
    <canvas id="constellation" aria-hidden="true"></canvas>
    <p id="lights-label" data-of="${a.of}">12 ${a.of} 1 000</p>
  </div>
  <div class="share-select js-only">
    <div class="values"><label for="part">${a.portion} <b id="part-pct">${pct}</b></label><output id="part-eur" for="gpm part" aria-label="${a.share}">${money(36)}</output></div>
    <input id="part" type="range" min="1" max="12" value="12" step="1" aria-describedby="range-help lights-label">
    <div class="range-ends" aria-hidden="true"><span>${smallPct}</span><span>${pct}</span></div>
    <p id="range-help">${a.explain} <span id="minimum">${a.threshold}</span></p>
    <a class="detail-link" href="#steps">${z.nextToSteps} <span aria-hidden="true">↓</span></a>
  </div>
</section>`;
  const steps=`
<section class="steps" id="steps" aria-labelledby="steps-t" data-player data-next-label="${z.next}" data-step-word="${esc(t.stepWord)}" data-of="${esc(t.ofWord)}" data-finish="${z.toFAQ}" data-done-label="${z.done}" data-all-label="${z.allTitle}" tabindex="-1">
  <p class="eyebrow"><span aria-hidden="true">✦</span> ${z.process}</p>
<div class="steps-head">
    <div>
      <h2 id="steps-t">${z.stepsTitle}</h2>
      <p>${z.instruction}</p>
    </div>
    <div class="seg js-only" role="group" aria-label="${z.mode}">
      <button type="button" data-mode="one" aria-pressed="true">${a.one}</button>
      <button type="button" data-mode="all" aria-pressed="false">${z.all}</button>
    </div>
  </div>
  <div class="steps-body">
    <div class="steps-main">
      <div class="rail-wrap js-only" data-rail-wrap>
        <div class="rail-line" aria-hidden="true"><span class="rail-base"></span><span class="rail-lit"></span><span class="rail-spark"></span></div>
        <ol class="rail" aria-label="${z.navSteps}">
          <li><button type="button" data-goto="0"><span class="node"><svg viewBox="0 0 52 52" aria-hidden="true" focusable="false"><path class="node-d" d="M26 2L50 26 26 50 2 26Z"/><path class="node-e" d="M2 26H14M38 26H50"/><path class="node-c" d="M38 8l4 4 8-9"/></svg><b>1</b></span> <span class="rail-t">${rail[0]}</span><span class="vh" data-done-sr></span></button></li>
          <li><button type="button" data-goto="1"><span class="node"><svg viewBox="0 0 52 52" aria-hidden="true" focusable="false"><path class="node-d" d="M26 2L50 26 26 50 2 26Z"/><path class="node-e" d="M2 26H14M38 26H50"/><path class="node-c" d="M38 8l4 4 8-9"/></svg><b>2</b></span> <span class="rail-t">${rail[1]}</span><span class="vh" data-done-sr></span></button></li>
          <li><button type="button" data-goto="2"><span class="node"><svg viewBox="0 0 52 52" aria-hidden="true" focusable="false"><path class="node-d" d="M26 2L50 26 26 50 2 26Z"/><path class="node-e" d="M2 26H14M38 26H50"/><path class="node-c" d="M38 8l4 4 8-9"/></svg><b>3</b></span> <span class="rail-t">${rail[2]}</span><span class="vh" data-done-sr></span></button></li>
          <li><button type="button" data-goto="3"><span class="node"><svg viewBox="0 0 52 52" aria-hidden="true" focusable="false"><path class="node-d" d="M26 2L50 26 26 50 2 26Z"/><path class="node-e" d="M2 26H14M38 26H50"/><path class="node-c" d="M38 8l4 4 8-9"/></svg><b>4</b></span> <span class="rail-t">${rail[3]}</span><span class="vh" data-done-sr></span></button></li>
          <li><button type="button" data-goto="4"><span class="node"><svg viewBox="0 0 52 52" aria-hidden="true" focusable="false"><path class="node-d" d="M26 2L50 26 26 50 2 26Z"/><path class="node-e" d="M2 26H14M38 26H50"/><path class="node-c" d="M38 8l4 4 8-9"/></svg><b>5</b></span> <span class="rail-t">${rail[4]}</span><span class="vh" data-done-sr></span></button></li>
        </ol>
      </div>
      <p class="count" data-count aria-live="polite"></p>
      <ol class="list" role="list" data-list>
        <li class="step is-current"><span class="step-n" aria-hidden="true"><span class="node"><svg viewBox="0 0 52 52" aria-hidden="true" focusable="false"><path class="node-d" d="M26 2L50 26 26 50 2 26Z"/><path class="node-e" d="M2 26H14M38 26H50"/><path class="node-c" d="M38 8l4 4 8-9"/></svg><b>1</b></span></span><div>${step(0)}<label class="done js-only"><input type="checkbox" data-done>${z.done}</label></div></li>
        <li class="step"><span class="step-n" aria-hidden="true"><span class="node"><svg viewBox="0 0 52 52" aria-hidden="true" focusable="false"><path class="node-d" d="M26 2L50 26 26 50 2 26Z"/><path class="node-e" d="M2 26H14M38 26H50"/><path class="node-c" d="M38 8l4 4 8-9"/></svg><b>2</b></span></span><div>${step(1)}<label class="done js-only"><input type="checkbox" data-done>${z.done}</label></div></li>
        <li class="step"><span class="step-n" aria-hidden="true"><span class="node"><svg viewBox="0 0 52 52" aria-hidden="true" focusable="false"><path class="node-d" d="M26 2L50 26 26 50 2 26Z"/><path class="node-e" d="M2 26H14M38 26H50"/><path class="node-c" d="M38 8l4 4 8-9"/></svg><b>3</b></span></span><div>${step(2)}<label class="done js-only"><input type="checkbox" data-done>${z.done}</label></div></li>
        <li class="step"><span class="step-n" aria-hidden="true"><span class="node"><svg viewBox="0 0 52 52" aria-hidden="true" focusable="false"><path class="node-d" d="M26 2L50 26 26 50 2 26Z"/><path class="node-e" d="M2 26H14M38 26H50"/><path class="node-c" d="M38 8l4 4 8-9"/></svg><b>4</b></span></span><div>${step(3)}<label class="done js-only"><input type="checkbox" data-done>${z.done}</label></div></li>
        <li class="step"><span class="step-n" aria-hidden="true"><span class="node"><svg viewBox="0 0 52 52" aria-hidden="true" focusable="false"><path class="node-d" d="M26 2L50 26 26 50 2 26Z"/><path class="node-e" d="M2 26H14M38 26H50"/><path class="node-c" d="M38 8l4 4 8-9"/></svg><b>5</b></span></span><div>${step(4)}<label class="done js-only"><input type="checkbox" data-done>${z.done}</label></div></li>
      </ol>
      <div class="nav js-only">
        <button type="button" class="btn btn-2" data-prev disabled>${esc(t.guidePrev)}</button>
        <button type="button" class="btn" data-next>${z.next}</button>
      </div>
    </div>
    <aside class="gloss" aria-labelledby="gloss-t">
      <h3 id="gloss-t">${z.gloss}</h3>
      <dl>
        <dt>GPM</dt><dd>${z.tax}${lang==="lt"?"":' <span lang="lt">gyventojų pajamų mokestis</span>'}</dd>
        <dt>VMI</dt><dd>${z.vmi}</dd>
        <dt>EDS</dt><dd>${z.eds}</dd>
        <dt>FR0512</dt><dd>${z.form}</dd>
      </dl>
      <a class="detail-link" href="#calculator">${z.together}</a>
    </aside>
  </div>
  <p class="verification-note" id="recipient-verification"${settings.campaign.recipientVerified?' hidden':''}>${esc(t.unverified)}</p>
</section>`;
  const video=`
<section class="video" id="video" aria-labelledby="video-t" tabindex="-1">
  <div class="film-world" aria-hidden="true"><canvas id="weave"></canvas></div><p class="eyebrow"><span aria-hidden="true">✦</span> ${z.screen}</p>
<h2 id="video-t">${z.movie}</h2>
  <p>${z.movieText}</p>
  <a class="play-row" href="https://www.youtube.com/watch?v=${settings.video.id}" target="_blank" rel="noopener noreferrer"><span class="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 3l16 9-16 9z"/></svg></span><span>${playText}</span></a>
</section>
${screen}`;
  const faq=`
<section class="faq" id="faq" aria-labelledby="faq-t" tabindex="-1">
  <p class="eyebrow"><span aria-hidden="true">✦</span> ${z.faqIntro}</p>
<h2 id="faq-t">${z.faq}</h2>
  <div class="answers" itemscope itemtype="https://schema.org/FAQPage">${t.faq.map(([q,a])=>`<details itemprop="mainEntity" itemscope itemtype="https://schema.org/Question"><summary itemprop="name">${esc(q)}</summary><p itemprop="acceptedAnswer" itemscope itemtype="https://schema.org/Answer"><span itemprop="text">${esc(a)}</span></p></details>`).join('')}</div>
</section>

`;
  const sources=`
<section class="src" aria-labelledby="src-t" id="sources">
  <h2 id="src-t">${z.sources}</h2><p class="audit-date">${esc(t.reviewed)} · ${esc(dateText)}</p>
  <ol>${settings.sources.map((url,i)=>`<li>${external(url,t.sourceNames[i],'source-link')}</li>`).join('')}
    <li>${external('https://ich.unesco.org/en/RL/sodai-straw-garden-making-in-lithuania-01987','UNESCO · '+values.title,'source-link')}</li>
  </ol>
</section>`;
  const help=`
<section class="help" id="help" aria-labelledby="help-t">
  <div class="vespers" aria-hidden="true"><canvas id="dusk"></canvas></div><p class="eyebrow"><span aria-hidden="true">✦</span> ${z.gift}</p>
  <h2 id="help-t">${z.parish}</h2>
  <p>${z.parishText}</p><p>${z.neutral}</p>
  <a class="btn" href="#parish-details">${z.howHelp}</a>
</section>
`;
  const gallery=`
<dialog id="gallery" aria-labelledby="gallery-title">
  <div class="theatre">
    <div class="world" aria-hidden="true"><canvas id="gallery-sky"></canvas><canvas id="gallery-stars"></canvas></div>
    <div class="theatre-top"><div><p class="eyebrow">${a.subtitle}</p><h2 id="gallery-title">${a.title}</h2></div>
      <button id="leave" type="button" aria-label="${a.close}" autofocus><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5L19 19M5 19L19 5" stroke="currentColor" fill="none" stroke-width="1.7"/></svg></button>
    </div>
    <div class="model"><canvas id="sculpture" aria-hidden="true"></canvas></div>
    <div class="studio-panel">
      <p class="studio-copy">${a.rotate}</p>
      <div class="studio-controls">
        <div class="light-chooser" role="group" aria-label="${a.title}">
          <button type="button" data-tone="0" aria-pressed="true">${a.aurora}</button>
          <button type="button" data-tone="1" aria-pressed="false">${a.amber}</button>
          <button type="button" data-tone="2" aria-pressed="false">${a.moon}</button>
        </div>
        <div class="angles" role="group" aria-label="${a.rotate}">
          <button type="button" data-turn="-1" aria-label="${a.left}">↶</button>
          <button type="button" id="reset-garden">${a.restart}</button>
          <button type="button" data-turn="1" aria-label="${a.right}">↷</button>
        </div>
        <button type="button" id="reduce" aria-pressed="true">${a.motion}</button>
      </div>
    </div>
  </div>
</dialog>`;
  return {head,hero,dates,steps,video,faq,sources,help,gallery,z};
}
