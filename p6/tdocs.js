// Published page (docs/index.html, served at qsoready.aprsagent.com) opened as-is: full document, UTF-8, phone width, system fonts only (aprsagent.com family), no third-party requests.
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const url='file:///'+path.resolve(__dirname,'../docs/index.html').replace(/\\/g,'/');
for(const [tag,w] of [['phone',390],['desk',1240]]){const p=await b.newPage({viewport:{width:w,height:844}});const errs=[];
 p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>m.type()==='error'&&errs.push('CONSOLE '+m.text()));
 p.on('request',r=>{const u=r.url();if(!/^(file|data|blob):/.test(u))errs.push('EXTERNAL '+u)});
 await p.goto(url);await p.waitForTimeout(600);await p.evaluate(()=>document.fonts.ready);
 const r=await p.evaluate(()=>({mode:document.compatMode,cs:document.characterSet,w:innerWidth,over:document.documentElement.scrollWidth>innerWidth,h1:document.getElementById('t-h1').textContent,
  webfonts:document.fonts.size,theme:document.querySelector('meta[name="theme-color"]')?.content,hIcon:document.head.querySelectorAll('link[rel=icon],link[rel=apple-touch-icon]').length,bIcon:document.body.querySelectorAll('link[rel=icon]').length,ver:(document.getElementById('verl')||{}).textContent||'',news:document.querySelectorAll('.news li').length}));
 if(r.mode!=='CSS1Compat')errs.push('no doctype');if(r.cs!=='UTF-8')errs.push('charset '+r.cs);if(r.w!==w)errs.push('viewport '+r.w);if(r.over)errs.push('overflow');
 if(r.h1!=='İlk ışık')errs.push('h1 '+r.h1);if(r.webfonts)errs.push('web fonts '+r.webfonts);if(r.theme!=='#f6f3ea')errs.push('theme-color '+r.theme);if(r.hIcon<3||r.bIcon)errs.push('icons head '+r.hIcon+' body '+r.bIcon);if(!/^Sürüm \d+ · /.test(r.ver))errs.push('version label '+r.ver);if(r.news<1)errs.push('news '+r.news);
 console.log(tag,'page',JSON.stringify(r));console.log(tag,errs.length?'errs '+errs.length+' '+JSON.stringify(errs):'errs []')}
await b.close()})();
