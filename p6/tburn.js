// v46: TA3HX's case in mission 12. T adapter → IC-705 TX burns the IC-7300 → swap the T for the CX-210A and
// TX with the IC-705: the mission must NOT be won while the burnt IC-7300 is on the bench. After the burnt radio is
// swapped for a new one and both TX through the switch, it is won. Drawer icons of the T and the switch are not the meter's.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');const errs=[];
const p=await b.newPage({viewport:{width:1240,height:1000}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"></head><body>'+html+'</body></html>'}));
await p.addInitScript(()=>{window.__qsorDrw={'*':true};if(!localStorage.getItem('qsor-p4'))localStorage.setItem('qsor-p4',JSON.stringify({cur:'m12',L:'tr',won:{m1:1,m2:1,m3:1,m4:1,m5:1,m6:1,m7:1},save:{},pick:{r:'ic705',a:'cpvu8'}}))});
await p.goto('http://qso.test/');await p.waitForTimeout(300);
const mid=s=>p.locator(s).first().evaluate(e=>e.scrollIntoView({block:'center'}));const ctr=async s=>{const bb=await p.locator(s).first().boundingBox();return[bb.x+bb.width/2,bb.y+bb.height/2]};
const tap=async s=>{await mid(s);const[x,y]=await ctr(s);await p.mouse.click(x,y);await p.waitForTimeout(80)};
const hold=async(s,ms)=>{await mid(s);const[x,y]=await ctr(s);await p.mouse.move(x,y);await p.mouse.down();await p.waitForTimeout(ms);await p.mouse.up();await p.waitForTimeout(100)};
const msg=()=>p.evaluate(()=>document.getElementById('msg').textContent.slice(0,150));
const st=()=>p.evaluate(()=>[...document.querySelectorAll('#tasks li')].map(l=>l.className[0]||'-').join(''));
const won=()=>p.evaluate(()=>/win|tebrik|kazand/i.test(document.getElementById('msg').className+' '+document.getElementById('msg').textContent)||!!document.querySelector('.wincard,#win:not([hidden])'));
const icon=k=>p.evaluate(k=>{const e=document.querySelector(`.item[data-drag="item:${k}"] svg, .item svg`);const it=[...document.querySelectorAll('.drw[data-dw=misc] .item')].find(x=>x.textContent.includes(k));return it?it.querySelector('svg').innerHTML.length+':'+/c9d8a8/.test(it.querySelector('svg').innerHTML):'none'},k);
const link=async(c,A,B)=>{await tap(`[data-drag="item:${c}"]`).catch(()=>{});await tap(`[data-drag="end:${c}.0"]`);await tap(`[data-tgt="sock:${A}"]`);const m0=await msg();await tap(`[data-drag="end:${c}.1"]`);await tap(`[data-tgt="sock:${B}"]`);return m0+' | '+await msg()};
const r={};
r.iconT=await icon('T adapter');r.iconX=await icon('CX-210A');if(/true$/.test(r.iconT)||/true$/.test(r.iconX))errs.push('meter-like icon '+r.iconT+' '+r.iconX);
await tap('[data-drag="item:cpvu8"]');await tap('[data-tgt="slot:ant"]');
await tap('[data-drag="item:tee"]');await tap('[data-tgt="slot:acc"]');
const tsock=await p.evaluate(()=>[...document.querySelectorAll('[data-tgt^="sock:tee."]')].map(e=>e.dataset.tgt.slice(9)));r.tsock=tsock.join(',');
const [tc,t1,t2]=[tsock.find(x=>/com|ant|c/.test(x))||tsock[0],...tsock.filter(x=>!/com|ant/.test(x))];
r.l1=await link('jbp','ic705.ant','tee.'+t1);r.l2=await link('jpp2','ic7300.ant','tee.'+t2);r.l3=await link('feed','cpvu8.feed','tee.'+tc);
const fb=await p.$('button[data-v="front"]');if(fb)await fb.click();await p.waitForTimeout(100);
await tap('[data-act="tx:ic705"]');r.tx1=await msg();await tap('[data-act="tx:ic705"]');
const fb2=await p.$('button[data-v="both"]');if(fb2)await fb2.click();await p.waitForTimeout(100);
// swap the T for the switch: cables first fall to the tray when the T goes back to the drawer
await tap('[data-drag="dev:tee"]');await tap('#t-dr');r.rmT=await msg();
await tap('[data-drag="item:cx"]');await tap('[data-tgt="slot:acc"]');r.cx=await msg();
r.l4=await link('jbp','ic705.ant','cx.p1');r.l5=await link('jpp2','ic7300.ant','cx.p2');r.l6=await link('feed','cpvu8.feed','cx.com');
if(fb)await (await p.$('button[data-v="front"]')).click();await p.waitForTimeout(100);
for(let i=0;i<3;i++){await tap('[data-act="tx:ic705"]');const m=await msg();if(!/anahtar|seçili|konum/i.test(m))break;await tap('[data-act="swsel"]').catch(()=>{})}
r.tx2=await msg();r.steps1=await st();r.won1=await won();if(r.won1)errs.push('won with a burnt radio');
console.log('burn',JSON.stringify(r,null,0));console.log('errs',JSON.stringify(errs));await b.close()})();
