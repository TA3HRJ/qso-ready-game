const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
for(const [w,tag] of [[390,'m'],[1240,'d']]){
 const p=await b.newPage({viewport:{width:w,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
 await p.goto('http://qso.test/');
 const ctr=async sel=>{const bb=await (w<800?p.locator(sel).last():p.locator(sel).first()).boundingBox();return [bb.x+bb.width/2,bb.y+bb.height/2]};
 const mid=async s=>(w<800?p.locator(s).last():p.locator(s).first()).evaluate(e=>e.scrollIntoView({block:'center'}));
 const tap=async s=>{await mid(s);const [x,y]=await ctr(s);await p.mouse.click(x,y);await p.waitForTimeout(80)};
 const placed=async()=>p.evaluate(()=>!!document.querySelector('[data-drag="dev:ic705"]'));
 const dockVis=async()=>p.evaluate(()=>{const d=document.getElementById('dock');const r=d.getBoundingClientRect();return !d.hidden&&r.width>0});
 await p.$eval('#mbar button[data-m="sb"]',b=>b.click());await p.waitForTimeout(300);
 await tap('[data-drag="item:ic705"]');await tap('[data-tgt="slot:r1"]');
 console.log(tag,'placed',await placed(),'dock hidden at rest',!(await dockVis()));
 // drag the radio: dock appears, drop on it
 await mid('[data-drag="dev:ic705"]');const [x1,y1]=await ctr('[data-drag="dev:ic705"]');
 await p.mouse.move(x1,y1);await p.mouse.down();await p.mouse.move(x1+20,y1+20,{steps:3});
 console.log(tag,'ghost',await p.evaluate(()=>!document.getElementById('ghost').hidden),'dock while dragging',await dockVis(),errs,await p.evaluate(()=>document.getElementById('dock').outerHTML.slice(0,120)));
 const bb=await p.locator('#dock').boundingBox();await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2,{steps:6});
 console.log(tag,'dock hot',await p.evaluate(()=>document.getElementById('dock').classList.contains('hot')));
 await p.mouse.up();await p.waitForTimeout(150);
 console.log(tag,'after drop placed',await placed(),'dock hidden',!(await dockVis()),'msg',await p.evaluate(()=>document.getElementById('msg').textContent.slice(0,60)));
 // tap-select then tap dock
 await tap('[data-drag="item:ic705"]');await tap('[data-tgt="slot:r1"]');
 await tap('[data-drag="dev:ic705"]');console.log(tag,'selected: dock visible',await dockVis());
 await p.locator('#dock').click();await p.waitForTimeout(150);
 console.log(tag,'after dock tap placed',await placed(),'dock hidden',!(await dockVis()));
 console.log(tag,'errs',errs);await p.close()}
await b.close()})();
