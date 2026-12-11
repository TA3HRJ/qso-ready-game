// v44: in the "both" view the side/rear panels of different devices (radio, laptop, PSU) must not overlap,
// and a thin face (laptop side) is at least 30 px tall. Mission 4, IC-705 + laptop, at 390/1000/1280 px.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');const errs=[];
for(const w of [390,1000,1280]){const p=await b.newPage({viewport:{width:w,height:1100}});p.on('pageerror',e=>errs.push(w+' PAGEERR '+e.message));
 await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
 await p.addInitScript(()=>{window.__qsorDrw={'*':true};if(!localStorage.getItem('qsor-p4'))localStorage.setItem('qsor-p4',JSON.stringify({cur:'m4',L:'tr',won:{m1:1,m2:1,m3:1},save:{},pick:{r:'ic705',a:'cpvu8'}}))});await p.goto('http://qso.test/');await p.waitForTimeout(300);
 const tap=async s=>{await p.locator(s).first().evaluate(e=>e.scrollIntoView({block:'center'}));const bb=await p.locator(s).first().boundingBox();await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(60)};
 await tap('[data-drag="item:pc"]');await tap('[data-tgt="slot:pc"]');const v=await p.$('button[data-v="both"]');if(v)await v.click();await p.waitForTimeout(200);
 const r=await p.evaluate(()=>{const g=[...document.querySelectorAll('g[data-drag^="dev:"]')].filter(e=>e.querySelectorAll(':scope>rect[rx="7"]').length);
  const box=g.map(e=>({k:e.dataset.drag.slice(4),rs:[...e.querySelectorAll(':scope>rect[rx="7"]')].map(x=>x.getBoundingClientRect())}));const bad=[];
  for(let i=0;i<box.length;i++)for(let j=i+1;j<box.length;j++)for(const a of box[i].rs)for(const c of box[j].rs)if(a.left<c.right-1&&c.left<a.right-1&&a.top<c.bottom-1&&c.top<a.bottom-1)bad.push(box[i].k+'×'+box[j].k);
  const pcH=(box.find(x=>x.k==='pc')||{rs:[]}).rs.map(x=>Math.round(x.height));return{devs:box.map(x=>x.k+':'+x.rs.length).join(' '),bad:[...new Set(bad)],pcH}});
 if(r.bad.length)errs.push(w+' overlap '+r.bad.join(','));if(!r.pcH.length||Math.min(...r.pcH)<30)errs.push(w+' pc face '+r.pcH);
 console.log(w,JSON.stringify(r));await p.close()}
console.log('errs',JSON.stringify(errs));await b.close()})();
