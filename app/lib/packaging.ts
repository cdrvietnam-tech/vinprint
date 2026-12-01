import {MATERIAL_ADVICE,type QuoteDraft} from "./quote-request";
export const PACKAGING_PATH="/nganh/sticker-hop-qua-tet";
export const PACKAGING_MATERIALS=[MATERIAL_ADVICE,"Decal giấy","Decal nhựa chống nước","Decal ánh kim"] as const;
export const PACKAGING_SAMPLES=[
 {code:"HG-01",image:"hero-box",title:"Logo cho hộp quà",product:"Tem logo dán hộp quà",material:"Decal giấy",use:"Đồng bộ nhận diện",description:"Một mẫu logo dùng cho mặt hộp và túi đi kèm. Chọn vùng phẳng, tránh để tem nằm dưới dây buộc.",position:"Mặt hộp hoặc mặt túi",href:"/san-pham/tem-giay"},
 {code:"HG-02",image:"bag-logo",title:"Tem logo mặt túi",product:"Tem logo dán túi giấy",material:"Decal giấy",use:"Túi giấy & túi kraft",description:"Logo nổi bật trên túi có sẵn. Chừa khoảng cách với nếp gấp, quai túi và đáy gấp.",position:"Vùng phẳng ở mặt túi",href:"/san-pham/tem-giay"},
 {code:"HG-03",image:"box-seal",title:"Tem niêm phong hộp",product:"Tem niêm phong dán hộp",material:MATERIAL_ADVICE,use:"Đóng gói chỉn chu",description:"Tem dài bắc qua mép mở hộp, có thể thêm lời cảm ơn. Thử độ bám trên đúng lớp giấy hoặc lớp cán của hộp.",position:"Bắc qua đường mở hộp",href:"/huong-dan/ky-thuat-in-tem"},
 {code:"HG-04",image:"metal-logo",title:"Điểm nhấn ánh kim",product:"Tem ánh kim dán hộp quà",material:"Decal ánh kim",use:"Logo & quà tặng",description:"Hiệu ứng bắt sáng cho logo ngắn, ít chi tiết. Xem mẫu vật liệu thật trước khi chốt màu và hiệu ứng.",position:"Mặt hộp có vùng dán phẳng",href:"/san-pham/tem-vang"},
] as const;
export type PackagingSample=typeof PACKAGING_SAMPLES[number];
export function packagingImage(sample:PackagingSample){return `/images/packaging-tet/${sample.image}.webp`;}
export function packagingQuote(sample?:PackagingSample,material:string=MATERIAL_ADVICE):Partial<QuoteDraft>{return{product:sample?.product||"Tem dán hộp & túi giấy",material:material===MATERIAL_ADVICE?(sample?.material||MATERIAL_ADVICE):material,sampleCode:sample?.code||"",sampleTitle:sample?.title||"",sampleImage:sample?"https://vinprint.vn"+packagingImage(sample):"",size:"",sizeUnknown:false,note:`${sample?"Tham khảo bố cục "+sample.code+"; ":""}Tôi cần in tem dán lên hộp hoặc túi có sẵn. Nhờ xưởng kiểm tra bề mặt, kích thước, số lượng từng mẫu và báo giá theo file. Màu và hiệu ứng xác nhận trên mẫu trước khi in.`};}
