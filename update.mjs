// Refresh only from the public mirror. No private tokens or release notes enter the website.
import {readFileSync as read,writeFileSync as write,appendFileSync as append} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {mirror,validVersion,compare,names,upstream,manifest,checksums,publicSums,platforms} from './installers.mjs';

export async function releases(request=fetch){
 const all=[];
 const headers={accept:'application/vnd.github+json','user-agent':'drydock-website'};
 if(process.env.GITHUB_TOKEN)headers.authorization='Bearer '+process.env.GITHUB_TOKEN;
 for(let p=1;;p++){
  const response=await request('https://api.github.com/repos/'+mirror+'/releases?per_page=100&page='+p,
   {headers,redirect:'error',signal:AbortSignal.timeout(30000)});
  if(!response.ok)throw Error('GitHub answered '+response.status);
  const page=await response.json();
  all.push(...page);
  if(page.length<100)return all;
 }
}

export async function update(previous,list,request=fetch){
 const records=new Map(previous.map(r=>[r.version,{...r}]));
 const found=new Set();
 for(const release of list){
  const version=release.tag_name.match(/^desktop-v([\d.]+)$/)?.[1];
  if(release.draft||!release.published_at||!validVersion(version))continue;
  const assets={},files={};
  for(const [k,name] of Object.entries(names(version))){
   const a=release.assets.find(a=>a.name===name&&a.state==='uploaded'&&a.size>0);
   if(a){assets[k]=a;files[k]=a.size;}
  }
  // A partially uploaded release never replaces a known-good version.
  if(Object.keys(files).length!==4){
   if(records.get(version)?.sha256)throw Error('Public release is incomplete for '+version);
   continue;
  }
  const old=records.get(version);
  const sha256={};
  for(const k of platforms){
   const sha=assets[k].digest?.match(/^sha256:([a-f0-9]{64})$/)?.[1];
   if(!sha||old?.sha256&&old.sha256[k]!==sha)throw Error('Missing or changed digest for '+assets[k].name);
   sha256[k]=sha;
  }
  const data=manifest({version,date:old?.date||release.published_at.slice(0,10),preview:release.prerelease,files,sha256});
  const sums=publicSums(version,sha256);
  if(assets.sums.digest!=='sha256:'+createHash('sha256').update(sums).digest('hex'))throw Error('Checksum file does not match the installers');
  if(!old?.sha256){
   const response=await request(upstream(version,'sums'),{signal:AbortSignal.timeout(30000)});
   if(!response.ok)throw Error('Cannot read public checksum file');
   const body=await response.text();
   if(body!==sums||JSON.stringify(checksums(body,version))!==JSON.stringify(sha256))throw Error('Unexpected checksum list');
  }
  records.set(version,{...data,notes:old?.notes||''});
  found.add(version);
 }
 // Withdraw links to deleted releases while preserving existing public history.
 for(const row of records.values())if(row.sha256&&!found.has(row.version))delete row.sha256;
 const ordered=[...records.values()].sort((a,b)=>Number(!!b.sha256)-Number(!!a.sha256)||compare(b.version,a.version));
 return ordered;
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const path='src/releases.json',before=JSON.parse(read(path,'utf8'));
 const next=await update(before,await releases());
 if(JSON.stringify(before)===JSON.stringify(next)){
  console.log('No change to the desktop release list.');
 }else{
  write(path,JSON.stringify(next,null,1)+'\n');
  const message='Refresh Drydock downloads for '+next[0].version;
  console.log(message);
  if(process.env.GITHUB_OUTPUT)append(process.env.GITHUB_OUTPUT,'message='+message+'\n');
 }
}
