const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
for(const [W,lang,dark] of [[1240,'tr',false],[390,'en',true]]){
 const p=await b.newPage({viewport:{width:W,height:900},colorScheme:dark?'dark':'light'});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
 await p.goto('http://qso.test/');await p.waitForTimeout(300);if(lang==='en')await p.click('#lang button[data-l="en"]');
 const msg=async()=>p.evaluate(()=>[document.getElementById('msg').textContent.slice(0,130),[...document.querySelectorAll('#tasks li')].map(l=>l.className[0]||'-').join('')]);
 const log=async t=>console.log(lang,t.padEnd(12),JSON.stringify(await msg()));
 const tap=async s=>{await p.locator(s).first().scrollIntoViewIfNeeded();await p.locator(s).first().click();await p.waitForTimeout(60)};
 const ck=async a=>tap(`input[data-lg="${a}"]`);
 await p.$eval('#mbar button[data-m="m6"]',b=>b.click());await p.waitForTimeout(200);await log('start');
 await tap('[data-lga="q:wsjtx"]');await log('wsjtx x2');await tap('[data-lga="q:dm"]');await log('dm none');
 await tap('[data-lga="u"]');await log('up dup');
 await ck('src:wsjtx:hrd');await tap('[data-lga="q:wsjtx"]');await log('wsjtx 1');
 await ck('src:js8:gt');await tap('[data-lga="q:js8"]');await log('js8 1');
 await ck('src:dm:hrd');await tap('[data-lga="q:dm"]');await tap('[data-lga="q:sdrc"]');await log('dm,sdrc');
 await ck('up:lotw:gt');await ck('up:qrz:gt');await tap('[data-lga="u"]');await log('qrz dup');await ck('up:qrz:sdrc');await tap('[data-lga="u"]');await log('up ok');
 await ck('fwd');await log('changed');console.log(' vis',await p.evaluate(()=>[!document.getElementById('lgp').hidden,document.getElementById('pcp').hidden]));
 await ck('fwd');await tap('[data-lga="q:wsjtx"]');await tap('[data-lga="q:js8"]');await tap('[data-lga="q:dm"]');await tap('[data-lga="q:sdrc"]');await tap('[data-lga="u"]');await log('re-test');
 console.log(' errs',errs,'sw',await p.evaluate(()=>document.documentElement.scrollWidth));await p.locator('#lgp').screenshot({path:'c6_'+lang+'.png'});await p.close()}
await b.close()})();
