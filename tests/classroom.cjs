const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve('index.html')).href);
  await page.click('#classroomMode');
  assert.equal(await page.locator('#classroomMode').getAttribute('aria-pressed'),'true');
  await page.selectOption('#classroomText','large');assert(await page.locator('body').evaluate(el=>el.classList.contains('large-text')));
  await page.locator('#options button').first().click();
  assert.equal(await page.locator('#options .correct,#options .wrong').count(),0);
  assert(await page.locator('#score').isHidden());
  await page.click('#classroomReveal');assert.equal(await page.locator('#options .correct').count(),1);
  await page.click('#classroomReveal');assert.equal(await page.locator('#options .correct').count(),0);
  assert(await page.locator('#lokiCards12 details').first().isHidden());
  await page.click('#quizStart12');
  for(let i=0;i<10;i++){await page.locator('#quizChoices12 button').first().click();await page.click('#quizSubmit12')}
  assert(await page.locator('#teacherReviewStatus').isVisible());assert(await page.locator('#quizReview12').isHidden());
  await page.click('#classroomReveal');assert(await page.locator('#quizReview12').isVisible());assert.equal(await page.locator('#quizReview12 li').count(),10);
  await page.click('#classroomMode');assert(await page.locator('#quizReview12').isVisible());assert(await page.locator('#classroomReveal').isHidden());
  await page.selectOption('#tourDuration12','15');
  await page.clock.install();
  await page.click('#tour12');
  await page.clock.fastForward(5000);
  await page.click('#stop12');
  assert.match(await page.locator('#stop12').textContent(),/Συνέχιση/);
  await page.clock.fastForward(20000);
  assert.match(await page.locator('#heading').textContent(),/^1\./);
  await page.click('#stop12');
  await page.clock.fastForward(11000);
  assert.match(await page.locator('#heading').textContent(),/^2\./);
  await page.click('#endTour12');assert(await page.locator('#tour12').isEnabled());
  await page.click('#classroomMode');
  for(const width of [320,768,1280]){await page.setViewportSize({width,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Classroom overflow '+width)}
  assert.deepEqual(errors,[]);
  console.log('Classroom: presentation, answer concealment, quiz review and timed pause/resume passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
