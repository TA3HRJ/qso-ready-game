const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
const page=async(init)=>{const p=await b.newPage({viewport:{width:1240,height:900}});const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('PAGEERR',e.message)});
 if(init)await p.addInitScript(init);
 await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));await p.goto('http://qso.test/');return{p,errs}};
const msg=p=>p.evaluate(()=>document.getElementById('msg').textContent.slice(0,170));
for(const rk of ['ic7300','ic7610','ic705','ft891']){
 const A=await page();const j=await A.p.evaluate(rk=>JSON.stringify({cur:'m5',L:'tr',won:{},save:{m5:{...gunBench(rk),flags:{},meta:{}}}}),rk);await A.p.close();
 const {p,errs}=await page(`localStorage.setItem('qsor-p4',${JSON.stringify(j)})`);await p.waitForTimeout(300);
 const st=()=>p.evaluate(()=>{const E=ev(),P=E.pc;return{live:E.live,cat:P.cat,rx:P.rx,txAud:P.txAud,key:P.key,ports:P.ports.map(x=>x.com).join(',')}});
 console.log(rk,'bench',JSON.stringify(await st()));
 await p.click('[data-pc="tab:wsjt"]').catch(()=>{});await p.click('[data-pc="tune"]');await p.waitForTimeout(100);console.log(rk,'tune',JSON.stringify(await msg(p)));
 console.log(rk,'errs',errs);await p.close()}
// daily mission across fake dates
for(let d=1;d<=12;d++){const day='2026-12-'+String(d).padStart(2,'0');
 const {p,errs}=await page(`(()=>{const R=Date;const F=new R('${day}T12:00:00').getTime();Date=class extends R{constructor(...a){a.length?super(...a):super(F)}static now(){return F}}})()`);
 await p.$eval('#mbar button[data-m="gun"]',b=>b.click());await p.waitForTimeout(250);
 const o=await p.evaluate(()=>{const E=ev();return{r:Object.keys(E.R).join(','),live:E.live,cat:E.pc&&E.pc.cat,rx:E.pc&&E.pc.rx,f:document.getElementById('msg').textContent.slice(0,40)}});
 console.log(day,JSON.stringify(o),errs.length?errs:'');await p.close()}
await b.close()})();
// IC-7300 with factory menus: DATA MOD is ACC, so transmit audio does not reach the radio until it is set to USB
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
const mk=async(init)=>{const p=await b.newPage({viewport:{width:1240,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));if(init)await p.addInitScript(init);
 await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"></head><body>'+html+'</body></html>'}));await p.goto('http://qso.test/');return{p,errs}};
for(const rk of ['ic7300','ic7610']){
 const A=await mk();const j=await A.p.evaluate(rk=>JSON.stringify({cur:'m5',L:'tr',won:{},save:{m5:{...gunBench(rk),menu:{},flags:{},meta:{}}}}),rk);await A.p.close();
 const {p,errs}=await mk(`localStorage.setItem('qsor-p4',${JSON.stringify(j)})`);await p.waitForTimeout(300);
 const m=async()=>p.evaluate(()=>document.getElementById('msg').textContent.slice(0,200));
 await p.click('[data-pc="tab:wsjt"]').catch(()=>{});await p.click('[data-pc="tune"]');await p.waitForTimeout(80);console.log(rk,'factory',JSON.stringify(await m()));await p.click('[data-pc="tune"]');
 await p.click('[data-pc="tab:menu"]');await p.selectOption('select[data-pcs="m:data_mod"]','USB');await p.click('[data-pc="tab:wsjt"]');await p.click('[data-pc="tune"]');await p.waitForTimeout(80);
 console.log(rk,'after USB',JSON.stringify(await m()),'errs',errs);await p.close()}
await b.close()})();
