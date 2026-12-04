"use client";
import {useState} from "react";
import ManagedSampleGallery from "./ManagedSampleGallery";
import LargeFormatGrid from "../storefront/LargeFormatGrid";
import QuoteRequestDialog from "../storefront/QuoteRequestDialog";
import {LARGE_FORMAT_SERVICES,largeFormatQuote} from "../../lib/large-format";
import type {QuoteDraft} from "../../lib/quote-request";
export default function SampleLibraryHub({initialGroup,initialKind}:{initialGroup?:string;initialKind?:string}){
 const[kind,setKind]=useState(initialKind==="kho-lon"?"large":"labels"),[request,setRequest]=useState<Partial<QuoteDraft>|null>(null);
 return <><nav className="vp-library-kinds" aria-label="Loại mẫu"><button aria-pressed={kind==="labels"} onClick={()=>setKind("labels")}>Mẫu tem & bao lì xì</button><button aria-pressed={kind==="large"} onClick={()=>setKind("large")}>In khổ lớn & sự kiện</button></nav>
 {kind==="labels"?<ManagedSampleGallery initialGroup={initialGroup}/>:<section className="vp-library-large" aria-labelledby="large-samples-title"><h2 id="large-samples-title">Mẫu ấn phẩm khổ lớn</h2><p>Chọn ý tưởng cho banner, standee, menu formex hoặc hashtag cầm tay. Xưởng chỉnh nội dung và quy cách theo yêu cầu.</p><LargeFormatGrid services={LARGE_FORMAT_SERVICES} samples onSelect={s=>setRequest(largeFormatQuote(s,true))}/><p className="vp-catalog-fine">Ảnh minh họa AI theo theme Tết, không phải ảnh đơn hàng đã sản xuất. Báo giá sau khi xác nhận vật liệu, kích thước và gia công.</p></section>}
 <QuoteRequestDialog request={request} onClose={()=>setRequest(null)} source="large_sample_gallery"/></>;
}
