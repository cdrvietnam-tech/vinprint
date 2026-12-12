import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {shopPath} from "../../lib/shopee-catalog";
import {shopProducts} from "../../lib/shopee-catalog-data";
import ShopProductDetail from "../../components/storefront/ShopProductDetail";
export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata>{const{id}=await params;const p=shopProducts.find(p=>p.id===id);if(!p)return{title:"Không tìm thấy sản phẩm"};return{title:p.name.slice(0,85),description:p.description.replace(/\s+/g," ").slice(0,160),alternates:{canonical:shopPath(p.id)},openGraph:{images:[{url:p.images[0].src,alt:p.name}]}};}
export default async function ShopDetailPage({params}:{params:Promise<{id:string}>}){const{id}=await params;const product=shopProducts.find(p=>p.id===id);if(!product)notFound();return <ShopProductDetail product={product}/>;}
