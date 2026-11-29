import test from "node:test";
import assert from "node:assert/strict";
import {HOME_LABEL_PICKS,homeLabelPicks,homeLabelImage,homeLabelQuote} from "../app/lib/home-label-picker";
import {EMPTY_QUOTE,mergeQuoteDraft,QUOTE_MATERIALS} from "../app/lib/quote-request";

test("một bộ chọn dùng bốn ảnh Tết khác nhau, lọc đúng vật liệu",()=>{
 assert.equal(HOME_LABEL_PICKS.length,4);assert.equal(new Set(HOME_LABEL_PICKS.map(p=>homeLabelImage(p))).size,4);
 assert.deepEqual(homeLabelPicks("metal").map(p=>p.slug),["tem-vang"]);
 assert.deepEqual(homeLabelPicks("water").map(p=>p.slug),["tem-nhua-chong-nuoc","tem-nhua-trong"]);
 assert.equal(homeLabelPicks("tet").length,4);assert.equal(homeLabelPicks("print").length,0);
});
test("chọn mẫu chuyển đúng ảnh, mã và vật liệu; giữ số lượng đã nhập, không tạo giá",()=>{
 for(const pick of HOME_LABEL_PICKS){const patch=homeLabelQuote(pick);const draft=mergeQuoteDraft({...EMPTY_QUOTE,quantity:"500",sampleCode:"OLD",sampleImage:"https://vinprint.vn/old.webp",material:"UV DTF"},patch);
 assert.equal(draft.sampleCode,"VP-"+pick.id);assert.equal(draft.material,pick.material);assert.equal(draft.quantity,"500");assert.equal(draft.sampleImage,"https://vinprint.vn"+homeLabelImage(pick));assert.ok(QUOTE_MATERIALS.some(m=>m===draft.material));assert.doesNotMatch(draft.note,/\d[.\d]*đ|đã gửi|đã đặt/);
 assert.ok(!homeLabelImage(pick,false).includes("/materials/"));}
});
