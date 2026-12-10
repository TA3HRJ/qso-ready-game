const {chromium}=require('playwright');const fs=require('fs');
(async()=>{let html=fs.readFileSync('../qsoready/qso-ready.html','utf8');
const k=html.lastIndexOf('}\n</script>');html=html.slice(0,k)+';window.__D={T,MISSIONS,IT,REC,CAT};'+html.slice(k);
const b=await chromium.launch();const p=await b.newPage();
await p.route('http://qso.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta charset="utf-8"></head><body>'+html+'</body></html>'}));
await p.goto('http://qso.test/');await p.waitForTimeout(300);
const r=await p.evaluate(()=>{const {MISSIONS,IT,REC,CAT,T}=__D,o=[];
 const itk=Object.keys(IT);o.push('IT '+itk.length+' REC '+Object.keys(REC).length+' CAT.all '+CAT.all.length);
 for(const m of MISSIONS)for(const i of(m.items||[]))if(!IT[i])o.push('mission '+m.id+' item missing in IT: '+i);
 for(const m of MISSIONS)for(const i of(m.open||[]))if(!/^(r1|r2|pw|ant|ant2|ant3|acc|tun|pc|net|rt)$/.test(i))o.push('mission '+m.id+' unusual open slot '+i);
 const ids=new Set(CAT.all.map(r=>r.id));
 for(const [k,v] of Object.entries(REC))if(!ids.has(v))o.push('REC '+k+' -> '+v+' not in CAT.all');
 for(const k of itk){const it=IT[k];if(!it.name&&!it.n)o.push('IT '+k+' has no name');}
 for(const k of itk)if(!REC[k]&&!/^(dev|item):/.test(k)&&0)o.push('x');
 // Görev N references
 const L=JSON.stringify(T.tr).match(/Görev \d+/g)||[],E=JSON.stringify(T.en).match(/Mission \d+/g)||[];
 const cnt=a=>a.reduce((m,x)=>(m[x.split(' ')[1]]=(m[x.split(' ')[1]]||0)+1,m),{});o.push('refs tr '+JSON.stringify(cnt(L))+' en '+JSON.stringify(cnt(E)));
 const unv=CAT.all.filter(r=>r.verified===false).length;o.push('unverified rows '+unv);
 return o});
console.log(r.join('\n'));await b.close()})();
