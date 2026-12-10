// aprsagent.com family look (standard 1.6): bar, footer, legal section, theme switch, text contrast >= 4.5:1, 16px phone margins.
const {chromium}=require('playwright');const path=require('path');
const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const CR=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
(async()=>{const b=await chromium.launch();const url='file:///'+path.resolve(__dirname,'../docs/index.html').replace(/\\/g,'/');
for(const [tag,w] of [['phone',375],['desk',1280]]){const p=await b.newPage({viewport:{width:w,height:900},colorScheme:'dark'});const errs=[];
 p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>m.type()==='error'&&errs.push('CONSOLE '+m.text()));
 p.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))errs.push('EXTERNAL '+r.url())});
 await p.goto(url);await p.waitForTimeout(500);
 const look=()=>p.evaluate(()=>{const g=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim(),q=s=>document.querySelector(s);
  const bar=q('.fam-bar').getBoundingClientRect(),h1=q('#t-h1').getBoundingClientRect();
  const z=document.createElement('i');document.body.append(z);const hx=n=>{z.style.color=`var(${n})`;const m=getComputedStyle(z).color.match(/\d+/g).slice(0,3);return '#'+m.map(x=>(+x).toString(16).padStart(2,'0')).join('')};
  const go=getComputedStyle(q('#next')).color.match(/\d+/g).slice(0,3).map(x=>(+x).toString(16).padStart(2,'0')).join('');
  const r={theme:document.documentElement.dataset.theme,v:Object.fromEntries(['--bg','--bg2','--card','--fg','--fg2','--accent','--accent2','--link','--bad','--ok','--accink'].map(n=>[n,hx(n)])),go:'#'+go,
   bar:!!q('.fam-bar .fam-mark img')&&q('.fam-site').textContent,foot:[...document.querySelectorAll('.fam-tools a')].length,legal:q('#legalb').textContent.length,
   op:q('.fam-line').textContent.includes('TA3HX'),fonts:document.fonts.size,h1font:getComputedStyle(q('#t-h1')).fontFamily.slice(0,30),h2:getComputedStyle(q('#t-dr')).textTransform,
   side:Math.round(h1.left),over:document.documentElement.scrollWidth>innerWidth,barH:Math.round(bar.height),barTop:Math.round(bar.top),emoji:/[\u{1F300}-\u{1FAFF}]/u.test(document.body.innerText)};z.remove();return r});
 const pairs=v=>({'fg/bg':CR(v.v['--fg'],v.v['--bg']),'fg2/card':CR(v.v['--fg2'],v.v['--card']),'fg2/bg2':CR(v.v['--fg2'],v.v['--bg2']),'link/card':CR(v.v['--link'],v.v['--card']),
  'go/accent':CR(v.go,v.v['--accent']),'bg/accent2':CR(v.v['--bg'],v.v['--accent2']),'bad/card':CR(v.v['--bad'],v.v['--card']),'accink/ok':CR(v.v['--accink'],v.v['--ok']),'accink/bad':CR(v.v['--accink'],v.v['--bad']),'accink/accent2':CR(v.v['--accink'],v.v['--accent2'])});
 const a=await look();await p.screenshot({path:path.join(__dirname,'fam_'+tag+'_light.png')});
 await p.click('.thm');await p.waitForTimeout(200);const d=await look();await p.screenshot({path:path.join(__dirname,'fam_'+tag+'_dark.png')});
 await p.click('#lang button[data-l="en"]');await p.waitForTimeout(150);const en=await p.evaluate(()=>[document.querySelector('[data-fi="tools"]').textContent,document.querySelector('#legalb h2').textContent]);
 await p.reload();await p.waitForTimeout(300);const kept=await p.evaluate(()=>document.documentElement.dataset.theme);
 if(a.theme!=='light')errs.push('default theme '+a.theme+' under dark OS');if(d.theme!=='dark')errs.push('switch did not go dark');if(kept!=='dark')errs.push('theme not remembered');
 if(!a.bar||a.foot<6||a.legal<400||!a.op)errs.push('family parts missing '+JSON.stringify([a.bar,a.foot,a.legal,a.op]));
 if(a.fonts)errs.push('web fonts '+a.fonts);if(a.h2!=='uppercase')errs.push('h2 not upper');if(a.over||d.over)errs.push('overflow');if(a.emoji)errs.push('emoji in page');
 if(en[0]!=='Ham radio tools'||en[1]!=='Trademarks')errs.push('EN '+en);
 if(w<600&&a.side!==16)errs.push('phone side '+a.side);if(a.barTop!==5)errs.push('bar top '+a.barTop);
 for(const [t,v] of [['light',a],['dark',d]])for(const [k,c] of Object.entries(pairs(v)))if(c<4.5)errs.push(`contrast ${t} ${k} ${c.toFixed(2)}`);
 console.log(tag,'light',JSON.stringify(Object.fromEntries(Object.entries(pairs(a)).map(([k,c])=>[k,+c.toFixed(2)]))));
 console.log(tag,'dark',JSON.stringify(Object.fromEntries(Object.entries(pairs(d)).map(([k,c])=>[k,+c.toFixed(2)]))));
 console.log(tag,'look',JSON.stringify({bar:a.bar,foot:a.foot,legal:a.legal,side:a.side,barH:a.barH,h1font:a.h1font,en}));
 console.log(tag,errs.length?'errs '+errs.length+' '+JSON.stringify(errs):'errs []');await p.close()}
await b.close()})();
