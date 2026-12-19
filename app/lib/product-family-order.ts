import type {Product} from "./products";
import type {QuoteDraft} from "./quote-request";
import {productApplication,productVisualQuote} from "./product-visuals";
import {productFamilyVisual} from "./product-family-visuals";

export const PRODUCT_FAMILY_QUOTE_EVENT="vinprint:family-quote";
export type FamilyOrderView="overview"|"application"|"surface";
export function familyProductSlug(pathname:string):string|undefined{
 const match=/^\/san-pham\/([^/]+)\/?$/.exec(pathname);
 return match&&productFamilyVisual(match[1])?match[1]:undefined;
}
export function familyVisualQuote(product:Product,view:FamilyOrderView="overview"):Partial<QuoteDraft>{
 const base=productVisualQuote(product,view!=="overview",true);
 if(view==="overview")return {...base,sampleImage:"https://vinprint.vn/images/product-family-photos/"+product.slug+"-main.webp"};
 const application=productApplication(product,true),suffix=view==="application"?"A":"B";
 return {...base,sampleCode:application.code+"-"+suffix,sampleTitle:product.name+" — mẫu ứng dụng "+suffix,sampleImage:"https://vinprint.vn/images/product-family-photos/"+product.slug+"-"+view+".webp"};
}
