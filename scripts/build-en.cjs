// English main application is generated from the Greek source, preserving all executable geometry and answer indices.
const fs=require('node:fs');const path=require('node:path');
const root=path.resolve(__dirname,'..');const dict=JSON.parse(fs.readFileSync(path.join(root,'locales/en-main.json'),'utf8'));
const source=fs.readFileSync(path.join(root,'index.html'),'utf8');const keys=Object.keys(dict).sort((a,b)=>b.length-a.length);
const escaped=keys.map(k=>k.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&'));const re=new RegExp(escaped.join('|'),'g');
const output=source.replace(re,k=>dict[k]).replace('<html lang="el">','<html lang="en">').replace(/<p class="language-switch"[^>]*>[\s\S]*?<\/p>/,'<p class="language-switch"><a lang="el" hreflang="el" href="../index.html">Ελληνικά</a> · Changing language opens a new page; export any responses first.</p>');
const dest=path.join(root,'en/index.html');if(process.argv.includes('--check')){if(fs.readFileSync(dest,'utf8')!==output)throw Error('English main page is stale: run node scripts/build-en.cjs');console.log('English main page is reproducible')}else{fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,output)}
