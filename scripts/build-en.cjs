// Generate English pages from the Greek source and versioned translation maps; retain geometry and answer indices.
const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');
const root=path.resolve(__dirname,'..');for(const [name,locale] of [['index.html','en-main.json'],['museum.html','en-museum.json'],['worksheets.html','en-worksheets.json']]){const dict=JSON.parse(fs.readFileSync(path.join(root,'locales',locale),'utf8'));
const source=fs.readFileSync(path.join(root,name),'utf8');const keys=Object.keys(dict).sort((a,b)=>b.length-a.length);
const escaped=keys.map(k=>k.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&'));const re=new RegExp(escaped.join('|'),'g');
const output=source.replace(re,k=>dict[k]).replace('<html lang="el">','<html lang="en">').replace(/<p class="language-switch"[^>]*>[\s\S]*?<\/p>/,'<p class="language-switch"><a lang="el" hreflang="el" href="../'+name+'">Ελληνικά</a> · Changing language opens a new page; export any responses first.</p>');
for(const [i,s] of [...output.matchAll(/<script>([\s\S]*?)<\/script>/g)].entries())new vm.Script(s[1],{filename:'en/'+name+'-'+i+'.js'});const dest=path.join(root,'en',name);if(process.argv.includes('--check')){if(fs.readFileSync(dest,'utf8')!==output)throw Error('English page is stale: run node scripts/build-en.cjs');console.log('English page is reproducible: '+name)}else{fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,output)}

}
