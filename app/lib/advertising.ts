import {advertisingItems} from "./storefront";
import type {VisualSample} from "./product-visuals";
import type {QuoteDraft} from "./quote-request";
import {MATERIAL_ADVICE} from "./quote-request";
export const ADVERTISING_PATH="/an-pham-quang-cao";
const specs=[
 {id:"TO-ROI",image:"/images/product-applications-tet/flyer-application.webp",position:"Phát tay, giới thiệu sản phẩm hoặc chương trình",detail:"Ghi khổ mở, số mặt in và số lượng. Gửi nội dung đã chốt; trao đổi định lượng giấy, cán màng nếu cần."},
 {id:"BROCHURE",image:"/images/product-applications-tet/brochure-application.webp",position:"Giới thiệu dịch vụ theo từng mặt gấp",detail:"Ghi khổ mở và khổ sau gấp, số nếp gấp, số mặt in. Chốt thứ tự nội dung trước khi dàn trang."},
 {id:"POSTER",image:"/images/product-applications-tet/poster-application.webp",position:"Trưng bày tại điểm bán hoặc khu vực đón khách",detail:"Gửi kích thước và ảnh nơi treo, trong nhà hay ngoài trời; trao đổi vật liệu, cách gắn và số tấm."},
 {id:"MENU",image:"/images/product-applications-tet/menu-application.webp",position:"Menu giấy hoặc trang gấp tại bàn",detail:"Gửi danh sách món và giá đã chốt, khổ mở, số mặt và số cuốn. Ghi rõ cần giấy hay bảng cứng."},
 {id:"STANDEE",image:"/images/large-format-tet/standee.webp",position:"Ấn phẩm đứng tại cửa hàng, sự kiện",detail:"Gửi khổ in, ảnh chân sẵn có và nhu cầu chỉ thay tấm hay cần trọn bộ.",href:"/in-kho-lon/standee"},
 {id:"PHIEU-BH",image:"/images/product-applications-tet/warranty-card-application.webp",position:"Thẻ giấy giao kèm sản phẩm, không phải tem dán",detail:"Gửi nội dung bảo hành đã được cửa hàng xác nhận, khổ thẻ, số mặt và số lượng. Nêu rõ có cần ô trống để viết."},
];
export const ADVERTISING_SAMPLES:VisualSample[]=advertisingItems.map((item,i)=>({code:"AP-"+specs[i].id,title:item.name,image:specs[i].image,description:item.description+" "+specs[i].detail,position:specs[i].position,href:specs[i].href}));
export function advertisingQuote(sample:VisualSample):Partial<QuoteDraft>{return {product:sample.title,material:sample.code==="AP-STANDEE"?"PP cán màng":MATERIAL_ADVICE,sampleCode:sample.code,sampleTitle:sample.title+" — mẫu minh họa",sampleImage:"https://vinprint.vn"+sample.image,size:"",sizeUnknown:false,note:"Tham khảo bố cục ảnh, đổi nội dung theo thương hiệu của tôi. "+sample.description+" Nhờ xưởng xác nhận vật liệu, kích thước, số lượng và gia công trước khi báo giá."};}
