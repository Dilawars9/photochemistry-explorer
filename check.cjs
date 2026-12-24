const {chromium}=require('playwright');
const path=require('path');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const url=require('node:url').pathToFileURL(path.join(__dirname,'index.html')).href;
 require('fs').mkdirSync('outputs',{recursive:true});
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:1000});await page.goto(url);
  for(const mode of ['fluorescence','triplet','reaction','intersection']){
   await page.locator(`[data-mode=${mode}]`).click();
   if(mode==='intersection')for(const t of ['peaked','sloped','avoided']){
    await page.locator('#topology').selectOption(t);await page.locator('#next').click();await page.locator('#next').click();
    if(t==='avoided'&&!await page.locator('#stage-title').innerText().then(s=>s.includes('Gapped')))throw Error('Gapped step');
   }
   await page.locator('#timeline').fill('1000');
   if((await page.locator('#progress-value').textContent())!=='100%')throw Error('Scrub: '+await page.locator('#progress-value').textContent()+' '+errors.join(';'));
   if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Overflow '+mode+' '+width);
  }
  await page.locator('[data-mode=fluorescence]').click();
  await page.locator('#play').click();await page.waitForTimeout(250);await page.locator('#play').click();
  const value=await page.locator('#timeline').inputValue();if(Number(value)<=0)throw Error('Playback');
  await page.waitForTimeout(200);if(value!==await page.locator('#timeline').inputValue())throw Error('Pause');
  await page.locator('#pes').focus();await page.keyboard.press('ArrowRight');await page.locator('#flat').click();await page.locator('#flat').click();
  await page.locator('#replay').click();await page.screenshot({path:`outputs/explorer-${width}.png`,fullPage:true});
  await page.locator('[data-mode=intersection]').click();await page.locator('#topology').selectOption('sloped');await page.locator('#next').click();await page.locator('#pes').screenshot({path:`outputs/ci-${width}.png`});
 }
 await page.locator('.model-details summary').click();
 if(await page.locator('.model-details .katex').count()<8)throw Error('Missing equation rendering');
 if(await page.locator('.katex-error').count())throw Error('Invalid LaTeX');
 if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Math overflow');
 await page.locator('.model-details').screenshot({path:'outputs/equations-mobile.png'});
 await page.locator('.theme-toggle').click();await page.screenshot({path:'outputs/explorer-dark.png',fullPage:true});
 await page.emulateMedia({reducedMotion:'reduce'});await page.reload();if(await page.locator('#timeline').inputValue()!=='0')throw Error('Autoplay');
 const nojs=await browser.newPage({javaScriptEnabled:false});await nojs.goto(url);if(!await nojs.locator('noscript').isVisible())throw Error('Fallback');
 if(errors.length)throw Error(errors.join('\n'));console.log('Explorer modes, topology, timeline, pause, 2D, keyboard, mobile, dark mode and fallback passed.');await browser.close();
})();
