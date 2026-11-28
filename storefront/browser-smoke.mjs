import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const {chromium}=await import(pathToFileURL(process.env.RDA_PLAYWRIGHT).href);
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
try{
 for(const [width,height] of [[360,800],[390,844],[768,1024],[1440,900],[1920,1080]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:width<700,hasTouch:width<1000});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>{const v=document.querySelector('#hero-film');return v.readyState>=2&&!v.paused},null,{timeout:20000});
  const before=await page.locator('.visual-sticky').evaluate(el=>el.style.getPropertyValue('--photo-x'));
  await page.waitForTimeout(450);
  const after=await page.locator('.visual-sticky').evaluate(el=>el.style.getPropertyValue('--photo-x'));
  assert.notEqual(before,after,'idle animation '+width);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'horizontal overflow '+width);
  const start=await page.locator('.story').evaluate(el=>Number(el.style.getPropertyValue('--story-progress')));
  await page.evaluate(()=>window.scrollTo({top:350,behavior:'instant'}));
  await page.waitForFunction(s=>Number(document.querySelector('.story').style.getPropertyValue('--story-progress'))>s,start,{timeout:8000});
  const next=await page.locator('.story').evaluate(el=>Number(el.style.getPropertyValue('--story-progress')));
  assert.ok(next>start,'scroll motion '+width);
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await page.waitForFunction(n=>Number(document.querySelector('.story').style.getPropertyValue('--story-progress'))<n,next,{timeout:8000});
  const reverse=await page.locator('.story').evaluate(el=>Number(el.style.getPropertyValue('--story-progress')));
  assert.ok(reverse<next,'reverse scroll '+width);
  await page.locator('.cat[data-filter="casamento"]').click();
  assert.equal(await page.locator('.product:visible').count(),1);
  await page.locator('.product:visible .customize-product').click();
  assert.match(await page.locator('#quote-model').textContent(),/Anatômica/);
  await page.locator('#studio-open').click();
  assert.ok(await page.locator('#studio').isVisible());
  await page.locator('#studio-close').click();
  assert.deepEqual(errors,[],'JS errors '+width);
  await page.close();
 }
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
 assert.equal(await page.locator('#motion-toggle').isDisabled(),true);
 assert.equal(await page.locator('#hero-film').evaluate(v=>v.paused&&!v.getAttribute('src')),true);
 await page.close();
 console.log('Smoke: 5 resoluções, vídeo, movimento automático, scroll reverso, catálogo, editor e movimento reduzido.');
}finally{await browser.close()}
