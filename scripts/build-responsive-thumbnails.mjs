import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
const roots=["tet-2027/products","tet-2027/materials","sample-gallery-ai","large-format-tet","lucky-envelopes-tet","print-services-tet","print-comparisons-tet","desk-calendar-tet","blog"];
const manifest={};let originalBytes=0,previewBytes=0,count=0;
for(const root of roots){for(const file of (await fs.readdir(path.join("public/images",root))).sort()){
 if(!file.endsWith(".webp"))continue;
 const source="/images/"+root+"/"+file,input="public"+source,meta=await sharp(input).metadata();if(!meta.width||!meta.height)throw Error("Missing image dimensions: "+source);
 const variants=[],seen=new Set();originalBytes+=(await fs.stat(input)).size;
 for(const slot of[240,480,768]){const width=Math.min(slot,meta.width);if(seen.has(width))continue;seen.add(width);const relative="/images/previews/"+slot+"/"+root+"/"+file,target="public"+relative;await fs.mkdir(path.dirname(target),{recursive:true});const info=await sharp(input).resize({width,withoutEnlargement:true}).webp({quality:76,alphaQuality:100,effort:5}).toFile(target);variants.push({slot,width:info.width,height:info.height,bytes:info.size});previewBytes+=info.size;count++;}
 manifest[source]={width:meta.width,height:meta.height,variants};
}}
await fs.writeFile("app/lib/thumbnail-manifest.json",JSON.stringify(manifest,null,2)+"\n");console.log(JSON.stringify({sources:Object.keys(manifest).length,variants:count,originalBytes,previewBytes}));
