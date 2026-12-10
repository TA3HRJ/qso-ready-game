const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
const p=await b.newPage({viewport:{width:390,height:900}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));await p.goto('http://qso.test/');await p.waitForTimeout(300);
await p.evaluate(()=>{PICK={r:'ic705',a:'cpvu8'};goMission('m8')});await p.waitForTimeout(200);
console.log(await p.evaluate(()=>typeof S+typeof ev+typeof PICK+typeof goMission));console.log(await p.evaluate(()=>JSON.stringify({place:S.place,on:S.on,sel:[...document.querySelectorAll('#pcbody select')].map(s=>s.dataset.pcs),net:!!ev().net,tab:S.pc.tab,hidden:document.getElementById('pcp').hidden})));
await p.evaluate(()=>{S.place.acc='router';render()});
console.log(await p.evaluate(()=>JSON.stringify({sel:[...document.querySelectorAll('#pcbody select')].map(s=>s.dataset.pcs),dev:Object.keys(ev().net.dev)})));
await b.close()})();
