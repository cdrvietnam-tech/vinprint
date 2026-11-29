import type {Product} from "./products";
import {HOME_LABEL_PICKS,homeLabelImage} from "./home-label-picker";
import {MATERIAL_ADVICE} from "./quote-request";
export function quoteMaterialForProductSlug(slug:string){return HOME_LABEL_PICKS.find(p=>p.slug===slug)?.material||(slug==="tem-uv-dtf"?"UV DTF":["tem-bac","tem-7-mau"].includes(slug)?"Decal ánh kim":MATERIAL_ADVICE);}
export function quoteMaterialFromHref(href:string){try{const u=new URL(href,"https://vinprint.vn"),match=/^\/san-pham\/([^/]+)\/?$/.exec(u.pathname);return u.origin==="https://vinprint.vn"&&match?quoteMaterialForProductSlug(match[1]):MATERIAL_ADVICE;}catch{return MATERIAL_ADVICE;}}

export function catalogProductImage(product:Pick<Product,"slug"|"image">,tet:boolean){const pick=HOME_LABEL_PICKS.find(p=>p.slug===product.slug);return tet&&pick?homeLabelImage(pick):product.image;}
