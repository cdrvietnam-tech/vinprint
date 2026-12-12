import {test} from "node:test";
import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {shopProducts} from "../app/lib/shopee-catalog-data";
import {shopCard,shopOrder,shopGroups} from "../app/lib/shopee-catalog";
import {buildQuoteRequest,EMPTY_QUOTE,mergeQuoteDraft} from "../app/lib/quote-request";
import sitemap from "../app/sitemap";
import {thumbnailOriginalPath} from "../app/lib/responsive-thumbnails";

test("owner exports yield all 241 products / 841 unique variants and actual local media",()=>{
 assert.equal(shopProducts.length,241);assert.equal(new Set(shopProducts.map(p=>p.id)).size,241);
 const ids=new Set<string>();for(const p of shopProducts){assert.ok(p.description.trim());assert.ok(shopGroups.some(g=>g.id===p.group));assert.ok(p.images.length);for(const im of [...p.images,...p.options.flatMap(o=>o.image?[o.image]:[])]){assert.ok(existsSync("public"+im.src),im.src);assert.ok(existsSync("public"+im.thumb),im.thumb);assert.ok(im.width>0&&im.height>0);}for(const v of p.variants){const key=p.id+":"+v.id;assert.ok(!ids.has(key));ids.add(key);assert.ok(Number.isInteger(v.priceVnd)&&v.priceVnd>0);assert.ok(Number.isInteger(v.stock)&&v.stock>=0);}}
 assert.equal(ids.size,841);
});
test("specific UV price mapping and card range match seller export",()=>{
 const p=shopProducts.find(p=>p.id==="51353948033")!;assert.equal(p.variants.find(v=>v.id==="277300383892")!.priceVnd,45000);assert.equal(p.variants.find(v=>v.id==="277300383893")!.priceVnd,80000);assert.equal(p.variants.find(v=>v.id==="277300383891")!.priceVnd,25000);assert.equal(shopCard(p).min,25000);assert.equal(shopCard(p).max,80000);
});
test("selected variant, quantity and price reach quote without previous sample leaking",()=>{
 const p=shopProducts[0],v=p.variants[1];const saved={...EMPTY_QUOTE,sampleCode:"MT-OLD",sampleImage:"https://vinprint.vn/old.webp",size:"8cm",material:"Decal ánh kim"};const draft=mergeQuoteDraft(saved,shopOrder(p,v,3));const text=buildQuoteRequest(draft);assert.ok(text.includes(v.id));assert.ok(text.includes(v.name));assert.ok(text.includes("Số lượng: 3"));assert.doesNotMatch(text,/MT-OLD|old.webp|8cm|Decal ánh kim/);assert.equal(draft.sampleCode,"SP-"+p.id);assert.ok(draft.note.includes(String(3)));
});
test("unfinished description placeholder removed in display copy; import source retained separately",()=>{
 assert.ok(!shopProducts.some(p=>p.description.includes("[Bạn điền")));assert.equal(shopProducts.find(p=>p.id==="51353948033")!.notes.length,1);
});
test("all imported pages are discoverable and thumbnail overrides resolve to their full source",()=>{
 const urls=sitemap().map(p=>p.url);assert.equal(new Set(urls).size,urls.length);assert.ok(urls.includes("https://vinprint.vn/mau-co-san"));for(const p of shopProducts){assert.ok(urls.includes("https://vinprint.vn/mau-co-san/"+p.id));for(const image of p.images)assert.equal(thumbnailOriginalPath(image.thumb),image.src);}assert.equal(thumbnailOriginalPath("/images/shopee-catalog/../abc-400.webp"),null);
});
