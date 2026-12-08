const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 for(const fallback of [false,true]){
  const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  if(fallback)await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl'?null:original.call(this,t,...a)}});
  await page.goto(process.env.APP_URL||pathToFileURL(path.resolve('index.html')).href);
  assert.equal(await page.evaluate(()=>!!gl),!fallback);
  if(await page.locator('#motion').getAttribute('aria-pressed')==='true')await page.click('#motion');
  for(let i=0;i<6;i++){
   await page.locator('#steps button').nth(i).click();await page.waitForTimeout(250);
   assert.match(await page.locator('#heading').textContent(),new RegExp(`^${i+1}\\.`));
   if(process.env.SHOTS)await page.locator('#viewport').screenshot({path:path.join(process.env.SHOTS,`${fallback?'canvas':'webgl'}-stage-${i+1}.png`)});
  }
  await page.locator('#steps button').nth(3).click();
  // Read rendered pixels inside the projected solar disc: a tree used to cover its centre.
  for(const z of [-8.6,-16,-23,-28,-35,-40]){
   await page.evaluate(z=>{cam.p=[5.4,z>=-10?1.72:Math.min(6,(-z-10)*.36)+1.72,z];cam.yaw=Math.PI;cam.pitch=.08},z);
   await page.waitForTimeout(200);
   const visible=await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>{
    const c=document.getElementById('c'),p=cam.p,dx=-p[0],dy=16-p[1],dz=-59-p[2];
    const depth=dy*Math.sin(cam.pitch)-dz*Math.cos(cam.pitch);
    const xx=-dx/(.66*c.width/c.height*depth),yy=(dy*Math.cos(cam.pitch)+dz*Math.sin(cam.pitch))/(.66*depth);
    const x=Math.round((xx/2+.5)*c.width),y=Math.round((.5-yy/2)*c.height);
    if(gl){const b=new Uint8Array(4);gl.readPixels(x,c.height-1-y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);resolve([...b])}
    else resolve([...c.getContext('2d').getImageData(x,y,1,1).data]);
   })));
   assert(visible[0]>230&&visible[1]>200&&visible[2]>100,`Sun obscured at ${z}: ${visible}`);
  }
  await page.locator('#steps button').nth(0).click();const before=await page.evaluate(()=>cam.yaw);await page.locator('#c').focus();await page.keyboard.press('q');assert.equal(await page.evaluate(()=>cam.yaw),before);
  await page.click('#fire');assert.equal(await page.locator('#fire').getAttribute('aria-pressed'),'false');await page.click('#fire');
  await page.click('#rays');assert.equal(await page.locator('#rays').getAttribute('aria-pressed'),'true');
  for(let i=0;i<5;i++){await page.locator('#visionSteps12 button').nth(i).click();assert.equal(await page.locator('#visionSteps12 button[aria-pressed="true"]').count(),1);if(process.env.SHOTS)await page.locator('#visionPanel12').screenshot({path:path.join(process.env.SHOTS,`vision-${i+1}.png`)})}
  await page.locator('#visionSteps12 button').nth(1).click();assert.equal(await page.locator('#visionSvg12 use').count(),2);
  await page.setViewportSize({width:390,height:844});await page.locator('#steps button').nth(3).click();await page.waitForTimeout(200);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));if(process.env.SHOTS)await page.locator('#viewport').screenshot({path:path.join(process.env.SHOTS,`${fallback?'canvas':'webgl'}-mobile-stage-4.png`)});
  assert.deepEqual(errors,[]);await page.close();console.log(`${fallback?'Canvas':'WebGL'}: six stages, unobscured sun along ascent, controls, five SVGs, mobile passed`);
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
