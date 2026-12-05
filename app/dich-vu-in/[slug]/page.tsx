import type {Metadata} from "next";
import {notFound} from "next/navigation";
import PrintServicePage from "../../components/storefront/PrintServicePage";
import {PRINT_SERVICES,printServiceBySlug,printServicePath,printServiceImage} from "../../lib/print-services";
export function generateStaticParams(){return PRINT_SERVICES.map(s=>({slug:s.slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params,s=printServiceBySlug[slug];if(!s)return {};
 return {title:s.name+" theo yêu cầu | Quy cách & báo giá",description:s.description,alternates:{canonical:printServicePath(s)},openGraph:{title:s.name+" | VinPrint",description:s.description,url:printServicePath(s),images:[{url:printServiceImage(s),alt:s.name+" — minh họa AI"}]}};
}
export default async function Page({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params,s=printServiceBySlug[slug];if(!s)notFound();
 const url="https://vinprint.vn"+printServicePath(s);
 const data=[{"@context":"https://schema.org","@type":"Service",name:s.name,description:s.description,image:"https://vinprint.vn"+printServiceImage(s),url,provider:{"@type":"Organization",name:"VinPrint",url:"https://vinprint.vn"}},
 {"@context":"https://schema.org","@type":"FAQPage",mainEntity:s.faqs.map(f=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))},
 {"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{name:"Trang chủ",item:"https://vinprint.vn"},{name:"Sản phẩm",item:"https://vinprint.vn/san-pham"},{name:s.name,item:url}].map((i,n)=>({"@type":"ListItem",position:n+1,...i}))}];
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,"\\u003c")}}/><PrintServicePage service={s}/></>;
}
