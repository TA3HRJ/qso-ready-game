#!/usr/bin/env python3
"""patch22: router + LAN cable + Wi-Fi join + Network tab + mission 8 (network and remote control).
Runs on qsoready/src/head.js and qsoready/build.py. Every anchor must occur exactly once."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = R + '/qsoready/src/head.js'
B = R + '/qsoready/build.py'

def sub(path, old, new, cnt=1):
    s = open(path, encoding='utf-8').read()
    n = s.count(old)
    assert n == cnt, f'{path}: anchor x{n} (want {cnt}): {old[:70]!r}'
    open(path, 'w', encoding='utf-8').write(s.replace(old, new))

# ---------------- build.py ----------------
sub(B, "'diamond-mx-62m', 'diamond-mx-2000']",
    "'diamond-mx-62m', 'diamond-mx-2000',\n        'icom-ic-7610', 'icom-ic-9700', 'icom-ic-7610-dc', 'icom-ic-9700-dc', 'generic-router-wifi', 'generic-lan-cat5e-2m']")
sub(B, "'software', 'specs']", "'software', 'specs', 'network']")
sub(B, "CAT = {'src': 'ShackVault', 'ver': T['schema_version'], 'dev': dev, 'conn': conn}",
    "hrd = sorted({(r['brand'] + ' ' + r['model']) for r in D.values() if r['type'] == 'transceiver'})\n"
    "CAT = {'src': 'ShackVault', 'ver': T['schema_version'], 'dev': dev, 'conn': conn, 'hrd': hrd}")

# ---------------- engine: catalog keys ----------------
sub(J, "jpp2:'generic-coax-rg58-pl259-pl259-1m'};",
    "jpp2:'generic-coax-rg58-pl259-pl259-1m',\n ic7610:'icom-ic-7610',ic9700:'icom-ic-9700',dc7610:'icom-ic-7610-dc',dc9700:'icom-ic-9700-dc',router:'generic-router-wifi',lan1:'generic-lan-cat5e-2m',lan2:'generic-lan-cat5e-2m',lan3:'generic-lan-cat5e-2m'};")
sub(J, "multiplexer:'acc',cable:'cable'", "multiplexer:'acc',router:'acc',cable:'cable'")
sub(J, "\nconst mates=(a,b)=>", "\nconst ROUTERS=ofKind('acc').filter(k=>IT[k].d.type==='router'),LANS=Object.keys(REC).filter(k=>DEV[REC[k]].type==='cable'&&DEV[REC[k]].cable.kind==='lan'),HRDL=CAT.hrd||[];\nconst mates=(a,b)=>")
sub(J, "DCN=[...DCI,'ic7300','v71a','dc7300','pg20'];", "DCN=[...DCI,'ic7300','v71a','dc7300','pg20','ic7610','ic9700','dc7610','dc9700'];")
sub(J, "p=r==='ic7300'?'psu25':'psu10';", "p=['ic7300','ic7610','ic9700'].includes(r)?'psu25':'psu10';")

# ---------------- state ----------------
sub(J, "menu:{},log:{src:{},fwd:false,up:{},tested:{}}});",
    "menu:{},net:{w:{},ws:{},nc:{},hrd:{rig:'',ip:'',port:'',on:false},srv:{on:false,port:''}},log:{src:{},fwd:false,up:{},tested:{}}});")
sub(J, "'pc','menu','log'])Object.assign(s[k],st[k]||{})", "'pc','menu','net','log'])Object.assign(s[k],st[k]||{})")
sub(J, "pc:{...blank().pc,...(SAVE[mid].pc||{})}}:fresh(mid)", "pc:{...blank().pc,...(SAVE[mid].pc||{})},net:{...blank().net,...(SAVE[mid].net||{})}}:fresh(mid)")

# ---------------- network engine ----------------
NETJS = r"""// ---- mission 8: network. The router hands out addresses (DHCP); a radio answers HRD only on its own address and its control port ----
const NETSSID=['QSO-Ready','KOMSU_5G'],NET=k=>IT[k].d.network||null,lanPort=d=>d.ports.find(p=>p.conn==='rj45-lan');
const wlanOf=dk=>IT[dk].kind==='pc'||!!(NET(dk)&&NET(dk).wlan),ipOf=dk=>IT[dk].kind==='pc'?'192.168.1.20':'192.168.1.'+(31+RADIOS.indexOf(dk));
function netEv(){const mk=S.place.acc;if(!mk||IT[mk].d.type!=='router')return null;const Lk={};
 for(const c of LANS)if(S.out[c]){const[a,b]=CAB[c].map(e=>S.att[e]);if(a&&b){Lk[a]=b;Lk[b]=a}}
 const nd=IT[mk].d.network,N=S.net,dev={},pk=S.place.pc;
 for(const dk of[pk,...radios()].filter(Boolean)){const d=IT[dk].d,isP=IT[dk].kind==='pc',lp=lanPort(d),n=NET(dk),up=isP||!!S.on[dk],t=lp&&Lk[dk+'.'+lp.id],lan=!!t&&t.startsWith(mk+'.'),
   wifi=!!N.w[dk]&&N.w[dk]===nd.ssid&&wlanOf(dk),fixed=!isP&&!!n&&n.dhcp===false,via=up?(lan?'lan':wifi?'wifi':null):null;
  dev[dk]={via,ip:via&&!fixed?ipOf(dk):null,fixed:via&&fixed?n.fixed_ip:null,port:via==='lan'?t.slice(mk.length+1):null}}
 const nr=radios().find(k=>NET(k)&&NET(k).control_port),H=N.hrd,pd=pk&&dev[pk],rd=nr&&dev[nr];
 const hrdWhy=!H.rig?'nNoRig':!pd||!pd.via?'nNoPc':!nr?'nNoRadio':!S.on[nr]?'nRigOff':!rd.via?'nRigNet':H.rig!==rFull(nr)?'nRig':H.ip!==rd.ip?'nIp':!N.nc[nr]?'nNc':String(NET(nr).control_port)!==H.port?'nPort':'';
 const hrdUp=!!H.on&&!hrdWhy;return{mk,dev,nr,hrdWhy,hrdUp,srvUp:hrdUp&&!!N.srv.on&&N.srv.port==='7805'}}
function netSet(k,v){const N=S.net;S.msg=null;
 if(k.startsWith('ws.')){N.ws[k.slice(3)]=v;return}
 if(k==='hrd.rig'||k==='hrd.ip'||k==='hrd.port'){N.hrd={...N.hrd,on:false,[k.slice(4)]:v};return}
 if(k==='srv.port')N.srv={on:false,port:v}}
function netAct(a){const N=S.net,X=ev().net,[k,x]=a.split(':');
 if(k==='join'){const ssid=N.ws[x],nm=dName(x);if(!ssid)return say('nNoSsid',null,'bad');if(!X)return say('nNoRouter',null,'bad');const rs=IT[X.mk].d.network.ssid;
  if(ssid!==rs)return say('nWrong',{s:ssid,r:rs},'bad');if(IT[x].kind!=='pc'&&!S.on[x])return say('nJoinOff',{d:nm},'bad');N.w[x]=ssid;return say('nJoined',{d:nm,s:ssid},'ok')}
 if(k==='nc'){N.nc[x]=!N.nc[x];return say(N.nc[x]?'nNcOn':'nNcOff',{r:rName(x)},N.nc[x]?'ok':'')}
 if(k==='hrd'){if(x==='off'){N.hrd.on=false;return say('nHOff')}const w=X?X.hrdWhy:'nNoPc';
  if(w){N.hrd.on=false;return say(w,{r:X&&X.nr?rFull(X.nr):'',g:N.hrd.rig,ip:N.hrd.ip,p:N.hrd.port},'bad')}
  N.hrd.on=true;return say('nHOk',{r:rFull(X.nr),ip:N.hrd.ip,p:N.hrd.port},'ok')}
 if(k==='srv'){if(x==='off'){N.srv.on=false;return say('nSrvOff')}if(!N.srv.port)return say('nSrvNoPort',null,'bad');
  if(!X||!X.hrdUp){N.srv.on=false;return say('nSrvNoHrd',null,'bad')}N.srv.on=true;return say('nSrvOk',{p:N.srv.port},'ok')}
 if(k==='test'){if(!N.srv.on)return say('nTNoSrv',null,'bad');if(N.srv.port!=='7805')return say('nTPort',{p:N.srv.port},'bad');if(!X||!X.hrdUp)return say('nTNoHrd',null,'bad');
  S.flags.remote=true;return say('nTOk',{r:rFull(X.nr),f:nf(GAME.mhz)},'ok')}}
function m8start(){const ok=RADIOS.filter(k=>NET(k)&&NET(k).control_port),r=PICK&&PICK.r&&ok.includes(PICK.r)?PICK.r:'ic7610',p='psu25',b={place:{r1:r,pw:p,pc:'pc'},out:{},att:{cord:'wall'},on:{[p]:true,[r]:true},meta:{},pc:{tab:'net'}};
 const c=cabFor(r);b.out[c]=true;CAB[c].forEach(e=>{const n=END[e];b.att[e]=n.leg?p+'.'+IT[p].d.ports.find(z=>z.dir==='out'&&z.pol===n.leg.pol&&mates(n.conn,z.conn)).id:r+'.'+dcPort(IT[r].d).id});return b}
"""
sub(J, "// ---- mission 6: QSO log flow.", NETJS + "// ---- mission 6: QSO log flow.")
sub(J, "pc:pcEv(),mx:mxEv()}", "pc:pcEv(),mx:mxEv(),net:netEv()}")

# ---------------- mission 8 ----------------
M8 = r""" {id:'m8',net:1,items:[...DCN,'router','lan1','lan2','lan3','pc'],open:['r1','pw','acc','pc'],
  start:m8start,
  steps:[{ok:E=>!!E.net,h:()=>({slot:'acc',items:ROUTERS})},
   {ok:E=>!!E.net&&!!E.net.dev[S.place.pc]&&!!E.net.dev[S.place.pc].via,h:()=>({items:LANS,pc:'net',view:'sock'})},
   {ok:E=>!!E.net&&!!R1()&&!!E.net.dev[R1()]&&!!E.net.dev[R1()].via,h:()=>({items:LANS,pc:'net',view:'sock'})},
   {ok:E=>!!E.net&&!!E.net.nr&&!!S.net.nc[E.net.nr],h:()=>({pc:'net'})},
   {ok:E=>!!E.net&&E.net.hrdUp,h:()=>({pc:'net'})},
   {ok:E=>!!E.net&&E.net.srvUp,h:()=>({pc:'net'})},
   {ok:()=>!!S.flags.remote,h:()=>({pc:'net'})}],
  winO:E=>({r:rFull(E.net.nr),v:E.net.dev[E.net.nr].via,ip:S.net.hrd.ip,p:S.net.hrd.port})},
"""
sub(J, " {id:'sb',free:1,", M8 + " {id:'sb',free:1,")

# ---------------- names, descriptions, glyphs ----------------
sub(J, "if(!forR(d))return fill(L.ppName,{mm:nf(cb.mm2)});return fill(L.cabName,{m:short(d)})}",
    "if(cb.kind==='lan')return fill(L.net.lanName,{m:nf(cb.len_m)});if(!forR(d))return fill(L.ppName,{mm:nf(cb.mm2)});return fill(L.cabName,{m:short(d)})}")
sub(J, " if(i.kind==='acc'&&d.type==='multiplexer')return d.ports",
    " if(i.kind==='acc'&&d.type==='router')return fill(L.net.itemRt,{n:d.ports.length,s:d.network.ssid});\n if(i.kind==='acc'&&d.type==='multiplexer')return d.ports")
sub(J, " const cb=d.cable;if(cb.kind==='usb')return fill(cb.data===false?L.itemChg",
    " const cb=d.cable;if(cb.kind==='lan')return fill(L.net.itemLan,{m:nf(cb.len_m)});if(cb.kind==='usb')return fill(cb.data===false?L.itemChg")
sub(J, "'usb-a':9,'usb-c':7};", "'usb-a':9,'usb-c':7,'rj45-lan':9};")
sub(J, " if(c==='gnd-post')return`<path d=\"M${X(-6.5)}",
    " if(c==='rj45-lan')return`<rect x=\"${X(-9)}\" y=\"${Y(-7)}\" width=\"${r(18)}\" height=\"${r(14)}\" rx=\"2\" fill=\"#0b0c0f\" ${ol}/><rect x=\"${X(-5)}\" y=\"${Y(-3)}\" width=\"${r(10)}\" height=\"${r(8)}\" fill=\"#1d2025\"/><path d=\"M${X(-4)} ${Y(1)}v${r(4)}M${X(-1.3)} ${Y(1)}v${r(4)}M${X(1.3)} ${Y(1)}v${r(4)}M${X(4)} ${Y(1)}v${r(4)}\" stroke=\"#d4a017\" stroke-width=\"1.2\"/>`;\n if(c==='gnd-post')return`<path d=\"M${X(-6.5)}")
sub(J, " else if(c==='bnc-m')g=`<circle r=\"10\"",
    " else if(c==='rj45-lan-m')g=`<rect x=\"-11\" y=\"-8\" width=\"22\" height=\"16\" rx=\"3\" fill=\"#2a7fd1\" stroke=\"#9aa1ab\" stroke-width=\"1.5\"/><rect x=\"-6\" y=\"-8\" width=\"12\" height=\"5\" fill=\"#cfe3f7\"/><path d=\"M-4 2v5M-1.3 2v5M1.3 2v5M4 2v5\" stroke=\"#d4a017\" stroke-width=\"1.2\"/>`;\n else if(c==='bnc-m')g=`<circle r=\"10\"")
sub(J, "else if(cb.kind==='usb'||cb.kind==='audio')s+=`<path d=\"${sag(a,b,40)}\" stroke=\"${cb.kind==='usb'?'#6b7280':'#30343b'}\"",
    "else if(cb.kind==='usb'||cb.kind==='audio'||cb.kind==='lan')s+=`<path d=\"${sag(a,b,40)}\" stroke=\"${cb.kind==='usb'?'#6b7280':cb.kind==='lan'?'#2a7fd1':'#30343b'}\"")

# mini icons
sub(J, " if(i.kind==='acc'&&i.d.type==='multiplexer')return`<svg",
    " if(i.kind==='acc'&&i.d.type==='router')return`<svg viewBox=\"0 0 52 36\"><path d=\"M14 12L12 2M38 12L40 2\" stroke=\"#16181c\" stroke-width=\"2.5\"/><rect x=\"4\" y=\"12\" width=\"44\" height=\"20\" rx=\"4\" fill=\"#e9ecf0\" stroke=\"#16181c\" stroke-width=\"1.5\"/>${[0,1,2,3].map(j=>`<rect x=\"${11+j*8}\" y=\"20\" width=\"6\" height=\"7\" rx=\"1\" fill=\"#16181c\"/>`).join('')}<circle cx=\"9\" cy=\"17\" r=\"1.6\" fill=\"#3ad15a\"/></svg>`;\n if(i.kind==='acc'&&i.d.type==='multiplexer')return`<svg")
sub(J, " if(cb.kind==='coax'){const big=cb.len_m>=GAME.feedMin,e0=cb.ends[0];",
    " if(cb.kind==='lan')return`<svg viewBox=\"0 0 52 36\"><rect x=\"2\" y=\"12\" width=\"13\" height=\"12\" rx=\"2\" fill=\"#2a7fd1\" stroke=\"var(--ink)\"/><path d=\"M15 18C26 6,28 30,37 18\" fill=\"none\" stroke=\"#2a7fd1\" stroke-width=\"3\"/><rect x=\"37\" y=\"12\" width=\"13\" height=\"12\" rx=\"2\" fill=\"#2a7fd1\" stroke=\"var(--ink)\"/></svg>`;\n if(cb.kind==='coax'){const big=cb.len_m>=GAME.feedMin,e0=cb.ends[0];")

# router drawing + dispatch
DRAWR = r"""// router: four LAN sockets on the front, a Wi-Fi name, a lamp per used socket
function drawRouter(mk,r,E,rp){const d=IT[mk].d,w=Math.min(r.w,230),x0=r.x+(r.w-w)/2,y0=r.y+34,h=r.h-42,X=E.net;let s='';
 s+=`<text class="lb" x="${r.x+4}" y="${r.y+14}" font-size="13" font-weight="700" fill="var(--ink)">${esc(itemName(mk))}</text>`;
 s+=`<g data-drag="dev:${mk}" tabindex="0" role="button" aria-label="${esc(itemName(mk))}"><path d="M${x0+w*.2} ${y0}L${x0+w*.16} ${y0-24}M${x0+w*.8} ${y0}L${x0+w*.84} ${y0-24}" stroke="var(--d-ol)" stroke-width="5" stroke-linecap="round"/><rect x="${x0+3}" y="${y0+4}" width="${w}" height="${h}" rx="8" fill="var(--d-sh)"/><rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="8" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="1.5"/>`;
 const wf=X&&Object.values(X.dev).some(v=>v.via==='wifi');
 s+=`<text x="${x0+10}" y="${y0+16}" font-size="12" font-weight="800" fill="#fff">Wi-Fi ${esc(d.network.ssid)}${wf?' ◉':''}</text></g>`;
 d.ports.forEach((p,i)=>{const x=x0+w*(.14+i*.24),y=y0+h*.62,used=!!X&&Object.values(X.dev).some(v=>v.port===p.id);
  s+=sockG(p.conn,x,y);rp[mk+'.'+p.id]={x,y};G.socks.push({id:mk+'.'+p.id,x,y,r:13});
  s+=`<circle cx="${x}" cy="${y-16}" r="3.5" fill="${used?'#3ad15a':'#4a5160'}" pointer-events="none"/><text x="${x}" y="${y+25}" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" pointer-events="none">${esc(p.label)}</text>`});
 return s}
"""
sub(J, "function drawMeter(mk,r,E,rp){", DRAWR + "function drawMeter(mk,r,E,rp){")
sub(J, "(IT[S.place.acc].d.type==='multiplexer'?drawMux:drawMeter)", "(IT[S.place.acc].d.type==='multiplexer'?drawMux:IT[S.place.acc].d.type==='router'?drawRouter:drawMeter)")

# ---------------- PC panel: Network tab ----------------
sub(J, "...(M().hrd?[['prg',LP.prg]]:[])];",
    "...(M().hrd?[['prg',LP.prg]]:[]),...(M().net||M().free?[['net',L.net.tab]]:[])];\n if(M().net){tabs.splice(0,tabs.length,['net',L.net.tab]);pc.tab='net'}")
NETUI = r""" else if(pc.tab==='net'){const NL=L.net,N=S.net,X=E.net;
  if(!X)h+=`<p>${esc(NL.none)}</p>`;
  else{const nd=IT[X.mk].d.network,ids=Object.keys(X.dev),nrs=ids.filter(dk=>IT[dk].kind==='radio'&&NET(dk)&&NET(dk).control_port);
   h+=`<div class="dm"><h3>${esc(NL.t)} · ${esc(fill(NL.rt,{s:nd.ssid}))}</h3><ul>${ids.map(dk=>{const v=X.dev[dk];return li(dName(dk)+' · '+(v.via==='lan'?fill(NL.lan,{p:port(IT[X.mk].d,v.port).label}):v.via==='wifi'?NL.wifi:NL.off)+(v.ip?' · '+fill(NL.ip,{ip:v.ip}):v.fixed?' · '+fill(NL.fixed,{ip:v.fixed}):''),v.via?'':'none')}).join('')}</ul></div>`;
   h+=`<div class="ws"><h3>${esc(NL.wt)}</h3>`+ids.filter(wlanOf).map(dk=>{const j=N.w[dk];return`<div class="row">${sel('net.ws.'+dk,NETSSID.map(x=>[x,x===nd.ssid?x:x+' · '+NL.lock]),N.ws[dk]||'',dName(dk)+' · '+NL.ssid)}<button class="btn cat ${j?'ok':''}" data-pc="net:join:${dk}">${esc(j?fill(NL.in,{s:j}):NL.join)}</button></div>`}).join('');
   h+=nrs.map(dk=>`<div><button class="btn cat ${N.nc[dk]?'ok':''}" data-pc="net:nc:${dk}">${esc(NL.nct+' · '+rName(dk)+': '+(N.nc[dk]?NL.ncOn:NL.ncOff))}</button></div>`).join('');
   const ips=[...new Set(['192.168.1.1',...ids.map(dk=>X.dev[dk].ip).filter(Boolean),'192.168.1.50','192.168.1.99'])].sort((a,b)=>+a.split('.')[3]-+b.split('.')[3]),H=N.hrd,up=X.hrdUp,op=a=>a.map(i=>[i,i]);
   h+=`<h3>${esc(NL.ht)}</h3><div class="row">${sel('net.hrd.rig',op(HRDL),H.rig,NL.rig)}${sel('net.hrd.ip',op(ips),H.ip,NL.ipl)}${sel('net.hrd.port',op(['50001','50002','50003','4532','7805','7809']),H.port,NL.port)}</div><div><button class="btn cat ${up?'ok':''}" data-pc="net:hrd:${H.on?'off':'on'}">${esc(H.on?NL.dis:NL.con)}</button> <span class="pst">${up?'●':'○'} ${esc(up?fill(NL.up,{ip:H.ip,p:H.port}):NL.down)}</span></div>`;
   h+=`<h3>${esc(NL.st)}</h3><div class="row">${sel('net.srv.port',op(['7805','7806','7809','4532']),N.srv.port,NL.port)}</div><div><button class="btn cat ${X.srvUp?'ok':''}" data-pc="net:srv:${N.srv.on?'off':'on'}">${esc(N.srv.on?NL.soff:NL.son)}</button> <span class="pst">${X.srvUp?'●':'○'} ${esc(X.srvUp?fill(NL.sup,{p:N.srv.port}):NL.sdown)}</span> <button class="btn" data-pc="net:test">${esc(NL.test)}</button></div><p class="note">${esc(fill(NL.lst,{n:HRDL.length}))}</p></div>`}}
"""
sub(J, " else if(pc.tab==='prg'){const coms=", NETUI + " else if(pc.tab==='prg'){const coms=")
sub(J, "function pcSet(k,v){const pc=S.pc,rk=R1();tick();", "function pcSet(k,v){const pc=S.pc,rk=R1();tick();\n if(k.startsWith('net.'))return netSet(k.slice(4),v);")
sub(J, "function pcAct(a){const pc=S.pc,[k,v]=a.split(':'),rk=R1();if(k!=='tab')tick();", "function pcAct(a){const pc=S.pc,[k,v]=a.split(':'),rk=R1();if(k!=='tab')tick();\n if(k==='net')return netAct(a.slice(4));")

# ---------------- used-values table ----------------
ROWS = r""" if(M().net||M().free){for(const k of RADIOS.filter(x=>NET(x)&&its.includes(x))){const n=NET(k),d=IT[k].d;rows.push([fill(L.net.rowNet,{r:d.model}),fill(L.net.rowNetV,{k:[n.lan&&'LAN',n.wlan&&'Wi-Fi'].filter(Boolean).join(' + '),p:n.control_port?'UDP '+n.control_port:'–',d:n.dhcp===false?L.net.nodhcp:L.net.dhcp})+(n.needs?' — '+n.needs:'')+u(n.verified),n.src+(n.verify?' — '+n.verify:'')])}
  its.filter(k=>IT[k].kind==='acc'&&IT[k].d.type==='router').forEach(k=>{const d=IT[k].d,n=d.network;rows.push([fill(L.net.rowRt,{r:d.model}),fill(L.net.rowRtV,{n:d.ports.length,s:n.ssid,a:n.subnet,g:n.gateway})+u(n.verified),n.src])});
  rows.push([L.net.rowHn,L.net.rowHnV,L.net.rowHnS])}
 return rows}
const wonM="""
sub(J, " return rows}\nconst wonM=", ROWS)

# ---------------- texts ----------------
TR_NET = """ net:{tab:"Ağ",t:"Ağ durumu",none:"Router yok. Aksesuar yerine bir router koy.",rt:"Router · Wi-Fi: {s}",off:"ağda değil",lan:"kablo · {p}",wifi:"Wi-Fi",ip:"IP {ip}",fixed:"sabit IP {ip}: router adres vermez",wt:"Wi-Fi",ssid:"ağ seç",join:"Katıl",in:"Bağlı · {s}",lock:"şifreli",nct:"Telsizde Network Control",ncOn:"açık",ncOff:"kapalı",
  ht:"HRD Rig Control · ağ üzerinden",rig:"Telsiz (ShackVault listesi)",ipl:"Telsizin IP adresi",port:"Port",con:"Bağlan",dis:"Bağlantıyı kes",up:"Bağlı · {ip}:{p}",down:"Bağlı değil",st:"HRD Remote Server",son:"Sunucuyu aç",soff:"Sunucuyu kapat",sup:"Çalışıyor · TCP {p}",sdown:"Kapalı",test:"Uzak istemci testi",lst:"Listede ShackVault'taki {n} telsiz var; HRD'nin gerçek listesi daha uzun.",
  lanName:"LAN kablo · Cat5e · {m} m",itemLan:"RJ45 ↔ RJ45, {m} m. Bilgisayarı ya da telsizi router'a bağlar.",itemRt:"{n} LAN portu ve Wi-Fi ({s}). Adresleri router verir (DHCP).",dhcp:"router verir",nodhcp:"sabit, router vermez",
  rowNet:"{r} ağ",rowNetV:"{k}; kontrol {p}; adres: {d}",rowRt:"{r}",rowRtV:"{n} LAN portu, Wi-Fi {s}, adres aralığı {a}, geçit {g}. Belirli bir marka değil.",rowHn:"HRD ağ ve uzaktan kontrol",rowHnV:"Oyun kuralı: HRD telsize ağdan telsizin IP'si ve kontrol portuyla bağlanır, telsizde Network Control açık olmalı; HRD Remote Server TCP 7805'te uzak istemciye açılır. HRD'nin Icom LAN'a doğrudan bağlandığı HRD belgelerinde doğrulanmadı: gerçekte Icom için RS-BA1 ya da wfview gibi bir köprü gerekebilir.",rowHnS:"HRD: Remote Server (support.hamradiodeluxe.com/…/51000052485); Icom IC-7610 Basic Manual s. 59 (Network)"},
"""
EN_NET = """ net:{tab:"Network",t:"Network status",none:"No router. Put a router in the Accessory slot.",rt:"Router · Wi-Fi: {s}",off:"not on the network",lan:"cable · {p}",wifi:"Wi-Fi",ip:"IP {ip}",fixed:"fixed IP {ip}: the router gives no address",wt:"Wi-Fi",ssid:"pick a network",join:"Join",in:"Joined · {s}",lock:"locked",nct:"Radio Network Control",ncOn:"on",ncOff:"off",
  ht:"HRD Rig Control · over the network",rig:"Radio (ShackVault list)",ipl:"Radio IP address",port:"Port",con:"Connect",dis:"Disconnect",up:"Connected · {ip}:{p}",down:"Not connected",st:"HRD Remote Server",son:"Start server",soff:"Stop server",sup:"Running · TCP {p}",sdown:"Off",test:"Remote client test",lst:"The list holds the {n} radios in ShackVault; the real HRD list is longer.",
  lanName:"LAN cable · Cat5e · {m} m",itemLan:"RJ45 ↔ RJ45, {m} m. Joins the computer or a radio to the router.",itemRt:"{n} LAN ports and Wi-Fi ({s}). The router hands out the addresses (DHCP).",dhcp:"given by the router",nodhcp:"fixed, not given by the router",
  rowNet:"{r} network",rowNetV:"{k}; control {p}; address: {d}",rowRt:"{r}",rowRtV:"{n} LAN ports, Wi-Fi {s}, address range {a}, gateway {g}. Not a specific brand.",rowHn:"HRD network and remote control",rowHnV:"Game rule: HRD reaches the radio over the network by the radio's IP and control port, and the radio's Network Control must be on; HRD Remote Server opens to a remote client on TCP 7805. HRD's own documents do not confirm a direct HRD link to an Icom LAN radio: in practice Icom may need a bridge such as RS-BA1 or wfview.",rowHnS:"HRD: Remote Server (support.hamradiodeluxe.com/…/51000052485); Icom IC-7610 Basic Manual p. 59 (Network)"},
"""
sub(J, " pcp:{prg:'Programlar'", TR_NET + " pcp:{prg:'Programlar'")
sub(J, " pcp:{prg:'Programs'", EN_NET + " pcp:{prg:'Programs'")

TR_M = """  nNoSsid:"Önce bir ağ seç.",nNoRouter:"Ortada router yok: önce router'ı masaya koy.",nWrong:"{s} şifreli, şifresini bilmiyorsun. Masadaki router'ın ağı {r}.",nJoinOff:"{d} kapalı: Wi-Fi'a katılması için önce açık olmalı.",nJoined:"{d} Wi-Fi'a katıldı: {s}.",nNcOn:"{r}: Network Control açık. Telsiz ağdan gelen bağlantıyı dinliyor.",nNcOff:"{r}: Network Control kapalı.",
  nNoRig:"HRD: telsiz seçilmedi.",nNoPc:"HRD ağda değil: bilgisayarı router'a bağla (kablo ya da Wi-Fi).",nNoRadio:"Masada ağ kullanabilen bir telsiz yok.",nRigOff:"HRD bağlanamadı: {r} kapalı.",nRigNet:"HRD bağlanamadı: {r} router'a bağlı değil (LAN kablosu ya da Wi-Fi), adresi yok.",nRig:"HRD'de {g} seçili ama o adreste {r} var: telsiz modeli uymuyor.",nIp:"HRD bağlanamadı: {ip} adresinde telsiz yok. Telsizin IP'si Ağ durumunda yazıyor.",nNc:"HRD bağlanamadı: {r} cevap vermiyor, Network Control kapalı (varsayılan: kapalı).",nPort:"HRD bağlanamadı: {p} portu telsizin kontrol portu değil. Icom'da kontrol 50001, seri 50002, ses 50003.",nHOk:"HRD {r} telsizine {ip}:{p} üzerinden bağlandı. Kablo yok: kontrol ağdan geliyor.",nHOff:"HRD bağlantısı kesildi.",
  nSrvNoHrd:"Remote Server açılmadı: paylaşacağı telsiz yok. Önce HRD telsize bağlı olmalı.",nSrvNoPort:"Önce Remote Server portunu seç.",nSrvOk:"Remote Server çalışıyor: TCP {p}.",nSrvOff:"Remote Server kapatıldı.",nTNoSrv:"Uzak istemci bağlanamadı: Remote Server kapalı.",nTPort:"Uzak istemci 7805'i arıyor, sunucu {p}'de: cevap yok.",nTNoHrd:"Uzak istemci sunucuya ulaştı ama telsiz kontrolü kopuk: HRD telsize bağlı değil.",nTOk:"Uzak istemci bağlandı: {r}, {f} MHz görünüyor. Telsizi başka odadan sürebilirsin.",
"""
EN_M = """  nNoSsid:"Pick a network first.",nNoRouter:"There is no router: put the router on the bench first.",nWrong:"{s} is locked and you do not know its password. The router on the bench is {r}.",nJoinOff:"{d} is off: switch it on before it can join Wi-Fi.",nJoined:"{d} joined Wi-Fi: {s}.",nNcOn:"{r}: Network Control is on. The radio now listens for a connection from the network.",nNcOff:"{r}: Network Control is off.",
  nNoRig:"HRD: no radio selected.",nNoPc:"HRD is not on the network: connect the computer to the router (cable or Wi-Fi).",nNoRadio:"There is no network-capable radio on the bench.",nRigOff:"HRD could not connect: the {r} is off.",nRigNet:"HRD could not connect: the {r} is not on the router (LAN cable or Wi-Fi), so it has no address.",nRig:"HRD has {g} selected but the {r} answers at that address: wrong radio model.",nIp:"HRD could not connect: no radio at {ip}. The radio's IP is shown in the Network status.",nNc:"HRD could not connect: the {r} does not answer, Network Control is off (default: off).",nPort:"HRD could not connect: port {p} is not the radio's control port. On Icom: control 50001, serial 50002, audio 50003.",nHOk:"HRD connected to the {r} at {ip}:{p}. No cable: control comes over the network.",nHOff:"HRD disconnected.",
  nSrvNoHrd:"Remote Server did not start: it has no radio to share. HRD must be connected to the radio first.",nSrvNoPort:"Pick the Remote Server port first.",nSrvOk:"Remote Server is running: TCP {p}.",nSrvOff:"Remote Server stopped.",nTNoSrv:"The remote client could not connect: Remote Server is off.",nTPort:"The remote client calls 7805 but the server is on {p}: no answer.",nTNoHrd:"The remote client reached the server but radio control is down: HRD is not connected to the radio.",nTOk:"Remote client connected: the {r} shows {f} MHz. You can run the radio from another room.",
"""
sub(J, "  mRev:'Metre ters bağlı", TR_M + "  mRev:'Metre ters bağlı")
sub(J, "  mRev:'The meter is connected backwards", EN_M + "  mRev:'The meter is connected backwards")

TR_MS = """  m8:{name:'Ağ ve uzaktan',lv:'Görev 8 · Ağ ve uzaktan kontrol',h1:'Telsizi ağa bağla, uzaktan kullan',goal:()=>`Masada bir bilgisayar ve ağ bağlantılı bir telsiz var: LAN soketi ya da Wi-Fi'ı olan. Bir router koy, ikisini de ona kaydet (LAN kablosu ya da Wi-Fi), telsizde ağ kontrolünü aç, HRD'yi telsize ağ üzerinden bağla, sonra HRD Remote Server'ı açıp uzak bir istemciyle dene.`,
   how:['Router\\'ı koy; bilgisayarı ve telsizi ona bağla','Telsizde Network Control\\'ü aç; HRD\\'de telsizin IP\\'sini ve portunu gir','Remote Server\\'ı 7805 portunda aç, uzak istemciyi dene'],
   steps:()=>[['Router\\'ı masaya koy','Çekmeceden Aksesuar yerine.'],['Bilgisayarı ağa bağla','LAN kablosu: bilgisayarın LAN soketi → router. Ya da Ağ sekmesinden Wi-Fi\\'a katıl.'],['Telsizi ağa bağla','LAN soketi varsa kabloyla, Wi-Fi\\'ı varsa Ağ sekmesinden; telsiz açık olmalı.'],['Telsizde ağ kontrolünü aç','Ağ sekmesi → Network Control. Varsayılan kapalı.'],
    ['HRD\\'yi telsize ağdan bağla','Telsizi seç, Ağ durumundaki IP\\'yi ve kontrol portunu gir (Icom: 50001).'],['Remote Server\\'ı aç','HRD Remote Server, port 7805.'],['Uzak istemciyi dene','Uzak istemci testi.']],
   win:o=>`Ağdasın! ${o.r} ${o.v==='lan'?'LAN kablosuyla':'Wi-Fi ile'} router'a girdi, HRD onu ${o.ip}:${o.p} üzerinden yönetiyor ve Remote Server 7805'te uzak istemciye açık. Telsiz başka odada, kontrol ağdan.`},
"""
EN_MS = """  m8:{name:'Network and remote',lv:'Mission 8 · Network and remote control',h1:'Put the radio on the network, run it remotely',goal:()=>`The bench has a computer and a network radio: one with a LAN socket or Wi-Fi. Put a router in, register both on it (LAN cable or Wi-Fi), switch on the radio's network control, connect HRD to the radio over the network, then start HRD Remote Server and try it from a remote client.`,
   how:['Put the router in; join the computer and the radio to it','Switch on Network Control in the radio; enter its IP and port in HRD','Start Remote Server on port 7805 and try the remote client'],
   steps:()=>[['Put the router on the bench','From the drawer to the Accessory slot.'],['Put the computer on the network','LAN cable: computer LAN socket → router. Or join Wi-Fi in the Network tab.'],['Put the radio on the network','LAN cable if it has a LAN socket, Wi-Fi in the Network tab if it has Wi-Fi; the radio must be on.'],['Switch on the radio\\'s network control','Network tab → Network Control. Default is off.'],
    ['Connect HRD to the radio over the network','Pick the radio, enter the IP from the Network status and the control port (Icom: 50001).'],['Start Remote Server','HRD Remote Server, port 7805.'],['Try the remote client','Remote client test.']],
   win:o=>`You are on the network! The ${o.r} joined the router ${o.v==='lan'?'by LAN cable':'over Wi-Fi'}, HRD runs it at ${o.ip}:${o.p}, and Remote Server is open to a remote client on 7805. The radio can sit in another room: control comes over the network.`},
"""
sub(J, "  m7:{name:'Tek anten'", TR_MS + "  m7:{name:'Tek anten'")
sub(J, "  m7:{name:'One antenna'", EN_MS + "  m7:{name:'One antenna'")
print('patch22 ok')
