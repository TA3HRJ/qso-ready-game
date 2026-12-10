const fs=require('fs');let s=fs.readFileSync('pw2.js','utf8');
s=s.replace("console.log('errs'","console.log('toast',await p.evaluate(()=>{const t=document.getElementById('toast');return t&&!t.hidden?t.textContent.slice(0,60):'none'}));await p.screenshot({path:'rev1.png'});console.log('errs'");
fs.writeFileSync('pw3r.js',s)
