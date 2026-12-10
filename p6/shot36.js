const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
await p.goto('http://qso.test/');await p.$eval('#mbar button[data-m="sb"]',b=>b.click());await p.waitForTimeout(300);
await p.locator('#scene').screenshot({path:process.argv[2]||'s36.png'});await b.close()})()
