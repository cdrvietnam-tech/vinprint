import Image from "next/image";
import Link from "next/link";
import {useSiteContent} from "../SiteContentProvider";
import {productApplication} from "../../lib/product-visuals";
import "./visual-product.css";
import {productBySlug} from "../../lib/products";
import {homeLabelImage,homeLabelPicks,type HomeLabelPick} from "../../lib/home-label-picker";
import type {StorefrontFilter} from "../../lib/storefront";
import "./home-label-picker.css";
const others=["tem-uv-dtf","tem-bac","tem-7-mau","tem-bao-hanh","tem-phu-san-pham","sticker-trang-tri"];
export default function HomeMaterialOverview({filter="all",onSelect,onPreview}:{filter?:StorefrontFilter;onSelect:(pick:HomeLabelPick)=>void;onPreview:(pick:HomeLabelPick)=>void}){
 const {seasonalThemes}=useSiteContent();const tet=seasonalThemes.activeId==="tet";
 const extra=filter==="metal"?["tem-bac","tem-7-mau"]:filter==="sticker"?["sticker-trang-tri"]:filter==="label"?others:[];
 return <div className="vp-home-label-picker" data-home-label-picker>
 <p className="vp-picker-intro">{tet?"Bạn cần dán tem lên loại bao bì nào?":"Chọn mẫu theo bao bì và chất liệu cần dùng."} Chọn chất liệu bên dưới để xem mẫu và hỏi giá.</p>
 <div className="vp-home-material-grid" id="grid">{homeLabelPicks(filter).map(pick=><article className="vp-home-material-card" data-home-material={pick.slug} key={pick.id}>
 <button className="vp-home-material-photo" onClick={()=>onPreview(pick)} aria-label={"Xem ảnh lớn: "+pick.name}><Image unoptimized src={homeLabelImage(pick,tet)} width={750} height={750} loading="lazy" alt={pick.name+" — ảnh minh họa AI"}/><span className="vp-picker-zoom">Xem mẫu</span></button>
 <div className="vp-home-material-copy"><span className="vp-picker-use">{pick.use}</span><h3>{pick.name}</h3><p>{pick.description}</p><button className="vp-picker-select" onClick={()=>onSelect(pick)} aria-label={"Chọn mẫu và báo giá "+pick.name}>Chọn mẫu & báo giá</button><Link className="vp-home-material-more" href={"/san-pham/"+pick.slug}>Chi tiết chất liệu</Link></div>
 </article>)}</div>
 {extra.length>0&&<div className="vp-home-extra-visuals" aria-label="Mẫu tem theo danh mục">{extra.map(slug=>{const p=productBySlug[slug],sample=productApplication(p,tet);return <Link prefetch={false} key={slug} href={"/san-pham/"+slug} data-filtered-visual={slug}><Image unoptimized src={sample.image} alt={p.name+" — ảnh minh họa AI"} width={1000} height={1000} loading="lazy"/><div><h3>{p.name}</h3><p>{sample.title}</p><span>Xem mẫu & quy cách →</span></div></Link>;})}</div>}
 <div className="vp-picker-footer"><Link className="vp-picker-library" prefetch={false} href="/mau-tem-moi">Xem thêm mẫu tem</Link><span>Ảnh minh họa AI · Xưởng xác nhận mẫu trước khi in.</span></div>
 <nav className="vp-home-material-more-list" aria-label="Các loại tem khác">{others.map(slug=><Link prefetch={false} key={slug} data-catalog-product={slug} href={"/san-pham/"+slug}>{productBySlug[slug].name}</Link>)}<Link prefetch={false} className="vp-home-material-all" href="/san-pham">So sánh 10 chất liệu</Link></nav>
 </div>;
}
