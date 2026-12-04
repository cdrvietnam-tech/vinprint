import assert from "node:assert/strict";
import {test} from "node:test";
import {roundLabelQuote} from "../app/lib/round-label-prices";
import {EMPTY_QUOTE,mergeQuoteDraft,buildQuoteRequest,newQuoteContext} from "../app/lib/quote-request";
test("calculator bắt đầu yêu cầu mới, không mang mẫu cũ và truyền đúng tròn5cm",()=>{
 const old={...EMPTY_QUOTE,sampleCode:"MT-07",sampleTitle:"Tem hologram bắt sáng",sampleImage:"https://vinprint.vn/images/sample-gallery-ai/hologram.webp",size:"8 cm",sizeUnknown:true,quantity:"750",name:"Khách kiểm thử",phone:"",material:"Decal ánh kim"};
 const next=mergeQuoteDraft(old,roundLabelQuote({sizeCm:5,perThousand:229000},1,"plastic"));
 assert.equal(next.sampleCode,"");assert.equal(next.sampleTitle,"");assert.equal(next.sampleImage,"");assert.equal(next.size,"Tròn 5 cm");assert.equal(next.sizeUnknown,false);assert.equal(next.material,"Decal nhựa chống nước");assert.equal(next.quantity,"1.000 tem");assert.equal(next.name,"Khách kiểm thử");
 const text=buildQuoteRequest(next);assert.doesNotMatch(text,/MT-07|hologram|229.000|Kích thước: Chưa rõ/);assert.match(text,/Kích thước: Tròn 5 cm/);
});

test("báo giá chung xóa ngữ cảnh mẫu nhưng giữ liên hệ/số lượng, mẫu chủ động vẫn đi theo",()=>{
 const old={...EMPTY_QUOTE,sampleCode:"MT-07",sampleTitle:"Hologram",sampleImage:"https://vinprint.vn/old.webp",size:"8 cm",sizeUnknown:true,note:"Mẫu cũ",material:"Decal ánh kim",quantity:"750",name:"Khách kiểm thử"};
 const general=mergeQuoteDraft(old,newQuoteContext({product:"In tem nhãn"}));
 assert.equal(general.sampleCode,"");assert.equal(general.size,"");assert.equal(general.sizeUnknown,false);assert.equal(general.material,"Nhờ xưởng tư vấn");assert.equal(general.note,"");assert.equal(general.quantity,"750");assert.equal(general.name,"Khách kiểm thử");
 const deliberate=mergeQuoteDraft(old,newQuoteContext({product:"Tem theo mẫu",sampleCode:"MT-05",sampleTitle:"Tem trong",sampleImage:"https://vinprint.vn/new.webp",material:"Decal trong"}));
 assert.equal(deliberate.sampleCode,"MT-05");assert.equal(deliberate.sampleImage,"https://vinprint.vn/new.webp");assert.equal(deliberate.material,"Decal trong");
});
