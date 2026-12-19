"use client";
import {useState} from "react";
import Image from "next/image";
import {VisualPhoto} from "./VisualProduct";
export default function ProductImageGallery({overview,application,title}:{overview:string;application:string;title:string}){
 const [view,setView]=useState("overview");
 const views=[{id:"overview",label:"Tổng thể",src:overview,note:"Màu được xác nhận theo mẫu vật liệu thực tế."},{id:"detail",label:"Chi tiết",src:overview,note:"Phóng to từ ảnh minh họa tổng thể để xem bố cục; không thay thế mẫu chất liệu thật."},{id:"application",label:"Ứng dụng",src:application,note:"Ảnh minh họa cách bố trí trên bao bì. Gửi ảnh bao bì thật để xưởng kiểm tra."}];
 const selected=views.find(v=>v.id===view)!;
 return <figure className="vp-dossier-gallery" data-product-gallery data-view={view}>
  <div className="vp-dossier-current" id="product-image-view"><VisualPhoto key={view} src={selected.src} title={title+" — "+selected.label} priority/></div>
  <div className="vp-dossier-thumbs" role="group" aria-label="Góc xem sản phẩm">{views.map(v=><button type="button" key={v.id} aria-pressed={view===v.id} aria-controls="product-image-view" onClick={()=>setView(v.id)}><span className={v.id==="detail"?"vp-dossier-thumb-detail":""}><Image unoptimized src={v.src} width={100} height={100} alt=""/></span>{v.label}</button>)}</div>
  <figcaption aria-live="polite">Ảnh mẫu minh họa AI. {selected.note}</figcaption>
 </figure>;
}
