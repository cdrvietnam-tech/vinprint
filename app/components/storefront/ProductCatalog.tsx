"use client";
import Link from "next/link";
import Image from "next/image";
import {useState} from "react";
import {Search,ArrowRight,Home} from "lucide-react";
import type {Product} from "../../lib/products";
import {useSiteContent} from "../SiteContentProvider";
import {quoteMaterialForProductSlug,catalogProductImage} from "../../lib/catalog-order";
import {matchesCatalogText} from "../../lib/catalog-search";
import {LARGE_FORMAT_SERVICES,largeFormatQuote} from "../../lib/large-format";
import StorefrontFrame,{Icon} from "./StorefrontFrame";
import LargeFormatGrid from "./LargeFormatGrid";
import "./product-catalog.css";
const filters=[{id:"all",name:"Mọi ứng dụng",slugs:[]},{id:"dry",name:"Bao bì khô",slugs:["tem-giay","sticker-trang-tri","tem-phu-san-pham"]},{id:"wet",name:"Chai lọ & chịu ẩm",slugs:["tem-nhua-chong-nuoc","tem-nhua-trong","tem-uv-dtf"]},{id:"effect",name:"Nổi & ánh kim",slugs:["tem-uv-dtf","tem-bac","tem-vang","tem-7-mau"]},{id:"info",name:"Thông tin & bảo hành",slugs:["tem-phu-san-pham","tem-bao-hanh","tem-bac"]}];
export default function ProductCatalog({products}:{products:Product[]}){
 const {seasonalThemes}=useSiteContent();const [kind,setKind]=useState("all"),[filter,setFilter]=useState("all"),[query,setQuery]=useState("");const selected=filters.find(i=>i.id===filter)!;
 const visible=kind==="large"?[]:products.filter(p=>(filter==="all"||selected.slugs.includes(p.slug))&&matchesCatalogText(p.name+" "+p.eyebrow+" "+p.uses.join(" "),query));
 const large=kind==="labels"?[]:LARGE_FORMAT_SERVICES.filter(s=>matchesCatalogText(s.name+" "+s.aliases,query));
 const image=(p:Product)=>catalogProductImage(p,seasonalThemes.activeId==="tet");
 return <StorefrontFrame product={{name:"In theo yêu cầu",slug:""}}>{({openQuote,quoteProduct,contact})=><main id="main-content" tabIndex={-1} className="vp-detail-main vp-catalog-main"><nav className="vp-detail-breadcrumb" aria-label="Đường dẫn"><Link href="/" aria-label="Trang chủ"><Icon icon={Home}/></Link><span>/</span><span aria-current="page">Tất cả sản phẩm</span></nav>
 <section className="vp-catalog-intro"><div><h1>Sản phẩm VinPrint</h1><p>Chọn tem nhãn hoặc in khổ lớn. Xem mẫu, gửi quy cách để xưởng tư vấn và báo giá.</p><Link href="/mau-tem-moi">Chọn từ kho mẫu →</Link></div></section>
 <nav className="vp-catalog-kinds" aria-label="Nhóm sản phẩm">{[{id:"all",label:"Tất cả",count:products.length+LARGE_FORMAT_SERVICES.length},{id:"labels",label:"Tem nhãn",count:products.length},{id:"large",label:"In khổ lớn",count:LARGE_FORMAT_SERVICES.length}].map(k=><button key={k.id} aria-pressed={kind===k.id} onClick={()=>setKind(k.id)}>{k.label} <span>{k.count}</span></button>)}</nav>
 <div className="vp-catalog-control-row"><label className="vp-catalog-search"><Search aria-hidden="true"/><span className="sr-only">Tìm sản phẩm</span><input type="search" maxLength={80} placeholder="Tên sản phẩm, chất liệu…" value={query} onChange={e=>setQuery(e.target.value)}/></label>{kind!=="large"&&<label className="vp-catalog-need"><span>Ứng dụng tem</span><select value={filter} onChange={e=>setFilter(e.target.value)}>{filters.map(f=><option value={f.id} key={f.id}>{f.name}</option>)}</select></label>}</div>
 <p className="vp-catalog-result-count" role="status">{visible.length+large.length} sản phẩm phù hợp</p>
 {visible.length>0&&<section aria-labelledby="catalog-products-title"><h2 id="catalog-products-title">Chọn loại tem phù hợp</h2><div className="vp-catalog-product-grid">{visible.map(product=>{return <article key={product.slug} data-catalog-item={product.slug}><Link className="vp-catalog-product-photo" href={"/san-pham/"+product.slug}><Image unoptimized src={image(product)} alt={"Mẫu minh họa "+product.name} width={750} height={750} loading="lazy"/></Link><div className="vp-catalog-product-copy"><p className="vp-catalog-product-eyebrow">{product.eyebrow}</p><h3>{product.name}</h3><p>{product.benefit}</p><strong>{product.priceLabel}</strong><button className="red vp-catalog-quote" onClick={()=>quoteProduct({product:product.name,material:quoteMaterialForProductSlug(product.slug)})} aria-label={"Nhận báo giá "+product.name}>Nhận báo giá</button><Link className="vp-action" href={"/san-pham/"+product.slug}>Xem mẫu & quy cách <Icon icon={ArrowRight}/></Link></div></article>;})}</div></section>}
 {large.length>0&&<section className="vp-catalog-large" aria-labelledby="catalog-large-title"><div className="vp-section-top"><h2 id="catalog-large-title">In khổ lớn & sự kiện</h2><Link href="/in-kho-lon">Xem quy cách chung →</Link></div><LargeFormatGrid services={large} onSelect={s=>quoteProduct(largeFormatQuote(s))}/></section>}
 {visible.length+large.length===0&&<div className="vp-catalog-empty" role="status"><h3>Chưa có sản phẩm phù hợp tìm kiếm</h3><p>Thử nhóm khác hoặc gửi ảnh mẫu để xưởng tư vấn.</p><button onClick={()=>{setKind("all");setFilter("all");setQuery("");}}>Xem tất cả sản phẩm</button><button onClick={openQuote}>Nhờ xưởng tư vấn</button></div>}
 <p className="vp-catalog-fine">Ảnh minh họa AI. Giá tham khảo được xác nhận theo kích thước, số lượng, file và gia công; các dịch vụ chưa có giá niêm yết sẽ được báo theo yêu cầu.</p><div className="vp-catalog-help"><div><h2>Chưa chắc nên chọn loại nào?</h2><p>Gửi ảnh mẫu, vị trí sử dụng và kích thước nếu đã biết.</p><Link href="/huong-dan/chon-chat-lieu-tem">So sánh chất liệu tem →</Link></div><button className="red" onClick={openQuote}>Nhờ xưởng tư vấn →</button></div><footer className="vp-detail-footer"><strong>VinPrint</strong><p>{contact.address} · {contact.phoneDisplay}</p><nav><Link href="/lien-he">Liên hệ</Link><Link href="/chinh-sach">Chính sách đặt in</Link><Link href="/bao-hanh">Kiểm tra & xử lý lỗi</Link></nav></footer></main>}</StorefrontFrame>;
}
