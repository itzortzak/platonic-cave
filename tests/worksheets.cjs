const {chromium,firefox,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const url=name=>pathToFileURL(path.resolve(name)).href;
(async()=>{
 for(const [name,type] of Object.entries({chromium,firefox,webkit})){
 const browser=await type.launch({headless:true,...(name==='chromium'?{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {})});
 try{const page=await browser.newPage({acceptDownloads:true,viewport:{width:1280,height:800},reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**/*',r=>r.abort());
 await page.goto(url('worksheets.html'));
 assert.equal(await page.locator('.sheet').count(),4);assert.equal(await page.locator('.task textarea').count(),16);assert.equal(await page.locator('.solution:visible').count(),0);
 await page.click('#teacherMode');assert.equal(await page.locator('.solution:visible').count(),16);await page.click('#teacherMode');
 await page.fill('#answer-a-1','Έλεγχος ελληνικής εξαγωγής');const wait=page.waitForEvent('download');await page.click('[data-export=a]');const d=await wait;assert.equal(d.suggestedFilename(),'platonic-cave-worksheets.txt');const txt=await fs.readFile(await d.path(),'utf8');assert.match(txt,/Έλεγχος ελληνικής εξαγωγής/);assert(!txt.includes('Ενδεικτική κατεύθυνση'));assert(!txt.includes('Β. Παιδεία'));
 assert(await page.locator('#exportRubric').isDisabled());for(const [i,v] of ['3','2','1','0'].entries())await page.selectOption('#rating-'+i,v);assert.match(await page.locator('#rubricTotal').textContent(),/6\/12/);await page.fill('#rubricComment','Δοκιμή ανατροφοδότησης');await page.selectOption('#rubricSheet','b');assert(await page.locator('#exportRubric').isDisabled());await page.selectOption('#rubricSheet','a');assert.match(await page.locator('#rubricTotal').textContent(),/6\/12/);assert.equal(await page.locator('#rubricComment').inputValue(),'Δοκιμή ανατροφοδότησης');
 const rd=page.waitForEvent('download');await page.click('#exportRubric');assert.match(await fs.readFile(await (await rd).path(),'utf8'),/6\/12/);
 await page.evaluate(()=>{window.print=()=>{window.dispatchEvent(new Event('beforeprint'))}});await page.click('[data-print=a]');await page.emulateMedia({media:'print'});assert(await page.locator('#worksheet-a').isVisible());assert(await page.locator('#worksheet-b').isHidden());assert.match(await page.locator('#worksheet-a .print-answer').first().textContent(),/Έλεγχος/);assert(await page.locator('#worksheet-a .solution').first().isHidden());await page.emulateMedia({media:'screen'});await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
 for(const width of [320,390,768,1280]){await page.setViewportSize({width,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' worksheet overflow '+width)}
 await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});const violations=await page.evaluate(async()=>{const r=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});return r.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))});assert.deepEqual(violations,[]);
 if(name==='chromium'){await page.goto(url('index.html'));await page.click('#classroomMode');await page.click('#quizStart12');for(let i=0;i<10;i++){await page.locator('#quizChoices12 button').first().click();await page.click('#quizSubmit12')}assert(await page.locator('#quizExportTools').isHidden());await page.click('#classroomReveal');assert(await page.locator('#quizExportTools').isVisible());const qd=page.waitForEvent('download');await page.click('#quizExport12');const report=await fs.readFile(await (await qd).path(),'utf8');assert.equal((report.match(/Ορθή απάντηση:/g)||[]).length,10);assert.match(report,/Επίπεδο: Βασικό/);await page.click('#classroomReveal');assert(await page.locator('#quizExportTools').isHidden())}
 assert.deepEqual(errors,[]);console.log(name+': worksheets, answer export, rubric, print visibility, reflow and axe passed');
 }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
