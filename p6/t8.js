const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
const run=async(w,tag,lang,radio)=>{const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('PAGEERR',e.message)});p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
 await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));await p.addInitScript(([r,l])=>{if(!localStorage.getItem('qsor-p4'))localStorage.setItem('qsor-p4',JSON.stringify({cur:'m8',L:l,won:{},save:{},pick:{r,a:'cpvu8'}}))},[radio,lang]);await p.goto('http://qso.test/');await p.waitForTimeout(300);
 const msg=async()=>p.evaluate(()=>[document.getElementById('msg').textContent.slice(0,200),[...document.querySelectorAll('#tasks li')].map(l=>l.className[0]||'-').join('')]);
 const ctr=async sel=>{const bb=await p.locator(sel).first().boundingBox();if(!bb)throw new Error('no box '+sel);return [bb.x+bb.width/2,bb.y+bb.height/2]};
 const mid=async s=>p.locator(s).first().evaluate(e=>e.scrollIntoView({block:'center'}));
 const tap=async s=>{if(/focus/.test(s)&&!(await p.locator(s).first().isVisible()))return;await mid(s);const [x,y]=await ctr(s);await p.mouse.click(x,y);await p.waitForTimeout(60)};
 const dnd=async(a,bsel)=>{await mid(a);const [x1,y1]=await ctr(a);const [x2,y2]=await ctr(bsel);if(y2<0||y2>900){await tap(a);await tap(bsel);return}await p.mouse.move(x1,y1);await p.mouse.down();await p.mouse.move(x1+20,y1+20,{steps:3});await p.mouse.move(x2,y2,{steps:6});await p.mouse.up();await p.waitForTimeout(80)};
 const L=async k=>console.log(tag,k.padEnd(11),JSON.stringify(await msg()));
 const pick=async(sel,v)=>{await mid(sel);await p.selectOption(sel,v);await p.waitForTimeout(60)};
 await L('start');
 await tap('[data-drag="item:router"]');await tap('[data-tgt="slot:acc"]');await L('router');
 // LAN cables
 const lan=radio!=='ic705';
 await tap('[data-drag="item:lan1"]');await tap('#focus [data-f="pc"]');await dnd('[data-drag="end:lan1.0"]','[data-tgt="sock:pc.lan"]');await dnd('[data-drag="end:lan1.1"]','[data-tgt="sock:router.lan1"]');await L('pc lan');
 if(lan){await tap('[data-drag="item:lan2"]');await tap(`#focus [data-f="${radio}"]`);await dnd('[data-drag="end:lan2.0"]',`[data-tgt="sock:${radio}.lan"]`);await dnd('[data-drag="end:lan2.1"]','[data-tgt="sock:router.lan2"]');await L('radio lan')}
 else{await pick('select[data-pcs="net.ws.ic705"]','KOMSU_5G');await tap('button[data-pc="net:join:ic705"]');await L('wrong wifi');await pick('select[data-pcs="net.ws.ic705"]','QSO-Ready');await tap('button[data-pc="net:join:ic705"]');await L('radio wifi')}
 await tap('button[data-v="front"]');
 await pick('select[data-pcs="net.hrd.rig"]','Icom IC-7300');await tap('button[data-pc="net:hrd:on"]');await L('wrong rig');
 await pick('select[data-pcs="net.hrd.rig"]',{label:'Icom '+(radio==='ic705'?'IC-705':'IC-7610')});
 const ip=await p.evaluate(()=>ev().net.dev[ev().net.nr].ip);console.log(tag,'radio ip',ip);
 await pick('select[data-pcs="net.hrd.ip"]','192.168.1.99');await pick('select[data-pcs="net.hrd.port"]','50001');await tap('button[data-pc="net:hrd:on"]');await L('wrong ip');
 await pick('select[data-pcs="net.hrd.ip"]',ip);await tap('button[data-pc="net:hrd:on"]');await L('nc off');
 await tap(`button[data-pc="net:nc:${radio}"]`);await pick('select[data-pcs="net.hrd.port"]','50002');await tap('button[data-pc="net:hrd:on"]');await L('wrong port');
 await pick('select[data-pcs="net.hrd.port"]','50001');await tap('button[data-pc="net:hrd:on"]');await L('hrd up');
 await tap('button[data-pc="net:srv:on"]');await L('no port');await pick('select[data-pcs="net.srv.port"]','7806');await tap('button[data-pc="net:srv:on"]');await tap('button[data-pc="net:test"]');await L('port 7806');
 await pick('select[data-pcs="net.srv.port"]','7805');await tap('button[data-pc="net:srv:on"]');await tap('button[data-pc="net:test"]');await L('remote');
 await p.screenshot({path:tag+'.png'});
 console.log(tag,'errs',errs,'sw',await p.evaluate(()=>document.documentElement.scrollWidth));await p.close()};
await run(1240,'net7610','tr','ic7610');
await run(390,'net705','en','ic705');
await b.close()})();
