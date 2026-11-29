import assert from "node:assert/strict";
import { test } from "node:test";
import { EMPTY_QUOTE, buildQuoteRequest, mergeQuoteDraft } from "../app/lib/quote-request";

test("yêu cầu báo giá cho phép để trống kích thước, chất liệu, số lượng", () => {
  const text = buildQuoteRequest({ ...EMPTY_QUOTE, product: "Tem nhãn Tết" });
  assert.match(text, /Sản phẩm: Tem nhãn Tết/);
  assert.match(text, /Chất liệu: Chưa rõ, nhờ xưởng tư vấn/);
  assert.match(text, /Kích thước: Chưa rõ, nhờ xưởng tư vấn theo bao bì/);
  assert.match(text, /Số lượng: Chưa chốt/);
  assert.doesNotMatch(text, /Mẫu tham khảo|Ngày cần nhận|Điện thoại/);
});

test("mẫu đã chọn đi theo khi mở báo giá sản phẩm khác; ô 'chưa rõ kích thước' thắng ô đã nhập", () => {
  const fromSample = mergeQuoteDraft(EMPTY_QUOTE, { product: "Tem hologram", sampleCode: "MT-07", sampleTitle: "Tem hologram bắt sáng", sampleImage: "https://vinprint.vn/a.webp", size: "5 cm", quantity: "500" });
  const reopened = mergeQuoteDraft(fromSample, { product: "Tem giấy" });
  const text = buildQuoteRequest({ ...reopened, sizeUnknown: true, deadline: "2027-01-20" });
  assert.match(text, /Sản phẩm: Tem giấy/);
  assert.match(text, /Mẫu tham khảo: MT-07 — Tem hologram bắt sáng/);
  assert.match(text, /Ảnh mẫu: https:\/\/vinprint\.vn\/a\.webp/);
  assert.match(text, /Kích thước: Chưa rõ/);
  assert.match(text, /Số lượng: 500/);
  assert.match(text, /Ngày cần nhận: 20\/01\/2027/);
});

test("bản nháp lạ bị làm sạch: chất liệu ngoài danh sách, ảnh không phải https, chuỗi quá dài", () => {
  const draft = mergeQuoteDraft(EMPTY_QUOTE, { material: "<script>", sampleImage: "javascript:alert(1)", note: "x".repeat(5000), deadline: "mai" });
  assert.equal(draft.material, EMPTY_QUOTE.material);
  assert.equal(draft.sampleImage, "");
  assert.equal(draft.note.length, 1200);
  assert.equal(draft.deadline, "");
});
