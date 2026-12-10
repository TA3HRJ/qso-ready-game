const {chromium}=require('playwright');const fs=require('fs');
(async()=>{let html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
const k=html.lastIndexOf('}\n</script>');html=html.slice(0,k)+';window.__D={T,MISSIONS,IT,REC};'+html.slice(k);
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];
p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>m.type()==='error'&&errs.push('CONSOLE '+m.text()));
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body>'+html+'</body></html>'}));
await p.goto('http://qso.test/');await p.waitForTimeout(400);
// 1 key parity
const par=await p.evaluate(()=>{const {T}=__D,out=[];const walk=(a,b,path)=>{if(a&&typeof a==='object'&&!Array.isArray(a)){for(const k of new Set([...Object.keys(a),...Object.keys(b||{})])){if(!(k in a))out.push('only en: '+path+'.'+k);else if(!b||!(k in b))out.push('only tr: '+path+'.'+k);else walk(a[k],b[k],path+'.'+k)}}else if(Array.isArray(a)){if(!Array.isArray(b)||a.length!==b.length)out.push('array len differs: '+path+' tr='+a.length+' en='+(b&&b.length))}else if(typeof a!==typeof b)out.push('type differs: '+path)};walk(T.tr,T.en,'T');return out});
console.log('PARITY',par.length);par.slice(0,60).forEach(x=>console.log(' ',x));
// 2 per mission text scan
const ids=await p.evaluate(()=>__D.MISSIONS.map(m=>m.id));console.log('missions',ids.join(','));
for(const lang of['tr','en']){await p.click(`#lang button[data-l="${lang}"]`);
 for(const id of ids){await p.$eval(`#mbar button[data-m="${id}"]`,b=>b.click()).catch(()=>console.log('no btn',id));await p.waitForTimeout(150);
  const r=await p.evaluate(()=>{const txt=document.body.innerText;const bad=[...txt.matchAll(/undefined|\[object|NaN|\{[a-z]+\}|null/g)].map(m=>m[0]);return{lv:document.getElementById('t-lv').textContent,h1:document.getElementById('t-h1').textContent,goal:document.getElementById('t-goal').textContent.length,steps:document.querySelectorAll('#tasks li').length,bad,msg:document.getElementById('msg').textContent.slice(0,80)}});
  console.log(lang,id,JSON.stringify(r))}}
console.log('ERRS',errs.length,errs.slice(0,10));await b.close()})();
