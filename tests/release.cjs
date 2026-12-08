const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');const assert=require('node:assert/strict');
const version=fs.readFileSync('CITATION.cff','utf8').match(/^version: "([^"]+)"/m)?.[1];
assert.equal(version,'1.5.0');
const files=['index.html','museum.html','worksheets.html','en/index.html','en/museum.html','en/worksheets.html'];
const html=Object.fromEntries(files.map(p=>[p,fs.readFileSync(p,'utf8')]));
for(const [p,c] of Object.entries(html)){
 assert(!c.includes('1.5.0-dev.9'),p+' stale development version');
 assert(c.includes('<html lang="'+(p.startsWith('en/')?'en':'el')+'">'));
 for(const [i,s] of [...c.matchAll(/<script>([\s\S]*?)<\/script>/g)].entries())new vm.Script(s[1],{filename:p+'-'+i});
 for(const m of c.split('<script>')[0].matchAll(/\b(?:href|src)="([^"]+)"/g)){
  const href=m[1];if(/^(https?:|data:|mailto:|\/\/)/.test(href))continue;
  const [base,frag]=href.split('#');const target=base?path.posix.normalize(path.posix.join(path.posix.dirname(p),base)):p;
  assert(fs.existsSync(target),p+' broken local path: '+href);
  if(frag&&html[target])assert(html[target].includes('id="'+frag+'"'),p+' broken local fragment: '+href);
 }
}
for(const p of ['index.html','en/index.html','worksheets.html','en/worksheets.html'])assert(html[p].includes('v'+version)||html[p].includes('Version '+version));
assert(!/^doi:/m.test(fs.readFileSync('CITATION.cff','utf8')),'Do not misattribute archived DOI');
console.log('Release metadata, syntax and local links across all six pages passed');
