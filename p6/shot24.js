const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
for(const [w,h,tag] of [[1240,900,'d'],[390,844,'m']]){
 const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
 await p.goto('http://qso.test/');
 for(const m of ['m5','m8']){await p.$eval('#mbar button[data-m="'+m+'"]',b=>b.click());await p.waitForTimeout(300);
  await p.screenshot({path:`s24_${tag}_${m}.png`,fullPage:true});
  console.log(tag,m,await p.evaluate(()=>[ev().live,document.getElementById('scene').getAttribute('height')]).catch(e=>e.message))}
 console.log(tag,'errs',errs);await p.close()}
await b.close()})();
