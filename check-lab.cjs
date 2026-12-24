const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const path=require('node:path');
const M=require('./assets/models.js');
const near=(a,b)=>assert(Math.abs(a-b)<1e-9);
for(const heading of [0,30,90,180,245]){
  const p={...M.ci,a:.6,b:1.4,tilt:.8,heading};
  let min=Infinity;
  for(let angle=0;angle<360;angle++){
    const [x,y]=M.cut({...p,angle},.001);
    min=Math.min(min,M.cone(p,1,x,y)-p.origin);
    near(M.cone(p,1,x,y)-M.cone(p,0,x,y),2*Math.hypot(p.a*x,p.b*y));
  }
  assert.equal(min<0,M.classify(p).rho>1);
}
near(M.kinetics(M.rates).tau,5);
near(M.kinetics(M.rates).population,Math.exp(-1));
near(M.kinetics({...M.rates,kr:3}).tau,M.kinetics({...M.rates,kic:2.6}).tau);
near(M.well(M.wells,1,-1,0),4.134);
near(M.well(M.wells,0,.8,0),1.134);
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {
    const page=await browser.newPage();
    require('node:fs').mkdirSync('outputs',{recursive:true}); const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.on('requestfailed',req=>errors.push(req.url()));
    for(const width of [1440,390,320,768,960]){
      await page.setViewportSize({width,height:1050});
      await page.goto(pathToFileURL(path.resolve('index.html')).href);
      await page.evaluate(()=>document.fonts.ready);
      await page.locator('nav a[href="lab.html"]').click();
      await page.evaluate(()=>document.fonts.ready);
      assert.deepEqual(errors,[]);
      for(const [name,preset,expected] of [['ci','Sloped','Sloped CI'],['wells','Same geometry','0.000'],['rates','Faster emission','75.0%']]){
        await page.locator('[data-lab='+name+']').click();
        await page.getByRole('button',{name:preset,exact:true}).click();
        assert.ok((await page.locator('.plots').innerText()).includes(expected));
        if(width===1440||width===390)
          await page.screenshot({path:'outputs/'+name+'-lab-'+width+'.png'});
        if(name==='ci'){
          await page.locator('#param-tilt').fill('1');
          assert.equal(await page.locator('#classification').innerText(),'Critical tilt');
          await page.locator('#param-delta').fill('0.35');
          assert.equal(await page.locator('#classification').innerText(),'Gapped');
          await page.locator('#param-angle').fill('90');
          await page.locator('#param-probe').fill('1.25');
          await page.locator('#mesh canvas').press('ArrowLeft');
        }
        await page.locator('#reset').click();
        assert.equal(await page.locator('.katex-error').count(),0);
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,width+' '+name);
      }
      await page.locator('.theme-toggle').click();
      await page.locator('.theme-toggle').click();
    }
    assert.deepEqual(errors,[]);
    console.log('PASS: lab models, classification, presets, mobile layouts, equations and resources.');
  } finally {await browser.close();}
})();
