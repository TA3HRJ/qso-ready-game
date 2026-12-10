const {chromium}=require('playwright');const fs=require('fs');
let seed=+process.argv[2]||1;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
(async()=>{const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');const b=await chromium.launch();
for(const [w,mode] of [[390,'phone'],[1240,'desk']]){const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];
p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',async m=>{if(m.type()==='error'){const cur=await p.evaluate(()=>document.getElementById('t-lv')&&document.getElementById('t-lv').textContent).catch(()=>'?');errs.push('CONSOLE '+m.text().slice(0,80)+' @'+JSON.stringify(m.location())+' mission='+cur+' view='+await p.evaluate(()=>document.querySelector('button[data-v][aria-pressed=true]')?.dataset.v).catch(()=>'?'))}});
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
await p.goto('http://qso.test/');await p.waitForTimeout(300);
const ids=['m1','m2','m3','m4','m5','m6','m7','m8','m9','m10','m11','m12','sb','gun'];
for(let round=0;round<14;round++){const id=ids[round%ids.length];await p.$eval(`#mbar button[data-m="${id}"]`,b=>b.click()).catch(()=>{});await p.waitForTimeout(100);
 for(let i=0;i<70;i++){
  const sels=['[data-drag]','[data-tgt]','[data-ar]','#vsel button','#addbar button','[data-act]','#dock','button[data-v]','[data-st]'];
  const sel=sels[Math.floor(rnd()*sels.length)];
  const n=await p.locator(sel).count();if(!n)continue;const k=Math.floor(rnd()*n);const el=p.locator(sel).nth(k);
  try{if(rnd()<.25&&sel.startsWith('[data-drag')){const bb=await el.boundingBox();const t=p.locator('[data-tgt]').nth(Math.floor(rnd()*await p.locator('[data-tgt]').count()));const tb=await t.boundingBox();if(bb&&tb){await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.down();await p.mouse.move(tb.x+tb.width/2,tb.y+tb.height/2,{steps:4});await p.mouse.up()}}
  else await el.evaluate(e=>e.click())}catch(e){}
  const bad=await p.evaluate(()=>{const r=[...document.querySelectorAll('svg rect')].find(e=>+e.getAttribute('width')<0||+e.getAttribute('height')<0);if(!r)return null;const g=r.closest('[data-drag],[aria-label],g');return {rect:r.outerHTML.slice(0,200),parent:g?g.outerHTML.slice(0,300):'',lv:document.getElementById('t-lv').textContent}});if(bad&&!global.__seen){global.__seen=1;console.log('BAD',JSON.stringify(bad))}
  if(i%12===0)await p.waitForTimeout(40)}}
console.log(mode,'errs',errs.length,[...new Set(errs)].slice(0,6).map(x=>x.slice(0,200)));await p.close()}
await b.close()})();
