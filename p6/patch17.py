import re
H='qsoready/src/head.html';J='qsoready/src/head.js';T='qsoready/src/tail.js'
def sub(path,old,new,cnt=1):
    s=open(path).read();assert s.count(old)==cnt,(path,old[:50],s.count(old));open(path,'w').write(s.replace(old,new))
# header button + dialog
sub(H,'<div class="hdr"><button class="btn sm" id="snd" type="button"></button>','<div class="hdr"><button class="btn sm" id="bug" type="button">🐞</button> <button class="btn sm" id="snd" type="button"></button>')
sub(H,'</style>','''.bugd{border:3px solid var(--ink);border-radius:16px;background:var(--bg);color:var(--ink);padding:0;width:min(520px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto}
.bugd::backdrop{background:#0008}.bugd form{padding:16px;display:grid;gap:10px}.bugd h2{margin:0;font-size:20px}.bugd label{font-weight:700;font-size:14px;display:grid;gap:4px}
.bugd select,.bugd textarea{font:500 15px Inter,sans-serif;border:2px solid var(--ink);border-radius:10px;padding:8px;background:var(--card,#fff);color:var(--ink);width:100%;box-sizing:border-box}.bugd textarea{min-height:96px;resize:vertical}
.bugd pre{margin:0;font:12px/1.4 ui-monospace,monospace;background:var(--bench);border-radius:10px;padding:8px;white-space:pre-wrap;word-break:break-word;max-height:150px;overflow:auto}.bugd .row{display:flex;flex-wrap:wrap;gap:8px}.bugd .row .btn{margin:0}.bugd .note{font-size:13px;color:var(--mute);margin:0}
</style>''')
sub(H,'<div class="hdr">','<dialog class="bugd" id="bugd" aria-labelledby="bugt"></dialog>\n <div class="hdr">') if False else None
open(H,'w').write(open(H).read().replace('</header>','</header>\n<dialog class="bugd" id="bugd" aria-labelledby="bugt"></dialog>',1))
# texts
sub(J," snd:'Ses',"," snd:'Ses',bug:{b:'Hata bildir',t:'Hata bildir',k:'Ne tür?',kv:[['logic','Oyun mantığı yanlış (olması gereken olmadı)'],['ui','Görünüş / dokunma sorunu'],['text','Metin, çeviri ya da bilgi hatası'],['sound','Ses / titreşim'],['data','Cihaz verisi yanlış (ShackVault)'],['other','Başka']],d:'Ne oldu?',ph:'Ne yapmaya çalışıyordun, ne bekliyordun, ne oldu?',ctx:'Rapora otomatik eklenenler (kişisel bilgi yok):',cp:'Kopyala',dl:'Dosya olarak kaydet',sd:'Gönder',ok:'Kopyalandı ✓',sent:'Gönderildi ✓',no:'Panoya kopyalanamadı: metni seçip kopyala.',cl:'Kapat',note:'Rapor sadece bu bilgileri içerir: görev, adım, dil, sürüm, ekran boyu ve istasyon durumu. Ad, e-posta ya da konum yok.'},")
sub(J," snd:'Sound',"," snd:'Sound',bug:{b:'Report a bug',t:'Report a bug',k:'What kind?',kv:[['logic','Game logic is wrong (expected result did not happen)'],['ui','Look or touch problem'],['text','Text, translation or fact error'],['sound','Sound / vibration'],['data','Device data is wrong (ShackVault)'],['other','Something else']],d:'What happened?',ph:'What were you trying to do, what did you expect, what happened?',ctx:'Added to the report automatically (no personal data):',cp:'Copy',dl:'Save as file',sd:'Send',ok:'Copied ✓',sent:'Sent ✓',no:'Could not copy: select the text and copy it.',cl:'Close',note:'The report holds only: mission, step, language, version, screen size and station state. No name, email or location.'},")
# engine
sub(J,"function sndBtn(L){","""const VER='13';
// bug report: a dialog that gathers non-personal context; copy, save as file, or send to the artifact's own store when the page has one
let DB=null;try{const u=window.claude&&window.claude.use;if(u)u('db').then(d=>{DB=d}).catch(()=>{})}catch(e){}
function bugCtx(){const E=ev(),st=curStep(E),m=M(),on=Object.keys(S.on).filter(k=>S.on[k]);
 return{game:'QSO Ready',ver:VER,mission:CUR,step:st<0?'done':st+1+'/'+steps().length,lang:L0,view:S.view,sound:SND?1:0,screen:innerWidth+'x'+innerHeight,
  place:S.place,on,flags:Object.keys(S.flags).filter(k=>S.flags[k]),msg:S.msg&&S.msg.k||null,band:typeof BAND==='function'?BAND():null,day:m.daily?(S.meta&&S.meta.day)||today():null}}
function bugText(kind,desc){const c=bugCtx();return`[QSO Ready ${VER}] ${kind}\\n${desc||'(no description)'}\\n---\\n${JSON.stringify(c)}`}
function renderBug(){const d=document.getElementById('bugd'),L=t().bug,c=bugCtx();
 d.innerHTML=`<form method="dialog"><h2 id="bugt">${esc(L.t)}</h2><label>${esc(L.k)}<select id="bugk">${L.kv.map(([v,n])=>`<option value="${v}">${esc(n)}</option>`).join('')}</select></label>
 <label>${esc(L.d)}<textarea id="bugx" placeholder="${esc(L.ph)}" maxlength="1500"></textarea></label><p class="note">${esc(L.ctx)}</p><pre>${esc(JSON.stringify(c))}</pre>
 <div class="row"><button class="btn go" type="button" data-bg="cp">${esc(L.cp)}</button><button class="btn" type="button" data-bg="dl"${DL?'':' hidden'}>${esc(L.dl)}</button><button class="btn" type="button" data-bg="sd"${DB&&DB.collection?'':' hidden'}>${esc(L.sd)}</button><button class="btn" value="x">${esc(L.cl)}</button></div>
 <p class="note" id="bugm" role="status" aria-live="polite">${esc(L.note)}</p></form>`}
function bugAct(a){const L=t().bug,k=document.getElementById('bugk'),x=document.getElementById('bugx'),m=document.getElementById('bugm'),kind=k.value,txt=bugText(kind,x.value.trim());
 if(a==='cp'){const f=()=>{x.focus();x.value=txt;x.select();m.textContent=L.no};try{navigator.clipboard.writeText(txt).then(()=>{m.textContent=L.ok},f)}catch(e){f()}}
 else if(a==='dl'&&DL)DL.save({filename:'qso-ready-bug-'+CUR+'.txt',data:new Blob([txt],{type:'text/plain'})}).then(()=>{m.textContent=L.ok}).catch(()=>{});
 else if(a==='sd'&&DB)DB.collection('reports').doc('r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)).set({kind,desc:x.value.trim().slice(0,1500),ctx:bugCtx(),at:Date.now()}).then(()=>{m.textContent=L.sent}).catch(()=>{m.textContent=L.no})}
function sndBtn(L){const g=document.getElementById('bug');g.setAttribute('aria-label',L.bug.b);g.title=L.bug.b;""")
sub(T,"document.getElementById('snd').addEventListener","""document.getElementById('bug').addEventListener('click',()=>{renderBug();const d=document.getElementById('bugd');if(d.showModal)d.showModal();else d.setAttribute('open','')});
document.getElementById('bugd').addEventListener('click',e=>{const b=e.target.closest('button[data-bg]');if(b)bugAct(b.dataset.bg)});
document.getElementById('snd').addEventListener""")
