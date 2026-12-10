const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
const run=async(w,sch,tag,lang,flow)=>{const p=await b.newPage({viewport:{width:w,height:900},colorScheme:sch});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.setContent('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>');await p.waitForTimeout(400);
 if(lang)await p.click('#lang button[data-l="en"]');
 const msg=async()=>p.evaluate(()=>[document.getElementById('msg').textContent.slice(0,170),[...document.querySelectorAll('#tasks li')].map(l=>l.className[0]||'-').join('')]);
 const ctr=async sel=>{const bb=await p.locator(sel).first().boundingBox();if(!bb)throw new Error('no box '+sel);return [bb.x+bb.width/2,bb.y+bb.height/2]};
 const mid=async s=>p.locator(s).first().evaluate(e=>e.scrollIntoView({block:'center'}));
 const tap=async s=>{if(/focus/.test(s)&&!(await p.locator(s).first().isVisible()))return;await mid(s);const [x,y]=await ctr(s);await p.mouse.click(x,y);await p.waitForTimeout(60)};
 const dnd=async(a,bsel)=>{await mid(a);const [x1,y1]=await ctr(a);const [x2,y2]=await ctr(bsel);if(y2<0||y2>900){await tap(a);await tap(bsel);return}await p.mouse.move(x1,y1);await p.mouse.down();await p.mouse.move(x1+20,y1+20,{steps:3});await p.mouse.move(x2,y2,{steps:8});await p.mouse.up();await p.waitForTimeout(80)};
 const hold=async(s,ms)=>{await mid(s);const [x,y]=await ctr(s);await p.mouse.move(x,y);await p.mouse.down();await p.waitForTimeout(ms);await p.mouse.up();await p.waitForTimeout(80)};
 const view=async v=>tap(`button[data-v="${v}"]`);
 const pick=async(k,v)=>{await p.selectOption(`select[data-pcs="${k}"]`,v);await p.waitForTimeout(60)};
 const L=async(k)=>console.log(tag,k.padEnd(14),JSON.stringify(await msg()));
 const shot=async n=>p.screenshot({path:tag+n+'.png',fullPage:true});
 const panel=async()=>console.log(tag,'panel',JSON.stringify((await p.evaluate(()=>document.getElementById('pcbody').innerText)).replace(/\n+/g,' | ').slice(0,400)));
 await flow({p,tap,dnd,hold,view,pick,L,shot,panel});
 console.log(tag,'errs',errs,'sw',await p.evaluate(()=>document.documentElement.scrollWidth));await p.close()};

// desktop: default bench (IC-705 + 10 A) straight into mission 4
await run(1240,'light','d',0,async({p,tap,dnd,hold,view,pick,L,shot,panel})=>{
 await tap('#mbar button[data-m="m4"]');await L('m4 start');await shot(1);
 await dnd('[data-drag="item:pc"]','[data-tgt="slot:pc"]');await L('pc');
 await tap('[data-drag="item:umc"]');await dnd('[data-drag="end:umc.0"]','[data-tgt="sock:ic705.usb"]');await tap('[data-act="focus:pc"]');await dnd('[data-drag="end:umc.1"]','[data-tgt="sock:pc.usb1"]');await L('charge cable');await panel();
 await dnd('[data-drag="end:umc.1"]','#drawerCard');await tap('[data-drag="item:umb"]');await tap('[data-act="focus:pc"]');await dnd('[data-drag="end:umb.1"]','[data-tgt="sock:pc.usb1"]');
 await tap('[data-act="focus:ic705"]');await dnd('[data-drag="end:umb.0"]','[data-tgt="sock:ic705.usb"]');await L('data cable');await panel();await shot(2);
 await tap('[data-pc="drv:1"]');await L('yaesu drv');await tap('[data-pc="drv:0"]');await L('icom drv');await panel();
 await tap('[data-pc="tab:wsjt"]');await pick('rig','Yaesu FT-891');await pick('port','COM4');await pick('baud','9600');await tap('[data-pc="cat"]');await L('cat portB');
 await pick('port','COM3');await tap('[data-pc="cat"]');await L('cat rig');await pick('rig','Icom IC-705');await tap('[data-pc="cat"]');await L('cat ok');
 await pick('ain','rtk');await L('ain rtk');await pick('ain','ic705');await L('ain codec');
 await tap('[data-pc="tune"]');await L('tune noOut');await pick('aout','ic705');await tap('[data-pc="tune"]');await L('tune noPtt');
 await tap('[data-pc="ptt:RTS"]');await pick('pport','COM4');await tap('[data-pc="tune"]');await L('tune rts B');
 await tap('[data-pc="tab:menu"]');await pick('m:usb_send','USB (B) RTS');await L('menu set');await tap('[data-pc="tab:wsjt"]');await tap('[data-pc="tune"]');await L('tune ok');await shot(3);
 await view('front');await shot(4);await tap('[data-pc="tune"]');await L('tune off');
});
// phone: FT-891 + 25 A from mission 1, then mission 4 with the Digirig
await run(390,'dark','m',1,async({p,tap,dnd,hold,view,pick,L,shot,panel})=>{
 await dnd('[data-drag="item:psu25"]','[data-tgt="slot:pw"]');await tap('[data-drag="item:ft891"]');await tap('[data-tgt="slot:r1"]');await dnd('[data-drag="end:cord"]','[data-tgt="sock:wall"]');
 await tap('[data-drag="item:ftdc"]');await dnd('[data-drag="end:ftdc.0"]','[data-tgt="sock:ft891.dc"]');await dnd('[data-drag="end:ftdc.1"]','[data-tgt="sock:psu25.pos"]');await dnd('[data-drag="end:ftdc.2"]','[data-tgt="sock:psu25.neg"]');
 await tap('[data-act="psuSw"]');await view('front');await hold('[data-act="pwr:ft891"]',1200);await L('m1 win');
 await tap('#mbar button[data-m="m4"]');await L('m4 start');await shot(1);
 await tap('[data-drag="item:pc"]');await tap('[data-tgt="slot:pc"]');await tap('[data-drag="item:ub"]');
 await dnd('[data-drag="end:ub.0"]','[data-tgt="sock:ft891.usb"]');await tap('[data-act="focus:pc"]');await dnd('[data-drag="end:ub.1"]','[data-tgt="sock:pc.usb1"]');await L('usb');await panel();
 await tap('[data-pc="drv:2"]');await L('silabs drv');await panel();
 await tap('[data-pc="tab:wsjt"]');await pick('rig','Yaesu FT-891');await pick('port','COM5');await pick('baud','38400');await tap('[data-pc="cat"]');await L('cat baud');
 await pick('baud','4800');await tap('[data-pc="cat"]');await L('cat ok');await pick('ain','rtk');await L('ain rtk');await shot(2);
 await tap('[data-drag="item:dgr"]');await tap('[data-tgt="slot:ifc"]');await tap('[data-drag="item:uc"]');await tap('[data-act="focus:dgr"]');
 await dnd('[data-drag="end:uc.0"]','[data-tgt="sock:dgr.usb"]');await tap('[data-act="focus:pc"]');await dnd('[data-drag="end:uc.1"]','[data-tgt="sock:pc.usb2"]');
 await tap('[data-drag="item:dr891"]');await tap('[data-act="focus:dgr"]');await dnd('[data-drag="end:dr891.0"]','[data-tgt="sock:dgr.cat"]');await tap('[data-act="focus:ft891"]');await dnd('[data-drag="end:dr891.1"]','[data-tgt="sock:ft891.data"]');await L('dr891 wrong jack');
 await pick('ain','dgr');await L('ain dgr wrong');await shot(3);
 await tap('[data-act="focus:dgr"]');await dnd('[data-drag="end:dr891.0"]','[data-tgt="sock:dgr.audio"]');await L('dr891 audio');
 await pick('aout','dgr');await tap('[data-pc="ptt:RTS"]');await pick('pport','COM7');
 await tap('[data-pc="tab:menu"]');await pick('m:data_in','MIC');await tap('[data-pc="tab:wsjt"]');await tap('[data-pc="tune"]');await L('tune mic');await tap('[data-pc="tune"]');
 await tap('[data-pc="tab:menu"]');await pick('m:data_in','REAR');await tap('[data-pc="tab:wsjt"]');await tap('[data-pc="tune"]');await L('tune ok');await view('front');await shot(4);
});
await b.close()})();
