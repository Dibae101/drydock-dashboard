'use strict';
{
const $=(s,b=document)=>b.querySelector(s),$$=(s,b=document)=>[...b.querySelectorAll(s)];
const root=document.documentElement,base=document.body.dataset.root;

// Light and dark. Without a choice the page follows the system.
$('#theme').addEventListener('click',()=>{
 const dark=root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
 root.dataset.theme=dark?'light':'dark';
 try{localStorage.setItem('drydock.theme',root.dataset.theme);}catch{}
});
const menu=$('#menu');
function setMenu(open){
 document.body.classList.toggle('menu',open);
 menu.setAttribute('aria-expanded',String(open));
}
menu.addEventListener('click',()=>setMenu(!document.body.classList.contains('menu')));
document.addEventListener('click',e=>{
 if(document.body.classList.contains('menu')&&!menu.contains(e.target))setMenu(false);
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&document.body.classList.contains('menu')){
  setMenu(false);
  menu.focus();
 }
});

// The link also plays the MP4 directly if JavaScript is disabled.
const demo=$('#demo'),video=$('video',demo);
$('.watch').addEventListener('click',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
 e.preventDefault();
 setMenu(false);
 demo.showModal();
 video.play().catch(()=>{}); // The native play button remains available.
});
demo.addEventListener('click',e=>{if(e.target===demo)demo.close();});
demo.addEventListener('close',()=>video.pause());
for(const chapter of $$('[data-seek]',demo))chapter.addEventListener('click',()=>{
 video.currentTime=Number(chapter.dataset.seek);
 video.play().catch(()=>{});
 video.focus({preventScroll:true});
 demo.scrollTop=0;
});

// Copy buttons
for(const b of $$('.copy'))b.addEventListener('click',async()=>{
 const code=$('code',b.parentElement);
 try{await navigator.clipboard.writeText(code.textContent);b.textContent='Copied';}
 catch{getSelection().selectAllChildren(code);b.textContent='Press ⌘C or Ctrl+C';}
 setTimeout(()=>{b.textContent='Copy';},1800);
});

// Status examples and tour panels share one screenshot viewer.
const viewer=$('.viewer');
function addZoom(panel,title){
 const expand=document.createElement('button');
 expand.type='button';
 expand.className='expand';
 expand.setAttribute('aria-label','Enlarge screenshot for '+title);
 expand.setAttribute('aria-haspopup','dialog');
 expand.innerHTML='<span class="icon zoom"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg></span>';
 expand.addEventListener('click',()=>{
  // Pick the image for the current theme, even after the theme changes.
  const source=$$('img',panel).find(img=>img.getClientRects().length);
  const image=new Image();
  image.alt=source.alt;
  image.decoding='sync';
  image.src=source.src;
  $('#view-title').textContent=title;
  const viewport=$('.viewport',viewer);
  viewport.replaceChildren(image);
  viewer.showModal();
  viewport.scrollTo(0,0);
 });
 panel.append(expand);
}
if(viewer){
 for(const card of $$('.trio article'))addZoom($('.peek',card),$('h3',card).textContent);
 viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close();});
}

// The walk through a release: a list on the left, its picture on the right.
const walk=$('.walk');
if(walk){
 const tabs=$$('[role=tab]',walk);
 const caption=$('.walk-caption',walk);
 const panels=tabs.map(tab=>document.getElementById(tab.getAttribute('aria-controls')));
 function show(n,focus=false){
  tabs.forEach((t,i)=>{
   t.setAttribute('aria-selected',String(i===n));
   t.tabIndex=i===n?0:-1;
   panels[i].hidden=i!==n;
  });
  caption.textContent=$('span',tabs[n]).textContent;
  if(focus)tabs[n].focus();
 }
 walk.classList.add('ready');
 show(0);
 tabs.forEach((t,i)=>{
  t.addEventListener('click',()=>show(i));
  t.addEventListener('keydown',e=>{
   const next={ArrowDown:i+1,ArrowRight:i+1,ArrowUp:i-1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[e.key];
   if(next===undefined)return;
   e.preventDefault();
   show((next+tabs.length)%tabs.length,true);
  });
  addZoom(panels[i],$('b',t).textContent);
 });
}

// Mark the section that is being read.
const links=$$('.toc a');
if(links.length){
 const heads=links.map(a=>document.getElementById(a.hash.slice(1)));
 const mark=()=>{let n=0;heads.forEach((h,i)=>{if(h.getBoundingClientRect().top<140)n=i;});links.forEach((a,i)=>a.toggleAttribute('data-here',i===n));};
 addEventListener('scroll',mark,{passive:true});mark();
}
const side=$('.side details');
if(side&&matchMedia('(max-width:900px)').matches)side.open=false;

// Search
const box=$('#search'),input=$('#search-text'),out=$('#search-list'),pages=window.DRYDOCK_SEARCH||[];
const open=()=>{setMenu(false);box.showModal();input.select();find();};
function find(){
 const words=input.value.toLowerCase().split(/\s+/).filter(Boolean);
 const found=!words.length?pages.slice(0,7).map(p=>({p,score:1})):pages.map(p=>{
  let score=0;
  for(const w of words){
   const n=(p.t.toLowerCase().includes(w)?12:0)+(p.h.some(h=>h[1].toLowerCase().includes(w))?6:0)+(p.s.toLowerCase().includes(w)?3:0)+(p.x.toLowerCase().includes(w)?1:0);
   if(!n)return {p,score:0};score+=n;
  }
  return {p,score};
 }).filter(f=>f.score).sort((a,b)=>b.score-a.score).slice(0,8);
 out.replaceChildren();
 for(const {p} of found){
  const w=words[0],head=w&&p.h.find(h=>h[1].toLowerCase().includes(w)),li=document.createElement('li'),a=document.createElement('a');
  a.href=base+'docs/'+p.u+(head?'#'+head[0]:'');
  const t=document.createElement('strong'),s=document.createElement('span');
  t.textContent=p.t+(head&&!p.t.toLowerCase().includes(w)?': '+head[1]:'');
  const at=w?p.x.toLowerCase().indexOf(w):-1;
  s.textContent=at<0?p.s:(at>40?'… ':'')+p.x.slice(Math.max(0,at-40),at+90)+' …';
  a.append(t,s);li.append(a);out.append(li);
 }
 if(!found.length){const li=document.createElement('li');li.className='none';li.textContent='Nothing found. Try another word.';out.append(li);}
}
$('#search-open').addEventListener('click',open);
input.addEventListener('input',find);
// The browser would only empty the field on the first Esc.
input.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();box.close();}if(e.key==='Enter'){e.preventDefault();$('a',out)?.click();}if(e.key==='ArrowDown'){e.preventDefault();$('a',out)?.focus();}});
out.addEventListener('keydown',e=>{const all=$$('a',out),n=all.indexOf(document.activeElement);if(e.key==='ArrowDown'){e.preventDefault();all[n+1]?.focus();}if(e.key==='ArrowUp'){e.preventDefault();(all[n-1]||input).focus();}});
out.addEventListener('click',e=>{if(e.target.closest('a'))box.close();});
box.addEventListener('click',e=>{if(e.target===box)box.close();});
addEventListener('keydown',e=>{
 if($('dialog[open]')||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName))return;
 if(e.key==='/'||(e.key==='k'&&(e.metaKey||e.ctrlKey))){e.preventDefault();open();}
});
}
