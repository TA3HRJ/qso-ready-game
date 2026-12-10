const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
for(const [w,h,tag] of [[1240,900,'d'],[390,844,'m']]){
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});
 await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
 await p.goto('http://qso.test/');
 for(const m of ['m5','m3']){await p.$eval('#mbar button[data-m="'+m+'"]',b=>b.click());await p.waitForTimeout(300);
  const el=p.locator('.vbar');const bb=await el.boundingBox();const sc=await p.locator('#scene').boundingBox();
  await p.screenshot({path:`s24_${tag}_${m}.png`,fullPage:true,clip:{x:0,y:bb.y+scrollY0(),width:w,height:sc.y+sc.height-bb.y+10}})}
 await p.close()}
await b.close()})();
function scrollY0(){return 0}
