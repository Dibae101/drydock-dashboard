// Asks GitHub for the releases of Drydock and saves them in src/releases.json.
// The build takes the version, the sizes, the date and the notes from there.
import {readFileSync as read,writeFileSync as write,appendFileSync as append} from 'node:fs';

const file='src/releases.json',repo='Dibae101/drydock';
const token=process.env.GITHUB_TOKEN;
const answer=await fetch(`https://api.github.com/repos/${repo}/releases?per_page=100`,{signal:AbortSignal.timeout(30000),headers:{accept:'application/vnd.github+json','user-agent':'drydock-website',...(token?{authorization:'Bearer '+token}:{})}});
if(!answer.ok)throw Error(`GitHub answered ${answer.status}. Nothing was changed.`);

const wanted={mac:'Drydock-mac-arm64-V.dmg',intel:'Drydock-mac-x64-V.dmg',windows:'Drydock-win-x64-V.exe',sums:'SHA256SUMS.txt'};
const releases=[];
for(const r of await answer.json()){
 const version=r.tag_name.match(/^desktop-v(\d+\.\d+\.\d+)$/)?.[1];
 if(!version||r.draft)continue;
 const files={};
 for(const [k,name] of Object.entries(wanted)){
  const a=r.assets.find(a=>a.name===name.replace('V',version)&&a.state==='uploaded');
  if(a)files[k]=a.size;
 }
 // A release whose installers are still being uploaded waits for the next run.
 if(Object.keys(files).length<4){console.log(`${version} is not complete yet.`);continue;}
 releases.push({version,date:r.published_at.slice(0,10),preview:r.prerelease,files,notes:(r.body||'').replace(/\r/g,'').trim()});
}
if(!releases.length)throw Error('GitHub lists no complete release. Nothing was changed.');
const parts=r=>r.version.split('.').map(Number);
releases.sort((a,b)=>{const x=parts(a),y=parts(b);return y[0]-x[0]||y[1]-x[1]||y[2]-x[2];});

let before='[]';try{before=read(file,'utf8');}catch{}
const after=JSON.stringify(releases,null,1)+'\n';
if(before===after){console.log(`Nothing new. The site shows ${releases[0].version}.`);process.exit(0);}
write(file,after);
const old=JSON.parse(before)[0]?.version,now=releases[0].version;
const message=old===now?`Update the release list of Drydock ${now}`:`Show Drydock ${now}`;
console.log(message);
if(process.env.GITHUB_OUTPUT)append(process.env.GITHUB_OUTPUT,`message=${message}\n`);
