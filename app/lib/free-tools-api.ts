import {admitFreeTool} from "./free-tools-limit";
import {IMAGE_LIMIT,validateImageFile,type FreeAsset} from "./free-tools";
const DEFAULT_ORIGIN="https://www.muse-aistudio.com";
const imageHost=/^(?:vinprint\.vn|www\.vinprint\.vn|www\.muse-aistudio\.com|(?:[a-z0-9-]+\.)*(?:susercontent\.com|shopee\.vn|shopeemobile\.com|alicdn\.com|lazcdn\.com|lazada\.vn|tiki\.vn|tikicdn\.com|tiktokcdn\.com|tiktokcdn-us\.com|byteimg\.com|ibytedtos\.com))$/i;
const platformHost=/^(?:vinprint\.vn|www\.vinprint\.vn|(?:[a-z0-9-]+\.)*(?:shopee\.vn|shp\.ee|tiki\.vn|lazada\.vn|tiktok\.com|tiktokshop\.com|taobao\.com|tmall\.com|1688\.com|douyin\.com|facebook\.com|fb\.watch|youtube\.com|youtu\.be|instagram\.com))$/i;
export function allowedPublicSource(value:unknown,kind:"image"|"platform"){
 if(typeof value!=="string"||value.length>4096)return false;
 try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&(kind==="image"?imageHost:platformHost).test(u.hostname);}catch{return false;}
}
export function museAssetPath(value:unknown){return typeof value==="string"&&/^\/(?:clean_media|uploads)\/[a-zA-Z0-9_.-]+\.(?:png|jpe?g|webp|avif|gif|mp4|webm|mp3|m4a)$/i.test(value)&&!value.includes("..");}
const json=(status:number,value:unknown)=>Response.json(value,{status,headers:{"cache-control":"no-store"}});
const fail=(status=502)=>json(status,{success:false,message:"Chưa xử lý được yêu cầu này. Anh thử file nhỏ hơn hoặc thử lại sau ít phút nhé."});
type Options={origin?:string;fetchImpl?:typeof fetch;partnerKey?:string};
// Rebuild every request: no client mode, token, cookie or paid quality reaches Muse.
export async function handleFreeToolRequest(request:Request,{origin=DEFAULT_ORIGIN,fetchImpl=fetch,partnerKey}:Options={}){
 const url=new URL(request.url),action=url.pathname.split("/").pop()||"";
 const local=["127.0.0.1","localhost"].includes(url.hostname);
 const caller=request.headers.get("origin");
 if(caller&&caller!==url.origin&&!(local&&/^http:\/\/(?:127\.0\.0\.1|localhost):418[01]$/.test(caller)))return fail(403);
 const base=new URL(origin).origin;
 if(action==="asset"){
  if(request.method!=="GET")return fail(405);
  const source=url.searchParams.get("source")||"";
  if(!museAssetPath(source)&&!allowedPublicSource(source,"image"))return fail(400);
  try{
   const target=museAssetPath(source)?base+source:source;
   const range=request.headers.get("range");
   if(range&&!/^bytes=\d*-\d*$/.test(range))return fail(400);
   const r=await fetchImpl(target,{signal:AbortSignal.timeout(30000),redirect:"manual",...(range?{headers:{range}}:{})});
   const type=r.headers.get("content-type")?.split(";")[0]||"";
   if(!r.ok||!(/^(?:image\/(?:png|jpeg|webp|gif|avif)|video\/(?:mp4|webm)|audio\/(?:mpeg|mp4|x-m4a)|application\/octet-stream)$/.test(type)))return fail();
   if(Number(r.headers.get("content-length")||0)>100*1024*1024)return fail(413);
   const outputHeaders=new Headers({"content-type":type,"cache-control":"no-store","x-content-type-options":"nosniff","content-disposition":"inline"});
   for(const key of ["content-range","accept-ranges"])if(r.headers.has(key))outputHeaders.set(key,r.headers.get(key)!);
   return new Response(r.body,{status:r.status,headers:outputHeaders});
  }catch{return fail();}
 }
 if(action==="cdr")return handleCdrRequest(request,{origin,fetchImpl,partnerKey});
 if(!["enhance","remove-bg","white-bg","erase","album","video"].includes(action))return fail(404);
 if(request.method!=="POST")return fail(405);
 if(Number(request.headers.get("content-length")||0)>35*1024*1024)return fail(413);
 try{
  let endpoint:string,body:FormData|string,headers:Record<string,string>|undefined;
  if(["enhance","remove-bg","white-bg"].includes(action)){
   const input=await request.formData(),file=input.get("file");
   if(!file||typeof file==="string")return fail(400);
   const validation=validateImageFile(file);if(validation)return json(400,{success:false,message:validation});
   if(file.size>IMAGE_LIMIT)return fail(413);
   const form=new FormData();form.set("file",file,"vinprint-input."+(file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg"));
   endpoint=action==="enhance"?"/api/image-tools":"/api/remove-background";
   if(action==="enhance"){form.set("mode","enhance");form.set("quality","standard");form.set("scale","2x");}
   body=form;
  }else{
   const text=await request.text();if(text.length>35*1024*1024)return fail(413);
   const input=JSON.parse(text);headers={"content-type":"application/json"};
   if(action==="erase"){
    const dataImage=(value:unknown)=>typeof value==="string"&&/^data:image\/(?:png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(value)&&value.length<=17*1024*1024;
    if(!dataImage(input.image)||!dataImage(input.mask))return fail(400);
    endpoint="/api/magic-eraser";body=JSON.stringify({image:input.image,mask:input.mask,radius:5,method:"lama"});
   }else{
    if(!allowedPublicSource(input.url,"platform"))return json(400,{success:false,message:"Dán liên kết HTTPS công khai từ sàn thương mại hoặc nền tảng video được hỗ trợ."});
    endpoint=action==="album"?"/api/scrape-product-images":"/api/download-social-video";
    body=JSON.stringify({url:input.url,...(action==="video"?{quality:"best"}:{})});
   }
  }
  const target=partnerKey?base+"/api/vinprint-tools/"+action:base+endpoint;
  if(partnerKey)headers={...headers,"x-vinprint-key":partnerKey};
  const r=await fetchImpl(target,{method:"POST",body,headers,signal:AbortSignal.timeout(95000),redirect:"manual"});
  const data=await r.json() as Record<string,unknown>;
  if(data.brandMarked===true)return json(503,{success:false,message:"Chưa có bản ảnh sạch để in. Anh thử lại sau hoặc gửi file qua Zalo để xưởng hỗ trợ."});
  if(!r.ok||data.success!==true||Number(data.creditsDeducted||0)>0)return fail(r.status===429?429:502);
  const sources=action==="album"&&Array.isArray(data.images)?data.images.slice(0,24).map(i=>typeof i==="string"?i:(i as {url?:unknown}).url):[data.resultUrl||data.imageUrl||data.cleanedUrl||data.downloadUrl||data.videoUrl];
  const assets:FreeAsset[]=[];
  for(const source of [...new Set(sources)]){
   if(!museAssetPath(source)&&!allowedPublicSource(source,"image"))continue;
   const path=String(source),type=/\.(?:mp4|webm)(?:\?|$)/i.test(path)?"video":/\.(?:mp3|m4a)(?:\?|$)/i.test(path)?"audio":"image";
   assets.push({url:"/api/free-tools/asset?source="+encodeURIComponent(path),name:`vinprint-${action}-${assets.length+1}`+(type==="video"?".mp4":type==="audio"?".mp3":/\.webp(?:\?|$)/i.test(path)?".webp":/\.jpe?g(?:\?|$)/i.test(path)?".jpg":".png"),type});
  }
  if(!assets.length)return fail();
  return json(200,{success:true,assets,brandMarked:data.brandMarked===true,creditsDeducted:0});
 }catch{return fail();}
}

async function handleCdrRequest(request:Request,{origin=DEFAULT_ORIGIN,fetchImpl=fetch,partnerKey}:Options){
 if(request.method!=="POST")return fail(405);
 if(Number(request.headers.get("content-length")||0)>31*1024*1024)return fail(413);
 try{const input=await request.formData(),file=input.get("file");if(!file||typeof file==="string"||!file.name.toLowerCase().endsWith(".cdr")||!file.size||file.size>30*1024*1024)return json(400,{success:false,message:"Chọn file CDR từ 1 byte đến 30 MB."});
 const head=new Uint8Array(await file.slice(0,12).arrayBuffer());const four=(p:number)=>String.fromCharCode(...head.slice(p,p+4));if(!(four(0)==="RIFF"&&four(8).startsWith("CDR"))&&!(head[0]===80&&head[1]===75&&head[2]===3&&head[3]===4))return json(400,{success:false,message:"File không có cấu trúc CDR được hỗ trợ."});
 const form=new FormData();form.set("file",file,"vinprint-document.cdr");const r=await fetchImpl(new URL(origin).origin+(partnerKey?"/api/vinprint-tools/cdr":"/api/cdr/import-vector"),{method:"POST",body:form,...(partnerKey?{headers:{"x-vinprint-key":partnerKey}}:{}),signal:AbortSignal.timeout(95000),redirect:"manual"});if(!r.ok)return json(502,{success:false,message:"Chưa đọc được bản vector. Anh có thể xem ảnh nhúng hoặc xuất SVG từ CorelDRAW rồi thử lại."});const text=await r.text();if(text.length>28*1024*1024)return fail(413);const data=JSON.parse(text);if(typeof data.svg!=="string"||!data.svg.includes("<svg")||data.svg.length>25*1024*1024)return fail();return json(200,{success:true,svg:data.svg,warning:"Kiểm tra font, hiệu ứng và bố cục với ảnh xem trước gốc trước khi dùng để in."});
 }catch{return json(502,{success:false,message:"Chưa kết nối được bộ đọc bản vẽ. Anh thử lại hoặc xem ảnh nhúng có sẵn trong file."});}
}

// Trạng thái máy xử lý ảnh (Muse qua Cloudflare Tunnel). Lưu 60 giây trong isolate để không dội máy chủ.
let healthCache:{ok:boolean;at:number}|null=null;
export function resetFreeToolHealthCache(){healthCache=null;}
export async function freeToolHealth({origin=DEFAULT_ORIGIN,fetchImpl=fetch,partnerKey}:Options={},now=Date.now()):Promise<boolean>{
 if(!partnerKey)return false;
 if(healthCache&&now-healthCache.at<60_000)return healthCache.ok;
 let ok=false;
 try{const r=await fetchImpl(new URL(origin).origin+"/",{method:"HEAD",redirect:"manual",signal:AbortSignal.timeout(5000)});ok=r.status<500;}catch{ok=false;}
 healthCache={ok,at:now};
 return ok;
}
export async function handleLimitedFreeToolRequest(request:Request,options:Options={},bucket?:Pick<R2Bucket,"get"|"put">){
 const action=new URL(request.url).pathname.split("/").pop()||"";
 if(action==="health"&&request.method==="GET")return Response.json({online:await freeToolHealth(options)},{headers:{"cache-control":"public, max-age=30"}});
 if(!["asset","cdr","enhance","remove-bg","white-bg","erase","album","video"].includes(action))return fail(404);
 if(request.method!==(action==="asset"?"GET":"POST"))return fail(405);
 if(!options.partnerKey)return fail(503);
 const admission=await admitFreeTool(request,bucket);
 if(admission.response)return admission.response;
 try{return await handleFreeToolRequest(request,options);}finally{await admission.release();}
}
