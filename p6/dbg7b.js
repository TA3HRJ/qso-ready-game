const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');const p=await b.newPage({viewport:{width:1240,height:900}});
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"></head><body>'+html+'</body></html>'}));await p.goto('http://qso.test/');await p.waitForTimeout(300);
await p.$eval('#mbar button[data-m="m7"]',b=>b.click());await p.waitForTimeout(200);
const st=await p.evaluate(()=>{const v=JSON.parse(localStorage.getItem('qsor-p4')).save.m7;return JSON.stringify({on:v.on,att:v.att,out:v.out,trip:v.trip,flags:v.flags})});console.log(st);
await p.screenshot({path:'dbg7b.png'});await b.close()})();
