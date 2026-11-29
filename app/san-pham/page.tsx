import type { Metadata } from "next";
import ProductCatalog from "../components/storefront/ProductCatalog";
import { products } from "../lib/products";

export const metadata: Metadata = {
  title: "Tem nhãn & in khổ lớn | Mẫu, quy cách và báo giá",
  description: "Sản phẩm VinPrint: tem giấy, tem nhựa, UV DTF và in khổ lớn gồm banner, standee, menu formex, hashtag cầm tay. Chọn mẫu và gửi yêu cầu báo giá.",
  alternates: { canonical: "/san-pham" },
  openGraph: {
    title: "Tất cả sản phẩm in ấn | VinPrint",
    description: "Chọn chất liệu tem nhãn phù hợp; xem trang riêng, mẫu minh họa, quy cách và giá tham khảo.",
    url: "/san-pham",
    images: [{ url: "/images/hero-products.webp", alt: "Danh mục sản phẩm in ấn VinPrint" }],
  },
};

export default function ProductsPage() { return <ProductCatalog products={products}/>; }
