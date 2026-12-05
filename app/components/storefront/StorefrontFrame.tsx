"use client";
import HeaderToolsLink from "./HeaderToolsLink";
import "./audit-polish.css";
import Link from "next/link";
import {useEffect,useState,type ReactNode} from "react";
import {Home,Tag,Sticker,Droplets,BadgeCheck,FileText,Gift,Image as ImageIcon,Upload,HelpCircle,ShoppingBag,Phone,Package,Headphones,Menu,BookOpen,Layers,Sparkles,type LucideIcon} from "lucide-react";
import {useSiteContent} from "../SiteContentProvider";
import type {Product} from "../../lib/products";
import {safePublicHref} from "../../lib/storefront";
import type {QuoteDraft} from "../../lib/quote-request";
import QuoteRequestDialog from "./QuoteRequestDialog";
import {quoteMaterialForProductSlug} from "../../lib/catalog-order";
import "./storefront.css";
import "./product-detail.css";

import {seasonalArtwork,croppedSeasonalArtwork} from "../../lib/seasonal-themes";

export function Icon({icon:Component}:{icon:LucideIcon}){return <i aria-hidden="true"><Component/></i>;}
function Art({box}:{box:string}){const {seasonalThemes}=useSiteContent();const crop=croppedSeasonalArtwork(seasonalThemes.activeId,box);return <svg viewBox={box} preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href={crop?.src||seasonalArtwork(seasonalThemes.activeId,box,true)} x={crop?.x||0} y={crop?.y||0} width={crop?.width||1781} height={crop?.height||883}/></svg>;}
type FrameProps={quoteFormId?:string;activePath?:string;product:Pick<Product,"name"|"slug">;children:(actions:{openQuote:()=>void;quoteProduct:(initial:Partial<QuoteDraft>)=>void;zalo:string;contact:ReturnType<typeof useSiteContent>["contact"]})=>ReactNode};
export default function StorefrontFrame({product,children,quoteFormId,activePath="/san-pham"}:FrameProps){
 const content=useSiteContent();const contact=content.contact;const zalo=safePublicHref(contact.zaloUrl);
 const [request,setRequest]=useState<Partial<QuoteDraft>|null>(null);
 const [menu,setMenu]=useState(false);
 useEffect(()=>{if(!menu)return;const close=(event:KeyboardEvent)=>{if(event.key==="Escape")setMenu(false);};document.addEventListener("keydown",close);return ()=>document.removeEventListener("keydown",close);},[menu]);
 function quoteProduct(initial:Partial<QuoteDraft>){setMenu(false);setRequest({sampleCode:"",sampleTitle:"",sampleImage:"",size:"",sizeUnknown:false,note:"",product:product.name,material:quoteMaterialForProductSlug(product.slug),...initial});}
 function openQuote(){if(quoteFormId){const form=document.getElementById(quoteFormId);if(form instanceof HTMLFormElement){form.requestSubmit();return;}}quoteProduct({product:product.name});}
 const isCurrent=(href:string)=>product.slug?href.endsWith("/"+product.slug):href===activePath;
 const navItems:[string,string,LucideIcon][]=[["Trang chủ","/",Home],["Tất cả sản phẩm","/san-pham",Layers],["In tem nhãn","/san-pham/tem-giay",Tag],["In decal sticker","/san-pham/sticker-trang-tri",Sticker],["Tem nhãn chống nước","/san-pham/tem-nhua-chong-nuoc",Droplets],["Tem bạc, tem ánh kim","/san-pham/tem-bac",BadgeCheck],["Ấn phẩm quảng cáo","/an-pham-quang-cao",FileText],["In khổ lớn & sự kiện","/in-kho-lon",Package],["Tem dán hộp & túi giấy","/nganh/sticker-hop-qua-tet",Gift],["In bao lì xì","/in-bao-li-xi",Gift],["Kho mẫu tham khảo","/mau-tem-moi",ImageIcon]];
 return <div className="vinprint-storefront vp-product-storefront">
 <aside id="sidebar" className={menu?"open":""} aria-label="Danh mục VinPrint"><Link className="logo" href="/" aria-label="VinPrint trang chủ"><Art box="18 0 178 77"/></Link><nav aria-label="Danh mục dịch vụ"><p>Danh mục dịch vụ</p>{navItems.map(([name,href,icon])=><Link prefetch={false} key={name} href={href} className={"vp-nav vp-action "+(isCurrent(href)?"active":"")} aria-current={isCurrent(href)?"page":undefined} onClick={()=>setMenu(false)}><Icon icon={icon}/>{name}</Link>)}<p>Công cụ và tiện ích</p><Link className="vp-nav vp-action" href="/cong-cu-mien-phi"><Icon icon={Sparkles}/>Công cụ miễn phí</Link><button className="vp-nav" onClick={openQuote}><Icon icon={FileText}/>Báo giá in online</button><a className="vp-nav vp-action" href={zalo} target="_blank" rel="noreferrer"><Icon icon={Upload}/>Gửi file thiết kế</a><Link className="vp-nav vp-action" href="/#quy-trinh"><Icon icon={HelpCircle}/>Hướng dẫn đặt in</Link><Link className={"vp-nav vp-action "+(activePath==="/blog"?"active":"")} aria-current={activePath==="/blog"?"page":undefined} href="/blog"><Icon icon={BookOpen}/>Cẩm nang in ấn</Link><p>Hỗ trợ khách hàng</p><a className="vp-nav vp-action" href={zalo} target="_blank" rel="noreferrer"><Icon icon={ShoppingBag}/>Hỗ trợ đơn hàng</a><Link className="vp-nav vp-action" href="/#bang-gia"><Icon icon={FileText}/>Bảng giá tham khảo</Link><Link className="vp-nav vp-action" href="/lien-he"><Icon icon={Phone}/>Liên hệ hỗ trợ</Link></nav><div className="sidebar-art"><Art box="0 746 222 137"/></div></aside>
 {menu&&<button className="vp-detail-backdrop" aria-label="Đóng danh mục" onClick={()=>setMenu(false)}/>}
 <div className="workspace"><header className="vp-detail-topbar"><button id="menu" aria-label={menu?"Đóng danh mục":"Mở danh mục"} aria-expanded={menu} aria-controls="sidebar" onClick={()=>setMenu(!menu)}><Icon icon={Menu}/></button><Link className="vp-mobile-logo" href="/" aria-label="VinPrint"><Art box="18 0 178 77"/></Link><HeaderToolsLink mobile/><div className="peach"><Art box="223 0 230 70"/></div><nav className="toplinks" aria-label="Tiện ích nhanh"><HeaderToolsLink/><button onClick={openQuote}><Icon icon={FileText}/>Báo giá nhanh</button><a className="vp-action" href={zalo} target="_blank" rel="noreferrer"><Icon icon={Upload}/>Gửi file in</a><Link className="vp-action" href="/mau-tem-moi"><Icon icon={ImageIcon}/>Kho mẫu</Link><a className="vp-action" href={zalo} target="_blank" rel="noreferrer"><Icon icon={Package}/>Đơn hàng</a><Link className="vp-action" href="/#quy-trinh"><Icon icon={HelpCircle}/>Hướng dẫn</Link></nav><div className="account"><a className="coins vp-action" href={"tel:"+contact.phone.replace(/[^+\d]/g,"")}><Icon icon={Phone}/>{contact.phoneDisplay}</a><button className="red" onClick={openQuote}><Icon icon={Headphones}/>Đặt in ngay</button><a className="avatar vp-action" href={zalo} aria-label="Nhắn Zalo VinPrint" target="_blank" rel="noreferrer">VP</a></div></header>
 {children({openQuote,quoteProduct,zalo,contact})}</div>
 <QuoteRequestDialog request={request} onClose={()=>setRequest(null)} source="product_quote"/>
 </div>;
}
