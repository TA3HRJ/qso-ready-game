const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
for(const [w,tag] of [[1240,'d'],[390,'m']]){const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
 await p.goto('http://qso.test/');
 const st=()=>p.evaluate(()=>({view:ev&&JSON.parse(localStorage.getItem('qsor-p4')||'{}')&&document.querySelector('#view [aria-pressed=true]').dataset.v,fronts:document.querySelectorAll('[data-act^="pwr:"]').length,rear:document.querySelectorAll('[data-tgt^="sock:"]').length,paths:document.querySelectorAll('#scene path[stroke="#e3b505"]').length,h:+document.getElementById('scene').getAttribute('height')}));
 console.log(tag,'start',JSON.stringify(await st()));
 await p.$eval('#mbar button[data-m="m5"]',b=>b.click());await p.waitForTimeout(300);
 const a=await st();console.log(tag,'m5',JSON.stringify(a));
 // pick a cable end in the tray, view must stay "both"
 await p.evaluate(()=>{const e=document.querySelector('[data-drag^="item:"]');e&&e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0}));});
 const c=await st();
 console.log(tag,'ok',a.view==='both'&&a.fronts>0&&a.rear>8&&c.view==='both','errs',errs);await p.close()}
await b.close()})();
