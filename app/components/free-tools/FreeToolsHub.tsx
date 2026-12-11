"use client";
import {useSiteContent} from "../SiteContentProvider";
import {safePublicHref} from "../../lib/storefront";
import Link from "next/link";
import Image from "next/image";
import {useEffect,useRef,useState,type PointerEvent} from "react";
import {Archive,Smartphone,FileImage,Scissors,Image as ImageIcon,Sparkles,Eraser,Images,Video,Upload,Download,Loader2,Check,RotateCcw,Menu,Layers,BookOpen,ArrowRight,MessageCircle,SlidersHorizontal,Monitor,MapPin} from "lucide-react";
import {freeTools,validateImageFile,downloadFileName,type FreeTool,type FreeAsset} from "../../lib/free-tools";
import {buildResultZip,ResultZipLimitError} from "../../lib/result-zip";
import {compressImage,convertHeic,whiteBackground,fileDataUrl} from "../../lib/browser-image-tools";
import {openPdf,renderPdfPageToPng,parsePageRange,pageFileName} from "../../lib/pdf-to-png";
import "./free-tools.css";
import PhotoEditor from "./PhotoEditor";
import CdrReader from "./CdrReader";
import {ZaloIcon} from "../icons";
import "./design-tools.css";
import "./approved-tools-layout.css";
const icons={archive:Archive,phone:Smartphone,file:FileImage,cut:Scissors,image:ImageIcon,sparkles:Sparkles,eraser:Eraser,images:Images,video:Video};
type Result=FreeAsset&{bytes?:number;detail?:string};
function bytes(n:number){return n<1024?`${n} B`:n<1048576?`${(n/1024).toFixed(0)} KB`:`${(n/1048576).toFixed(1)} MB`;}
export default function FreeToolsHub({initialTool}:{initialTool?:string}){
 const {contact,seasonalThemes}=useSiteContent();
 const [menuOpen,setMenuOpen]=useState(false);
 const [active,setActive]=useState<FreeTool>(()=>freeTools.find(t=>t.id===initialTool)||freeTools[0]);
 const workspace=useRef<HTMLDivElement>(null);
 function selectTool(id:string){const next=freeTools.find(tool=>tool.id===id);if(!next)return;setActive(next);setMenuOpen(false);window.history.replaceState(null,"","?tool="+next.id);requestAnimationFrame(()=>workspace.current?.scrollIntoView({block:"start",behavior:"instant"}));}
 const quickTools=[{id:"compress",label:"Nén ảnh"},{id:"remove-bg",label:"Tách nền"},{id:"pts",label:"PTS online"},{id:"cdr",label:"Đọc CDR"}];
 const zalo=safePublicHref(contact.zaloUrl),designMode=active.id==="pts"||active.id==="cdr";
 return <div className={"vp-tools vp-tools-approved"+(seasonalThemes.activeId==="tet"?" vp-tools-tet":"")} data-tools-layout="approved-demo" data-tools-revision="demo-match-2">
 <header className="vp-tools-header"><Link href="/" className="vp-tools-brand" aria-label="VinPrint trang chủ"><Image unoptimized src="/images/tet-2027/crops/logo.webp" alt="VinPrint" width={178} height={77} priority/><span>Tiện ích cho khách VinPrint</span></Link>{seasonalThemes.activeId==="tet"&&<Image unoptimized className="vp-tools-peach" src="/images/tools-demo-tet/peach.webp" alt="" width={230} height={70}/>}<nav aria-label="Tiện ích công cụ"><Link href="/" className="vp-tools-home">Trang chủ</Link><Link href="/mau-tem-moi">Kho mẫu</Link><Link className="vp-tools-guide" href="/huong-dan/chon-kich-thuoc-tem"><BookOpen size={18}/> Hướng dẫn</Link><a className="vp-tools-order" href={zalo} target="_blank" rel="noopener noreferrer"><Upload size={18}/> Gửi file đặt in</a></nav><button className="vp-tools-menu" type="button" aria-label={menuOpen?"Đóng danh sách công cụ":"Mở danh sách công cụ"} aria-expanded={menuOpen} aria-controls="tools-all-select" onClick={()=>setMenuOpen(v=>!v)}><Menu size={24}/></button></header>
 <main id="main-content" tabIndex={-1}>
 <section className="vp-tools-intro"><div className="vp-tools-intro-copy"><h1><span className="vp-tools-title-desktop">Chuẩn bị file đẹp. Sẵn sàng đặt in.</span><span className="vp-tools-title-mobile">Xử lý file, sẵn sàng in</span></h1><div className="vp-tools-intro-bottom"><p>Chọn công cụ, xử lý file và tải kết quả về máy.</p><span className="vp-tools-free"><Check size={15}/> Miễn phí · Không cần tài khoản</span></div></div>{seasonalThemes.activeId==="tet"&&<Image unoptimized className="vp-tools-intro-photo" src="/images/tools-demo-tet/hero.webp" alt="Túi quà Tết và tem đỏ vàng — ảnh minh họa AI" width={1400} height={700}/>}</section>
 <nav className="vp-tools-shortcuts" aria-label="Công cụ thường dùng">{quickTools.map(q=>{const tool=freeTools.find(t=>t.id===q.id)!;const Icon=icons[tool.icon];return <button type="button" key={q.id} aria-pressed={active.id===q.id} onClick={()=>selectTool(q.id)}><Icon size={22}/><span>{q.id==="pts"?<>PTS<br/>online</>:q.id==="cdr"?<>Đọc<br/>CDR</>:q.label}</span></button>;})}<button type="button" aria-expanded={menuOpen} aria-controls="tools-all-select" onClick={()=>setMenuOpen(v=>!v)}><Layers size={22}/><span>Tất cả<br/>công cụ</span></button></nav>
 <div className={"vp-tools-layout"+(designMode?" vp-tools-design-mode":"")}>
 <label id="tools-all-select" className={"vp-tools-mobile-select"+(menuOpen?" is-open":"")}>Chọn công cụ xử lý file<select aria-label="Chọn công cụ xử lý file" value={active.id} onChange={e=>selectTool(e.target.value)}>{["Thiết kế & bản vẽ","Chuẩn bị file","Chỉnh ảnh","Bán hàng"].map(group=><optgroup key={group} label={group}>{freeTools.filter(tool=>tool.group===group).map(tool=><option key={tool.id} value={tool.id}>{tool.name}</option>)}</optgroup>)}</select></label>
 <nav className="vp-tools-directory" aria-label="Chọn công cụ miễn phí"><p className="vp-tools-directory-title"><Layers size={21}/><strong>Công cụ xử lý file</strong></p>{["Thiết kế & bản vẽ","Chuẩn bị file","Chỉnh ảnh","Bán hàng"].map(group=><div key={group}><h2>{group}</h2>{freeTools.filter(t=>t.group===group).map(tool=>{const Icon=icons[tool.icon];return <button key={tool.id} aria-pressed={active.id===tool.id} onClick={()=>selectTool(tool.id)}><Icon size={19}/><span>{tool.name}</span></button>;})}</div>)}</nav>
 <div className="vp-tool-area" ref={workspace}>{active.id==="pts"?<PhotoEditor/>:active.id==="cdr"?<CdrReader/>:<ToolWorkspace key={active.id} tool={active}/>}</div>
 <aside className="vp-tools-print-rail" aria-labelledby="tools-print-title"><Image unoptimized className="vp-tools-rail-desktop-photo" src="/images/tools-demo-tet/print.webp" alt="Tay cầm tem đỏ viền vàng trên bao bì Tết — ảnh minh họa AI" width={1000} height={750} loading="lazy"/><Image unoptimized className="vp-tools-rail-mobile-photo" src="/images/tools-demo-tet/hero.webp" alt="Túi quà đỏ phong cách Tết — ảnh minh họa AI" width={1400} height={700} loading="lazy"/><div className="vp-tools-print-copy"><h2 id="tools-print-title"><span className="vp-tools-rail-desktop">Cần in từ ảnh này?</span><span className="vp-tools-rail-mobile">Xử lý xong?<br/>Gửi file đặt in</span></h2><ol><li><span>1</span><Upload size={18}/><p>Gửi file hoặc ảnh mẫu</p></li><li><span>2</span><Layers size={18}/><p>Thêm kích thước, số lượng</p></li><li><span>3</span><MessageCircle size={18}/><p>Nhận tư vấn trước khi in</p></li></ol><p className="vp-tools-print-attach"><span className="vp-tools-attach-full">Tải kết quả về máy, rồi đính kèm trong Zalo cùng kích thước và số lượng.</span><span className="vp-tools-attach-mobile">Gửi file, kích thước và số lượng cần in.</span></p><a className="vp-tools-print-cta" href={zalo} target="_blank" rel="noopener noreferrer"><ZaloIcon className="vp-tools-zalo-icon"/><span className="vp-tools-cta-desktop">Gửi file qua Zalo</span><span className="vp-tools-cta-mobile">Gửi qua Zalo</span></a><p className="vp-tools-print-note">Xưởng kiểm tra file trước khi in</p><Link className="vp-tools-print-guide" href="/huong-dan/chon-kich-thuoc-tem"><BookOpen size={18}/> Chưa rõ quy cách? <strong>Xem hướng dẫn</strong></Link></div></aside>
 </div>
 <ol className="vp-tools-workflow" aria-label="Các bước chuẩn bị file in">{[{icon:Monitor,title:"Chọn công cụ",text:"Chọn công cụ phù hợp để xử lý file."},{icon:SlidersHorizontal,title:"Xử lý & tải về",text:"Thiết lập, xử lý và tải file về máy."},{icon:Upload,title:"Gửi file đặt in",text:"Gửi file, kích thước và số lượng cần in."}].map((step,index)=><li key={step.title}><span>{index+1}</span><step.icon size={24}/><div><h2>{step.title}</h2><p>{step.text}</p></div>{index<2&&<ArrowRight size={17}/>}</li>)}</ol>

 <footer className="vp-tools-footer"><Link href="/" aria-label="VinPrint trang chủ"><Image unoptimized src="/images/tet-2027/crops/logo.webp" alt="VinPrint" width={178} height={77}/></Link><p>Tiện ích cho khách VinPrint</p><Link href="/lien-he"><MapPin size={18}/> Xưởng in VinPrint</Link><Link href="/san-pham"><Layers size={18}/> In ấn · Thiết kế · Xử lý file</Link><a href={zalo} target="_blank" rel="noopener noreferrer"><MessageCircle size={18}/> Liên hệ qua Zalo để được hỗ trợ</a><details className="vp-tools-limits"><summary>Thông tin sử dụng miễn phí</summary><p>Các tác vụ xử lý trên máy chủ giới hạn 12 lượt mỗi ngày cho một địa chỉ mạng; nén ảnh, HEIC, PDF và trình biên tập không tính vào lượt này.</p></details></footer>
 </main></div>;

}
type FileState="wait"|"run"|"done"|"error";
class BatchStop extends Error{}
const sleep=(ms:number,signal:AbortSignal)=>new Promise<void>((resolve,reject)=>{const timer=setTimeout(resolve,ms);signal.addEventListener("abort",()=>{clearTimeout(timer);reject(new DOMException("aborted","AbortError"));},{once:true});});
function ToolWorkspace({tool}:{tool:FreeTool}){
 const linkTool=tool.id==="album"||tool.id==="video";
 // Xóa vật thể cần tô từng ảnh và PDF chọn trang theo từng file nên giữ một file; công cụ máy chủ giới hạn 6 file mỗi lượt theo hạn mức miễn phí.
 const batchLimit=tool.id==="erase"||tool.id==="pdf"?1:tool.local?30:6;
 const [files,setFiles]=useState<File[]>([]),[preview,setPreview]=useState(""),[results,setResults]=useState<Result[]>([]);
 const file=files[0]||null;
 const [states,setStates]=useState<Record<number,FileState>>({}),[dragging,setDragging]=useState(false);
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[error,setError]=useState("");
 const [quality,setQuality]=useState(85),[maxSide,setMaxSide]=useState(0),[format,setFormat]=useState("image/webp"),[dpi,setDpi]=useState(150),[pages,setPages]=useState(""),[url,setUrl]=useState("");
 const [transparent,setTransparent]=useState(false);
 const [offline,setOffline]=useState(false);
 const {contact}=useSiteContent();
 // Công cụ chạy trên máy chủ: hỏi trước máy xử lý có đang bật không, để báo bảo trì thay vì báo lỗi sau khi khách đã tải file.
 useEffect(()=>{if(tool.local)return;const c=new AbortController();fetch("/api/free-tools/health",{signal:c.signal}).then(r=>r.ok?r.json() as Promise<{online?:boolean}>:{online:false}).then(d=>setOffline(d.online===false)).catch(()=>undefined);return ()=>c.abort();},[tool.local]);
 const [brush,setBrush]=useState(32),[marked,setMarked]=useState(false);
 const canvasRef=useRef<HTMLCanvasElement>(null),imageRef=useRef<HTMLImageElement>(null),drawing=useRef(false),lastPoint=useRef<{x:number;y:number}|null>(null);
 const controller=useRef<AbortController|null>(null),urls=useRef(new Set<string>()),blobs=useRef(new Map<string,Blob>()),alive=useRef(true),running=useRef(false);
 const [thumbs,setThumbs]=useState<Map<File,string>>(()=>new Map());
 useEffect(()=>{alive.current=true;const owned=urls.current,ownedBlobs=blobs.current;return ()=>{alive.current=false;controller.current?.abort();owned.forEach(u=>URL.revokeObjectURL(u));ownedBlobs.clear();};},[]);
 function objectUrl(blob:Blob){const value=URL.createObjectURL(blob);urls.current.add(value);blobs.current.set(value,blob);return value;}
 function release(value:string|undefined){if(!value)return;URL.revokeObjectURL(value);urls.current.delete(value);blobs.current.delete(value);}
 function resetResults(){for(const result of results){if(result.url.startsWith("blob:"))release(result.url);}setResults([]);setError("");setMessage("");setStates({});}
 function fileProblem(candidate:File){
  if(tool.id==="pdf")return !/\.pdf$/i.test(candidate.name)||candidate.size>50*1048576||!candidate.size?"Chọn PDF không rỗng, tối đa 50 MB.":"";
  if(tool.id==="heic")return !/\.(?:heic|heif)$/i.test(candidate.name)||candidate.size>20*1048576||!candidate.size?"Chọn ảnh HEIC/HEIF không rỗng, tối đa 20 MB.":"";
  return validateImageFile(candidate);
 }
 function choose(list:FileList|File[]|null|undefined){
  const incoming=list?Array.from(list):[];if(!incoming.length||busy)return;resetResults();
  const single=batchLimit===1,next=single?[]:[...files],nextThumbs=new Map(single?[]:thumbs);let skipped=0,reason="";
  if(single){thumbs.forEach(release);setPreview("");setMarked(false);}
  for(const candidate of incoming){
   const problem=fileProblem(candidate);if(problem){skipped++;reason=reason||problem;continue;}
   if(next.some(f=>f.name===candidate.name&&f.size===candidate.size&&f.lastModified===candidate.lastModified))continue;
   if(next.length>=batchLimit){skipped++;reason=reason||`Mỗi lượt tối đa ${batchLimit} file.`;continue;}
   next.push(candidate);if(tool.id!=="pdf"&&tool.id!=="heic")nextThumbs.set(candidate,objectUrl(candidate));
  }
  if(tool.id==="erase"&&next[0])setPreview(nextThumbs.get(next[0])||"");
  setFiles(next);setThumbs(nextThumbs);if(skipped)setError(next.length?`Đã bỏ qua ${skipped} file. ${reason}`:reason);
 }
 function removeFile(target:File){if(busy)return;release(thumbs.get(target));const rest=new Map(thumbs);rest.delete(target);setThumbs(rest);resetResults();setFiles(files.filter(f=>f!==target));if(tool.id==="erase"){setPreview("");setMarked(false);}}
 function clearFiles(){if(busy)return;thumbs.forEach(release);setThumbs(new Map());resetResults();setFiles([]);setPreview("");setMarked(false);}
 // Dán ảnh từ bộ nhớ tạm (Ctrl+V) vào công cụ đang mở.
 const chooseRef=useRef<(list:File[])=>void>(()=>undefined);
 useEffect(()=>{chooseRef.current=choose;});
 useEffect(()=>{if(linkTool)return;const onPaste=(event:ClipboardEvent)=>{const pasted=Array.from(event.clipboardData?.files||[]);if(pasted.length){event.preventDefault();chooseRef.current(pasted);}};window.addEventListener("paste",onPaste);return ()=>window.removeEventListener("paste",onPaste);},[linkTool]);
 function prepareMask(){const canvas=canvasRef.current,image=imageRef.current;if(canvas&&image){if(image.naturalWidth*image.naturalHeight>24_000_000){setError("Chọn ảnh nhỏ hơn 24 triệu điểm ảnh để xử lý ổn định.");setFiles([]);return;}canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const ctx=canvas.getContext("2d");if(ctx){ctx.fillStyle="#000";ctx.fillRect(0,0,canvas.width,canvas.height);}setMarked(false);}}
 function point(event:PointerEvent<HTMLCanvasElement>){const c=event.currentTarget,r=c.getBoundingClientRect();return {x:(event.clientX-r.left)/r.width*c.width,y:(event.clientY-r.top)/r.height*c.height};}
 function paint(event:PointerEvent<HTMLCanvasElement>){if(!drawing.current)return;const c=event.currentTarget,ctx=c.getContext("2d");if(!ctx)return;const now=point(event),last=lastPoint.current||now;ctx.strokeStyle="#fff";ctx.fillStyle="#fff";ctx.lineCap="round";ctx.lineJoin="round";ctx.lineWidth=brush*c.width/c.getBoundingClientRect().width;ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(now.x+.01,now.y+.01);ctx.stroke();lastPoint.current=now;setMarked(true);}
 const stem=(name:string)=>name.replace(/\.[^.]+$/,"");
 /** Gọi công cụ trên máy chủ; khi chạm giới hạn theo phút thì tự chờ rồi thử lại, chạm giới hạn ngày thì dừng cả lượt. */
 async function callServer(body:BodyInit,headers:Record<string,string>|undefined,signal:AbortSignal,label:string){
  for(let attempt=0;;attempt++){
   const response=await fetch(`/api/free-tools/${tool.id}`,{method:"POST",body,headers,signal});
   const data=await response.json().catch(()=>({})) as {success?:boolean;message?:string;assets?:Result[]};
   if(response.ok&&data.success&&data.assets)return data.assets;
   const wait=Number(response.headers.get("retry-after")||0);
   if(response.status===429&&wait>0&&wait<=120&&attempt<4){for(let left=wait+1;left>0;left--){if(alive.current)setMessage(`${label} Đang chờ lượt xử lý miễn phí, còn ${left} giây…`);await sleep(1000,signal);}continue;}
   if(response.status===429&&wait>120)throw new BatchStop(data.message||"Đã hết lượt xử lý miễn phí hôm nay.");
   throw Error(data.message||"Chưa xử lý được. Hãy thử lại sau.");
  }
 }
 async function processFile(source:File,signal:AbortSignal,label:string):Promise<Result[]>{
  if(tool.id==="compress"){const blob=await compressImage(source,quality/100,maxSide,format);return [{url:objectUrl(blob),name:`vinprint-${stem(source.name)}.${format==="image/jpeg"?"jpg":format==="image/png"?"png":"webp"}`,type:"image",bytes:blob.size,detail:blob.size<source.size?`giảm ${Math.round((1-blob.size/source.size)*100)}%`:undefined}];}
  if(tool.id==="heic"){const converted=await convertHeic(source);return converted.map((blob,i)=>({url:objectUrl(blob),name:`vinprint-${stem(source.name)}${converted.length>1?"-"+(i+1):""}.jpg`,type:"image" as const,bytes:blob.size}));}
  const form=new FormData();form.set("file",source);
  const assets=await callServer(form,undefined,signal,label);
  if(tool.id==="white-bg"){const response=await fetch(assets[0].url,{signal});if(!response.ok)throw Error("Chưa tải được ảnh kết quả.");const blob=await whiteBackground(await response.blob());return [{url:objectUrl(blob),name:`vinprint-${stem(source.name)}-nen-trang.png`,type:"image",bytes:blob.size}];}
  return files.length>1?assets.map(asset=>({...asset,name:`vinprint-${stem(source.name)}-${asset.name}`})):assets;
 }
 async function run(){
  if(running.current||(!file&&!linkTool))return;
  if(tool.id==="erase"&&!marked){setError("Tô lên vùng cần xóa trước khi xử lý.");return;}
  running.current=true;resetResults();setBusy(true);controller.current=new AbortController();const signal=controller.current.signal;
  try{
   if(tool.id==="pdf"&&file){
    const {doc}=await openPdf(file);try{const selection=parsePageRange(pages,doc.numPages);if(selection.error)throw Error(selection.error);if(selection.pages.length>20)throw Error("Mỗi lượt tối đa 20 trang. Nhập khoảng trang cần xuất.");const output:Result[]=[];let reduced=false;for(const number of selection.pages){if(signal.aborted||!alive.current)return;setMessage(`Đang xuất trang ${number} (${output.length+1}/${selection.pages.length})…`);const result=await renderPdfPageToPng(doc,number,{dpi,transparent});if(signal.aborted||!alive.current)return;output.push({url:objectUrl(result.blob),name:pageFileName(file.name,number,doc.numPages),type:"image",bytes:result.blob.size,detail:`${result.width}×${result.height}px · ${result.dpi} DPI`});if(result.reduced)reduced=true;}setResults(output);setMessage(`Đã xuất ${output.length} trang PNG.${reduced?" Độ phân giải đã giảm theo giới hạn thiết bị; xem DPI thực tế dưới từng ảnh.":""}`);}finally{await doc.destroy();}
   }else if(linkTool||tool.id==="erase"){
    const body=JSON.stringify(linkTool?{url:url.trim()}:{image:await fileDataUrl(file!),mask:canvasRef.current?.toDataURL("image/png")});
    setMessage("Đang xử lý yêu cầu…");const output=await callServer(body,{"content-type":"application/json"},signal,"");if(!alive.current)return;
    setResults(output);setMessage(`Đã xử lý ${output.length} kết quả.`);
   }else{
    const output:Result[]=[],failed:string[]=[];let saved=0,original=0;
    for(let index=0;index<files.length;index++){
     const source=files[index],label=files.length>1?`Đang xử lý ${index+1}/${files.length}: ${source.name}.`:"Đang xử lý…";
     if(signal.aborted||!alive.current)return;setStates(current=>({...current,[index]:"run"}));setMessage(label);
     try{const items=await processFile(source,signal,label);if(!alive.current)return;output.push(...items);setResults([...output]);setStates(current=>({...current,[index]:"done"}));if(tool.id==="compress"){original+=source.size;saved+=source.size-(items[0].bytes||0);}}
     catch(err){if(signal.aborted)throw err;setStates(current=>({...current,[index]:"error"}));if(err instanceof BatchStop){failed.push(err.message);for(let rest=index+1;rest<files.length;rest++)setStates(current=>({...current,[rest]:"error"}));break;}failed.push(`${source.name}: ${tool.local?"không đọc được file":err instanceof Error?err.message:"chưa xử lý được"}`);}
    }
    if(!alive.current)return;
    if(!output.length)throw Error(failed[0]||"Chưa xử lý được yêu cầu.");
    setMessage(tool.id==="compress"?(saved>0?`Đã nén ${files.length-failed.length} ảnh, giảm ${Math.round(saved/original*100)}% dung lượng.`:"Đã xuất ảnh. File không nhỏ hơn bản gốc; anh có thể giảm chất lượng hoặc cạnh dài."):tool.id==="heic"?`Đã chuyển ${files.length-failed.length} ảnh sang JPG.`:`Đã xử lý ${output.length} kết quả.`);
    if(failed.length)setError(`Có ${failed.length} file chưa xử lý được. ${failed[0]}`);
   }
  }catch(err){if(alive.current){setMessage("");setError(signal.aborted?"Đã dừng chờ kết quả.":tool.local?(tool.id==="pdf"&&/password/i.test(String(err))?"PDF có mật khẩu. Hãy mở khóa file trước khi chuyển.":err instanceof Error&&/Chọn|Chưa|Mỗi lượt|trang|File chỉ|Không hiểu|không đọc/.test(err.message)?err.message:"Không đọc được file này. Hãy thử file khác."):err instanceof Error?err.message:"Chưa xử lý được yêu cầu.");}}
  finally{running.current=false;if(alive.current)setBusy(false);}
 }
 async function resultBlob(url:string){const local=blobs.current.get(url);if(local)return local;const response=await fetch(url);if(!response.ok)throw Error();return response.blob();}
 async function download(result:Result){try{const blob=await resultBlob(result.url);if(!alive.current)return;const link=document.createElement("a");link.href=objectUrl(blob);link.download=downloadFileName(result.name,blob.type);link.click();}catch{setError("Chưa tải được file. Anh thử lại nhé.");}}
 async function downloadZip(){
  if(running.current||!results.length)return;
  running.current=true;setError("");setBusy(true);controller.current=new AbortController();const signal=controller.current.signal;
  try{const blob=await buildResultZip(results,resultBlob,{signal});if(!alive.current||signal.aborted)return;const href=objectUrl(blob),link=document.createElement("a");link.href=href;link.download="vinprint-ket-qua.zip";document.body.appendChild(link);link.click();link.remove();setTimeout(()=>release(href),60_000);}
  catch(err){if(alive.current)setError(signal.aborted?"Đã dừng tạo ZIP. Các ảnh kết quả vẫn được giữ lại.":err instanceof ResultZipLimitError?err.message:"Chưa tải được ZIP. Anh thử lại hoặc tải từng file nhé.");}
  finally{running.current=false;if(alive.current)setBusy(false);}
 }

 return <section className="vp-tool-workspace" aria-labelledby="tool-title"><div className="vp-tool-title"><div><span className="vp-tools-kicker">{tool.group}</span><h2 id="tool-title">{tool.name}</h2><p>{tool.id==="compress"?"Giảm dung lượng, giữ đúng tỷ lệ ảnh.":tool.description}</p></div><span className="vp-tools-free">Miễn phí</span></div>
 {linkTool?<label className="vp-tool-url">Liên kết {tool.id==="album"?"sản phẩm":"video công khai"}<input type="url" value={url} onChange={e=>setUrl(e.target.value)} disabled={busy} placeholder={tool.id==="album"?"https://shopee.vn/…":"https://www.tiktok.com/…"}/><small>{tool.id==="album"?"Hỗ trợ Shopee, Tiki, Lazada, TikTok Shop, Taobao và 1688.":"Hỗ trợ TikTok, Douyin, Facebook/Reels, Instagram và YouTube. Một số liên kết có thể bị nền tảng hạn chế."}</small></label>:<label className={"vp-tool-upload"+(dragging?" is-dragging":"")+(files.length&&batchLimit>1?" is-compact":"")} onDragOver={e=>{e.preventDefault();setDragging(true);}} onDragLeave={()=>setDragging(false)} onDrop={e=>{e.preventDefault();setDragging(false);choose(e.dataTransfer.files);}}><span className="vp-tool-upload-art"><ImageIcon size={43}/><span><Upload size={19}/></span></span><strong>{batchLimit===1?(file?file.name:"Chọn file hoặc kéo thả vào đây"):files.length?"Thêm file":"Kéo ảnh vào đây"}</strong>{!files.length&&<span className="vp-tool-upload-subtitle">hoặc chọn {batchLimit>1?"nhiều ảnh":"file"} từ thiết bị</span>}{!files.length&&<span className="vp-tool-choose-file"><Upload size={17}/> {tool.id==="pdf"?"Chọn PDF":"Chọn ảnh"}</span>}<span className={"vp-tool-file-requirements-desktop"+(batchLimit===1&&file?" is-selected":"")}>{batchLimit===1&&file?bytes(file.size):<>{tool.id==="pdf"?"PDF · tối đa 50 MB":tool.id==="heic"?"HEIC/HEIF · tối đa 20 MB mỗi ảnh":"JPG, PNG, WebP · tối đa 12 MB mỗi ảnh"}{batchLimit>1?` · tối đa ${batchLimit} file mỗi lượt`:""}</>}</span>{!(batchLimit===1&&file)&&<span className="vp-tool-file-requirements-mobile">{tool.id==="pdf"?"PDF · tối đa 50 MB":tool.id==="heic"?`HEIC/HEIF · 20 MB/ảnh · ${batchLimit} file`:`JPG, PNG, WebP · 12 MB/ảnh${batchLimit>1?" · "+batchLimit+" file":""}`}</span>}{batchLimit>1&&!files.length&&<span className="vp-tool-upload-hint">Dán ảnh bằng Ctrl+V cũng được</span>}<input aria-label="Chọn file để xử lý" type="file" multiple={batchLimit>1} disabled={busy} accept={tool.id==="pdf"?"application/pdf,.pdf":tool.id==="heic"?".heic,.heif":"image/jpeg,image/png,image/webp"} onChange={e=>{choose(e.target.files);e.currentTarget.value="";}}/></label>}
 {batchLimit>1&&files.length>0&&<div className="vp-tool-files" aria-label="File đã chọn"><div className="vp-tool-files-head"><strong>{files.length}/{batchLimit} file · {bytes(files.reduce((sum,f)=>sum+f.size,0))}</strong><button type="button" disabled={busy} onClick={clearFiles}>Xóa hết</button></div><ul>{files.map((item,index)=>{const state=states[index],thumb=thumbs.get(item);return <li key={item.name+item.size+item.lastModified} data-state={state||"idle"}>{thumb?<Image unoptimized src={thumb} alt="" width={56} height={56}/>:<span className="vp-tool-file-icon"><FileImage size={22}/></span>}<span className="vp-tool-file-name">{item.name}<small>{bytes(item.size)}{state==="run"?" · đang xử lý…":state==="done"?" · xong":state==="error"?" · lỗi":""}</small></span>{state==="run"?<Loader2 size={16} className="animate-spin"/>:state==="done"?<Check size={16}/>:<button type="button" aria-label={"Bỏ "+item.name} disabled={busy} onClick={()=>removeFile(item)}>×</button>}</li>;})}</ul></div>}
 {preview&&<div className={"vp-tool-preview "+(tool.id==="erase"?"vp-eraser":"")}><Image ref={imageRef} unoptimized src={preview} alt="Ảnh gốc" width={800} height={600} onLoad={prepareMask}/>{tool.id==="erase"&&<canvas aria-label="Tô vùng cần xóa" ref={canvasRef} onPointerDown={e=>{if(busy)return;drawing.current=true;lastPoint.current=null;e.currentTarget.setPointerCapture(e.pointerId);paint(e);}} onPointerMove={paint} onPointerUp={()=>{drawing.current=false;lastPoint.current=null;}} onPointerCancel={()=>{drawing.current=false;}}/>}</div>}
 <div className="vp-tool-settings">{tool.id==="compress"&&<><label>Định dạng<select aria-label="Định dạng ảnh" value={format} onChange={e=>setFormat(e.target.value)} disabled={busy}><option value="image/webp">WebP</option><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></label><label className="vp-tool-quality"><span>Chất lượng<strong>{quality}%</strong></span><input aria-label="Chất lượng ảnh" type="range" min="30" max="100" value={quality} onChange={e=>setQuality(Number(e.target.value))} disabled={busy||format==="image/png"}/></label><label>Kích thước<select aria-label="Kích thước ảnh" value={maxSide} onChange={e=>setMaxSide(Number(e.target.value))} disabled={busy}><option value={0}>Giữ nguyên</option><option value={2400}>2400 px</option><option value={1600}>1600 px</option><option value={1000}>1000 px</option></select></label></>}{tool.id==="pdf"&&<><label className="vp-pdf-alpha"><input type="checkbox" checked={transparent} onChange={e=>setTransparent(e.target.checked)} disabled={busy}/> Nền trong suốt</label><label>Độ phân giải<select aria-label="Độ phân giải PDF" value={dpi} onChange={e=>setDpi(Number(e.target.value))} disabled={busy}>{[96,150,300,600].map(value=><option key={value} value={value}>{value} DPI</option>)}</select></label><label>Trang cần xuất<input value={pages} onChange={e=>setPages(e.target.value)} placeholder="Ví dụ: 1-3, 5 (tối đa 20 trang)" disabled={busy}/></label></>}{tool.id==="erase"&&<><label>Cỡ cọ {brush}px<input aria-label="Cỡ cọ" type="range" min="8" max="100" value={brush} onChange={e=>setBrush(Number(e.target.value))} disabled={busy}/></label><button disabled={busy||!file} onClick={prepareMask}><RotateCcw size={15}/>Xóa vùng đã tô</button></>}</div>
 {offline&&<p className="vp-tool-maintenance" role="status">Công cụ này đang bảo trì, anh/chị thử lại sau ít phút. Cần gấp thì gửi file qua <a href={safePublicHref(contact.zaloUrl)} target="_blank" rel="noreferrer">Zalo {contact.phoneDisplay}</a>, xưởng xử lý giúp.</p>}
 {tool.id==="compress"&&<p className="vp-tool-format-note">PNG và WebP giữ nền trong suốt; JPG dùng nền trắng.</p>}
 <div className="vp-tool-actions"><button className="vp-tool-primary" disabled={offline||busy||(!linkTool&&!file)||(linkTool&&!url.trim())} onClick={()=>void run()}>{busy?<Loader2 size={18} className="animate-spin"/>:tool.id==="compress"?<Download size={18}/>:<Sparkles size={18}/>} {busy?"Đang xử lý…":tool.id==="album"?"Lấy album ảnh":tool.id==="video"?"Lấy video":tool.id==="compress"?(files.length>1?`Nén ${files.length} ảnh`:"Nén ảnh miễn phí"):files.length>1?`Xử lý ${files.length} file`:"Xử lý miễn phí"}</button>{busy&&<button onClick={()=>controller.current?.abort()}>Dừng</button>}{!busy&&results.length>1&&<button className="vp-tool-zip" onClick={()=>void downloadZip()}><Archive size={16}/>Tải tất cả ({results.length}) dạng ZIP</button>}</div><p className="vp-tool-privacy">{tool.local?(tool.id==="compress"?"Với nén ảnh, file được xử lý ngay trên thiết bị.":"File được xử lý ngay trên thiết bị, không tải lên máy chủ."):"Chỉ gửi file hoặc liên kết khi anh bấm xử lý. Tải kết quả về kiểm tra trước khi gửi in."}{!tool.local&&batchLimit>1?" Xử lý lần lượt từng ảnh; miễn phí 12 lượt mỗi ngày, mỗi phút 6 lượt.":""}</p><p role="status" className="vp-tool-status">{message}</p>{error&&<p role="alert" className="vp-tool-error">{error}</p>}
 {results.length>0&&<section className="vp-tool-results" aria-label="Kết quả xử lý"><div className="vp-results-heading"><h3>Kết quả ({results.length})</h3>{results.length>1&&<button disabled={busy} onClick={()=>void downloadZip()}><Archive size={16}/>Tải tất cả ZIP</button>}</div><div className="vp-tool-result-grid">{results.map(result=><article key={result.url}>{result.type==="image"?<Image unoptimized src={result.url} alt="Ảnh kết quả" width={600} height={450}/>:<video controls src={result.url} preload="metadata"/>}<p>{result.name}{result.detail?" · "+result.detail:""}{result.bytes?" · "+bytes(result.bytes):""}</p><button onClick={()=>void download(result)}><Download size={16}/>Tải kết quả</button></article>)}</div><aside className="vp-tool-result-order" aria-label="Đặt in từ kết quả"><div><h3>Đã có file đẹp, gửi xưởng kiểm tra in</h3><p>Tải kết quả về máy, rồi đính kèm trong Zalo cùng kích thước và số lượng cần in.</p></div><a href={safePublicHref(contact.zaloUrl)} target="_blank" rel="noopener noreferrer">Gửi file đặt in qua Zalo →</a></aside></section>}
 </section>;
}
