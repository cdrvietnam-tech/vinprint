import type {Metadata} from "next";
import {CALENDAR_PATH,CALENDAR_FAQS,calendarSamplePath,calendarImage,type CalendarSample} from "./desk-calendars";
export function calendarMetadata(sample?:CalendarSample):Metadata{
 const path=sample?calendarSamplePath(sample):CALENDAR_PATH,title=sample?sample.heading+" theo yêu cầu":"In lịch để bàn lò xo theo yêu cầu",description=sample?.description||"Xem mẫu lịch phong cảnh, lịch doanh nghiệp và lịch tối giản theo phong cách Tết. Chọn năm, khổ, số cuốn, giấy, lò xo và gửi quy cách để VinPrint tư vấn báo giá.";
 return {title,description,alternates:{canonical:path},openGraph:{title:title+" | VinPrint",description,url:path,images:[{url:calendarImage(sample),alt:(sample?.name||"Lịch để bàn lò xo")+" — ảnh minh họa AI"}]}};
}
export function calendarStructuredData(sample?:CalendarSample){
 const path=sample?calendarSamplePath(sample):CALENDAR_PATH,metadata=calendarMetadata(sample),faqs=sample?[...sample.faqs,...CALENDAR_FAQS.slice(0,3)]:CALENDAR_FAQS;
 const crumbs=[{name:"Trang chủ",item:"https://vinprint.vn"},{name:"Sản phẩm",item:"https://vinprint.vn/san-pham"},{name:"Lịch để bàn",item:"https://vinprint.vn"+CALENDAR_PATH},...(sample?[{name:sample.name,item:"https://vinprint.vn"+path}]:[])];
 return [{"@context":"https://schema.org","@type":"Service",name:sample?.heading||"In lịch để bàn lò xo",description:metadata.description,url:"https://vinprint.vn"+path,image:"https://vinprint.vn"+calendarImage(sample),provider:{"@type":"Organization",name:"VinPrint",url:"https://vinprint.vn"}},
 {"@context":"https://schema.org","@type":"FAQPage",mainEntity:faqs.map(f=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))},
 {"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:crumbs.map((item,i)=>({"@type":"ListItem",position:i+1,...item}))}];
}
