import type {Metadata} from "next";
import AdvertisingPage from "../components/storefront/AdvertisingPage";
export const metadata:Metadata={title:"Ấn phẩm quảng cáo | Mẫu tờ rơi, brochure, poster, menu",description:"Xem mẫu minh họa tờ rơi, brochure, poster, menu, standee và phiếu bảo hành. Chọn loại ấn phẩm, chuẩn bị quy cách và gửi yêu cầu báo giá VinPrint.",alternates:{canonical:"/an-pham-quang-cao"},openGraph:{title:"Ấn phẩm quảng cáo | VinPrint",description:"Chọn theo cách sử dụng, xem ảnh mẫu và gửi quy cách báo giá.",url:"/an-pham-quang-cao",images:[{url:"/images/product-applications-tet/brochure-application.webp",alt:"Brochure phong cách Tết — ảnh minh họa AI"}]}};
export default function Page(){return <AdvertisingPage/>;}
