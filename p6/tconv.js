// v43: mission 3 with IC-705 + SW-102HF + AH-705 (TA3HX's bench): the chain radio → meter → tuner → antenna can be closed
// only with an adapter; the adapter drawer must be there and the chain must carry RF. Also IC-7300 with two PL-PL jumpers.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
const run=async(w,tag,radio,j1,adp,j2,asock)=>{const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
 await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
 await p.addInitScript(()=>{window.__qsorDrw={'*':true}});await p.addInitScript(([r])=>{if(!localStorage.getItem('qsor-p4'))localStorage.setItem('qsor-p4',JSON.stringify({cur:'m3',L:'tr',won:{m1:1,m2:1},save:{},pick:{r,a:'cpvu8'}}))},[radio]);await p.goto('http://qso.test/');await p.waitForTimeout(300);
 const ctr=async sel=>{const bb=await p.locator(sel).first().boundingBox();if(!bb)throw new Error('no box '+sel);return [bb.x+bb.width/2,bb.y+bb.height/2]};
 const mid=async s=>p.locator(s).first().evaluate(e=>e.scrollIntoView({block:'center'}));
 const tap=async s=>{await mid(s);const [x,y]=await ctr(s);await p.mouse.click(x,y);await p.waitForTimeout(60)};
 const dnd=async(a,t)=>{await tap(a);await tap(t)};
 const msg=()=>p.evaluate(()=>document.getElementById('msg').textContent.slice(0,140));
 const r1=radio;
 await dnd('[data-drag="item:cpvu8"]','[data-tgt="slot:ant"]');await dnd('[data-drag="item:sw102hf"]','[data-tgt="slot:acc"]');await dnd('[data-drag="item:ah705"]','[data-tgt="slot:tun"]');
 const adpN=await p.evaluate(()=>document.querySelectorAll('.drw[data-dw=adp] .item').length);
 const link=async(c,A,B)=>{await tap(`[data-drag="item:${c}"]`);await dnd(`[data-drag="end:${c}.0"]`,`[data-tgt="sock:${A}"]`);const m0=await msg();await dnd(`[data-drag="end:${c}.1"]`,`[data-tgt="sock:${B}"]`);return m0+' | '+(await msg())};
 const socks=await p.evaluate(r=>[...document.querySelectorAll('[data-tgt^="sock:'+r+'."]')].map(e=>e.dataset.tgt.split('.').pop()),r1);const ant=socks.find(x=>/ant/i.test(x));
 const out={r1,adpN,socks:socks.join(',')};
 out.a=await link(j1,`${r1}.${ant||'ant'}`,'sw102hf.tx').catch(e=>'ERR '+e.message);
 if(adp){await tap(`[data-drag="item:${adp}"]`);await tap(`[data-tgt="sock:${asock}"]`);out.adp=await msg()}
 out.b=await link(j2,'sw102hf.ant','ah705.trx').catch(e=>'ERR '+e.message);
 out.c=await link('feed','ah705.ant','cpvu8.feed').catch(e=>'ERR '+e.message);
 out.rf=await p.evaluate(()=>{const E=ev();return{ok:E.rf.ok,tun:!!E.rf.tun,tl:E.rf.tun&&E.rf.tun.linked,ak:E.rf.ak||null}});
 if(!(out.adpN>=9&&out.rf.ok&&out.rf.tl))errs.push('chain '+JSON.stringify(out.rf));console.log(tag,JSON.stringify(out));console.log(tag,'errs',JSON.stringify(errs));await p.close()};
await run(1240,'c705','ic705','jbp','aPB','ahc','sw102hf.ant');
await run(390,'c7300','ic7300','jpp','aSN','jpp2','ah705.trx');
await b.close()})();
