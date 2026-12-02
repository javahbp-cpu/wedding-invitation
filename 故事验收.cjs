const {chromium}=require(process.env.PWROOT||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const url='http://127.0.0.1:8725/',out=path.join(__dirname,'验收输出');
async function run(){
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:800},hasTouch:true,timezoneId:'Asia/Shanghai'}),p=await ctx.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url()+' '+r.status())});
  await p.clock.setFixedTime(new Date('2027-02-15T12:00:00+08:00'));await p.goto(url);
  assert.ok(await p.locator('#banquet-shortcut').isHidden());
  await p.locator('#porch-cat').click();assert.match(await p.locator('#porch-cat img').getAttribute('src'),/stretch/);
  await p.locator('#porch-cat').click();await p.locator('#cat-mail').click();await p.locator('.envelope').waitFor();await p.locator('.close').click();
  for(const [i,word] of ['捧花','窗','头纱'].entries()){
   const photo=p.locator('.line-print').nth(i);await photo.click();assert.match(await p.locator('#line-note').innerText(),new RegExp(word));
   assert.equal(await photo.getAttribute('aria-pressed'),'true')
  }
  await p.locator('.line-print').last().click();assert.ok(await p.locator('#line-note').isHidden());
  const seed=p.locator('#seed-bed');await seed.click();assert.equal(await seed.getAttribute('data-stage'),'1');await seed.click();assert.equal(await seed.getAttribute('data-stage'),'2');
  await p.clock.setFixedTime(new Date('2027-02-17T00:02:00+08:00'));await p.reload();assert.equal(await seed.getAttribute('data-stage'),'3');
  await p.clock.setFixedTime(new Date('2027-02-21T00:01:00+08:00'));await p.reload();assert.equal(await seed.getAttribute('data-stage'),'4');
  await p.locator('#banquet-shortcut').click();await p.locator('#venues .maplink').first().waitFor();assert.equal(await p.locator('.maplink').count(),2);await p.locator('[data-return-town]').first().click();await p.locator('.valley').waitFor();
  await p.locator('#sweet-table').click();const flavors=new Set();
  for(let i=0;i<6;i++){
   if(i)await p.locator('#another-sweet').click();await p.locator('#unwrap').click();flavors.add(await p.locator('#content h2').innerText())
  }
  assert.equal(flavors.size,6);const last=await p.locator('.sugar-paper p').innerText();await p.locator('.close').click();await p.locator('#sweet-table').click();
  assert.equal(await p.locator('.sugar-paper p').innerText(),last);await p.locator('.close').click();
  await p.locator('#pick').click();await p.locator('#petals').click();assert.equal(await p.locator('#petal-stage i').count(),20);
  assert.match(await p.locator('#petal-stage i').first().evaluate(e=>e.style.background),/246, 166, 160/);
  const light=p.locator('#light-switch');await light.scrollIntoViewIfNeeded();await light.click();assert.ok(await p.locator('#warm-finale').isHidden());
  const box=await light.boundingBox();await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();
  await p.waitForFunction(()=>document.querySelectorAll('#plaza-lamps .lit').length===6);await p.waitForFunction(()=>document.querySelector('#light-switch').textContent.startsWith('松手'));
  await p.mouse.up();assert.equal(await p.locator('#plaza-lamps .lit').count(),7);await p.locator('#warm-finale').waitFor();await p.screenshot({path:path.join(out,'点灯礼成.png')});
  await p.getByRole('button',{name:'给我们拍照',exact:true}).click();await p.locator('#keep-print').click();await p.locator('#stamped-image').waitFor();
  await p.waitForFunction(()=>document.querySelector('#stamped-image')?.naturalWidth===960);
  const first=await p.locator('#stamped-image').getAttribute('src');await p.locator('.stamp-options label').last().click();assert.notEqual(await p.locator('#stamped-image').getAttribute('src'),first);
  const dl=p.waitForEvent('download');await p.locator('#save-card').click();const saved=await dl;assert.match(saved.suggestedFilename(),/两边都去/);await saved.saveAs(path.join(out,'喜照留念样张.jpg'));
  await p.locator('#back-album').click();await p.locator('#next').click();await p.locator('#keep-print').click();await p.waitForFunction(()=>document.querySelector('#stamped-image')?.naturalHeight>1200);await p.locator('.close').click();
  await p.emulateMedia({reducedMotion:'reduce'});await light.focus();await p.keyboard.down('Space');await p.waitForFunction(()=>document.querySelector('#light-switch').textContent.startsWith('松手'));await p.keyboard.up('Space');await p.locator('#warm-finale').waitFor();
  for(const w of [320,390,768,1360]){
   await p.setViewportSize({width:w,height:800});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  assert.deepEqual(errors,[]);console.log('PASS: return map, cat/mail, 3 photo captions, 4 planting stages with Beijing dates, candy collection, flower-matched petals, short and long press/keyboard ending, stamped JPEG download in both photo orientations, responsive layout.')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
