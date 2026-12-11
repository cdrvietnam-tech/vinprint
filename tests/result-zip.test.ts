import test from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import {buildResultZip,ResultZipLimitError} from "../app/lib/result-zip";

test("ZIP đọc Blob không cần FileReader, giữ đủ7 nội dung và CRC",async()=>{
 const blobs=new Map(Array.from({length:7},(_,i)=>["blob:"+i,new Blob([new Uint8Array([i,255,0,42])],{type:"image/jpeg"})]));
 const results=[...blobs.keys()].map((url,i)=>({url,name:"Ảnh thử "+(i+1)+".png"}));
 const blob=await buildResultZip(results,async url=>blobs.get(url)!);
 const zip=await JSZip.loadAsync(await blob.arrayBuffer(),{checkCRC32:true});assert.equal(Object.keys(zip.files).length,7);
 for(let i=0;i<7;i++)assert.deepEqual(await zip.file("Ảnh thử "+(i+1)+".jpg")!.async("uint8array"),new Uint8Array([i,255,0,42]));
});
test("ZIP không ghi đè khi tên và đuôi được chuẩn hóa trùng nhau; không tạo đường dẫn lạ",async()=>{
 const inputs=[{name:"Ảnh.png",url:"1"},{name:"ẢNH.webp",url:"2"},{name:"Ảnh.jpg",url:"3"},{name:"../folder/file.png",url:"4"}];
 const zip=await JSZip.loadAsync(await(await buildResultZip(inputs,async url=>new Blob([url],{type:"image/jpeg"}))).arrayBuffer(),{checkCRC32:true});
 const names=Object.keys(zip.files);assert.equal(names.length,4);assert.equal(new Set(names.map(n=>n.toLowerCase())).size,4);assert.ok(names.includes("Ảnh.jpg"));assert.ok(names.includes("ẢNH (2).jpg"));assert.ok(names.includes("Ảnh (3).jpg"));assert.ok(names.every(n=>!/[\\/]/.test(n)));assert.equal(await zip.file("ẢNH (2).jpg")!.async("string"),"2");
});
test("ZIP kiểm giới hạn trước khi đọc byte và hủy trước khi tải kết quả",async()=>{
 let read=false;const blob=new Blob(["123456789"]);blob.arrayBuffer=async()=>{read=true;return new ArrayBuffer(9);};
 await assert.rejects(buildResultZip([{name:"a",url:"a"}],async()=>blob,{maxBytes:8}),ResultZipLimitError);assert.equal(read,false);
 const c=new AbortController();c.abort();await assert.rejects(buildResultZip([{name:"a",url:"a"}],async()=>{throw Error("must not load")},{signal:c.signal}),{name:"AbortError"});
});
