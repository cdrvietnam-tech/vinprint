import Image from "next/image";
import Link from "next/link";
import {useSiteContent} from "../SiteContentProvider";
import {productBySlug} from "../../lib/products";

// Sáu loại còn lại hiện dạng nút gọn, để trang chủ chỉ có một khối chọn chất liệu.
const others=["tem-uv-dtf","tem-bac","tem-7-mau","tem-bao-hanh","tem-phu-san-pham","sticker-trang-tri"];
const cards=[
 {slug:"tem-giay",name:"Tem giấy",image:"paper",description:"Lựa chọn cho sản phẩm khô, hộp giấy và túi kraft."},
 {slug:"tem-nhua-chong-nuoc",name:"Tem nhựa chống nước",image:"plastic",description:"Phù hợp chai lọ, đồ uống và bao bì cần độ bền ẩm."},
 {slug:"tem-nhua-trong",name:"Tem trong",image:"clear",description:"Giữ vẻ trong suốt, làm nổi bật chai và nội dung in."},
 {slug:"tem-vang",name:"Tem ánh kim",image:"metal",description:"Điểm nhấn bắt sáng cho nhãn quà tặng và bao bì."},
];
export default function HomeMaterialOverview(){const {seasonalThemes}=useSiteContent();return <><div className="vp-home-material-grid" id="grid">{cards.map(card=><article className="vp-home-material-card" data-home-material={card.slug} key={card.slug}><Link className="vp-home-material-photo" href={"/san-pham/"+card.slug} aria-label={"Xem "+card.name}><Image unoptimized src={seasonalThemes.activeId==="tet"?"/images/tet-2027/materials/"+card.image+".webp":"/images/tet-2027/crops/home-"+card.slug+".webp"} width={750} height={750} loading="lazy" alt={card.name+" — ảnh minh họa AI"}/></Link><div className="vp-home-material-copy"><h3><Link href={"/san-pham/"+card.slug}>{card.name}</Link></h3><p>{card.description}</p><Link className="vp-home-material-more" href={"/san-pham/"+card.slug}>Xem chi tiết →</Link></div></article>)}</div><nav className="vp-home-material-more-list" aria-label="Các loại tem khác">{others.map(slug=><Link prefetch={false} key={slug} data-catalog-product={slug} href={"/san-pham/"+slug}>{productBySlug[slug].name}</Link>)}<Link prefetch={false} className="vp-home-material-all" href="/san-pham">So sánh cả 10 loại →</Link></nav><p className="vp-home-layout-caption">Ảnh minh họa AI · Chọn chất liệu để xem quy cách in.</p></>}
