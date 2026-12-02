'use strict';

function prepareReturnVisit(){
 const key='valley-visited-v2';
 $('#banquet-shortcut').hidden=!(storageGet(key)||storageGet('farm-rsvp-v1')||storageGet('valley-flower-v2'));
 storagePut(key,'yes');
 window.addEventListener('pageshow',e=>{if(e.persisted)$('#banquet-shortcut').hidden=false})
}

function prepareCat(){
 const cat=$('#porch-cat'),sprite=cat.querySelector('img'),mail=$('#cat-mail');
 let stage=history.state?.catStage||'sleeping';
 function rememberCat(){history.replaceState({...history.state,catStage:stage},'')}
 if(stage==='stretching'){sprite.dataset.src='art/porch-stretch.png';cat.setAttribute('aria-label','跟着小猫去信箱')}
 if(stage==='mailbox'){cat.classList.add('leading');mail.hidden=false;cat.setAttribute('aria-label','读小猫找到的喜帖')}
 cat.onclick=()=>{
  stopTour();
  if(stage==='sleeping'){
   stage='stretching';rememberCat();sprite.src=sprite.dataset.src='art/porch-stretch.png';cat.classList.add('stretch');
   cat.setAttribute('aria-label','跟着小猫去信箱');note('小猫伸了个懒腰。再摸一下？');return
  }
  if(stage==='stretching'){
   stage='mailbox';rememberCat();sprite.src=sprite.dataset.src='art/porch-cat.png';cat.classList.remove('stretch');cat.classList.add('leading');
   cat.setAttribute('aria-label','读小猫找到的喜帖');chirp([523,784]);
   setTimeout(()=>{mail.hidden=false;note('信箱里冒出一封喜帖。')},reduceMotion.matches?0:800);return
  }
  openPage('mail',cat)
 }
}

function prepareLaundry(){
 const notes=[
  '我把粉色捧花藏在背后。站在花拱门那头的你，猜得到花是什么颜色吗？',
  '右边那扇窗留给了阳光。我们俩站在左边，连身后的花也一起入了镜。',
  '一层头纱罩住两个人。身后的海面亮闪闪的，这张照片里，我们正好都在看对方。'
 ];
 const cards=[...document.querySelectorAll('.line-print')],slip=$('#line-note');
 cards.forEach((card,index)=>card.onclick=()=>{
  stopTour();const open=card.getAttribute('aria-pressed')!=='true';
  cards.forEach(c=>c.setAttribute('aria-pressed',String(open&&c===card)));
  slip.hidden=!open;slip.textContent=open?notes[index]:'';chirp([659,784])
 })
}

function prepareSeedbed(){
 const bed=$('#seed-bed'),sprite=bed.querySelector('img'),label=bed.querySelector('span');
 const day=()=>Math.floor((Date.now()+8*3600000)/86400000);
 const weddingDay=Date.UTC(2027,1,21)/86400000;
 let seed={};
 try{const saved=JSON.parse(storageGet('valley-seeds'));if(saved&&Number.isInteger(saved.sown))seed=saved}catch{}
 function stage(){
  if(!Number.isInteger(seed.sown))return 0;
  if(!Number.isInteger(seed.watered))return 1;
  if(day()>=weddingDay)return 4;
  return day()-seed.watered>=2?3:2
 }
 const labels=['播两颗种子','浇一瓢水','两棵小芽','新叶长大了','婚礼花开了'];
 function draw(){
  const step=stage(),url='art/seed-'+step+'.png';
  sprite.dataset.src=url;if(sprite.hasAttribute('src'))sprite.src=url;
  label.textContent=labels[step];bed.dataset.stage=step;bed.setAttribute('aria-label',labels[step])
 }
 bed.onclick=()=>{
  const before=stage();stopTour();
  if(before===0){seed.sown=day();note('种子躺好啦，给它们浇一瓢水吧。')}
  else if(before===1){seed.watered=day();note(day()>=weddingDay?'两朵喜花一起开啦。':'过两天再来看看这两棵小芽。');bed.classList.add('watered');setTimeout(()=>bed.classList.remove('watered'),800)}
  else note(['','','嫩芽刚冒头。再过两天，它们会长出新叶。','新叶长出来了，婚礼那天再来赏花。','你种的两颗种子，在这场婚礼开成了一对花。'][before]);
  storagePut('valley-seeds',JSON.stringify(seed));draw();chirp([523,698])
 };
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw()});window.addEventListener('pageshow',draw);
 // 其间一直开着请柬的宾客也能在北京时间午夜看到新阶段。
 function nextDay(){const ms=86400000-((Date.now()+8*3600000)%86400000);setTimeout(()=>{draw();nextDay()},ms+50)}
 draw();nextDay()
}

function prepareCandy(){
 bindSweetBox($('#sweet-table'),{show,chirp,storageGet,storagePut,begin(table){
  stopTour();cancelPhoto();opener=table;panel.classList.remove('album-mode');panel.showModal()
 }})
}

function prepareCeremony(){
 const arch=$('#petals'),area=$('#petal-stage'),switcher=$('#light-switch'),lamps=[...$('#plaza-lamps').children],thanks=$('#warm-finale');
 arch.onclick=event=>{
  stopTour();chirp([659,784,988]);
  const rect=area.getBoundingClientRect(),hit=arch.getBoundingClientRect();
  const x=(event.detail?event.clientX:hit.left+hit.width/2)-rect.left,y=(event.detail?event.clientY:hit.top+hit.height/2)-rect.top;
  const pink=flower==='picked'||flower==='offered';
  area.replaceChildren();
  const colors=pink?['#f6a6a0','#ffe0d4','#d77783']:['#ffe4a0','#fff4d8','#e1bc6c'];
  for(let i=0;i<(reduceMotion.matches?5:20);i++){
   const petal=document.createElement('i');
   petal.style.left=x+'px';petal.style.top=y+'px';petal.style.background=colors[i%colors.length];area.append(petal);
   const dx=rect.width*(.43+Math.random()*.16)-x,dy=rect.height*(.30+Math.random()*.18)-y;
   if(reduceMotion.matches){petal.style.transform='translate('+dx+'px,'+dy+'px)';setTimeout(()=>petal.remove(),650);continue}
   const anim=petal.animate([{opacity:1,transform:'translate(0,0)'},{offset:.5,transform:'translate('+(dx/2+(Math.random()-.5)*95)+'px,'+(dy/2-30-Math.random()*50)+'px) rotate(80deg)'},{opacity:0,transform:'translate('+dx+'px,'+dy+'px) rotate(170deg)'}],{duration:850+Math.random()*450,easing:'ease-out'});
   anim.onfinish=()=>petal.remove()
  }
 };
 let holding=false,ready=false,timers=[];
 function clear(){timers.forEach(clearTimeout);timers=[]}
 function start(){
  if(holding)return;stopTour();clear();clearTimeout(noteTimer);$('#storyNote').classList.remove('shown');holding=true;ready=false;thanks.hidden=true;switcher.textContent='灯亮起来了…';
  lamps.forEach(l=>l.classList.remove('lit'));
  const delay=reduceMotion.matches?0:140;
  lamps.slice(0,-1).forEach((lamp,i)=>timers.push(setTimeout(()=>lamp.classList.add('lit'),i*delay)));
  timers.push(setTimeout(()=>{ready=true;switcher.textContent='松手，亮最后一盏'},(lamps.length-1)*delay))
 }
 function release(cancelled=false){
  if(!holding)return;clear();holding=false;
  if(ready&&!cancelled){
   lamps.at(-1).classList.add('lit');thanks.hidden=false;switcher.textContent='再点一次灯';chirp([523,659,784,1047])
  }else{
   lamps.forEach(l=>l.classList.remove('lit'));switcher.textContent='按住点灯';
   if(!cancelled)note('按住一小会儿，等广场的灯依次亮起。')
  }
 }
 switcher.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();switcher.setPointerCapture(e.pointerId);start()};
 switcher.onpointerup=()=>release();switcher.onpointercancel=()=>release(true);
 switcher.onlostpointercapture=()=>release(true);
 switcher.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)start()}};
 switcher.onkeyup=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();release()}};
 switcher.onblur=()=>release(true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)release(true)})
}
prepareReturnVisit();prepareCat();prepareLaundry();prepareSeedbed();prepareCandy();prepareCeremony();
