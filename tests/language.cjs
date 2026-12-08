const {chromium,firefox,webkit}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const url=p=>pathToFileURL(path.resolve(p)).href;
(async()=>{for(const [name,type] of Object.entries({chromium,firefox,webkit})){const browser=await type.launch({headless:true,...(name==='chromium'?{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {})});try{
const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**/*',r=>r.abort());
await page.goto(url('index.html'));const source=await page.evaluate(()=>stages.map(s=>({q:s.q,ans:s.ans,pos:s.pos,yaw:s.yaw,pitch:s.pitch})));
await page.locator('.language-switch a').click();assert.equal(await page.locator('html').getAttribute('lang'),'en');assert.match(await page.locator('#heading').textContent(),/Seeing only shadows/);assert.deepEqual(await page.evaluate(()=>stages.map(s=>({q:s.q,ans:s.ans,pos:s.pos,yaw:s.yaw,pitch:s.pitch}))),source);
assert.equal(await page.locator('#quote').getAttribute('lang'),'grc');await page.locator('#steps button').nth(4).click();assert.match(await page.locator('#heading').textContent(),/Turning the soul/);
await page.locator('#philologyPicker button').nth(10).click();assert.match(await page.locator('#philologyTitle').textContent(),/Sun/);
await page.click('#quizStart12');for(let i=0;i<10;i++){await page.locator('#quizChoices12 button').first().click();await page.click('#quizSubmit12')}assert.equal(await page.locator('#quizReview12 li').count(),10);assert.match(await page.locator('#quizScore12').textContent(),/Correct answers:/);
for(const p of ['en/index.html','en/museum.html','en/worksheets.html']){await page.goto(url(p));for(const width of [320,768,1280]){await page.setViewportSize({width,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' overflow '+p+' '+width)}}
await page.goto(url('en/museum.html'));assert.equal(await page.locator('.exhibit:visible').count(),11);await page.selectOption('#mediumFilter','film');assert.equal(await page.locator('.exhibit:visible').count(),2);await page.click('#reset');await page.check('#citron .pick');await page.check('#kelley .pick');assert.equal(await page.locator('#compareGrid > div').count(),2);assert.match(await page.locator('#compareStatus').textContent(),/exhibits selected/);await page.goto(url('en/worksheets.html'));assert.equal(await page.locator('main section ol li').count(),16);
assert.deepEqual(errors,[]);console.log(name+': language navigation, stage and quiz parity, English guides and responsive layout passed');
}finally{await browser.close()}}})().catch(e=>{console.error(e);process.exit(1)});
