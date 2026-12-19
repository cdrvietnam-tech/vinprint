"use client";
import {useState,useRef,useEffect,type CSSProperties} from "react";
import {ArrowRight,Ruler,Layers,Info,MessageCircle,X,ZoomIn,Package} from "lucide-react";
import {productApplication} from "../../lib/product-visuals";
import type {Product} from "../../lib/products";
import {familyHeroFrame,type ProductFamilyVisual} from "../../lib/product-family-visuals";
import ProductFamilyPhoto,{type FamilyPhotoView} from "./ProductFamilyPhoto";
import "./product-family.css";
const materials:Record<string,string>={"tem-giay":"Decal giấy","tem-nhua-chong-nuoc":"Decal nhựa","tem-nhua-trong":"Decal trong","tem-bac":"Bề mặt ánh bạc","tem-vang":"Bề mặt ánh vàng","tem-7-mau":"Decal hologram","tem-bao-hanh":"Trao đổi tem vỡ hoặc tem dai theo nhu cầu","tem-phu-san-pham":"Giấy hoặc nhựa, theo bao bì","sticker-trang-tri":"Decal theo nơi sử dụng"};
export default function ProductFamilyShowcase({product,visual,zalo,onQuote,onApplicationQuote}:{product:Product;visual:ProductFamilyVisual;zalo:string;onQuote:()=>void;onApplicationQuote:()=>void}){
 const[view,setView]=useState<"overview"|"detail"|"application">("overview"),[zoomView,setZoomView]=useState<FamilyPhotoView>("overview"),[open,setOpen]=useState(false);const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{if(!open){dialog.current?.close();return;}const previous=document.documentElement.style.overflow;document.documentElement.style.overflow="hidden";dialog.current?.showModal();return()=>{document.documentElement.style.overflow=previous;};},[open]);
 const zoom=(selected:FamilyPhotoView)=>{setZoomView(selected);setOpen(true);};
 const sampleCode=productApplication(product,true).code;
 const frame=familyHeroFrame(visual),style={"--family-hero-ratio":frame[2]+" / "+frame[3]} as CSSProperties;
 const views=[{id:"overview" as const,label:"Tổng thể"},{id:"detail" as const,label:"Chi tiết"},{id:"application" as const,label:"Ứng dụng"}];
 return <div className="uv-showcase product-family-showcase" data-product-family-showcase={product.slug} style={style}>
  <section className="uv-presentation"><figure className="uv-gallery" data-product-gallery data-view={view}>
   <div className="vp-dossier-current" id="product-image-view"><button type="button" className="uv-main-photo vp-visual-photo" onClick={()=>zoom(view)} aria-label={"Xem ảnh lớn: "+product.name}><ProductFamilyPhoto visual={visual} view={view} alt={product.name+" — ảnh mẫu minh họa AI"}/><span className="uv-zoom"><ZoomIn/>Xem ảnh lớn</span></button></div>
   <div className="uv-thumbs" role="group" aria-label="Góc xem sản phẩm">{views.map(item=><button type="button" key={item.id} aria-pressed={view===item.id} aria-controls="product-image-view" onClick={()=>setView(item.id)}><ProductFamilyPhoto visual={visual} view={item.id} alt=""/><span>{item.label}</span></button>)}</div>
   <figcaption className="uv-photo-note">{view==="detail"?"Phóng to từ ảnh minh họa đã duyệt; không thay thế mẫu vật liệu thật.":"Ảnh mẫu minh họa AI. Xưởng xác nhận màu và vật liệu trước khi in."}</figcaption>
  </figure><div className="uv-buy"><h1>{product.name}</h1><p className="uv-lead">{product.description}</p><p className="uv-subtitle">In theo thiết kế của bạn</p><strong className="uv-price">{product.priceLabel}</strong><p className="uv-price-note">Giá tham khảo, xác nhận theo quy cách.</p>
   <dl className="uv-facts"><div><Package/><dt>Ứng dụng:</dt><dd>{product.uses.slice(0,3).join(", ")}</dd></div><div><Ruler/><dt>Kích thước:</dt><dd>Theo file thiết kế</dd></div><div><Layers/><dt>Chất liệu:</dt><dd>{materials[product.slug]}</dd></div></dl>
   <div className="uv-actions"><button type="button" data-product-hero-quote={product.slug} onClick={onQuote}>Nhận báo giá <ArrowRight/></button><a href={zalo} target="_blank" rel="noreferrer"><MessageCircle/>Gửi file qua Zalo</a></div><p className="uv-order-note"><Info/>Gửi kích thước và số lượng để xưởng kiểm tra.</p>
  </div></section>
  <section className="uv-applications" id="mau-ung-dung"><div className="uv-section-heading"><h2>Ứng dụng trên sản phẩm</h2><p>Demo thiết kế · Ảnh minh họa AI</p></div><div className="uv-application-grid"><button type="button" data-visual-sample={sampleCode} data-visual-quote={sampleCode} onClick={onApplicationQuote} aria-label={"Chọn mẫu ứng dụng "+product.name+" và báo giá"}><ProductFamilyPhoto visual={visual} view="application" alt={"Ứng dụng "+product.name+" — ảnh minh họa AI"}/></button><button type="button" onClick={()=>zoom("surface")} aria-label="Xem bề mặt in"><ProductFamilyPhoto visual={visual} view="surface" alt={"Bề mặt "+product.name+" — ảnh minh họa AI"}/></button></div></section>
  <details className="vp-dossier-spec-toggle uv-spec-toggle"><summary>Chất liệu & quy cách đặt in</summary><dl className="vp-dossier-specs" aria-label="Thông tin đặt in"><div><dt>Loại tem</dt><dd>{materials[product.slug]}</dd></div><div><dt>Dùng cho</dt><dd>{product.uses.join(", ")}</dd></div><div><dt>Kích thước</dt><dd>Ghi ngang × cao hoặc đường kính.</dd></div><div><dt>Cách cắt</dt><dd>Xưởng xác nhận theo file, số lượng và nhu cầu sử dụng.</dd></div></dl></details>
  <dialog ref={dialog} className="uv-preview" aria-label={"Ảnh minh họa: "+product.name} onClose={()=>setOpen(false)} onClick={event=>{if(event.target===event.currentTarget){const r=event.currentTarget.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)setOpen(false);}}}><div className="uv-preview-head"><h2>{product.name}</h2><button type="button" aria-label="Đóng ảnh sản phẩm" onClick={()=>setOpen(false)}><X/></button></div>{open&&<ProductFamilyPhoto visual={visual} view={zoomView} alt={product.name+" — ảnh minh họa AI"}/>}<p>Ảnh minh họa AI. Xem mẫu vật liệu thực tế để xác nhận màu và hiệu ứng trước khi đặt in.</p></dialog>
  <a className="vp-detail-source" href={product.source} target="_blank" rel="noreferrer">Xem sản phẩm tại shop</a>
 </div>;
}
