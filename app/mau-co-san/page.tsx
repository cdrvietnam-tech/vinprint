import type {Metadata} from "next";
import ShopCatalog from "../components/storefront/ShopCatalog";
import {shopCard} from "../lib/shopee-catalog";
import {shopProducts} from "../lib/shopee-catalog-data";
export const metadata:Metadata={title:"Sticker, decal & sản phẩm từ cửa hàng VinPrint",description:"Chọn mẫu sticker, decal, tem UV và sản phẩm VinPrint. Xem ảnh, phân loại và giá từng lựa chọn trước khi gửi yêu cầu đặt hàng.",alternates:{canonical:"/mau-co-san"}};
export default function ShopCatalogPage(){return <ShopCatalog products={shopProducts.map(shopCard)}/>;}
