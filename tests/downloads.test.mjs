import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {names,platforms,publicSums,url,upstream,origin} from '../installers.mjs';
import {update} from '../update.mjs';
import worker,{download} from '../worker.mjs';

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

test('chapters seek within the video when static assets return the complete file',async()=>{
 const url='https://godrydock.com/assets/walkthrough.mp4';
 const headers={'content-type':'video/mp4','content-length':'10',etag:'"demo"'};
 const env={ASSETS:{fetch:async()=>new Response('0123456789',{headers})}};
 for(const [range,expected,span] of [
  ['0-','0123456789','0-9'],['5-','56789','5-9'],['2-4','234','2-4'],['-2','89','8-9'],['9-99','9','9-9']
 ]){
  const r=await worker.fetch(new Request(url,{headers:{Range:'bytes='+range}}),env);
  assert.equal(r.status,206);
  assert.equal(r.headers.get('content-range'),'bytes '+span+'/10');
  assert.equal(r.headers.get('content-length'),String(expected.length));
  assert.equal(r.headers.get('content-type'),'video/mp4');
  assert.equal(await r.text(),expected);
 }
 const stale=await worker.fetch(new Request(url,{headers:{Range:'bytes=0-2','If-Range':'"old"'}}),env);
 assert.equal(stale.status,200);
 assert.equal(await stale.text(),'0123456789');
 const outside=await worker.fetch(new Request(url,{headers:{Range:'bytes=10-'}}),env);
 assert.equal(outside.status,416);
 assert.equal(outside.headers.get('content-range'),'bytes */10');
});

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
test('serve the verified checksum attachment without contacting the upstream',async()=>{
 const expected=publicSums(version,history[0].sha256);
 const offline=()=>assert.fail('checksum downloads must work offline');
 for(const path of [url(version,'sums'),origin+'/latest/sums','https://godrydock.com/downloads/latest/sums',
  'https://godrydock.com/downloads/v'+version+'/SHA256SUMS.txt']){
  for(const method of ['GET','HEAD']){
   const result=await download(new Request(path,{method}),history,offline);
   assert.equal(result.status,200);
   assert.equal(result.headers.get('content-disposition'),'attachment; filename="SHA256SUMS.txt"');
   assert.equal(result.headers.get('content-length'),String(expected.length));
   assert.equal(result.headers.get('content-type'),'text/plain; charset=utf-8');
   assert.equal(await result.text(),method==='HEAD'?'':expected);
  }
 }
});
test('stream the installer with an attachment filename and no upstream cookies or redirects',async()=>{
 for(const k of platforms){
  const size=history[0].files[k];
  const body='x'.repeat(size);
  const send=async (link,options)=>{
   assert.equal(link,upstream(version,k));assert.equal(options.redirect,'follow');
   assert.equal(options.headers.Authorization,undefined);assert.equal(options.headers.cookie,undefined);
   return new Response(body,{headers:{'content-length':size,'Set-Cookie':'upstream','location':'https://example.org'}});
  };
  for(const path of [url(version,k),origin+'/latest/'+k,'https://godrydock.com/downloads/latest/'+k,
    'https://godrydock.com/downloads/v'+version+'/'+names(version)[k]]){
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
