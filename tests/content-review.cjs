const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const h=fs.readFileSync('index.html','utf8');
const block=(a,b)=>h.slice(h.indexOf(a),h.indexOf(b,h.indexOf(a)));
const data=vm.runInNewContext(block('const stages=[','const translations=')+'\n'+block('const extra=[','function shuffle(')+'\n'+block('const philologyPassages=','const philologySourceDefault=')+'\n({levels:{basic:[...stages,...extra],middle,advanced},passages:philologyPassages})');
const ledger=JSON.parse(fs.readFileSync('assessment-review.json'));
let rows=[];
for(const [level,qs] of Object.entries(data.levels)){
 assert.equal(qs.length,10);
 qs.forEach((q,i)=>{
  assert.equal(q.opts.length,3);assert.equal(new Set(q.opts).size,3);
  assert(Number.isInteger(q.ans)&&q.ans>=0&&q.ans<3);assert(q.fb.trim());
  rows.push({id:level+'-'+(i+1),question:q.ask,options:q.opts,answer:q.opts[q.ans],feedback:q.fb});
 });
}
assert.equal(new Set(rows.map(r=>r.question)).size,30);
assert.deepEqual(JSON.parse(JSON.stringify(rows)),ledger.questions.map(({source,review,...r})=>r));
assert.equal(data.passages.length,18);
assert(data.passages.every(p=>p.q&&p.ref&&p.source.startsWith('https://www.greek-language.gr/')));
assert.equal(new Set(data.passages.map(p=>p.q)).size,18);
assert.deepEqual(JSON.parse(JSON.stringify(data.passages.map(p=>({q:p.q,ref:p.ref,source:p.source})))),ledger.passages);
for(const [k,id] of ['a','b','c','d'].flatMap(s=>[1,2,3,4].map(i=>[s,i])))assert(fs.readFileSync('worksheets.html','utf8').includes('id="answer-'+k+'-'+id+'"'));
assert.equal(ledger.worksheets.length,16);assert.equal(ledger.museum.length,11);
console.log('Content review manifest: 30 answer keys, 18 primary excerpts, 16 worksheet IDs and 11 catalogue decisions PASS');
