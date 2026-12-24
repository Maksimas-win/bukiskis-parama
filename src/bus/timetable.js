const guideLinks={
  "ru": "Подобрать рейс к службе",
  "lt": "Rasti reisą į pamaldas",
  "en": "Find a bus to a service",
  "pl": "Znajdź autobus na nabożeństwo",
  "uk": "Знайти рейс до служби",
  "de": "Bus zum Gottesdienst finden"
}
const langs=['ru','lt','en','pl','uk'],names=['Русский','Lietuvių','English','Polski','Українська']
const tr=[
['Как доехать до храма','Храм Рождества Христова','По воскресеньям','Литургия в 08:00','С 1 января 2027','Откуда вы едете?','К храму','Выйти на остановке','Пешком','мин','После службы','Маршрут пешком','Другие рейсы','Пересадка','Выберите рейс с запасом. Зимой дорога пешком может занять больше времени.','10 января · Встреча митрополита Иннокентия в 07:40. Чтобы прийти к 07:30, выберите этот рейс','Билеты и расписание','На районных маршрутах купите билет у водителя и сохраните его до конца поездки. Для льготного проезда возьмите подтверждающий документ. В городских автобусах № 52, 57 и 87 действуют билеты JUDU.','Районные автобусы','Городские автобусы','На Pavilionys перейдите на противоположную сторону к остановке автобуса № 87 в направлении Ateities g. Между остановками около 95 м. На пересадку 20 минут.','Идите по Liepų в сторону Laimės, затем по Sodų. Храм будет справа.','Идите по Sodų до поворота к храму.','Пройдите к улице Sodų и следуйте по ней до храма.','Обратно на Pavilionys перейдите к остановке № 52 в сторону Tarandė.','В храм на автобусе','Карточка маршрута','Расписание проверено 23.12.2026. Перед поездкой уточните время у перевозчика.','Время у храма','Показать остановки','Закрыть','Названия остановок даны по-литовски, как на табло.'],
['Kaip atvykti į bažnyčią','Kristaus Gimimo stačiatikių bažnyčia','Sekmadieniais','Liturgija 08:00','Nuo 2027 m. sausio 1 d.','Iš kur vykstate?','Į bažnyčią','Išlipkite stotelėje','Pėsčiomis','min.','Po pamaldų','Maršrutas pėsčiomis','Kiti reisai','Persėdimas','Pasilikite laiko atsargai. Žiemą kelionė pėsčiomis gali užtrukti ilgiau.','Sausio 10 d. 07:40 pasitiksime metropolitą Inokentijų. Kad atvyktumėte iki 07:30, rinkitės šį reisą','Bilietai ir tvarkaraščiai','Priemiestiniame autobuse įsigykite bilietą iš vairuotojo ir saugokite jį iki kelionės pabaigos. Jei naudojatės lengvata, turėkite ją patvirtinantį dokumentą. 52, 57 ir 87 maršrutų miesto autobusuose galioja JUDU bilietai.','Priemiestiniai autobusai','Miesto autobusai','Stotelėje „Pavilionys“ pereikite į kitą gatvės pusę ir sėskite į 87 autobusą, važiuojantį Ateities g. kryptimi. Tarp stotelių apie 95 m. Persėsti turėsite 20 minučių.','Eikite Liepų gatve Laimės gatvės link, toliau Sodų gatve. Bažnyčią pamatysite dešinėje.','Eikite Sodų gatve iki posūkio į bažnyčią.','Nueikite iki Sodų gatvės ir eikite ja iki bažnyčios.','Grįždami stotelėje „Pavilionys“ pereikite į kitą gatvės pusę ir sėskite į 52 autobusą Tarandės kryptimi.','Į bažnyčią autobusu','Maršruto kortelė','Tvarkaraštis patikrintas 2026-12-23. Prieš kelionę pasitikrinkite vežėjo tvarkaraštį.','Prie bažnyčios','Rodyti stoteles','Uždaryti','Stotelių pavadinimai tokie pat kaip švieslentėse.'],
['How to get to church','Orthodox Church of the Nativity of Christ','Sundays','Liturgy at 08:00','From 1 January 2027','Where are you coming from?','To church','Get off at','Walk','min','After the service','Walking directions','Other buses','Change buses','Allow extra time for the walk, especially in winter.','10 January · We welcome Metropolitan Innocent at 07:40. To arrive by 07:30, take this bus','Tickets and timetables','On regional buses, buy a ticket from the driver and keep it until the end of your journey. Bring proof of eligibility for discounted fares. JUDU tickets are valid on city buses 52, 57 and 87.','Regional buses','City buses','At Pavilionys, cross to the opposite stop for bus 87 towards Ateities g. The stops are about 95 m apart. You have 20 minutes to change buses.','Walk along Liepų towards Laimės, then follow Sodų. The church is on your right.','Follow Sodų to the turn for the church.','Walk to Sodų and follow it to the church.','On the way back, cross to the opposite stop at Pavilionys for bus 52 towards Tarandė.','To church by bus','Route card','Timetable checked on 23 December 2026. Check with the operator before travelling.','At the church','Show stops','Close','Stop names are in Lithuanian, as shown on the bus displays.'],
['Jak dojechać do cerkwi','Cerkiew Narodzenia Pańskiego','W niedziele','Liturgia o 08:00','Od 1 stycznia 2027 r.','Skąd jedziesz?','Do cerkwi','Wysiądź na przystanku','Pieszo','min','Po nabożeństwie','Trasa piesza','Inne kursy','Przesiadka','Zaplanuj trochę czasu w zapasie. Zimą dojście do cerkwi może potrwać dłużej.','10 stycznia o 07:40 powitamy metropolitę Innocentego. Aby dotrzeć przed 07:30, wybierz ten kurs','Bilety i rozkłady jazdy','W autobusie podmiejskim kup bilet u kierowcy i zachowaj go do końca podróży. Jeśli korzystasz z ulgi, zabierz dokument potwierdzający uprawnienia. W autobusach miejskich linii 52, 57 i 87 obowiązują bilety JUDU.','Autobusy podmiejskie','Autobusy miejskie','Na przystanku Pavilionys przejdź na drugą stronę ulicy i wsiądź do autobusu 87 w kierunku Ateities g. Przystanki dzieli około 95 m. Na przesiadkę masz 20 minut.','Idź ulicą Liepų w kierunku Laimės, następnie ulicą Sodų. Cerkiew będzie po prawej stronie.','Idź ulicą Sodų do skrętu w stronę cerkwi.','Dojdź do ulicy Sodų i idź nią do cerkwi.','W drodze powrotnej na przystanku Pavilionys przejdź na drugą stronę ulicy i wsiądź do autobusu 52 w kierunku Tarandė.','Autobusem do cerkwi','Karta trasy','Rozkład sprawdzono 23.12.2026. Przed podróżą sprawdź godziny u przewoźnika.','Przy cerkwi','Pokaż przystanki','Zamknij','Nazwy przystanków podano po litewsku, tak jak na wyświetlaczach.'],
['Як доїхати до храму','Храм Різдва Христового','Щонеділі','Літургія о 08:00','З 1 січня 2027 року','Звідки ви їдете?','До храму','Вийдіть на зупинці','Пішки','хв','Після служби','Пішохідний маршрут','Інші рейси','Пересадка','Залиште час про запас. Узимку дорога пішки може тривати довше.','10 січня о 07:40 зустрічаємо митрополита Інокентія. Щоб прийти до 07:30, оберіть цей рейс','Квитки та розклад','У приміському автобусі придбайте квиток у водія та зберігайте його до кінця поїздки. Для пільгового проїзду візьміть документ, що підтверджує право на пільгу. У міських автобусах № 52, 57 і 87 діють квитки JUDU.','Приміські автобуси','Міські автобуси','На зупинці Pavilionys перейдіть на протилежний бік вулиці та сядьте на автобус № 87 у напрямку Ateities g. Між зупинками близько 95 м. На пересадку є 20 хвилин.','Ідіть вулицею Liepų у напрямку Laimės, далі вулицею Sodų. Храм буде праворуч.','Ідіть вулицею Sodų до повороту до храму.','Пройдіть до вулиці Sodų і нею прямуйте до храму.','На зворотному шляху на зупинці Pavilionys перейдіть на протилежний бік вулиці та сядьте на автобус № 52 у напрямку Tarandė.','Автобусом до храму','Картка маршруту','Розклад перевірено 23.12.2026. Перед поїздкою уточніть час у перевізника.','Біля храму','Показати зупинки','Закрити','Назви зупинок подано литовською, як на табло.']]
const routes=[
['Vilnius','122','Kernavė','#244ea5','Vilniaus autobusų stotis 06:50|Vienaragių 06:53|Statybininkų 06:56|Gedimino prospektas 06:59|Saltoniškės 07:02|Šeškinės poliklinika 07:05|Stasio Lozoraičio 07:08|Jurgio Baltrušaičio 07:10|Gedvydžių 07:12|Pavilionys 07:14|Mėtų 07:17|Liepų 07:20',[0,3,5,9,11],'385','6–8','07:28','54.763337,25.210738',['110 · Aušros 12:56 → Vilniaus autobusų stotis','108 · Aušros 10:35 → Šeškinės poliklinika'],['87 · Musninkų 07:00 → Šeškinės poliklinika 07:04 → Pavilionys 07:13 → Bukiškių 07:16','108 · Šeškinės poliklinika 07:20 → Liepų 07:33','108 · Šeškinės poliklinika 05:50 → Liepų 06:03','110 · Vilniaus autobusų stotis 05:50 → Liepų 06:19'],'122 · Vilniaus autobusų stotis 06:50'],
['Jeruzalė','57','Bukiškis','#08675f','Fabijoniškių žiedas 07:15|Pijaus Žadeikos 07:17|Liongino Baliukevičiaus-Dzūko 07:19|Mykolo Romerio universitetas 07:20|Ateities 07:21|Rugių 07:22|Kalvarijos 07:24|Jeruzalė 07:25|Molėtų plentas 07:27|Akademijos 07:29|Chemijos institutas 07:30|Mokslininkų 07:33|Bajorų miškas 07:34|Bajorai 07:35|Riaubonių 07:36|Šaulio 07:38|Mėtų 07:39|Aušros 07:41',[0,7,9,13,17],'225','3–5','07:46','54.75959,25.20734',['57 · Aušros → Fabijoniškės','10:32  /  11:43  /  12:57'],['57 · Fabijoniškių žiedas 06:05 → Jeruzalė 06:16 → Bajorai 06:26 → Aušros 06:33'],'57 · Fabijoniškių žiedas 06:05'],
['Sudervė','110','Vilnius','#873548','Babrukiškių žiedas 06:45|Babrukiškės 06:46|2-osios Brinkiškės 06:48|Brinkiškių žiedas 06:49|Sudervė 06:56|Grikieniai 06:58|3-osios Pikutiškės 07:00|2-osios Pikutiškės 07:02|1-osios Pikutiškės 07:04|2-ieji Avižieniai 07:06|Avižieniai 07:08|Avižienių mokykla 07:10|Liepų 07:12|Aušros 07:13',[0,3,4,10,13],'225','3–5','07:18','54.75959,25.20734',['110 · Liepų 10:59 → Babrukiškių žiedas','108 · Liepų 10:03 / 12:33 → Sudervė'],['108 · Sudervė 06:20 → Avižieniai 06:30 → Aušros 06:35'],'110 · Babrukiškių žiedas 06:45'],
['Didžioji Riešė','87','Šeškinė','#5b438e','Ateities 06:53|Jeruzalė 06:58|Vanaginė 07:06|Vanaginės žiedas 07:08|Didžioji Riešė 07:15|Beržų 07:17|Riešės gimnazija 07:19|Ežero 07:20|Mažoji Riešė 07:23|Bendoriai 07:25|Bendorėliai 07:26|Klevinė 07:28|Durpynas 07:30|2-osios Bukiškės 07:32|Bukiškių 07:34',[4,8,9,11,14],'510','8–10','07:44','54.75758,25.20566',['87 · Bukiškių → Ateities g.','10:26  /  11:47  /  12:27'],['87 · Didžioji Riešė 06:17 → Mažoji Riešė 06:25 → Bendoriai 06:27 → Klevinė 06:30 → Bukiškių 06:37'],'87 · Didžioji Riešė 06:17'],
['Tarandė','52 → 87','Pašilaičiai · Ateities g.','#9a461c','Raudonbalė 06:41|Pagrandos 06:42|Laidagalių 06:43|Pikutiškių 06:44|Tomo Žebrausko 06:45|Tarandė 06:47|Edinburgo 06:48|Pavilionys 06:53|Pavilionys 07:13|Bukiškių 07:16',[0,5,7,8,9],'460','7–9','07:25','54.75776,25.20586',['87 · Bukiškių 11:05 → Pavilionys 11:12','52 · Pavilionys 11:41 → Tarandė 11:49'],['52 · Žemynos 06:50 → Kaimelio žiedas 06:54 → Pavilionys 07:04','87 · Pavilionys 07:13 → Bukiškių 07:16'],'52 · Tarandė 06:47 → 87 · Pavilionys 07:13']]
const label=['Vilnius · Šeškinė','Jeruzalė · Bajorai','Sudervė · Avižieniai','Riešė · Bendoriai','Tarandė · Raudonbalė']
const bus='<svg width="1em" height="1em" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="5" y="3" width="22" height="23" rx="5"/><path d="M5 9H27M5 18H27M9 26v4m14-4v4M10 22h3m6 0h3"/></svg>'
const pics={},oldPics={}
for(const l of langs){
  for(let i=1;i<=5;i++){
    const file=l.toUpperCase()+'-0'+i+'.jpg'
    pics[file]='cards/'+file
  }
  for(let i=1;i<=3;i++) oldPics[l+i]='Bukiskis-'+(l==='ru'?'':l.toUpperCase()+'-')+'0'+i+'.webp'
}
function view(l,i){
const t=tr[l],[name,num,dir,c,line,idx,m,min,at,coord,back,alt,jan]=routes[i],st=line.split('|'),walk='https://www.google.com/maps/dir/?api=1&origin='+coord+'&destination=54.760910,25.207621&travelmode=walking',stop=st.at(-1).slice(0,-6),file=langs[l].toUpperCase()+'-0'+(i+1)+'.jpg'
return `<nav class="wrap"><b>${bus} BUKIŠKIS</b><select aria-label="Language" onchange="change(this.selectedIndex,${i},false)">${names.map((n,k)=>'<option lang="'+langs[k]+'" '+(l===k?'selected':'')+'>'+n+'</option>').join('')}<option lang="de">Deutsch ↗</option></select></nav>
<header><div class="wrap"><small>${t[4]}</small><h1>${t[0]}</h1><p>${t[1]}</p><p>Sodų g. 8 · Bukiškis</p><strong>${t[2]} · ${t[3]}</strong></div></header>
<div class="wrap guide-call"><a class="action" href="/bus/guide/${langs[l]}.html">${guideLinks[langs[l]]} ↗</a><span>27.12.2026 – 10.01.2027</span><a href="/bus/guide/de.html" lang="de" hreflang="de">Deutsch</a></div>
<main class="wrap" style="--c:${c}"><h2>${t[5]}</h2><div class="picker">${routes.map((r,j)=>`<button style="--tone:${r[3]}" aria-pressed="${j===i}" onclick="change(${l},${j},true)"><b>${r[1]}</b>${label[j]}</button>`).join('')}</div>
<div class="columns" id="detail"><section><div class="heading"><b class="num">${num}</b><h2>→ ${dir}</h2></div>
<p class="summary">${t[7]} <b>${stop} · ${st.at(-1).slice(-5)}</b></p><p class="light">${t[31]}</p><ol>${st.map((s,k)=>`<li><time>${s.slice(-5)}</time><i></i><span>${s.slice(0,-6)}${i===4&&k===8?' · 87 → Ateities g.':''}</span></li>`).join('')}</ol>
${i===4?'<div class="hint">'+t[20]+'</div>':''}
<details><summary>${t[12]}</summary>${alt.map(a=>'<p>'+a+'</p>').join('')}${i===0?'<a href="https://www.google.com/maps/dir/?api=1&origin=54.75776,25.20586&destination=54.760910,25.207621&travelmode=walking">87 · Bukiškių → Sodų g. 8 · 460 m ↗︎</a>':''}</details><div class="hint">${t[15]}.<b>${jan}</b></div></section>
<aside><h3>${t[7]}<br>${stop}</h3><b>${t[8]} · ≈ ${m} m · ${min} ${t[9]}</b><p>${t[i===0?21:i<3?22:23]}</p><p>${t[28]} ≈ <strong>${at}</strong></p><a class="action" href="${walk}" target="_blank" rel="noopener">${t[11]} ↗︎</a><h3>${t[10]}</h3>${back.map(b=>'<p><b>'+b+'</b></p>').join('')}${i===4?'<p>'+t[24]+'</p>':''}${[0,2,3,4].includes(i)?`<a href="https://www.google.com/maps/dir/?api=1&origin=54.760910,25.207621&destination=${['54.75959,25.20734','','54.763337,25.210738','54.75776,25.20586','54.75758,25.20566'][i]}&travelmode=walking">Sodų g. 8 → ${['Aušros','','Liepų','Bukiškių','Bukiškių'][i]} ↗︎</a>`:''}<p class="light">${t[14]}</p><details class="pic"><summary>${t[26]}</summary><img loading="lazy" src="${pics[file]}" alt="${t[26]} · ${name}"></details><a class="save" download="${file}" href="${pics[file]}">${t[26]} ↓ JPG</a></aside></div><details class="old"><summary>Vilnius · 122 / 108 · ${['Памятка в трёх карточках','Trys atmintinės kortelės','Three travel cards','Trzy karty podróży','Пам’ятка у трьох картках'][l]}</summary><div>${[1,2,3].map(k=>'<img loading="lazy" alt="'+t[26]+' '+k+'" src="'+oldPics[langs[l]+k]+'">').join('')}</div></details></main>
<footer><div class="wrap"><h3>${t[16]}</h3><p>${t[17]}</p><a href="https://vt.vrsa.lt/tvarkarasciai/">${t[18]} ↗︎</a><a href="https://www.stops.lt/vilnius/">${t[19]} ↗︎</a><small>${t[27]}</small></div></footer>`
}

// A route is a filter only after the visitor chooses it, never on a plain visit.
const routeNumbers=['122','57','110','87','52-87'];
function syncRoute() {
  const match=/^#route-([1-5])$/.exec(location.hash);
  const index=match ? Number(match[1])-1 : 0;
  const lang=langs.indexOf(document.documentElement.lang);
  const picker=document.querySelector('nav select');
  if(!picker || lang<0) return;
  if(match) document.body.innerHTML=view(lang,index);
  document.querySelector('nav select').selectedIndex=lang;
  for(const a of document.querySelectorAll('.guide-call a')) {
    a.hash=match ? 'line-'+routeNumbers[index] : '';
  }
}
function change(lang,index,focus) {
  if(!focus) {
    if(lang===langs.length) {
      location.href=document.querySelector('.guide-call a[lang="de"]').href;
    } else {
      const hash=/^#route-[1-5]$/.test(location.hash) ? location.hash : '';
      location.href=(lang===0?'./':langs[lang]+'.html')+hash;
    }
    return;
  }
  history.replaceState(null,'','#route-'+(index+1));
  syncRoute();
  document.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  if(innerWidth<851) document.querySelector('#detail').scrollIntoView({block:'start'});
}
if(typeof document!=='undefined') {
  syncRoute();
  window.addEventListener('pageshow',()=>{
    document.querySelector('nav select').selectedIndex=langs.indexOf(document.documentElement.lang);
  });
}
