const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
for(const [w,tag] of [[1240,'d'],[390,'m']]){
 const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('PAGEERR',e.message,(e.stack||'').split('\n').slice(1,4).join('|'))});
 await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
 await p.goto('http://qso.test/');
 const msg=async()=>p.evaluate(()=>[document.getElementById('msg').textContent.slice(0,190),[...document.querySelectorAll('#tasks li')].map(l=>l.className[0]||'-').join('')]);
 const ctr=async sel=>{const bb=await p.locator(sel).first().boundingBox();if(!bb)throw new Error('no box '+sel);return [bb.x+bb.width/2,bb.y+bb.height/2]};
 const mid=async s=>p.locator(s).first().evaluate(e=>e.scrollIntoView({block:'center'}));
 const tap=async s=>{await mid(s);const [x,y]=await ctr(s);await p.mouse.click(x,y);await p.waitForTimeout(60)};
 const dnd=async(a,bs)=>{await mid(a);const [x1,y1]=await ctr(a);const [x2,y2]=await ctr(bs);if(y2<0||y2>900){await tap(a);await tap(bs);return}await p.mouse.move(x1,y1);await p.mouse.down();await p.mouse.move(x1+20,y1+20,{steps:3});await p.mouse.move(x2,y2,{steps:8});await p.mouse.up();await p.waitForTimeout(80)};
 const L=async k=>console.log(tag,k.padEnd(12),JSON.stringify(await msg()));

 const hold=async(s,ms)=>{await mid(s);const [x,y]=await ctr(s);await p.mouse.move(x,y);await p.mouse.down();await p.waitForTimeout(ms);await p.mouse.up();await p.waitForTimeout(80)};

 await p.$eval('#mbar button[data-m="sb"]',b=>b.click());await p.waitForTimeout(300);
 await tap('[data-drag="item:psu25"]');await tap('[data-tgt="slot:pw"]');await tap('[data-drag="item:mk2"]');await tap('[data-tgt="slot:r1"]');await L('placed');
 await dnd('[data-drag="end:cord"]','[data-tgt="sock:wall"]');
 await dnd('[data-drag="end:dcmk2.0"]','[data-tgt="sock:mk2.dc"]');await dnd('[data-drag="end:dcmk2.1"]','[data-tgt="sock:psu25.pos"]');await dnd('[data-drag="end:dcmk2.2"]','[data-tgt="sock:psu25.neg"]');
 await tap('[data-act="psuSw"]');await L('wired');
 await tap('[data-act="pwr:mk2"]');await L('power on');
 await tap('[data-drag="item:cpvu8"]');await tap('[data-tgt="slot:ant"]');await tap('[data-drag="item:feed"]');await dnd('[data-drag="end:feed.0"]','[data-tgt="sock:cpvu8.feed"]');await dnd('[data-drag="end:feed.1"]','[data-tgt="sock:mk2.ant"]');
 await tap('[data-act="tx:mk2"]');await L('tx on 20m');
 await tap('[data-drag="item:pc"]');await tap('[data-tgt="slot:pc"]');await tap('[data-drag="item:uc"]');await dnd('[data-drag="end:uc.0"]','[data-tgt="sock:mk2.usb"]');await L('usb-c to radio');await dnd('[data-drag="end:uc.1"]','[data-tgt="sock:pc.usb1"]');await L('usb-a to pc');
 await p.locator('#scene').screenshot({path:`s35_${tag}.png`});
 console.log(tag,'errs',errs);
 await p.close()}
await b.close()})();