"use client";
import Link from "next/link";
import {useMemo,useState} from "react";
import StorefrontFrame from "./StorefrontFrame";
import {shopGroups,shopPath,money,type ShopCard} from "../../lib/shopee-catalog";
import {matchesCatalogText} from "../../lib/catalog-search";
import "./shop-catalog.css";
export default function ShopCatalog({products}:{products:ShopCard[]}){
 const [query,setQuery]=useState(""),[group,setGroup]=useState("all"),[sort,setSort]=useState("default"),[limit,setLimit]=useState(24);
 const visible=useMemo(()=>{const result=products.filter(p=>(group==="all"||p.group===group)&&matchesCatalogText(p.name+" "+p.id,query));if(sort==="low")result.sort((a,b)=>a.min-b.min);if(sort==="high")result.sort((a,b)=>b.min-a.min);return result;},[products,group,query,sort]);
 return <StorefrontFrame product={{name:"Tư vấn sản phẩm",slug:""}} activePath="/mau-tem-moi">{()=> <main id="main-content" tabIndex={-1} className="vp-detail-main vp-shop-main"><nav className="vp-detail-breadcrumb" aria-label="Đường dẫn"><Link href="/">Trang chủ</Link><span>/</span><Link href="/mau-tem-moi">Kho mẫu</Link><span>/</span><span aria-current="page">Mẫu từ cửa hàng</span></nav>
 <section className="vp-shop-intro"><div><p className="vp-shop-eyebrow">Bộ sưu tập của VinPrint</p><h1>Mẫu đẹp, chọn đúng nhu cầu</h1><p>Sticker trang trí, tem nhãn, decal và quà tặng. Xem ảnh sản phẩm, chọn mẫu và quy cách rồi gửi yêu cầu cho xưởng.</p></div><div className="vp-shop-index"><strong>{products.length}</strong><span>sản phẩm để lựa chọn</span><Link href="/san-pham">Cần in theo thiết kế riêng?</Link></div></section>
 <div className="vp-shop-toolbar"><label>Tìm sản phẩm<input type="search" value={query} maxLength={100} placeholder="Tên mẫu hoặc mã sản phẩm…" onChange={e=>{setQuery(e.target.value);setLimit(24);}}/></label><label>Sắp xếp<select aria-label="Sắp xếp" value={sort} onChange={e=>{setSort(e.target.value);setLimit(24);}}><option value="default">Thứ tự danh mục</option><option value="low">Giá thấp trước</option><option value="high">Giá cao trước</option></select></label></div>
 <nav className="vp-shop-filters" aria-label="Nhóm mẫu">{shopGroups.map(g=><button key={g.id} aria-pressed={group===g.id} onClick={()=>{setGroup(g.id);setLimit(24);}}>{g.label} <span>{g.id==="all"?products.length:products.filter(p=>p.group===g.id).length}</span></button>)}</nav>
 <label className="vp-shop-mobile-filter">Nhóm sản phẩm<select aria-label="Nhóm mẫu sản phẩm" value={group} onChange={e=>{setGroup(e.target.value);setLimit(24);}}>{shopGroups.map(g=><option key={g.id} value={g.id}>{g.label} ({g.id==="all"?products.length:products.filter(p=>p.group===g.id).length})</option>)}</select></label>
 <p className="vp-shop-count" role="status">{visible.length} sản phẩm phù hợp · Giá cập nhật 12/12/2026</p>
 <div className="vp-shop-grid">{visible.slice(0,limit).map(p=><article key={p.id} data-shop-card={p.id}><Link prefetch={false} href={shopPath(p.id)} className="vp-shop-card-image"><img src={p.image.thumb} width={p.image.width} height={p.image.height} alt={p.name} loading="lazy" decoding="async"/></Link><div className="vp-shop-card-copy"><p>{shopGroups.find(g=>g.id===p.group)?.label}</p><h2><Link prefetch={false} href={shopPath(p.id)} title={p.name}>{p.name}</Link></h2><strong>{p.min===p.max?money(p.min):money(p.min)+" – "+money(p.max)}</strong><span>{p.variants>1?p.variants+" lựa chọn":"1 lựa chọn"}</span><Link prefetch={false} href={shopPath(p.id)} className="vp-shop-card-cta">Xem & chọn mẫu <span aria-hidden="true">→</span></Link></div></article>)}</div>
 {visible.length===0&&<div className="vp-shop-empty"><h2>Chưa tìm thấy mẫu phù hợp</h2><p>Thử tên ngắn hơn hoặc xem lại toàn bộ danh mục.</p><button onClick={()=>{setQuery("");setGroup("all");setLimit(24);}}>Xem tất cả sản phẩm</button></div>}
 {limit<visible.length&&<div className="vp-shop-more"><p>Đang xem {Math.min(limit,visible.length)}/{visible.length} sản phẩm</p><button onClick={()=>setLimit(n=>n+24)}>Xem thêm {Math.min(24,visible.length-limit)} sản phẩm</button></div>}
 <p className="vp-shop-snapshot">Giá theo phân loại và số lượng trong dữ liệu cập nhật ngày 12/12/2026. VinPrint xác nhận giá, tình trạng hàng và thời gian giao trước khi chốt đơn.</p>
 </main>}</StorefrontFrame>;
}
