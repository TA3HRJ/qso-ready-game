const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
await p.emulateMedia({colorScheme:'dark'});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
await p.goto('http://qso.test/');await p.$eval('#mbar button[data-m="m3"]',b=>b.click());await p.waitForTimeout(300);
await p.screenshot({path:'v39a.png',clip:{x:0,y:0,width:390,height:700}});
await p.click('#vsel button[data-vm="m10"]');await p.waitForTimeout(300);
await p.screenshot({path:'v39b.png',clip:{x:0,y:0,width:390,height:700}});
console.log(await p.$eval('#t-h1',e=>e.textContent));await b.close()})()
