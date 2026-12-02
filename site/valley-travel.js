'use strict';
const trailKey='wedding-v3-next-page';
const routeName=url=>new URL(url,location.href).pathname.replace(/\.html$/,'').replace(/\/index$/,'/');

function readTrail(){
 try{return JSON.parse(sessionStorage.getItem(trailKey))}catch{return null}
}
function writeTrail(next){
 try{if(next)sessionStorage.setItem(trailKey,JSON.stringify(next));else sessionStorage.removeItem(trailKey)}catch{}
}
const incoming=readTrail();
if(incoming&&incoming.to===routeName(location.href)&&Date.now()-incoming.at<30000&&document.referrer&&routeName(document.referrer)===incoming.from){
 history.replaceState({...history.state,townDepth:incoming.depth},'');
 writeTrail(null)
}
function prepareTrip(url,anchor){
 const valley=document.querySelector('.valley');
 if(valley){
  history.replaceState({...history.state,townY:scrollY,townWidth:valley.clientWidth,anchor},'');
  stopTour()
 }
 const depth=valley?1:history.state?.townDepth?history.state.townDepth+1:0;
 if(depth)writeTrail({to:routeName(url),from:routeName(location.href),at:Date.now(),depth})
}
function leaveValley(url,anchor){
 prepareTrip(url,anchor);document.querySelector('dialog[open]')?.close();location.assign(url)
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href]');if(!link||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||link.target==='_blank')return;
 if(link.hasAttribute('data-return-town')&&history.state?.townDepth){
  e.preventDefault();history.go(-history.state.townDepth);return
 }
 if(link.matches('.scene-door,[data-travel]'))prepareTrip(link.href,link.id)
});
window.addEventListener('pageshow',()=>{
 const valley=document.querySelector('.valley');if(!valley)return;
 if(location.hash==='#rsvp'){
  const trigger=document.querySelector('[data-open=rsvp]');
  trigger.scrollIntoView({block:'center'});if(!panel.open)openPage('rsvp',trigger);
  history.replaceState({...history.state},'',location.pathname+location.search+'#wedding-square');return
 }
 const state=history.state;
 if(state&&Number.isFinite(state.townY)&&state.townWidth>0){
  const y=state.townY*valley.clientWidth/state.townWidth;
  requestAnimationFrame(()=>{window.scrollTo(0,y);document.getElementById(state.anchor)?.focus({preventScroll:true})})
 }
});
