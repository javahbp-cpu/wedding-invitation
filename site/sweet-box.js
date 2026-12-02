function bindSweetBox(table,{begin,show,chirp,storageGet,storagePut}){

 let deck=[],last=-1;
 function draw(){
  if(!deck.length){
   deck=sweets.map((_,i)=>i);
   for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
   if(deck.at(-1)===last)[deck[0],deck[deck.length-1]]=[deck.at(-1),deck[0]]
  }
  last=deck.pop();return last
 }
 function wrapper(open,index){
  const [flavour,message,color]=sweets[index];
  if(open){
   storagePut('valley-last-sweet',String(index));
   show('<h2>'+flavour+'</h2><div class="sugar-paper"><span>囍</span><p>'+message+'</p><small>胡保盼 ♡ 赵康悦</small></div><button class="secondary" id="another-sweet">再挑一颗</button>');
   document.querySelector('#another-sweet').onclick=()=>wrapper(false,draw())
  }else{
   show('<h2>请你吃颗喜糖</h2><button id="unwrap" aria-label="拆开这颗喜糖"><i></i></button><p class="sugar-hint">捏一下糖纸，看看里面写了什么。</p>');
   document.querySelector('#unwrap').style.setProperty('--wrapper',color);document.querySelector('#unwrap').onclick=()=>{chirp([659,830]);wrapper(true,index)}
  }
 }
 table.onclick=()=>{
  begin(table);
  const old=storageGet('valley-last-sweet');
  if(old!==null&&/^[0-5]$/.test(old)){last=Number(old);wrapper(true,last)}else wrapper(false,draw())
 }
}

