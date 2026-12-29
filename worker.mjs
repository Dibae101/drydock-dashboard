// Only serve verified desktop files. Requests to GitHub carry no browser credentials.
import releases from './src/releases.json' with {type:'json'};
import {names,upstream,manifest,publicSums} from './installers.mjs';

export async function download(request,history=releases,send=fetch){
 const fail=(status,message)=>new Response(message,{status,headers:{'Cache-Control':'no-store'}});
 if(!['GET','HEAD'].includes(request.method))return fail(405,'Use GET or HEAD.');
 const {hostname,pathname}=new URL(request.url);
 const path=hostname==='downloads.godrydock.com'&&!pathname.startsWith('/downloads/')?'/downloads'+pathname:pathname;
 const [current]=history;
 if(path==='/downloads/latest.json'){
  if(!current?.sha256)return fail(503,'No verified release yet.');
  return new Response(request.method==='HEAD'?null:JSON.stringify(manifest(current)),{
   headers:{'Content-Type':'application/json','Cache-Control':'no-store'}
  });
 }
 const match=path.match(/^\/downloads\/(latest|v[\d.]+)\/([a-zA-Z0-9.-]+)$/);
 if(!match)return fail(404,'Unknown download.');
 const [,tag,file]=match;
 const release=tag==='latest'?current:history.find(r=>'v'+r.version===tag);
 if(!release?.sha256)return fail(404,'Unknown release.');
 const {version,files}=release,expected=names(version);
 const key=Object.keys(expected).find(k=>tag==='latest'?file===k:file===expected[k]);
 if(!key)return fail(404,'Unknown installer.');
 const headers={'User-Agent':'Drydock-downloads','Accept-Encoding':'identity'};
 const range=request.headers.get('range');
 if(range&&request.method==='GET'){
  if(!/^bytes=(?:\d+-\d*|-\d+)$/.test(range))return fail(416,'Invalid range.');
  headers.Range=range;
 }
 const out=new Headers({
  'Content-Disposition':'attachment; filename="'+expected[key]+'"',
  'Cache-Control':tag==='latest'?'no-store':'public, max-age=3600',
  'X-Content-Type-Options':'nosniff'
 });
 // The publisher already verified each digest. Keep this small text attachment
 // identical to the manifest, independent of upstream compression or redirects.
 if(key==='sums'){
  const info=manifest(release);
  out.set('Content-Type','text/plain; charset=utf-8');
  out.set('Content-Length',String(info.files.sums));
  return new Response(request.method==='HEAD'?null:publicSums(version,info.sha256),{headers:out});
 }
 let response;
 try{
  response=await send(upstream(version,key),{method:request.method,headers,redirect:'follow'});
 }catch{return fail(502,'Download host unavailable. Please retry.')}
 const partial=response.status===206;
 const length=response.headers.get('content-length');
 const contentRange=response.headers.get('content-range');
 const valid=partial?headers.Range&&contentRange?.endsWith('/'+files[key]):
  response.status===200&&Number(length)===files[key];
 if(!valid){
  await response.body?.cancel();
  return fail(response.status===416?416:502,'Download unavailable. Please retry.');
 }
 out.set('Content-Type','application/octet-stream');
 out.set('Accept-Ranges','bytes');
 if(partial)out.set('Content-Range',contentRange);
 if(length)out.set('Content-Length',length);
 // A DMG can exceed the Worker memory limit. Forward the stream untouched.
 return new Response(request.method==='HEAD'?null:response.body,{status:response.status,headers:out});
}

// Some static asset responses ignore Range. Chrome needs a 206 to seek to a
// chapter while the video is loading. Only the bundled MP4 takes this path.
async function walkthrough(request,assets){
 const response=await assets.fetch(request);
 if(request.method!=='GET'||response.status!==200)return response;
 const headers=new Headers(response.headers);
 headers.set('Accept-Ranges','bytes');
 const range=/^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range')||'');
 const validator=request.headers.get('if-range');
 if(!range||(!range[1]&&!range[2])||(validator&&validator!==headers.get('etag'))){
  return new Response(response.body,{headers});
 }
 // ASSETS can omit Content-Length. Keep a single copy of the small, immutable
 // video per Worker isolate, and discard it when the asset's ETag changes.
 const etag=headers.get('etag');
 let video;
 if(etag&&preview?.etag===etag){
  await response.body.cancel();
  video=preview.video;
 }else{
  video=await response.blob();
  if(etag)preview={etag,video};
 }
 const size=video.size;
 const start=range[1]?Number(range[1]):Math.max(0,size-Number(range[2]));
 const end=range[1]&&range[2]?Math.min(size-1,Number(range[2])):size-1;
 if(start>end){
  return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 }
 headers.set('Content-Range',`bytes ${start}-${end}/${size}`);
 headers.set('Content-Length',String(end-start+1));
 return new Response(video.slice(start,end+1),{status:206,headers});
}
let preview;

export default {
 fetch(request,env){
  const {hostname,pathname}=new URL(request.url);
  if(pathname==='/assets/walkthrough.mp4')return walkthrough(request,env.ASSETS);
  const alias=hostname==='downloads.godrydock.com'&&/^\/(?:v\d|latest[./])/.test(pathname);
  return alias||pathname.startsWith('/downloads/')?download(request):env.ASSETS.fetch(request);
 }
};
