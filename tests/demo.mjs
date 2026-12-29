import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[];
try {
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  page.on('pageerror',err=>errors.push(err.message));
  await page.route('**/*',route=>/^(http:\/\/127\.0\.0\.1:8080|https:\/\/fonts\.(googleapis|gstatic)\.com)\//.test(route.request().url())?route.continue():route.abort());
  await page.goto('http://127.0.0.1:8080/',{waitUntil:'domcontentloaded'});
  const check=async()=>{
   let delta=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   assert.ok(delta<=1,'overflow at '+width+' by '+delta);
   assert.equal(await page.locator('h1').count(),1);
  };
  await check();
  if([390,1440].includes(width) && process.env.LAYOUT_PREVIEW){
    await page.evaluate(()=>document.fonts.ready);
    const shot=await page.screenshot({type:'jpeg',quality:68});
    for(const chunk of shot.toString('base64').match(/.{1,4096}/g)) console.log('preview'+width+' '+chunk);
  }
  assert.equal(await page.locator('.service').count(),6);
  assert.equal(await page.locator('.review').count(),6);
  assert.equal(await page.locator('.story').count(),3);
  await page.locator('.story button').first().click();
  assert.equal(await page.locator('dialog li').count(),12);
  await page.locator('#same').click();
  assert.equal(await page.locator('[name=service]').inputValue(),'Ремонт двигателя');
  await page.locator('[name=name]').fill('Тест');
  await page.locator('[name=phone]').fill('123');
  await page.locator('[name=consent]').check();
  await page.locator('button[type=submit]').click();
  assert.equal(await page.locator('dialog').isVisible(),false);
  await page.locator('[name=phone]').fill('89000000000');
  await page.locator('button[type=submit]').click();
  assert.match(await page.locator('#draft').inputValue(),/Ремонт двигателя/);
  await page.locator('.close').click();
  if(await page.locator('#offers').isVisible()){
   await page.locator('[data-offer=pair]').click();
   assert.equal(await page.locator('[name=promo]').inputValue(),'pair');
  }
  await page.locator('#full').click();
  await page.waitForURL('**/services.html');
  await check();
  assert.equal(await page.locator('.service').count(),38);
  await page.locator('#query').fill('масла');
  assert.equal(await page.locator('.service').count(),1);
  await page.locator('.service button').first().click();
  assert.equal(await page.locator('[name=service]').inputValue(),'Замена масла в двигателе');
  await page.locator('#query').fill('');
  await page.getByRole('button',{name:'Выхлоп',exact:true}).click();
  assert.equal(await page.locator('.service').count(),6);
  await page.close();
  console.log('OK, width '+width);
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
