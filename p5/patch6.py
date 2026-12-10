P='./qsoready/src/head.js'
s=open(P).read()
def R(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:80]); s=s.replace(a,b)
s=s.replace("CUR==='m4'&&d.usb","isPC()&&d.usb").replace("if(CUR==='m4'){const W=DEV['wsjt-x'];","if(isPC()){const W=DEV['wsjt-x'];")

# ---- daily mission ----
R("const nR=E=>!R1()?{slot:'r1',items:RADIOS}:needOn(R1(),E);",
r"""const nR=E=>!R1()?{slot:'r1',items:RADIOS}:needOn(R1(),E);
const isPC=()=>M().open.includes('pc');
// ---- daily "find the fault": a working station from mission 4, the day's seed breaks it in four places ----
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dayNo=ds=>Math.round((Date.UTC(+ds.slice(0,4),+ds.slice(5,7)-1,+ds.slice(8,10))-Date.UTC(2026,11,1))/864e5)+1;
function rng(seed){let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return(h>>>0)/4294967296}}
const leadTo=(pw,n,same)=>pw+'.'+IT[pw].d.ports.find(q=>q.dir==='out'&&q.pol&&(same?q.pol===n.leg.pol:q.pol!==n.leg.pol)&&mates(n.conn,q.conn)).id;
function gunBench(rk){const ft=rk==='ft891',pw=ft?'psu25':'psu10',c=cabFor(rk),j=jumperFor(rk),ap=antPort(IT[rk].d),je=CAB[j],ri=je.findIndex(e=>mates(END[e].conn,ap.conn)),u=ft?'ub':'umb';
 const b={place:{r1:rk,pw,ant:'cpvu8',acc:'sw102hf',pc:'pc'},out:{[c]:true,[j]:true,feed:true,[u]:true},att:{cord:'wall'},on:{[pw]:true,[rk]:true,sw102hf:true},menu:{},
  pc:{drv:[IT[rk].d.usb.driver],rig:rFull(rk),port:'COM'+COM0[rk],baud:ft?'4800':'19200',ptt:'CAT',pport:'',ain:rk,aout:rk,tab:'wsjt'}};
 CAB[c].forEach(e=>{const n=END[e];b.att[e]=n.leg?leadTo(pw,n,1):rk+'.'+dcPort(IT[rk].d).id});
 b.att[je[ri]]=rk+'.'+ap.id;b.att[je[1-ri]]='sw102hf.tx';b.att[CAB.feed[0]]='sw102hf.ant';b.att[CAB.feed[1]]='cpvu8.feed';b.att[CAB[u][0]]=rk+'.usb';b.att[CAB[u][1]]='pc.usb1';
 if(ft){b.place.ifc='dgr';b.out.uc=b.out.dr891=true;Object.assign(b.att,{[CAB.uc[0]]:'dgr.usb',[CAB.uc[1]]:'pc.usb2',[CAB.dr891[0]]:'dgr.audio',[CAB.dr891[1]]:'ft891.data'});b.pc.ain=b.pc.aout='dgr'}
 return b}
const PC_=E=>E.pc||{};
// g: power / antenna / computer; k: one fault per kind; r: which radio it applies to; a: break the bench; x: fixed again
const FAULTS={
 mains:{g:'pw',a:b=>{delete b.att.cord},x:E=>E.mains},
 rev:{g:'pw',a:(b,rk)=>CAB[cabFor(rk)].forEach(e=>{const n=END[e];if(n.leg)b.att[e]=leadTo(b.place.pw,n,0)}),x:(E,rk)=>!E.revAny&&E.R[rk].leads},
 small:{g:'pw',r:rk=>rk==='ft891',a:b=>{b.place.pw='psu10';delete b.on.psu25;b.on.psu10=true;for(const e in b.att)b.att[e]=b.att[e].replace(/^psu25\./,'psu10.')},x:(E,rk)=>!!E.pk&&IT[E.pk].d.output.a_peak>=IT[rk].d.power_in.tx_a_max},
 dc:{g:'pw',a:(b,rk)=>{delete b.att[CAB[cabFor(rk)].find(e=>!END[e].leg)]},x:(E,rk)=>E.R[rk].plug},
 feed:{g:'ant',a:b=>{delete b.att[CAB.feed[1]]},x:E=>E.rf.ok},
 mrev:{g:'ant',a:(b,rk)=>{const k=CAB[jumperFor(rk)].find(e=>b.att[e]==='sw102hf.tx');b.att[k]='sw102hf.ant';b.att[CAB.feed[0]]='sw102hf.tx'},x:E=>E.rf.thru},
 mvu:{g:'ant',a:b=>{b.place.acc='sw102';for(const e in b.att)b.att[e]=b.att[e].replace(/^sw102hf\./,'sw102.');delete b.on.sw102hf;b.on.sw102=true},x:E=>!!E.rf.mk&&inBand(IT[E.rf.mk].d,GAME.mhz)},
 moff:{g:'ant',a:b=>{b.on.sw102hf=false},x:E=>!!E.rf.mk&&!!S.on[E.rf.mk]},
 chg:{g:'pc',k:'usb',r:rk=>rk==='ic705',a:b=>{b.out.umb=false;b.out.umc=true;CAB.umb.forEach((e,i)=>{b.att[CAB.umc[i]]=b.att[e];delete b.att[e]})},x:(E,rk)=>!!PC_(E).seen&&E.pc.seen.includes(rk)},
 drv:{g:'pc',k:'usb',a:b=>{b.pc.drv=[]},x:(E,rk)=>!!PC_(E).ports&&E.pc.ports.some(p=>p.dk===rk)},
 port:{g:'pc',k:'cat',a:b=>{b.pc.port='COM'+(+b.pc.port.slice(3)+1)},x:E=>!!PC_(E).cat},
 rig:{g:'pc',k:'cat',a:(b,rk)=>{b.pc.rig=rk==='ic705'?'Icom IC-7300':'Yaesu FT-991'},x:E=>!!PC_(E).cat},
 baud:{g:'pc',k:'cat',r:rk=>rk==='ft891',a:b=>{b.menu.ft891={...b.menu.ft891,cat_rate:'9600'}},x:E=>!!PC_(E).cat},
 ain:{g:'pc',k:'rx',a:b=>{b.pc.ain='rtk'},x:E=>!!PC_(E).rx},
 jack:{g:'pc',k:'rx',r:rk=>rk==='ft891',a:b=>{b.att[CAB.dr891[0]]='dgr.cat'},x:E=>!!PC_(E).dlink},
 aout:{g:'pc',k:'tx',a:b=>{b.pc.aout='rtk'},x:E=>!!PC_(E).txAud},
 dmod:{g:'pc',k:'tx',r:rk=>rk==='ic705',a:b=>{b.menu.ic705={...b.menu.ic705,data_mod:'MIC'}},x:E=>!!PC_(E).txAud},
 din:{g:'pc',k:'tx',r:rk=>rk==='ft891',a:b=>{b.menu.ft891={...b.menu.ft891,data_in:'MIC'}},x:E=>!!PC_(E).txAud},
 ptt:{g:'pc',k:'ptt',a:(b,rk)=>{b.pc.ptt='RTS';b.pc.pport='COM'+COM0[rk]},x:E=>!!PC_(E).key}};
const GICON={pw:'⚡',ant:'📡',pc:'💻'};
function gunStart(){const day=today(),rnd=rng('qsoready-'+day),pick=a=>a[Math.floor(rnd()*a.length)],rk=rnd()<.5?'ic705':'ft891',b=gunBench(rk),f=[];
 const pool=g=>Object.keys(FAULTS).filter(id=>FAULTS[id].g===g&&(!FAULTS[id].r||FAULTS[id].r(rk))&&!f.some(x=>FAULTS[x].k&&FAULTS[x].k===FAULTS[id].k)&&!f.includes(id));
 for(const g of['pw','ant','pc','pc'])f.push(pick(pool(g)));
 f.forEach(id=>FAULTS[id].a(b,rk));
 if(['mains','rev','dc'].some(id=>f.includes(id)))b.on[rk]=false;
 b.meta={day,f,fx:[],mv:0};b.msg={k:'gunIntro',o:{n:f.length},kind:''};return b}
const fmtT=ms=>{const s=Math.max(0,Math.round(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function tick(){if(M().daily&&!S.won){S.meta.mv=(S.meta.mv||0)+1;if(!S.meta.t0)S.meta.t0=Date.now()}}""")
R("  winO:E=>{const r=IT[R1()].d,pc=S.pc,P=E.pc;return{r:r.model,p:pc.port,b:pc.baud,t:pc.ptt+(pc.ptt==='RTS'||pc.ptt==='DTR'?' · '+pc.pport:''),o:audName(pc.aout,'out'),w:r.tx_power_max_w}}}];",
r"""  winO:E=>{const r=IT[R1()].d,pc=S.pc,P=E.pc;return{r:r.model,p:pc.port,b:pc.baud,t:pc.ptt+(pc.ptt==='RTS'||pc.ptt==='DTR'?' · '+pc.pport:''),o:audName(pc.aout,'out'),w:r.tx_power_max_w}}},
 {id:'gun',daily:1,items:[...DCI,'cpvu8','sw102','sw102hf','jpp','jbp','feed','pc','dgr','umb','umc','ub','uc','dr891'],open:['r1','pw','ant','acc','pc','ifc'],
  start:()=>gunStart(),
  steps:[{ok:()=>!!R1()&&!!S.on[R1()],h:()=>({})},{ok:E=>S.pc.cat==='ok'&&!!E.pc&&E.pc.cat,h:()=>({})},{ok:E=>!!E.pc&&E.pc.rx,h:()=>({})},{ok:()=>!!S.flags.swr,h:()=>({})}],
  winO:E=>{const r=IT[R1()].d,m=S.meta;return{n:m.f.length,mv:m.mv||0,tm:fmtT((m.t1||Date.now())-(m.t0||Date.now())),r:r.model,w:r.tx_power_max_w,s:nf(GAME.swr['diamond-cp-vu8']),no:dayNo(m.day)}}}];""")

# state: fresh copies pc, menu and a start message; the daily save only lasts its day
R("function fresh(mid){const m=MISSIONS.find(x=>x.id===mid),s=blank(),st=m.start?m.start():{};for(const k of['place','out','att','on','meta'])Object.assign(s[k],st[k]||{});return s}",
  "function fresh(mid){const m=MISSIONS.find(x=>x.id===mid),s=blank(),st=m.start?m.start():{};for(const k of['place','out','att','on','meta','pc','menu'])Object.assign(s[k],st[k]||{});if(st.msg)s.msg=st.msg;return s}")
R("const load=mid=>okS(SAVE[mid])?",
  "const load=mid=>okS(SAVE[mid])&&(mid!=='gun'||SAVE[mid].meta.day===today())?")
R("if(!S.won&&curStep(ev())<0){S.won=true;WON[CUR]=true;S.winO=M().winO(ev());say('win',null,'ok')}}",
  "if(M().daily&&!S.won){const E=ev(),rk=R1();if(rk)for(const id of S.meta.f)if(!S.meta.fx.includes(id)&&FAULTS[id].x(E,rk))S.meta.fx.push(id)}\n if(!S.won&&curStep(ev())<0){S.won=true;if(M().daily){S.meta.t1=Date.now();S.meta.f.forEach(id=>{if(!S.meta.fx.includes(id))S.meta.fx.push(id)})}WON[CUR]=M().daily?S.meta.day:true;S.winO=M().winO(ev());say('win',null,'ok')}}")
R(" S.flags.tune=true;const mk=rf.mk,md=mk&&IT[mk].d,w=IT[rk].d.tx_power_max_w;\n if(rf.thru&&S.on[mk]&&inBand(md,GAME.mhz))return say(",
  " S.flags.tune=true;const mk=rf.mk,md=mk&&IT[mk].d,w=IT[rk].d.tx_power_max_w;\n if(rf.thru&&S.on[mk]&&inBand(md,GAME.mhz)){S.flags.swr=true;return say(")
R("'tOk',{...o,w,m:md.model,s:nf(GAME.swr[IT[rf.ak].d.id])},'ok');\n say('tOkN'","'tOk',{...o,w,m:md.model,s:nf(GAME.swr[IT[rf.ak].d.id])},'ok')}\n if(rf.thru&&S.on[mk])return say('mRange',{...o,m:md.model,lo:nf(md.rf.range_mhz[0][0]),hi:nf(md.rf.range_mhz[0][1]),f:nf(GAME.mhz)},'bad');if(rf.thru)return say('mOff',{...o,m:md.model},'bad');\n say('tOkN'")
# move counter
R("function drop(src,tgt){const[k,id]=src.split(':');","function drop(src,tgt){const[k,id]=src.split(':');if(tgt)tick();")
R("function act(a,hold){const E=ev(),[kind,rk]=a.split(':');","function act(a,hold){const E=ev(),[kind,rk]=a.split(':');if(kind!=='focus')tick();")
R("function pcSet(k,v){const pc=S.pc,rk=R1();","function pcSet(k,v){const pc=S.pc,rk=R1();tick();")
R("function pcAct(a){const pc=S.pc,[k,v]=a.split(':'),rk=R1();","function pcAct(a){const pc=S.pc,[k,v]=a.split(':'),rk=R1();if(k!=='tab')tick();")
# mission bar: the daily is done only today
R("class=\"${WON[m.id]?'done':''}\" ${m.soon?'disabled':''}><b>${WON[m.id]?'✓':i+1}</b>",
  "class=\"${wonM(m)?'done':''}\" ${m.soon?'disabled':''}><b>${wonM(m)?'✓':m.daily?'★':i+1}</b>")
R("const mtext=(ML,k)=>","const wonM=m=>m.daily?WON[m.id]===today():!!WON[m.id];\nconst mtext=(ML,k)=>")
R(" renderPC(L,E,H);draw();persist()}"," renderPC(L,E,H);renderShare(L);draw();persist()}")
open(P,'w').write(s);print('ok')
