"use client";
import HeaderToolsLink from "./HeaderToolsLink";
import "./audit-polish.css";

import {faqStructuredData,safeSchemaJson} from "../../lib/faq-schema";
import {homeLabelQuote,homeLabelImage,type HomeLabelPick} from "../../lib/home-label-picker";
import type {QuoteDraft} from "../../lib/quote-request";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Home, Tag, Sticker, CircleDot, BadgeCheck, FileText, Gift, Image as ImageIcon, Upload, HelpCircle, ShoppingBag, Phone, Package, Headphones, Grid2X2, Flower2, Archive, Smartphone, Scissors, Sparkles, Eraser, Images, Video, Menu, BookOpen, X, MapPin, Printer, MessageCircle, type LucideIcon } from "lucide-react";
import { useSiteContent } from "../SiteContentProvider";
import { CUSTOMER_AVATARS } from "../home/customer-avatars";
import { SHOPEE_SHOP_URL } from "../../lib/products";
import { GOOGLE_BUSINESS_PROFILE_EMBED_URL, GOOGLE_BUSINESS_PROFILE_URL, GOOGLE_REVIEW_URL } from "../../lib/business-info";
import { trackEvent } from "../../lib/analytics";
import QuoteRequestForm from "./QuoteRequestForm";
import { FACEBOOK_PAGE_URL, MESSENGER_URL } from "../../lib/meta";
import TetDeadlineBanner from "./TetDeadlineBanner";
import RoundLabelCalculator from "./RoundLabelCalculator";
import { parseRoundLabelPrices } from "../../lib/round-label-prices";
import { advertisingItems, catalogProducts, featuredItems, pricingPosterAssets, safePublicHref, type StorefrontFilter } from "../../lib/storefront";
import "./storefront.css";
import "./home-tools.css";
import "./storefront-polish.css";
import {freeTools} from "../../lib/free-tools";
import ToolPreview from "./ToolPreview";
import HomeMaterialOverview from "./HomeMaterialOverview";
import "./home-layout-approved.css";
import "./pricing-process.css";
import { productThemeImage } from "../../lib/product-theme";

import {seasonalArtwork,croppedSeasonalArtwork} from "../../lib/seasonal-themes";
// Mười một công cụ và ô "Gửi file in" lấp kín lưới 6, 3 và 2 cột; thêm bớt công cụ thì giữ tổng số ô chia hết cho 6.
const HOME_TOOL_ORDER=["compress","remove-bg","pdf","heic","enhance","white-bg","pts","cdr","erase","album","video"] as const;

const iconMap: Record<string,LucideIcon> = {archive:Archive,smartphone:Smartphone,cut:Scissors,sparkles:Sparkles,eraser:Eraser,images:Images,video:Video,home:Home,tag:Tag,sticker:Sticker,roll:CircleDot,badge:BadgeCheck,file:FileText,gift:Gift,image:ImageIcon,upload:Upload,help:HelpCircle,bag:ShoppingBag,phone:Phone,box:Package,headset:Headphones,grid:Grid2X2,flower:Flower2,menu:Menu,book:BookOpen,map:MapPin,printer:Printer,chat:MessageCircle};
function priceTabLabel(title:string){const rest=title.replace(/^Bảng giá\s*/i,"").trim();return rest?rest.charAt(0).toUpperCase()+rest.slice(1):title;}
function Icon({name}:{name:string}) { const Component=iconMap[name]||Tag;return <i aria-hidden="true"><Component /></i>; }
function Artwork({box,reference=false,label}:{box:string;reference?:boolean;label?:string}) {
  const {seasonalThemes}=useSiteContent();
  const crop=croppedSeasonalArtwork(seasonalThemes.activeId,box);
  const banner=seasonalThemes.presets[seasonalThemes.activeId]?.banner;
  if(banner && box==="244 90 1516 335")return <svg viewBox="0 0 1516 335" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href={banner} width="1516" height="335" preserveAspectRatio="xMidYMid slice"/></svg>;
  return <svg viewBox={box} preserveAspectRatio="xMidYMid slice" role={label?"img":undefined} aria-label={label} aria-hidden={label?undefined:true}><image href={crop?.src||seasonalArtwork(seasonalThemes.activeId,box,reference)} x={crop?.x||0} y={crop?.y||0} width={crop?.width||1781} height={crop?.height||883} /></svg>;
}


type Modal = {kind:"quote"|"upload"|"order"} | {kind:"poster";index:number} | {kind:"sample";pick:HomeLabelPick} | null;

export default function Storefront(){
  const content=useSiteContent();
  const {contact,tetHome,pricing,process,faq,footer,reviews,finalCta}=content;
  const [filter,setFilter]=useState<StorefrontFilter>("all");
  const [menuOpen,setMenuOpen]=useState(false);
  const [modal,setModal]=useState<Modal>(null);
  const [selectedProduct,setSelectedProduct]=useState("Tem nhãn Tết");
  const [quoteExtra,setQuoteExtra]=useState<Partial<QuoteDraft>>({});
  const [showMap,setShowMap]=useState(false);
  const [priceTab,setPriceTab]=useState(0);
  const [priceDetailsOpen,setPriceDetailsOpen]=useState(false);
  const dialogRef=useRef<HTMLDialogElement>(null);
  const zaloUrl=safePublicHref(contact.zaloUrl);
  const callUrl="tel:"+contact.phone.replace(/[^+\d]/g,"");
  const primaryHref=safePublicHref(tetHome.primaryCta.href,"#nhan-bao-gia");
  const roundPrices=parseRoundLabelPrices(pricing.posters.flatMap(p=>p.details));

  useEffect(()=>{const frame=requestAnimationFrame(()=>{if(new URLSearchParams(window.location.search).get("danh-muc")==="print")setFilter("print");});return ()=>cancelAnimationFrame(frame);},[]);
  useEffect(()=>{
    const dialog=dialogRef.current;
    if(modal && dialog && !dialog.open) dialog.showModal();
    if(!modal && dialog?.open) dialog.close();
  },[modal]);
  useEffect(()=>{
    if(!modal)return;
    const root=document.documentElement,previous=root.style.overflow,previousBody=document.body.style.overflow;
    root.style.overflow="hidden";document.body.style.overflow="hidden";
    return ()=>{root.style.overflow=previous;document.body.style.overflow=previousBody;};
  },[modal]);
  function openQuote(name:string,extra:Partial<QuoteDraft>={}){setSelectedProduct(name);setQuoteExtra(extra);setModal({kind:"quote"});setMenuOpen(false);}
  function selectHomeLabel(pick:HomeLabelPick){openQuote(pick.name,homeLabelQuote(pick,content.seasonalThemes.activeId==="tet"));}
  function chooseFilter(value:StorefrontFilter){setFilter(value);setMenuOpen(false);}
  function quoteCta(event:MouseEvent<HTMLAnchorElement>,href:string,name="Tem nhãn Tết"){
    if(href==="#nhan-bao-gia"){event.preventDefault();openQuote(name);}
  }
  function closeDialog(){setModal(null);}
  const navFilter=(name:string,icon:string,value:StorefrontFilter)=><Link prefetch={false} className={"vp-nav vp-action "+(filter===value?"active":"")} href="#san-pham-tet" onClick={()=>chooseFilter(value)}><Icon name={icon}/>{name}</Link>;
  const navLink=(name:string,icon:string,href:string)=><Link prefetch={false} className="vp-nav vp-action" href={safePublicHref(href)} onClick={()=>setMenuOpen(false)}><Icon name={icon}/>{name}</Link>;

  return <div className="vinprint-storefront vp-home-rearranged">
    <aside id="sidebar" className={menuOpen?"open":""}>
      <Link prefetch={false} className="logo" href="/" aria-label="VinPrint — Trang chủ"><Artwork box="18 0 178 77" reference /></Link>
      <nav aria-label="Danh mục dịch vụ">
        <p>Danh mục dịch vụ</p>
        {navFilter("Trang chủ","home","all")}
        {navFilter("In tem nhãn","tag","label")}
        {navFilter("In decal sticker","sticker","sticker")}
        {navFilter("Tem nhãn chống nước","roll","water")}
        {navFilter("Tem bạc, tem ánh kim","badge","metal")}
        {navFilter("Ấn phẩm quảng cáo","file","print")}
        {navLink("In khổ lớn & sự kiện","box","/in-kho-lon")}
        {navLink("Tem dán hộp & túi giấy","gift","/nganh/sticker-hop-qua-tet")}
        {navLink("Kho mẫu tham khảo","image","/mau-tem-moi")}
        <p>Công cụ và tiện ích</p>
        {navLink("Công cụ miễn phí","sticker","#cong-cu-mien-phi")}
        <button className="vp-nav" onClick={()=>openQuote("In tem nhãn")}><Icon name="file"/>Báo giá in online</button>
        <button className="vp-nav" onClick={()=>setModal({kind:"upload"})}><Icon name="upload"/>Gửi file thiết kế</button>
        {navLink("Hướng dẫn đặt in","help","#quy-trinh")}
        {navLink("Cẩm nang in ấn","book","/blog")}
        <p>Hỗ trợ khách hàng</p>
        <button className="vp-nav" onClick={()=>setModal({kind:"order"})}><Icon name="bag"/>Hỗ trợ đơn hàng</button>
        {navLink("Bảng giá tham khảo","file","#bang-gia")}
        {navLink("Liên hệ hỗ trợ","phone","#lien-he-xuong")}
      </nav>
      <div className="sidebar-art"><Artwork box="0 746 222 137" reference /></div>
    </aside>

    <div className="workspace">
      <header>
        <button id="menu" aria-label={menuOpen?"Đóng danh mục":"Mở danh mục"} aria-expanded={menuOpen} aria-controls="sidebar" onClick={()=>setMenuOpen(v=>!v)}><Icon name="menu"/></button>
        <Link prefetch={false} className="vp-mobile-logo" href="/" aria-label="VinPrint"><Artwork box="18 0 178 77" reference /></Link>
        <HeaderToolsLink mobile/>
        <div className="peach" aria-hidden="true"><Artwork box="223 0 230 70" reference /></div>
        <nav aria-label="Tiện ích nhanh" className="toplinks">
          <HeaderToolsLink/>
          <button onClick={()=>openQuote("In tem nhãn")}><Icon name="file"/>Báo giá nhanh</button>
          <button onClick={()=>setModal({kind:"upload"})}><Icon name="upload"/>Gửi file in</button>
          <Link prefetch={false} className="vp-action" href="/mau-tem-moi"><Icon name="image"/>Kho mẫu</Link>
          <button onClick={()=>setModal({kind:"order"})}><Icon name="box"/>Đơn hàng</button>
          <Link prefetch={false} className="vp-action" href="#quy-trinh"><Icon name="help"/>Hướng dẫn</Link>
        </nav>
        <div className="account">
          <Link prefetch={false} className="coins vp-action" href={callUrl} onClick={()=>trackEvent("click_phone",{position:"tet_header"})}><Icon name="phone"/>{contact.phoneDisplay}</Link>
          <button className="red" onClick={()=>openQuote("In tem nhãn")}><Icon name="headset"/>Đặt in ngay</button>
          <Link prefetch={false} className="bell vp-action" href="#lien-he-xuong" aria-label="Thông tin liên hệ"><Icon name="help"/></Link>
          <Link prefetch={false} className="avatar vp-action vp-contact-avatar" href={zaloUrl} target="_blank" rel="noreferrer" aria-label="Nhắn Zalo VinPrint" onClick={()=>trackEvent("click_zalo",{position:"tet_header"})}>VP</Link>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section className="hero" id="trang-chu" aria-labelledby="hero-title">
          <div className="hero-photo"><Artwork box="244 90 1516 335"/></div>
          <div className="hero-copy">
            {/* Dòng nhỏ nằm trong H1 để tiêu đề trang có từ khóa dịch vụ; giao diện giữ nguyên. */}
            <h1 id="hero-title"><span className="eyebrow">{tetHome.eyebrow}</span><span className="vp-hero-headline">{tetHome.titleLine1}<br/>{tetHome.titleLine2}</span></h1>
            <p className="vp-hero-subtitle">{tetHome.subtitle}</p>
            <div className="hero-actions">
              <Link prefetch={false} className="gold vp-action" href={primaryHref} onClick={e=>quoteCta(e,primaryHref)}>{tetHome.primaryCta.label}<span aria-hidden="true">→</span></Link>
              <Link prefetch={false} className="outline vp-action" href={safePublicHref(tetHome.secondaryCta.href,"#san-pham-tet")} onClick={()=>chooseFilter(content.seasonalThemes.activeId==="tet"?"tet":"all")}>{tetHome.secondaryCta.label}</Link>
            </div>
          </div>
          <div className="benefits">{tetHome.features.slice(0,4).map((feature,index)=><span key={index}>{feature}</span>)}</div>
        </section>

        <div className="vp-home-service-strip" aria-label="Dịch vụ VinPrint">{[{icon:"headset",title:"Tư vấn chất liệu",detail:"Gợi ý đúng nhu cầu sử dụng"},{icon:"image",title:"Duyệt mẫu trước in",detail:"Xác nhận nội dung và quy cách"},{icon:"grid",title:"Linh hoạt số lượng",detail:"Trao đổi theo từng mẫu in"},{icon:"box",title:"Giao hàng toàn quốc",detail:"Xác nhận lịch và vận chuyển"}].map(item=><div key={item.title}><Icon name={item.icon}/><div><strong>{item.title}</strong><span>{item.detail}</span></div></div>)}</div>

        <TetDeadlineBanner guides compact countdown={content.seasonalThemes.activeId==="tet"}/>
        <section id="san-pham-tet" aria-labelledby="product-title">
          <span className="vp-picker-anchor" id="mau-thuc-te" aria-hidden="true"/>
          <div className="vp-home-products-heading"><h2 id="product-title">{filter==="print"?"Ấn phẩm quảng cáo":"Chọn mẫu tem phù hợp"}</h2><nav aria-label="Lọc sản phẩm">{([{id:"all",label:"Mẫu & chất liệu"},{id:"print",label:"Quảng cáo"}] as const).map(item=><button key={item.id} aria-pressed={item.id==="all"?filter!=="print":filter==="print"} onClick={()=>chooseFilter(item.id)}>{item.label}</button>)}</nav><Link href="/san-pham">Xem tất cả →</Link></div>
          {filter!=="print"&&<HomeMaterialOverview filter={filter} onSelect={selectHomeLabel} onPreview={pick=>setModal({kind:"sample",pick})}/>}
          {filter==="print"&&<div className="vp-advertising" aria-label="Danh mục ấn phẩm quảng cáo"><div className="vp-advertising-intro"><Image unoptimized src={productThemeImage("to-roi")} alt="Mẫu thiết kế tờ rơi và ấn phẩm quảng cáo Tết" width={400} height={300}/><div><h3>Ấn phẩm cho cửa hàng & sự kiện</h3><p>Chọn loại ấn phẩm để chuẩn bị yêu cầu in. Xưởng xác nhận chất liệu, kích thước, số lượng và thời gian trước khi báo giá.</p></div></div><div className="vp-advertising-grid">{advertisingItems.map(item=><article key={item.name}><Icon name={item.icon}/><h3>{item.name}</h3><p>{item.description}</p><button onClick={()=>openQuote(item.name)} aria-label={"Yêu cầu báo giá "+item.name}>Yêu cầu báo giá →</button></article>)}</div></div>}
        </section>

        <section className="vp-info-section vp-pricing-redesign" id="bang-gia" aria-labelledby="pricing-title">
          <div className="vp-section-top"><div><h2 id="pricing-title">{pricing.title}</h2><p>{pricing.subtitle}</p></div><button onClick={()=>openQuote("In tem nhãn theo quy cách")}>{pricing.quoteCtaLabel} →</button></div>
          <div className="vp-pricing-options">
          {roundPrices.length>0&&<RoundLabelCalculator prices={roundPrices} onQuote={(product,quantity,note,material)=>openQuote(product,{quantity,note,material})}/>}
          <div className="vp-pricing-reference">
          <figure className="vp-pricing-photo"><Image unoptimized src={content.seasonalThemes.activeId==="tet"?"/images/tet-2027/pricing/peel-label.webp":"/images/tet-2027/crops/home-tem-giay.webp"} alt="Bóc tem tròn từ lớp đế chung — ảnh minh họa" width={1200} height={400} loading="lazy"/><figcaption>Ảnh minh họa AI · Xưởng xác nhận mẫu trước khi in.</figcaption></figure>
          <h3 className="vp-pricing-reference-title">Xem bảng giá theo sản phẩm</h3>
          <div className="vp-price-tabs" role="tablist" aria-label="Chọn bảng giá">{pricing.posters.map((poster,index)=><button key={index} role="tab" id={"price-tab-"+index} aria-controls={"price-panel-"+index} aria-selected={priceTab===index} tabIndex={priceTab===index?0:-1} onClick={()=>{setPriceTab(index);setPriceDetailsOpen(true);}} onKeyDown={e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();const next=(index+(e.key==="ArrowRight"?1:pricing.posters.length-1))%pricing.posters.length;setPriceTab(next);setPriceDetailsOpen(true);document.getElementById("price-tab-"+next)?.focus();}}}><Icon name="file"/><span>{priceTabLabel(poster.title)}</span><span aria-hidden="true">→</span></button>)}</div>
          {pricing.posters.map((poster,index)=><article className="vp-price-item vp-price-panel" key={index} role="tabpanel" id={"price-panel-"+index} aria-labelledby={"price-tab-"+index} hidden={priceTab!==index}>
            <details className="vp-pricing-details" open={priceTab===index&&priceDetailsOpen} onToggle={e=>{if(priceTab===index)setPriceDetailsOpen(e.currentTarget.open);}}><summary>Giá và điều kiện · {priceTabLabel(poster.title)}</summary>
            {pricingPosterAssets[index]&&<a data-pricing-poster className="vp-pricing-view-poster vp-action" href={pricingPosterAssets[index].src} onClick={e=>{e.preventDefault();setModal({kind:"poster",index});}} aria-label={"Xem rõ "+poster.title}><Icon name="image"/>Xem ảnh bảng giá ↗</a>}
            <div className="vp-price-body"><h3>{poster.title}</h3><p>{poster.note}</p><div className="vp-price-text"><h4>Giá và điều kiện</h4><ul>{poster.details.map((line,i)=><li key={i}>{line}</li>)}</ul></div><button className="vp-price-quote" onClick={()=>openQuote(priceTabLabel(poster.title)+" (theo bảng giá)")}>Báo giá theo bảng này →</button></div>
          </details></article>)}
          </div></div>
          <div className="vp-pricing-consult"><Icon name="chat"/><p>Chưa rõ chất liệu? Gửi ảnh sản phẩm để được tư vấn.</p><button onClick={()=>openQuote("Tư vấn chất liệu tem")}>Nhận tư vấn →</button></div>
          <p className="vp-pricing-disclaimer">{pricing.disclaimer} <Link prefetch={false} href="/blog/gia-in-tem-so-luong-it-phu-thuoc-gi">Tìm hiểu cách tính giá →</Link></p>
          <ul className="vp-benefit-list">{pricing.benefits.map((text,i)=><li key={i}>✓ {text}</li>)}</ul>
        </section>





        <section className="vp-info-section vp-process-redesign" id="quy-trinh" aria-labelledby="process-title">
          <h2 id="process-title">{process.title}</h2><p>{process.subtitle}</p>
          <ol className="vp-process-grid">{process.steps.map((step,index)=><li key={index}><div className="vp-process-symbol"><Icon name={["upload","file","image","printer","box"][index]||"file"}/></div><h3><span>{index+1}</span>{step.title}</h3><p>{step.desc}</p></li>)}</ol>
          <div className="vp-process-consult"><Icon name="chat"/><p>Chưa có file? VinPrint tư vấn từ ý tưởng của bạn.</p><button className="red" onClick={()=>openQuote("Tư vấn thiết kế và in tem nhãn")}>Gửi yêu cầu in →</button></div>
          <div className="vp-guide-links"><Link prefetch={false} href="/huong-dan/chon-chat-lieu-tem">Chọn chất liệu tem</Link><Link prefetch={false} href="/huong-dan/chon-kich-thuoc-tem">Đo kích thước tem</Link><Link prefetch={false} href="/huong-dan/ky-thuat-in-tem">Đo tem & so sánh cách cắt</Link></div>
        </section>

        <section className="vp-info-section vp-home-tools" id="cong-cu-mien-phi" aria-labelledby="free-tools-title"><div className="vp-section-top"><div><h2 id="free-tools-title">Công cụ miễn phí cho file in</h2><p>Chọn công cụ để bắt đầu. Miễn phí, không cần tài khoản.</p></div><Link className="vp-all-tools" href="/cong-cu-mien-phi">Xem {freeTools.length} công cụ →</Link></div><div className="vp-home-tool-grid">{HOME_TOOL_ORDER.map(id=>freeTools.find(tool=>tool.id===id)).filter(tool=>tool!==undefined).map(tool=><Link prefetch={false} key={tool.id} className="vp-home-tool" href={"/cong-cu-mien-phi?tool="+tool.id}><ToolPreview tool={tool.id} layoutPreview/><div className="vp-tool-copy"><h3>{tool.name}</h3><p>{tool.description}</p></div><div className="vp-tool-bottom"><span>{tool.group}</span><span className="vp-tool-open">Mở công cụ <span aria-hidden="true">→</span></span></div></Link>)}<Link prefetch={false} className="vp-home-tool vp-home-tool-cta" href="/#nhan-bao-gia"><span className="vp-tool-preview vp-home-tool-cta-icon" aria-hidden="true"><svg viewBox="0 0 104 76" fill="none" focusable="false"><rect x="30" y="12" width="44" height="52" rx="7" fill="#fff" stroke="#fff" strokeOpacity=".6"/><path d="M52 50V28m-9 9 9-9 9 9" stroke="#b80f24" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/><path d="M40 56h24" stroke="#b80f24" strokeWidth="4" strokeLinecap="round"/></svg></span><div className="vp-tool-copy"><h3>Gửi file in</h3><p>Xử lý xong, gửi file kèm kích thước và số lượng để xưởng kiểm tra.</p></div><div className="vp-tool-bottom"><span>Đặt in</span><span className="vp-tool-open">Nhận tư vấn <span aria-hidden="true">→</span></span></div></Link></div><Link prefetch={false} className="vp-inline-link" href="/blog/chuan-bi-file-in-tem-khong-bi-mo">Kiểm tra kích thước, ảnh, font và đường cắt trước khi gửi in →</Link></section>

        <section className="vp-info-section" id="danh-gia" aria-labelledby="reviews-title">
<div className="vp-section-top"><div><h2 id="reviews-title">{reviews.title}</h2><p>{reviews.ratingValue} · {reviews.ratingCount}</p></div><span className="vp-review-links"><Link prefetch={false} href={SHOPEE_SHOP_URL} target="_blank" rel="noreferrer">Xem đánh giá tại shop Shopee →</Link><a href={GOOGLE_REVIEW_URL} target="_blank" rel="noreferrer">Đánh giá VinPrint trên Google →</a></span></div>
<div className="vp-review-grid">{reviews.items.map((review,index)=><article key={index}><div><Image unoptimized src={CUSTOMER_AVATARS[index % 3]} alt="" width={44} height={44} loading="lazy"/><div><strong>{review.name}</strong><small>{review.platform} · Avatar minh họa</small></div></div><blockquote>{review.text}</blockquote></article>)}</div>
</section>
<section className="vp-info-section vp-quote-callout" id="nhan-bao-gia">
          <div><h2>{finalCta.title}</h2><p>{finalCta.subtitle}</p><p>Chuẩn bị kích thước, số lượng, chất liệu và ngày cần nhận để xưởng xác nhận giá, lịch in và vận chuyển trước khi đặt hàng.</p><div className="vp-customer-proof"><div>{CUSTOMER_AVATARS.map(src=><Image unoptimized key={src} src={src} alt="" width={36} height={36} loading="lazy"/>)}</div><small>{finalCta.trustText} · Avatar minh họa</small></div></div>
          <button className="red" onClick={()=>openQuote("In tem nhãn")}>Chuẩn bị yêu cầu báo giá →</button><Link prefetch={false} className="vp-action" href={zaloUrl} target="_blank" rel="noreferrer" onClick={()=>trackEvent("click_zalo",{position:"tet_final_cta"})}>{finalCta.zaloLabel} →</Link>
        </section>



        <section className="vp-info-section vp-faq-contact" aria-label="Hỏi đáp và liên hệ">
          <script id="vinprint-home-faq" type="application/ld+json" dangerouslySetInnerHTML={{__html:safeSchemaJson(faqStructuredData(faq.items))}}/><div id="faq"><h2>{faq.title}</h2>{faq.items.map((item,index)=><details key={index}><summary>{item.q}</summary><p>{item.a}</p></details>)}</div>
          <div className="vp-contact-card" id="lien-he-xuong">
            <h2>Thông tin xưởng VinPrint</h2><p><Icon name="map"/>{contact.address}</p><p><Icon name="phone"/><Link prefetch={false} href={callUrl} onClick={()=>trackEvent("click_phone",{position:"tet_contact"})}>{contact.phoneDisplay}</Link></p>
            <p>{contact.hoursWeekday}<br/>{contact.hoursWeekend}</p>
            <Link prefetch={false} className="vp-map-link" href={GOOGLE_BUSINESS_PROFILE_URL} target="_blank" rel="noreferrer" onClick={()=>trackEvent("open_google_maps",{position:"tet_contact"})}>Xem bản đồ đường đến xưởng →</Link>
            <button className="vp-map-toggle" aria-expanded={showMap} aria-controls="vinprint-map-panel" onClick={()=>{if(!showMap)trackEvent("load_google_map",{position:"tet_contact"});setShowMap(v=>!v);}}>{showMap?"Ẩn bản đồ":"Xem bản đồ"}</button><div id="vinprint-map-panel" hidden={!showMap} aria-hidden={!showMap}>{showMap&&<iframe src={GOOGLE_BUSINESS_PROFILE_EMBED_URL} title="Địa chỉ xưởng VinPrint trên Google Maps" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/>}</div><div className="vp-qr"><Image unoptimized src="/images/zalo-qr.png" alt="Mã QR Zalo VinPrint" width="120" height="120" loading="lazy"/><div><strong>{faq.qrTitle}</strong><p>{faq.qrSubtitle}</p><Link prefetch={false} href={zaloUrl} target="_blank" rel="noreferrer" onClick={()=>trackEvent("click_zalo",{position:"tet_contact"})}>{faq.qrCtaLabel} →</Link></div></div>
          </div>
        </section>

        <footer className="vp-footer">
          <div><h2>VinPrint</h2><p>{footer.about}</p></div>
          <nav aria-label="Liên kết pháp lý">{footer.companyLinks.map(item=><Link prefetch={false} key={item.href} href={safePublicHref(item.href)}>{item.label}</Link>)}</nav>
          <nav className="vp-site-links" aria-label="Điều hướng VinPrint">{content.header.menu.map(item=><Link prefetch={false} key={item.href} href={safePublicHref(item.href)}>{item.label}</Link>)}</nav><nav className="vp-footer-social" aria-label="Mạng xã hội VinPrint"><a href={FACEBOOK_PAGE_URL} target="_blank" rel="noreferrer">Fanpage Facebook</a><a href={MESSENGER_URL} target="_blank" rel="noreferrer" onClick={()=>trackEvent("click_messenger",{position:"footer"})}>Nhắn Messenger</a><a href={SHOPEE_SHOP_URL} target="_blank" rel="noreferrer">Shop Shopee</a></nav><div className="vp-footer-bottom"><span>{footer.copyright}</span><Link prefetch={false} href="/san-pham">Tất cả sản phẩm</Link><Link prefetch={false} href={callUrl}>{contact.phoneDisplay}</Link></div>
        </footer>
      </main>
    </div>

    <dialog ref={dialogRef} id="dialog" onClose={closeDialog} onClick={e=>{if(e.target===dialogRef.current){const r=dialogRef.current.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog();}}}>
      <button id="close" aria-label="Đóng hộp thoại" onClick={closeDialog}><X size={21}/></button>
      {modal?.kind==="quote"&&<div id="dialog-content"><h2>Nhận báo giá in</h2><p>Điền những gì bạn đã biết; ô nào chưa rõ cứ để trống, xưởng tư vấn qua Zalo.</p>
        <QuoteRequestForm key={selectedProduct+(quoteExtra.note||"")} source="tet_quote" zaloUrl={zaloUrl} initial={{product:selectedProduct,...quoteExtra}} productOptions={[...featuredItems.map(i=>i.name),...advertisingItems.map(i=>i.name),...catalogProducts.map(p=>p.name)]}/>
      </div>}
      {modal?.kind==="upload"&&<div id="dialog-content"><h2>Gửi file in cho VinPrint</h2><p>Gửi trực tiếp qua Zalo để xưởng kiểm tra file và xác nhận quy cách trước khi in.</p><ol className="vp-upload-steps"><li>Chuẩn bị file PDF, AI, CDR hoặc ảnh rõ nét; kèm font nếu file cần chỉnh sửa.</li><li>Ghi kích thước, chất liệu, số lượng mỗi mẫu và ngày cần nhận.</li><li>Mở Zalo, đính kèm file và gửi tin nhắn cho VinPrint.</li></ol><Link prefetch={false} className="red vp-action vp-zalo-link" href={zaloUrl} target="_blank" rel="noreferrer" onClick={()=>trackEvent("click_zalo",{position:"tet_upload"})}>Mở Zalo gửi file →</Link><Link prefetch={false} className="vp-inline-link" href="/huong-dan/chon-kich-thuoc-tem">Xem hướng dẫn chuẩn bị kích thước</Link><p className="vp-fine">Không có bước tải file lên website trong luồng này.</p></div>}
      {modal?.kind==="order"&&<div id="dialog-content"><h2>Hỗ trợ đơn hàng</h2><p>Gửi mã đơn, tên hoặc số điện thoại đặt hàng qua Zalo để VinPrint kiểm tra và phản hồi tình trạng đơn.</p><Link prefetch={false} className="red vp-action vp-zalo-link" href={zaloUrl} target="_blank" rel="noreferrer" onClick={()=>trackEvent("click_zalo",{position:"tet_order"})}>Nhắn Zalo hỗ trợ đơn hàng →</Link><p>Đơn đặt qua Shopee có thể kiểm tra trong mục Đơn mua của ứng dụng Shopee.</p><Link prefetch={false} href={callUrl}>Gọi xưởng: {contact.phoneDisplay}</Link></div>}
      {modal?.kind==="sample"&&<div className="vp-picker-preview" id="dialog-content"><h2>{modal.pick.name}</h2><Image unoptimized src={homeLabelImage(modal.pick,content.seasonalThemes.activeId==="tet")} width={750} height={750} alt={modal.pick.name+" — ảnh minh họa AI"}/><p>{modal.pick.description} Hình minh họa, xưởng chỉnh theo thương hiệu của bạn.</p><button className="vp-picker-select" onClick={()=>selectHomeLabel(modal.pick)}>Dùng mẫu này & nhận báo giá</button></div>}
      {modal?.kind==="poster"&&<div className="vp-poster-dialog"><h2>{pricing.posters[modal.index]?.title}</h2><Image unoptimized src={pricingPosterAssets[modal.index].src} width={pricingPosterAssets[modal.index].width} height={pricingPosterAssets[modal.index].height} alt={pricing.posters[modal.index]?.title||"Bảng giá VinPrint"}/><p>{pricing.disclaimer}</p></div>}
    </dialog>
  </div>;
}



