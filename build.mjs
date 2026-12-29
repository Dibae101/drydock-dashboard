// Builds the site from src/ and assets/ into dist/. Run: node build.mjs
// No packages to install. The result is plain HTML that opens from any folder.
import {readFileSync as read,writeFileSync as write,readdirSync as list,mkdirSync as make,rmSync as remove,cpSync as copy} from 'node:fs';

import {origin,manifest,url} from './installers.mjs';

// Only versions with a verified public manifest get download links.
const releases=JSON.parse(read('src/releases.json','utf8')),newest=releases[0];
const mb=n=>Math.round(n/1e6)+' MB',day=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
for(const release of releases)if(release.sha256)manifest(release);
const site={version:newest.version,date:day(newest.date),mac:mb(newest.files.mac),intel:mb(newest.files.intel),windows:mb(newest.files.windows),downloads:origin+'/v'+newest.version,here:'https://github.com/Dibae101/drydock-dashboard'};
// {{version}} and the like, and text that only a preview shows: {{#preview}}...{{/preview}}
const flags={preview:newest.preview,ready:!!newest.sha256,pending:!newest.sha256};
const fill=s=>s.replace(/\{\{#(ready|pending|preview)\}\}([\s\S]*?)\{\{\/\1\}\}/g,(_,k,t)=>flags[k]?t:'').replace(/\{\{(\w+)\}\}/g,(all,k)=>site[k]??all);
const groups=['Start here','Deploy','Run','Trust','Project'];
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
// Each chapter uses the captions for its transcript, so the wording stays in sync.
const chapters=[
 [0,'Import Portside'],[26,'Connect a Linux server'],[56,'Build and rehearse'],
 [88,'Release and verify'],[113.3,'Private GitHub access'],[134,'Deploy to AWS']
];
const captions=read('assets/walkthrough.vtt','utf8').trim().split(/\r?\n\r?\n/).slice(1).map(cue=>{
 const [timing,...lines]=cue.split(/\r?\n/);
 const [h,m,s]=timing.split(' ')[0].split(':').map(Number);
 return {start:h*3600+m*60+s,text:esc(lines.join(' '))};
});
const chapterButtons=chapters.map(([start,title])=>{
 const time=Math.floor(start/60)+':'+String(Math.floor(start%60)).padStart(2,'0');
 return `<button type="button" data-seek="${start}"><span>${time}</span> ${title}</button>`;
}).join('\n');
const transcript=chapters.map(([start,title],i)=>{
 const end=chapters[i+1]?.[0]??Infinity;
 const text=captions.filter(c=>c.start>=start&&c.start<end).map(c=>c.text).join(' ');
 return `<p><strong>${title}</strong><br>${text}</p>`;
}).join('\n');
const slug=s=>s.toLowerCase().replace(/<[^>]+>|&\w+;/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const states={works:'Works today',lab:'In development',next:'Planned'};
const chip=k=>`<span class="state" data-state="${k}"><i></i>${states[k]}</span>`;

// Release notes come from GitHub, so they may hold no HTML and only links to the web.
function inline(s,notes){
 const keep=[],hold=h=>'\u0001'+(keep.push(h)-1)+'\u0001';
 s=s.replace(/`([^`]+)`/g,(_,c)=>hold(`<code>${esc(c)}</code>`));
 s=esc(s).replace(/\[\[(works|lab|next)\]\]/g,(_,k)=>hold(chip(k)))
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(_,t,u)=>notes&&!/^https:/.test(u)?t:`<a href="${u.replace(/^(?!https?:)([\w-]+)\.md/,'$1.html')}"${/^https?:/.test(u)?' rel="noopener"':''}>${t}</a>`)
  .replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
 return s.replace(/\u0001(\d+)\u0001/g,(_,i)=>keep[i]);
}
const map=read('src/map.html','utf8').trim();
// The part of Markdown that these pages use.
function markdown(src,notes){
 const out=[],toc=[],text=[],L=src.split('\n');let i=0;
 const say=s=>text.push(s.replace(/\[\[\w+\]\]/g,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/[`*]/g,''));
 const items=(at,re)=>{
  const li=[];
  while(i<L.length){
   const m=L[i].match(/^( *)(?:[-]|\d+\.) (.*)$/);
   if(m&&m[1].length===at&&re.test(L[i])){let body=m[2];i++;
    while(i<L.length&&/^ +\S/.test(L[i])&&L[i].match(/^ */)[0].length>at&&!/^ *(?:-|\d+\.) /.test(L[i])&&!/^ *```/.test(L[i]))body+=' '+L[i++].trim();
    say(body);let inner=inline(body,notes);
    const n=L[i]?.match(/^( +)(-|\d+\.) /);
    if(n&&n[1].length>at)inner+=block(n[1].length);
    li.push('<li>'+inner+'</li>');
    let j=i;while(L[j]==='')j++;
    if(j>i&&L[j]?.match(/^( *)(?:-|\d+\.) /)?.[1].length===at&&re.test(L[j]))i=j;
   }else break;
  }
  return li.join('');
 };
 const block=at=>/^ *\d/.test(L[i])?`<ol>${items(at,/^ *\d/)}</ol>`:`<ul>${items(at,/^ *-/)}</ul>`;
 while(i<L.length){
  const l=L[i];let m;
  if(!l.trim()){i++;continue;}
  if(!notes&&l==='{{map}}'){out.push(map);i++;continue;}
  if(!notes&&l==='{{releases}}'){for(const v of releases){toc.push([2,'v'+v.version,v.version]);say(v.version+'. '+v.notes);}out.push(history());i++;continue;}
  if(m=l.match(/^```(\w*)/)){const b=[];i++;while(i<L.length&&!/^```/.test(L[i]))b.push(L[i++]);i++;
   out.push(`<div class="code"><button type="button" class="copy">Copy</button><pre tabindex="0"><code>${esc(b.join('\n'))}</code></pre></div>`);say(b.join(' '));continue;}
  if(notes&&(m=l.match(/^#+ (.*)/))){out.push(`<h3>${inline(m[1],notes)}</h3>`);i++;continue;}
  if(m=l.match(/^(#{2,3}) (.*)/)){const h=inline(m[2]),id=slug(h),n=m[1].length;toc.push([n,id,h.replace(/<[^>]+>/g,'')]);
   out.push(`<h${n} id="${id}">${h}<a class="anchor" href="#${id}" aria-label="Link to this section">#</a></h${n}>`);say(m[2]+'.');i++;continue;}
  if(!notes&&(m=l.match(/^!\[([^\]]*)\]\(([^)]+)\)(.*)$/))){const [src,dark]=m[2].split('|');
   out.push(figure(src,dark,m[1],m[3].trim(),'../'));i++;continue;}
  if(!notes&&/^\|/.test(l)){const r=[];while(/^\|/.test(L[i]||''))r.push(L[i++].slice(1,-1).split(/(?<!\\)\|/).map(c=>c.trim()));
   const [h,,...b]=r;for(const x of b)say(x.join('. '));
   out.push(`<div class="table" tabindex="0"><table><thead><tr>${h.map(c=>`<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${b.map(x=>`<tr>${x.map((c,k)=>`<td data-l="${esc(h[k])}">${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);continue;}
  if(/^> /.test(l)){const b=[];while(/^>/.test(L[i]||''))b.push(L[i++].replace(/^> ?/,''));say(b.join(' '));out.push(`<aside class="note">${inline(b.join(' '))}</aside>`);continue;}
  if(!notes&&/^<[a-z]/.test(l)){const b=[];while(L[i]?.trim())b.push(L[i++]);out.push(b.join('\n'));continue;}
  if(/^(?:-|\d+\.) /.test(l)){out.push(block(0));continue;}
  const b=[];while(L[i]?.trim()&&!/^(?:#|```|\||> |- |\d+\. |!\[|<[a-z])/.test(L[i]))b.push(L[i++]);
  if(!b.length){if(!notes)throw Error('Cannot read this line: '+l);b.push(L[i++]);}
  say(b.join(' '));out.push('<p>'+inline(b.join(' '),notes)+'</p>');
 }
 return {html:out.join('\n'),toc,text:text.join(' ')};
}
function history(){
 return releases.map((v,n)=>{
  const link=(key,label)=>`<a href="${url(v.version,key)}">${label}</a>${key==='sums'?'':' '+mb(v.files[key])}`;
  const notes=markdown((v.notes||'').replace(/^( *)\* /gm,'$1- ')
   .replace(/\[([^\]]+)\]\(https:\/\/github\.com\/Dibae101\/drydock\/releases\/tag\/desktop-v([\d.]+)\)/g,(_,label,num)=>releases.some(r=>r.version===num)?label+' (version '+num+')':label)
   .replace(/\[([^\]]+)\]\(https:\/\/github\.com\/Dibae101\/drydock\/[^)]+\)/g,'$1'),true).html;
  return `<section class="release"><h2 id="v${v.version}">${v.version}<a class="anchor" href="#v${v.version}" aria-label="Link to this version">#</a></h2>
<p>${day(v.date)}${v.preview?', preview':''}</p>
${v.sha256?'<p>'+[link('mac','Mac, Apple silicon'),link('intel','Mac, Intel'),link('windows','Windows x64'),link('sums','Checksums')].join('<br>')+'</p>':''}
${n&&notes?`<details><summary>What changed in ${v.version}</summary>${notes}</details>`:notes}</section>`;
 }).join('\n');
}
// Width and height keep the page from jumping while a picture loads.
function size(file){
 const b=read('assets/shots/'+file);let at=12;
 while(at<b.length){const k=b.toString('latin1',at,at+4),d=at+8;
  if(k==='VP8 ')return [b.readUInt16LE(d+6)&0x3fff,b.readUInt16LE(d+8)&0x3fff];
  if(k==='VP8X')return [b.readUIntLE(d+4,3)+1,b.readUIntLE(d+7,3)+1];
  if(k==='VP8L'){const n=b.readUInt32LE(d+1);return [(n&0x3fff)+1,(n>>14&0x3fff)+1];}
  at=d+b.readUInt32LE(at+4);at+=at%2;}
 throw Error('No size in '+file);
}
function picture(src,dark,alt,root,extra=''){
 const one=(f,c)=>{const [w,h]=size(f);return `<img${c?` class="${c}"`:''} src="${root}assets/shots/${f}" width="${w}" height="${h}" alt="${esc(alt)}" ${extra||'loading="lazy"'} decoding="async">`;};
 return dark?one(src,'on-light')+one(dark,'on-dark'):one(src);
}
const figure=(src,dark,alt,caption,root)=>`<figure class="shot">${picture(src,dark,alt,root)}${caption?`<figcaption>${inline(caption)}</figcaption>`:''}</figure>`;

const icons={
 play:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4a1 1 0 0 1 1.5-.86l14 8a1 1 0 0 1 0 1.72l-14 8A1 1 0 0 1 6 20z"/></svg>',
 search:'<svg viewBox="0 0 20 20" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="8.5" cy="8.5" r="5.5"/><path d="m13 13 4.5 4.5"/></g></svg>',
 theme:'<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M16.5 12.2A7 7 0 0 1 7.8 3.5a7 7 0 1 0 8.7 8.7Z"/></svg>',
 menu:'<svg viewBox="0 0 20 20" aria-hidden="true"><path stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M3 6h14M3 10h14M3 14h14"/></svg>'};

function page({title,about,body,root,here='',kind}){
 const nav=[['Documentation','docs/index.html','docs'],['Architecture','docs/architecture.html','architecture'],['Tested stacks','docs/stacks.html','stacks'],['Roadmap','docs/roadmap.html','roadmap']];
 const current=nav.some(n=>n[2]===here)?here:kind==='docs'?'docs':'';
 return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(about)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(about)}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#17212b">
<link rel="icon" href="${root}assets/drydock.svg" type="image/svg+xml">
<link rel="preload" href="${root}assets/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}assets/site.css">
<script>try{const t=localStorage.getItem('drydock.theme');if(t)document.documentElement.dataset.theme=t}catch{}</script>
</head>
<body class="${kind}" data-root="${root}">
<a class="skip" href="#main">Skip to the content</a>
<header class="top">
<a class="brand" href="${root}index.html"><img src="${root}assets/drydock.svg" width="34" height="34" alt="">Drydock</a>
<nav aria-label="Main" id="nav">${nav.map(([t,u,k])=>`<a href="${root}${u}"${k===current?' aria-current="page"':''}>${t}</a>`).join('')}</nav>
<div class="tools">
<button type="button" id="search-open" class="search" aria-label="Search documentation" aria-haspopup="dialog">${icons.search}<span>Search</span><kbd>/</kbd></button>
<button type="button" id="theme" class="icon" aria-label="Switch between light and dark">${icons.theme}</button>
<a class="watch" href="${root}assets/walkthrough.mp4" aria-label="Watch the three-minute Drydock deployment guide">${icons.play}<span>Watch demo</span></a>
<button type="button" id="menu" class="icon" aria-label="Menu" aria-expanded="false" aria-controls="nav">${icons.menu}</button>
</div>
</header>
${body}
<footer class="foot">
<div class="foot-in">
<div class="foot-brand"><img src="${root}assets/drydock.svg" width="44" height="44" alt=""><p>Drydock ${site.version}, ${site.date}${newest.preview?'<br>This is a preview. Do not use it for production systems yet.':''}</p></div>
<nav aria-label="Documentation"><h2>Documentation</h2><a href="${root}docs/install.html">Install</a><a href="${root}docs/quickstart.html">First release</a><a href="${root}docs/architecture.html">Architecture</a><a href="${root}docs/security.html">Secrets and models</a></nav>
<nav aria-label="Project"><h2>Project</h2><a href="${root}index.html#download">Downloads</a><a href="${root}docs/releases.html">Releases</a><a href="${site.here}/issues">Report a website issue</a><a href="${root}docs/contributing.html">Contribute to the site</a></nav>
<nav aria-label="Status"><h2>Status</h2><a href="${root}docs/roadmap.html">What works, what is next</a><a href="${root}docs/stacks.html">Tested stacks</a><a href="${root}docs/limits.html">Limits</a></nav>
</div>
</footer>
<dialog id="search" aria-label="Search the documentation"><form method="dialog"><input id="search-text" type="search" aria-label="Search the documentation" placeholder="Search the documentation" autocomplete="off" aria-controls="search-list"><button class="icon" aria-label="Close">Esc</button></form><ol id="search-list"></ol></dialog>
<dialog id="demo" aria-labelledby="demo-title">
<form method="dialog"><b id="demo-title">Deploy Portside with Drydock · 3:00</b><button class="icon" aria-label="Close video">×</button></form>
<video controls playsinline preload="none" width="1440" height="810" src="${root}assets/walkthrough.mp4" aria-label="Deploy Portside to Linux and AWS with Drydock">
<track kind="captions" srclang="en" label="English" src="${root}assets/walkthrough.vtt">
</video>
<div class="chapters" role="group" aria-label="Jump to a chapter">
${chapterButtons}
</div>
<details><summary>Transcript and demo files</summary>
<p>Follow along with the <a href="${root}assets/portside.zip" download>Linux project</a> or <a href="${root}assets/portside-aws.zip" download>AWS project</a>. The AWS template serves a fixed copy of the timetable at a public URL. AWS usage can incur charges. Remove the demo resources when you finish.</p>
${transcript}
</details>
</dialog>
<script src="${root}assets/search.js" defer></script>
<script src="${root}assets/site.js" defer></script>
</body>
</html>
`;}

// Documentation
const docs=list('src/docs').filter(f=>f.endsWith('.md')).map(f=>{
 // Normalize Windows checkouts before parsing both the header and the Markdown body.
 const source=read('src/docs/'+f,'utf8').replace(/\r\n?/g,'\n');
 const m=source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
 if(!m)throw Error('Missing or malformed front matter in src/docs/'+f);
 const d=Object.fromEntries(m[1].split('\n').map(l=>[l.slice(0,l.indexOf(':')),l.slice(l.indexOf(':')+1).trim()]));
 return {...d,name:f.replace('.md',''),order:Number(d.order),body:fill(m[2])};
}).sort((a,b)=>groups.indexOf(a.group)-groups.indexOf(b.group)||a.order-b.order);
for(const d of docs)if(!groups.includes(d.group))throw Error('Unknown group in '+d.name);
const names=new Set(docs.map(d=>d.name));
remove('dist',{recursive:true,force:true});make('dist/docs',{recursive:true});
copy('assets','dist/assets',{recursive:true});copy('src/_headers','dist/_headers');
const index=[];
docs.forEach((d,n)=>{
 for(const [,u] of d.body.matchAll(/\]\(([\w-]+)\.md/g))if(!names.has(u))throw Error(d.name+' links to a missing page: '+u);
 const {html,toc,text}=markdown(d.body);
 index.push({t:d.title,u:d.name+'.html',g:d.group,h:toc.map(([,id,t])=>[id,t]),s:d.summary,x:text});
 const side=groups.map(g=>`<h2>${g}</h2><ul>${docs.filter(x=>x.group===g).map(x=>`<li><a href="${x.name}.html"${x===d?' aria-current="page"':''}>${x.nav||x.title}</a></li>`).join('')}</ul>`).join('');
 const step=(x,w)=>x?`<a class="${w}" href="${x.name}.html"><small>${w==='prev'?'Before this':'Next'}</small>${x.nav||x.title}</a>`:'<span></span>';
 write('dist/docs/'+d.name+'.html',page({title:(d.name==='index'?'Drydock documentation':d.title+' · Drydock'),about:d.summary,root:'../',here:d.name,kind:'docs',body:`<div class="docs-in${d.wide?' broad':''}">
<aside class="side"><details open><summary>All pages</summary><nav aria-label="Documentation pages">${side}</nav></details></aside>
<main id="main"><article><p class="where">${d.group}</p><h1>${esc(d.title)}</h1><p class="lead">${inline(d.summary)}</p>
${html}
</article><nav class="steps" aria-label="More pages">${step(docs[n-1],'prev')}${step(docs[n+1],'next')}</nav><p class="edit"><a href="${site.here}/edit/main/src/docs/${d.name}.md">Edit this page on GitHub</a></p></main>
<aside class="toc"><nav aria-label="On this page"><h2>On this page</h2>${toc.map(([l,id,t])=>`<a class="l${l}" href="#${id}">${t}</a>`).join('')}</nav></aside>
</div>`}));
});
// Which commit is online. Cloudflare and GitHub set these while they build.
write('dist/version.txt',(process.env.WORKERS_CI_COMMIT_SHA||process.env.CF_PAGES_COMMIT_SHA||process.env.GITHUB_SHA||'built here')+'\n');
write('dist/assets/search.js','window.DRYDOCK_SEARCH='+JSON.stringify(index)+';\n');

// Home page
const home=fill(read('src/home.html','utf8')).replace('{{map}}',map).replace(/\{\{state (\w+)\}\}/g,(_,k)=>chip(k))
 .replace(/\{\{shot ([\w.-]+)(?:\|([\w.-]+))?(!)? "([^"]*)"\}\}/g,(_,a,b,now,alt)=>picture(a,b,alt,'',now?'fetchpriority="high"':''))
 .replace(/\{\{marks ([^}]+)\}\}/g,(_,s)=>s.split(',').map(x=>{const [f,t]=x.trim().split('=');return `<li><img src="assets/marks/${f}.svg" width="28" height="28" alt="" loading="lazy">${t}</li>`;}).join(''));
if(/\{\{/.test(home))throw Error('Something was not filled in: '+home.match(/\{\{.{0,60}/)[0]);
write('dist/index.html',page({title:'Drydock: deploy to your own server or cloud from a chat',about:'A desktop app for Mac and Windows that builds, tests and releases your app to your own Linux server or AWS account. It shows you every script first, and you approve what runs.',root:'',kind:'home',body:home}));
write('dist/404.html',page({title:'Page not found · Drydock',about:'This page does not exist.',root:'/',kind:'home',body:'<main id="main" class="lost"><h1>This page does not exist</h1><p>The address may be old or mistyped. <a href="/docs/index.html">Open the documentation</a></p></main>'}));
console.log(docs.length+' documentation pages and the home page, Drydock '+site.version);
