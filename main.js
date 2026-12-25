'use strict';
const one = selector => document.querySelector(selector);
const many = selector => [...document.querySelectorAll(selector)];

// Use the same reception contact in the footer and header, before translation.
const receptionPhone = one('header a.phone[href^="tel:"]');
const footerPhone = one('footer a.footer-icon[href^="tel:"]');
if (receptionPhone && footerPhone) {
  for (const attr of ['href', 'title', 'aria-label', 'data-label']) {
    if (receptionPhone.hasAttribute(attr)) footerPhone.setAttribute(attr, receptionPhone.getAttribute(attr));
  }
}

const modal = one('#modal');
const content = one('#modal-content');
const B = window.SunnyBooking;
const bookingForm = one('form.booking');
const bookingLink = one('[data-booking-page]');
const showingResults = bookingLink.hasAttribute('aria-current');
const bookingTarget = bookingForm?.action || bookingLink.href;
const siteRoot = new URL('.', bookingTarget);
const titleRU = document.title;
const titleEN = one('title').dataset.english || titleRU;
const query = new URLSearchParams(location.search);
const theme = query.get('theme')===document.documentElement.dataset.theme ? query.get('theme') : null;
const today = B.today();
const tripKey = 'sunny-trip:' + siteRoot.pathname;

// Keep trip details in this tab. Only the booking page needs them in its URL.
// A search returned from the booking page takes precedence over this tab's draft.
function tripDetails(params) {
  const arrival = B.nights(B.today(), params.get('arrival')) >= 0 ? params.get('arrival') : B.today();
  const departure = B.nights(arrival,params.get('departure')) > 0 ? params.get('departure') : B.addDays(arrival,2);
  const adults = /^[1-5]$/.test(params.get('adults')) ? Number(params.get('adults')) : 2;
  const children = /^(?:[0-9]|1[0-7])(?:,(?:[0-9]|1[0-7])){0,3}$/.test(params.get('children')) ? params.get('children').split(',').map(Number) : [];
  return { arrival, departure, adults, children:children.slice(0,5-adults) };
}
function readTrip() {
  try {
    const saved = new URLSearchParams(sessionStorage.getItem(tripKey) || '');
    if (B.nights(B.today(), saved.get('arrival')) >= 0) return saved;
  } catch { /* Storage may be disabled in a private browser. */ }
  return new URLSearchParams();
}
function saveTrip() {
  const {arrival, departure, adults, children} = state;
  try {
    sessionStorage.setItem(tripKey, new URLSearchParams({arrival,departure,adults,children:children.join(',')}).toString());
  } catch { /* The active page still works without storage. */ }
}
const explicitTrip = ['arrival','departure','adults','children'].some(key=>query.has(key));
const defaultRoom = document.body.dataset.category || 'any';
const state = {
  ...tripDetails(explicitTrip || showingResults ? query : readTrip()),
  room:['any','studio','family'].includes(query.get('room')) ? query.get('room') : defaultRoom
};
if (explicitTrip && !showingResults) saveTrip();
window.addEventListener('pageshow',event=>{
  if (!event.persisted) return;
  const saved = readTrip();
  if (saved.has('arrival')) Object.assign(state, tripDetails(saved));
  updateBooking();
});
const lang = query.get('lang') === 'en' ? 'en' : 'ru';
function t(ru,en){ return lang==='en'?en:ru; }
const rooms = () => ({any:t('Любой','Any'),studio:t('Студия','Studio'),family:t('Двухкомн.','Two rooms')});
function shortDate(iso){
  let s = new Intl.DateTimeFormat(t('ru-RU','en-GB'),{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(iso+'T00:00:00Z')).replace(/\.$/,'');
  return s.charAt(0).toUpperCase()+s.slice(1);
}
function bookingPageURL(){
  const target=new URL(bookingTarget);
  target.search=new URLSearchParams({...state, children:state.children.join(','),lang});
  if(theme)target.searchParams.set('theme',theme);
  return target.href;
}
function adultCountLabel(){
  const a=state.adults;
  return t(a+(a===1?' взрослый':' взрослых'),a+(a===1?' adult':' adults'));
}
function updateBooking(){
  bookingLink.href=showingResults ? '#booking' : bookingPageURL();
  if(!bookingForm)return;
  one('#arrival').textContent=shortDate(state.arrival);
  one('#departure').textContent=shortDate(state.departure);
  const a=state.adults, c=state.children.length;
  one('#guests').textContent= c ? t(a+' взр. + '+c+' реб.',a+' ad., '+c+' ch.') : adultCountLabel();
  one('#room').textContent=rooms()[state.room];
}
const pageLinks = many('a[href]').filter(link=>{
  const href=link.getAttribute('href');
  return href && !href.startsWith('#') && link.origin===siteRoot.origin &&
    link.pathname.startsWith(siteRoot.pathname) && /(?:\/|\.html)$/.test(link.pathname);
}).map(link=>[link,link.getAttribute('href')]);
function translate(){
  document.documentElement.lang=lang;
  document.title=t(titleRU,titleEN);
  for(const [link,original] of pageLinks){
    if(lang==='en'||theme){
      const url=new URL(original,document.baseURI);
      if(lang==='en')url.searchParams.set('lang','en');
      if(theme)url.searchParams.set('theme',theme);
      link.href=url.href;
    }else if(link.getAttribute('href')!==original) link.setAttribute('href',original);
  }
  for(const el of many('[data-en]')){
    if(!('ru' in el.dataset))el.dataset.ru=el.innerHTML;
    if(lang==='en')el.textContent=el.dataset.en;
    else el.innerHTML=el.dataset.ru;
  }
  for(const [key,attr] of [['label','aria-label'],['alt','alt']]){
    for(const el of many('[data-'+key+']')){
      const ru=key+'Ru';
      if(!(ru in el.dataset)) el.dataset[ru]=el.getAttribute(attr);
      el.setAttribute(attr,t(el.dataset[ru],el.dataset[key]));
    }
  }
  updateBooking();
}
const yearLabel=one('#year');
if(yearLabel)yearLabel.textContent=today.slice(0,4);
translate();
// Older mobile WebViews may render <dialog> as an ordinary element.
const nativeModal = typeof modal.showModal === 'function';
let focusBeforeModal;
function showModal(className,html){
  modal.className=className;
  content.innerHTML=html;
  const changingStep=modal.hasAttribute('open');
  if(!changingStep){
    if(nativeModal)modal.showModal();
    else {
      focusBeforeModal=document.activeElement;
      document.body.classList.add('dialog-open');
      modal.setAttribute('role','dialog');
      modal.setAttribute('aria-modal','true');
      modal.setAttribute('open','');
      modal.querySelector('[data-close]').focus({preventScroll:true});
    }
  }
  modal.scrollTop=0;
  if(changingStep){
    const heading=content.querySelector('#modal-title');
    if(heading){
      heading.tabIndex=-1;
      heading.focus({preventScroll:true});
    }
  }
}
function closeModal(){
  if(!modal.hasAttribute('open'))return;
  if(nativeModal)return modal.close();
  modal.removeAttribute('open');
  document.body.classList.remove('dialog-open');
  focusBeforeModal?.focus({preventScroll:true});
}
const header = one('.header');
const backTop = one('.back-top');
const cookieNotice = one('#cookie-notice');
function positionBackTop(){
  const panelStyle = getComputedStyle(cookieNotice);
  const fixed = !cookieNotice.hidden && panelStyle.position==='fixed';
  const space = fixed ? cookieNotice.offsetHeight + parseFloat(panelStyle.bottom) + 10 : 0;
  backTop.style.setProperty('--notice-clearance', space+'px');
  document.documentElement.style.setProperty('--cookie-space', space+'px');
}
if ('ResizeObserver' in window) new ResizeObserver(positionBackTop).observe(cookieNotice);
window.addEventListener('resize', positionBackTop);
positionBackTop();
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry])=>{
    backTop.classList.toggle('over-footer',entry.isIntersecting);
  }).observe(one('.footer'));
}
// The controls follow the page. A fine edge separates the fixed tab from light content.
function updateHeader(){
  header.classList.toggle('scrolled', window.scrollY > 4);
  backTop.hidden = window.scrollY < Math.min(440, window.innerHeight * .55);
  if(header.classList.contains('open')){
    if(window.scrollY >= header.offsetHeight) toggleMenu(false);
    else positionMenu();
  }
}
updateHeader();
window.addEventListener('scroll', updateHeader, {passive:true});
window.addEventListener('pageshow', updateHeader);
function positionMenu(){
  header.style.setProperty('--menu-offset', Math.max(0, -header.getBoundingClientRect().top) + 'px');
}
function toggleMenu(show){
  if(show) positionMenu();
  header.classList.toggle('open',show);
  const control=one('.burger');
  control.innerHTML=icon(show?'close':'menu');
  control.setAttribute('aria-expanded',String(show));
}
function book(room){
  closeModal();
  if(room)state.room=room;
  updateBooking();
  openPicker('arrival');
}
bookingForm?.addEventListener('submit',event=>{
  event.preventDefault();
  searchRooms();
});
function searchRooms(){
  if(state.arrival<B.today()||!(B.nights(state.arrival,state.departure)>0)){openPicker('arrival');return;}
  const guests=state.adults+state.children.length;
  const tooMany=state.room==='studio' && guests>3;
  const solo=state.room==='family' && guests<2;
  if(tooMany || solo){
    const heading=solo ? t('Двухкомнатный номер рассчитан на 2–5 гостей','Two-room apartments are for 2–5 guests') :
      t('В студии до трёх гостей','A studio sleeps up to three');
    const note=solo ? t('Если вы путешествуете один, посмотрите студии на выбранные даты.','If you are travelling alone, check available studios for your dates.') :
      t('Для вашей компании подойдут двухкомнатные апартаменты.','A two-room apartment can accommodate your party.');
    const switchText=solo ? t('Найти студию','Find a studio') : t('Найти двухкомнатные','Find a two-room apartment');
    showModal('info-modal','<h2 id="modal-title">'+heading+'</h2><p>'+note+'</p><div class="actions"><button type="button" class="btn accent" data-switch="'+(solo?'studio':'family')+'">'+switchText+'</button><button type="button" class="text-btn" data-edit-trip="guests">'+t('Изменить гостей','Edit guests')+'</button></div>');
    return;
  }
  saveTrip();
  location.assign(bookingPageURL());
}
const albums = {
  studio:[['apt-1','Студия','Studio'],['apt-3','Спальная зона','Sleeping area'],['apt-4','Кухня и диван','Kitchen and sofa'],['apt-5','Кухонный уголок','Kitchenette'],['apt-2','Душевая','Bathroom']],
  family:[['apt-6','Двухкомнатные апартаменты','Two-room apartment'],['apt-10','Вторая комната','Second room'],['apt-9','Кухня','Kitchen'],['apt-8','Прихожая','Hallway'],['apt-7','Душевая','Bathroom'],
    ['family-kitchen','Кухня с диваном в двухкомнатных апартаментах','Kitchen and sofa in the two-room apartment']],
  banya:[['steam','Парная','Steam room'],['pool','Купели','Plunge pools'],['billiards','Бильярдная','Billiards room'],['lounge','Комната отдыха','Lounge'],['banya','Баня и беседка','Banya and gazebo'],
    ['sauna-benches','Деревянные полки в парной','Wooden benches in the steam room'],['plunge-room','Помещение с купелями рядом с парной','Plunge pools next to the steam room']],
  hotel:[['hotel-hero.avif','Апарт-отель «Солнечный»','Solnechny Apart Hotel']],
  entrance:[['facade','Фасад отеля с вывеской над входом','Hotel facade and entrance sign'],['parking','Парковка на территории','Hotel car park']],
  coast:[['spit.webp','Куршская коса','Curonian Spit'],['coast.webp','Зеленоградск','Zelenogradsk']],
  car:[['rental.webp','Автомобиль из проката отеля','Car hire at the hotel']]
};
albums.hotel.push(...albums.entrance);
albums.gallery=[...albums.studio,...albums.family,...albums.hotel,...albums.banya];
function src(key){return new URL('assets/'+(key.includes('.')?key:'photos/'+key+'.webp'),siteRoot).href;}
let activeAlbum=[],photoIndex=0;
function movePhoto(delta){
  if(!activeAlbum.length || !modal.hasAttribute('open') || !modal.classList.contains('viewer'))return;
  photoIndex=(photoIndex+delta+activeAlbum.length)%activeAlbum.length;
  const [file,ru,en]=activeAlbum[photoIndex];
  const img=one('.photo-frame img');
  img.src=src(file);img.alt=t(ru,en);
}
function showMap(){
  activeAlbum=[];
  const source=one('.photo-tile[data-photos="map"] img');
  const enlarge=t('Приблизить схему','Zoom in');
  const fit=t('Показать схему целиком','Fit map');
  showModal('viewer map-viewer',`
    <span id="modal-title" hidden>${t('Схема проезда','Getting here')}</span>
    <div class="map-frame">
      <div class="map-canvas"><img alt="" width="1680" height="1440"></div>
      <button type="button" class="circle map-zoom" aria-label="${enlarge}">${icon('plus')}</button>
    </div>`);
  const canvas=one('.map-canvas'), zoom=one('.map-zoom');
  const img=canvas.querySelector('img');
  img.alt=source.alt;
  img.src=source.src;
  zoom.onclick=()=>{
    const large=canvas.classList.toggle('zoomed');
    zoom.setAttribute('aria-label',large?fit:enlarge);
    zoom.innerHTML=icon(large?'minus':'plus');
    canvas.scrollLeft=(canvas.scrollWidth-canvas.clientWidth)/2;
    canvas.scrollTop=canvas.scrollHeight*.6-canvas.clientHeight/2;
  };
}
function photos(group,index=0){
  if(group==='map')return showMap();
  activeAlbum=albums[group];photoIndex=index;
  const step = (key,n,title)=>activeAlbum.length<2?'':'<button type="button" class="circle" aria-label="'+title+'" data-step="'+n+'">'+icon(key)+'</button>';
  showModal('viewer',`
    <span id="modal-title" hidden>${t('Фотогалерея','Photo gallery')}</span>
    <div class="photo-frame">
      ${step('prev',-1,t('Предыдущее фото','Previous photo'))}
      <div aria-live="polite"><img alt=""></div>
      ${step('next',1,t('Следующее фото','Next photo'))}
    </div>`);
  movePhoto(0);
  const frame=one('.photo-frame');
  let start;
  frame.ontouchstart=e=>{start=e.touches.length===1 ? e.touches[0] : null;};
  frame.ontouchcancel=()=>{start=null;};
  frame.ontouchend=e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    start=null;
    if(Math.abs(dx)>Math.max(45,Math.abs(dy)))movePhoto(dx>0?-1:1);
  };
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button,a');
  if(!e.target.closest('.burger'))toggleMenu(false);
  if(e.target===modal || (e.target===document.body && !nativeModal)){closeModal();return;}
  if(!button)return;
  const d=button.dataset;
  if(button.matches('.burger'))toggleMenu(!header.classList.contains('open'));
  else if('close' in d)closeModal();
  else if(d.service){
    const info=document.getElementById(d.service+'-info');
    const heading=button.closest('article')?.querySelector('h3');
    if(!info||!heading)return;
    e.preventDefault();
    showModal(d.service==='car'?'info-modal ride-modal':'info-modal service-info','<h2 id="modal-title"></h2>'+info.innerHTML);
    one('#modal-title').textContent=heading.textContent;
  }
  else if(d.switch){state.room=d.switch;closeModal();updateBooking();searchRooms();}
  else if('book' in d)book(d.book);
  else if(d.editTrip)openPicker(d.editTrip, true);
  else if('showRooms' in d){closeModal();searchRooms();}
  else if(d.picker)openPicker(d.picker);
  else if(d.photos)photos(d.photos,Number(d.start)||0);
  else if(d.step)movePhoto(Number(d.step));
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    toggleMenu(false);
    if(!nativeModal)closeModal();
  }
  if(e.key==='ArrowRight')movePhoto(1);
  if(e.key==='ArrowLeft')movePhoto(-1);
});
