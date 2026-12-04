// Một mẫu yêu cầu báo giá dùng chung cho trang chủ và kho mẫu.
// Khách có thể để trống kích thước, chất liệu, số lượng; xưởng tư vấn qua Zalo.

export type QuoteDraft = {
  product: string;
  sampleCode: string;
  sampleTitle: string;
  sampleImage: string;
  material: string;
  size: string;
  sizeUnknown: boolean;
  quantity: string;
  deadline: string;
  name: string;
  phone: string;
  note: string;
};

export const MATERIAL_ADVICE = "Nhờ xưởng tư vấn";
export const QUOTE_MATERIALS = [MATERIAL_ADVICE, "Decal giấy", "Decal nhựa chống nước", "Decal trong", "Decal ánh kim", "UV DTF", "Bạt hiflex", "PP cán màng", "Formex", "Giấy in bao lì xì", "Giấy mỹ thuật", "Giấy in ấn", "Giấy bao bì"] as const;
export const EMPTY_QUOTE: QuoteDraft = {
  product: "", sampleCode: "", sampleTitle: "", sampleImage: "",
  material: MATERIAL_ADVICE, size: "", sizeUnknown: false, quantity: "", deadline: "", name: "", phone: "", note: "",
};
const LIMITS: Record<keyof QuoteDraft, number> = {
  product: 120, sampleCode: 40, sampleTitle: 120, sampleImage: 500, material: 60, size: 80, sizeUnknown: 0,
  quantity: 40, deadline: 10, name: 80, phone: 20, note: 1200,
};
const STORAGE_KEY = "vp_quote_draft";

function clean(input: unknown): QuoteDraft {
  const source = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const draft = { ...EMPTY_QUOTE };
  for (const key of Object.keys(EMPTY_QUOTE) as Array<keyof QuoteDraft>) {
    if (key === "sizeUnknown") draft.sizeUnknown = source.sizeUnknown === true;
    else if (typeof source[key] === "string") (draft[key] as string) = (source[key] as string).slice(0, LIMITS[key]);
  }
  if (!QUOTE_MATERIALS.includes(draft.material as (typeof QUOTE_MATERIALS)[number])) draft.material = MATERIAL_ADVICE;
  if (draft.deadline && !/^\d{4}-\d{2}-\d{2}$/.test(draft.deadline)) draft.deadline = "";
  if (draft.sampleImage && !/^https:\/\//.test(draft.sampleImage)) draft.sampleImage = "";
  return draft;
}

/** Bản nháp được giữ trong phiên duyệt web, để chọn mẫu rồi mở báo giá không phải nhập lại. */
export function loadQuoteDraft(): QuoteDraft {
  try {
    return clean(JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "{}"));
  } catch {
    return { ...EMPTY_QUOTE };
  }
}
export function saveQuoteDraft(draft: QuoteDraft): void {
  try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(clean(draft))); } catch { /* trình duyệt chặn bộ nhớ: vẫn dùng được trong trang */ }
}
/** Bắt đầu sản phẩm/yêu cầu mới: bỏ ngữ cảnh mẫu cũ, vẫn để form giữ liên hệ và số lượng đã nhập. */
export function newQuoteContext(initial:Partial<QuoteDraft>={}):Partial<QuoteDraft>{
 return {sampleCode:"",sampleTitle:"",sampleImage:"",size:"",sizeUnknown:false,note:"",material:MATERIAL_ADVICE,...initial};
}
export function mergeQuoteDraft(saved: QuoteDraft, patch: Partial<QuoteDraft>): QuoteDraft {
  return clean({ ...saved, ...Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined)) });
}

function formatDate(value: string): string {
  const [y, m, d] = value.split("-");
  return `${d}/${m}/${y}`;
}

export function buildQuoteRequest(input: QuoteDraft): string {
  const d = clean(input);
  const size = d.sizeUnknown || !d.size.trim() ? "Chưa rõ, nhờ xưởng tư vấn theo bao bì" : d.size.trim();
  return [
    "Chào VinPrint, tôi muốn nhận báo giá in:",
    d.product.trim() ? "Sản phẩm: " + d.product.trim() : "",
    d.sampleCode ? `Mẫu tham khảo: ${d.sampleCode}${d.sampleTitle ? " — " + d.sampleTitle : ""}` : "",
    d.sampleImage ? "Ảnh mẫu: " + d.sampleImage : "",
    "Chất liệu: " + (d.material === MATERIAL_ADVICE ? "Chưa rõ, nhờ xưởng tư vấn" : d.material),
    "Kích thước: " + size,
    "Số lượng: " + (d.quantity.trim() || "Chưa chốt, nhờ báo giá vài mức"),
    d.deadline ? "Ngày cần nhận: " + formatDate(d.deadline) : "",
    d.name.trim() ? "Tên: " + d.name.trim() : "",
    d.phone.trim() ? "Điện thoại: " + d.phone.trim() : "",
    d.note.trim() ? "Ghi chú: " + d.note.trim() : "",
    "Tôi sẽ gửi file hoặc ảnh bao bì trong Zalo. Vui lòng xác nhận giá và thời gian trước khi in.",
  ].filter(Boolean).join("\n");
}
