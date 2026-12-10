const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const h=fs.readFileSync("../qsoready/qso-ready.html",'utf8');await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:'<meta charset="utf-8">'+h}));
await p.goto('http://qso.test/');await p.click('#cat');
const n=await p.$$eval('#catd li',l=>l.length);const c=await p.$eval('#catd .note:nth-of-type(2)',e=>e.textContent);
await p.fill('#catq','ft-710');const n2=await p.$$eval('#catd li',l=>l.map(x=>x.textContent));
await p.selectOption('#catty','cable');const n3=await p.$$eval('#catd li',l=>l.length);
console.log(n,c,JSON.stringify(n2),n3,errs);await p.screenshot({path:'/tmp/cat.png'});await b.close()})()
