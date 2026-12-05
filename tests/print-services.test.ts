import {printServiceNavigation} from "../app/lib/print-service-navigation";
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {PRINT_SERVICES,printServiceBySlug,printServicePath,printServiceImage,printServiceQuote} from "../app/lib/print-services";
import {EMPTY_QUOTE,mergeQuoteDraft,newQuoteContext,QUOTE_MATERIALS} from "../app/lib/quote-request";
import {matchesCatalogText} from "../app/lib/catalog-search";
import sitemap from "../app/sitemap";

test("dịch vụ mới có ảnh riêng, URL sitemap duy nhất, không tự đặt giá",()=>{
 const urls=sitemap().map(i=>i.url);
 assert.equal(PRINT_SERVICES.length,8);
 assert.equal(new Set(PRINT_SERVICES.map(s=>s.slug)).size,8);
 for(const service of PRINT_SERVICES){
  assert.equal(printServiceBySlug[service.slug],service);
  assert.equal(urls.filter(u=>u==="https://vinprint.vn"+printServicePath(service)).length,1);
  assert.ok(fs.statSync("public"+printServiceImage(service)).size<200000);
  assert.equal(Object.hasOwn(service,"price"),false);
 }
 assert.equal(printServiceBySlug.constructor,undefined);
 assert.equal(printServiceBySlug["khong-co"],undefined);
});
test("yêu cầu dịch vụ giữ quy cách đã chọn, không giữ mẫu tem/chất liệu cũ",()=>{
 for(const service of PRINT_SERVICES){
  const draft=mergeQuoteDraft({...EMPTY_QUOTE,name:"Khách",sampleCode:"MT-07",sampleImage:"https://vinprint.vn/old.webp",material:"Decal ánh kim",size:"8 cm",quantity:"750"},newQuoteContext(printServiceQuote(service,{size:service.sizes[0],paper:service.papers[0],finish:service.finishes[0],quantity:"300",detail:"Mỗi mẫu 100 bản"})));
  assert.equal(draft.product,service.name);assert.equal(draft.quantity,"300");assert.equal(draft.name,"Khách");assert.equal(draft.sampleCode,"");assert.equal(draft.sampleImage,"");assert.equal(draft.size,service.sizes[0]);assert.ok(QUOTE_MATERIALS.some(m=>m===draft.material));assert.ok(draft.note.includes(service.papers[0]));assert.ok(draft.note.includes(service.finishes[0]));assert.ok(draft.note.includes("Mỗi mẫu 100 bản"));
  const blank=printServiceQuote(service,{paper:"tùy chọn giả"});assert.equal(blank.sizeUnknown,true);assert.equal(blank.size,"");assert.doesNotMatch(blank.note!,/tùy chọn giả/);
 }
});
test("tìm không dấu và các tên gọi cùng dịch vụ",()=>{
 for(const [query,slug] of [["danh thiep","card-visit"],["catalogue","catalog"],["phieu qua tang","voucher"],["phong bi","bao-thu"],["bia kep","folder"],["tui kraft","tui-giay"],["hop bao bi","hop-giay"],["tag san pham","the-treo"]]){
 const service=printServiceBySlug[slug]!;assert.ok(matchesCatalogText(service.name+" "+service.aliases,query));
 }
});

test("tình trạng file đi vào yêu cầu và không tự nhận trạng thái lạ",()=>{
 const service=PRINT_SERVICES[0];
 for(const [id,label] of [["ready","Đã có file"],["design","Chưa có thiết kế"],["reprint","In lại mẫu cũ"]]){
  const draft=printServiceQuote(service,{fileState:id});assert.ok(draft.note?.includes("Tình trạng file: "+label));
 }
 assert.ok(printServiceQuote(service,{fileState:"<script>"}).note?.includes("Tình trạng file: Chưa rõ"));
});

test("thanh cố định dùng đúng tên dịch vụ, không nhận URL hay khóa lạ",()=>{
 for(const service of PRINT_SERVICES)assert.deepEqual(printServiceNavigation(printServicePath(service)),{slug:service.slug,shortName:service.shortName});
 for(const path of ["/san-pham","/dich-vu-in/constructor","/dich-vu-in/card-visit/khac","/dich-vu-in/toString"])assert.equal(printServiceNavigation(path),undefined);
});
