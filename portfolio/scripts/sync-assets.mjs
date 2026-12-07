import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const manifest = JSON.parse(await fs.readFile(path.join(root,'assets.manifest.json'),'utf8'));
const directory = path.join(root,'src','assets');
await fs.mkdir(directory,{recursive:true});
const origin = process.env.PORTFOLIO_ASSET_ORIGIN || manifest.sourceDeployment;
const origins = [...new Set([origin, manifest.fallbackOrigin])];
function valid(buffer, filename){
 if(buffer.length<100)return false;
 const ext=path.extname(filename);
 if(ext==='.webp')return buffer.subarray(0,4).toString()==='RIFF'&&buffer.subarray(8,12).toString()==='WEBP';
 if(ext==='.png')return buffer.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
 if(ext==='.pdf')return buffer.subarray(0,5).toString()==='%PDF-';
 if(ext==='.mp4')return buffer.subarray(4,8).toString()==='ftyp';
 return false;
}
let cursor=0;
await Promise.all(Array.from({length:4},async()=>{
 while(cursor<manifest.files.length){
  const f=manifest.files[cursor++];
  if(!/^[a-z0-9-]+\.(webp|png|pdf|mp4)$/.test(f))throw Error('Invalid filename: '+f);
  const target=path.join(directory,f);
  try { if(valid(await fs.readFile(target),f)){console.log('Present:',f);continue;} } catch {}
  let error;
  for(const base of origins){
   for(let i=0;i<2;i++){
    try{
     const res=await fetch(base.replace(/\/$/,'')+'/assets/'+f,{signal:AbortSignal.timeout(60000)});
     if(!res.ok)throw Error('HTTP '+res.status);
     const data=Buffer.from(await res.arrayBuffer());
     if(!valid(data,f))throw Error('Invalid media data: '+f);
     await fs.writeFile(target,data);
     console.log('Restored:',f,data.length,'bytes');
     error=null;break;
    }catch(e){error=e;}
   }
   if(!error)break;
  }
  if(error)throw Error('Could not restore '+f+': '+error.message);
 }
}));
console.log('All '+manifest.files.length+' portfolio media files verified.');
