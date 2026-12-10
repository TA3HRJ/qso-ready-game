const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
for(const [w,tag] of [[1240,'d'],[390,'m']]){
 const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('PAGEERR',e.message)});
 await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
 await p.goto('http://qso.test/');
 const msg=async()=>p.evaluate(()=>[document.getElementById('msg').textContent.slice(0,190),[...document.querySelectorAll('#tasks li')].map(l=>l.className[0]||'-').join('')]);
 const ctr=async sel=>{const bb=await p.locator(sel).first().boundingBox();if(!bb)throw new Error('no box '+sel);return [bb.x+bb.width/2,bb.y+bb.height/2]};
 const mid=async s=>p.locator(s).first().evaluate(e=>e.scrollIntoView({block:'center'}));
 const tap=async s=>{await mid(s);const [x,y]=await ctr(s);await p.mouse.click(x,y);await p.waitForTimeout(60)};
 const dnd=async(a,bs)=>{await mid(a);const [x1,y1]=await ctr(a);const [x2,y2]=await ctr(bs);if(y2<0||y2>900){await tap(a);await tap(bs);return}await p.mouse.move(x1,y1);await p.mouse.down();await p.mouse.move(x1+20,y1+20,{steps:3});await p.mouse.move(x2,y2,{steps:8});await p.mouse.up();await p.waitForTimeout(80)};
 const L=async k=>console.log(tag,k.padEnd(12),JSON.stringify(await msg()));
 await p.$eval('#mbar button[data-m="m10"]',b=>b.click());await p.waitForTimeout(300);await L('start');
 await tap('[data-drag="item:cpvu8"]');await tap('[data-tgt="slot:ant"]');await tap('[data-drag="item:gp9"]');await tap('[data-tgt="slot:ant2"]');await tap('[data-drag="item:mx62"]');await tap('[data-tgt="slot:acc"]');await L('placed');
 await tap('[data-drag="item:jbp"]');await dnd('[data-drag="end:jbp.0"]','[data-tgt="sock:ic705.ant"]');await dnd('[data-drag="end:jbp.1"]','[data-tgt="sock:mx62.ant"]');await L('radio-ant');
 // wrong first: the VHF antenna on the HF socket
 await tap('[data-drag="item:feed"]');await dnd('[data-drag="end:feed.0"]','[data-tgt="sock:gp9.feed"]');await dnd('[data-drag="end:feed.1"]','[data-tgt="sock:mx62.low"]');
 await tap('[data-drag="item:feed2"]');await dnd('[data-drag="end:feed2.0"]','[data-tgt="sock:cpvu8.feed"]');await dnd('[data-drag="end:feed2.1"]','[data-tgt="sock:mx62.high"]');await L('swapped');
 await tap('[data-act="tx:ic705"]');await L('tx swapped');await tap('[data-act="tx:ic705"]');
 // fix: move the cables' antenna ends
 await dnd('[data-drag="end:feed.0"]','[data-tgt="tray"]');await dnd('[data-drag="end:feed2.0"]','[data-tgt="tray"]');await dnd('[data-drag="end:feed.0"]','[data-tgt="sock:cpvu8.feed"]');await dnd('[data-drag="end:feed2.0"]','[data-tgt="sock:gp9.feed"]');await L('fixed');
 await tap('[data-act="tx:ic705"]');await L('tx HF');await tap('[data-act="tx:ic705"]');
 await tap('button[data-bd="2m"]');await tap('[data-act="tx:ic705"]');await L('tx 2m');
 await tap('[data-act="tx:ic705"]');await tap('button[data-bd="70cm"]');await tap('[data-act="tx:ic705"]');await L('tx 70cm');
 await p.screenshot({path:`s26_${tag}.png`,fullPage:true});
 console.log(tag,'errs',errs,'sw',await p.evaluate(()=>document.documentElement.scrollWidth));await p.close()}
await b.close()})();
