import {HOME_LABEL_PICKS,type HomeLabelPick} from "./home-label-picker";
import type {StorefrontFilter} from "./storefront";
import {productBySlug} from "./products";
import {quoteMaterialForProductSlug} from "./catalog-order";
export const APPROVED_HOME_PICKS:HomeLabelPick[]=[...HOME_LABEL_PICKS,
 {id:"HOLO",slug:"tem-7-mau",name:"Tem hologram",image:"hologram",imageSrc:"/images/tet-2027/products/tem-7-mau.webp",material:"Decal ánh kim",use:"Nhãn thương hiệu",description:"Hiệu ứng đổi sắc theo góc nhìn.",filters:["label","metal","pack"]},
 {id:"UV",slug:"tem-uv-dtf",name:"Tem UV DTF",image:"uv",imageSrc:"/images/tet-2027/products/tem-uv-dtf.webp",material:"UV DTF",use:"Ly & bề mặt cứng",description:"Logo nổi trên ly và vật dụng.",filters:["label"]},
];
export const HOME_MATERIAL_FILTERS=[{id:"all",label:"Tất cả"},{id:"paper",label:"Tem giấy"},{id:"water",label:"Chống nước"},{id:"clear",label:"Tem trong"},{id:"metal",label:"Ánh kim"},{id:"holo",label:"Hologram"}] as const;
export type HomeMaterialFilter=typeof HOME_MATERIAL_FILTERS[number]["id"];
export const HOME_COMPACT_TOOLS=["compress","remove-bg","pts","cdr"] as const;
function extraPick(slug:string):HomeLabelPick{const p=productBySlug[slug];return{id:slug.toUpperCase(),slug,name:p.name,image:slug,imageSrc:"/images/tet-2027/products/"+slug+".webp",material:quoteMaterialForProductSlug(slug),use:p.uses[0],description:p.description,filters:["label",...(slug==="tem-bac"?["metal" as const]:slug==="sticker-trang-tri"?["sticker" as const]:[])]};}
export function approvedHomePicks(filter:StorefrontFilter="all",material:HomeMaterialFilter="all"):HomeLabelPick[]{
 let picks=[...APPROVED_HOME_PICKS];
 if(filter==="metal")picks.push(extraPick("tem-bac"));
 if(filter==="sticker")picks.push(extraPick("sticker-trang-tri"));
 if(filter==="label")picks.push(extraPick("tem-bac"),extraPick("tem-bao-hanh"),extraPick("tem-phu-san-pham"),extraPick("sticker-trang-tri"));
 picks=picks.filter(p=>filter==="all"||filter==="tet"||p.filters.includes(filter));
 const slugs:Partial<Record<HomeMaterialFilter,string[]>>={paper:["tem-giay"],water:["tem-nhua-chong-nuoc"],clear:["tem-nhua-trong"],metal:["tem-vang","tem-bac"],holo:["tem-7-mau"]};
 return material==="all"?picks:picks.filter(p=>slugs[material]?.includes(p.slug));
}
