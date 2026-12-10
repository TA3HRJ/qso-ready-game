const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
const p=await b.newPage();p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('console',m=>m.type()==='error'&&console.log('CERR',m.text()));
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"></head><body>'+html+'</body></html>'}));await p.goto('http://qso.test/');
console.log(await p.evaluate(()=>typeof ev+' '+typeof gunBench+' '+typeof goMission));
await b.close()})();
