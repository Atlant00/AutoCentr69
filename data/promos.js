// Включительно, по московскому времени. Продление согласовать с владельцем.
const offers = [
 {id:'welcome',enabled:true,start:'2026-09-10',end:'2026-12-31',art:'service.jpg',
  title:'Впервые у нас?',label:'Подарок новым клиентам',
  text:'Бесплатно заменим масло с фильтром и проведём диагностику ходовой и компьютерную диагностику. Акция касается работ.'},
 {id:'pair',enabled:true,start:'2026-09-10',end:'2026-12-31',art:'lights.jpg',
  title:'−10% каждому',label:'С другом — скидка 10% каждому',
  text:'Приезжайте с другом. При совместном обращении скидку получают оба клиента.'},
 {id:'special',enabled:true,start:'2026-09-10',end:'2026-12-31',art:'tools.png',
  title:'−15% на работы',label:'Скидка 15% на все виды работ',
  text:'Пенсионерам и участникам СВО предоставляем скидку на все виды работ.'}
];
function activeOffers(now = new Date()) {
  const day = new Date(now.getTime()+10800000).toISOString().slice(0,10);
  return offers.filter(o=>o.enabled && o.start<=day && day<=o.end);
}
