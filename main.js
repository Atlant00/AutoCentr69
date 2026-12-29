'use strict';
// Пустая строка включает режим ручной отправки в мессенджере.
const endpoint = '';
const mapReviews = 'https://yandex.ru/maps/org/181855892544/reviews/';
const maxChat = 'https://max.ru/u/f9LHodD0cOKhC0CcWV-Pqt9lGDTZRFxHhH9aacMxjuD2BmsamHNH7wHXx4Y';
const $ = s=>document.querySelector(s);
const $$ = s=>Array.from(document.querySelectorAll(s));
const paths = {
 up:'M5 19 19 5M6 5h13v13',right:'M4 12h16m-7-7 7 7-7 7',left:'M20 12H4m7-7-7 7 7 7',back:'M12 20V4m-7 7 7-7 7 7',down:'M12 4v16m-7-7 7 7 7-7',
 close:'M5 5l14 14M5 19 19 5',search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 phone:'M7 3H4a2 2 0 0 0-2 2c1 9 8 16 17 17a2 2 0 0 0 2-2v-3l-5-2-2 2a17 17 0 0 1-7-7l2-2Z',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM8 3v4m8-4v4M3 10h18M8 15l3 3 5-5',
 send:'M22 2 2 10l8 3 3 8 9-19ZM10 13 22 2',
 shield:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM8 12l3 3 5-6',
 wifi:'M2 8q10-9 20 0M5 12q7-6 14 0M8 16q4-3 8 0M12 20h.01',
 park:'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3ZM9 17V7h4a3 3 0 0 1 0 6H9',
 oil:'M2 10h4l3-3h7v4l6-3-4 9H7l-5-5ZM9 4h7m-3 0v3M21 18v1',
 engine:'M5 9h3l2-3h5l2 3h2v8h-3l-2 2H9l-3-3H5ZM9 3h7m-4 0v3M2 9v7m0-4h3m14-1 3-2v9l-3-3',
 gear:'M10 2h4l1 3 3 1 3 1 1 4-2 2-1 3 1 2-4 3-3-1h-2l-3 1-4-3 1-3-1-2-2-2 1-4 3-1 3-1ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
 wheel:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 11q10-4 20 0M3 14q7 0 7 7m11-7q-7 0-7 7M11 13h2',
 exhaust:'M2 9h5l3-3h8v12h-8l-3-3H2zM18 9h4m-4 6h4',
 snow:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3',
 bolt:'M13 2 4 14h7l-1 8 10-13h-8Z'
};
const icon = name=>'<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
$$('[data-icon]').forEach(n=>n.outerHTML=icon(n.dataset.icon));
const menu=$('.menu'),nav=$('#nav');
function toggle(open){
 nav.classList.toggle('open',open);
 menu.setAttribute('aria-expanded',String(open));
}
menu.onclick=()=>toggle(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggle(false)});

const all=Object.entries(catalog).flatMap(([group,items],i)=>items.map(row=>({
 group,row,name:row[0],price:row[1],fixed:row[2],symbol:['oil','engine','gear','wheel','exhaust','snow','gear','bolt'][i]
})));
const front=featured.map(row=>all.find(s=>s.row===row));
const form=$('#request'),fields=form.elements;
for(const [group,items] of Object.entries(catalog)){
 const set=document.createElement('optgroup');set.label=group;
 for(const [name] of items)set.append(new Option(name,name));
 fields.service.append(set);
}
const catalogue=document.body.classList.contains('catalogue');
const search=$('#query'),list=$('#results'),groups=['Все',...Object.keys(catalog)];
let category='Все';
const norm=v=>v.toLowerCase().replace(/ё/g,'е').trim();
function showServices(){
 const q=norm(search.value);
 const found=category==='Все'&&!q&&!catalogue ? front : all.filter(s=>
 (category==='Все'||s.group===category)&&q.split(/\s+/).every(w=>norm(s.name+' '+s.group).includes(w))
 ).sort((a,b)=>Number(!a.price)-Number(!b.price));
 $$('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===category)));
 list.innerHTML=found.map(s=>{
  const price=s.price?(s.fixed?'':'от ')+s.price.toLocaleString('ru-RU')+' ₽':'По запросу';
  return '<article class="service"><div class="meta">'+icon(s.symbol)+s.group+'</div><h3>'+s.name+'</h3><div class="price"><span>'+price+'</span><button data-index="'+all.indexOf(s)+'" aria-label="'+(s.price?'Записаться':'Уточнить стоимость')+' — '+s.name+'">'+(s.price?'Записаться':'Уточнить')+icon('up')+'</button></div></article>'
 }).join('')||'<div class="empty">Услуг не найдено. <button id="reset">Сбросить фильтры</button></div>';
 if($('#reset'))$('#reset').onclick=()=>{search.value='';category='Все';showServices();search.focus()};
}
for(const name of groups){
 const b=document.createElement('button');b.textContent=name;
 b.onclick=()=>{category=name;showServices();b.scrollIntoView({block:'nearest',inline:'nearest'})};
 $('.filters').append(b);
}
search.oninput=showServices;showServices();
function book(name='',offer=''){
 if(name)fields.service.value=name;
 if(offer)fields.promo.value=offer;
 $('#notice').textContent='';
 $('#booking').scrollIntoView({block:'start'});
 if(matchMedia('(pointer:fine)').matches)fields.name.focus({preventScroll:true});
}
list.onclick=e=>{const b=e.target.closest('[data-index]');if(b)book(all[b.dataset.index].name)};

let offerIds=null;
function refreshOffers(){
 const active=activeOffers(), ids=active.map(o=>o.id).join(',');
 if(ids===offerIds)return;
 offerIds=ids;
 const old=fields.promo.value;
 $('.saleLink').hidden=$('#promoField').hidden=!active.length;
 fields.promo.replaceChildren(new Option('Без акции',''));
 active.forEach(o=>fields.promo.add(new Option(o.label,o.id)));
 if(active.some(o=>o.id===old))fields.promo.value=old;
 if(old&&!fields.promo.value)$('#notice').textContent='Срок действия акции истёк. Проверьте заявку.';
 if(catalogue)return;
 $('#offers').hidden=!active.length;
 $('#promos').innerHTML=active.map(o=>'<article class="offer"><img loading="lazy" src="assets/'+o.art+'" alt=""><h3>'+o.title+'</h3><p>'+o.text+'</p><small>До '+o.end.split('-').reverse().join('.')+' включительно</small><button class="link" data-offer="'+o.id+'">Воспользоваться'+icon('up')+'</button></article>').join('');
 $$('[data-offer]').forEach(b=>b.onclick=()=>book('',b.dataset.offer));
}
refreshOffers();setInterval(refreshOffers,30000);window.addEventListener('pageshow',refreshOffers);
const modal=$('dialog'),detail=$('#detail');
function openDialog(html){
 detail.innerHTML=html;modal.showModal();modal.scrollTop=0;
}
$('.close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
modal.addEventListener('close',()=>detail.replaceChildren());
function showCase(p){
 const photos=p.photos.map(([src,alt])=>'<img loading="lazy" src="'+src+'" alt="'+alt+'">').join('');
 openDialog('<h2 id="modalHeading">'+p.model+'</h2><h3>'+p.work+'</h3><p>'+p.intro+'</p>'+
 (photos?'<div class="gallery" tabindex="0">'+photos+'</div>':'')+'<h3>'+p.heading+'</h3><ul>'+p.steps.map(s=>'<li>'+s+'</li>').join('')+'</ul><button class="btn" id="same">Записаться на похожую услугу</button>');
 $('#same').onclick=()=>{modal.close();book(p.service)};
}
if(!catalogue){
 $('#cases').innerHTML=projects.map(p=>'<article class="story">'+(p.photos.length?'<img loading="lazy" src="'+p.photos[0][0]+'" alt="'+p.photos[0][1]+'">':'')+'<div class="meta">'+icon(p.icon)+p.work+'</div><h3>'+p.model+'</h3><p>'+p.intro+'</p><button class="link">Подробнее'+icon('up')+'</button></article>').join('');
 $$('.story button').forEach((b,i)=>b.onclick=()=>showCase(projects[i]));
 $('.perks').innerHTML=[
 ['shield','Гарантия','На выполненные работы'],['calendar','Предварительная запись','Согласуйте время заранее'],
 ['wifi','Wi-Fi','Беспроводной интернет'],['park','Парковка','Для посетителей сервиса'],
 ['gear','Подбор запчастей','Поможем подобрать детали'],['engine','Дизельный автосервис','Обслуживание и ремонт']
 ].map(([sym,title,text])=>'<div class="perk">'+icon(sym)+'<div><strong>'+title+'</strong><p>'+text+'</p></div></div>').join('');
 const rail=$('.rail');
 rail.innerHTML=reviews.map(([name,date,quote,topic])=>'<article class="review"><header>'+(name||topic)+'</header><span class="stars" aria-label="5 звёзд">★★★★★</span><blockquote>«'+quote+'»</blockquote><small>'+date+'</small><a class="link" href="'+mapReviews+'" target="_blank" rel="noopener">Отзывы на Яндекс Картах'+icon('up')+'</a></article>').join('');
 const cards=$$('.review');
 const step=()=>cards[1].offsetLeft-cards[0].offsetLeft;
 const current=()=>Math.round(rail.scrollLeft/step());
 const go=n=>rail.scrollTo({left:step()*n});
 cards.forEach((card,i)=>{
  const dot=document.createElement('button');dot.setAttribute('aria-label','Отзыв '+(i+1));dot.onclick=()=>go(i);$('.dots').append(dot);
 });
 const dots=$$('.dots button');
 function update(){dots.forEach((d,i)=>d.setAttribute('aria-current',String(i===current())))}
 rail.onscroll=update;update();
 $$('[data-dir]').forEach(b=>b.onclick=()=>{
  const last=Math.round((rail.scrollWidth-rail.clientWidth)/step());
  go((current()+Number(b.dataset.dir)+last+1)%(last+1));
 });
}

$('#privacy').onclick=()=>openDialog('<h2 id="modalHeading">Обработка данных</h2><p>Я разрешаю АвтоЦентр69 (Тверь, ул. Бакунина, 8) использовать моё имя, телефон и указанные в заявке сведения об автомобиле для обратной связи и согласования визита.</p><p>Для отзыва согласия свяжитесь с сервисом по номеру <a href="tel:+79806416348">+7 980 641-63-48</a>.</p>'+(endpoint?'':'<p>Сайт формирует текст на вашем устройстве. После выбора чата данные обрабатываются также выбранным мессенджером. Для передачи сообщения сервису нажмите «Отправить» в чате.</p>'));
const digits=s=>s.replace(/\D/g,'').replace(/^([78])(?=\d{10}$)/,'');
function formatPhone(s){
 let d=s.replace(/\D/g,'');
 if(d.length===11 && /^[78]/.test(d))d=d.slice(1);
 else if(d.length>10)return s;
 if(!d)return '';
 return '+7 ('+d.slice(0,3)+(d.length>=3?') ':'')+d.slice(3,6)+(d.length>6?'-':'')+d.slice(6,8)+(d.length>8?'-':'')+d.slice(8);
}
fields.phone.onblur=()=>{if(digits(fields.phone.value).length===10)fields.phone.value=formatPhone(fields.phone.value)};
for(const field of [fields.name,fields.phone])field.oninput=()=>field.setCustomValidity('');
function chatDraft(data){
 const message=['Здравствуйте! Хочу записаться в АвтоЦентр69.',data.name+', '+data.phone,data.car&&'Автомобиль: '+data.car,'Услуга: '+data.service,data.promo&&'Акция: '+data.promo,data.comment].filter(Boolean).join('\n');
 openDialog('<h2 id="modalHeading">Проверьте заявку</h2><textarea readonly id="draft" aria-label="Текст заявки"></textarea><p>Выберите чат и отправьте сообщение. Если текст не подставился, скопируйте его. Время визита подтвердит мастер.</p><button class="link" id="copy">Скопировать текст</button><div class="actions"><a class="btn" id="tg" target="_blank" rel="noreferrer">Telegram</a><a class="btn outline" id="wa" target="_blank" rel="noreferrer">WhatsApp</a><a class="btn outline" id="mx" target="_blank" rel="noreferrer">MAX</a></div>');
 $('#draft').value=message;
 $('#tg').href='https://t.me/+79806416348?text='+encodeURIComponent(message);
 $('#wa').href='https://wa.me/79806416348?text='+encodeURIComponent(message);
 $('#mx').href=maxChat;
 $('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(message);$('#copy').textContent='Текст скопирован'}
  catch{$('#draft').focus();$('#draft').select();$('#copy').textContent='Выберите «Скопировать»'}
 };
}
const submit=$('button[type="submit"]'),notice=$('#notice');
if(endpoint){submit.textContent='Отправить заявку';$('#hint').textContent='Мастер свяжется с вами для уточнения времени.'}
form.onsubmit=async e=>{
 e.preventDefault();
 if(fields.website.value||submit.disabled)return;
 const chosen=fields.promo.value;refreshOffers();if(chosen!==fields.promo.value)return;
 const name=fields.name.value.trim(),number=digits(fields.phone.value);
 if(!name||!/\p{L}/u.test(name)){fields.name.setCustomValidity('Введите имя');fields.name.reportValidity();return}
 if(!/^[3489]\d{9}$/.test(number)||!/^[+()\d\s-]+$/.test(fields.phone.value)){fields.phone.setCustomValidity('Введите российский номер из 10 цифр после +7');fields.phone.reportValidity();return}
 const data={name,phone:'+7'+number,car:fields.car.value.trim(),service:fields.service.value||'Консультация',promo:activeOffers().find(o=>o.id===chosen)?.label||'',comment:fields.comment.value.trim(),consent:fields.consent.checked,website:''};
 if(!endpoint){chatDraft(data);return}
 submit.disabled=true;notice.textContent='Отправляем заявку…';
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
 try{
  const result=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:controller.signal});
  if(!result.ok||(await result.json()).ok!==true)throw Error();
  form.reset();notice.textContent='Заявка отправлена. Дождитесь подтверждения времени от мастера.';
 }catch{notice.textContent='Не удалось подтвердить отправку. Позвоните в сервис или напишите мастеру.'}
 finally{clearTimeout(timer);submit.disabled=false}
};

if('IntersectionObserver' in window){
 const watch=new IntersectionObserver(items=>items.forEach(item=>{
  if(item.isIntersecting){item.target.classList.add('reveal');watch.unobserve(item.target)}
 }),{rootMargin:'0px 0px 50px'});
 $$('.block').forEach(section=>{if(section.getBoundingClientRect().top>innerHeight)watch.observe(section)});
}
