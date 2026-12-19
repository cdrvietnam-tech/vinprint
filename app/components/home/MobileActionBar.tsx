"use client";

import Link from "next/link";
import {printServiceNavigation,PRINT_QUOTE_FORM_ID} from "../../lib/print-service-navigation";
import { usePathname } from "next/navigation";
import "./mobile-action-bar.css";
import { Phone, Tag } from "lucide-react";
import { ZaloIcon } from "../icons";
import { trackEvent } from "../../lib/analytics";
import { useSiteContent } from "../SiteContentProvider";
import {SHOP_ORDER_FORM_ID} from "../../lib/shopee-catalog";
import {familyProductSlug,PRODUCT_FAMILY_QUOTE_EVENT} from "../../lib/product-family-order";

export default function MobileActionBar() {
  const { contact,seasonalThemes } = useSiteContent();
  const pathname = usePathname();
  const familySlug=seasonalThemes.activeId==="tet"?familyProductSlug(pathname||""):undefined;
  const zaloUrl = contact.zaloUrl;
  if (pathname?.startsWith("/admin")) return null;
  const isTools=pathname?.startsWith("/cong-cu-mien-phi");
  const isEnvelope=pathname?.startsWith("/in-bao-li-xi");
  const isLarge=pathname?.startsWith("/in-kho-lon");
  const phoneHref = `tel:${contact.phone}`;
  const service=printServiceNavigation(pathname||"");
  if(familySlug)return <nav aria-label="Liên hệ nhanh" className="vp-mobile-contact vp-mobile-contact-family"><div className="grid grid-cols-3 gap-2 px-3 py-2"><a href={phoneHref} aria-label={`Gọi ngay ${contact.phoneDisplay}`} onClick={()=>trackEvent("click_phone",{position:"mobile_bar"})}><Phone aria-hidden="true"/>Gọi ngay</a><button type="button" data-family-mobile-quote={familySlug} onClick={()=>window.dispatchEvent(new CustomEvent(PRODUCT_FAMILY_QUOTE_EVENT,{detail:{slug:familySlug}}))}><Tag aria-hidden="true"/>Báo giá mẫu này</button><a href={zaloUrl} target="_blank" rel="noopener noreferrer" onClick={()=>trackEvent("click_zalo",{position:"mobile_bar"})}><ZaloIcon aria-hidden="true"/>Tư vấn Zalo</a></div></nav>;
  if(/^\/mau-co-san\/\d+$/.test(pathname||""))return <nav aria-label="Liên hệ nhanh" className="vp-mobile-contact vp-mobile-contact-service"><div><a href={phoneHref} aria-label={`Gọi ngay ${contact.phoneDisplay}`} onClick={()=>trackEvent("click_phone",{position:"mobile_bar"})}><Phone aria-hidden="true"/>Gọi ngay</a><button type="submit" form={SHOP_ORDER_FORM_ID} data-shop-mobile-order><ZaloIcon aria-hidden="true"/>Đặt mẫu đã chọn</button></div></nav>;
  if(service)return <nav aria-label="Liên hệ nhanh" className="vp-mobile-contact vp-mobile-contact-service"><div>
    <a href={phoneHref} aria-label={`Gọi ngay ${contact.phoneDisplay}`} onClick={()=>trackEvent("click_phone",{position:"mobile_bar"})}><Phone aria-hidden="true"/>Gọi ngay</a>
    <button type="submit" form={PRINT_QUOTE_FORM_ID} data-service-mobile-quote={service.slug}><ZaloIcon aria-hidden="true"/>Báo giá {service.shortName.toLowerCase()}</button>
  </div></nav>;
  return (
    <nav
      aria-label="Liên hệ nhanh"
      className={"vp-mobile-contact"+(isTools?" vp-mobile-contact-tools":"")}
    >
      <div className="grid grid-cols-3 gap-2 px-3 py-2">
        <a
          href={phoneHref}
          aria-label={`Gọi ngay ${contact.phoneDisplay}`}
          onClick={() => trackEvent("click_phone", { position: "mobile_bar" })}
          className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-gray-800 font-bold text-xs hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <Phone className="w-5 h-5" aria-hidden="true" />
          Gọi ngay
        </a>
        {!isTools&&<Link
          href={isEnvelope?"#yeu-cau-li-xi":isLarge?"#quy-cach-in":"/#bang-gia"}
          aria-label={isEnvelope?"Chuẩn bị báo giá bao lì xì":isLarge?"Xem quy cách in khổ lớn":"Xem giá in tham khảo"}
          onClick={() => {if(!isLarge&&!isEnvelope)trackEvent("view_pricing", { position: "mobile_bar" });}}
          className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-indigo-700 font-bold text-xs hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <Tag className="w-5 h-5" aria-hidden="true" />
          {isEnvelope?"Báo giá lì xì":isLarge?"Quy cách":"Giá in"}
        </Link>}
        <a
          href={zaloUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={isTools?"Gửi file đặt in qua Zalo":"Chốt in qua Zalo với VinPrint"}
          onClick={() => trackEvent("click_zalo", { position: "mobile_bar" })}
          className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl bg-blue-700 text-white font-bold text-xs shadow-sm hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-900"
        >
          <ZaloIcon className="w-5 h-5" aria-hidden="true" />
          {isTools?"Gửi file qua Zalo":"Chốt in Zalo"}
        </a>
      </div>
    </nav>
  );
}
