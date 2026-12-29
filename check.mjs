// Checks the finished site in dist/. Run: node build.mjs && node check.mjs
// With --online it also asks GitHub whether the downloads of the newest version exist.
import {readFileSync as read,existsSync as exists,readdirSync as list} from 'node:fs';
import {posix as path} from 'node:path';

const bad=[],pages=list('dist',{recursive:true}).map(f=>f.replaceAll('\\','/')).filter(f=>f.endsWith('.html'));
const text=Object.fromEntries(pages.map(p=>[p,read('dist/'+p,'utf8')]));
const ids=Object.fromEntries(pages.map(p=>[p,[...text[p].matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])]));
let links=0;
for(const p of pages){
 const twice=ids[p].filter((x,i)=>ids[p].indexOf(x)!==i);
 if(twice.length)bad.push(`${p}: the id ${twice[0]} is used twice`);
 // Release notes may hold such text, because people write about templates in them.
 if(p!=='docs/releases.html'&&/\{\{[#/\w]|\[\[(?:works|lab|next)\]\]/.test(text[p]))bad.push(`${p}: a placeholder was not filled in`);
 for(const m of text[p].matchAll(/<img\b[^>]*>/g))if(!/\balt="/.test(m[0]))bad.push(`${p}: a picture has no description`);
 for(const m of text[p].matchAll(/\b(?:href|src)="([^"]*)"/g)){
  const url=m[1].replaceAll('&amp;','&');links++;
  if(/^https:\/\//.test(url))continue;
  if(/^[a-z]+:/i.test(url)){bad.push(`${p}: ${url} is not a safe link`);continue;}
  const [to,anchor]=url.split('#'),target=!to?p:to.startsWith('/')?to.slice(1):path.join(path.dirname(p),to);
  if(!exists('dist/'+target))bad.push(`${p}: ${url} does not exist`);
  else if(anchor&&!ids[target]?.includes(anchor))bad.push(`${p}: ${url} has no such section`);
 }
}
const {version}=JSON.parse(read('src/releases.json','utf8'))[0];
const downloads=[...new Set([...text['index.html'].matchAll(/href="([^"]+\/releases\/download\/[^"]+)"/g)].map(m=>m[1]))];
const release='https://github.com/Dibae101/drydock/releases/download/desktop-v'+version+'/';
for(const name of [`Drydock-mac-arm64-${version}.dmg`,`Drydock-mac-x64-${version}.dmg`,`Drydock-win-x64-${version}.exe`,'SHA256SUMS.txt']){
 if(!downloads.includes(release+name))bad.push('index.html: missing download for '+name);
}
if(downloads.length!==4)bad.push('index.html: expected three installers and their checksum file');
if(process.argv.includes('--online'))await Promise.all(downloads.map(async u=>{
 const r=await fetch(u,{method:'HEAD',signal:AbortSignal.timeout(30000)}).catch(e=>({status:e.message}));
 if(r.status!==200)bad.push(`${u} answered ${r.status}`);
}));
if(bad.length){console.error(bad.join('\n'));process.exit(1);}
console.log(`${pages.length} pages and ${links} links are fine. The site shows Drydock ${version}.`);
