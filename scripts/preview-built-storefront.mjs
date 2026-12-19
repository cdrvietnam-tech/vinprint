// Local harness for the packaged Cloudflare Worker, including its static asset binding.
import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
const port=Number(process.env.VINPRINT_WORKER_PREVIEW_PORT||4182);
if(![4182,4183].includes(port))throw Error("Local preview port must be 4182 or 4183");
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const buildRoot=path.resolve(process.env.VINPRINT_PREVIEW_BUILD_DIR||path.join(root,"dist"));
const {Miniflare}=await import("miniflare");
const previewRuntime=new Miniflare({modules:true,script:"export default {fetch(){return new Response()}}",r2Buckets:["LIMITS"],compatibilityDate:"2025-01-01"});
const previewLimits=await previewRuntime.getR2Bucket("LIMITS");
const previewKey=await fs.readFile(path.join(root,".preview/private-bridge/key"),"utf8").catch(()=>undefined);
// Optional public snapshots seed only this in-memory/local preview bucket, never production.
if(process.env.VINPRINT_PREVIEW_CONTENT_FILE){
 const config=JSON.parse(await fs.readFile(process.env.VINPRINT_PREVIEW_CONTENT_FILE,"utf8"));
 await previewLimits.put("settings/home-content.json",JSON.stringify(config));
}
if(process.env.VINPRINT_PREVIEW_GALLERY_FILE){
 const data=JSON.parse(await fs.readFile(process.env.VINPRINT_PREVIEW_GALLERY_FILE,"utf8"));
 if(!Array.isArray(data.items))throw Error("Preview gallery snapshot must contain items");
 await previewLimits.put("collections/manifests/gallery.json",JSON.stringify(data.items));
}
const {default:worker}=await import(pathToFileURL(path.join(buildRoot,"server/index.js")).href);
const mime={".js":"text/javascript",".css":"text/css",".woff":"font/woff",".woff2":"font/woff2",".json":"application/json",".txt":"text/plain",".pfb":"application/octet-stream",".ttf":"font/ttf",".svg":"image/svg+xml",".ico":"image/x-icon",".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp",".pack":"application/octet-stream"};
async function asset(request){
 const pathname=decodeURIComponent(new URL(request.url).pathname);
 for(const folder of [path.join(buildRoot,"client"),path.join(root,"public")]){const base=path.resolve(folder),file=path.resolve(base,"."+pathname);if(!file.startsWith(base+path.sep))continue;try{const stat=await fs.stat(file);if(!stat.isFile())continue;return new Response(await fs.readFile(file),{headers:{"content-type":mime[path.extname(file)]||"application/octet-stream"}});}catch{}}
 return new Response("Not found",{status:404});
}
http.createServer(async(req,res)=>{try{const url=new URL(req.url,"http://127.0.0.1:"+port),headers=new Headers();for(const [key,value] of Object.entries(req.headers))if(typeof value==="string")headers.set(key,value);const body=[];for await(const chunk of req)body.push(chunk);const request=new Request(url,{method:req.method,headers,...(["GET","HEAD"].includes(req.method)?{}:{body:Buffer.concat(body)})});let response;if(url.pathname.startsWith("/assets/")||url.pathname.startsWith("/vendor/")||(url.pathname.startsWith("/images/")&&url.searchParams.get("vinprint_asset")==="1"))response=await asset(request);else response=await worker.fetch(request,{ASSETS:{fetch:asset},MUSE_FREE_TOOLS_ORIGIN:previewKey?"http://127.0.0.1:4184":"http://127.0.0.1:5000",MUSE_VINPRINT_KEY:previewKey,HERO_IMAGES:previewLimits},{waitUntil(){},passThroughOnException(){}});res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));}catch(e){console.error(e.message);res.writeHead(500);res.end("Local Worker preview unavailable");}}).listen(port,"127.0.0.1",()=>console.log("Packaged VinPrint Worker preview http://127.0.0.1:"+port));
