const {chromium,firefox,webkit}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const url=p=>pathToFileURL(path.resolve(p)).href;
const fs=require('node:fs');
const vm=require('node:vm');
function block(text,start,end){const a=text.indexOf(start),b=text.indexOf(end,a);assert(a>=0&&b>a,'Missing source block: '+start);return text.slice(a,b)}
function invariants(file){
 const html=fs.readFileSync(file,'utf8');
 const stageCode=block(html,'const stages=[','const translations=');
 const quizCode=block(html,'const extra=[','function shuffle(');
 const passageCode=block(html,'const philologyPassages=','const philologySourceDefault=');
 const data=vm.runInNewContext(stageCode+'\n'+quizCode+'\n'+passageCode+'\n'+
 '({stage:stages.map(s=>({q:s.q,ans:s.ans,optionCount:s.opts.length,pos:s.pos,yaw:s.yaw,pitch:s.pitch,locked:!!s.locked,overview:!!s.overview})),levels:[[...stages,...extra],middle,advanced].map(a=>a.map(q=>({ans:q.ans,optionCount:q.opts.length}))),passages:philologyPassages.map(p=>({q:p.q,ref:p.ref,stage:p.stage,anchor:p.anchor,source:p.source||null,vision:!!p.vision,echo:!!p.echo,overview:!!p.overview}))})');
 return JSON.parse(JSON.stringify(data))
}
const greek=invariants('index.html'),english=invariants('en/index.html');
assert.deepEqual(english,greek,'Translated edition must retain textual, geometry and answer invariants');
assert.deepEqual(greek.levels.map(a=>a.length),[10,10,10]);assert.equal(greek.passages.length,13);
assert.equal(block(fs.readFileSync('index.html','utf8'),'function world(ov)','let staticCache='),block(fs.readFileSync('en/index.html','utf8'),'function world(ov)','let staticCache='),'World and dynamic geometry must be identical');
console.log('All 30 answer indices, 13 primary passages and six viewpoints match; renderer geometry unchanged');

(async()=>{for(const [name,type] of Object.entries({chromium,firefox,webkit})){const browser=await type.launch({headless:true,...(name==='chromium'?{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {})});try{
const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**/*',r=>r.abort());
await page.goto(url('index.html'));const source=await page.evaluate(()=>stages.map(s=>({q:s.q,ans:s.ans,pos:s.pos,yaw:s.yaw,pitch:s.pitch})));
await page.locator('.language-switch a').click();assert.equal(await page.locator('html').getAttribute('lang'),'en');assert.match(await page.locator('#heading').textContent(),/Seeing only shadows/);assert.deepEqual(await page.evaluate(()=>stages.map(s=>({q:s.q,ans:s.ans,pos:s.pos,yaw:s.yaw,pitch:s.pitch}))),source);
assert.equal(await page.locator('#quote').getAttribute('lang'),'grc');await page.locator('#steps button').nth(4).click();assert.match(await page.locator('#heading').textContent(),/Turning the soul/);
await page.locator('#philologyPicker button').nth(10).click();assert.match(await page.locator('#philologyTitle').textContent(),/Sun/);
await page.click('#quizStart12');for(let i=0;i<10;i++){await page.locator('#quizChoices12 button').first().click();await page.click('#quizSubmit12')}assert.equal(await page.locator('#quizReview12 li').count(),10);assert.match(await page.locator('#quizScore12').textContent(),/Correct answers:/);
for(const p of ['en/index.html','en/museum.html','en/worksheets.html']){await page.goto(url(p));for(const width of [320,768,1280]){await page.setViewportSize({width,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' overflow '+p+' '+width)}await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});const violations=await page.evaluate(async()=>{const r=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});return r.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))});console.log(name+' '+p+' axe findings '+JSON.stringify(violations));assert.deepEqual(violations,[],name+' '+p+' accessibility findings')}
await page.goto(url('en/museum.html'));assert.equal(await page.locator('.exhibit:visible').count(),11);await page.selectOption('#mediumFilter','film');assert.equal(await page.locator('.exhibit:visible').count(),2);await page.click('#reset');await page.check('#citron .pick');await page.check('#kelley .pick');assert.equal(await page.locator('#compareGrid > div').count(),2);assert.match(await page.locator('#compareStatus').textContent(),/exhibits selected/);await page.goto(url('en/worksheets.html'));assert.equal(await page.locator('.task textarea').count(),16);await page.click('#teacherMode');assert.equal(await page.locator('.solution:visible').count(),16);await page.click('#teacherMode');await page.fill('#answer-a-1','English test');for(const [i,v] of ['3','2','1','0'].entries())await page.selectOption('#rating-'+i,v);assert.match(await page.locator('#rubricTotal').textContent(),/Indicative score: 6\/12/);
assert.deepEqual(errors,[]);console.log(name+': language navigation, stage and quiz parity, English interactive museum, worksheets and responsive layout passed');
}finally{await browser.close()}}})().catch(e=>{console.error(e);process.exit(1)});
