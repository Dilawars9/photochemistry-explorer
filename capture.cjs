const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({channel: 'chrome', headless: true});
  try {
    const page = await browser.newPage({viewport: {width: 1320, height: 1100}, deviceScaleFactor: 1.5});
    await page.goto(pathToFileURL(path.join(__dirname, 'index.html')).href);
    await page.addStyleTag({content:'.reading-progress{display:none}'});
    await page.locator('[data-mode=triplet]').click();
    await page.locator('#timeline').fill('845');
    await page.evaluate(() => document.fonts.ready);
    await page.locator('.lab-grid').screenshot({path:'docs/images/emission.png'});
    await page.locator('[data-mode=intersection]').click();
    await page.locator('#flat').click();
    for(const topology of ['peaked','sloped','avoided']){
      await page.locator('#topology').selectOption(topology);
      await page.locator('#timeline').fill('500');
      await page.locator('#pes').screenshot({path:'docs/images/'+topology+'.png'});
    }
    await page.goto(pathToFileURL(path.join(__dirname,'lab.html')).href);
    await page.evaluate(()=>document.fonts.ready);
    await page.addStyleTag({content:'.reading-progress{display:none}'});
    await page.getByRole('button',{name:'Anisotropic'}).click();
    await page.locator('#param-probe').fill('0.48');
    await page.locator('.bench').screenshot({path:'docs/images/lab.png'});
    await page.locator('[data-lab=rates]').click();
    await page.locator('.bench').screenshot({path:'docs/images/lifetime.png'});
  } finally { await browser.close(); }
})();
