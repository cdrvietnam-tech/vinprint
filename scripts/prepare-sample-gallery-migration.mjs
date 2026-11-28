import {readFile, mkdir, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

// Read-only release preparation: this script has no production write capability.
export function prepareGalleryMigration(current, proposal, artwork, hashes) {
  const rows=proposal.items;
  if(!Array.isArray(current)||current.length!==rows.length)throw Error('Gallery changed: item count');
  const assets=new Map(artwork.assets.map(a=>[a.id,a.src]));
  const next=current.map((item,index)=>{
    const row=rows[index];
    if(item.id!==row.id||JSON.stringify(Object.fromEntries(Object.keys(row.before).map(k=>[k,item[k]])))!==JSON.stringify(row.before)||Object.keys(item).some(k=>!(k in row.before)))throw Error('Gallery changed: metadata/order '+row.id);
    if(hashes[item.id]!==row.sourceSha256)throw Error('Gallery changed: image '+item.id);
    const src=assets.get(item.id);
    if(src&&!/^\/images\/sample-gallery-ai\/[a-z-]+\.webp$/.test(src))throw Error('Invalid artwork path');
    return {...row.after,...(src?{src}:{})};
  });
  if(assets.size!==9||next.filter(i=>assets.has(i.id)).length!==9)throw Error('Expected nine replacement images');
  return {before:structuredClone(current),after:next};
}

async function main(){
 const output=resolve(process.argv[2]||'.preview/sample-gallery-release');
 const proposal=JSON.parse(await readFile('docs/proposals/sample-gallery-content.json','utf8'));
 const artwork=JSON.parse(await readFile('docs/proposals/sample-gallery-image-manifest.json','utf8'));
 const response=await fetch('https://vinprint.vn/api/media/collections?collection=gallery',{signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw Error('Cannot read current gallery');
 const current=(await response.json()).items,hashes={};
 for(const item of current){
   const url=new URL(item.src,'https://vinprint.vn');
   if(url.origin!=='https://vinprint.vn')throw Error('Unexpected image host');
   const image=await fetch(url,{signal:AbortSignal.timeout(15000)});
   if(!image.ok)throw Error('Cannot read image '+item.id);
   hashes[item.id]=createHash('sha256').update(Buffer.from(await image.arrayBuffer())).digest('hex');
 }
 const plan=prepareGalleryMigration(current,proposal,artwork,hashes);
 await mkdir(output,{recursive:true});
 // Refuse overwriting an earlier release backup.
 await writeFile(resolve(output,'gallery-before.json'),JSON.stringify(plan.before,null,2),{flag:'wx'});
 await writeFile(resolve(output,'gallery-after.json'),JSON.stringify(plan.after,null,2),{flag:'wx'});
 await writeFile(resolve(output,'verification.json'),JSON.stringify({checkedAt:new Date().toISOString(),productionWrites:0,items:current.length,replacementImages:9,hashes},null,2),{flag:'wx'});
 console.log(JSON.stringify({output,items:current.length,replacementImages:9,productionWrites:0}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)main().catch(e=>{console.error(e.message);process.exitCode=1;});
