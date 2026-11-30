import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const {chromium}=await import(pathToFileURL(process.env.RDA_PLAYWRIGHT).href);
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
try{
 for(const [width,height] of [[360,800],[390,844],[768,1024],[1440,900],[1920,1080]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:width<700,hasTouch:width<1000});
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('Erro JS em '+width+': '+e.stack)});
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>{const i=document.querySelector('.photo-layer img');return i.complete&&i.naturalWidth>=600},null,{timeout:30000});
  assert.deepEqual(errors,[],'JS startup '+width);
  assert.match(await page.locator('.hero-copy h1').textContent(),/moeda antiga e prata/i);
  assert.doesNotMatch(await page.locator('body').innerText(),/ouro\s*18k/i);
  assert.equal(await page.locator('canvas').count(),0);
  console.log('Fotografia carregada em',width);
  assert.equal(await page.locator('.route-view:visible').count(),1);
  assert.ok(await page.locator('[data-view=inicio]').isVisible());
  const before=await page.locator('.visual-sticky').evaluate(el=>el.style.getPropertyValue('--photo-x'));
  await page.waitForFunction(before=>document.querySelector('.visual-sticky').style.getPropertyValue('--photo-x')!==before,before,{timeout:15000});
  console.log('Movimento fotográfico OK em',width);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'overflow '+width);
  await page.locator('#menu-open').click();
  assert.ok(await page.locator('#site-menu').isVisible());
  await page.locator('#site-menu a[href="#catalogo/moeda-antiga"]').click();
  await page.waitForFunction(()=>location.hash==='#catalogo/moeda-antiga'&&!document.querySelector('#catalogo').hidden,null,{timeout:8000});
  assert.deepEqual(errors,[],'JS navegação '+width);
  console.log('Menu e catálogo OK em',width);
  assert.equal(await page.locator('.route-view:visible').count(),1);
  assert.equal(await page.locator('.product:visible').count(),2);
  assert.equal(await page.locator('.product[data-material="moeda-antiga"]:visible').count(),2);
  for(const card of await page.locator('.product[data-material="moeda-antiga"]:visible').all()){assert.equal(await card.locator('img:visible,.photo-unavailable:visible').count(),1);}
  for(const img of await page.locator('.product:visible img:visible').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(i=>i.decode());assert.ok(await img.evaluate(i=>i.naturalWidth>=600));}
  await page.locator('.product:visible .customize-product').first().click();
  await page.waitForFunction(()=>!document.querySelector('#personalizar').hidden);
  assert.match(await page.locator('#quote-model').textContent(),/moeda antiga/i);
  assert.equal(await page.locator('#quote select[name="material"]').inputValue(),'Moeda antiga');
  assert.deepEqual(await page.locator('#quote select[name="material"] option').allTextContents(),['Moeda antiga','Prata','Quero orientação']);
  await page.goBack();await page.waitForFunction(()=>!document.querySelector('#catalogo').hidden);
  await page.locator('#menu-open').click();
  await page.locator('#site-menu a[href="#colecoes"]').click();
  await page.waitForFunction(()=>!document.querySelector('#colecoes').hidden);
  assert.equal(await page.locator('.collection-tile:visible').count(),2);
  await page.locator('#menu-open').click();await page.keyboard.press('Escape');
  await page.locator('#site-menu').waitFor({state:'hidden'});
  assert.equal(await page.locator('#site-menu').isVisible(),false);
  await page.locator('#studio-open').click();
  assert.ok(await page.locator('#studio').isVisible());
  await page.locator('#studio-close').click();
  if(width>=1000){await page.locator('.desktop-nav a[href="#catalogo"]').click();await page.waitForFunction(()=>!document.querySelector('#catalogo').hidden);assert.equal(await page.locator('.product:visible').count(),4)}
  assert.deepEqual(errors,[],'JS errors '+width);
  await page.close();
 }
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#motion-toggle').disabled);
 await page.locator('.photo-layer img').evaluate(img=>img.decode());
 assert.ok(await page.locator('.photo-layer img').evaluate(img=>img.complete&&img.naturalWidth>0));
 assert.equal(await page.locator('canvas').count(),0);
 await page.goto('http://127.0.0.1:4173/#catalogo/prata',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>!document.querySelector('#catalogo').hidden);
 assert.equal(await page.locator('.product[data-material="prata"]:visible').count(),2);
  for(const img of await page.locator('.product:visible img').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(i=>i.decode());assert.ok(await img.evaluate(i=>i.naturalWidth>=600));}
 await page.locator('.product:visible .customize-product').first().click();
 await page.waitForFunction(()=>!document.querySelector('#personalizar').hidden);
 assert.equal(await page.locator('#quote select[name="material"]').inputValue(),'Prata');
 await page.close();
 console.log('OK: menu lateral, rotas independentes, histórico, catálogo, editor, fotografias reais e cinco resoluções.');
}finally{await browser.close()}
