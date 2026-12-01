import assert from "node:assert/strict";
import {test} from "node:test";
import {existsSync,statSync} from "node:fs";
import {PACKAGING_SAMPLES,PACKAGING_MATERIALS,packagingImage,packagingQuote} from "../app/lib/packaging";
import {QUOTE_MATERIALS,MATERIAL_ADVICE} from "../app/lib/quote-request";
test("packaging sample codes and images are unique, light and available",()=>{
 assert.equal(new Set(PACKAGING_SAMPLES.map(s=>s.code)).size,4);
 assert.equal(new Set(PACKAGING_SAMPLES.map(packagingImage)).size,4);
 for(const sample of PACKAGING_SAMPLES){const file="public"+packagingImage(sample);assert.ok(existsSync(file));assert.ok(statSync(file).size<150000);assert.ok(QUOTE_MATERIALS.includes(sample.material));}
 for(const material of PACKAGING_MATERIALS)assert.ok(QUOTE_MATERIALS.includes(material));
});
test("chosen packaging sample and material travel together without old size or invented price",()=>{
 for(const sample of PACKAGING_SAMPLES){const q=packagingQuote(sample);assert.equal(q.sampleCode,sample.code);assert.equal(q.product,sample.product);assert.equal(q.sampleImage,"https://vinprint.vn"+packagingImage(sample));assert.equal(q.material,sample.material);assert.equal(q.size,"");assert.ok(!q.note?.includes("229.000"));}
 assert.equal(packagingQuote(PACKAGING_SAMPLES[1],"Decal ánh kim").material,"Decal ánh kim");
 const generic=packagingQuote();assert.equal(generic.material,MATERIAL_ADVICE);assert.equal(generic.sampleCode,"");assert.equal(generic.sampleImage,"");
});
