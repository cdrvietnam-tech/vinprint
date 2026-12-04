import assert from "node:assert/strict";import {test} from "node:test";
import {labelSamples,librarySampleQuote} from "../app/lib/sample-gallery";
import {DEFAULT_MEDIA_COLLECTIONS} from "../app/lib/media-collections";
import {matchesCatalogText} from "../app/lib/catalog-search";
test("kho mẫu tìm lì xì/li xi/LX01 được cả3mẫu in bao, không gán tem dán",()=>{
 const all=labelSamples(DEFAULT_MEDIA_COLLECTIONS.gallery,true);
 for(const query of ["lì xì","li xi"]){const found=all.filter(s=>matchesCatalogText(s.title+" "+s.code,query));assert.equal(found.length,3);assert.ok(found.every(s=>s.href==="/in-bao-li-xi"));}
});

import {EMPTY_QUOTE,mergeQuoteDraft,buildQuoteRequest} from "../app/lib/quote-request";
import {matchesEnvelopeProduct} from "../app/lib/lucky-envelopes";
test("LX ở kho mẫu mở báo giá in cả bao, không kế thừa tem/size cũ",()=>{
 const sample=labelSamples(DEFAULT_MEDIA_COLLECTIONS.gallery,true).find(s=>s.code==="LX-01")!;
 const quote=mergeQuoteDraft({...EMPTY_QUOTE,product:"Tem giấy",sampleCode:"MT-OLD",size:"5 cm",material:"Decal giấy"},librarySampleQuote(sample));
 assert.equal(quote.product,"In bao lì xì Tết");assert.equal(quote.sampleCode,"LX-01");assert.equal(quote.material,"Giấy mỹ thuật");assert.equal(quote.sizeUnknown,true);assert.equal(quote.size,"");assert.match(buildQuoteRequest(quote),/Tham khảo ép kim vàng/);
 for(const q of ["lì xì","li xi","LX01"])assert.ok(matchesEnvelopeProduct(q));
 assert.equal(matchesEnvelopeProduct("standee"),false);
});
