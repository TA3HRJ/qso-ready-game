# P5 / Görev 6 "Log akışı": loga tek kapı, her buluta tek yükleyici
p='../qsoready/src/head.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
# state
rep(",menu:{}});",",menu:{},log:{src:{},fwd:false,up:{},tested:{}}});")
rep("for(const k of['place','out','att','on','meta','pc','menu'])Object.assign(s[k],st[k]||{});","for(const k of['place','out','att','on','meta','pc','menu','log'])Object.assign(s[k],st[k]||{});")
# engine
rep("function say(k,o,kind)","""// ---- mission 6: QSO log flow. Every QSO reaches HRD Logbook by one route; every cloud service gets uploads from one program ----
const LGS=[['wsjtx','WSJT-X'],['js8','JS8Call'],['dm','DM780'],['sdrc','SDR-Control']],LGR={wsjtx:['gt','hrd'],js8:['gt','hrd'],dm:['hrd'],sdrc:['hrd']},LGU=[['hrd','HRD Logbook'],['gt','GridTracker'],['sdrc','SDR-Control']],LGV=[['lotw','LoTW',1],['qrz','QRZ Logbook',1],['eqsl','eQSL',0],['club','Club Log',0]];
function lgEv(){const g=S.log,cp={},up={};for(const[k]of LGS){const r=g.src[k]||[];cp[k]=(r.includes('hrd')?1:0)+(r.includes('gt')&&g.fwd?1:0)}
 for(const[v,,req]of LGV){up[v]=LGU.filter(([u])=>(g.up[v]||[]).includes(u)).length}return{cp,up,upOk:LGV.every(([v,,req])=>up[v]<=1&&(!req||up[v]===1))}}
function lgSet(a,on){const g=S.log,[k,x,y]=a.split(':');g.tested={};S.msg=null;
 if(k==='fwd'){g.fwd=on;return}const m=k==='src'?g.src:g.up,arr=m[x]=(m[x]||[]).filter(z=>z!==y);if(on)arr.push(y)}
function lgAct(a){const g=S.log,[k,x]=a.split(':'),E=lgEv(),L=t();
 if(k==='q'){const n=E.cp[x],nm=LGS.find(z=>z[0]===x)[1];g.tested[x]=n;return say(n===1?'lgQ1':n?'lgQn':'lgQ0',{x:nm,n},n===1?'ok':'bad')}
 if(k==='u'){const bad=LGV.find(([v,,req])=>E.up[v]>1||(req&&!E.up[v]));if(bad){const n=E.up[bad[0]];return say(n>1?'lgUdup':'lgUnone',{s:bad[1],n},'bad')}g.tested.up=true;say('lgUok',null,'ok')}}
function say(k,o,kind)""")
rep(" {id:'gun',daily:1,",""" {id:'m6',log:1,items:[...DCI,'cpvu8','sw102','sw102hf','jpp','jbp','feed','pc','dgr','umb','umc','ub','uc','dr891'],open:['r1','pw','ant','acc','pc','ifc'],
  start:m6start,
  steps:[{ok:E=>lgOk('wsjtx')&&lgOk('js8'),h:()=>({})},{ok:E=>lgOk('dm')&&lgOk('sdrc'),h:()=>({})},{ok:()=>!!S.log.tested.up&&lgEv().upOk,h:()=>({})}],
  winO:E=>({})},
 {id:'gun',daily:1,""")
rep("const nR=E=>!R1()?","""const lgOk=k=>S.log.tested[k]===1&&lgEv().cp[k]===1;
// mission 6 starts messy on purpose: two paths for WSJT-X and JS8Call, DM780 not logging, two uploaders for LoTW and QRZ
function m6start(){const b=gunBench('ic705');b.meta={};b.log={src:{wsjtx:['gt','hrd'],js8:['gt','hrd'],dm:[],sdrc:['hrd']},fwd:true,up:{lotw:['hrd','gt'],qrz:['hrd','gt','sdrc'],eqsl:[],club:['gt']},tested:{}};return b}
const nR=E=>!R1()?""")
# panel
rep("function renderPC(L,E,H){const box=document.getElementById('pcp'),show=M().open.includes('pc')&&!!S.place.pc;","""function renderLG(L){const box=document.getElementById('lgp'),show=!!M().log;box.hidden=!show;if(!show)return;const g=S.log,E=lgEv(),LL=L.lg,ck=(a,on,lab)=>`<label class="chk"><input type="checkbox" data-lg="${a}"${on?' checked':''}> <span>${esc(lab)}</span></label>`;
 document.getElementById('t-lg').textContent=LL.t;
 let h=`<h3>${esc(LL.qso)}</h3><div class="lgr">`;
 for(const[k,n]of LGS){const r=g.src[k]||[],tv=g.tested[k];h+=`<div class="lgrow"><b>${n}</b><div>${LGR[k].map(x=>ck('src:'+k+':'+x,r.includes(x),LL.rt[k][x])).join('')}</div><button class="btn sm" data-lga="q:${k}">${esc(LL.test)}</button>${tv===undefined?'':`<span class="lgc ${tv===1?'ok':'bad'}">${tv===1?'1 ✓':tv+' ✗'}</span>`}</div>`}
 h+=`<div class="lgrow"><b>GridTracker</b><div>${ck('fwd',g.fwd,LL.fwd)}</div></div></div><h3>${esc(LL.up)}</h3><div class="lgr">`;
 for(const[v,n,req]of LGV)h+=`<div class="lgrow"><b>${n}${req?'':` <small>· ${esc(LL.opt)}</small>`}</b><div>${LGU.map(([u,un])=>ck('up:'+v+':'+u,(g.up[v]||[]).includes(u),un)).join('')}</div></div>`;
 h+=`<button class="btn sm" data-lga="u">${esc(LL.testU)}</button>${g.tested.up?`<span class="lgc ok">✓</span>`:''}`;
 document.getElementById('lgbody').innerHTML=h}
function renderPC(L,E,H){const box=document.getElementById('pcp'),show=M().open.includes('pc')&&!!S.place.pc&&!M().log;""")
rep("renderPC(L,E,H);renderShare(L);","renderPC(L,E,H);renderLG(L);renderShare(L);")
# sources
rep(" if(M().hrd)rows.push("," if(M().log)rows.push([L.rowLg,L.rowLgV,'HRD: QSO Forwarding (support.hamradiodeluxe.com/…/51000052684); HRD: WSJT-X/FT8 ile HRD Logbook, N1MM yayını → 2333 (hamradiodeluxe.com blog); GridTracker: WSJT-X yapılandırması (docs.gridtracker.org, Appendix B)']);\n if(M().hrd)rows.push(")
# texts TR
rep(" m5:{name:'Telsiz kontrolü',"," m6:{name:'Log akışı',lv:'Görev 6 · Log akışı',h1:'Loga tek kapı, buluta tek yükleyici',goal:()=>`QSO'lar programlardan HRD Logbook'a, oradan bulut servislerine akıyor. Şimdi bazı QSO'lar loga iki kez giriyor, bazıları hiç girmiyor, bazı servislere iki program birden yüklüyor. Çift kaydı ve kayıp QSO'yu bul, düzelt; her programda Test ile doğrula.`,\n   how:['QSO yolu: her program loga hangi yoldan yazıyor','Bulut yükleme: her servise hangi program yüklüyor','Test düğmeleri sonucu gösterir'],\n   steps:()=>[['WSJT-X ve JS8Call: QSO loga bir kez girsin','QSO yolu › Test: 1 ✓.'],['DM780 ve SDR-Control de loga bir kez girsin','QSO yolu › Test: 1 ✓.'],['Her buluta tek yükleyici','Bulut yükleme › Yüklemeyi dene. LoTW ve QRZ gerekli, diğerleri isteğe bağlı.']],\n   win:o=>`Tek kapı, tek yükleyici! Her QSO HRD Logbook'a bir kez giriyor ve her servise yalnız bir program yüklüyor. Çift kayıt yok.`},\n m5:{name:'Telsiz kontrolü',")
rep(" pcp:{prg:'Programlar',"," lg:{t:'Log akışı',qso:'QSO yolu',up:'Bulut yükleme',test:'Test QSO',testU:'Yüklemeyi dene',fwd:'GridTracker → HRD Logbook (2333) iletsin',opt:'isteğe bağlı',rt:{wsjtx:{gt:'GridTracker (UDP 2237)',hrd:'HRD Logbook (UDP 2333)'},js8:{gt:'GridTracker',hrd:'HRD Logbook (N1MM → 2333)'},dm:{hrd:'HRD Logbook (doğrudan)'},sdrc:{hrd:'HRD Logbook (2333)'}}},\n pcp:{prg:'Programlar',")
rep("  hNoPort:'HRD Rig Control: telsiz portu seçilmedi.',","  lgQ1:'{x}: QSO HRD Logbook\\'a bir kez girdi.',lgQn:'{x}: QSO HRD Logbook\\'a {n} kez girdi: çift kayıt.',lgQ0:'{x}: QSO HRD Logbook\\'a ulaşmadı.',lgUok:'Yükleme: her servise tek program yüklüyor.',lgUdup:'{s}: {n} program yüklüyor, aynı QSO servise birden çok kez gider.',lgUnone:'{s}: yükleyen program yok.',\n  hNoPort:'HRD Rig Control: telsiz portu seçilmedi.',")
rep(" rowHrd:'HRD Rig Control',rowHrdV:'Telsizin"," rowLg:'QSO ve yükleme kuralı',rowLgV:'QSO loga yalnız bir yoldan girer (doğrudan 2333 ya da GridTracker iletmesi); her bulut servisine yalnız bir program yükler. LoTW HRD Logbook\\'tan TQSL ile imzalanarak gider. Oyunda LoTW ve QRZ gerekli, eQSL ve Club Log isteğe bağlıdır.',rowHrd:'HRD Rig Control',rowHrdV:'Telsizin")
# texts EN
rep("  m5:{name:'Radio control',","  m6:{name:'Log flow',lv:'Mission 6 · Log flow',h1:'One door to the log, one uploader per cloud',goal:()=>`QSOs flow from the programs into HRD Logbook and from there to the cloud services. Right now some QSOs enter the log twice, some never arrive, and two programs upload to some services. Find the duplicates and the missing QSOs, fix them, and check each program with Test.`,\\n   how:['QSO path: how each program writes to the log','Cloud upload: which program uploads to each service','The Test buttons show the result'],\\n   steps:()=>[['WSJT-X and JS8Call: the QSO enters the log once','QSO path › Test: 1 ✓.'],['DM780 and SDR-Control also log once','QSO path › Test: 1 ✓.'],['One uploader per cloud','Cloud upload › Try upload. LoTW and QRZ are required, the others optional.']],\\n   win:o=>`One door, one uploader! Every QSO enters HRD Logbook once and each service gets uploads from only one program. No duplicates.`},\\n  m5:{name:'Radio control',".replace("\\\\n","\n"))
rep(" pcp:{prg:'Programs',"," lg:{t:'Log flow',qso:'QSO path',up:'Cloud upload',test:'Test QSO',testU:'Try upload',fwd:'GridTracker forwards to HRD Logbook (2333)',opt:'optional',rt:{wsjtx:{gt:'GridTracker (UDP 2237)',hrd:'HRD Logbook (UDP 2333)'},js8:{gt:'GridTracker',hrd:'HRD Logbook (N1MM → 2333)'},dm:{hrd:'HRD Logbook (direct)'},sdrc:{hrd:'HRD Logbook (2333)'}}},\n pcp:{prg:'Programs',")
rep("  hNoPort:'HRD Rig Control: no radio port selected.',","  lgQ1:'{x}: the QSO entered HRD Logbook once.',lgQn:'{x}: the QSO entered HRD Logbook {n} times: duplicate.',lgQ0:'{x}: the QSO never reached HRD Logbook.',lgUok:'Upload: every service gets uploads from one program.',lgUdup:'{s}: {n} programs upload, the same QSO goes to the service more than once.',lgUnone:'{s}: no program uploads.',\n  hNoPort:'HRD Rig Control: no radio port selected.',")
rep(" rowHrd:'HRD Rig Control',rowHrdV:'The one"," rowLg:'QSO and upload rule',rowLgV:'A QSO enters the log by one route only (direct 2333 or GridTracker forwarding); each cloud service gets uploads from one program only. LoTW goes from HRD Logbook, signed by TQSL. In the game LoTW and QRZ are required, eQSL and Club Log optional.',rowHrd:'HRD Rig Control',rowHrdV:'The one")
open(p,'w').write(s)
# html + tail
h='../qsoready/src/head.html';t=open(h).read()
a='<div id="pcbody"></div></div>'
assert t.count(a)==1
t=t.replace(a,a+'\n  <div class="card pcp" id="lgp" hidden><div class="pch"><h2 id="t-lg"></h2></div><div id="lgbody"></div></div>')
c=".pch .seg button{white-space:normal;line-height:1.15}"
t=t.replace(c,c+"\n.lgr{display:grid;gap:8px}.lgrow{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;border:2px solid var(--ink);border-radius:12px;padding:8px 10px}.lgrow>b{min-width:120px}.lgrow>div{display:flex;flex-wrap:wrap;gap:4px 14px;flex:1 1 200px}.chk{display:inline-flex;gap:6px;align-items:center;font-size:14px}.chk input{width:18px;height:18px;accent-color:var(--acc)}.lgc{font-weight:800;padding:2px 10px;border-radius:99px;color:#fff}.lgc.ok{background:var(--ok)}.lgc.bad{background:var(--bad)}")
open(h,'w').write(t)
tp='../qsoready/src/tail.js';u=open(tp).read()
u+="\nconst lgp=document.getElementById('lgp');\nlgp.addEventListener('change',e=>{const i=e.target.closest('input[data-lg]');if(!i)return;lgSet(i.dataset.lg,i.checked);settle();render()});\nlgp.addEventListener('click',e=>{const b=e.target.closest('button[data-lga]');if(!b)return;lgAct(b.dataset.lga);settle();render()});\n"
open(tp,'w').write(u)
