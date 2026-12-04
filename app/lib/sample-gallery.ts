import {ENVELOPE_SAMPLES,ENVELOPE_PATH,ENVELOPE_IMAGES,envelopeQuote} from "./lucky-envelopes";
import type {QuoteDraft} from "./quote-request";
import {newQuoteContext} from "./quote-request";
import {quoteMaterialFromHref} from "./catalog-order";
import type {ManagedMediaItem} from "./media-collections";
export const sampleGroups=[{id:"all",label:"Tất cả mẫu"},{id:"bottles",label:"Chai & lọ"},{id:"food",label:"Thực phẩm & đồ uống"},{id:"brand",label:"Quà tặng & thương hiệu"},{id:"stickers",label:"Sticker"},{id:"info",label:"Thông tin sản phẩm"},{id:"envelopes",label:"Bao lì xì"},{id:"other",label:"Mẫu khác"}] as const;
export type SampleGroup=typeof sampleGroups[number]["id"];
export type LabelSample=ManagedMediaItem&{group:SampleGroup;code:string;description:string;notice:string};
const plain=(value:string)=>value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/Đ/g,"D").toLowerCase();
export function sampleGroup(item:ManagedMediaItem):SampleGroup|null{
 const category=plain(item.category),text=plain(item.title+" "+item.category);
 if(/an pham khac/.test(category)||(!/\btem\b|nhan|sticker|decal/.test(text)&&/voucher|card.?visit|to roi|folder|catalog/.test(text)))return null;
 if(/thong tin|tem phu|bao hanh|niem phong/.test(text))return "info";
 if(/hologram|anh kim|uv.?dtf|qua tang|thuong hieu/.test(text))return "brand";
 if(/chai|\blo\b|my pham|serum|tem trong|nhua trong/.test(text))return "bottles";
 if(/kraft|thuc pham|do uong|tra |ca phe|hop banh|mat ong|tem giay/.test(text))return "food";
 if(/sticker|dan xe|decal/.test(text))return "stickers";
 return "other";
}
const descriptions:Record<SampleGroup,string>={all:"",envelopes:"Mẫu in bao lì xì theo thương hiệu; xác nhận giấy và gia công trước khi in.",bottles:"Tham khảo bố cục logo và thông tin trên chai, hũ hoặc bao bì trong.",food:"Gợi ý nhãn cho túi, hộp và bao bì thực phẩm. Chọn theo vùng dán thực tế.",brand:"Tìm điểm nhấn cho logo, nhãn thương hiệu và bộ quà tặng.",stickers:"Tham khảo hình dáng, cách phối màu và đường cắt cho sticker.",info:"Sắp xếp thông tin rõ ràng, dễ đọc ở kích thước tem thực tế.",other:"Xem cách thể hiện rồi trao đổi theo bao bì và yêu cầu của bạn."};
export function labelSamples(items:ManagedMediaItem[],includeEnvelopes=false):LabelSample[]{const seen=new Set<string>();const managed=items.flatMap(item=>{if(!item||item.kind==="video"||typeof item.src!=="string"||!item.src||typeof item.title!=="string"||typeof item.category!=="string")return [];const group=sampleGroup(item);if(!group)return [];let key=item.src.split(/[?#]/)[0];try{const u=new URL(item.src,"https://vinprint.vn");key=u.origin+u.pathname;}catch{/* Invalid sources use the UI's safe fallback. */}if(seen.has(key))return [];seen.add(key);const suffix=item.id.startsWith("gallery-")?item.id.slice(8).padStart(2,"0"):item.id.replace(/[^a-z0-9]/gi,"").slice(-6).toUpperCase();return [{...item,group,code:"MT-"+suffix,description:descriptions[group],notice:(item.src.includes("/tet-2027/")||item.src.includes("/sample-gallery-ai/"))?"Ảnh minh họa AI":"Hình tham khảo"}];});return includeEnvelopes?[...managed,...envelopeLibrarySamples]:managed;}
export function homepageSamples(items:LabelSample[],limit=4){const chosen:LabelSample[]=[];const add=(item:LabelSample|undefined)=>{if(item&&!chosen.includes(item)&&chosen.length<limit)chosen.push(item);};add(items.find(i=>/hologram/i.test(i.title))||items[0]);for(const group of ["bottles","food","stickers","info","brand"]){const preferred=group==="food"?/kraft/i:group==="stickers"?/logo/i:null;add((preferred?items.find(i=>i.group===group&&preferred.test(i.title)):undefined)||items.find(i=>i.group===group));}for(const item of items)add(item);return chosen;}
export function sampleImageUrl(sample:LabelSample){try{const url=new URL(sample.src,"https://vinprint.vn");if(url.protocol==="https:")return url.href;}catch{/* Copy remains usable if a saved image URL is malformed. */}return "https://vinprint.vn/mau-tem-moi";}
export function sampleBrief(sample:LabelSample,size:string,quantity:string){const image=sampleImageUrl(sample);return ["Chào VinPrint, tôi muốn tư vấn theo mẫu tham khảo:","Mã mẫu: "+sample.code,"Tên mẫu: "+sample.title,"Ảnh tham khảo: "+image,"Kích thước dự kiến: "+(size.trim()||"Nhờ tư vấn theo bao bì"),"Số lượng: "+(quantity.trim()||"Chưa chốt"),"Vui lòng tư vấn chất liệu, kiểm tra file và xác nhận báo giá trước khi in."].join("\n");}

/** Nguồn mẫu sản phẩm bao lì xì đã duyệt, tách khỏi collection MT để không phục hồi mẫu MT bị admin xóa. */
export const envelopeLibrarySamples:LabelSample[]=ENVELOPE_SAMPLES.map(s=>({id:"envelope-"+s.code,kind:"image",src:ENVELOPE_IMAGES+"/"+s.image+".webp",href:ENVELOPE_PATH,title:"Bao lì xì · "+s.title,category:"Bao lì xì Tết",group:"envelopes",code:s.code,description:s.description,notice:"Ảnh minh họa AI"}));
export function librarySampleQuote(sample:LabelSample):Partial<QuoteDraft>{
 if(sample.group==="envelopes"){
  const envelope=ENVELOPE_SAMPLES.find(s=>s.code===sample.code);
  return {...envelopeQuote({sample:envelope,material:envelope?.material,finish:envelope?.finish}),sampleCode:sample.code,sampleTitle:sample.title,sampleImage:sampleImageUrl(sample)};
 }
 return newQuoteContext({product:sample.title,material:quoteMaterialFromHref(sample.href),sampleCode:sample.code,sampleTitle:sample.title,sampleImage:sampleImageUrl(sample)});
}
