const stamps=[['上京村','吃席'],['陈家山村','吃席'],['两边','都去']];

function renderCard(photo,caption,parts){
 const width=960,photoWidth=874,photoHeight=Math.round(photoWidth*photo.naturalHeight/photo.naturalWidth);
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=photoHeight+238;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#fff8e6';ctx.fillRect(0,0,width,canvas.height);
 ctx.strokeStyle='#bcab82';ctx.lineWidth=2;ctx.strokeRect(18,18,width-36,canvas.height-36);
 ctx.drawImage(photo,43,43,photoWidth,photoHeight);
 const base=photoHeight+43;
 ctx.fillStyle='#334e40';ctx.font='bold 43px "SimSun",serif';ctx.fillText('胡保盼 ♡ 赵康悦',49,base+70);
 ctx.font='26px "Microsoft YaHei",sans-serif';ctx.fillStyle='#635941';ctx.fillText('2027.02.21  ·  诸暨赵家镇',51,base+114);
 ctx.font='22px "SimSun",serif';ctx.fillText(caption+'　婚礼留念',52,base+150);
 ctx.save();ctx.translate(width-135,base+92);ctx.rotate(-.085);
 ctx.strokeStyle='#a44937';ctx.fillStyle='#a44937';ctx.lineWidth=6;ctx.strokeRect(-64,-61,128,122);
 ctx.lineWidth=2;ctx.strokeRect(-57,-54,114,108);ctx.textAlign='center';ctx.font='bold '+(parts[0].length>3?25:31)+'px "SimSun",serif';
 ctx.fillText(parts[0],0,-9);ctx.fillText(parts[1],0,33);ctx.restore();
 return canvas.toDataURL('image/jpeg',.93)
}

export function makePostcard({panel,show,source,caption,back}){
 panel.classList.remove('album-mode');
 show('<h2>给喜照盖个章</h2><fieldset class="stamp-options"><legend>选一枚席印</legend>'+
  stamps.map((s,i)=>'<label><input type="radio" name="stamp" value="'+i+'" '+(i===0?'checked':'')+'><span>'+s.join('')+'</span></label>').join('')+
  '</fieldset><div class="card-result"><img id="stamped-image" alt="带有新人姓名、婚期和席印的纪念照"></div><p id="card-hint" role="status">正在冲洗喜照…</p><div class="card-actions"><button class="secondary" id="back-album">回相册</button><a class="primary" id="save-card" hidden>保存喜照</a></div>');
 const target=document.querySelector('#stamped-image'),link=document.querySelector('#save-card'),hint=document.querySelector('#card-hint');
 const options=document.querySelector('.stamp-options'),photo=new Image();
 document.querySelector('#back-album').onclick=()=>{panel.classList.add('album-mode');back()};
 function update(){
  if(!photo.naturalWidth||!target.isConnected)return;
  try{
   const parts=stamps[Number(options.querySelector(':checked').value)];
   const url=renderCard(photo,caption,parts);target.src=url;link.href=url;link.download='婚礼留念-'+caption+'-'+parts.join('')+'.jpg';
   link.hidden=false;hint.textContent='手机上可长按上面的喜照保存。'
  }catch{hint.textContent='暂时生成不了喜照，请回相册重试。';link.hidden=true}
 }
 options.onchange=update;photo.onload=update;photo.onerror=()=>{hint.textContent='喜照未加载，请回相册重试。'};photo.src=source
}
