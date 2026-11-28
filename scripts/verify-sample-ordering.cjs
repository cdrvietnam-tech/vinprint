/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS verification harness. */
const {chromium}=require(process.env.VINPRINT_PLAYWRIGHT_MODULE||'playwright-core');
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=process.env.VINPRINT_PREVIEW_ORIGIN||'http://127.0.0.1:4181';
assert.match(base,/^http:\/\/(127\.0\.0\.1|localhost):/,'Run mocked chat checks on a local preview');
const out=process.env.VINPRINT_EVIDENCE_DIR||'.preview/mobile-ordering';fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});const result={};try{
 const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.route(/google-analytics|googletagmanager/,r=>r.abort());
 await p.addInitScript(()=>{window.__events=[];window.open=()=>{if(window.__block)return null;window.__events.push('reserved');return {opener:null,closed:false,location:{replace:url=>{window.__events.push('navigate');window.__chatUrl=url;}},close:()=>{window.__events.push('closed');}};};Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{if(window.__deny)throw Error('denied');window.__brief=text;window.__events.push('copied');}}});});
 await p.goto(base+'/mau-tem-moi',{waitUntil:'networkidle'});await p.waitForFunction(()=>document.querySelectorAll('[data-sample-id]').length===9);
 const card=p.locator('[data-sample-id="gallery-5"]');await card.getByRole('button',{name:'Chọn mẫu này',exact:true}).click();
 const d=p.getByRole('dialog'),close=d.getByRole('button',{name:'Đóng ảnh mẫu',exact:true}),send=d.getByRole('button',{name:'Sao chép & mở Zalo',exact:true});
 async function inView(locator){const r=await locator.boundingBox(),v=p.viewportSize();assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=v.width&&r.y+r.height<=v.height,JSON.stringify({r,v}));}
 for(const viewport of [{width:390,height:844},{width:360,height:800},{width:390,height:430},{width:1440,height:900}]){
  await p.setViewportSize(viewport);await inView(close);await inView(send);assert.equal(await p.evaluate(()=>document.documentElement.style.overflow),'hidden');
  const rootY=await p.evaluate(()=>scrollY);await d.locator('summary').click();await d.locator('.vp-sample-dialog-grid').evaluate(e=>{e.scrollTop=e.scrollHeight;});await inView(close);await inView(send);assert.equal(await p.evaluate(()=>scrollY),rootY);
  await d.locator('summary').click();await d.locator('.vp-sample-dialog-grid').evaluate(e=>{e.scrollTop=0;});
  result[viewport.width+'x'+viewport.height]={closeVisible:true,sendVisible:true,backgroundLocked:true};
 }
 await p.setViewportSize({width:390,height:844});await d.getByLabel('Kích thước dự kiến').fill('Tròn 4 cm');await d.getByLabel('Số lượng dự kiến').fill('500');await d.getByRole('button',{name:'Xem ảnh lớn',exact:true}).click();await d.getByRole('button',{name:'Dùng mẫu này',exact:true}).click();assert.equal(await d.getByLabel('Kích thước dự kiến').inputValue(),'Tròn 4 cm');assert.equal(await d.getByLabel('Số lượng dự kiến').inputValue(),'500');await send.click();
 assert.match(await p.evaluate(()=>window.__brief),/MT-05/);assert.match(await p.evaluate(()=>window.__brief),/Tròn 4 cm/);assert.match(await p.evaluate(()=>window.__brief),/500/);assert.deepEqual(await p.evaluate(()=>window.__events),['reserved','copied','navigate']);assert.match(await p.evaluate(()=>window.__chatUrl),/^https:\/\/zalo.me\//);await d.getByText('Đã sao chép. Dán nội dung vào chat Zalo để gửi.',{exact:true}).waitFor();await d.screenshot({path:out+'/dialog-success-390.png'});result.copyBeforeChat=true;
 await p.evaluate(()=>{window.__deny=true;window.__events=[];window.__chatUrl=null;});await send.click();await d.getByText(/Chưa sao chép được/).waitFor();assert.equal(await p.evaluate(()=>window.__chatUrl),null);assert.deepEqual(await p.evaluate(()=>window.__events),['reserved','closed']);assert.equal(await d.locator('details').getAttribute('open'),'');await d.getByRole('link',{name:'Mở Zalo để dán yêu cầu'}).waitFor();await inView(close);await d.screenshot({path:out+'/dialog-copy-denied.png'});result.denialNoChat=true;
 await p.evaluate(()=>{window.__deny=false;window.__block=true;});await d.getByRole('button',{name:'Thử sao chép & mở Zalo'}).click();await d.getByText(/Đã sao chép. Bấm Mở Zalo/).waitFor();await d.getByRole('link',{name:'Mở Zalo để dán yêu cầu'}).waitFor();result.popupFallback=true;
 await close.click();await p.waitForFunction(()=>document.documentElement.style.overflow!=="hidden");assert.equal(await p.evaluate(()=>document.documentElement.style.overflow),'');assert.equal(await p.evaluate(()=>document.body.style.overflow),'');
 await card.getByRole('button',{name:'Xem ảnh lớn: Tem trong cho chai, lọ',exact:true}).click();assert.equal(await d.getByLabel('Kích thước dự kiến').count(),0);await d.getByRole('button',{name:'Dùng mẫu này',exact:true}).click();await inView(send);await inView(close);await d.screenshot({path:out+'/dialog-mobile-390.png'});await p.keyboard.press('Escape');assert.equal(await p.getByRole('dialog').count(),0);result.imageAndUseSeparate=true;
 assert.deepEqual(errors,[]);result.pageErrors=errors;console.log(JSON.stringify(result));
 }finally{fs.writeFileSync(out+'/results.json',JSON.stringify(result,null,2));await browser.close();}})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});
