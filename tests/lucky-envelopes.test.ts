import assert from "node:assert/strict";
import {test} from "node:test";
import {ENVELOPE_SAMPLES,envelopeQuote} from "../app/lib/lucky-envelopes";
import {EMPTY_QUOTE,mergeQuoteDraft,buildQuoteRequest} from "../app/lib/quote-request";
test("bao lì xì giữ mẫu, giấy, số lượng và gia công qua bước báo giá dùng chung",()=>{
 const patch=envelopeQuote({sample:ENVELOPE_SAMPLES[1],quantity:"750",size:"8 × 16 cm, nắp gập",material:"Giấy mỹ thuật",finish:"Ép kim vàng ở logo",fileName:"logo.pdf"});
 const draft=mergeQuoteDraft({...EMPTY_QUOTE,product:"Tem giấy",sampleCode:"MT-OLD",material:"Decal giấy"},patch);
 const restored=mergeQuoteDraft(EMPTY_QUOTE,JSON.parse(JSON.stringify(draft)));
 const text=buildQuoteRequest(restored);
 for(const term of ["In bao lì xì Tết","LX-02","Hoa mai đón lộc","750","8 × 16 cm","Giấy mỹ thuật","Ép kim vàng ở logo","logo.pdf","chưa được tải lên/gửi"])assert.ok(text.includes(term),term);
 assert.doesNotMatch(text,/MT-OLD|Decal giấy/);assert.match(restored.sampleImage,/lucky-envelopes-tet\/mai\.webp$/);
});
test("yêu cầu bao lì xì chưa chọn mẫu không kế thừa tem cũ hoặc giả gửi logo",()=>{
 const restored=mergeQuoteDraft({...EMPTY_QUOTE,sampleCode:"OLD",sampleTitle:"Cũ",sampleImage:"https://vinprint.vn/old.webp",size:"5 cm",quantity:"1000"},envelopeQuote({}));
 assert.equal(restored.sampleCode,"");assert.equal(restored.sampleImage,"");assert.equal(restored.quantity,"");assert.equal(restored.sizeUnknown,true);
 const text=buildQuoteRequest(restored);assert.match(text,/Chưa chọn file/);assert.match(text,/nhờ báo giá vài mức/);assert.doesNotMatch(text,/Mẫu tham khảo|OLD/);
});
