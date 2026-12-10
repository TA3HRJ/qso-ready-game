const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
for(const rad of ['ftm300','ic2730','at778']){const p=await b.newPage({viewport:{width:1240,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
 await p.addInitScript(r=>{if(!localStorage.getItem('qsor-p4'))localStorage.setItem('qsor-p4',JSON.stringify({cur:'m3',L:'tr',won:{},save:{},pick:{r,a:'gp9'}}))},rad);await p.goto('http://qso.test/');await p.waitForTimeout(300);
 const msg=async()=>p.evaluate(()=>document.getElementById('msg').textContent.slice(0,150));
 const ctr=async sel=>{const bb=await p.locator(sel).first().boundingBox();return [bb.x+bb.width/2,bb.y+bb.height/2]};
 const mid=async s=>p.locator(s).first().evaluate(e=>e.scrollIntoView({block:'center'}));
 const tap=async s=>{await mid(s);const [x,y]=await ctr(s);await p.mouse.click(x,y);await p.waitForTimeout(60)};
 const dnd=async(a,bsel)=>{await mid(a);const [x1,y1]=await ctr(a);const [x2,y2]=await ctr(bsel);if(y2<0||y2>900){await tap(a);await tap(bsel);return}await p.mouse.move(x1,y1);await p.mouse.down();await p.mouse.move(x1+20,y1+20,{steps:3});await p.mouse.move(x2,y2,{steps:6});await p.mouse.up();await p.waitForTimeout(80)};
 console.log(rad,'start',await msg(),JSON.stringify(await p.evaluate(()=>({r:ev().rf.rk,on:Object.keys(ev().R).filter(k=>ev().R[k].fed)}))));
 await dnd('[data-drag="item:gp9"]','[data-tgt="slot:ant"]');await tap('[data-drag="item:feed"]');await dnd('[data-drag="end:feed.0"]','[data-tgt="sock:gp9.feed"]');
 await tap('button[data-v="sock"]');await dnd('[data-drag="end:feed.1"]',`[data-tgt="sock:${rad}.ant"]`);await tap('button[data-v="front"]');
 await tap(`[data-act="tx:${rad}"]`);console.log(rad,'tx',await msg());
 await p.screenshot({path:'mob_'+rad+'.png'});console.log(rad,'errs',errs);await p.close()}
await b.close()})();
