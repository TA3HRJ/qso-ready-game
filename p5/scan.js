const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
for(const [W,day] of [[1240,'2026-12-05'],[390,'2027-01-20'],[1240,'2026-12-07'],[390,'2026-12-08']]){
const p=await b.newPage({viewport:{width:W,height:900}});
await p.addInitScript(d=>{const T=new Date(d+'T10:00:00').getTime(),O=Date;class F extends O{constructor(...a){super(...(a.length?a:[T]))}static now(){return T+performance.now()}}window.Date=F},day);
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
await p.goto('http://qso.test/');await p.waitForTimeout(300);
for(const m of ['gun','m4','m3']){await p.evaluate(m=>{const b=document.querySelector('#mbar button[data-m="'+m+'"]');b.disabled=false;b.click()},m);await p.waitForTimeout(150);
const r=await p.evaluate(()=>{const out={};for(const g of document.querySelectorAll('#scene [data-drag^="dev:"]')){g.scrollIntoView({block:'center'});const bb=g.getBoundingClientRect();let tot=0,self=0,none=0,other={};
 for(let i=1;i<10;i++)for(let j=1;j<10;j++){const x=bb.left+bb.width*i/10,y=bb.top+bb.height*j/10;const e=document.elementFromPoint(x,y);if(!e)continue;tot++;const c=e.closest('[data-drag],[data-act],[data-tgt]');if(c===g)self++;else if(!c)none++;else{const k=c.getAttribute('data-drag')||c.getAttribute('data-act')||c.getAttribute('data-tgt');other[k]=(other[k]||0)+1}}
 out[g.dataset.drag]=`${self}/${tot} none:${none} `+Object.entries(other).map(([k,v])=>k+'='+v).join(',')}return out});
console.log(W,day,m,JSON.stringify(r,null,0))}
await p.close()}await b.close()})();
