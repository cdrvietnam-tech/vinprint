import test from "node:test";
import assert from "node:assert/strict";
import {products} from "../app/lib/products";
import {familyProductSlug,familyVisualQuote} from "../app/lib/product-family-order";
import {productFamilyVisuals} from "../app/lib/product-family-visuals";
import fs from "node:fs";
import sharp from "sharp";
test("family mobile quote routes only the nine family product pages",()=>{
 for(const slug of Object.keys(productFamilyVisuals))assert.equal(familyProductSlug("/san-pham/"+slug),slug);
 for(const path of ["/san-pham","/san-pham/tem-uv-dtf","/san-pham/tem-giay/other","/cong-cu-mien-phi","/"])assert.equal(familyProductSlug(path),undefined);
});
test("selected photos exist and detail photos use real large sources rather than tiny demo insets",async()=>{
 const catalog=JSON.parse(fs.readFileSync("public/image-catalog.json","utf8"));
 for(const slug of Object.keys(productFamilyVisuals)){
  for(const view of["main","detail","application","surface"]){
   const asset="/images/product-family-photos/"+slug+"-"+view+".webp";
   assert.ok(fs.existsSync("public"+asset));
   const item=catalog.items.find((i:{path:string})=>i.path===asset);
   assert.ok(item,asset+" registered");assert.ok(item.usages.some((u:{href:string})=>u.href==="/san-pham/"+slug));
   if(view==="detail"){const m=await sharp("public"+asset).metadata();assert.ok(m.width!>=1000&&m.height!>=1000);}
  }
 }
});
test("each application keeps a distinct sample and actual selected photo without old size context",()=>{
 for(const slug of Object.keys(productFamilyVisuals)){
  const p=products.find(p=>p.slug===slug)!;
  const a=familyVisualQuote(p,"application"),b=familyVisualQuote(p,"surface"),main=familyVisualQuote(p);
  assert.equal(a.product,p.name);assert.equal(b.product,p.name);assert.match(a.sampleCode!,/^UD-\d+-A$/);assert.match(b.sampleCode!,/^UD-\d+-B$/);
  assert.notEqual(a.sampleImage,b.sampleImage);assert.ok(a.sampleImage!.endsWith(slug+"-application.webp"));assert.ok(b.sampleImage!.endsWith(slug+"-surface.webp"));assert.match(main.sampleCode!,/^SP-/);
  for(const q of[a,b,main]){assert.equal(q.size,"");assert.equal(q.sizeUnknown,false);}
 }
});
