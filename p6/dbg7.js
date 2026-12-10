const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');const p=await b.newPage({viewport:{width:1240,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"></head><body>'+html+'</body></html>'}));await p.goto('http://qso.test/');await p.waitForTimeout(300);
await p.$eval('#mbar button[data-m="m7"]',b=>b.click());await p.waitForTimeout(200);
await p.click('button[data-v="sock"]');await p.waitForTimeout(150);
console.log('focus btns',await p.evaluate(()=>[...document.querySelectorAll('#focus button')].map(b=>b.dataset.f+':'+b.textContent)));
console.log('socks',await p.evaluate(()=>[...document.querySelectorAll('[data-tgt^="sock:"]')].map(e=>e.dataset.tgt)));
await p.screenshot({path:'dbg7.png'});console.log(errs);await b.close()})();
