const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
for(const [w,tag] of [[390,'m'],[1240,'d']]){
 const p=await b.newPage({viewport:{width:w,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
 await p.goto('http://qso.test/');await p.$eval('#mbar button[data-m="sb"]',b=>b.click());await p.waitForTimeout(300);
 const slots=async()=>p.evaluate(()=>[...document.querySelectorAll('[data-tgt^="slot:"]')].map(e=>e.dataset.tgt.slice(5)).join(','));
 const bar=async()=>p.evaluate(()=>document.getElementById('addbar').textContent.replace(/\s+/g,' '));
 const clk=async a=>{await p.click(`[data-act="${a}"]`);await p.waitForTimeout(120)};
 console.log(tag,'start',await slots(),'|',await bar());
 await clk('add:r2');console.log(tag,'+radio',await slots());
 await clk('add:ant');await clk('add:ant');console.log(tag,'+ant+ant',await slots(),'|',await bar());
 const dis=await p.evaluate(()=>document.querySelector('[data-act="add:ant"]').disabled);console.log(tag,'add:ant disabled at 3',dis);
 await clk('sub:ant');await clk('sub:r2');console.log(tag,'-ant -radio',await slots(),'|',await bar());
 // a filled slot cannot be closed
 await clk('add:r2');await p.click('[data-drag="item:ic705"]');await p.click('[data-tgt="slot:r2"]');await p.waitForTimeout(120);
 console.log(tag,'r2 filled; minus disabled',await p.evaluate(()=>document.querySelector('[data-act="sub:r2"]').disabled));
 console.log(tag,'errs',errs);await p.close()}
await b.close()})();
