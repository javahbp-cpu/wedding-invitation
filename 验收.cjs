const {chromium}=require(process.env.PWROOT||'playwright');
const {Miniflare,convertV4MiniflareOptions}=require('miniflare');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=__dirname,out=path.join(root,'验收输出'),url='http://127.0.0.1:8725';
const key='isolated-local-acceptance';
async function main(){
 const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'local-test',modules:true,scriptPath:path.join(root,'worker.mjs'),compatibilityDate:'2025-09-01',d1Databases:['DB'],bindings:{ADMIN_KEY:key}}],host:'127.0.0.1',port:0}));
 let browser;
 try{
  const db=await mf.getD1Database('DB');await db.prepare(fs.readFileSync(path.join(root,'schema.sql'),'utf8')).run();
  assert.equal((await fetch(url+'/api/admin/receipts')).status,401);
  const localKey=fs.readFileSync(path.join(root,'.dev.vars'),'utf8').trim().split('=')[1];
  const localList=await fetch(url+'/api/admin/receipts',{headers:{Authorization:'Bearer '+localKey}});
  assert.equal(localList.status,200);console.log('本机管理服务正常，已有回执', (await localList.json()).rows.length);
  browser=await chromium.launch({channel:'chrome',headless:true});
  const ctx=await browser.newContext({viewport:{width:390,height:800},hasTouch:true});
  await ctx.route('**/api/**',async route=>{
   const req=route.request();const resp=await mf.dispatchFetch(req.url(),{method:req.method(),headers:req.headers(),body:req.postData()||undefined});
   await route.fulfill({status:resp.status,headers:Object.fromEntries(resp.headers),body:await resp.text()});
  });
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url);await p.waitForLoadState('networkidle');
  const timing=await p.evaluate(()=>[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].map(e=>({file:decodeURIComponent(new URL(e.name).pathname),bytes:e.encodedBodySize})));
  const firstKB=Math.round(timing.reduce((n,e)=>n+e.bytes,0)/1024);console.log('首屏资源',firstKB,'KiB',timing.map(e=>e.file).join(', '));
  assert.ok(!timing.some(e=>/valley-02|postman|ceremony|DSC/.test(e.file)));
  await p.screenshot({path:path.join(out,'手机封面.png')});
  for(const w of [320,390,768,1360]){
   await p.setViewportSize({width:w,height:800});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.ok(await p.locator('.world').evaluate(e=>e.clientHeight/e.clientWidth>9))
  }
  await p.setViewportSize({width:390,height:800});
  await p.locator('#explore').click();await p.waitForFunction(()=>scrollY>15);await p.mouse.wheel(0,70);await p.waitForFunction(()=>document.querySelector('#guide').getAttribute('aria-pressed')==='false');
  const snap=p.getByRole('button',{name:'给我们拍照',exact:true});
  await snap.click();await p.waitForFunction(()=>document.querySelector('#countdown').textContent==='3');
  await p.locator('.polaroid img').waitFor();assert.match(await p.locator('.polaroid img').getAttribute('src'),/DSC04310/);await p.locator('.close').click();
  await snap.click();await p.locator('.polaroid img').waitFor();assert.match(await p.locator('.polaroid img').getAttribute('src'),/DSC04242/);await p.locator('.close').click();
  await p.locator('[data-open=mail]').first().click();await p.locator('.envelope').click();const letter=await p.locator('.letter').innerText();for(const word of ['不用带锄头','2027 年 2 月 21 日','上京村','陈家山村','赵康悦'])assert.ok(letter.includes(word));
  await p.screenshot({path:path.join(out,'亲友来信.png')});await p.locator('.close').click();
  await p.locator('#hen').click();assert.ok(await p.locator('#hen.running').count());
  await p.locator('#pick').click();await p.locator('#pocket').waitFor();await p.reload();await p.locator('#offer').click();assert.ok(await p.locator('#garland').isVisible());
  await p.locator('[data-open=calendar]').first().click();assert.equal(await p.locator('.wedding').innerText(),'21 ♥');await p.locator('#calendarMap').click();await p.locator('#venues .maplink').first().waitFor();assert.equal(await p.locator('.maplink').count(),2);await p.locator('[data-return-town]').first().click();await p.locator('.valley').waitFor();
  await p.locator('#ceremony').scrollIntoViewIfNeeded();await p.waitForFunction(()=>document.querySelector('#ceremony').currentTime>.15);
  const rsvp=p.locator('[data-open=rsvp]');await rsvp.click();await p.locator('[name=guest]').fill('林家');await p.locator('[name=side]').selectOption('both');await p.locator('[name=count]').fill('3');
  await p.route('**/api/rsvp',r=>r.abort());await p.locator('#guestform button').click();await p.getByText('回执尚未确认。请检查连接后重试。').waitFor();await p.unroute('**/api/rsvp');
  await p.locator('#guestform button').click();await p.locator('#arrival.walking').waitFor();await p.waitForFunction(()=>!document.querySelector('#panel').open);assert.match(await rsvp.innerText(),/修改赴约/);
  await rsvp.click();await p.locator('[name=count]').fill('4');await p.locator('#guestform button').click();await p.waitForFunction(()=>!document.querySelector('#panel').open);
  await p.reload();await p.locator('#arrival').waitFor({state:'attached'});assert.ok(await p.locator('#arrival').isVisible());assert.ok(await p.locator('#garland').isVisible());
  for(const [guest,side,count,token] of [['张家','groom',2,'b'],['王家','bride',1,'c']]){
   const result=await mf.dispatchFetch(url+'/api/rsvp',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({guest,side,count,token:token.repeat(48)})});assert.equal(result.status,200)
  }
  const admin=await ctx.newPage();await admin.goto(url+'/admin.html');
  await admin.locator('#password').fill('wrong');await admin.locator('#login button').click();await admin.getByText('管理口令不正确。').waitFor();assert.ok(await admin.locator('#book').isHidden());
  await admin.locator('#password').fill(key);await admin.locator('#login button').click();await admin.locator('#book').waitFor();assert.equal(await admin.locator('#groom').innerText(),'6');assert.equal(await admin.locator('#bride').innerText(),'5');assert.equal(await admin.locator('#total').innerText(),'7');
  await admin.screenshot({path:path.join(out,'管理页-测试数据.png')});
  await admin.locator('#filter').selectOption('bride');assert.equal(await admin.locator('#rows tr').count(),2);
  const downloading=admin.waitForEvent('download');await admin.locator('#export').click();const csv=fs.readFileSync(await (await downloading).path(),'utf8');assert.ok(csv.includes('王家')&&csv.includes('林家')&&!csv.includes('张家'));
  await admin.locator('#logout').click();assert.ok(await admin.locator('#book').isHidden());assert.equal(await admin.locator('#rows tr').count(),0);
  assert.deepEqual(errors,[]);console.log('通过：4种宽度、慢滑、两次快门、来信、摘花献花留存、庭院与日历、典礼、失败重试、修改赴约、管理鉴权、双宴席统计和筛选导出。');
 }finally{if(browser)await browser.close();await mf.dispose()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
