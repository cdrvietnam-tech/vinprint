"use client";
import {useState} from "react";
import ResponsiveThumbnail from "../ResponsiveThumbnail";
import {PRINT_COMPARISONS} from "../../lib/print-services";
export default function PrintComparisons(){
 const [active,setActive]=useState(0),comparison=PRINT_COMPARISONS[active];
 return <div className="vp-print-comparison"><div role="group" aria-label="Chọn so sánh giấy và gia công" className="vp-print-comparison-tabs">{PRINT_COMPARISONS.map((item,i)=><button key={item.id} type="button" aria-pressed={active===i} onClick={()=>setActive(i)}>{item.title}</button>)}</div>
 <figure><ResponsiveThumbnail key={comparison.id} src={"/images/print-comparisons-tet/"+comparison.id+".webp"} alt={comparison.left+" bên trái và "+comparison.right+" bên phải — ảnh minh họa AI"} width={1200} height={800} sizes="(max-width:700px) 90vw, (max-width:1250px) 75vw, 1000px"/><figcaption>Ảnh minh họa AI · Đối chiếu với mẫu giấy và gia công thực tế trước khi chốt</figcaption></figure>
 <div className="vp-print-comparison-captions"><div><h3>{comparison.left}</h3><p>{comparison.leftText}</p></div><div><h3>{comparison.right}</h3><p>{comparison.rightText}</p></div></div><p className="vp-print-comparison-note">{comparison.note}</p>
 </div>;
}
