// Drawer cabinet (v40): parts sit in labelled drawers by kind; a tap opens one and shuts the rest; the open state is remembered;
// a drawer holding a part the step needs opens by itself; a closed drawer's parts cannot be focused. Values table: closed, A–Z.
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const url='file:///'+path.resolve(__dirname,'../docs/index.html').replace(/\\/g,'/');
for(const [tag,w] of [['phone',375],['desk',1280]]){const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];
 p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>m.type()==='error'&&errs.push('CONSOLE '+m.text()));
 await p.goto(url);await p.waitForTimeout(300);const sk=await p.$('#pickp .btn:last-child');if(sk)await sk.click();await p.waitForTimeout(500);
 const st=()=>p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('#drawer .drw')].map(e=>[e.dataset.dw,(e.classList.contains('open')?'open':'shut')+(e.classList.contains('hint')?'*':'')+' '+e.querySelector('.drw-h small').textContent])));
 const s0=await st();const hintOpen=Object.values(s0).some(v=>v.startsWith('open*'));if(!hintOpen)errs.push('hinted drawer not open '+JSON.stringify(s0));
 await p.click('.drw[data-dw="dccab"] .drw-h');await p.waitForTimeout(600);const s1=await st();
 if(!s1.dccab.startsWith('open')||Object.entries(s1).some(([k,v])=>k!=="dccab"&&v.startsWith('open')))errs.push('accordion '+JSON.stringify(s1));
 const h=await p.evaluate(()=>{const e=document.querySelector('.drw[data-dw="dccab"] .items').getBoundingClientRect();return Math.round(e.height)});if(h<60)errs.push('cable tray height '+h);
 const shutFocus=await p.evaluate(()=>{const e=document.querySelector('.drw:not(.open) .item');return e?(e.focus(),document.activeElement===e):false});if(shutFocus)errs.push('closed drawer part takes focus');
 await p.reload();await p.waitForTimeout(400);const s2=await st();if(!s2.dccab.startsWith('open'))errs.push('not remembered '+JSON.stringify(s2));
 await p.click('.drw[data-dw="dccab"] .drw-h');await p.waitForTimeout(500);if((await st()).dccab.startsWith('open'))errs.push('did not shut');
 const tb=await p.evaluate(()=>{const d=document.querySelector('.srcd');const r=[...document.querySelectorAll('#srcb tr')].map(t=>t.cells[0].textContent);
  const sorted=r.slice().sort((a,b)=>a.localeCompare(b,document.documentElement.lang,{sensitivity:'base'}));return {open:d.open,n:r.length,az:r.every((x,i)=>x===sorted[i]),note:document.getElementById('srcf').textContent.slice(0,40),cnt:document.getElementById('srcn').textContent}});
 if(tb.open)errs.push('values table open by default');if(!tb.az)errs.push('values not A-Z');if(!tb.note.includes('TA3HX ShackVault'))errs.push('note '+tb.note);
 const tm=await p.evaluate(()=>[document.querySelector('#legalb').innerHTML.split('®').length-1,document.querySelector('.fam-line').textContent.includes('© 2026 TA3HX')]);
 if(tm[0]<4||!tm[1])errs.push('marks '+tm);
 console.log(tag,'drawers',JSON.stringify(s0));console.log(tag,'after',JSON.stringify(s1),'tray',h);console.log(tag,'table',JSON.stringify(tb),'reg',tm[0]);
 console.log(tag,errs.length?'errs '+errs.length+' '+JSON.stringify(errs):'errs []');await p.close()}
await b.close()})();
