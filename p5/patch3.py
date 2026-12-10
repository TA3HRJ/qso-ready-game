P='./qsoready/src/head.js'
s=open(P).read()
def R(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:80]); s=s.replace(a,b)

# ---- state ----
R("const STYPE={r1:'radio',r2:'radio',pw:'power',ant:'ant',acc:'acc'},SKEY='qsor-p4';",
  "const STYPE={r1:'radio',r2:'radio',pw:'power',ant:'ant',acc:'acc',pc:'pc',ifc:'ifc'},SKEY='qsor-p4';")
R("const blank=()=>({view:'front',focus:null,place:{r1:null,r2:null,pw:null,ant:null,acc:null},out:{},att:{},on:{},tx:{},trip:false,won:false,hotTip:false,flags:{},meta:{},msg:null});",
  "const blank=()=>({view:'front',focus:null,place:{r1:null,r2:null,pw:null,ant:null,acc:null,pc:null,ifc:null},out:{},att:{},on:{},tx:{},trip:false,won:false,hotTip:false,flags:{},meta:{},msg:null,\n pc:{drv:[],rig:'',port:'',baud:'',ptt:'',pport:'',ain:'',aout:'',tab:'dev',cat:null,tune:false},menu:{}});")
R("const load=mid=>okS(SAVE[mid])?{...blank(),...SAVE[mid],place:{...blank().place,...SAVE[mid].place}}:fresh(mid);",
  "const load=mid=>okS(SAVE[mid])?{...blank(),...SAVE[mid],place:{...blank().place,...SAVE[mid].place},pc:{...blank().pc,...(SAVE[mid].pc||{})}}:fresh(mid);")
R("const rName=k=>IT[k].d.model,rFull=k=>IT[k].d.brand+' '+IT[k].d.model;",
  "const rName=k=>IT[k].d.model,rFull=k=>IT[k].d.brand+' '+IT[k].d.model,dName=k=>IT[k].kind==='pc'?t().pcN:IT[k].d.model;\n// devices on the bench that have a Sockets view: radios, then the computer and the interface\nconst desk=()=>[...radios(),...['pc','ifc'].map(k=>S.place[k]).filter(Boolean)];\nconst menuV=rk=>{const o={};(IT[rk].d.menu||[]).forEach(m=>o[m.id]=(S.menu[rk]||{})[m.id]??m.default);return o};\nconst audName=(id,dir)=>{const L=t().pcp;if(!id)return'—';const n=id==='rtk'?IT.pc.d.pc.audio:IT[id].d.usb.audio;return(dir==='out'?L.spk:L.mic)+' ('+n+')'};")

# ---- names and descriptions ----
R("function itemName(k){const i=IT[k],d=i.d,L=t();\n if(i.kind==='power')",
  "function itemName(k){const i=IT[k],d=i.d,L=t();\n if(i.kind==='pc')return L.pcName;\n if(i.kind==='power')")
R(" if(i.kind==='cable'){const cb=d.cable;if(cb.kind==='coax')",
  " if(i.kind==='cable'){const cb=d.cable,x=sc(cb.ends[0]),y=sc(cb.ends[1]);if(cb.kind==='usb')return fill(cb.data===false?L.chgName:L.usbName,{x,y});if(cb.kind==='audio')return fill(L.audName,{b:d.brand,m:d.model.split(' ')[0]});if(cb.kind==='coax')")
R(" if(i.kind==='radio')return fill(L.itemRad,{v:nf(d.power_in.v_nom),a:d.power_in.psu_min_a,rx:nf(d.power_in.rx_a),tx:nf(d.power_in.tx_a_max),c:sc(antPort(d).conn)});",
  " if(i.kind==='radio')return fill(L.itemRad,{v:nf(d.power_in.v_nom),a:d.power_in.psu_min_a,rx:nf(d.power_in.rx_a),tx:nf(d.power_in.tx_a_max),c:sc(antPort(d).conn)})+(CUR==='m4'&&d.usb?(d.usb.audio?L.usbYes:L.usbNo):'');\n if(i.kind==='pc')return fill(L.itemPC,{n:d.ports.filter(p=>p.conn==='usb-a').length});\n if(i.kind==='ifc')return fill(L.itemIfc,{p:d.usb.ptt,j:d.ports.filter(p=>p.conn==='jack35').map(p=>p.label).join(', ')});")
R(" const cb=d.cable;if(cb.kind==='coax'){const db=lossDb(k);",
  " const cb=d.cable;if(cb.kind==='usb')return fill(cb.data===false?L.itemChg:L.itemUsb,{m:nf(cb.len_m)});if(cb.kind==='audio')return fill(L.itemAud,{x:connName(cb.ends[0]),y:connName(cb.ends[1])});\n if(cb.kind==='coax'){const db=lossDb(k);")
R(" if(forR(d))return fill(L.plugOf,{r:forR(d)});\n",
  " if(forR(d))return fill(L.plugOf,{r:forR(d)});\n if(d.cable.kind==='usb')return sc(n.conn)+' · '+(d.cable.data===false?L.chgS:nf(d.cable.len_m)+' m');if(d.cable.kind==='audio')return sc(n.conn)+' · '+d.model.split(' ')[0];\n")
R("IT[d].kind==='power'?t().psu+' '+p.label+(p.conn==='dc-term'?' '+t().term:''):IT[d].d.model+' '+p.label};",
  "IT[d].kind==='power'?t().psu+' '+p.label+(p.conn==='dc-term'?' '+t().term:''):dName(d)+' '+p.label};")

# ---- evaluation ----
R("function ev(){const pk=S.place.pw,",
r"""// what the computer sees and what works: COM ports, sound devices, CAT, receive audio, transmit audio, PTT
function pcEv(){const pk=S.place.pc;if(!pk)return null;const seen=[],chg=[],ports=[],audio=[],unk=[];
 for(const c in CAB){const cb=IT[c].d.cable;if(!S.out[c]||cb.kind!=='usb')continue;const a=CAB[c].map(e=>S.att[e]);if(!a[0]||!a[1])continue;
  const i=a.findIndex(x=>x.startsWith(pk+'.'));if(i<0||a[1-i].startsWith(pk+'.'))continue;const o=a[1-i],dk=o.split('.')[0];
  if(!slotOf(dk)||!IT[dk].d.usb||sockPort(o).sig!=='usb')continue;(cb.data===false?chg:seen).push(dk)}
 for(const dk of seen){const u=IT[dk].d.usb;if(u.audio)audio.push({id:dk,name:u.audio});
  if(S.pc.drv.some(n=>(DRV.find(x=>x.n===n)||{}).chip===u.chip))u.serial.forEach((p,j)=>ports.push({com:'COM'+(COM0[dk]+j),dk,sid:p.id,name:p.name,role:p.role}));else unk.push(dk)}
 const rk=R1(),pc=S.pc,mn=rk?menuV(rk):{},lk=rk&&LINK[IT[rk].d.id]||{},PO=n=>ports.find(p=>p.com===n),cp=PO(pc.port),bd=lk.baud?mn[lk.baud]:null;
 const catWhy=!pc.rig?'catNoRig':!pc.port?'catNoPort':!cp?'catGone':!pc.baud?'catNoBaud':!rk||cp.dk!==rk||cp.role!=='cat'?'catPort':!S.on[rk]?'catOff':pc.rig!==rFull(rk)?'catRig':bd&&bd!==pc.baud?'catBaud':'',cat=!catWhy;
 const dlink=!!rk&&slotOf('dgr')&&Object.keys(CAB).some(c=>{if(!S.out[c]||IT[c].d.cable.kind!=='audio')return false;const a=CAB[c].map(e=>S.att[e]);return a.includes('dgr.audio')&&a.some(x=>x&&x.startsWith(rk+'.')&&sockPort(x).conn==='mdin6')});
 const has=id=>id==='rtk'||audio.some(a=>a.id===id),via=id=>!!rk&&(id===rk?audio.some(a=>a.id===rk):id==='dgr'&&seen.includes('dgr')&&!!dlink);
 const rx=!!rk&&!!S.on[rk]&&has(pc.ain)&&via(pc.ain);
 const txAud=!!rk&&has(pc.aout)&&via(pc.aout)&&(pc.aout===rk?!!lk.txUsb&&lk.txUsb(mn):!!lk.dataIn&&lk.dataIn(mn));
 let key=false,keyWhy='';const m=pc.ptt;
 if(m==='CAT'){key=cat;if(!cat)keyWhy='tCatPtt'}else if(m==='VOX')keyWhy='tVox';
 else if(m==='RTS'||m==='DTR'){const pp=PO(pc.pport);if(!pp)keyWhy='tNoPport';else if(pp.dk===rk)key=!!lk.key&&lk.key(pp,m,mn);else if(pp.dk==='dgr')key=m===IT.dgr.d.usb.ptt&&!!dlink&&!!lk.dataKey&&lk.dataKey(mn);if(!key&&!keyWhy)keyWhy='tNoKey'}
 else keyWhy='tNoPtt';
 return{pk,seen,chg,ports,audio,unk,cat,catWhy,rx,txAud,key,keyWhy,dlink,mn,has}}
function ev(){const pk=S.place.pw,""")
R(" return{pk,P,mains,live,R,load:Math.round(load*10)/10,revAny,rf:rfEv()}}",
  " return{pk,P,mains,live,R,load:Math.round(load*10)/10,revAny,rf:rfEv(),pc:pcEv()}}")
R(" E=ev();if(S.on[E.pk]&&E.mains&&E.revAny)say('rev',null,'bad');",
  " if(S.pc.tune){const rk=R1(),P=ev().pc;if(!rk||!S.tx[rk]||!P||!P.key){S.pc.tune=false;if(rk&&S.tx[rk]){S.tx[rk]=false;say('tuneLost',RO(rk),'bad')}}}\n E=ev();if(S.on[E.pk]&&E.mains&&E.revAny)say('rev',null,'bad');")

# ---- geometry ----
R(" o.tray.h=Math.max(1,rows)*70+16;",
  " {const r2=o.slots.r2;o.slots.pc={x:r2.x,y:r2.y,w:r2.w*.62,h:r2.h};o.slots.ifc={x:r2.x+r2.w*.65,y:r2.y,w:r2.w*.35,h:r2.h}}\n o.tray.h=Math.max(1,rows)*70+16;")
R("const sockView=()=>S.view==='sock'&&radios().length>0;\nconst focusR=()=>{const rs=radios();",
  "const sockView=()=>S.view==='sock'&&desk().length>0;\nconst focusR=()=>{const rs=desk();")
open(P,'w').write(s);print('ok')
