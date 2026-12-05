"use client";
import Link from "next/link";
import {useState, type FormEvent} from "react";
import StorefrontFrame from "./StorefrontFrame";
import {VisualHero, VisualSteps} from "./VisualProduct";
import PrintServiceGrid from "./PrintServiceGrid";
import PrintComparisons from "./PrintComparisons";
import {PRINT_SERVICES, PRINT_FILE_STATES, PRINT_QUOTE_FORM_ID, printServiceImage, printServiceQuote, type PrintService} from "../../lib/print-services";
import {MATERIAL_ADVICE, type QuoteDraft} from "../../lib/quote-request";
import "./print-services.css";

function SpecificationForm({service,onQuote}:{service:PrintService;onQuote:(draft:Partial<QuoteDraft>)=>void}) {
  const [size,setSize]=useState(""),[customSize,setCustomSize]=useState(""),[paper,setPaper]=useState(""),[finish,setFinish]=useState(""),[sides,setSides]=useState(""),[quantity,setQuantity]=useState(""),[detail,setDetail]=useState(""),[fileState,setFileState]=useState("");
  const chosenFile=PRINT_FILE_STATES.find(s=>s.id===fileState),extraCount=[size,paper,finish,sides,detail].filter(Boolean).length;
  const submit=(event:FormEvent)=>{event.preventDefault();const draft=printServiceQuote(service,{size,paper,finish,sides,quantity,detail,fileState});if(customSize.trim()){draft.size=customSize.trim();draft.sizeUnknown=false;}onQuote(draft);};
  return <form id={PRINT_QUOTE_FORM_ID} className="vp-print-form" onSubmit={submit}>
    <div className="vp-print-form-top"><div><h2 id="quy-cach-title">Chọn quy cách {service.shortName.toLowerCase()}</h2><p>Điền phần đã biết, còn lại để xưởng tư vấn.</p></div></div>
    <div className="vp-print-form-fields vp-print-essential">
      <label>Kích thước riêng<input value={customSize} onChange={e=>setCustomSize(e.target.value)} maxLength={80} placeholder={service.group==="packaging"?"VD: 20 × 8 × 25 cm; ghi rõ các chiều":"Ghi ngang × cao, kèm đơn vị cm"}/></label>
      <label>Số lượng cần in<input inputMode="numeric" value={quantity} onChange={e=>setQuantity(e.target.value)} maxLength={40} placeholder={service.slug==="catalog"?"Số cuốn, ví dụ: 100":"Số bản, ví dụ: 300"}/></label>
    </div>
    <fieldset className="vp-print-file-state"><legend>File của bạn đang ở bước nào?</legend><div>{PRINT_FILE_STATES.map(state=><label key={state.id}><input type="radio" name="print-file-state" value={state.id} checked={fileState===state.id} onChange={()=>setFileState(state.id)}/><span>{state.label}</span></label>)}</div><p aria-live="polite">{chosenFile?.guide||"Có thể chọn sau khi trao đổi với xưởng. File và mẫu được gửi qua Zalo ở bước tiếp theo."}</p></fieldset>
    <details className="vp-print-options"><summary>Tùy chọn thêm <span>{extraCount?extraCount+" mục đã chọn":"Giấy, gia công, khổ tham khảo"}</span></summary><div>
      <div className="vp-print-form-fields">
        <label>Khổ tham khảo<select aria-label="Khổ tham khảo" value={size} onChange={e=>setSize(e.target.value)}><option value="">{MATERIAL_ADVICE}</option>{service.sizes.map(s=><option key={s}>{s}</option>)}</select><small>Kích thước riêng bên trên được ưu tiên nếu đã nhập.</small></label>
        <label>Giấy tham khảo<select aria-label="Giấy tham khảo" value={paper} onChange={e=>setPaper(e.target.value)}><option value="">{MATERIAL_ADVICE}</option>{service.papers.map(s=><option key={s}>{s}</option>)}</select></label>
        <label>Gia công tham khảo<select aria-label="Gia công tham khảo" value={finish} onChange={e=>setFinish(e.target.value)}><option value="">{MATERIAL_ADVICE}</option>{service.finishes.map(s=><option key={s}>{s}</option>)}</select></label>
        <label>Số mặt in<select aria-label="Số mặt in" value={sides} onChange={e=>setSides(e.target.value)}><option value="">{MATERIAL_ADVICE}</option>{(service.slug==="catalog"?["Bìa và ruột theo file"]:["1 mặt","2 mặt"]).map(s=><option key={s}>{s}</option>)}</select></label>
      </div><label>Thông tin thêm<textarea value={detail} onChange={e=>setDetail(e.target.value)} maxLength={700} rows={3} placeholder={service.slug==="catalog"?"Số trang (có tính bìa chưa), số mẫu, giấy bìa/ruột, ngày cần nhận…":service.group==="packaging"?"Kích thước và khối lượng sản phẩm cần đựng, kiểu hộp/túi, số mẫu, ngày cần nhận…":"Số mẫu, nội dung riêng từng mẫu, định lượng giấy nếu đã biết, ngày cần nhận…"}/></label>
    </div></details>
    <button className="red" type="submit" data-print-quote={service.slug}>Xem lại yêu cầu báo giá</button><p className="vp-print-form-note">Bạn xem lại thông tin rồi chủ động gửi qua Zalo. Đây là yêu cầu tư vấn, chưa tạo đơn hoặc thanh toán.</p>
  </form>;
}
export default function PrintServicePage({service}:{service:PrintService}) {
  const related=PRINT_SERVICES.filter(s=>s.group===service.group&&s.slug!==service.slug);
  return <StorefrontFrame quoteFormId={PRINT_QUOTE_FORM_ID} activePath="/san-pham" product={{name:service.name,slug:""}}>{({quoteProduct,contact})=><main id="main-content" tabIndex={-1} className="vp-visual-page vp-print-page">
    <nav className="vp-detail-breadcrumb" aria-label="Đường dẫn"><Link href="/">Trang chủ</Link><span>/</span><Link href="/san-pham">Sản phẩm</Link><span>/</span><span aria-current="page">{service.shortName}</span></nav>
    <VisualHero src={printServiceImage(service)} title={service.name}><p className="vp-detail-eyebrow">{service.group==="office"?"Ấn phẩm văn phòng & bán hàng":"Bao bì & phụ kiện"}</p><h1>{service.name} theo yêu cầu</h1><p>{service.description}</p><ul className="vp-detail-uses">{service.uses.map(use=><li key={use}>{use}</li>)}</ul><a className="red vp-print-hero-cta" href="#chon-quy-cach">Chọn quy cách & báo giá</a><p className="vp-print-hero-note">Chốt giấy, kích thước, số lượng và gia công trước khi in.</p></VisualHero>
    <nav className="vp-detail-tabs"><a href="#chon-quy-cach">Chọn quy cách</a><a href="#luu-y-dat-in">Lưu ý đặt in</a><a href="#so-sanh-hoan-thien">So sánh hoàn thiện</a><a href="#file-in">Chuẩn bị file</a><a href="#hoi-dap">Hỏi đáp</a></nav>
    <section id="chon-quy-cach" aria-labelledby="quy-cach-title" className="vp-visual-section"><SpecificationForm key={service.slug} service={service} onQuote={quoteProduct}/></section>
    <section id="so-sanh-hoan-thien" className="vp-visual-section"><h2>Nhìn mẫu, dễ chọn cách hoàn thiện</h2><PrintComparisons/></section>
    <section id="luu-y-dat-in" className="vp-visual-section"><h2>Chốt đúng {service.shortName.toLowerCase()} trước khi in</h2><VisualSteps checks={service.checks}/></section>
    <section id="file-in" className="vp-visual-section vp-detail-panel"><h2>Chuẩn bị file và duyệt mẫu</h2><p>{service.fileGuide}</p><p>File xuất đúng kích thước thành phẩm, có vùng bù xén theo quy cách xưởng xác nhận. Gửi logo, font hoặc chuyển chữ thành đường nét khi phù hợp, đồng thời giữ một bản có thể chỉnh sửa. Nội dung, màu và gia công cần được duyệt trước khi sản xuất.</p><nav className="vp-detail-guide-links"><Link href="/cong-cu-mien-phi">Công cụ xử lý file →</Link><Link href="/chinh-sach">Chính sách đặt in →</Link></nav></section>
    <section className="vp-visual-section vp-print-next"><h2>Sau khi gửi yêu cầu, bước tiếp theo là gì?</h2><ol>{[
      ["Kiểm tra file", "Xưởng xem quy cách, file hoặc nội dung cần thiết kế; trao đổi phần còn thiếu."],
      ["Báo giá", "Xác nhận giấy, gia công, số lượng, chi phí và thời gian dự kiến."],
      ["Bạn duyệt mẫu", "Đối chiếu nội dung, kích thước và phương án sản xuất trước khi chốt."],
      ["Chốt đơn & in", "Thống nhất điều kiện đặt in, thanh toán và giao nhận rồi mới triển khai."]
    ].map(([title,text],i)=><li key={title}><span>{i+1}</span><div><h3>{title}</h3><p>{text}</p></div></li>)}</ol></section>
    <section id="hoi-dap" className="vp-visual-section vp-detail-panel"><h2>Câu hỏi về {service.shortName.toLowerCase()}</h2><dl className="vp-print-faq">{service.faqs.map(f=><div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>)}</dl></section>
    <section className="vp-visual-section"><div className="vp-section-top"><h2>{service.group==="office"?"Ấn phẩm đồng bộ thương hiệu":"Hoàn thiện bộ bao bì"}</h2><Link href="/san-pham">Tất cả sản phẩm →</Link></div><PrintServiceGrid services={related}/>{service.group==="packaging"&&<p><Link href="/nganh/sticker-hop-qua-tet">Cần tem dán hộp và túi giấy? Xem dịch vụ tem dán →</Link></p>}</section>
    <p className="vp-catalog-fine">Ảnh minh họa AI theo phong cách Tết, không phải ảnh đơn hàng đã sản xuất. Hiệu ứng ép kim trong ảnh là gợi ý thiết kế; vật liệu và phương án gia công được xác nhận riêng.</p>
    <footer className="vp-detail-footer"><strong>VinPrint</strong><p>{contact.address} · {contact.phoneDisplay}</p><nav><Link href="/san-pham">Tất cả sản phẩm</Link><Link href="/an-pham-quang-cao">Ấn phẩm quảng cáo</Link><Link href="/lien-he">Liên hệ xưởng</Link></nav></footer>
  </main>}</StorefrontFrame>;
}
