const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');const p=await b.newPage();
await p.setContent('<!doctype html><html><head><meta charset="utf-8"></head><body>'+html+'</body></html>');await p.waitForTimeout(300);
for(const l of['tr','en']){await p.click(`#lang button[data-l="${l}"]`);
 for(const m of['m1','m2','m3','m4','m5','m6','m7','m8','m9','m10','m11','m12','sb','gun']){await p.evaluate(m=>{document.querySelector('#mbar button[data-m="'+m+'"]').disabled=false},m);await p.$eval(`#mbar button[data-m="${m}"]`,b=>b.click());
  const tx=await p.evaluate(()=>document.body.innerText+document.getElementById('scene').innerHTML);
  const bad=(tx.match(/.{0,40}(undefined|NaN|\{[a-z]+\}|null).{0,20}/g)||[]);console.log(l,m,bad.length?bad.slice(0,4):'ok')}}
await p.$eval('#mbar button[data-m="m4"]',b=>b.click());console.log((await p.evaluate(()=>document.getElementById('srcb').innerText)).slice(0,6000));await b.close()})();
