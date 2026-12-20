import test from "node:test";import assert from "node:assert/strict";import fs from "node:fs";
import {APPROVED_HOME_PICKS,approvedHomePicks,HOME_COMPACT_TOOLS} from "../app/lib/home-approved-layout";
import {homeLabelImage,homeLabelQuote} from "../app/lib/home-label-picker";
import {products} from "../app/lib/products";import {freeTools} from "../app/lib/free-tools";
test("approved homepage has six distinct real product routes and theme images",()=>{
 assert.equal(approvedHomePicks().length,6);assert.equal(new Set(APPROVED_HOME_PICKS.map(p=>p.slug)).size,6);
 for(const p of APPROVED_HOME_PICKS){assert.ok(products.some(x=>x.slug===p.slug));assert.ok(fs.existsSync("public"+homeLabelImage(p)));assert.equal(homeLabelQuote(p).sampleImage,"https://vinprint.vn"+homeLabelImage(p));assert.equal(homeLabelQuote(p).product,p.name);}
});
test("material and sidebar choices keep specific products and tool routes",()=>{
 assert.deepEqual(approvedHomePicks("all","holo").map(p=>p.slug),["tem-7-mau"]);
 assert.ok(approvedHomePicks("metal").some(p=>p.slug==="tem-bac"));assert.ok(approvedHomePicks("sticker").some(p=>p.slug==="sticker-trang-tri"));assert.equal(approvedHomePicks("print").length,0);
 assert.equal(new Set(HOME_COMPACT_TOOLS).size,4);for(const id of HOME_COMPACT_TOOLS)assert.ok(freeTools.some(t=>t.id===id));
});
