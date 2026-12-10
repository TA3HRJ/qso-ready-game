const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
for(const [W,dark,n] of [[1240,false,'a'],[390,true,'b']]){const p=await b.newPage({viewport:{width:W,height:900},colorScheme:dark?'dark':'light'});
await p.addInitScript(()=>localStorage.setItem('qsor-p4',JSON.stringify({cur:'m1',L:'tr',won:{},save:{}})));
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
await p.goto('http://qso.test/');await p.$eval('#mbar button[data-m="m5"]',b=>b.click());await p.waitForTimeout(200);await p.click('[data-pc="tab:prg"]');
await p.locator('#pcp').screenshot({path:'c5'+n+'.png'});await p.locator('#mbar').screenshot({path:'c5m'+n+'.png'});await p.close()}await b.close()})();
