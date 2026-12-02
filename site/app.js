'use strict';
const $ = s => document.querySelector(s);
const panel = $('#panel'), content = $('#content');
let current=0, flipped=false, toneOn=false, audioContext, shotTimer, opener, pending=false;
const photoURL=i=>'photos/'+photos[i][0]+'.webp';
function heading(tag,title){return '<h2>'+title+'</h2>'}
function chirp(notes=[523,659,784]){
 if(!toneOn)return;
 try{
  audioContext ||= new (window.AudioContext||window.webkitAudioContext)();
  audioContext.resume().catch(()=>{});
  notes.forEach((hz,i)=>{const oscillator=audioContext.createOscillator(),gain=audioContext.createGain(),time=audioContext.currentTime+i*.10;
   oscillator.type='sine';oscillator.frequency.value=hz;gain.gain.setValueAtTime(.001,time);gain.gain.exponentialRampToValueAtTime(.09,time+.01);gain.gain.exponentialRampToValueAtTime(.001,time+.16);
   oscillator.connect(gain);gain.connect(audioContext.destination);oscillator.start(time);oscillator.stop(time+.18)});
 }catch{toneOn=false;syncSound()}
}
function syncSound(){$('#sound').setAttribute('aria-pressed',String(toneOn));$('#sound').setAttribute('aria-label',toneOn?'关闭互动音效':'开启互动音效')}
$('#sound').onclick=()=>{toneOn=!toneOn;syncSound();chirp()};
function show(markup){content.innerHTML=markup;panel.scrollTop=0}
function openPage(key,trigger,index=0){
 cancelPhoto();stopTour();
 panel.classList.toggle('album-mode',key==='gallery');
 if(!panel.open){opener=trigger;panel.showModal()}
 chirp([523,659]);
 if(key==='mail')envelope();
 if(key==='gallery'){current=index;flipped=false;picture()}
 if(key==='calendar')calendar();
 if(key==='map')map();
 if(key==='rsvp')rsvp();
}
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openPage(b.dataset.open,b));
$('.close').onclick=()=>panel.close();
panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}});
panel.addEventListener('close',()=>{clearTimeout(shotTimer);if(document.activeElement===document.body||panel.contains(document.activeElement))opener?.focus({preventScroll:true})});
function onSwipe(el,fn,axis='x'){
 let start=null;
 el.addEventListener('touchstart',e=>{start=[e.touches[0].clientX,e.touches[0].clientY]}, {passive:true});
 el.addEventListener('touchend',e=>{if(!start)return;const dx=e.changedTouches[0].clientX-start[0],dy=e.changedTouches[0].clientY-start[1];start=null;
 if(axis==='x'&&Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))fn(dx<0?1:-1);
 if(axis==='y'&&dy < -30 && Math.abs(dy)>Math.abs(dx))fn()},{passive:true});
}
function envelope(){show(heading('FARM MAIL','你收到一封喜帖')+'<button class="envelope"><span class="seal">囍</span><span>亲爱的亲友 收</span></button><p class="hint">轻点封口，或向上抽出信纸。</p>');$('.envelope').onclick=letter;onSwipe($('.envelope'),letter,'y')}
function letter(){
 chirp();
 show(heading('','亲爱的家人、朋友：')+
  '<div class="letter"><p>报告一个好消息：我们俩组队成功啦！以后种地一起，吃饭一起，连最后一块红烧肉归谁，也要坐在一张桌上商量了。</p>'+
  '<p><b>2027 年 2 月 21 日，星期日</b>，我们在诸暨赵家镇摆喜酒。男方在<b>上京村</b>，女方在<b>陈家山村</b>。</p>'+
  '<p>这趟进村不用带锄头，带上好胃口就行。到了记得喊我们一声，先抱一下，再一起拍张照！</p>'+
  '<p class="sig">等你入席的<br>胡保盼 &amp; 赵康悦</p></div><button class="primary" id="checkmap">看看怎么去</button>');
 $('#checkmap').onclick=map
}
function move(delta){current=(current+delta+photos.length)%photos.length;flipped=false;picture()}
function picture(){
 const caption=photos[current][1];const front='<img src="'+photoURL(current)+'" alt="'+caption+'的婚纱照"><small>'+caption+' · 点击翻面</small>';
 show('<button class="polaroid" aria-label="翻转照片">'+(flipped?'<span class="photoBack">「'+caption+'」<br>胡保盼 ♥ 赵康悦<br>2027 年春 · 婚礼留念</span>':front)+'</button><div class="navrow"><button id="prev">上一张</button><span aria-live="polite">'+(current+1)+' / '+photos.length+'</span><button id="next">下一张</button></div><button id="keep-print" class="keepsake-btn">盖章留一张喜照</button>');
 $('#keep-print').onclick=async event=>{
  const button=event.currentTarget;button.disabled=true;
  try{
   const {makePostcard}=await import('./postcard.js');
   if(button.isConnected&&panel.open)makePostcard({panel,show,source:photoURL(current),caption:photos[current][1],back:picture})
  }catch{button.disabled=false;button.textContent='重新打开纪念卡'}
 };
 const nextPhoto = new Image();
 nextPhoto.src=photoURL((current+1)%photos.length);
 const card=$('.polaroid');card.onclick=()=>{flipped=!flipped;picture()};onSwipe(card,move);$('#prev').onclick=()=>move(-1);$('#next').onclick=()=>move(1)
}
panel.addEventListener('keydown',e=>{if(!$('.polaroid'))return;if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)});
function map(){
 leaveValley('guide.html',opener?.id||'town-map')
}
let memoryDraft=null, memoryToken=null;
function storageGet(k){try{return localStorage.getItem(k)}catch{return null}}
function storagePut(k,v){try{localStorage.setItem(k,v)}catch{}}
function guestToken(){
 if(memoryToken)return memoryToken;
 const old=storageGet('farm-guest-key-v1');
 if(/^[a-f0-9]{48}$/.test(old||''))return memoryToken=old;
 const bytes=crypto.getRandomValues(new Uint8Array(24));
 memoryToken=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');storagePut('farm-guest-key-v1',memoryToken);return memoryToken
}
function rsvp(){
 let prior=memoryDraft;try{prior||=JSON.parse(storageGet('farm-rsvp-v1'))}catch{}
 show(heading('WEDDING RSVP','来喝我们的喜酒')+'<form id="guestform"><label class="field">怎么称呼你？<input name="guest" autocomplete="name" maxlength="40" placeholder="你的姓名" required></label><label class="field">参加哪边的宴席？<select name="side"><option value="groom">男方 · 上京村</option><option value="bride">女方 · 陈家山村</option><option value="both">两边都参加</option></select></label><label class="field">出席人数（含自己）<input name="count" type="number" min="1" max="99" value="1" required inputmode="numeric"></label><p role="status" class="formerror"></p><button class="primary" type="submit">'+(prior?'更新回执':'确认出席')+'</button></form>');
 const form=$('#guestform');if(prior){form.elements.guest.value=prior.guest||'';form.elements.side.value=prior.side||'groom';form.elements.count.value=prior.count||1}
 form.onsubmit=async e=>{
  e.preventDefault();if(pending)return;const button=form.querySelector('button'),err=form.querySelector('.formerror');
  const draft={guest:form.elements.guest.value.trim(),side:form.elements.side.value,count:Number(form.elements.count.value)};
  if(!draft.guest){err.textContent='请填一下姓名。';return}
  pending=true;button.disabled=true;err.textContent='正在递交回执…';
  try{
   const response=await fetch(weddingApiUrl('/api/rsvp'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...draft,token:guestToken()}),signal:AbortSignal.timeout(10000)});
   if(!response.ok)throw Error();const result=await response.json();if(!result.saved)throw Error();
   memoryDraft=draft;storagePut('farm-rsvp-v1',JSON.stringify(draft));
   const stillViewing=panel.open&&form.isConnected;
   if(stillViewing)panel.close();
   registerArrival(draft,stillViewing);
  }catch{err.textContent='回执尚未确认。请检查连接后重试。'}finally{button.disabled=false;pending=false}
 }
}

function calendar(){
 show(weddingCalendar());
 $('#calendarMap').onclick=map
}
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const guide=$('#guide'),ceremony=$('#ceremony');
let touring=false,animationFrame=0,lastTick=0,position=0;
function stopTour(){
 touring=false;cancelAnimationFrame(animationFrame);lastTick=0;
 guide.textContent='▷';guide.setAttribute('aria-label','自动向下游览');guide.setAttribute('title','自动向下游览');guide.setAttribute('aria-pressed','false')
}
let tourWidth=0,tourEnd=0;
function measureTour(){
 tourWidth=$('.valley').clientWidth;tourEnd=Math.max(0,document.documentElement.scrollHeight-innerHeight)
}
new ResizeObserver(measureTour).observe($('.valley'));
window.addEventListener('resize',measureTour,{passive:true});
function stepTour(now){
 if(!touring)return;
 if(lastTick){position+=Math.min(now-lastTick,70)*tourWidth*.000125;window.scrollTo(0,position)}
 lastTick=now;
 if(position>=tourEnd){stopTour();return}
 animationFrame=requestAnimationFrame(stepTour)
}
function startTour(){
 if(touring||panel.open)return;
 measureTour();
 if(window.scrollY>=tourEnd-1)window.scrollTo(0,0);
 touring=true;position=window.scrollY;lastTick=0;guide.textContent='Ⅱ';guide.setAttribute('aria-label','暂停游览');guide.setAttribute('title','暂停游览');guide.setAttribute('aria-pressed','true');
 animationFrame=requestAnimationFrame(stepTour)
}
guide.onclick=()=>touring?stopTour():startTour();$('#explore').onclick=startTour;
window.addEventListener('wheel',stopTour,{passive:true});
window.addEventListener('touchstart',e=>{if(!e.target.closest('#guide,#explore'))stopTour()},{passive:true});
window.addEventListener('pointerdown',e=>{if(!e.target.closest('#guide,#explore'))stopTour()},{passive:true});
window.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key))stopTour()});
let ceremonyVisible=false;
function syncFilm(){
 if(ceremony.getAttribute('src')&&ceremonyVisible&&!document.hidden&&!panel.open&&!reduceMotion.matches){
  ceremony.play().catch(()=>{});
 }else{ceremony.pause()}
}
const visible=new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(entry.target===ceremony){ceremonyVisible=entry.isIntersecting;syncFilm()}
  else entry.target.classList.toggle('active',entry.isIntersecting)
 }
},{threshold:.12});
document.querySelectorAll('.actor,.garden,.smoke,.calendar-leaf').forEach(el=>visible.observe(el));visible.observe(ceremony);
reduceMotion.addEventListener('change',syncFilm);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTour();syncFilm()});
panel.addEventListener('close',syncFilm);
new MutationObserver(syncFilm).observe(panel,{attributes:true,attributeFilter:['open']});
let capturing=false,shot=0;
const counter=$('#countdown'), world=$('.world');
function cancelPhoto(){
 clearTimeout(shotTimer);capturing=false;counter.textContent='';world.classList.remove('posing','pose-two')
}
const loadNear=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(!isIntersecting)continue;
  if(target.dataset.poster)target.poster=target.dataset.poster;
  target.src=target.dataset.src;
  loadNear.unobserve(target);
  if(target===ceremony)syncFilm()
 }
},{rootMargin:'260px 0px'});
document.querySelectorAll('[data-src]').forEach(el=>loadNear.observe(el));
let noteTimer;
function note(text){
 const el=$('#storyNote');el.textContent=text;el.classList.add('shown');clearTimeout(noteTimer);noteTimer=setTimeout(()=>el.classList.remove('shown'),2700)
}
let flower=storageGet('valley-flower-v2')||'field';
function updateFlower(){
 $('#pick').hidden=flower!=='field';$('#pocket').hidden=flower!=='picked';
 $('#offer').hidden=flower!=='picked';$('#garland').hidden=flower!=='offered'
}
function setFlower(value){flower=value;storagePut('valley-flower-v2',value);updateFlower();chirp()}
$('#pick').onclick=()=>{stopTour();setFlower('picked');note('喜花收好啦，到广场可以挂上花拱门。')};
$('#pocket').onclick=()=>note('你手里有一朵喜花，花拱门在小镇广场。');
$('#offer').onclick=()=>{stopTour();setFlower('offered');note('花挂好了，正好赶上婚礼！')};
updateFlower();
let henTimer;
$('#hen').onclick=()=>{
 const hen=$('#hen');hen.classList.remove('running');void hen.offsetWidth;hen.classList.add('running');
 chirp([780,930]);note('咯咯！小鸡先跑去吃喜酒啦。');clearTimeout(henTimer);henTimer=setTimeout(()=>hen.classList.remove('running'),1550)
};
function registerArrival(draft,animate){
 const arrival=$('#arrival');
 arrival.hidden=false;
 document.querySelector('[data-open=rsvp]').textContent='修改赴约';
 const village={bride:'陈家山村',groom:'上京村',both:'两边宴席'}[draft.side];
 arrival.querySelector('span').textContent=draft.guest+' · 婚礼见！';
 if(!animate)return;
 arrival.scrollIntoView({behavior:reduceMotion.matches?'instant':'smooth',block:'center'});
 arrival.classList.remove('walking');void arrival.offsetWidth;arrival.classList.add('walking');
 chirp();note('已登记 '+draft.count+' 位赴约 · '+village)
}
try{const prior=JSON.parse(storageGet('farm-rsvp-v1'));if(prior?.guest)registerArrival(prior,false)}catch{}

document.querySelectorAll('[data-action=snap]').forEach(trigger=>trigger.onclick=()=>{
 if(capturing)return;
 capturing=true;stopTour();world.classList.add('posing');world.classList.toggle('pose-two',shot%2===1);
 let beat=3;
 function countdown(){
  if(beat>0&&!reduceMotion.matches){
   counter.textContent=String(beat--);chirp([440+(3-beat)*75]);shotTimer=setTimeout(countdown,550);return
  }
  counter.textContent='';chirp([980,680]);
  const flash=$('#flash');flash.classList.remove('fire');void flash.offsetWidth;flash.classList.add('fire');
  shotTimer=setTimeout(()=>openPage('gallery',trigger,(shot++)%photos.length),reduceMotion.matches?0:300)
 }
 countdown()
});
new IntersectionObserver(entries=>{
 if(capturing&&!entries[0].isIntersecting)cancelPhoto()
}).observe(document.querySelector('.haley'));
