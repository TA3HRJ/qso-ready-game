const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
await p.emulateMedia({colorScheme:'dark'});
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
await p.goto('http://qso.test/');await p.$eval('#mbar button[data-m="m7"]',b=>b.click());await p.waitForTimeout(300);
await p.locator('#mbar').screenshot({path:'mbar3.png'});
await p.click('#mbar button.stp[data-st="0:1"]');await p.waitForTimeout(300);await p.locator('#mbar').screenshot({path:'mbar4.png'});await b.close()})()
