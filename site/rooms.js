'use strict';
const place=document.body.dataset.place;
const panel=document.querySelector('#panel'),content=document.querySelector('#content');
let opener=null;
function begin(trigger){
 opener=trigger;panel.classList.remove('album-mode');if(!panel.open)panel.showModal()
}
function show(html){content.innerHTML=html;panel.scrollTop=0}
panel.querySelector('.close').onclick=()=>panel.close();
panel.addEventListener('close',()=>{if(document.activeElement===document.body||panel.contains(document.activeElement))opener?.focus({preventScroll:true})});
panel.addEventListener('click',event=>{
 if(event.target!==panel)return;
 const r=panel.getBoundingClientRect();
 if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)panel.close()
});

function openAlbum(album,trigger,initial=0){
 begin(trigger);
 let index=initial;
 function render(){
  panel.classList.remove('album-mode');
  const [file,caption,description]=photos[album.items[index]],source='photos/'+file+'.webp';
  show('<h2>'+album.name+'</h2><figure class="studio-print"><img alt="'+description+'" src="'+source+'"><figcaption>'+caption+'</figcaption></figure>'+
   '<div class="navrow"><button id="previous">上一张</button><span aria-live="polite">'+(index+1)+' / '+album.items.length+'</span><button id="following">下一张</button></div>'+
   '<div class="photo-actions">'+(place==='studio'?'<button id="stamp" class="primary">去柜台盖章</button>':'<a class="primary" data-travel href="studio.html?photo='+encodeURIComponent(file)+'">去照相馆盖章</a>')+'</div>');
  const step=n=>{index=(index+n+album.items.length)%album.items.length;render()};
  document.querySelector('#previous').onclick=()=>step(-1);document.querySelector('#following').onclick=()=>step(1);
  const picture=content.querySelector('.studio-print img');let start;
  picture.addEventListener('touchstart',e=>{start=[e.touches[0].clientX,e.touches[0].clientY]},{passive:true});
  picture.addEventListener('touchend',e=>{if(!start)return;const dx=e.changedTouches[0].clientX-start[0],dy=e.changedTouches[0].clientY-start[1];if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy))step(dx<0?1:-1);start=null},{passive:true});
  const stamp=document.querySelector('#stamp');if(stamp)stamp.onclick=async()=>{
   stamp.disabled=true;
   try{
    const {makePostcard}=await import('./postcard.js');
    if(panel.open&&stamp.isConnected)makePostcard({panel,show,source,caption,back:render})
   }catch{stamp.disabled=false;stamp.textContent='重新打开盖章柜台'}
  }
 }
 render()
}
panel.addEventListener('keydown',e=>{
 const selector=e.key==='ArrowLeft'?'#previous':e.key==='ArrowRight'?'#following':null;
 if(selector)content.querySelector(selector)?.click()
});

function openCottage(){
 const frame=document.querySelector('#wall-frame');
 frame.onclick=()=>openAlbum({name:'墙上的相框',items:[1,0,9]},frame);
 const calendar=document.querySelector('#desk-calendar');calendar.onclick=()=>{
  begin(calendar);show(weddingCalendar());
  document.querySelector('#calendarMap').onclick=()=>leaveValley('guide.html','desk-calendar')
 };
 bindSweetBox(document.querySelector('#room-candy'),{
  begin,show,chirp:()=>{},storageGet:key=>{try{return localStorage.getItem(key)}catch{return null}},
  storagePut:(key,value)=>{try{localStorage.setItem(key,value)}catch{}}
 })
}
function openStudio(){
 const wall=document.querySelector('#album-wall');
 const wanted=new URLSearchParams(location.search).get('photo');
 for(const album of albums){
  const button=document.createElement('button');button.className='album-cover';
  button.innerHTML='<img src="photos/'+photos[album.cover][0]+'.webp" alt=""><b>'+album.name+'</b><small>'+album.items.length+' 张</small>';
  button.onclick=()=>openAlbum(album,button);wall.append(button);
  const requested=album.items.findIndex(i=>photos[i][0]===wanted);
  if(requested>=0)openAlbum(album,button,requested)
 }
}

function openGuide(){
 const venues=document.querySelector('#venues'),status=document.querySelector('#feedback');
 async function copy(value,success){
  status.replaceChildren();
  try{await navigator.clipboard.writeText(value);status.textContent=success}
  catch{
   const field=document.createElement('input');field.className='copy-fallback';field.value=value;field.readOnly=true;field.setAttribute('aria-label','可手动复制的内容');
   status.append('长按或选中下方文字复制。',field);field.focus();field.select()
  }
 }
 for(const [side,address] of Object.entries(addresses)){
  const part=document.createElement('section');part.className='venue';
  const label=side==='groom'?'男方':'女方',village=address.split('镇').pop();
  part.innerHTML='<h2>'+village+' <span>'+label+'宴席</span></h2><p>'+address+'</p><a class="maplink" target="_blank" rel="noopener noreferrer" href="'+mapLink(side)+'">导航去'+village+'</a><button class="copy" type="button">复制地址</button>';
  part.querySelector('button').onclick=()=>copy(address,'已复制'+village+'的宴席地址。');venues.append(part)
 }
 document.querySelector('#share-guide').onclick=async()=>{
  const url=new URL('guide.html',location.href).href;
  if(navigator.share){
   try{await navigator.share({title:'胡保盼和赵康悦的赴宴指南',url});return}catch(e){if(e.name==='AbortError')return}
  }
  await copy(url,'指南链接已复制。')
 }
}
if(place==='cottage')openCottage();
if(place==='studio')openStudio();
if(place==='guide')openGuide();
