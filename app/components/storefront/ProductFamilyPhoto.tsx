"use client";
import Image from "next/image";
import type {CSSProperties} from "react";
import {familyHeroFrame,type FamilyRect,type ProductFamilyVisual} from "../../lib/product-family-visuals";
export type FamilyPhotoView="overview"|"detail"|"application"|"surface"|"article"|"flowers";
export default function ProductFamilyPhoto({visual,view,alt,className=""}:{visual:ProductFamilyVisual;view:FamilyPhotoView;alt:string;className?:string}){
 const rect:FamilyRect=view==="overview"?familyHeroFrame(visual):visual.rects[view];
 const[x,y,w,h]=rect;
 const style:CSSProperties={aspectRatio:w+" / "+h,"--family-photo-width":visual.sourceWidth/w*100+"%","--family-photo-left":-x/w*100+"%","--family-photo-top":-y/w*100+"%"} as CSSProperties;
 if(view==="overview"){
  const position=(v:number,space:number)=>space>0?v/space*100:0;
  const[a,b,c,d]=visual.rects.main,[e,f,g,k]=visual.rects.detail;
  style.maskImage="linear-gradient(#000 0 0),radial-gradient(ellipse closest-side,#000 99%,transparent 100%)";
  style.maskSize=`${c/w*100}% ${d/h*100}%,${g/w*100}% ${k/h*100}%`;
  style.maskPosition=`${position(a-x,w-c)}% ${position(b-y,h-d)}%,${position(e-x,w-g)}% ${position(f-y,h-k)}%`;
  style.maskRepeat="no-repeat";
 }
 return <span className={"family-board-photo uv-crop "+className} style={style} aria-hidden={view==="flowers"||undefined}><Image unoptimized src={visual.asset} width={visual.sourceWidth} height={visual.sourceHeight} alt={alt} loading={view==="overview"?"eager":"lazy"}/></span>;
}
