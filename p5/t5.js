const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
for(const [rk,W,lang,dark] of [['ic705',1240,'tr',false],['ft891',390,'en',true]]){
 const p=await b.newPage({viewport:{width:W,height:900},colorScheme:dark?'dark':'light'});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
 await p.addInitScript(rk=>{localStorage.setItem('qsor-p4',JSON.stringify({cur:'m1',L:'tr',won:{},save:{m4:{place:{r1:rk}}}}))},rk);
 await p.goto('http://qso.test/');await p.waitForTimeout(300);if(lang==='en')await p.click('#lang button[data-l="en"]');
 const msg=async()=>p.evaluate(()=>[document.getElementById('msg').textContent.slice(0,150),[...document.querySelectorAll('#tasks li')].map(l=>l.className[0]||'-').join('')]);
 const log=async t=>console.log(rk,t.padEnd(14),JSON.stringify(await msg()));
 const tap=async s=>{await p.locator(s).first().scrollIntoViewIfNeeded();await p.locator(s).first().click();await p.waitForTimeout(60)};
 const pick=async(k,v)=>{await p.selectOption(`select[data-pcs="${k}"]`,v);await p.waitForTimeout(50)};
 await p.$eval('#mbar button[data-m="m5"]',b=>b.click());await p.waitForTimeout(200);
 const com=await p.evaluate(()=>JSON.parse(localStorage.getItem('qsor-p4')).save.m5.pc.port),bd=rk==='ft891'?'4800':'19200';
 await log('start');
 await tap('[data-pc="tab:prg"]');
 await tap('[data-pc="dm:test"]');await log('dm busy');
 await pick('hrd.port',com);await pick('hrd.baud',bd);await tap('[data-pc="hrd:on"]');await log('hrd busy');
 await tap('[data-pc="tab:wsjt"]');await pick('rig','Ham Radio Deluxe');await tap('[data-pc="cat"]');await log('cat noHrd');
 await tap('[data-pc="tab:prg"]');
 if(rk==='ft891'){await pick('hrd.baud','9600');await tap('[data-pc="hrd:on"]');await log('hrd baud');await pick('hrd.baud',bd)}
 await tap('[data-pc="hrd:on"]');await log('hrd on');
 await tap('[data-pc="tab:wsjt"]');await tap('[data-pc="cat"]');await log('cat via hrd');
 await tap('[data-pc="tab:prg"]');await pick('dm','hrd');await tap('[data-pc="dm:test"]');await log('dm ok');
 await tap('[data-pc="js:test"]');await log('js none');await pick('js','hrd');await tap('[data-pc="js:test"]');await log('js ok');
 await tap('[data-pc="tab:wsjt"]');await tap('[data-pc="tune"]');await log('tune');
 console.log(' errs',errs,'sw',await p.evaluate(()=>document.documentElement.scrollWidth));
 await p.screenshot({path:'m5_'+rk+'.png',fullPage:false});await p.close()}
await b.close()})();
