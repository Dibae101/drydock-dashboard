// Only serve verified desktop files. Requests to GitHub carry no browser credentials.
import releases from './src/releases.json' with {type:'json'};
import {names,upstream,manifest} from './installers.mjs';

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
 const out=new Headers({
  'Content-Type':key==='sums'?'text/plain; charset=utf-8':'application/octet-stream',
  'Content-Disposition':'attachment; filename="'+expected[key]+'"',
  'Cache-Control':tag==='latest'?'no-store':'public, max-age=3600',
  'X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes'
 });
 if(partial)out.set('Content-Range',contentRange);
 if(length)out.set('Content-Length',length);
 // A DMG can exceed the Worker memory limit. Forward the stream untouched.
 return new Response(request.method==='HEAD'?null:response.body,{status:response.status,headers:out});
}

export default {
 fetch(request,env){
  const {hostname,pathname}=new URL(request.url);
  const alias=hostname==='downloads.godrydock.com'&&/^\/(?:v\d|latest[./])/.test(pathname);
  return alias||pathname.startsWith('/downloads/')?download(request):env.ASSETS.fetch(request);
 }
};
