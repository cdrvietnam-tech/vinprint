import test from "node:test";import assert from "node:assert/strict";
test("thumbnail không che ảnh mới do admin thay ở nguồn gốc",async()=>{
 const {default:worker}=await import(new URL("../dist/server/index.js?responsive-thumb-override",import.meta.url).href);
 const parent="overrides/images/tet-2027/products/tem-bao-hanh.webp";
 const r=await worker.fetch(new Request("http://localhost/images/previews/240/tet-2027/products/tem-bao-hanh.webp"),{HERO_IMAGES:{list:async()=>({objects:[{key:parent}]}),get:async(key:string)=>key===parent?{body:"admin-current-image",httpMetadata:{contentType:"image/webp"},httpEtag:'"current-v2"'}:null},ASSETS:{fetch:async()=>new Response("static-thumbnail")}}, {waitUntil(){},passThroughOnException(){}});
 assert.equal(r.status,200);assert.equal(await r.text(),"admin-current-image");assert.equal(r.headers.get("cache-control"),"no-store");
});
