const {chromium,firefox,webkit}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const axePath=require.resolve('axe-core/axe.min.js');
const url=name=>pathToFileURL(path.resolve(name)).href;
(async()=>{
 for(const [name,type] of Object.entries({chromium,firefox,webkit})){
  const browser=await type.launch({headless:true,...(name==='chromium'?{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {})});
  try{
   const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce',hasTouch:true});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('https://**/*',r=>r.abort());
   const scan=async label=>{
    await page.addScriptTag({path:axePath});
    const result=await page.evaluate(()=>axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}));
    const violations=result.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}));
    console.log(name+' '+label+' axe violations: '+JSON.stringify(violations));
    assert.deepEqual(violations,[],label+' automated WCAG findings');
   };
   const reflow=async label=>{for(const width of [320,390,768,1280]){await page.setViewportSize({width,height:844});const overflow=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('body *')].filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.right>innerWidth+1}).slice(0,12).map(el=>el.tagName+'#'+el.id+'.'+(typeof el.className==='string'?el.className:''))}));assert(overflow.scrollWidth<=overflow.width+1,name+' '+label+' overflow at '+width+' '+JSON.stringify(overflow))}};
   await page.goto(url('index.html'));await reflow('cave');
   await page.setViewportSize({width:390,height:844});await page.locator('#steps button').nth(3).click();
   await page.click('#free');
   assert(await page.locator('[data-turn="right"]').isVisible());
   const yaw=await page.evaluate(()=>cam.yaw);await page.locator('[data-turn="right"]').tap();assert(await page.evaluate(()=>cam.yaw)>yaw);
   const p=await page.evaluate(()=>[cam.p[0],cam.p[2]]);await page.locator('[data-key="w"]').focus();await page.keyboard.press('Enter');assert.notDeepEqual(await page.evaluate(()=>[cam.p[0],cam.p[2]]),p);
   const box=await page.locator('[data-turn="right"]').boundingBox();assert(box.width>=44&&box.height>=44);
   await page.locator('#options button').first().focus();await page.keyboard.press('Enter');assert(await page.locator('#options button').first().evaluate(el=>el===document.activeElement));
   await page.click('#quizStart12');assert(await page.locator('#quizQuestion12').evaluate(el=>el===document.activeElement));
   await page.locator('#quizChoices12 button').first().click();await page.click('#quizSubmit12');assert(await page.locator('#quizQuestion12').evaluate(el=>el===document.activeElement));
   await scan('cave');
   await page.goto(url('museum.html'));await reflow('museum');await page.setViewportSize({width:390,height:844});
   await page.fill('#search','motherwell');assert.equal(await page.locator('.exhibit:visible').count(),1);await page.click('#reset');
   await page.check('#saenredam .pick');await page.check('#gillray .pick');assert.equal(await page.locator('#compareGrid > div').count(),2);await page.click('#clearCompare');
   await page.waitForFunction(()=>[...document.querySelectorAll('figure img')].filter(i=>i.complete&&!i.naturalWidth).every(i=>i.hidden&&i.closest('a').hidden));
   await scan('museum');
   assert.deepEqual(errors,[]);
   console.log(name+': mobile/tablet/desktop, keyboard, touch, assessment and museum passed');
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
