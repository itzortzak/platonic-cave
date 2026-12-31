const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 for(const fallback of [false,true]){
  const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  if(fallback)await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl'?null:original.call(this,t,...a)}});
  await page.goto(pathToFileURL(path.resolve('index.html')).href);
  assert.equal(await page.locator('#philologyPicker button').count(),18);
  const expected=[[2,1],[0,0],[2,4],[2,2],[2,3],[0,-1],[1,-1],[3,5],[3,6],[4,-1],[4,7],[4,-1],[5,-1],[4,-1],[4,-1],[4,-1],[5,-1],[5,-1]];
  for(let i=0;i<expected.length;i++){
   await page.locator('#philologyPicker button').nth(i).click();
   assert.equal(await page.locator('#philologyPicker button[aria-pressed=true]').count(),1);
   assert.equal(await page.locator('#philologyQuote').getAttribute('lang'),'grc');
   assert.match(await page.locator('#philologyRef').textContent(),/Πολιτεία 5/);
   assert.match(await page.locator('#philologySource').getAttribute('href'),/^https:\/\/www\.greek-language\.gr\//);
   await page.click('#philologyGo');
   assert.deepEqual(await page.evaluate(()=>[stage,textAnchor]),expected[i]);
   assert(await page.locator('#philologySceneStatus').isVisible());
   if(expected[i][1]>=0){await page.waitForFunction(()=>document.querySelector('.label.text-anchor')?.style.display==='block');assert.equal(await page.locator('.label.text-anchor:visible').count(),1)}
   if(i===1){const yaw=await page.evaluate(()=>cam.yaw);await page.keyboard.press('q');assert.equal(await page.evaluate(()=>cam.yaw),yaw)}
  }
  await page.locator('#philologyPicker button').nth(10).click();await page.click('#philologyGo');await page.click('#philologyClear');assert.equal(await page.evaluate(()=>textAnchor),-1);
  await page.locator('#philologyPicker button').nth(3).click();await page.click('#philologyGo');await page.locator('#steps button').nth(0).click();assert.equal(await page.evaluate(()=>textAnchor),-1);
  assert.deepEqual(errors,[]);await page.close();console.log((fallback?'Canvas':'WebGL')+': 18 source entries, eight anchors, locked view and reset passed');
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
