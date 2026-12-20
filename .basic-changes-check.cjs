const {chromium}=require(require('path').join(process.env.TEMP,'basic-changes-browser-tools/node_modules/playwright-core'));
const fs=require('fs');
const path=require('path');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking']});
const context=await browser.newContext({ viewport:{width:1440,height:900}, reducedMotion:'reduce' });
const page=await context.newPage();
const origin='http://127.0.0.1:5317';
const errors=new Set();
const seen=new Set();
page.on('pageerror',e=>errors.add(e.message.slice(0,260)));
page.on('console',msg=>{if(msg.type()==='error'&&!seen.has(msg.text().slice(0,45))){seen.add(msg.text().slice(0,45));console.log('console',msg.text().slice(0,185))}});
let submitted;
await context.route('**/*',async r=>{
 const req=r.request(),url=new URL(req.url());
 if(req.method()==='GET' && url.origin===origin) {
   const dist=path.resolve('dist'), file=path.resolve(dist,'.'+(url.pathname.startsWith('/template-theme/')?'/index.html':url.pathname));
   if(file.startsWith(dist+path.sep)&&fs.existsSync(file)) return r.fulfill({path:file});
   return r.fulfill({status:404,body:''});
 }
 if(req.resourceType()==='image'||url.hostname.includes('iconify'))return r.abort(); if(req.resourceType()==='stylesheet')return r.fulfill({contentType:'text/css',body:''});
 let json={status:200,data:null};
 const endpoint=url.pathname;
 if(endpoint.includes('template-page/create'))submitted=req.postDataJSON();
 if(endpoint.includes('vendor/view'))json.data={shop:{whatsapp_number:''},template:{id:1}};
 if(endpoint.includes('/chats/unread/count'))json.data={count:0};
 if(endpoint.includes('/order/count'))json.data={count:{}};
 if(endpoint.includes('captcha'))json.data={captchaId:'1',captchaSvg:'<svg width="300" height="70" viewBox="0 0 300 70"><text x="8" y="35">Test captcha</text></svg>'};
 return r.fulfill({status:200,json});
});
await context.addInitScript(()=>{
 if(window.top!==window.self)return;
 const userData={id:1,role:'vendor',roleType:'vendor',f_name:'Test',l_name:'Vendor',email:'vendor@example.com',shop:{id:2,name:'Test Shop'}};
 localStorage.setItem('access_token','local-fixture');
 localStorage.setItem('persist:root',JSON.stringify({auth:JSON.stringify({isLoggedIn:true,userData,token:'local-fixture'})}));
});
const shot=async name=>page.screenshot({path:path.join(process.env.TEMP,'basic-changes-browser-tools',name+'.png')});
const click=async name=>page.getByRole('button',{name,exact:true}).first().click({timeout:6000});
const drawer=page.locator('.MuiDrawer-paper').filter({hasText:'Theme settings'});
const wait=async(ms=500)=>page.waitForTimeout(ms);
const sizes=async(w,h)=>{await page.setViewportSize({width:w,height:h});await wait(600)};
const inspect=async()=>console.log(JSON.stringify(await page.evaluate(()=>{
 const dim=e=>{if(!e)return null;const {x,y,width,height}=e.getBoundingClientRect();return [x,y,width,height,e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight].map(Math.round)};
 const main=document.querySelector('main'),sec=document.querySelector('[aria-label="Storefront preview"]'),frame=sec?.querySelector('iframe'),drawer=[...document.querySelectorAll('.MuiDrawer-paper')].find(el=>el.textContent.includes('Theme settings'));
 const D=frame?.contentDocument;
 return {main:dim(main),nav:dim(document.querySelector('[aria-label="Storefront pages"]')),sec:dim(sec),frame:dim(frame),inside:dim(D?.documentElement),text:D?.body.innerText.slice(0,65), drawer:dim(drawer),body:dim(drawer?.children[2]),footer:dim(drawer?.lastElementChild),over:[...drawer?.querySelectorAll('*')||[]].filter(e=>e.clientWidth&&e.scrollWidth-e.clientWidth>2&&!['INPUT','FIELDSET'].includes(e.tagName)).map(e=>[e.classList[0],e.textContent.slice(0,19),e.scrollWidth-e.clientWidth]).slice(0,24)};
})));
try {
 if(process.argv[2]==='form'){
  await page.goto(origin+'/template-theme/1',{waitUntil:'domcontentloaded'});
  await page.waitForSelector('section iframe',{timeout:18000});await wait(1400);
  const assert=require('node:assert/strict');
  const getColor=async()=>page.locator('section iframe').evaluate(e=>getComputedStyle(e.contentDocument.body.querySelector('.MuiPaper-root')).borderTopColor);
  console.log('red',await getColor());
  await click('Customize');await wait(600);
  await drawer.getByText('Green',{exact:true}).click();await wait(550);
  console.log('green',await getColor());
  assert.equal(await getColor(),'rgb(78, 194, 92)');
  await drawer.getByLabel('Primary hex color').fill('#990099');await wait(450);
  assert.equal(await getColor(),'rgb(153, 0, 153)');
  await drawer.getByRole('spinbutton',{name:'Header 1 size'}).fill('26');
  await click('Circle');await click('Preview');await wait(440);
  await sizes(320,568);await inspect();
  await drawer.getByText('Corner Radius',{exact:true}).last().evaluate(e=>e.scrollIntoView({block:'center'}));await shot('radius320');
  await sizes(568,320);await inspect();await shot('short');
  await sizes(844,390);await inspect();await shot('landscape');
  await sizes(360,780);await page.keyboard.press('Escape');await wait(420);assert.equal(await getColor(),'rgb(153, 0, 153)');await click('Customize');await wait();
  assert.equal(await drawer.getByRole('spinbutton',{name:'Header 1 size'}).inputValue(),'26');
  await click('Reset');await wait(600);assert.equal(await getColor(),'rgb(255, 17, 17)');
  await click('Save Changes');await wait(800);assert.equal(submitted?.path,'main');console.log('form interactions passed',page.url());return;
 }
 if (process.argv[2]==='themes'){
  await sizes(375,812);
  for (const id of [1,2,3,4,5]){
   await page.goto(origin+'/template-theme/'+id,{waitUntil:'domcontentloaded'});
   await page.waitForSelector('section iframe',{timeout:14000});await wait(1300);
   const nav=page.locator('nav[aria-label="Storefront pages"]');
   const names=await nav.locator('button').allTextContents();
   console.log('theme',id,'pages',names.length);
   await shot('theme'+id);
   for (const name of names) {
    await nav.getByRole('button',{name,exact:true}).click({timeout:6000});
    await wait(300);
    const data=await page.locator('section iframe').first().evaluate(e=>{
     const d=e.contentDocument;
     const issues=[...d.querySelectorAll('div,button,section,form')].filter(x=>x.scrollWidth>x.clientWidth+4&&x.clientWidth&&getComputedStyle(x).overflowX==='visible'&&x.getBoundingClientRect().right<=d.documentElement.clientWidth+2).map(x=>[x.classList[0],x.scrollWidth-x.clientWidth,x.textContent.slice(0,15)]).slice(0,3);
     return [d.documentElement.clientWidth,d.documentElement.scrollWidth,issues,d.body.innerText.length];
    });
    if(data[0]!==data[1]||data[2].length||!data[3])console.log(name,...data); if(data[0]!==data[1]||!data[3])process.exitCode=1;
    if(data[2].length||data[0]!==data[1]||['Home','ContactPage','Forget Password','Cart'].includes(name))await shot(id+name.replace(/[^a-z]/ig,''));
   }
  }
  return;
 }
 await page.goto(origin+'/template-theme/'+(process.argv[3]||1),{waitUntil:'domcontentloaded',timeout:60000});
 await page.waitForSelector('section iframe',{timeout:18000});
 await wait(2200);
 await inspect();await shot('desktop');await click('Mobile preview');await wait(450);await inspect();await shot('mobilePreview');await click('Desktop preview');await wait(450);
 await click('Customize');await wait(750);await inspect();await shot('drawer');
 const switches=drawer.locator('input[type=checkbox]');
 await switches.nth(1).click({timeout:8000});await wait(500);await switches.nth(2).click({timeout:8000});await wait(600);
 await inspect();
 await sizes(320,650);await inspect();await shot('mobileDrawer');
 await click('Close drawer');await wait(500);await click('Mobile preview');await wait(650);await inspect();await shot('mobile');
 if(process.argv[2]==='full'){
  const names=await page.locator('nav[aria-label="Storefront pages"] button').allTextContents();
  for(const name of names){
   await page.locator('nav[aria-label="Storefront pages"] button').getByText(name,{exact:true}).count();
   await page.locator('nav[aria-label="Storefront pages"]').getByRole('button',{name,exact:true}).click({timeout:4500});await wait(550);
   console.log(name,await page.locator('section iframe').first().evaluate(e=>{const d=e.contentDocument;return [d.documentElement.clientWidth,d.documentElement.scrollWidth,d.body.innerText.slice(0,28),[...d.querySelectorAll('*')].filter(x=>x.getBoundingClientRect().right>d.documentElement.clientWidth+2&&x.clientWidth).map(x=>x.classList[0]).slice(0,4)]}));
   await shot(name.replace(/[^a-z]/ig,''));
  }
  await click('Desktop preview');await wait();await inspect();
  await sizes(768,1024);await inspect();await shot('tablet');
  await sizes(390,844);await click('Customize');await wait(550);await inspect();
  for(const title of ['Custom Palette','Header 1','Captcha Settings','Corner Radius','Promotion Settings','WhatsApp Floating Icon Settings','Product Inquiries']){
   await drawer.getByText(title,{exact:true}).last().evaluate(e=>e.scrollIntoView({block:'center'}));await wait(220);await shot('form'+title.replace(/[^a-z]/ig,''));
  }
  await click('Reset');await wait(600);await click('Save Changes');await wait(800);console.log('save',submitted?.path,submitted?.components?.length,page.url());
 }
}catch(e){console.log('ERROR',e.message);console.log('page',page.url(),(await page.locator('body').innerText({timeout:4000})).slice(0,420)); await shot('error'); process.exitCode=1}
finally {console.log('page errors',[...errors].slice(0,10));if(errors.size)process.exitCode=1;await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1})
