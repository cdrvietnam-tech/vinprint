import {matchesCatalogText} from "./catalog-search";
import type {QuoteDraft} from "./quote-request";
import {MATERIAL_ADVICE} from "./quote-request";
export const ENVELOPE_PATH="/in-bao-li-xi";
export const ENVELOPE_IMAGES="/images/lucky-envelopes-tet";
export const ENVELOPE_SAMPLES=[
 {code:"LX-01",image:"red",title:"Đỏ ép kim sang trọng",description:"Nền đỏ trầm, họa tiết hoa và nét vàng làm điểm nhấn.",material:"Giấy mỹ thuật",finish:"Tham khảo ép kim vàng"},
 {code:"LX-02",image:"mai",title:"Hoa mai đón lộc",description:"Giấy ngà, hoa mai vàng và lời chúc đầu năm nhẹ nhàng.",material:"Giấy mỹ thuật",finish:"In màu; trao đổi thêm điểm nhấn ép kim"},
 {code:"LX-03",image:"brand",title:"Tối giản theo thương hiệu",description:"Chừa khoảng thoáng để logo và thông điệp được nổi bật.",material:MATERIAL_ADVICE,finish:"Nhờ tư vấn in logo và gia công"},
] as const;
export type EnvelopeSample=typeof ENVELOPE_SAMPLES[number];
export const ENVELOPE_FAQS=[
 {q:"Chưa có thiết kế, có thể gửi yêu cầu không?",a:"Có thể gửi logo, lời chúc, ảnh tham khảo và số lượng dự kiến để VinPrint trao đổi bố cục. Phạm vi thiết kế, chi phí và số lần chỉnh sửa sẽ được xác nhận riêng trước khi thực hiện."},
 {q:"Ảnh mẫu ép kim có giống hoàn toàn sản phẩm in không?",a:"Ảnh trên trang là minh họa AI để tham khảo bố cục. Độ bóng của kim, màu giấy và chi tiết gia công cần được đối chiếu trên mẫu vật liệu thực tế trước khi chốt."},
 {q:"Cần gửi gì để báo giá bao lì xì?",a:"Gửi kích thước thành phẩm, kiểu nắp, số lượng từng mẫu, loại giấy nếu biết, số mặt in, yêu cầu ép kim và ngày cần nhận. Nếu chưa rõ quy cách, chọn nhờ xưởng tư vấn; giá và tiến độ được xác nhận trước khi đặt in."},
];
export function envelopeQuote(input:{sample?:EnvelopeSample;quantity?:string;size?:string;material?:string;finish?:string;fileName?:string}):Partial<QuoteDraft>{
 const s=input.sample;
 return {product:"In bao lì xì Tết",sampleCode:s?.code||"",sampleTitle:s?.title||"",sampleImage:s?"https://vinprint.vn"+ENVELOPE_IMAGES+"/"+s.image+".webp":"",quantity:input.quantity||"",size:input.size||"",sizeUnknown:!input.size,material:input.material||MATERIAL_ADVICE,note:[input.finish?"Gia công mong muốn: "+input.finish:"",input.fileName?"File dự kiến đính kèm qua Zalo: "+input.fileName+" (chưa được tải lên/gửi).":"Chưa chọn file; nhờ tư vấn phần logo và thiết kế.","Tôi cần in bao lì xì, không phải tem dán bao. Nhờ xác nhận giấy, kiểu nắp, số mặt in, màu, gia công, giá và thời gian trước khi đặt in."].filter(Boolean).join("\n")};
}

export function matchesEnvelopeProduct(query:string){return matchesCatalogText("In bao lì xì Tết phong bao thương hiệu "+ENVELOPE_SAMPLES.map(s=>s.code+" "+s.title).join(" "),query);}
