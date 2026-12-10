const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
for(const [W,dark,lang] of [[1240,false,'tr'],[390,true,'en']]){const p=await b.newPage({viewport:{width:W,height:900},colorScheme:dark?'dark':'light'});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>localStorage.setItem('qsor-p4',JSON.stringify({cur:'m1',L:'tr',won:{},save:{}})));
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
await p.goto('http://qso.test/');if(lang==='en')await p.click('#lang button[data-l="en"]');
const calm=()=>p.evaluate(()=>document.querySelectorAll('#scene .calm').length);const res={};
res.m1=await calm();
for(const m of ['m5','sb','gun']){await p.$eval(`#mbar button[data-m="${m}"]`,b=>b.click());await p.waitForTimeout(200);res[m]=await calm()}
await p.$eval('#mbar button[data-m="m5"]',b=>b.click());await p.waitForTimeout(200);await p.screenshot({path:'light_'+lang+'.png'});
// m3 antenna step: hint names the antenna feed socket
await p.$eval('#mbar button[data-m="m3"]',b=>b.click());await p.waitForTimeout(200);res.m3=await calm();
console.log(lang,JSON.stringify(res),'errs',errs,'sw',await p.evaluate(()=>document.documentElement.scrollWidth));await p.close()}await b.close()})();
