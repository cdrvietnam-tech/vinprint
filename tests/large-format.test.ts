import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {LARGE_FORMAT_SERVICES,largeFormatBySlug,largeFormatQuote,largeFormatImage} from "../app/lib/large-format";
import {QUOTE_MATERIALS,EMPTY_QUOTE,mergeQuoteDraft} from "../app/lib/quote-request";
import {matchesCatalogText} from "../app/lib/catalog-search";
import {quoteMaterialFromHref} from "../app/lib/catalog-order";
import sitemap from "../app/sitemap";

test("4 dịch vụ khổ lớn có ảnh riêng, quy cách, route sitemap và không tự niêm yết giá",()=>{
 assert.equal(LARGE_FORMAT_SERVICES.length,4);assert.equal(new Set(LARGE_FORMAT_SERVICES.map(s=>s.slug)).size,4);
 const urls=sitemap().map(i=>i.url);assert.ok(urls.includes("https://vinprint.vn/in-kho-lon"));
 for(const service of LARGE_FORMAT_SERVICES){assert.equal(largeFormatBySlug[service.slug],service);assert.ok(urls.includes("https://vinprint.vn/in-kho-lon/"+service.slug));assert.ok(service.checks.length>=3);assert.ok(service.faqs.length>=2);assert.ok(QUOTE_MATERIALS.some(m=>m===service.material));assert.ok(fs.statSync("public"+largeFormatImage(service)).size<180000);assert.equal(Object.hasOwn(service,"price"),false);
 const quote=largeFormatQuote(service,true),draft=mergeQuoteDraft({...EMPTY_QUOTE,quantity:"2",material:"Decal giấy",sampleCode:"OLD"},quote);assert.equal(draft.product,service.name);assert.equal(draft.quantity,"2");assert.equal(draft.material,service.material);assert.ok(draft.sampleCode.startsWith("KF-"));assert.ok(draft.sampleImage.endsWith(".webp"));assert.doesNotMatch(draft.note,/\d[.\d]*đ/);}
 assert.equal(largeFormatBySlug.constructor,undefined);assert.equal(largeFormatBySlug["khong-co"],undefined);
});
test("tìm kiếm không dấu/đảo từ, fomex và UV DTF; chọn mẫu không mang nhầm chất liệu cũ",()=>{
 assert.ok(matchesCatalogText("Đồ uống chống nước","do uong"));assert.ok(matchesCatalogText("Tem UV DTF nổi","uvdtf"));
 const service=LARGE_FORMAT_SERVICES.find(s=>s.slug==="menu-formex")!;assert.ok(matchesCatalogText(service.name+" "+service.aliases,"fomex menu"));assert.equal(matchesCatalogText(service.name,"zzkhongco"),false);
 assert.equal(quoteMaterialFromHref("/san-pham/tem-giay"),"Decal giấy");assert.equal(quoteMaterialFromHref("/san-pham/tem-7-mau"),"Decal ánh kim");assert.equal(quoteMaterialFromHref("https://example.com/san-pham/tem-giay"),"Nhờ xưởng tư vấn");
});
