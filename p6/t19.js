const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');const b=await chromium.launch();const p=await b.newPage({viewport:{width:860,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
await p.goto('http://qso.test/');await p.waitForTimeout(300);
const msg=()=>p.textContent('#msg');
const tap=async s=>{await p.locator(s).first().evaluate(e=>e.scrollIntoView({block:'center'}));const bb=await p.locator(s).first().boundingBox();await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(80)};
const dnd=async(a,t)=>{await p.locator(a).first().evaluate(e=>e.scrollIntoView({block:'center'}));const A=await p.locator(a).first().boundingBox();const T=await p.locator(t).first().boundingBox();if(T.y<0||T.y>880){await tap(a);await tap(t);return}await p.mouse.move(A.x+A.width/2,A.y+A.height/2);await p.mouse.down();await p.mouse.move(A.x+A.width/2+20,A.y+A.height/2+20,{steps:3});await p.mouse.move(T.x+T.width/2,T.y+T.height/2,{steps:8});await p.mouse.up();await p.waitForTimeout(80)};
// mission 1 style, IC-705, 10A
await dnd('[data-drag="item:psu10"]','[data-tgt="slot:pw"]');await tap('[data-drag="item:ic705"]');await tap('[data-tgt="slot:r1"]');await dnd('[data-drag="end:cord"]','[data-tgt="sock:wall"]');
await tap('[data-drag="item:opc"]');await dnd('[data-drag="end:opc.0"]','[data-tgt="sock:ic705.dc"]');await dnd('[data-drag="end:opc.1"]','[data-tgt="sock:psu10.neg"]');await dnd('[data-drag="end:opc.2"]','[data-tgt="sock:psu10.pos"]');
await tap('[data-act="psuSw"]');console.log('after psu',await msg());
await tap('button[data-v="both"]');
await tap('[data-act="pwr:ic705"]');console.log('both press',await msg());
await p.waitForTimeout(300);console.log('on?',await p.evaluate(()=>document.querySelector('#msg').textContent));
await tap('button[data-v="front"]');await tap('[data-act="pwr:ic705"]');console.log('front press',await msg());
console.log('rev blocked',/Kutuplar ters/.test(await msg()));
// fix the polarity: swap the two ends back, the tag and the radio start must work
await dnd('[data-drag="end:opc.1"]','[data-tgt="sock:psu10.pos"]');await dnd('[data-drag="end:opc.2"]','[data-tgt="sock:psu10.neg"]');await tap('[data-act="pwr:ic705"]');console.log('after fix radio on',/açıldı|açık/.test(await msg()));
console.log('errs',errs);await b.close()})();
