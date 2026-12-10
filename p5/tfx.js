const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
for(const [W,dark,lang] of [[1240,false,'tr'],[390,true,'en']]){const p=await b.newPage({viewport:{width:W,height:900},colorScheme:dark?'dark':'light'});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>localStorage.setItem('qsor-p4',JSON.stringify({cur:'m1',L:'tr',won:{},save:{}})));
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
await p.goto('http://qso.test/');if(lang==='en')await p.click('#lang button[data-l="en"]');await p.$eval('#mbar button[data-m="m5"]',b=>b.click());await p.waitForTimeout(250);
const cnt=s=>p.evaluate(s=>document.querySelectorAll(s).length,s);const res={};
// hold ring on the IC-705 power key
await p.click('button[data-v="front"]');const k=p.locator('[data-act="pwr:ic705"]').first();await k.scrollIntoViewIfNeeded();const bb=await k.boundingBox();
await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.down();await p.waitForTimeout(350);res.ringDuring=await p.evaluate(()=>!document.getElementById('hring').hidden);await p.mouse.up();await p.waitForTimeout(80);res.ringAfter=await p.evaluate(()=>!document.getElementById('hring').hidden);
// flash: tap the device body
const dv=p.locator('[data-drag="dev:ic705"]').first();const db=await dv.boundingBox();await p.mouse.click(db.x+db.width*0.5,db.y+db.height*0.8);await p.waitForTimeout(200);res.flash=await cnt('#scene .flash');
// bad shake: WSJT Test CAT with no HRD
await p.evaluate(()=>{});await p.click('[data-pc="tab:wsjt"]');await p.selectOption('select[data-pcs="rig"]','Ham Radio Deluxe');await p.click('[data-pc="cat"]');await p.waitForTimeout(100);res.shake=await cnt('.msg.shake');
// run to the win and look for confetti + pop
const tap=async s=>{await p.locator(s).first().scrollIntoViewIfNeeded();await p.locator(s).first().click();await p.waitForTimeout(60)};
const com=await p.evaluate(()=>JSON.parse(localStorage.getItem('qsor-p4')).save.m5.pc.port);
await p.click('[data-pc="tab:prg"]');await p.selectOption('select[data-pcs="hrd.port"]',com);await p.selectOption('select[data-pcs="hrd.baud"]','19200');await tap('[data-pc="hrd:on"]');res.pop=await cnt('#tasks li.pop');
await tap('[data-pc="tab:wsjt"]');await tap('[data-pc="cat"]');await tap('[data-pc="tab:prg"]');await p.selectOption('select[data-pcs="dm"]','hrd');await tap('[data-pc="dm:test"]');await p.selectOption('select[data-pcs="js"]','hrd');await tap('[data-pc="js:test"]');await tap('[data-pc="tab:wsjt"]');await tap('[data-pc="tune"]');await p.waitForTimeout(100);
res.confetti=await cnt('.fxc');res.cele=await cnt('.msg.cele');
await p.click('button[data-v="front"]');const mt=async s=>{const l=p.locator(s).first();await l.evaluate(e=>e.scrollIntoView({block:'center'}));const q=await l.boundingBox();await p.mouse.click(q.x+q.width/2,q.y+q.height/2);await p.waitForTimeout(80)};await mt('[data-drag="end:feed.1"]');await mt('[data-tgt="tray"]');await mt('[data-drag="end:feed.1"]');await mt('[data-tgt="sock:cpvu8.feed"]');res.plug=await cnt('.fxp');
res.sndBtn=await p.evaluate(()=>document.getElementById('snd').textContent);await tap('#snd');res.sndOff=await p.evaluate(()=>[document.getElementById('snd').textContent,localStorage.getItem('qsor-snd')]);
console.log(lang,JSON.stringify(res),'errs',errs,'sw',await p.evaluate(()=>document.documentElement.scrollWidth));await p.close()}await b.close()})();
