const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
const p=await b.newPage({viewport:{width:1000,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__saved=null;window.claude={use:async n=>n==='downloads'?{save:async o=>{window.__saved={name:o.filename,size:o.data.size,type:o.data.type};const buf=new Uint8Array(await o.data.arrayBuffer());window.__hdr=[...buf.slice(0,8)]}}:null}});
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:html}));
await p.goto('http://qso.test/');await p.waitForTimeout(300);
await p.$eval('#mbar button[data-m="gun"]',b=>b.click());await p.waitForTimeout(300);
// force a won daily state, then click the save button
await p.evaluate(()=>{S.won=true;S.meta.t1=Date.now();S.winO=M().winO(ev());render()});await p.waitForTimeout(300);
const btn=await p.locator('[data-act="save"],[data-sh="save"],button:has-text("PNG")').count();console.log('save buttons',btn);
if(btn){await p.locator('[data-act="save"],[data-sh="save"],button:has-text("PNG")').first().click();await p.waitForTimeout(1500)}
console.log('saved',JSON.stringify(await p.evaluate(()=>[window.__saved,window.__hdr])),'errs',errs);await b.close()})();
