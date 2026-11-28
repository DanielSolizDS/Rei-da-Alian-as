import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const {chromium}=await import(pathToFileURL(process.env.RDA_PLAYWRIGHT).href);
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
try{
 for(const [width,height] of [[360,800],[390,844],[768,1024],[1440,900],[1920,1080]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:width<700,hasTouch:width<1000});
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('Erro JS em '+width+': '+e.stack)});
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
  try{
   await page.waitForFunction(()=>{const v=document.querySelector('#hero-film');return v.readyState>=2&&!v.paused&&v.currentTime>0.05},null,{timeout:30000});
  }catch(e){console.error('Diagnóstico vídeo',width,await page.locator('#hero-film').evaluate(v=>({ready:v.readyState,paused:v.paused,network:v.networkState,src:v.currentSrc,error:v.error?.message,webm:v.canPlayType('video/webm; codecs="vp9"'),mp4:v.canPlayType('video/mp4'),hidden:document.hidden,storyHidden:document.querySelector('.story').hidden,sourceCount:v.querySelectorAll('source').length})),errors);throw e}
  assert.deepEqual(errors,[],'JS startup '+width);
  assert.match(await page.locator('#hero-film').evaluate(v=>v.currentSrc),/eternidade/,'new hero asset '+width);
  console.log('Vídeo reproduzindo em',width);
  assert.equal(await page.locator('.route-view:visible').count(),1);
  assert.ok(await page.locator('[data-view=inicio]').isVisible());
  const before=await page.locator('.visual-sticky').evaluate(el=>el.style.getPropertyValue('--photo-x'));
  await page.waitForTimeout(450);
  assert.notEqual(before,await page.locator('.visual-sticky').evaluate(el=>el.style.getPropertyValue('--photo-x')),'idle motion '+width);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'overflow '+width);
  await page.locator('#menu-open').click();
  assert.ok(await page.locator('#site-menu').isVisible());
  await page.locator('#site-menu a[href="#catalogo/casamento"]').click();
  await page.waitForFunction(()=>location.hash==='#catalogo/casamento'&&!document.querySelector('#catalogo').hidden,null,{timeout:8000});
  assert.deepEqual(errors,[],'JS navegação '+width);
  console.log('Menu e catálogo OK em',width);
  assert.equal(await page.locator('.route-view:visible').count(),1);
  assert.equal(await page.locator('.product:visible').count(),1);
  assert.equal(await page.locator('#hero-film').evaluate(v=>v.paused),true);
  await page.locator('.product:visible .customize-product').click();
  await page.waitForFunction(()=>!document.querySelector('#personalizar').hidden);
  assert.match(await page.locator('#quote-model').textContent(),/Anatômica/);
  await page.goBack();await page.waitForFunction(()=>!document.querySelector('#catalogo').hidden);
  await page.locator('#menu-open').click();
  await page.locator('#site-menu a[href="#colecoes"]').click();
  await page.waitForFunction(()=>!document.querySelector('#colecoes').hidden);
  assert.equal(await page.locator('.collection-tile:visible').count(),4);
  await page.locator('#menu-open').click();await page.keyboard.press('Escape');
  await page.locator('#site-menu').waitFor({state:'hidden'});
  assert.equal(await page.locator('#site-menu').isVisible(),false);
  await page.locator('#studio-open').click();
  assert.ok(await page.locator('#studio').isVisible());
  await page.locator('#studio-close').click();
  assert.deepEqual(errors,[],'JS errors '+width);
  await page.close();
 }
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#motion-toggle').disabled);
 assert.equal(await page.locator('#hero-film').evaluate(v=>v.paused&&!v.getAttribute('src')&&v.querySelectorAll('source').length===0),true);
 await page.goto('http://127.0.0.1:4173/#catalogo/noivado',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>!document.querySelector('#catalogo').hidden);
 assert.equal(await page.locator('.product:visible').count(),1);
 await page.close();
 console.log('OK: menu lateral, rotas independentes, histórico, catálogo, editor, vídeo e cinco resoluções.');
}finally{await browser.close()}
