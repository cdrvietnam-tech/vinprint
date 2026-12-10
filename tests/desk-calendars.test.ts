import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {CALENDAR_SAMPLES,CALENDAR_PATH,calendarBySlug,calendarImage,calendarSamplePath,calendarQuote} from "../app/lib/desk-calendars";
import {calendarStructuredData} from "../app/lib/desk-calendar-seo";
import {EMPTY_QUOTE,mergeQuoteDraft,newQuoteContext} from "../app/lib/quote-request";
import {printServiceNavigation} from "../app/lib/print-service-navigation";
import sitemap from "../app/sitemap";

test("lịch có3mẫu riêng,4URL sitemap và schema khớp nội dung không tự đặt giá",()=>{
 assert.equal(CALENDAR_SAMPLES.length,3);assert.equal(new Set(CALENDAR_SAMPLES.map(s=>s.code)).size,3);
 const urls=sitemap().map(s=>s.url);
 for(const sample of [undefined,...CALENDAR_SAMPLES]){
  const path=sample?calendarSamplePath(sample):CALENDAR_PATH;
  assert.equal(urls.filter(u=>u==="https://vinprint.vn"+path).length,1);
  assert.ok(fs.statSync("public"+calendarImage(sample)).size<400000);
  const schema=calendarStructuredData(sample);assert.equal(schema[0]["@type"],"Service");assert.equal(Object.hasOwn(schema[0],"offers"),false);assert.equal(schema[0].url,"https://vinprint.vn"+path);
  assert.equal(printServiceNavigation(path)?.shortName,"Lịch để bàn");
 }
 assert.equal(calendarBySlug.constructor,undefined);assert.equal(calendarBySlug["khong-co"],undefined);assert.equal(printServiceNavigation(CALENDAR_PATH+"/khong-co"),undefined);
});
test("báo giá lịch giữ năm,khổ,số cuốn,số tờ,lò xo và đúng mẫu; xóa tem/mẫu cũ",()=>{
 for(const sample of CALENDAR_SAMPLES){
 const request=calendarQuote(sample,{year:"2027",size:"24 × 17 cm",quantity:"200",pages:"13 tờ gồm bìa",paper:"Giấy couche",finish:"Tham khảo ép kim bìa",binding:"Lò xo màu vàng",fileState:"ready",note:"Logo ở chân đế"});
 const draft=mergeQuoteDraft({...EMPTY_QUOTE,product:"Tem hologram",material:"Decal ánh kim",sampleCode:"MT-07",sampleImage:"https://vinprint.vn/old.webp",size:"8 cm",name:"Khách"},newQuoteContext(request));
 assert.equal(draft.product,"In lịch để bàn lò xo");assert.equal(draft.material,"Giấy in ấn");assert.equal(draft.sampleCode,sample.code);assert.equal(draft.sampleTitle,sample.name);assert.equal(draft.sampleImage,"https://vinprint.vn"+calendarImage(sample));assert.equal(draft.size,"24 × 17 cm");assert.equal(draft.quantity,"200");assert.equal(draft.name,"Khách");for(const term of["2027","13 tờ gồm bìa","Giấy couche","ép kim","Lò xo màu vàng","Đã có file","Logo ở chân đế"])assert.ok(draft.note.includes(term));assert.doesNotMatch(draft.note,/229.000|Decal/);
 }
 const blank=calendarQuote(undefined,{year:"bad",paper:"fake"});assert.equal(blank.sampleCode,"");assert.equal(blank.sampleImage,"");assert.equal(blank.sizeUnknown,true);assert.doesNotMatch(blank.note!,/bad|fake/);
});
