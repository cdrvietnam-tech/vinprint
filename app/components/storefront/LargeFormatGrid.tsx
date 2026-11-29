"use client";
import Image from "next/image";
import Link from "next/link";
import {largeFormatImage,type LargeFormatService} from "../../lib/large-format";
import "./large-format.css";
export default function LargeFormatGrid({services,onSelect,samples=false}:{services:LargeFormatService[];onSelect:(service:LargeFormatService)=>void;samples?:boolean}){return <div className="vp-large-grid">{services.map(service=><article key={service.slug} data-large-service={service.slug}><Link className="vp-large-photo" href={"/in-kho-lon/"+service.slug}><Image unoptimized src={largeFormatImage(service)} width={900} height={900} alt={service.name+" — ảnh minh họa AI"} loading="lazy"/></Link><div className="vp-large-copy"><h3>{service.shortName}</h3><p>{service.description}</p><span>Báo giá theo quy cách</span><button onClick={()=>onSelect(service)} className="red">{samples?"Chọn mẫu & báo giá":"Nhận báo giá"}</button><Link href={"/in-kho-lon/"+service.slug}>Xem quy cách →</Link></div></article>)}</div>}
