// v45: a radio the mission starts with (mission 12: IC-705 + IC-7300) is in the radio drawer as "on the bench";
// powered off and dragged to the drawer it comes back as a part, and it can go back into its slot.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');const errs=[];
const p=await b.newPage({viewport:{width:1240,height:1000}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"></head><body>'+html+'</body></html>'}));
await p.addInitScript(()=>{window.__qsorDrw={'*':true};if(!localStorage.getItem('qsor-p4'))localStorage.setItem('qsor-p4',JSON.stringify({cur:'m12',L:'tr',won:{m1:1,m2:1,m3:1,m4:1,m5:1,m6:1,m7:1},save:{},pick:{r:'ic705',a:'cpvu8'}}))});
await p.goto('http://qso.test/');await p.waitForTimeout(300);
const mid=s=>p.locator(s).first().evaluate(e=>e.scrollIntoView({block:'center'}));const ctr=async s=>{const bb=await p.locator(s).first().boundingBox();return[bb.x+bb.width/2,bb.y+bb.height/2]};
const tap=async s=>{await mid(s);const[x,y]=await ctr(s);await p.mouse.click(x,y);await p.waitForTimeout(80)};
const hold=async(s,ms)=>{await mid(s);const[x,y]=await ctr(s);await p.mouse.move(x,y);await p.mouse.down();await p.waitForTimeout(ms);await p.mouse.up();await p.waitForTimeout(100)};
const drw=()=>p.evaluate(()=>[...document.querySelectorAll('.drw[data-dw=radio] .item')].map(e=>e.dataset.drag||'used').join(','));
const msg=()=>p.evaluate(()=>document.getElementById('msg').textContent.slice(0,120));const r={};
r.start=await drw();
const fb=await p.$('button[data-v="front"]');if(fb)await fb.click();await p.waitForTimeout(100);
await hold('[data-act="pwr:ic7300"]',2300);r.off=await msg();
await tap('[data-drag="dev:ic7300"]');await tap('#t-dr');r.rm=await msg();r.after=await drw();
if(r.after.includes('item:ic7300')){await tap('[data-drag="item:ic7300"]');await tap('[data-tgt="slot:r2"]');r.back=await msg();r.end=await drw()}
if(r.start!=='used,used')errs.push('start '+r.start);if(!r.after.includes('item:ic7300'))errs.push('not in drawer: '+r.after);if(r.end!=='used,used')errs.push('end '+r.end);
console.log('swap',JSON.stringify(r));console.log('errs',JSON.stringify(errs));await b.close()})();
