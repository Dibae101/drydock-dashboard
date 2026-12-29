// Public download contract. Keep the matching copy in the desktop repo in sync.
export const origin='https://godrydock.com/downloads';
export const platforms=['mac','intel','windows'];
export const validVersion=v=>typeof v==='string' && /^(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})$/.test(v);
export function compare(a,b){
 const x=a.split('.').map(Number),y=b.split('.').map(Number);
 return x[0]-y[0]||x[1]-y[1]||x[2]-y[2];
}
export function names(v){
 if(!validVersion(v))throw Error('Invalid desktop version');
 return {mac:'Drydock-mac-arm64-'+v+'.dmg',intel:'Drydock-mac-x64-'+v+'.dmg',
  windows:'Drydock-win-x64-'+v+'.exe',sums:'SHA256SUMS.txt'};
}
export const url=(v,key)=>origin+'/v'+v+'/'+names(v)[key];
export const mirror='Dibae101/drydock-dashboard';
export const upstream=(v,key)=>'https://github.com/'+mirror+'/releases/download/desktop-v'+v+'/'+names(v)[key];

export function checksums(text,version){
 const files=names(version),out={};
 for(const line of text.replace(/^\uFEFF/,'').split(/\r?\n/)){
  const match=line.trim().match(/^([a-f0-9]{64})\s+\*?(?:\.\/)?(.+)$/i);
  if(!match)continue;
  const key=platforms.find(k=>files[k]===match[2]);
  if(!key)continue;
  if(out[key])throw Error('Duplicate checksum for '+files[key]);
  out[key]=match[1].toLowerCase();
 }
 for(const k of platforms)if(!out[k])throw Error('Missing checksum for '+files[k]);
 return out;
}
export function publicSums(version,hashes){
 return platforms.map(k=>hashes[k]+'  '+names(version)[k]+'\n').join('');
}

// Never accept remote filenames, URLs, arbitrary text or private release notes.
export function manifest({version,date,preview,files,sha256}){
 const sizes={},hashes={};
 for(const k of Object.keys(names(version))){
  if(!Number.isSafeInteger(files?.[k])||files[k]<=0)throw Error('Invalid size for '+k);
  sizes[k]=files[k];
  if(k==='sums')continue;
  if(typeof sha256?.[k]!=='string'||!/^[a-f0-9]{64}$/.test(sha256[k]))throw Error('Invalid digest for '+k);
  hashes[k]=sha256[k];
 }
 if(typeof preview!=='boolean'||typeof date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(date)
  ||new Date(date).toISOString().slice(0,10)!==date)throw Error('Invalid release metadata');
 if(sizes.sums!==publicSums(version,hashes).length)throw Error('Invalid checksum file size');
 return {version,date,preview,files:sizes,sha256:hashes};
}
