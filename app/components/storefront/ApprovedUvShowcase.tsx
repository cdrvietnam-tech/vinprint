"use client";
import Image from "next/image";
import {useState,useRef,useEffect,type CSSProperties} from "react";
import {ArrowRight,CupSoda,Ruler,Layers,Info,MessageCircle,X,ZoomIn} from "lucide-react";
import type {Product} from "../../lib/products";
const asset="/images/approved-demos/uv-dtf-tet.webp";
const crops={overview:[230,120,714,462],detail:[754,400,183,183],application:[245,770,610,244],surface:[875,770,626,244]} as const;
type View="overview"|"detail"|"application";
function DemoPhoto({view,alt}:{view:keyof typeof crops;alt:string}){const[x,y,w,h]=crops[view];return <span className="uv-crop" style={{aspectRatio:w+" / "+h,"--photo-width":1536/w*100+"%","--photo-left":-x/w*100+"%","--photo-top":-y/w*100+"%"} as CSSProperties}><Image unoptimized src={asset} width={1536} height={1024} alt={alt} decoding="async"/></span>;}
export default function ApprovedUvShowcase({product,zalo,onQuote,onApplicationQuote}:{product:Product;zalo:string;onQuote:()=>void;onApplicationQuote:()=>void}){
 const[view,setView]=useState<View>("overview"),[open,setOpen]=useState(false);const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{if(!open){dialog.current?.close();return;}const prev=document.documentElement.style.overflow;document.documentElement.style.overflow="hidden";dialog.current?.showModal();return()=>{document.documentElement.style.overflow=prev;};},[open]);
 const views=[{id:"overview" as const,label:"Tổng thể"},{id:"detail" as const,label:"Chi tiết"},{id:"application" as const,label:"Ứng dụng"}];
 return <div className="uv-showcase" data-approved-uv-demo>
 <section className="uv-presentation">
  <figure className="uv-gallery" data-product-gallery data-view={view}>
   <div className="vp-dossier-current" id="product-image-view"><button type="button" className="uv-main-photo vp-visual-photo" onClick={()=>setOpen(true)} aria-label={"Xem ảnh lớn: "+product.name}><DemoPhoto view={view} alt={product.name+" — ảnh mẫu minh họa AI"}/><span className="uv-zoom"><ZoomIn size={15}/> Xem ảnh lớn</span></button></div>
   <div className="uv-thumbs" role="group" aria-label="Góc xem sản phẩm">{views.map(v=><button type="button" key={v.id} aria-pressed={view===v.id} aria-controls="product-image-view" onClick={()=>setView(v.id)}><DemoPhoto view={v.id} alt=""/><span>{v.label}</span></button>)}</div>
   <figcaption className="uv-photo-note">{view==="detail"?"Phóng to từ ảnh minh họa đã duyệt; không thay thế mẫu vật liệu thật.":"Ảnh mẫu minh họa AI. Màu và hiệu ứng được xác nhận theo mẫu thực tế."}</figcaption>
  </figure>
  <div className="uv-buy"><h1>{product.name}</h1><p className="uv-lead">Logo không nền cho ly, chai và quà tặng.</p><p className="uv-subtitle">In theo thiết kế của bạn</p><strong className="uv-price">{product.priceLabel}</strong><p className="uv-price-note">Giá tham khảo, xác nhận theo quy cách.</p>
  <dl className="uv-facts"><div><CupSoda/><dt>Bề mặt dán:</dt><dd>Ly, chai và vật cứng</dd></div><div><Ruler/><dt>Kích thước:</dt><dd>Theo file thiết kế</dd></div><div><Layers/><dt>Thành phẩm:</dt><dd>Chuyển hình, không nền thừa</dd></div></dl>
  <div className="uv-actions"><button type="button" data-product-hero-quote={product.slug} onClick={onQuote}>Nhận báo giá <ArrowRight size={22}/></button><a href={zalo} target="_blank" rel="noreferrer"><MessageCircle size={23}/>Gửi file qua Zalo</a></div><p className="uv-order-note"><Info size={20}/>Gửi kích thước và số lượng để xưởng kiểm tra.</p>
  </div>
 </section>
 <section className="uv-applications" id="mau-ung-dung"><div className="uv-section-heading"><h2>Ứng dụng trên ly và chai</h2><p>Demo thiết kế · Ảnh minh họa AI</p></div><div className="uv-application-grid"><button type="button" data-visual-sample="UD-01" data-visual-quote="UD-01" onClick={onApplicationQuote} aria-label="Chọn mẫu dán lên ly, chai và báo giá"><DemoPhoto view="application" alt="Minh họa thao tác chuyển hình lên ly sứ — ảnh minh họa AI"/></button><button type="button" onClick={()=>{setView("detail");setOpen(true)}} aria-label="Xem bề mặt in"><DemoPhoto view="surface" alt="Minh họa bề mặt in đỏ và vàng trên ly — ảnh minh họa AI"/></button></div></section>
 <details className="vp-dossier-spec-toggle uv-spec-toggle"><summary>Chất liệu & quy cách đặt in</summary><dl className="vp-dossier-specs" aria-label="Thông tin đặt in"><div><dt>Loại tem</dt><dd>UV DTF</dd></div><div><dt>Dùng cho</dt><dd>{product.uses.join(", ")}</dd></div><div><dt>Kích thước</dt><dd>Ghi ngang × cao hoặc đường kính.</dd></div><div><dt>Cách cắt</dt><dd>Xưởng xác nhận theo file và từng hình cần in.</dd></div></dl></details>
 <dialog ref={dialog} className="uv-preview" aria-label={"Ảnh minh họa: "+product.name} onClose={()=>setOpen(false)} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)setOpen(false)}}}><div className="uv-preview-head"><h2>{product.name}</h2><button aria-label="Đóng ảnh sản phẩm" onClick={()=>setOpen(false)}><X/></button></div>{open&&<DemoPhoto view={view} alt={product.name+" — ảnh minh họa AI"}/>}<p>Ảnh minh họa AI. Xác nhận hiệu ứng trên mẫu vật liệu thật trước khi đặt in.</p></dialog>
 <a className="vp-detail-source" href={product.source} target="_blank" rel="noreferrer">Xem sản phẩm tại shop</a>
 </div>;
}
