# P5 / Görev 5 "Telsiz kontrolü": HRD Rig Control, tek program bir seri portu açar
p='../qsoready/src/head.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
# --- state
rep("pc:{drv:[],rig:'',port:'',baud:'',ptt:'',pport:'',ain:'',aout:'',tab:'dev',cat:null,tune:false},menu:{}});",
    "pc:{drv:[],rig:'',port:'',baud:'',ptt:'',pport:'',ain:'',aout:'',tab:'dev',cat:null,tune:false,hrd:{port:'',baud:'',on:false},dm:'',js:'',dmok:null,jsok:null,held:{}},menu:{}});")
rep("const RIGS=['Icom IC-705','Icom IC-7300','Yaesu FT-891','Yaesu FT-991'];","const RIGS=['Icom IC-705','Icom IC-7300','Yaesu FT-891','Yaesu FT-991'],HRDR='Ham Radio Deluxe';// WSJT-X's Rig list also holds Ham Radio Deluxe (Network Server localhost:7809)\nconst OWN={wsjtx:'WSJT-X',hrd:'HRD Rig Control',dm:'DM780',js:'JS8Call'};function rel(w){const h=S.pc.held;for(const k in h)if(h[k]===w)delete h[k]}// a serial port has one owner")
# --- pcEv
rep("bd=lk.baud?mn[lk.baud]:null;\n const catWhy=!pc.rig?'catNoRig':",
    "bd=lk.baud?mn[lk.baud]:null;\n const HR=pc.hrd||{},hp=PO(HR.port),held=pc.held||{},hrdUp=!!HR.on&&held[HR.port]==='hrd'&&!!hp&&!!rk&&hp.dk===rk&&hp.role==='cat'&&!!S.on[rk]&&(!bd||bd===HR.baud),hold=held[pc.port];\n const catWhy=!pc.rig?'catNoRig':pc.rig===HRDR?(hrdUp?'':'catNoHrd'):hold&&hold!=='wsjtx'?'catBusy':")
rep(" return{pk,seen,chg,ports,audio,unk,cat,catWhy,rx,txAud,key,keyWhy,dlink,mn,has}}"," return{pk,seen,chg,ports,audio,unk,cat,catWhy,rx,txAud,key,keyWhy,dlink,mn,has,hrdUp,held}}")
# --- pcSet / pcAct
rep(" pc[k]=v;if(['rig','port','baud'].includes(k))pc.cat=null;S.msg=null;",
    " if(k==='hrd.port'||k==='hrd.baud'){rel('hrd');pc.hrd={...pc.hrd,on:false,[k.slice(4)]:v};S.msg=null;return}\n if(k==='dm'||k==='js'){rel(k);pc[k]=v;pc[k+'ok']=null;S.msg=null;return}\n pc[k]=v;if(['rig','port','baud'].includes(k)){pc.cat=null;rel('wsjtx')}S.msg=null;")
rep("if(P.cat){pc.cat='ok';S.flags.cat=true;return say('catOk',{r:IT[rk].d.model,p:pc.port,f:nf(GAME.mhz)},'ok')}",
    "if(P.cat){pc.cat='ok';S.flags.cat=true;if(pc.rig!==HRDR)pc.held[pc.port]='wsjtx';return say(pc.rig===HRDR?'catOkH':'catOk',{r:IT[rk].d.model,p:pc.port,f:nf(GAME.mhz)},'ok')}")
rep("return say(P.catWhy,{r:rk?IT[rk].d.model:'',p:pc.port,n:cp?cp.name:'',b:pc.baud,g:pc.rig},'bad')}",
    "return say(P.catWhy,{r:rk?IT[rk].d.model:'',p:pc.port,n:cp?cp.name:'',b:pc.baud,g:pc.rig,o:OWN[(pc.held||{})[pc.port]]||''},'bad')}\n if(k==='hrd'){const P=ev().pc,H=pc.hrd;if(v==='off'){rel('hrd');H.on=false;return say('hOffMsg',null)}\n  const cp=P.ports.find(p=>p.com===H.port),ho=pc.held[H.port],lk=rk&&LINK[IT[rk].d.id]||{},bd=lk.baud?P.mn[lk.baud]:null;\n  const why=!H.port?'hNoPort':!cp?'hGone':ho&&ho!=='hrd'?'pBusy':!rk||cp.dk!==rk||cp.role!=='cat'?'hPort':!S.on[rk]?'hOff':!H.baud?'hNoBaud':bd&&bd!==H.baud?'hBaud':'';\n  if(why){H.on=false;return say(why,{p:H.port,o:OWN[ho]||'',r:rk?IT[rk].d.model:'',b:H.baud},'bad')}\n  H.on=true;pc.held[H.port]='hrd';return say('hOk',{p:H.port,r:IT[rk].d.model},'ok')}\n if(k==='dm'||k==='js'){const src=pc[k],P=ev().pc,x=OWN[k];if(!src)return say('pNoSrc',{x},'bad');\n  if(src==='hrd'){if(!P.hrdUp){pc[k+'ok']='bad';return say('pNoHrd',{x},'bad')}pc[k+'ok']='ok';return say('pOkH',{x,r:IT[rk].d.model},'ok')}\n  const cp=P.ports.find(p=>p.com===src),ho=pc.held[src],why=!cp?'pGone':ho&&ho!==k?'pBusy':!rk||cp.dk!==rk||cp.role!=='cat'?'pPort':!S.on[rk]?'pOff':'';\n  if(why){pc[k+'ok']='bad';return say(why,{x,p:src,o:OWN[ho]||'',r:rk?IT[rk].d.model:''},'bad')}\n  pc.held[src]=k;pc[k+'ok']='ok';return say('pOk',{x,r:IT[rk].d.model,p:src},'ok')}")
rep("S.flags.tune=true;const mk=rf.mk","S.flags.tune=true;if(pc.rig===HRDR)S.flags.tuneH=true;const mk=rf.mk")
# --- panel
rep("['menu',rk&&IT[rk].d.menu?fill(LP.menu,{r:IT[rk].d.model}):LP.menu0]];","['menu',rk&&IT[rk].d.menu?fill(LP.menu,{r:IT[rk].d.model}):LP.menu0],...(M().hrd?[['prg',LP.prg]]:[])];")
rep("${sel('rig',RIGS.map(r=>[r,r]),pc.rig,'Rig')}${sel('port',coms,pc.port,'Serial Port')}${sel('baud',WSJ.radio.baud.map(b=>[String(b),String(b)]),pc.baud,'Baud Rate')}</div>`;",
    "${sel('rig',(M().hrd?[...RIGS,HRDR]:RIGS).map(r=>[r,r]),pc.rig,'Rig')}${sel('port',coms,pc.port,'Serial Port',pc.rig===HRDR)}${sel('baud',WSJ.radio.baud.map(b=>[String(b),String(b)]),pc.baud,'Baud Rate',pc.rig===HRDR)}</div>${pc.rig===HRDR?`<p class=\"note\">${esc(LP.hnote)}</p>`:''}`;")
rep(" else if(pc.tab==='wsjt'){"," else if(pc.tab==='prg'){const coms=P.ports.map(p=>[p.com,p.com]),HR=pc.hrd,srcs=[...coms,['hrd',LP.hrdSrc]];\n  h+=`<div class=\"ws\"><h3>HRD Rig Control</h3><div class=\"row\">${sel('hrd.port',coms,HR.port,LP.hport)}${sel('hrd.baud',WSJ.radio.baud.map(b=>[String(b),String(b)]),HR.baud,LP.hspeed)}</div><div><button class=\"btn cat ${P.hrdUp?'ok':''}\" data-pc=\"hrd:${HR.on?'off':'on'}\">${esc(HR.on?LP.hoff:LP.hon)}</button> <span class=\"pst\">${P.hrdUp?'●':'○'} ${esc(P.hrdUp?fill(LP.hup,{p:HR.port}):LP.hdown)}</span></div>`;\n  for(const [q,n] of [['dm','DM780'],['js','JS8Call']])h+=`<h3>${n}</h3><div class=\"row\">${sel(q,srcs,pc[q],LP.prad)}</div><button class=\"btn cat ${pc[q+'ok']||''}\" data-pc=\"${q}:test\">${esc(LP.ptest)}</button>`;\n  h+='</div>'}\n else if(pc.tab==='wsjt'){")
# --- mission
rep(" {id:'gun',daily:1,",""" {id:'m5',hrd:1,items:[...DCI,'cpvu8','sw102','sw102hf','jpp','jbp','feed','pc','dgr','umb','umc','ub','uc','dr891'],open:['r1','pw','ant','acc','pc','ifc'],
  start:m5start,
  steps:[{ok:E=>!!E.pc&&E.pc.hrdUp,h:()=>({pc:'prg'})},{ok:E=>S.pc.cat==='ok'&&S.pc.rig===HRDR&&!!E.pc&&E.pc.hrdUp,h:()=>({pc:'wsjt',pcEl:'rig'})},
   {ok:E=>S.pc.dmok==='ok'&&S.pc.dm==='hrd'&&!!E.pc&&E.pc.hrdUp,h:()=>({pc:'prg'})},{ok:E=>S.pc.jsok==='ok'&&S.pc.js==='hrd'&&!!E.pc&&E.pc.hrdUp,h:()=>({pc:'prg'})},
   {ok:()=>!!S.flags.tuneH,h:E=>nR(E)||{pc:'wsjt',pcEl:'tune'}}],
  winO:E=>{const r=IT[R1()].d;return{r:r.model,p:S.pc.hrd.port,w:r.tx_power_max_w}}},
 {id:'gun',daily:1,""")
rep("const nR=E=>!R1()?","""// mission 5 starts from a working station: the radio, WSJT-X already holding the radio's port, DM780 pointed at the same port
function m5start(){const rk=(SAVE.m4&&SAVE.m4.place&&SAVE.m4.place.r1)||'ic705',b=gunBench(rk);b.pc.tab='prg';b.pc.cat='ok';b.pc.held={[b.pc.port]:'wsjtx'};b.pc.dm=b.pc.port;b.meta={};return b}
const nR=E=>!R1()?""")
# --- texts (TR)
rep(" gun:{name:'Arızayı bul',lv:()=>`Günlük",""" m5:{name:'Telsiz kontrolü',lv:'Görev 5 · Telsiz kontrolü',h1:'Portu tek program açsın',goal:()=>`Masadaki ${R1()?IT[R1()].d.model:'telsiz'} çalışıyor ve WSJT-X onu yönetiyor. DM780 ve JS8Call de aynı telsizi kullanmak istiyor. Bilgisayarın Programlar sekmesinde üçünü de telsize bağla; sonra WSJT-X ile Tune yap.`,
   how:['Programlar sekmesi: HRD Rig Control, DM780, JS8Call','WSJT-X ayarında telsiz seçimi','Her programda Test düğmesi'],
   steps:()=>[['HRD Rig Control telsizin portunu açsın','Programlar › HRD Rig Control › Bağlan.'],['WSJT-X telsizi HRD üzerinden görsün','WSJT-X › Radio › Test CAT.'],['DM780 telsize bağlansın','Programlar › DM780 › Test.'],['JS8Call telsize bağlansın','Programlar › JS8Call › Test.'],['WSJT-X ile Tune','HRD üzerinden yayına geçsin.']],
   win:o=>`Tek kapı! HRD Rig Control ${o.p} portunu açtı; WSJT-X, DM780 ve JS8Call ${o.r} telsizine ona bağlanarak ulaşıyor. Tune ile ${o.w} W çıktı.`},
 gun:{name:'Arızayı bul',lv:()=>`Günlük""")
rep(" pcp:{t:'Bilgisayar',"," pcp:{prg:'Programlar',hport:'Telsiz portu',hspeed:'Hız',hon:'Bağlan',hoff:'Bağlantıyı kes',hup:'Bağlı · {p}',hdown:'Bağlı değil',prad:'Telsiz bağlantısı',ptest:'Test',hrdSrc:'HRD Rig Control · localhost:7809',hnote:'WSJT-X telsizle HRD Rig Control üzerinden (Network Server localhost:7809) konuşur; seri port ve hız burada kullanılmaz.',t:'Bilgisayar',")
rep("  drvOk:'{n} kuruldu.',","""  catBusy:'Test CAT kırmızı: {p} portu {o} tarafından açık. Bir seri portu aynı anda yalnız bir program açabilir.',catNoHrd:'Test CAT kırmızı: HRD Rig Control\\'a (localhost:7809) ulaşılamadı. Çalışmıyor ya da telsize bağlı değil.',catOkH:'Test CAT yeşil: WSJT-X, HRD Rig Control üzerinden {r} ile konuşuyor, {f} MHz okundu.',
  hNoPort:'HRD Rig Control: telsiz portu seçilmedi.',hGone:'HRD Rig Control: {p} listede yok.',hPort:'HRD Rig Control: {p} portundan telsiz yanıt vermedi.',hOff:'HRD Rig Control: {r} kapalı, yanıt yok.',hNoBaud:'HRD Rig Control: hız seçilmedi.',hBaud:'HRD Rig Control: {p} doğru telsize gidiyor ama yanıt yok. {b} bps telsizin CAT hızıyla uyuşuyor mu?',
  hOk:'HRD Rig Control {p} portunu açtı: {r} bağlı. Diğer programlar artık ona bağlanabilir (localhost:7809).',hOffMsg:'HRD Rig Control bağlantıyı kesti; port boşta.',pBusy:'{p} portu {o} tarafından açık: erişim reddedildi. Bir seri portu aynı anda yalnız bir program açabilir.',
  pNoSrc:'{x}: telsiz bağlantısı seçilmedi.',pNoHrd:'{x}: HRD Rig Control\\'a (localhost:7809) ulaşılamadı. HRD telsize bağlı değil.',pOk:'{x}: {p} portundan {r} ile konuşuyor.',pOkH:'{x}: HRD Rig Control üzerinden {r} ile konuşuyor.',pGone:'{x}: {p} listede yok.',pPort:'{x}: {p} portundan telsiz yanıt vermedi.',pOff:'{x}: {r} kapalı, yanıt yok.',
  drvOk:'{n} kuruldu.',""",2) if False else None
open(p,'w').write(s)
