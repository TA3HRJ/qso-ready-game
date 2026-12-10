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
 const dead=async()=>p.evaluate(()=>[...document.querySelectorAll('[data-ar]')].map(x=>x.textContent).join(','));
 // A: plain T -> burns the other radio
 await p.$eval('#mbar button[data-m="m12"]',b=>b.click());await p.waitForTimeout(300);
 await tap('[data-drag="item:cpvu8"]');await tap('[data-tgt="slot:ant"]');await tap('[data-drag="item:tee"]');await tap('[data-tgt="slot:acc"]');
 await tap('[data-drag="item:jbp"]');await dnd('[data-drag="end:jbp.0"]','[data-tgt="sock:ic705.ant"]');await dnd('[data-drag="end:jbp.1"]','[data-tgt="sock:tee.p1"]');
 await tap('[data-drag="item:jpp2"]');await dnd('[data-drag="end:jpp2.0"]','[data-tgt="sock:ic7300.ant"]');await dnd('[data-drag="end:jpp2.1"]','[data-tgt="sock:tee.p2"]');
 await tap('[data-drag="item:feed"]');await dnd('[data-drag="end:feed.0"]','[data-tgt="sock:cpvu8.feed"]');await dnd('[data-drag="end:feed.1"]','[data-tgt="sock:tee.com"]');await L('T wired');
 await tap('[data-act="tx:ic705"]');await L('tx 705 via T');console.log(tag,'chips',await dead());
 await p.locator('#scene').screenshot({path:`s33_${tag}.png`});
 await tap('[data-act="pwr:ic7300"]');await L('power dead 7300');
 // B: coax switch -> safe
 await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(300);await p.$eval('#mbar button[data-m="m1"]',b=>b.click());await p.$eval('#mbar button[data-m="m12"]',b=>b.click());await p.waitForTimeout(300);
 await tap('[data-drag="item:cpvu8"]');await tap('[data-tgt="slot:ant"]');await tap('[data-drag="item:cx"]');await tap('[data-tgt="slot:acc"]');
 await tap('[data-drag="item:jbp"]');await dnd('[data-drag="end:jbp.0"]','[data-tgt="sock:ic705.ant"]');await dnd('[data-drag="end:jbp.1"]','[data-tgt="sock:cx.p1"]');
 await tap('[data-drag="item:jpp2"]');await dnd('[data-drag="end:jpp2.0"]','[data-tgt="sock:ic7300.ant"]');await dnd('[data-drag="end:jpp2.1"]','[data-tgt="sock:cx.p2"]');
 await tap('[data-drag="item:feed"]');await dnd('[data-drag="end:feed.0"]','[data-tgt="sock:cpvu8.feed"]');await dnd('[data-drag="end:feed.1"]','[data-tgt="sock:cx.com"]');
 await tap('[data-act="tx:ic705"]');await L('switch tx 705');console.log(tag,'chips',await dead());
 await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(300);
 await p.$eval('#mbar button[data-m="sb"]',b=>b.click());await p.waitForTimeout(300);await tap('[data-act="add:r2"]');await L('start');
 await tap('[data-drag="item:psu25"]');await tap('[data-tgt="slot:pw"]');await tap('[data-drag="item:ic705"]');await tap('[data-tgt="slot:r1"]');await tap('[data-drag="item:ic7300"]');await tap('[data-tgt="slot:r2"]');await L('placed');
 await dnd('[data-drag="end:cord"]','[data-tgt="sock:wall"]');
 await dnd('[data-drag="end:opc.0"]','[data-tgt="sock:ic705.dc"]');await dnd('[data-drag="end:opc.1"]','[data-tgt="sock:psu25.pos"]');await dnd('[data-drag="end:opc.2"]','[data-tgt="sock:psu25.neg"]');
 await dnd('[data-drag="end:dc7300.0"]','[data-tgt="sock:ic7300.dc"]');await dnd('[data-drag="end:dc7300.1"]','[data-tgt="sock:psu25.pos"]');await dnd('[data-drag="end:dc7300.2"]','[data-tgt="sock:psu25.neg"]');
 await tap('[data-act="psuSw"]');await L('wired');
 await tap('[data-act="pwr:ic705"]');await hold('[data-act="pwr:ic7300"]',1200);await L('both on');
 await tap('[data-drag="item:mx62"]');await tap('[data-tgt="slot:acc"]');
 await tap('[data-drag="item:jbp"]');await dnd('[data-drag="end:jbp.0"]','[data-tgt="sock:ic705.ant"]');await dnd('[data-drag="end:jbp.1"]','[data-tgt="sock:mx62.high"]');
 await tap('[data-drag="item:jpp2"]');await dnd('[data-drag="end:jpp2.0"]','[data-tgt="sock:ic7300.ant"]');await dnd('[data-drag="end:jpp2.1"]','[data-tgt="sock:mx62.low"]');
 await tap('[data-drag="item:cpvu8"]');await tap('[data-tgt="slot:ant"]');await tap('[data-drag="item:feed"]');await dnd('[data-drag="end:feed.0"]','[data-tgt="sock:cpvu8.feed"]');await dnd('[data-drag="end:feed.1"]','[data-tgt="sock:mx62.ant"]');
 await tap('[data-ar="ic7300"]');await tap('[data-act="tx:ic7300"]');await L('duplexer tx 7300');console.log(tag,'chips duplexer',await dead());
 console.log(tag,'errs',errs);
 await p.close()}
await b.close()})();