const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
const p=await b.newPage({viewport:{width:390,height:844}});
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
await p.goto('http://qso.test/');console.log(await p.$$eval('#mbar button',e=>e.map(x=>x.dataset.m+': '+x.textContent.trim()).join('\n')));
await p.locator('#mbar').screenshot({path:'mbar.png'});await b.close()})()
