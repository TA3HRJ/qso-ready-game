// Published page (docs/index.html, served at qsoready.aprsagent.com) opened as-is: full document, UTF-8, phone width, embedded fonts, no third-party requests.
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const url='file:///'+path.resolve(__dirname,'../docs/index.html').replace(/\\/g,'/');
for(const [tag,w] of [['phone',390],['desk',1240]]){const p=await b.newPage({viewport:{width:w,height:844}});const errs=[];
 p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>m.type()==='error'&&errs.push('CONSOLE '+m.text()));
 p.on('request',r=>{const u=r.url();if(!/^(file|data|blob):/.test(u))errs.push('EXTERNAL '+u)});
 await p.goto(url);await p.waitForTimeout(600);await p.evaluate(()=>document.fonts.ready);
 const r=await p.evaluate(()=>({mode:document.compatMode,cs:document.characterSet,w:innerWidth,over:document.documentElement.scrollWidth>innerWidth,h1:document.getElementById('t-h1').textContent,
  fonts:['900 20px Nunito','700 20px "Chakra Petch"','20px "Share Tech Mono"','400 20px Inter'].map(f=>document.fonts.check(f,'İğş')),loaded:[...document.fonts].filter(f=>f.status==='loaded').length}));
 if(r.mode!=='CSS1Compat')errs.push('no doctype');if(r.cs!=='UTF-8')errs.push('charset '+r.cs);if(r.w!==w)errs.push('viewport '+r.w);if(r.over)errs.push('overflow');
 if(r.h1!=='İlk ışık')errs.push('h1 '+r.h1);if(!r.loaded)errs.push('no font loaded');
 console.log(tag,'page',JSON.stringify(r));console.log(tag,errs.length?'errs '+errs.length+' '+JSON.stringify(errs):'errs []')}
await b.close()})();
