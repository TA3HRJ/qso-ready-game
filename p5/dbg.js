const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
const p=await b.newPage({viewport:{width:390,height:900}});
await p.addInitScript(d=>{const T=new Date(d+'T10:00:00').getTime(),O=Date;class F extends O{constructor(...a){super(...(a.length?a:[T]))}static now(){return T+performance.now()}}window.Date=F},'2027-01-20');
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
await p.goto('http://qso.test/');await p.waitForTimeout(300);await p.$eval('#mbar button[data-m="gun"]',b=>b.click());await p.waitForTimeout(200);
const l=p.locator('[data-drag="dev:psu10"]').first();await l.evaluate(e=>e.scrollIntoView({block:'center'}));const bb=await l.boundingBox();console.log(bb);
console.log(await p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return e.outerHTML.slice(0,200)+' | '+(e.closest('[data-drag],[data-act],[data-tgt]')||{outerHTML:'none'}).outerHTML.slice(0,120)},[bb.x+bb.width/2,bb.y+bb.height/2]));
await p.screenshot({path:'dbg.png'});await b.close()})();
