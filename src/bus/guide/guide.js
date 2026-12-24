(() => {
  'use strict';
  const root = document.getElementById('transport-guide');
  const get = id => document.getElementById(id);
  const all = selector => [...root.querySelectorAll(selector)];
  const {days, slots} = window.parishBusTables;
  const plans = all('[data-plan]');
  const choices = all('[data-choice]');
  const cards = all('.example');
  const directory = all('.directory-card');
  const date = get('tg-date');
  let current = '';
  let later = false;
  const canArriveLater = new Set(cards.filter(el=>el.dataset.period==='after')
    .map(el=>el.closest('[data-plan]').dataset.plan));

  // Search aliases never replace the Lithuanian spelling on the timetable.
  const aliases = {
    'аеропорт':'oro uostas','airport':'oro uostas','flughafen':'oro uostas','lotnisko':'oro uostas',
    'station':'stotis','bahnhof':'stotis','dworzec':'stotis','вільнюс':'vilniu','wilno':'vilniu',
    'букішки':'bukisk','рєше':'riese','шешкіне':'seskine',
    'аушрос':'ausros','аушра':'ausros','лиепу':'liepu','лепу':'liepu','лайпу':'liepu',
    'мету':'metu','букишки':'bukisk','букишкю':'bukiskiu','букишкюст':'bukiskiu',
    'судерве':'suderve','авиженяй':'avizieniai','авиженай':'avizieniai','авиженеи':'avizieniai',
    'бабрукишки':'babrukisk','бринкишки':'brinkisk','путинишки':'putinisk','грикеняй':'grikieniai',
    'пикутышки':'pikutisk','пикутишки':'pikutisk','таранде':'tarande','таранда':'tarande',
    'реше':'riese','риеше':'riese','бендоряй':'bendoriai','клевине':'klevine',
    'неменчине':'nemencine','неменчин':'nemencine','карвис':'karvys','галине':'galine',
    'майшягала':'maisiagala','майшагала':'maisiagala','мейшагола':'maisiagala',
    'фабийонишкес':'fabijonisk','фабиёнишкес':'fabijonisk','фабионишкес':'fabijonisk',
    'шешкине':'seskine','поликлиника':'poliklinika','иерузале':'jeruzale','ерузале':'jeruzale',
    'павилёнис':'pavilionys','павиленис':'pavilionys','бальсяй':'balsiai','балсяй':'balsiai',
    'антавиляй':'antaviliai','антакальнис':'antakaln','баёрай':'bajorai','баерай':'bajorai',
    'стотис':'stotis','аэропорт':'oro uostas','вокзал':'stotis','жд':'stotis',
    'автовокзал':'autobusu stotis','вильнюс':'vilniu','висоряй':'visoriai',
    'межонис':'miezionys','миежонис':'miezionys','кернаве':'kernave',
    'ширвинтос':'sirvintos','жирмунай':'zirmunai','балтупяй':'baltupiai',
    'укмергес':'ukmerges','молету':'moletu','кальвариёс':'kalvarijos','калвариёс':'kalvarijos',
    'атейтиес':'ateities','атейтес':'ateities','ругю':'rugiu','риаубоню':'riauboniu'
  };
  function clean(value) {
    return value.toLowerCase().replace(/ё/g,'е').normalize('NFD')
      .replace(/[\u0300-\u036f]/g,'').replace(/№/g,' ')
      .replace(/[^a-zа-яіїєґ0-9:]+/g,' ').trim();
  }
  const dict = new Map(Object.entries(aliases).map(([k,v])=>[clean(k),v]));
  function tokens(query) {
    return clean(query).split(/\s+/).filter(Boolean).map(t=>dict.get(t)||t.replace(/^([13])г$/,'$1g'));
  }
  function matches(words, lines, text, prefix=false) {
    return words.every(w => /^[0-9]+g?$/.test(w)
      ? lines.some(n=>prefix ? n.startsWith(w) : n===w)
      : text.includes(w));
  }
  const index = cards.map(el => ({
    el, plan:el.closest('[data-plan]').dataset.plan,
    text:clean(el.dataset.search + ' '+el.querySelector('.journey').textContent+
                (el.dataset.region.split(' ').includes('vilnius')?' Vilnius':'')),
    lines:clean(el.dataset.lines).split(' '),
    boarding:JSON.parse(el.dataset.boarding).map(([name,time])=>({name,time,term:clean(name)})),
    hint:el.querySelector('.boarding')
  }));
  const wordsUI = JSON.parse(root.dataset.ui);
  function filter() {
    const words=tokens(get('tg-search').value);
    const region=get('tg-region').value, mode=get('tg-mode').value;
    let count=0;
    const stopWords=words.filter(w=>!(/^[0-9]+g?$/.test(w)));
    for (const {el,plan,text,lines,boarding,hint} of index) {
      if (plan!==current) continue;
      const point=stopWords.length && boarding.find(b=>stopWords.every(w=>b.term.includes(w)));
      const show=(el.dataset.period==='after')===later && (region==='all'||el.dataset.region.split(' ').includes(region)) &&
        (mode==='all'||el.dataset.mode===mode) &&
        (!get('tg-early').checked||Number(el.dataset.margin)>=30) &&
        matches(words,lines,point ? text+' '+point.term : text);
      hint.hidden=!point||!show;
      hint.textContent=point&&show ? wordsUI[0]+point.name+(document.documentElement.lang==='ru'?' в ':' · ')+point.time : '';
      el.hidden=!show;
      if (show) count++;
    }
    get('tg-count').textContent=(later?wordsUI[1]:wordsUI[2])+count;
    get('tg-noresults').hidden=!!count||!current;
  }
  function reset() {
    get('tg-search').value='';
    get('tg-mode').value=get('tg-region').value='all';
    get('tg-early').checked=false;
    filter();
  }
  function filterDirectory() {
    const kind=get('tg-kind').value, words=tokens(get('tg-route').value);
    let count=0;
    for(const card of directory) {
      const match=(kind==='all'||card.dataset.group===kind) &&
        matches(words,[card.dataset.rn.toLowerCase()],card.dataset.search||'',true);
      card.hidden=!match;
      if(match) count++;
    }
    get('dir-empty').hidden=!!count;
  }
  function node(tag,text,cls) {
    const el=document.createElement(tag);
    if(text) el.textContent=text;
    if(cls) el.className=cls;
    return el;
  }
  function timetableText(t) {
    return t.replace('Reisas nevykdomas penktadieniais',wordsUI[3])
      .replace('Reisas vykdomas tik penktadieniais',wordsUI[4]);
  }
  function tables() {
    const rows=days[date.value];
    const dec=date.value==='20261227';
    for (const card of directory) {
      const records=rows[card.dataset.rn];
      const list=card.querySelector('.rows');
      const fragment=document.createDocumentFragment();
      let terms=card.querySelector('summary').textContent;
      if (!records) {
        fragment.append(node('p',wordsUI[5]));
        const link=node('a',wordsUI[6]);
        link.href='https://vt.vrsa.lt/tvarkarasciai/';
        fragment.append(link);
      }
      for(const [stop,heading,mode,url,i] of records||[]) {
        const direction=node('div','','direction');
        terms+=' '+stop+' '+heading;
        direction.append(node('b',stop+' → '+heading),node('p',mode==='arrival'?wordsUI[7]:wordsUI[8]));
        const times=node('div','','times');
        if(!slots[i].length) times.textContent=wordsUI[9];
        for(const t of slots[i]) times.append(node('span',timetableText(t)));
        const source=node('a',card.dataset.group==='city'?wordsUI[10]:wordsUI[11]);
        source.href=url;
        source.target='_blank';
        source.rel='noopener noreferrer';
        direction.append(times,source);
        fragment.append(direction);
      }
      list.replaceChildren(fragment);
      card.dataset.search=clean(terms);
    }
    get('tg-timetext').textContent=date.selectedOptions[0].textContent+(dec
      ? wordsUI[12]
      : wordsUI[13]);
    get('weekday-note').hidden=dec;
    filterDirectory();
  }
  function setPeriod(after) {
    const available=canArriveLater.has(current);
    later=available&&after;
    root.classList.toggle('view-later',later);
    get('tg-period').hidden=!available;
    get('tg-before').setAttribute('aria-pressed',String(!later));
    get('tg-after').setAttribute('aria-pressed',String(later));
    get('tg-period-text').textContent=later
      ? wordsUI[14]
      : wordsUI[15];
    get('tg-early-label').hidden=later;
    if(later) get('tg-early').checked=false;
    get('tg-underway').hidden=!(available&&now>date.value+'08:00'&&now<=date.value+'08:30');
    root.querySelector('.guide-note').hidden=!current||later;
    get('remote').hidden=later||!['sun','bishop'].includes(current);
    filter();
  }
  function choose(choice,after=later) {
    current=choice?.dataset.choice||'';
    for(const button of choices) {
      if(button===choice) button.setAttribute('aria-current','true');
      else button.removeAttribute('aria-current');
    }
    for(const plan of plans) plan.hidden=plan.dataset.plan!==current;
    if(choice) date.value=choice.dataset.day;
    get('tg-noplan').hidden=!!current;
    get('trip-controls').hidden=!current;
    setPeriod(after);
    tables();
  }
  function clearDirectory() {
    get('tg-route').value='';
    get('tg-kind').value='all';
    filterDirectory();
  }
  function localNow() {
    const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Vilnius',year:'numeric',
      month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
    const m=Object.fromEntries(parts.map(({type,value})=>[type,value]));
    return m.year+m.month+m.day+m.hour+':'+m.minute;
  }
  function fromHash() {
    const hash=location.hash.slice(1);
    const key=hash==='morning'?'night':hash==='holidays'?'eve':hash.replace(/^trip-([a-z]+)-(?:after-)?\d+$/,'$1').replace(/^(?:plan|after)-/,'');
    return choices.find(b=>b.dataset.choice===key);
  }
  function restoreTable() {
    const match=/^#times-(\d{8})(?:-([a-z]+))?(-after)?$/.exec(location.hash);
    if(!match||!days[match[1]]) return false;
    date.value=match[1];
    choose(choices.find(b=>b.dataset.day===date.value&&b.dataset.choice===match[2])||
      choices.find(b=>b.dataset.day===date.value),!!match[3]);
    get('times').scrollIntoView();
    return true;
  }
  function rememberTable() {
    remember('times-'+date.value+(current?'-'+current:'')+(later?'-after':''));
  }
  // Language links carry a temporary fragment. Reload and history traversal use
  // the current history entry only: a fresh link never inherits a past search.
  const fields=['search','region','mode','route','kind'];
  const sections=['sources','fares','stops','times','trip-controls','quick'];
  const languages=root.querySelector('.languages');
  function selection() {
    const params=new URLSearchParams({bus:date.value,service:current,after:later?'1':'0'});
    for(const key of fields) params.set(key,get('tg-'+key).value);
    if(get('tg-early').checked) params.set('early','1');
    for(const el of all('details[open]')) {
      if(el.id) params.append('open',el.id);
      else if(el.dataset.rn) params.append('openLine',el.dataset.rn);
    }
    return params;
  }
  function switchLanguage(event) {
    const link=event.target.closest('a[hreflang]');
    if(!link||event.defaultPrevented) return;
    if(link.hasAttribute('aria-current')) {
      if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey) event.preventDefault();
      return;
    }
    saveEntry();
    const params=selection();
    const top=languages.getBoundingClientRect().bottom;
    const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-2;
    const area=atEnd?get('sources'):sections.map(get).find(el=>!el.hidden&&el.getBoundingClientRect().top<=top+80);
    if(area) params.set('view',area.id);
    const open=all('details[open]').find(el=>{
      const box=el.getBoundingClientRect();
      return box.bottom>top&&box.top<innerHeight;
    });
    if(open?.id) params.set('card',open.id);
    if(open?.dataset.rn) params.set('line',open.dataset.rn);
    link.hash=location.hash+'?'+params;
    // Let the browser handle native activation, including opening a new tab.
    setTimeout(languageLinks,0);
  }
  languages.addEventListener('click',switchLanguage);
  languages.addEventListener('auxclick',event=>{if(event.button===1) switchLanguage(event);});
  function restoreLanguage() {
    const start=location.hash.indexOf('?bus=');
    if(start<0) return null;
    const params=new URLSearchParams(location.hash.slice(start+1));
    const cleanURL=new URL(location.href);
    const anchor=location.hash.slice(1,start);
    const day=params.get('bus');
    // Let Chrome finish its initial fragment navigation before restoring a
    // bookmark such as #plan-sun. Otherwise it overrides the visible section.
    const validDay=Object.hasOwn(days,day);
    const deferAnchor=validDay&&get(anchor);
    cleanURL.hash=deferAnchor?'':anchor;
    try { history.replaceState(null,'',cleanURL); } catch { /* local file */ }
    if(deferAnchor) window.addEventListener('pageshow',()=>{
      if(!location.hash) remember(anchor);
    },{once:true});
    if(!validDay) return null;
    applySelection(params);
    return params;
  }
  function applySelection(params) {
    const day=params.get('bus');
    date.value=day;
    for(const key of fields) {
      const field=get('tg-'+key), value=params.get(key);
      if(value!==null&&(!field.options||[...field.options].some(o=>o.value===value))) field.value=value;
    }
    get('tg-early').checked=params.get('early')==='1';
    // Two services share 6 January. Some timetable days have no service.
    const sameDay=choices.filter(b=>b.dataset.day===day);
    choose(sameDay.find(b=>b.dataset.choice===params.get('service'))||sameDay[0],params.get('after')==='1');
    const ids=new Set(params.getAll('open')), lines=new Set(params.getAll('openLine'));
    for(const el of all('details[id],details[data-rn]')) {
      el.open=ids.has(el.id)||lines.has(el.dataset.rn);
    }
  }
  function restoreView(params) {
    const card=all('details[id]').find(el=>el.id===params.get('card'))||
      directory.find(el=>el.dataset.rn===params.get('line'));
    if(card&&card.getClientRects().length) {
      card.open=true;
      card.scrollIntoView();
    } else if(sections.includes(params.get('view'))) {
      get(params.get('view')).scrollIntoView();
    } else {
      window.scrollTo(0,0);
    }
  }
  function languageLinks() {
    for (const a of all('.languages a')) a.hash = location.hash;
  }
  window.addEventListener('hashchange',languageLinks);
  let saveTimer, restoreTimer;
  const recentWrites=[];
  function saveEntry(hash=location.hash) {
    clearTimeout(saveTimer);
    const params=selection();
    const busGuide=params.toString();
    if(history.state?.busGuide===busGuide && location.hash===hash) return;
    try {
      if(hash===location.hash) history.replaceState({...history.state,busGuide},'');
      else history.replaceState({...history.state,busGuide},'',hash);
      recentWrites.push(performance.now());
      if(recentWrites.length>60) recentWrites.shift();
    } catch {
      // Some file viewers and restricted webviews disallow replaceState.
    }
  }
  function restoreEntry() {
    const value=history.state?.busGuide;
    if(typeof value!=='string') return false;
    const params=new URLSearchParams(value);
    if(!Object.hasOwn(days,params.get('bus'))) return false;
    applySelection(params);
    return true;
  }
  function remember(key) {
    saveEntry('#'+key);
    languageLinks();
  }
  const now=localNow();
  get('night-return').hidden=!(now>='2027010623:30' && now<='2027010705:24');
  const nearest=choices.find(b=>b.dataset.day+get('heading-'+b.dataset.choice).dataset.until>=now);
  const afterHash=()=>/^#(?:after-|trip-[a-z]+-after-)/.test(location.hash);
  const planHash=()=>remember((later?'after-':'plan-')+current);
  get('expired').hidden=!!nearest;
  root.classList.add('enhanced');
  const incoming=restoreLanguage();
  languageLinks();
  const restored=!incoming&&restoreEntry();
  if(!incoming&&!restored&&!restoreTable()) {
    const selected=fromHash();
    const started=!!nearest&&nearest.dataset.day+nearest.dataset.start<now;
    choose(selected||nearest||choices[choices.length-1],selected?afterHash():started);
    if(later&&location.hash.startsWith('#after-')) get('trip-controls').scrollIntoView();
  }
  const linked=get(location.hash.slice(1));
  if(incoming) {
    restoreView(incoming);
  } else if(!restored&&linked?.classList.contains('example')) {
    linked.open=true;
    linked.scrollIntoView();
  } else if(!restored && /^#line-(122|57|110|87|52-87)$/.test(location.hash)) {
    const line=location.hash.slice(6);
    get('tg-search').value=line.replace('-',' ');
    get('tg-route').value=line.split('-').at(-1);
    filter();
    filterDirectory();
    get('quick').scrollIntoView();
  }
  saveEntry();
  // Native form restoration may run after pageshow/popstate. Reapply the
  // entry on the next task and recompute both result lists from those values.
  function reconcile() {
    clearTimeout(saveTimer);
    clearTimeout(restoreTimer);
    restoreTimer=setTimeout(restoreEntry,0);
  }
  window.addEventListener('pageshow',reconcile);
  window.addEventListener('popstate',reconcile);
  window.addEventListener('pagehide',()=>saveEntry());
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) saveEntry();
  });
  root.addEventListener('input',event=>{
    clearTimeout(restoreTimer);
    if(event.target.type!=='search') return;
    // Saving only on pagehide is too late for an immediate reload in Chrome.
    // Coalesce bursts once near WebKit's history update limit.
    if(recentWrites.length<60 || performance.now()-recentWrites[0]>30000) saveEntry();
    else {
      clearTimeout(saveTimer);
      saveTimer=setTimeout(()=>saveEntry(),500);
    }
  });
  root.addEventListener('change',()=>{
    clearTimeout(restoreTimer);
    saveEntry();
  });
  root.addEventListener('toggle',()=>saveEntry(),true);
  root.addEventListener('click',event=>{
    if(event.target.closest('button,a,summary')) {
      clearTimeout(restoreTimer);
      saveEntry();
    }
  });
  for(const a of choices) a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
    e.preventDefault();
    choose(a);
    planHash();
    const controls=get('trip-controls');
    controls.focus({preventScroll:true});
    controls.scrollIntoView({block:'start'});
  });
  window.addEventListener('hashchange',()=>{
    if(restoreEntry()) return;
    if(restoreTable()) { saveEntry(); return; }
    if(location.hash==='#times') rememberTable();
    const choice=fromHash();
    if(choice) {
      choose(choice,afterHash());
      const target=get(location.hash.slice(1));
      if(target?.classList.contains('example')) target.open=true;
      (target?.classList.contains('later-heading')?get('trip-controls'):target)?.scrollIntoView();
    }
    saveEntry();
  });
  for(const id of ['tg-before','tg-after']) get(id).addEventListener('click',()=>{
    setPeriod(id==='tg-after');
    planHash();
  });
  date.addEventListener('change',()=>{
    const selected=choices.find(b=>b.dataset.day===date.value&&b.dataset.choice===current)
      ||choices.find(b=>b.dataset.day===date.value);
    choose(selected);
    rememberTable();
  });
  for(const id of ['tg-mode','tg-region','tg-early']) get(id).addEventListener('change',filter);
  get('tg-search').addEventListener('input',filter);
  get('tg-route').addEventListener('input',filterDirectory);
  get('tg-kind').addEventListener('change',filterDirectory);
  get('tg-times-reset').addEventListener('click',clearDirectory);
  for(const id of ['tg-reset','tg-clear']) get(id).addEventListener('click',()=>{
    reset();
    get('tg-search').focus();
  });
  for(const link of all('[data-show-route]')) link.addEventListener('click',()=>{
    clearDirectory();
    get('tg-route').value=link.dataset.showRoute;
    filterDirectory();
    for(const card of directory) card.open=card.dataset.rn===link.dataset.showRoute;
  });
  function exitPrint() {
    root.classList.remove('only-trip');
    root.querySelector('.selected-trip')?.classList.remove('selected-trip');
  }
  window.addEventListener('afterprint',exitPrint);
  for(const button of all('.print-trip')) button.addEventListener('click',()=>{
    exitPrint();
    button.closest('.example').classList.add('selected-trip');
    root.classList.add('only-trip');
    window.print();
  });
})();
