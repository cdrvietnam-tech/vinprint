"use client";
import Link from "next/link";
import ResponsiveThumbnail from "../ResponsiveThumbnail";
import {printServiceImage, printServicePath, type PrintService} from "../../lib/print-services";
import "./print-services.css";
export default function PrintServiceGrid({services}:{services:PrintService[]}) {
  return <div className="vp-print-grid">{services.map(service=><article key={service.slug} data-print-service={service.slug}>
    <Link href={printServicePath(service)} className="vp-print-grid-photo"><ResponsiveThumbnail src={printServiceImage(service)} alt={service.name + " — ảnh minh họa AI theo phong cách Tết"} width={1200} height={800} sizes="(max-width: 700px) 45vw, (max-width: 1250px) 28vw, 23vw"/></Link>
    <div><h3><Link href={printServicePath(service)}>{service.name}</Link></h3><p>{service.uses.join(" · ")}</p><Link className="vp-print-grid-link" href={printServicePath(service)}>Xem mẫu & chọn quy cách →</Link></div>
  </article>)}</div>;
}
