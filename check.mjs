// Checks the finished site in dist/. Run: node build.mjs && node check.mjs
// --online checks the public upstream before deployment. --live checks the Worker too.
import {names,url,upstream,publicSums} from './installers.mjs';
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
const {version,files,sha256}=JSON.parse(read('src/releases.json','utf8'))[0];
for(const [page,html] of Object.entries(text)){
 if(/href="https:\/\/github\.com\/Dibae101\/drydock(?:["/#?]|\.git)/i.test(html))bad.push(page+': private GitHub link');
 if(!html.includes('assets/walkthrough.mp4'))bad.push(page+': missing walkthrough');
 if(!/<track kind="captions"[^>]+walkthrough\.vtt"/.test(html))bad.push(page+': missing walkthrough captions');
}
for(const page of ['index.html','docs/install.html','docs/releases.html']){
 for(const key of Object.keys(names(version))){
  const has=text[page].includes('href="'+url(version,key)+'"');
  if(has!==!!sha256)bad.push(page+': unexpected download state for '+key);
 }
}
if(process.argv.includes('--online')||process.argv.includes('--live')){
 const live=process.argv.includes('--live');
 if(!sha256&&live)bad.push('No publicly verified release yet.');
 if(sha256)await Promise.all(Object.keys(names(version)).map(async k=>{
  const link=live?url(version,k):upstream(version,k);
  const r=await fetch(link,{method:k==='sums'?'GET':'HEAD',redirect:live?'error':'follow',signal:AbortSignal.timeout(30000)});
  if(r.status!==200)bad.push(link+' answered '+r.status);
  else if(k==='sums'?await r.text()!==publicSums(version,sha256):Number(r.headers.get('content-length'))!==files[k])
   bad.push(link+' does not match the verified release');
  if(live&&!/^attachment/i.test(r.headers.get('content-disposition')||''))bad.push(link+' is not a direct download');
 }));
}
if(bad.length){console.error(bad.join('\n'));process.exit(1);}
console.log(`${pages.length} pages and ${links} links are fine. The site shows Drydock ${version}.`);
