const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
const p=await b.newPage({viewport:{width:390,height:844},colorScheme:'dark'});
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:html}));
await p.goto('http://qso.test/');await p.$eval('#mbar button[data-m="gun"]',b=>b.click());await p.waitForTimeout(500);
await p.locator('#scene').screenshot({path:'s29.png'});await b.close()})();
