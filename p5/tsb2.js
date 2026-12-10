const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
const p=await b.newPage({viewport:{width:1240,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
await p.goto('http://qso.test/');await p.$eval('#mbar button[data-m="m5"]',b=>b.click());await p.waitForTimeout(200);
// copy the working m5 station into the sandbox save
await p.evaluate(()=>{const v=JSON.parse(localStorage.getItem('qsor-p4'));const m=v.save.m5;v.save.sb={...m,flags:{},pc:{...m.pc,held:{},cat:null,tab:'wsjt'},won:false,meta:{}};v.cur='sb';localStorage.setItem('qsor-p4',JSON.stringify(v))});
await p.reload();await p.waitForTimeout(300);
const st=async t=>console.log(t.padEnd(10),JSON.stringify(await p.evaluate(()=>[[...document.querySelectorAll('#tasks li')].map(l=>l.className[0]||'-').join(''),document.getElementById('msg').textContent.slice(0,90),JSON.parse(localStorage.getItem('qsor-p4')).won])));
await st('loaded');
const tap=async s=>{await p.locator(s).first().scrollIntoViewIfNeeded();await p.locator(s).first().click();await p.waitForTimeout(80)};
await tap('[data-pc="cat"]');await st('cat');await tap('[data-pc="tune"]');await st('tune');
await tap('#reset');await st('reset');console.log('place',await p.evaluate(()=>JSON.stringify(JSON.parse(localStorage.getItem('qsor-p4')).save.sb.place)));
console.log('errs',errs);await b.close()})();
