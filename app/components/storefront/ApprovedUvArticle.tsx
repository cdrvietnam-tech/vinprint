"use client";
import Image from "next/image";
import Link from "next/link";
import type {CSSProperties} from "react";
import {Check,TriangleAlert,Info,CupSoda,Milk,Gift,Image as ImageIcon,FileText,Layers,ArrowRight,MessageCircle} from "lucide-react";
import type {ProductGuide} from "../../lib/product-guides";
import type {OrderContext} from "../../lib/product-order-context";
import "./approved-uv-article.css";
const demo="/images/approved-demos/uv-dtf-lower.webp";
function ArticlePhoto({decoration=false}:{decoration?:boolean}){
 const[x,y,w,h]=decoration?[691,1120,311,50]:[603,180,398,309];
 return <span className={decoration?"uv-article-decoration":"uv-article-photo"} aria-hidden={decoration||undefined} style={{aspectRatio:w+" / "+h,"--crop-width":1024/w*100+"%","--crop-left":-x/w*100+"%","--crop-top":-y/w*100+"%"} as CSSProperties}><Image unoptimized src={demo} width={1024} height={1536} loading="lazy" alt={decoration?"":"Lớp tem UV DTF trên ly sứ — ảnh minh họa AI"}/></span>;
}
export default function ApprovedUvArticle({guide,orderContext,posts,zalo}:{guide:ProductGuide;orderContext:OrderContext;posts:{slug:string;title:string}[];zalo:string}){
 const caution=guide.watchOut.filter(text=>!text.startsWith("Lau sạch"));
 const additionalLinks=guide.links.filter(link=>link.href!=="/huong-dan/ky-thuat-in-tem");
 return <article className="uv-article" id="huong-dan-uv-dtf" data-approved-uv-article>
  <section className="uv-article-intro" id="ung-dung" aria-labelledby="uv-article-title">
   <h2 className="uv-article-title" id="uv-article-title">Tem UV DTF: hiểu rõ trước khi đặt in</h2>
   <div className="uv-article-intro-grid"><div><div className="uv-article-prose">{guide.paragraphs.map(text=><p key={text}>{text}</p>)}</div><ul className="uv-article-uses" aria-label="Ứng dụng UV DTF"><li><CupSoda/><span>Ly sứ</span></li><li><Milk/><span>Chai thủy tinh</span></li><li><Gift/><span>Hộp quà</span></li></ul></div><figure><ArticlePhoto/><figcaption>Ảnh minh họa AI · Xác nhận theo mẫu vật liệu</figcaption></figure></div>
  </section>
  <section className="uv-article-comparison" id="luu-y-khi-dan" aria-labelledby="uv-fit-title"><h2 className="uv-article-heading" id="uv-fit-title">Có phù hợp với sản phẩm của bạn?</h2><div className="uv-article-columns"><div><h3>Nên chọn khi</h3><ul>{guide.chooseWhen.map(text=><li key={text}><Check/><span>{text}</span></li>)}</ul></div><div><h3>Cần thử mẫu trước</h3><ul>{[...caution,"Sản phẩm thường xuyên lau rửa cần thử mẫu."].map(text=><li key={text}><TriangleAlert/><span>{text}</span></li>)}</ul></div></div><p className="uv-article-note"><Info/>{guide.watchOut.find(text=>text.startsWith("Lau sạch"))||"Thử mẫu trên bề mặt thực tế trước khi đặt nhiều."}</p></section>
  <section className="uv-article-preparation" data-product-checklist="tem-uv-dtf" aria-labelledby="order-checklist-title"><h2 className="uv-article-heading" id="order-checklist-title">Gửi xưởng 3 thông tin để báo giá</h2><ul className="uv-article-prep-list"><li><ImageIcon/><span>Ảnh vật cần dán</span></li><li><FileText/><span>File logo & kích thước</span></li><li><Layers/><span>Số lượng từng mẫu</span></li></ul><Link className="uv-article-link" href="/blog/chuan-bi-file-in-tem-khong-bi-mo">Xem hướng dẫn chuẩn bị file <ArrowRight/></Link><details className="uv-article-extra"><summary>Xem chi tiết quy cách và quy trình đặt in</summary><dl>{orderContext.checks.map(check=><div key={check.label}><dt>{check.label}</dt><dd>{check.text}</dd></div>)}</dl><p>Gửi yêu cầu → Xác nhận quy cách → Duyệt mẫu → In & giao hàng.</p><nav aria-label="Chuẩn bị đặt in"><Link href="/huong-dan/chon-kich-thuoc-tem">Đo kích thước tem</Link><Link href="/blog/gia-in-tem-so-luong-it-phu-thuoc-gi">Hiểu quy cách báo giá</Link></nav></details></section>
  <section className="uv-article-questions" aria-labelledby="product-faq-heading"><h2 className="uv-article-heading" id="product-faq-heading">Câu hỏi thường gặp</h2><div className="uv-article-faq-layout"><div className="uv-article-faq">{guide.faqs.map((faq,index)=><details key={faq.q} open={index===0}><summary>{faq.q}<span aria-hidden="true"/></summary><p>{faq.a}</p></details>)}</div><div className="uv-article-consult" role="complementary" aria-labelledby="uv-consult-title"><ArticlePhoto decoration/><h3 id="uv-consult-title">Chưa rõ chất liệu?</h3><p>Gửi ảnh sản phẩm để xưởng tư vấn trước khi in.</p><a href={zalo} target="_blank" rel="noreferrer"><MessageCircle/>Gửi ảnh qua Zalo</a></div></div></section>
  <section className="uv-article-reading" aria-labelledby="uv-reading-title"><h2 className="uv-article-heading" id="uv-reading-title">Đọc thêm trước khi đặt in</h2><nav className="uv-article-reading-links" aria-label="Hướng dẫn liên quan"><Link href="/huong-dan/ky-thuat-in-tem"><Layers/><span>Các kỹ thuật in và gia công tem <ArrowRight/></span></Link><Link href="/blog/chuan-bi-file-in-tem-khong-bi-mo"><FileText/><span>Chuẩn bị file in rõ nét <ArrowRight/></span></Link></nav>{(posts.length>0||additionalLinks.length>0)&&<details className="uv-article-extra"><summary>Các bài tư vấn liên quan</summary><nav aria-label="Bài viết liên quan">{additionalLinks.map(link=><Link href={link.href} key={link.href}>{link.label}</Link>)}{posts.map(post=><Link key={post.slug} href={"/blog/"+post.slug}>{post.title}</Link>)}</nav></details>}</section>
 </article>;
}
