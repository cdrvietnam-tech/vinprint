"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Copy, X } from "lucide-react";
import { trackEvent } from "../../lib/analytics";
import { copySampleAndOpenChat, sampleChatUrl } from "../../lib/sample-chat";
import {
  QUOTE_MATERIALS, buildQuoteRequest, loadQuoteDraft, mergeQuoteDraft, saveQuoteDraft, type QuoteDraft,
} from "../../lib/quote-request";
import "./quote-request-form.css";

type Status = "opened" | "copied" | "copy-failed" | "invalid-chat" | null;

/**
 * Form báo giá dùng chung: trang chủ và kho mẫu. Giữ bản nháp trong phiên, mẫu đã chọn đi theo,
 * mọi ô đều có thể để trống. Một lần bấm: sao chép nội dung và mở Zalo.
 */
export default function QuoteRequestForm({
  initial, zaloUrl, productOptions, source, idPrefix = "", onBusyChange, showSample = true,
}: {
  initial: Partial<QuoteDraft>;
  zaloUrl: string;
  productOptions?: string[];
  source: string;
  idPrefix?: string;
  onBusyChange?: (busy: boolean) => void;
  /** Ẩn dòng "Mẫu đã chọn" khi form nằm ngay trong hộp xem mẫu đó. */
  showSample?: boolean;
}) {
  const [draft, setDraft] = useState<QuoteDraft>(() => mergeQuoteDraft(loadQuoteDraft(), initial));
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const pending = useRef(false);
  const chatUrl = sampleChatUrl(zaloUrl);
  const text = buildQuoteRequest(draft);
  const field = (name: string) => `${idPrefix}${name}`;

  useEffect(() => { saveQuoteDraft(draft); }, [draft]);
  useEffect(() => { if (status === "copy-failed") { textRef.current?.focus(); textRef.current?.select(); } }, [status]);

  function update<K extends keyof QuoteDraft>(key: K, value: QuoteDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setStatus(null);
  }
  function clearSample() {
    setDraft((current) => ({ ...current, sampleCode: "", sampleTitle: "", sampleImage: "" }));
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    if (pending.current) return;
    pending.current = true; setBusy(true); onBusyChange?.(true); setStatus(null);
    try {
      const result = await copySampleAndOpenChat(text, zaloUrl, {
        open: () => {
          const popup = window.open("about:blank", "_blank");
          if (!popup) return null;
          popup.opener = null;
          return { navigate: (url) => { if (popup.closed) throw Error("closed"); popup.location.replace(url); }, close: () => popup.close() };
        },
        copy: (value) => navigator.clipboard.writeText(value),
      });
      setStatus(result);
      trackEvent("click_zalo", { position: source, has_sample: draft.sampleCode ? "yes" : "no", result });
    } finally {
      pending.current = false; setBusy(false); onBusyChange?.(false);
    }
  }

  const options = productOptions?.length ? Array.from(new Set([draft.product, ...productOptions].filter(Boolean))) : null;
  const message = status === "copy-failed" ? "Chưa sao chép được. Giữ ngón tay vào ô nội dung để sao chép, rồi mở Zalo để dán."
    : status === "invalid-chat" || !chatUrl ? "Liên kết Zalo đang cập nhật. Vui lòng gọi 0844 998 499."
    : status === "copied" ? "Đã sao chép. Bấm “Mở Zalo” bên dưới rồi dán nội dung để gửi."
    : status === "opened" ? "Đã sao chép và mở Zalo. Dán nội dung vào khung chat để gửi."
    : "";

  return <form className="vp-quote-form" id={field("quote-form")} onSubmit={send} noValidate>
    {showSample && draft.sampleCode ? <div className="vp-quote-sample" data-quote-sample={draft.sampleCode}>
      <span>Mẫu đã chọn: <strong>{draft.sampleCode}</strong>{draft.sampleTitle ? ` · ${draft.sampleTitle}` : ""}</span>
      <button type="button" onClick={clearSample} aria-label="Bỏ mẫu đã chọn" disabled={busy}><X size={16} /></button>
    </div> : null}
    {options ? <label className="vp-quote-field">Sản phẩm cần in
      <select id={field("quote-product")} value={draft.product} onChange={(e) => update("product", e.target.value)} disabled={busy}>
        {options.map((name) => <option key={name}>{name}</option>)}
      </select></label> : null}
    <div className="vp-quote-row">
      <label className="vp-quote-field">Kích thước
        <input id={field("size")} value={draft.sizeUnknown ? "" : draft.size} onChange={(e) => update("size", e.target.value)} disabled={busy || draft.sizeUnknown} maxLength={80} placeholder={draft.sizeUnknown ? "Xưởng tư vấn" : "Ví dụ: tròn 5 cm"} enterKeyHint="next" />
      </label>
      <label className="vp-quote-field">Số lượng
        <input id={field("quantity")} value={draft.quantity} onChange={(e) => update("quantity", e.target.value)} disabled={busy} maxLength={40} inputMode="numeric" placeholder="Ví dụ: 500" enterKeyHint="next" />
      </label>
    </div>
    <label className="vp-quote-check"><input type="checkbox" checked={draft.sizeUnknown} onChange={(e) => update("sizeUnknown", e.target.checked)} disabled={busy} /> Chưa rõ kích thước, nhờ xưởng đo theo bao bì</label>
    <label className="vp-quote-field">Chất liệu
      <select id={field("material")} value={draft.material} onChange={(e) => update("material", e.target.value)} disabled={busy}>
        {QUOTE_MATERIALS.map((name) => <option key={name} value={name}>{name === QUOTE_MATERIALS[0] ? "Chưa rõ, nhờ xưởng tư vấn" : name}</option>)}
      </select></label>
    <details className="vp-quote-more">
      <summary>Thêm ngày cần nhận, tên, ghi chú (không bắt buộc)</summary>
      <label className="vp-quote-field">Ngày cần nhận<input id={field("deadline")} type="date" value={draft.deadline} onChange={(e) => update("deadline", e.target.value)} disabled={busy} /></label>
      <div className="vp-quote-row">
        <label className="vp-quote-field">Tên liên hệ<input id={field("quote-name")} value={draft.name} onChange={(e) => update("name", e.target.value)} autoComplete="name" maxLength={80} disabled={busy} /></label>
        <label className="vp-quote-field">Điện thoại<input id={field("quote-phone")} type="tel" value={draft.phone} onChange={(e) => update("phone", e.target.value)} autoComplete="tel" maxLength={20} disabled={busy} /></label>
      </div>
      <label className="vp-quote-field">Ghi chú<textarea id={field("quote-note")} value={draft.note} onChange={(e) => update("note", e.target.value)} rows={2} maxLength={1200} placeholder="Bề mặt dán, số mẫu, cần thiết kế…" disabled={busy} /></label>
    </details>
    <details className="vp-quote-preview" open={status === "copy-failed" || undefined}>
      <summary>Xem nội dung sẽ gửi xưởng</summary>
      <textarea ref={textRef} className="vp-request-text" readOnly value={text} rows={7} aria-label="Nội dung yêu cầu báo giá" />
    </details>
    <div className="vp-quote-actions">
      {message ? <p className="vp-quote-status" role="status">{message}</p> : null}
      <button className="vp-quote-submit" type="submit" disabled={busy || !chatUrl}><Copy size={18} />{busy ? "Đang sao chép…" : status === "copy-failed" ? "Thử lại: sao chép & mở Zalo" : "Sao chép & mở Zalo"}</button>
      {(status === "copied" || status === "copy-failed") && chatUrl ? <a className="vp-quote-zalo" href={chatUrl} target="_blank" rel="noopener noreferrer">Mở Zalo để dán yêu cầu <ArrowUpRight size={18} /></a> : null}
      <small>Chỉ gửi khi bạn bấm gửi trong Zalo. Chưa tạo đơn, chưa thanh toán.</small>
    </div>
  </form>;
}
