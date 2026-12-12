"use client";
import Link from "next/link";
import {useState} from "react";
import StorefrontFrame from "./StorefrontFrame";
import {SHOP_ORDER_FORM_ID,shopGroups,money,shopOrder,type ShopProduct} from "../../lib/shopee-catalog";
import "./shop-catalog.css";
export default function ShopProductDetail({product:p}:{product:ShopProduct}){
 const [showAllImages,setShowAllImages]=useState(false);
 const [variantId,setVariantId]=useState(p.variants[0].id),[image,setImage]=useState(p.images[0]),[quantity,setQuantity]=useState("1");
 const variant=p.variants.find(v=>v.id===variantId)!;const qty=Number(quantity),valid=Number.isInteger(qty)&&qty>=1&&qty<=variant.stock;const images=[...p.images,...p.options.flatMap(o=>o.image?[o.image]:[])].filter((im,i,all)=>all.findIndex(x=>x.src===im.src)===i);
 return <StorefrontFrame quoteFormId={SHOP_ORDER_FORM_ID} product={{name:p.name,slug:""}} activePath="/mau-tem-moi">{({quoteProduct})=><main id="main-content" tabIndex={-1} className="vp-detail-main vp-shop-main"><nav className="vp-detail-breadcrumb" aria-label="Đường dẫn"><Link href="/">Trang chủ</Link><span>/</span><Link href="/mau-co-san">Mẫu từ cửa hàng</Link><span>/</span><span aria-current="page">SP-{p.id}</span></nav><Link className="vp-shop-back" href="/mau-co-san">← Trở lại danh mục mẫu</Link>
 <section className="vp-shop-detail"><div className="vp-shop-gallery"><div className="vp-shop-main-image"><img src={image.src} alt={p.name} width={image.width} height={image.height} decoding="async"/></div><div className="vp-shop-thumbs" aria-label="Ảnh sản phẩm">{(showAllImages?images:images.slice(0,8)).map((im,i)=><button key={im.src} aria-label={"Xem ảnh "+(i+1)} aria-pressed={im.src===image.src} onClick={()=>setImage(im)}><img src={im.thumb} alt="" width={80} height={80} loading="lazy"/></button>)}</div>{images.length>8&&<button className="vp-shop-show-images" onClick={()=>setShowAllImages(v=>!v)}>{showAllImages?"Thu gọn ảnh":"Xem thêm "+(images.length-8)+" ảnh"}</button>}</div>
 <div className="vp-shop-buy"><p className="vp-shop-eyebrow">{shopGroups.find(g=>g.id===p.group)?.label}</p><h1>{p.name}</h1><p className="vp-shop-code">Mã sản phẩm: SP-{p.id}</p><div className="vp-shop-price" aria-live="polite"><strong>{money(variant.priceVnd)}</strong><span>Giá cho lựa chọn bên dưới</span></div>
 <label className="vp-shop-variant">Chọn phân loại<select aria-label="Chọn phân loại" value={variantId} onChange={e=>{const next=p.variants.find(v=>v.id===e.target.value)!;setVariantId(next.id);setQuantity("1");setImage(next.image||p.images[0]);}}>{p.variants.map(v=><option key={v.id} value={v.id}>{v.name} — {money(v.priceVnd)}</option>)}</select></label>
 <div className="vp-shop-choice"><strong>Đã chọn: {variant.name}</strong><span>Mã phân loại: {variant.id}</span></div>
 <label className="vp-shop-quantity">Số lượng theo phân loại đã chọn<div><button aria-label="Giảm số lượng" disabled={!valid||qty<=1} onClick={()=>setQuantity(String(qty-1))}>−</button><input aria-label="Số lượng đặt" type="number" inputMode="numeric" min={1} max={variant.stock} step={1} value={quantity} onChange={e=>setQuantity(e.target.value)}/><button aria-label="Tăng số lượng" disabled={!valid||qty>=variant.stock} onClick={()=>setQuantity(String(qty+1))}>+</button></div></label>
 {!valid&&<p role="alert" className="vp-shop-error">{variant.stock===0?"Lựa chọn này chưa có hàng trong lần cập nhật. Anh/chị chọn loại khác hoặc liên hệ xưởng.":"Vui lòng nhập số nguyên từ 1 đến "+variant.stock.toLocaleString("vi-VN")+"."}</p>}
 <div className="vp-shop-total"><span>Tạm tính</span><strong>{valid?money(qty*variant.priceVnd):"—"}</strong></div>
 <form id={SHOP_ORDER_FORM_ID} onSubmit={event=>{event.preventDefault();if(valid)quoteProduct(shopOrder(p,variant,qty));else document.querySelector<HTMLInputElement>('.vp-shop-quantity input')?.focus();}}><button type="submit" className="red vp-shop-order" disabled={!valid}>Đặt theo lựa chọn này →</button></form>
 <p className="vp-shop-snapshot">Giá và lượng hàng được cập nhật ngày 12/12/2026. Xưởng sẽ xác nhận lại trước khi chốt đơn. Tạm tính chưa gồm phí vận chuyển hoặc yêu cầu chỉnh sửa riêng.</p>
 <details className="vp-shop-stock"><summary>Xem số lượng theo lần cập nhật</summary><p>{variant.stock.toLocaleString("vi-VN")} đơn vị theo phân loại đã chọn. Đây là dữ liệu tại thời điểm xuất file, chưa giữ hàng cho đơn mới.</p></details>
 </div></section>
 <section className="vp-shop-description"><h2>Thông tin sản phẩm</h2><div>{p.description}</div></section><section className="vp-shop-bottom"><div><h2>Cần đổi kích thước hoặc in theo thiết kế riêng?</h2><p>Gửi mẫu kèm kích thước, chất liệu và số lượng để xưởng tư vấn.</p></div><button onClick={()=>quoteProduct(shopOrder(p,variant,valid?qty:1))}>Nhờ xưởng tư vấn</button></section>
 </main>}</StorefrontFrame>;
}
