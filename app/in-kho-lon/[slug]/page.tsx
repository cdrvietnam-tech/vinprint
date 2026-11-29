import type {Metadata} from "next";
import {notFound} from "next/navigation";
import LargeFormatPage from "../../components/storefront/LargeFormatPage";
import {LARGE_FORMAT_SERVICES,largeFormatBySlug,largeFormatImage} from "../../lib/large-format";
export function generateStaticParams(){return LARGE_FORMAT_SERVICES.map(s=>({slug:s.slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const{slug}=await params,s=largeFormatBySlug[slug];return s?{title:s.name+" theo yêu cầu | Mẫu và quy cách",description:s.description,alternates:{canonical:"/in-kho-lon/"+s.slug},openGraph:{title:s.name+" | VinPrint",description:s.description,url:"/in-kho-lon/"+s.slug,images:[{url:largeFormatImage(s),alt:s.name}]}}:{};}
export default async function Page({params}:{params:Promise<{slug:string}>}){const{slug}=await params,s=largeFormatBySlug[slug];if(!s)notFound();const data={"@context":"https://schema.org","@type":"Service",name:s.name,description:s.description,url:"https://vinprint.vn/in-kho-lon/"+s.slug,provider:{"@type":"Organization",name:"VinPrint",url:"https://vinprint.vn"}};return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,"\\u003c")}}/><LargeFormatPage service={s}/></>;}
