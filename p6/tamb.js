// Ambient band (v42): after power-on a quiet endless QSO plays (html[data-amb]); sound key off or Listen on = silent; kind by scenario.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
const p=await b.newPage({viewport:{width:1240,height:900}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>m.type()==='error'&&errs.push('CONSOLE '+m.text()));
await p.setContent('<!doctype html><html><head><meta charset="utf-8"></head><body>'+html+'</body></html>');await p.waitForTimeout(400);
const mid=async s=>p.locator(s).first().evaluate(e=>e.scrollIntoView({block:'center'}));
const ctr=async s=>{const bb=await p.locator(s).first().boundingBox();return [bb.x+bb.width/2,bb.y+bb.height/2]};
const tap=async s=>{await mid(s);const [x,y]=await ctr(s);await p.mouse.click(x,y);await p.waitForTimeout(60)};
const dnd=async(a,t)=>{await mid(a);const [x1,y1]=await ctr(a);const [x2,y2]=await ctr(t);if(y2<0||y2>900){await tap(a);await tap(t);return}await p.mouse.move(x1,y1);await p.mouse.down();await p.mouse.move(x1+20,y1+20,{steps:3});await p.mouse.move(x2,y2,{steps:8});await p.mouse.up();await p.waitForTimeout(80)};
const hold=async(s,ms)=>{await mid(s);const [x,y]=await ctr(s);await p.mouse.move(x,y);await p.mouse.down();await p.waitForTimeout(ms);await p.mouse.up();await p.waitForTimeout(80)};
const amb=()=>p.evaluate(()=>document.documentElement.dataset.amb);const r={};

r.start=await amb();
await dnd('[data-drag="item:psu25"]','[data-tgt="slot:pw"]');await dnd('[data-drag="item:ft891"]','[data-tgt="slot:r1"]');await dnd('[data-drag="end:cord"]','[data-tgt="sock:wall"]');
await tap('[data-drag="item:ftdc"]');await dnd('[data-drag="end:ftdc.0"]','[data-tgt="sock:ft891.dc"]');await dnd('[data-drag="end:ftdc.1"]','[data-tgt="sock:psu25.pos"]');await dnd('[data-drag="end:ftdc.2"]','[data-tgt="sock:psu25.neg"]');
await tap('[data-act="psuSw"]');r.psuOnly=await amb();await tap('button[data-v="front"]');await hold('[data-act="pwr:ft891"]',1200);await p.waitForTimeout(300);r.radioOn=await amb();
await tap('#snd');r.sndOff=await amb();await tap('#snd');r.sndOn=await amb();
r.kinds=await p.evaluate(()=>typeof ambKind==='function'?[ambKind(true,'voice',true,false),ambKind(true,'ft8',true,true),ambKind(true,'voice',false,false),ambKind(true,'crackle',true,false),ambKind(false,'voice',true,false)]:'n/a');
const want={start:'off',psuOnly:'off',radioOn:'cw-w',sndOff:'off',sndOn:'cw-w'};for(const k in want)if(r[k]!==want[k])errs.push(k+' '+r[k]);
if(Array.isArray(r.kinds)&&r.kinds.join()!=='cw,ft8,fm,cw-x,off')errs.push('kinds '+r.kinds);
await p.waitForTimeout(6000);// let a few calls play: no errors while it loops
console.log('amb',JSON.stringify(r));console.log(errs.length?'errs '+errs.length+' '+JSON.stringify(errs):'errs []');await b.close()})();
