const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1240,height:900}});
const h=fs.readFileSync('../qsoready/qso-ready.html','utf8');await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:'<meta charset="utf-8">'+h}));
await p.goto('http://qso.test/');
for(const m of ['sb','m12','m1']){await p.$eval(`#mbar button[data-m="${m}"]`,b=>b.click());await p.waitForTimeout(300);
console.log(m,await p.$$eval('[data-drag^="item:"]',e=>e.length),await p.$$eval('[data-drag^="item:"]',e=>e.map(x=>x.dataset.drag.slice(5)).join(' ')))}
await b.close()})()
