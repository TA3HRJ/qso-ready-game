const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');const b=await chromium.launch();const p=await b.newPage({viewport:{width:1240,height:900}});
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"></head><body>'+html+'</body></html>'}));
await p.goto('http://qso.test/');await p.waitForTimeout(400);
for(const l of['tr','en']){await p.click(`#lang button[data-l="${l}"]`);await p.waitForTimeout(200);
console.log('=====',l);console.log(await p.evaluate(()=>document.body.innerText.replace(/\n{2,}/g,'\n')));
// drawer item descriptions
console.log('--- drawer items');console.log(await p.evaluate(()=>[...document.querySelectorAll('[data-drag^="item:"],[data-drag^="dev:"]')].map(e=>e.getAttribute('title')||e.getAttribute('aria-label')||'').filter(Boolean).slice(0,8).join('\n')));}
await b.close()})();
