const {chromium}=require('playwright');const fs=require('fs');
const DAYS=(process.argv[2]||'2026-12-07,2026-12-08,2026-12-09,2026-12-10,2026-12-11,2026-12-12,2026-12-13,2026-12-14,2026-12-15,2026-12-16').split(',');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');const seen={};
for(const [n,day] of DAYS.entries()){const phone=n===1,W=phone?390:1240;
 const p=await b.newPage({viewport:{width:W,height:900},colorScheme:phone?'dark':'light'});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(d=>{const T=new Date(d+'T10:00:00').getTime(),O=Date;class F extends O{constructor(...a){super(...(a.length?a:[T+(O.now()-performance.timeOrigin-0)*0]))}static now(){return T+performance.now()}}window.Date=F},day);
 await p.addInitScript(()=>{window.__saved=null;window.claude={use:async n=>n==='downloads'?{save:async o=>{const buf=new Uint8Array(await o.data.arrayBuffer());window.__saved={name:o.filename,size:o.data.size,type:o.data.type,hdr:[...buf.slice(0,8)]}}}:null}});
 await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
 await p.goto('http://qso.test/');await p.waitForTimeout(300);if(phone)await p.click('#lang button[data-l="en"]');
 const ctr=async sel=>{const bb=await p.locator(sel).first().boundingBox();if(!bb)throw new Error('no box '+sel);return [bb.x+bb.width/2,bb.y+bb.height/2]};
 const mid=async s=>p.locator(s).first().evaluate(e=>e.scrollIntoView({block:'center'}));
 const tap=async s=>{await mid(s);const [x,y]=await ctr(s);await p.mouse.click(x,y);await p.waitForTimeout(50)};
 const dnd=async(a,bs)=>{await mid(a);const [x1,y1]=await ctr(a);const [x2,y2]=await ctr(bs);if(y2<0||y2>900){await tap(a);await tap(bs);return}await p.mouse.move(x1,y1);await p.mouse.down();await p.mouse.move(x1+20,y1+20,{steps:3});await p.mouse.move(x2,y2,{steps:8});await p.mouse.up();await p.waitForTimeout(70)};
 const hold=async(s,ms)=>{await mid(s);const [x,y]=await ctr(s);await p.mouse.move(x,y);await p.mouse.down();await p.waitForTimeout(ms);await p.mouse.up();await p.waitForTimeout(80)};
 const view=async v=>tap(`button[data-v="${v}"]`);const focus=async k=>{if(await p.locator(`[data-act="focus:${k}"]`).count())await tap(`[data-act="focus:${k}"]`)};
 const tab=async k=>tap(`[data-pc="tab:${k}"]`);const pick=async(k,v)=>{await p.selectOption(`select[data-pcs="${k}"]`,v);await p.waitForTimeout(50)};
 const msg=async()=>p.evaluate(()=>[document.getElementById('msg').textContent.slice(0,140),[...document.querySelectorAll('#tasks li')].map(l=>l.className[0]||'-').join('')]);
 await tap('#mbar button[data-m="gun"]');
 const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('qsor-p4')).save.gun);const F=st.meta.f,rk=st.place.r1,ft=rk==='ft891';F.forEach(f=>seen[f]=(seen[f]||0)+1);
 console.log(day,rk,F.join(','),JSON.stringify(await msg()));
 const c={ft891:'ftdc',ic705:'opc',ic7300:'dc7300',ic7610:'dc7610'}[rk],j=rk==='ic705'?'jbp':'jpp',has=f=>F.includes(f),CN={ic705:3,ft891:5,ic7300:8,ic7610:9}[rk],RN={ic705:'Icom IC-705',ft891:'Yaesu FT-891',ic7300:'Icom IC-7300',ic7610:'Icom IC-7610'}[rk],CV=ft||rk==='ic705'?['cat_rate','4800']:['civ_baud','Auto'];
 // power
 if(has('mains'))await dnd('[data-drag="end:cord"]','[data-tgt="sock:wall"]');
 if(has('small')){await tap('[data-act="psuSw"]');await view('front');await dnd('[data-drag="dev:psu10"]','#drawerCard');await dnd('[data-drag="item:psu25"]','[data-tgt="slot:pw"]');await dnd('[data-drag="end:cord"]','[data-tgt="sock:wall"]');
  await view('sock');await focus(rk);await dnd(`[data-drag="end:${c}.1"]`,'[data-tgt="sock:psu25.pos"]');await dnd(`[data-drag="end:${c}.2"]`,'[data-tgt="sock:psu25.neg"]');await tap('[data-act="psuSw"]')}
 const pw=has('small')?'psu25':ft?'psu25':'psu10';
 if(has('rev')){await view('sock');await focus(rk);await dnd(`[data-drag="end:${c}.1"]`,'[data-tgt="tray"]');await dnd(`[data-drag="end:${c}.2"]`,`[data-tgt="sock:${pw}.neg"]`);await dnd(`[data-drag="end:${c}.1"]`,`[data-tgt="sock:${pw}.pos"]`)}
 if(has('dc')){await view('sock');await focus(rk);await dnd(`[data-drag="end:${c}.0"]`,`[data-tgt="sock:${rk}.dc"]`)}
 await view('front');if(!(await p.evaluate(()=>JSON.parse(localStorage.getItem('qsor-p4')).save.gun.on))[rk]){if(rk!=='ic705')await hold('[data-act="pwr:'+rk+'"]',1200);else await tap('[data-act="pwr:ic705"]')}
 // antenna
 if(has('feed'))await dnd('[data-drag="end:feed.1"]','[data-tgt="sock:cpvu8.feed"]');
 if(has('mrev')){await dnd(`[data-drag="end:${j}.1"]`,'[data-tgt="tray"]');await dnd('[data-drag="end:feed.0"]','[data-tgt="sock:sw102hf.ant"]');await dnd(`[data-drag="end:${j}.1"]`,'[data-tgt="sock:sw102hf.tx"]')}
 if(has('mvu')){await hold('[data-act="pwr:sw102"]',2300);await dnd('[data-drag="dev:sw102"]','#drawerCard');await dnd('[data-drag="item:sw102hf"]','[data-tgt="slot:acc"]');await dnd(`[data-drag="end:${j}.1"]`,'[data-tgt="sock:sw102hf.tx"]');await dnd('[data-drag="end:feed.0"]','[data-tgt="sock:sw102hf.ant"]');await hold('[data-act="pwr:sw102hf"]',2300)}
 if(has('moff'))await hold('[data-act="pwr:sw102hf"]',2300);
 // computer
 if(has('chg')){await view('sock');await focus(rk);await dnd('[data-drag="end:umc.0"]','#drawerCard');await tap('[data-drag="item:umb"]');await focus(rk);await dnd('[data-drag="end:umb.0"]','[data-tgt="sock:ic705.usb"]');await focus('pc');await dnd('[data-drag="end:umb.1"]','[data-tgt="sock:pc.usb1"]')}
 if(has('jack')){await view('sock');await focus('dgr');await dnd('[data-drag="end:dr891.0"]','[data-tgt="sock:dgr.audio"]')}
 if(has('drv')){await tab('dev');await tap(`[data-pc="drv:${ft?1:0}"]`)}
 if(has('baud')){await tab('menu');await pick('m:'+CV[0],CV[1])}if(has('dmod')){await tab('menu');await pick('m:data_mod','USB')}if(has('din')){await tab('menu');await pick('m:data_in','REAR')}
 await tab('wsjt');if(has('port'))await pick('port','COM'+CN);if(has('rig'))await pick('rig',RN);
 const au=async k=>{const v=await p.evaluate(k=>[...document.querySelectorAll('select[data-pcs="'+k+'"] option')].map(o=>o.value).filter(x=>x&&x!=='rtk'),k);await pick(k,ft?'dgr':v[0])};if(has('ain'))await au('ain');if(has('aout'))await au('aout');if(has('ptt'))await tap('[data-pc="ptt:CAT"]');
 await tap('[data-pc="cat"]');const m1=await msg();await tap('[data-pc="tune"]');const m2=await msg();
 console.log('  cat',JSON.stringify(m1));console.log('  end',JSON.stringify(m2));
 {const n1=await p.locator('[data-sh="save"]').count();console.log('  save btn',n1);if(n1){await p.locator('[data-sh="save"]').first().evaluate(e=>e.scrollIntoView({block:'center'}));await p.locator('[data-sh="save"]').first().click();await p.waitForTimeout(1500);console.log('  saved',JSON.stringify(await p.evaluate(()=>window.__saved)),'msg',JSON.stringify(await msg()))}}
 if(false){await p.screenshot({path:'g'+n+'.png',fullPage:true});console.log('  share',JSON.stringify(await p.evaluate(()=>document.getElementById('shtxt')&&document.getElementById('shtxt').value)))}
 console.log('  errs',errs,'sw',await p.evaluate(()=>document.documentElement.scrollWidth));await p.close()}
console.log('faults seen',JSON.stringify(seen));await b.close()})();
