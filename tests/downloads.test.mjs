import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {names,platforms,publicSums,url,upstream,origin} from '../installers.mjs';
import {update} from '../update.mjs';
import {download} from '../worker.mjs';

const digest=value=>createHash('sha256').update(value).digest('hex');
function release(version){
 const sha=Object.fromEntries(platforms.map(k=>[k,digest(k)]));
 const content={mac:'mac',intel:'intel',windows:'windows',sums:publicSums(version,sha)};
 const assets=Object.entries(names(version)).map(([k,name])=>({name,size:content[k].length,
  digest:'sha256:'+digest(content[k]),state:'uploaded'}));
 return {tag_name:'desktop-v'+version,published_at:'2026-12-29T00:00:00Z',prerelease:true,body:'private notes',assets};
}
const sums=async u=>new Response(publicSums(u.split('/').at(-2).slice(9),Object.fromEntries(platforms.map(k=>[k,digest(k)]))));
const version='0.3.2';
const history=await update([],[release(version)],sums);

test('numeric sort, previews, drafts and no private notes',async()=>{
 const partial=release('1.0.0');partial.assets.pop();
 const next=await update(history,[release(version),release('0.10.0'),partial,{...release('2.0.0'),draft:true}],sums);
 assert.deepEqual(next.map(r=>r.version),['0.10.0',version]);
 assert.equal(next[0].preview,true);assert.equal(next[0].notes,'');
 assert.deepEqual(await update(history,[release(version)],sums),history);
 const withdrawn=await update(next,[release(version)],sums);
 assert.equal(withdrawn[0].version,version);
 assert.equal(withdrawn[1].sha256,undefined);
});
test('reject an inconsistent release before updating the list',async()=>{
 const releaseData=release('0.4.0');
 await assert.rejects(update(history,[releaseData],async()=>new Response('bad hashes')),/checksum/);
 releaseData.assets[0].digest='sha256:'+digest('swapped');
 await assert.rejects(update(history,[releaseData],sums),/Checksum/);
});
test('stream the installer with an attachment filename and no upstream cookies or redirects',async()=>{
 for(const k of [...platforms,'sums']){
  const size=history[0].files[k];
  const body='x'.repeat(size);
  const send=async (link,options)=>{
   assert.equal(link,upstream(version,k));assert.equal(options.redirect,'follow');
   assert.equal(options.headers.Authorization,undefined);assert.equal(options.headers.cookie,undefined);
   return new Response(body,{headers:{'content-length':size,'Set-Cookie':'upstream','location':'https://example.org'}});
  };
  for(const path of [url(version,k),origin+'/latest/'+k,'https://downloads.godrydock.com/latest/'+k,
    'https://downloads.godrydock.com/v'+version+'/'+names(version)[k]]){
   const result=await download(new Request(path,{headers:{cookie:'secret',Authorization:'secret'}}),history,send);
   assert.equal(result.status,200);assert.equal(result.headers.get('location'),null);
   assert.equal(result.headers.get('set-cookie'),null);
   assert.equal(result.headers.get('content-disposition'),'attachment; filename="'+names(version)[k]+'"');
   assert.equal(await result.text(),body);
  }
 }
});
test('support range, HEAD, latest metadata and reject unknown paths and invalid upstream responses',async()=>{
 const path=url(version,'mac');
 const result=await download(new Request(path,{headers:{Range:'bytes=1-2'}}),history,async(u,options)=>{
  assert.equal(options.headers.Range,'bytes=1-2');
  return new Response('ac',{status:206,headers:{'content-range':'bytes 1-2/3','content-length':'2'}});
 });
 assert.equal(result.status,206);assert.equal(await result.text(),'ac');
 const head=await download(new Request(path,{method:'HEAD'}),history,async()=>new Response(null,{headers:{'content-length':'3'}}));
 assert.equal(head.status,200);assert.equal(head.body,null);
 const info=await (await download(new Request(origin+'/latest.json'),history)).json();
 assert.equal(info.version,version);assert.ok(!('notes' in info));
 for(const suffix of ['/latest/source','/v0.3.2/other.exe','/v9.9.9/SHA256SUMS.txt','/v0.3.2/.git']){
  const r=await download(new Request(origin+suffix),history,()=>assert.fail());
  assert.equal(r.status,404);
 }
 assert.equal((await download(new Request(path,{method:'POST'}),history)).status,405);
 assert.equal((await download(new Request(path),history,async()=>new Response('HTML'))).status,502);
});
