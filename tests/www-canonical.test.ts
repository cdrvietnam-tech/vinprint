import test from "node:test";import assert from "node:assert/strict";
test("www chuyển308 về HTTPS canonical và giữ path/query",async()=>{
 const {default:worker}=await import(new URL("../dist/server/index.js?www-canonical",import.meta.url).href);
 const r=await worker.fetch(new Request("http://www.vinprint.vn/in-bao-li-xi?mau=LX-01&x=%2Ffoo"),{ASSETS:{fetch:async()=>new Response("asset")}}, {waitUntil(){},passThroughOnException(){}});
 assert.equal(r.status,308);assert.equal(r.headers.get("location"),"https://vinprint.vn/in-bao-li-xi?mau=LX-01&x=%2Ffoo");
});
