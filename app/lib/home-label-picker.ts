import type {StorefrontFilter} from "./storefront";
import type {QuoteDraft} from "./quote-request";
export type HomeLabelPick={id:string;slug:string;name:string;image:string;imageSrc?:string;material:string;use:string;description:string;filters:StorefrontFilter[]};
export const HOME_LABEL_PICKS:HomeLabelPick[]=[
 {id:"GIAY",slug:"tem-giay",name:"Tem giấy",image:"paper",material:"Decal giấy",use:"Hộp & túi giấy",description:"Dán hộp, túi và bao bì khô.",filters:["label","sticker","pack"]},
 {id:"NHUA",slug:"tem-nhua-chong-nuoc",name:"Tem nhựa chống nước",image:"plastic",material:"Decal nhựa chống nước",use:"Chai & đồ uống",description:"Phù hợp bao bì cần độ bền ẩm.",filters:["label","sticker","water"]},
 {id:"TRONG",slug:"tem-nhua-trong",name:"Tem trong",image:"clear",material:"Decal trong",use:"Chai & hũ trong",description:"Giữ trong nền, nổi bật nội dung in.",filters:["label","water"]},
 {id:"KIM",slug:"tem-vang",name:"Tem ánh kim",image:"metal",material:"Decal ánh kim",use:"Quà tặng & thương hiệu",description:"Điểm nhấn bắt sáng cho hộp quà.",filters:["label","metal","pack"]},
];
export function homeLabelPicks(filter:StorefrontFilter){return HOME_LABEL_PICKS.filter(p=>filter==="all"||filter==="tet"||p.filters.includes(filter));}
export function homeLabelImage(pick:HomeLabelPick,tet=true){return tet?(pick.imageSrc||`/images/tet-2027/materials/${pick.image}.webp`):`/images/tet-2027/crops/home-${pick.slug}.webp`;}
export function homeLabelQuote(pick:HomeLabelPick,tet=true):Partial<QuoteDraft>{return {product:pick.name,material:pick.material,sampleCode:"VP-"+pick.id,sampleTitle:pick.name+(tet?" — mẫu Tết":" — mẫu tham khảo"),sampleImage:"https://vinprint.vn"+homeLabelImage(pick,tet),note:"Tham khảo bố cục mẫu, chỉnh logo và nội dung theo sản phẩm của tôi. Nhờ xưởng xác nhận quy cách và báo giá."};}
