const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
const p=await b.newPage({viewport:{width:390,height:844}});
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:html}));
await p.goto('http://qso.test/');
await p.$eval('#mbar button[data-m="m10"]',b=>b.click());await p.waitForTimeout(400);
await p.screenshot({path:'s27_m10.png',fullPage:true});await b.close()})();
