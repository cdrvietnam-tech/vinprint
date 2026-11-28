import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import GuideFrame from "../components/storefront/GuideFrame";
import "./gallery.css";
import ManagedSampleGallery from "../components/content/ManagedSampleGallery";
import { facebookPosts } from "../lib/facebook-posts";

export const metadata: Metadata = {
  title: "Mẫu tem tham khảo theo ứng dụng",
  description: "Chọn mẫu tem cho chai lọ, bao bì thực phẩm, quà tặng và sticker. Xem ảnh lớn, lưu mã mẫu và gửi quy cách để VinPrint tư vấn.",
  alternates: { canonical: "/mau-tem-moi" },
  openGraph: {
    title: "Mẫu tem tham khảo theo ứng dụng | VinPrint",
    description: "Xem mẫu theo chai lọ, bao bì thực phẩm và nhãn thương hiệu; chọn mẫu để trao đổi theo sản phẩm của bạn.",
    url: "/mau-tem-moi",
    images: [{ url: "/images/hero-products.webp", alt: "Mẫu tem mới từ VinPrint" }],
  },
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", { dateStyle: "long", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(value));
}

export default async function LatestLabelsPage({searchParams}:{searchParams:Promise<{nhom?:string}>}) {
  const {nhom}=await searchParams;
  return (
    <GuideFrame activePath="/mau-tem-moi">
      <main id="main-content" tabIndex={-1} className="vp-guide-content vp-latest-gallery">
        <section className="mx-auto max-w-[1180px] px-4 py-14 sm:py-20">
          <nav className="vp-sample-breadcrumb" aria-label="Đường dẫn"><Link href="/">Trang chủ</Link><span>/</span><span aria-current="page">Mẫu tem tham khảo</span></nav>
          <h1 className="max-w-3xl text-4xl font-black tracking-tight sm:text-5xl">Mẫu tem tham khảo</h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-gray-700">
            Tìm ý tưởng cho chai lọ, bao bì thực phẩm và nhãn thương hiệu. Chọn mẫu bạn thích, xem rõ ảnh và trao đổi theo sản phẩm của mình.
          </p>

          <ManagedSampleGallery initialGroup={nhom}/>
          {facebookPosts.length ? (
            <details className="vp-facebook-samples"><summary>Xem thêm từ fanpage VinPrint ({facebookPosts.length} bài)</summary><div className="vp-facebook-sample-grid">
              {facebookPosts.map((post) => (
                <article key={post.postId} className="overflow-hidden rounded-[28px] border border-gray-200 bg-white shadow-sm">
                  <div className="relative aspect-[4/3] bg-gray-100">
                    <Image src={post.image} alt={post.imageAlt} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
                  </div>
                  <div className="p-6 sm:p-8">
                    <p className="text-xs font-black uppercase tracking-wider text-[#D83B00]">{formatDate(post.publishedAt)}</p>
                    <h2 className="mt-3 text-2xl font-black leading-tight">{post.headline}</h2>
                    <p className="mt-4 whitespace-pre-line text-base leading-7 text-gray-700">{post.message}</p>
                    <a className="mt-6 inline-flex min-h-11 items-center rounded-full bg-[#1A1A2E] px-5 text-sm font-black text-white hover:bg-[#D83B00]" href={post.permalink} target="_blank" rel="noreferrer">
                      Xem bài gốc trên Facebook
                    </a>
                  </div>
                </article>
              ))}
            </div></details>
          ) : null}
        </section>
      </main>
    </GuideFrame>
  );
}
