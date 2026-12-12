import {newQuoteContext,type QuoteDraft} from "./quote-request";

export type ShopImage={src:string;thumb:string;width:number;height:number};
export const SHOP_ORDER_FORM_ID="vp-shop-order-form";
export type ShopVariant={id:string;name:string;sku:string;priceVnd:number;stock:number;image:ShopImage|null};
export type ShopProduct={id:string;name:string;group:string;description:string;images:ShopImage[];options:{name:string;image:ShopImage|null}[];variants:ShopVariant[];sourceUrl:string;notes:string[]};
export type ShopCard=Pick<ShopProduct,"id"|"name"|"group">&{image:ShopImage;min:number;max:number;variants:number};
export const shopGroups=[{id:"all",label:"Tất cả"},{id:"stickers",label:"Sticker trang trí"},{id:"labels",label:"Tem nhãn sản phẩm"},{id:"uv",label:"Tem UV DTF"},{id:"food",label:"Decal quán ăn & đồ uống"},{id:"signs",label:"Biển báo & chỉ dẫn"},{id:"office",label:"Thiệp & ấn phẩm"},{id:"other",label:"Quà tặng & sản phẩm khác"}];
export const shopPath=(id:string)=>"/mau-co-san/"+id;
export const money=(n:number)=>new Intl.NumberFormat("vi-VN",{style:"currency",currency:"VND",maximumFractionDigits:0}).format(n);
export function shopCard(p:ShopProduct):ShopCard{const prices=p.variants.map(v=>v.priceVnd);return{id:p.id,name:p.name,group:p.group,image:p.images[0],min:Math.min(...prices),max:Math.max(...prices),variants:p.variants.length};}
export function shopOrder(p:ShopProduct,v:ShopVariant,quantity:number):Partial<QuoteDraft>{return newQuoteContext({product:p.name,sampleCode:"SP-"+p.id,sampleTitle:p.name,sampleImage:"https://vinprint.vn"+(v.image||p.images[0]).src,quantity:String(quantity),note:["Mã phân loại: "+v.id,"Lựa chọn: "+v.name,"Giá theo dữ liệu ngày 12/12/2026: "+money(v.priceVnd),"Tạm tính "+quantity+" × "+money(v.priceVnd)+" = "+money(quantity*v.priceVnd),"Nhờ VinPrint xác nhận giá, số lượng và thời gian giao trước khi chốt đơn."].join("\n")});}
