import test from "node:test";
import assert from "node:assert/strict";
import {ROUND_LABEL_MATERIALS,roundLabelQuote} from "../app/lib/round-label-prices";
import {EMPTY_QUOTE,mergeQuoteDraft} from "../app/lib/quote-request";

test("giá tem giấy theo bảng công bố; vật liệu khác không kế thừa giá giấy",()=>{
 const price={sizeCm:3,perThousand:99000};
 const paper=roundLabelQuote(price,2,"paper");assert.equal(paper.total,198000);
 for(const material of ROUND_LABEL_MATERIALS.filter(m=>!m.priced)){
  const quote=roundLabelQuote(price,2,material.id);assert.equal(quote.total,null);assert.ok(!quote.note.includes("198.000"));assert.ok(quote.product.includes(material.label));
  const draft=mergeQuoteDraft({...EMPTY_QUOTE,material:"Decal giấy"},{product:quote.product,material:quote.material,quantity:quote.quantity,note:quote.note});
  assert.equal(draft.material,material.quoteMaterial);assert.equal(draft.quantity,"2.000 tem");assert.ok(draft.note.includes(material.label));
 }
});
