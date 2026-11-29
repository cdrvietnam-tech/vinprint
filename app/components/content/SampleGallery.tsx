"use client";
import Image from "next/image";import Link from "next/link";import {useId,useRef,useState,useEffect} from "react";import {ArrowUpRight,ZoomIn,X,ArrowRight} from "lucide-react";
import {useSiteContent} from "../SiteContentProvider";import {safePublicHref} from "../../lib/storefront";import {sampleGroups,labelSamples,homepageSamples,sampleImageUrl,type SampleGroup,type LabelSample} from "../../lib/sample-gallery";import type {ManagedMediaItem} from "../../lib/media-collections";import "./sample-gallery.css";
import QuoteRequestForm from "../storefront/QuoteRequestForm";
import {matchesCatalogText} from "../../lib/catalog-search";
import {quoteMaterialFromHref} from "../../lib/catalog-order";
export default function SampleGallery({items,compact=false,initialGroup="all"}:{items:ManagedMediaItem[];compact?:boolean;initialGroup?:string}){
 const {contact}=useSiteContent(),id=useId(),dialog=useRef<HTMLDialogElement>(null);
 const [group,setGroup]=useState<SampleGroup>(()=>sampleGroups.some(g=>g.id===initialGroup)?initialGroup as SampleGroup:"all");
 const [query,setQuery]=useState("");
 const [selected,setSelected]=useState<LabelSample|null>(null),[mode,setMode]=useState<"image"|"choose">("choose");
 const [busy,setBusy]=useState(false);
 const body=useRef<HTMLDivElement>(null);
 const all=labelSamples(items),filtered=all.filter(i=>(group==="all"||i.group===group)&&matchesCatalogText(i.title+" "+i.category+" "+i.code+" "+i.code.replace(/-/g,""),query)),visible=group==="all"?homepageSamples(filtered,compact?4:filtered.length):compact?filtered.slice(0,4):filtered;
 const groups=sampleGroups.filter(g=>g.id==="all"||g.id===group||all.some(i=>i.group===g.id));
 useEffect(()=>{
  if(!selected)return;
  const root=document.documentElement,rootOverflow=root.style.overflow,bodyOverflow=document.body.style.overflow;
  root.style.overflow="hidden";document.body.style.overflow="hidden";
  if(!dialog.current?.open)dialog.current?.showModal();
  return ()=>{root.style.overflow=rootOverflow;document.body.style.overflow=bodyOverflow;};
 },[selected]);
 function open(sample:LabelSample,nextMode:"image"|"choose"="choose"){
  setSelected(sample);setMode(nextMode);
 }
 function changeMode(nextMode:"image"|"choose"){
  setMode(nextMode);body.current?.scrollTo({top:0});
 }
 return <section className={"vp-samples "+(compact?"vp-samples-home":"vp-samples-page")} id={compact?"mau-thuc-te":undefined} aria-labelledby={id+"-heading"}>
 <div className="vp-samples-heading"><div><h2 id={id+"-heading"}>{compact?"Những mẫu tem đang hot":"Chọn theo ứng dụng"}</h2><p>{compact?"Gợi ý mẫu tem nổi bật cho chai lọ, hộp quà và sản phẩm mùa Tết.":"Chọn nhóm phù hợp, xem rõ mẫu rồi trao đổi theo bao bì thực tế."}</p></div>{compact&&<Link prefetch={false} href="/mau-tem-moi">Xem toàn bộ kho mẫu <ArrowUpRight size={18}/></Link>}</div>
 <div className="vp-library-controls"><label className="vp-sample-search"><span className="sr-only">Tìm mẫu trong kho</span><input type="search" maxLength={80} placeholder="Tên mẫu hoặc mã MT…" value={query} onChange={e=>setQuery(e.target.value)}/></label><label className="vp-sample-mobile-filter"><span>Loại mẫu</span><select value={group} onChange={e=>setGroup(e.target.value as SampleGroup)}>{groups.map(g=><option key={g.id} value={g.id}>{g.label} ({g.id==="all"?all.length:all.filter(i=>i.group===g.id).length})</option>)}</select></label></div>
 <div className="vp-sample-filters" role="group" aria-label="Lọc mẫu tem theo ứng dụng">{groups.map(g=><button key={g.id} aria-pressed={group===g.id} onClick={()=>setGroup(g.id)}>{g.label}<span>{g.id==="all"?all.length:all.filter(i=>i.group===g.id).length}</span></button>)}</div>
 <p className="vp-sample-count" role="status">{visible.length?`Đang xem ${visible.length}${compact&&filtered.length>visible.length?" trong "+filtered.length:""} mẫu`:(all.length?"Chưa có mẫu trong nhóm này":"Thư viện mẫu đang được cập nhật")}</p>
 {visible.length?<div className={"vp-sample-board "+(compact&&group==="all"?"vp-sample-board-home":"")}>{visible.map((sample,index)=><article className={compact&&group==="all"&&index===0?"vp-sample-card vp-sample-feature":"vp-sample-card"} key={sample.id} data-sample-id={sample.id}>
 <button className="vp-sample-visual" onClick={()=>open(sample,"image")} aria-label={"Xem ảnh lớn: "+sample.title}><Image unoptimized src={safePublicHref(sample.src,"/images/hero-products.webp")} width={640} height={800} loading="lazy" alt={sample.title+" — "+sample.notice.toLowerCase()}/><span className="vp-sample-zoom"><ZoomIn size={16}/> Xem rõ mẫu</span></button>
 <div className="vp-sample-copy"><div className="vp-sample-meta"><span>{sampleGroups.find(g=>g.id===sample.group)?.label}</span><span>{sample.code}</span></div><h3><button onClick={()=>open(sample)}>{sample.title}</button></h3><p>{sample.description}</p><button className="vp-sample-select" onClick={()=>open(sample)}>Chọn mẫu & báo giá <ArrowRight size={16}/></button></div></article>)}</div>:<div className="vp-samples-empty"><p>{all.length?"Thử nhóm khác để tìm ý tưởng phù hợp.":"Bạn vẫn có thể gửi ảnh bao bì để VinPrint tư vấn."}</p>{all.length?<button onClick={()=>{setGroup("all");setQuery("");}}>Xem tất cả mẫu</button>:<Link href="/san-pham">Xem các loại tem nhãn</Link>}</div>}
 <div className="vp-samples-note"><p>Hình tham khảo về bố cục và ứng dụng. Màu, chất liệu, kích thước và giá được xác nhận riêng trước khi in.</p><Link href="/huong-dan/chon-kich-thuoc-tem">Chưa rõ kích thước? Xem cách đo</Link></div>
 <dialog ref={dialog} className={"vp-sample-dialog vp-sample-dialog-"+mode} aria-labelledby={id+"-dialog-title"} onClose={()=>setSelected(null)} onClick={e=>{if(e.target===e.currentTarget&&!busy)dialog.current?.close();}} onCancel={e=>{if(busy)e.preventDefault();}}>
 {selected&&<>
  <header className="vp-sample-dialog-header">
   <div><span className="vp-sample-code">{selected.code} · {selected.notice}</span><h2 id={id+"-dialog-title"}>{selected.title}</h2></div>
   <button className="vp-sample-close" disabled={busy} onClick={()=>dialog.current?.close()} aria-label="Đóng ảnh mẫu"><X size={22}/></button>
  </header>
  <div ref={body} className="vp-sample-dialog-grid">
   <div className="vp-sample-full-image"><Image unoptimized src={safePublicHref(selected.src,"/images/hero-products.webp")} alt={selected.title} width={1000} height={1000}/>{mode==="choose"&&<button className="vp-sample-preview-zoom" onClick={()=>changeMode("image")}><ZoomIn size={16}/> Xem ảnh lớn</button>}</div>
   {mode==="choose"&&<div className="vp-sample-dialog-copy">
    <p className="vp-sample-intro">Điền thông số nếu đã biết, hoặc để trống để xưởng tư vấn.</p>
    <QuoteRequestForm key={selected.id} idPrefix="sample-" showSample={false} source="sample_gallery" zaloUrl={contact.zaloUrl} onBusyChange={setBusy} initial={{product:selected.title,material:quoteMaterialFromHref(selected.href),sampleCode:selected.code,sampleTitle:selected.title,sampleImage:sampleImageUrl(selected)}}/>
    <Link className="vp-sample-product" href={safePublicHref(selected.href,"/san-pham")}>Xem chất liệu và quy cách in <ArrowUpRight size={16}/></Link>
   </div>}
  </div>
  {mode==="image"&&<footer className="vp-sample-dialog-footer">
   {mode==="image"&&<button className="vp-sample-primary" onClick={()=>changeMode("choose")}>Dùng mẫu này <ArrowRight size={18}/></button>}
  </footer>}
 </>}
 </dialog>
 </section>;
}
