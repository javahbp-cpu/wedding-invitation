const {chromium}=require(process.env.PWROOT||'playwright');
const assert=require('node:assert/strict'),path=require('node:path');
const base='http://127.0.0.1:8725/',out=path.join(__dirname,'验收输出');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:800},hasTouch:true,permissions:['clipboard-read','clipboard-write']});
  const p=await ctx.newPage();p.setDefaultTimeout(8000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
  await p.goto(base);
  const audio=p.locator('#wedding-music'),sound=p.locator('#sound');
  assert.ok(await audio.evaluate(a=>a.paused&&!a.currentSrc));
  await sound.click();await p.waitForFunction(()=>document.querySelector('audio').currentTime>0);
  await sound.click();assert.ok(await audio.evaluate(a=>a.paused));
  const door=p.locator('#cottage-door');
  await p.keyboard.press('Tab');await door.focus();
  assert.deepEqual(await door.evaluate(a=>[getComputedStyle(a).outlineStyle,getComputedStyle(a.firstElementChild).outlineStyle]),['none','solid']);
  await p.locator('#porch-cat').click();await p.locator('#porch-cat').click();
  await p.locator('#cottage-door').scrollIntoViewIfNeeded();const y=await p.evaluate(()=>scrollY);
  await p.locator('#cottage-door').click();await p.locator('#wall-frame').waitFor();await p.screenshot({path:path.join(out,'我们的小屋.png')});
  assert.equal(await sound.getAttribute('aria-pressed'),'false');
  await p.locator('#room-candy').click();await p.locator('#unwrap').click();await p.locator('.sugar-paper').waitFor();await p.locator('.close').click();
  await p.locator('#wall-frame').click();await p.locator('#following').click();const selected=await p.locator('.studio-print img').getAttribute('src');
  await p.getByRole('link',{name:'去照相馆盖章'}).click();assert.equal(await p.locator('.studio-print img').getAttribute('src'),selected);
  await p.locator('#stamp').click();await p.waitForFunction(()=>document.querySelector('#stamped-image')?.naturalWidth===960);await p.locator('.close').click();
  await p.locator('[data-return-town]').first().click();await p.locator('.valley').waitFor();
  await p.waitForFunction(target=>Math.abs(scrollY-target)<5,y);assert.ok(await p.locator('#porch-cat.leading').count());
  await p.locator('#cottage-door').click();await p.locator('#desk-calendar').click();assert.equal(await p.locator('.month .wedding').innerText(),'21 ♥');await p.locator('#calendarMap').click();await p.locator('#venues .maplink').first().waitFor();
  await p.goBack();await p.locator('#room-candy').waitFor();await p.locator('[data-return-town]').first().click();await p.locator('.valley').waitFor();
  await p.locator('#studio-door').click();await p.locator('.album-cover').last().waitFor();await p.screenshot({path:path.join(out,'小镇照相馆.png')});
  const seen=new Set();for(const [i,n] of [4,3,3].entries()){
   await p.locator('.album-cover').nth(i).click();
   for(let j=0;j<n;j++){
    await p.waitForFunction(()=>document.querySelector('.studio-print img')?.naturalWidth>500);
    seen.add(await p.locator('.studio-print img').getAttribute('src'));await p.locator('#following').click()
   }
   await p.locator('.close').click()
  }
  assert.equal(seen.size,10);
  await p.goto(base+'guide.html');await p.locator('#venues .maplink').first().waitFor();
  assert.deepEqual(await p.locator('.maplink').evaluateAll(nodes=>nodes.map(a=>new URL(a.href).searchParams.get('keyword'))),['浙江省诸暨市赵家镇上京村','浙江省诸暨市赵家镇陈家山村']);
  await p.locator('.copy').last().click();assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),'浙江省诸暨市赵家镇陈家山村');
  await p.screenshot({path:path.join(out,'赴宴指南.png')});
  await p.getByRole('link',{name:'我来赴约'}).click();await p.locator('#guestform').waitFor();await p.locator('.close').click();
  for(const w of [320,390,768,1360]){await p.setViewportSize({width:w,height:800});for(const name of ['cottage','studio','guide']){await p.goto(base+name+'.html');assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}}
  assert.deepEqual(errors,[]);console.log('PASS: three standalone pages, cottage objects, selected print at stamp counter, 10 photos, navigation URLs and clipboard, guide-to-RSVP, browser back and exact town return with cat, 4 widths.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
