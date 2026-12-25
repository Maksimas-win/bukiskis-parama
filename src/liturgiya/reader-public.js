(()=>{'use strict';
const doc=document.documentElement,all=[...document.querySelectorAll('.chapter')],toc=[...document.querySelectorAll('.toc a')],select=document.getElementById('jump'),theme=document.getElementById('theme'),focus=document.getElementById('focus'),sm=document.getElementById('smaller'),lg=document.getElementById('larger'),mode=document.getElementById('mode'),q=document.getElementById('search'),mq=document.getElementById('mobile-search'),progress=document.getElementById('progress'),bartext=document.getElementById('current'),resume=document.getElementById('resume');
const read=(k,f)=>{try{return localStorage.getItem('liturgy.v1.'+k)||f}catch{return f}},save=(k,v)=>{try{localStorage.setItem('liturgy.v1.'+k,v)}catch{}};
let size=Math.max(16,Math.min(28,+read('size',20)||20)),lang=['both','sl','ru'].includes(read('mode','both'))?read('mode','both'):'both',current=all[0]?.id;
function apply(){doc.style.setProperty('--read',size+'px');sm.disabled=size<=16;lg.disabled=size>=28;mode.textContent={both:'Слав. + рус.',sl:'Слав.',ru:'Русский'}[lang];mode.setAttribute('aria-label','Язык текста: '+({both:'церковнославянский и русский',sl:'церковнославянский',ru:'русский'}[lang])+'. Переключить');document.querySelectorAll('.parallel').forEach(el=>el.dataset.mode=lang)}
function setTheme(next){doc.dataset.theme=next;theme.textContent=next==='night'?'День':'Ночь';theme.setAttribute('aria-pressed',String(next==='night'));save('theme',next)}
function setFocus(next){doc.dataset.focus=String(next);focus.textContent=next?'Выход':'Чтение';focus.setAttribute('aria-pressed',String(next));focus.setAttribute('aria-label',next?'Выйти из режима чтения':'Включить режим чтения');}
apply();setTheme(read('theme','day')==='night'?'night':'day');setFocus(false);
theme.addEventListener('click',()=>setTheme(doc.dataset.theme==='night'?'day':'night'));focus.addEventListener('click',()=>{let id=current;setFocus(doc.dataset.focus!=='true');document.getElementById(id)?.scrollIntoView({block:'start',behavior:'instant'})});
sm.addEventListener('click',()=>{size=Math.max(16,size-2);save('size',size);apply()});lg.addEventListener('click',()=>{size=Math.min(28,size+2);save('size',size);apply()});mode.addEventListener('click',()=>{lang={both:'sl',sl:'ru',ru:'both'}[lang];save('mode',lang);apply()});
const initial=read('chapter','');if(all.some(a=>a.id===initial)){resume.href='#'+initial;resume.textContent='Продолжить чтение →'}
function mark(id){if(!id||!all.some(a=>a.id===id))return;current=id;save('chapter',id);toc.forEach(a=>{let yes=a.getAttribute('href')==='#'+id;a.classList.toggle('active',yes);if(yes)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});select.value=id;let i=all.findIndex(a=>a.id===id);bartext.textContent=(i+1)+' / '+all.length;progress.style.width=((i+1)/all.length*100)+'%'}
function update(){if(document.getElementById('reader').getBoundingClientRect().top>window.innerHeight/2)return;let bar=document.querySelector('.reader-bar').getBoundingClientRect();let top=Math.max(bar.bottom+48,Math.min(window.innerHeight*.30,230));let visible=all.filter(a=>!a.hidden);let found=visible.findLast(a=>a.getBoundingClientRect().top<=top)||visible[0];if(found)mark(found.id)}
let scheduled=false;addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;update()})}},{passive:true});
select.addEventListener('change',()=>{let id=select.value;if(!id)return;location.hash=id;mark(id)});toc.forEach(a=>a.addEventListener('click',()=>mark(a.hash.slice(1))));
function filter(value){let v=value.toLowerCase().trim();const norm=s=>s.toLowerCase().replaceAll('ё','е').replaceAll('\u00ad','');let n=0;all.forEach((a,i)=>{let show=!v||norm(a.textContent).includes(norm(v));a.hidden=!show;toc[i].hidden=!show;select.options[i+1].hidden=!show;if(show)n++});document.querySelectorAll('.part-title').forEach(t=>{let part=t.dataset.part;t.hidden=!all.some(a=>a.dataset.part===part&&!a.hidden)});document.getElementById('empty').style.display=n?'none':'block';document.getElementById('search-status').textContent=v?'Найдено: '+n+' из '+all.length:'';update()}
[q,mq].forEach(input=>input.addEventListener('input',()=>{if(input===q)mq.value=q.value;else q.value=mq.value;filter(input.value)}));
function markHash(){let target=document.getElementById(location.hash.slice(1)),chapter=target?.closest('.chapter');if(chapter){if(chapter.hidden){q.value=mq.value='';filter('');target.scrollIntoView({block:'start',behavior:'instant'})}mark(chapter.id)}}addEventListener('hashchange',markHash);update();markHash();
})();
document.addEventListener('copy', e => {
 const text = window.getSelection()?.toString();
 if (text?.includes('\u00ad') && e.clipboardData) {
  e.clipboardData.setData('text/plain', text.replaceAll('\u00ad',''));
  e.preventDefault();
 }
});
