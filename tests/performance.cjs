const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 for(const fallback of [false,true]){
  const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(fallback=>{
   window.renderCounts={static:0,dynamic:0,draw:0,pixels:0};
   const g=WebGLRenderingContext.prototype,bufferData=g.bufferData,drawArrays=g.drawArrays;
   g.bufferData=function(target,data,usage){if(usage===this.STATIC_DRAW)renderCounts.static++;else if(usage===this.DYNAMIC_DRAW)renderCounts.dynamic++;return bufferData.apply(this,arguments)};
   g.drawArrays=function(){renderCounts.draw++;return drawArrays.apply(this,arguments)};
   const c=CanvasRenderingContext2D.prototype,put=c.putImageData;c.putImageData=function(){renderCounts.pixels++;return put.apply(this,arguments)};
   if(fallback){const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl'?null:original.call(this,t,...a)}}
  },fallback);
  await page.goto(pathToFileURL(path.resolve('index.html')).href);
  await page.locator('#viewport').scrollIntoViewIfNeeded();
  const counts=()=>page.evaluate(()=>({...renderCounts}));
  await page.waitForFunction(fallback=>fallback?renderCounts.pixels>0:renderCounts.draw>0,fallback);
  await page.waitForTimeout(300);
  const a=await counts();await page.waitForTimeout(350);const b=await counts();
  if(fallback)assert.equal(b.pixels,a.pixels,'paused Canvas must not redraw an unchanged scene');
  else {assert.equal(a.static,1,'normal geometry uploaded once');assert.equal(b.static,a.static);assert.equal(b.dynamic,a.dynamic,'paused dynamic geometry reused')}
  await page.click('#rays');
  await page.waitForFunction(({fallback,a})=>fallback?renderCounts.pixels>a.pixels:renderCounts.dynamic>a.dynamic,{fallback,a:b});
  await page.click('#overview');
  await page.waitForFunction(({fallback,b})=>fallback?renderCounts.pixels>b.pixels:renderCounts.static===2,{fallback,b});
  await page.click('#free');
  await page.waitForTimeout(350);
  if(!fallback)assert.equal((await counts()).static,2,'return to normal view uses existing GPU buffer');
  await page.click('#motion');
  await page.locator('#viewport').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.locator('#quiz12').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const off=await counts(),clockOff=await page.evaluate(()=>clock);
  await page.waitForTimeout(350);
  assert.deepEqual(await counts(),off,'offscreen renderer must stop drawing');
  assert.equal(await page.evaluate(()=>clock),clockOff,'offscreen animation clock must stop');
  await page.locator('#viewport').scrollIntoViewIfNeeded();
  await page.waitForFunction(({fallback,off})=>fallback?renderCounts.pixels>off.pixels:renderCounts.draw>off.draw,{fallback,off});
  assert.deepEqual(errors,[]);
  console.log((fallback?'Canvas':'WebGL')+': cached geometry, pause and resume verified');
  await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
