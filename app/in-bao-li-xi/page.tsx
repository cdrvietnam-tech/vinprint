import type {Metadata} from "next";
import LuckyEnvelopePage from "../components/storefront/LuckyEnvelopePage";
export const metadata:Metadata={title:"In bao lì xì Tết theo thương hiệu | VinPrint",description:"Tham khảo bao lì xì đỏ ép kim, hoa mai và mẫu tối giản theo thương hiệu. Chọn mẫu, giấy, gia công và gửi quy cách để VinPrint báo giá.",alternates:{canonical:"/in-bao-li-xi"},openGraph:{title:"In bao lì xì Tết | VinPrint",description:"Trao lộc đầu năm, gửi dấu ấn thương hiệu. Xem mẫu và chuẩn bị yêu cầu đặt in.",url:"/in-bao-li-xi",images:[{url:"/images/lucky-envelopes-tet/hero.webp",alt:"Bao lì xì đỏ và ngà, hiệu ứng ép kim vàng — ảnh minh họa AI"}]}};
export default function Page(){return <LuckyEnvelopePage/>;}
