P='./qsoready/src/head.js'
s=open(P).read()
def R(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:80]); s=s.replace(a,b)

# ---- sources table ----
R("  rows.push([fill(L.rowKey,{r:d.model,k:c.label}),fill(L.keyV[ru.on],{s:nf(ru.hold_s)})+'; '+fill(L.offV[ru.off],{s:nf(ru.hold_s)})+(c.face==='top'?L.onTop:'')+u(c.verified),c.src])}",
  "  rows.push([fill(L.rowKey,{r:d.model,k:c.label}),fill(L.keyV[ru.on],{s:nf(ru.hold_s)})+'; '+fill(L.offV[ru.off],{s:nf(ru.hold_s)})+(c.face==='top'?L.onTop:'')+u(c.verified),c.src]);\n  if(CUR==='m4'&&d.usb){const b=d.usb;rows.push([fill(L.rowUsb,{r:d.model}),fill(L.rowUsbV,{d:b.driver,p:b.serial.map(x=>x.name).join(' · '),a:b.audio||L.noAud})+u(b.verified),b.src+(b.verify?' — '+b.verify:'')]);\n   (d.menu||[]).forEach(m=>rows.push([d.model+' '+m.label,fill(L.rowMenuV,{p:m.path,o:m.options.join(' / '),d:m.default})+(m.unit?' '+m.unit:''),m.src+(m.verify?' — '+m.verify:'')]))}}")
R(" its.filter(k=>IT[k].kind==='cable').forEach(c=>{const d=IT[c].d,cb=d.cable;rows.push([itemName(c),itemDesc(c)+(cb.len_m&&cb.kind!=='coax'?",
  " its.filter(k=>IT[k].kind==='pc').forEach(k=>{const d=IT[k].d;rows.push([itemName(k),fill(L.rowPCV,{a:d.pc.audio}),L.gameRec])});\n its.filter(k=>IT[k].kind==='ifc').forEach(k=>{const d=IT[k].d,b=d.usb,pl=d.look.port_layout||{};rows.push([fill(L.rowSock,{r:d.model}),L.rowDgS+u(pl.verified),pl.src||'']);rows.push([fill(L.rowUsb,{r:d.model}),fill(L.rowDgV,{a:b.audio,s:b.serial[0].name,p:b.ptt})+u(b.verified),b.src])});\n its.filter(k=>IT[k].kind==='cable').forEach(c=>{const d=IT[c].d,cb=d.cable;rows.push([itemName(c),itemDesc(c)+(cb.len_m&&cb.kind!=='coax'&&cb.kind!=='usb'?")
R(" if(CUR==='m3')rows.push([L.rowGame,",
  " if(CUR==='m4'){const W=DEV['wsjt-x'];rows.push([L.rowWs,fill(L.rowWsV,{b:WSJ.radio.baud.join(', '),m:WSJ.radio.ptt_method.join(', ')}),W.src]);rows.push([L.rowWa,L.rowWaV,W.src]);rows.push([L.rowGame,L.rowGame4V,'QSO Ready'])}\n if(CUR==='m3')rows.push([L.rowGame,")

# ---- render: focus bar over every bench device, computer panel ----
R(" const rs=radios(),fr=focusR(),nud=",
  " const rs=desk(),fr=focusR(),nud=")
R("fc.innerHTML=rs.map(k=>`<button data-f=\"${k}\" aria-pressed=\"${k===fr}\">${esc(rName(k))}</button>`).join('');",
  "fc.innerHTML=rs.map(k=>`<button data-f=\"${k}\" aria-pressed=\"${k===fr}\">${esc(dName(k))}</button>`).join('');")
R(" draw();persist()}\nfunction mini(k){",
r""" renderPC(L,E,H);draw();persist()}
// the computer's screen: Device Manager, WSJT-X settings and main window, the radio's menu
function renderPC(L,E,H){const box=document.getElementById('pcp'),show=M().open.includes('pc')&&!!S.place.pc;box.hidden=!show;if(!show)return;
 const P=E.pc,pc=S.pc,rk=R1(),LP=L.pcp,tabs=[['dev',LP.dev],['wsjt',LP.wsjt],['menu',rk&&IT[rk].d.menu?fill(LP.menu,{r:IT[rk].d.model}):LP.menu0]];
 const ae=document.activeElement,ak=ae&&ae.closest&&ae.closest('#pcp')?['data-pc','data-pcs'].map(a=>ae.getAttribute(a)&&`[${a}="${ae.getAttribute(a)}"]`).find(Boolean):null;
 document.getElementById('t-pc').textContent=LP.t;
 document.getElementById('pctab').innerHTML=tabs.map(([k,l])=>`<button data-pc="tab:${k}" aria-pressed="${pc.tab===k}" class="${H.pc===k&&pc.tab!==k?'nudge':''}">${esc(l)}</button>`).join('');
 const pl=el=>H.pc===pc.tab&&H.pcEl===el?' pulse-b':'',li=(t,c)=>`<li${c?` class="${c}"`:''}>${esc(t)}</li>`;
 const sel=(k,opts,val,lab,dis)=>`<label class="fld${pl(k)}"><span>${lab}</span><select data-pcs="${k}"${dis?' disabled':''}><option value="">—</option>${opts.map(([v,x])=>`<option value="${esc(v)}"${v===val?' selected':''}>${esc(x)}</option>`).join('')}</select></label>`;
 let h='';
 if(pc.tab==='dev'){
  h+=`<div class="dm"><h3>${esc(LP.ports)}</h3><ul>${P.ports.length?P.ports.map(p=>li(`${p.name} (${p.com})`)).join(''):li(LP.none,'none')}</ul>`;
  h+=`<h3>${esc(LP.audio)}</h3><ul>${[{id:'rtk'},...P.audio].flatMap(a=>[li(audName(a.id,'out')),li(audName(a.id,'in'))]).join('')}</ul>`;
  if(P.unk.length)h+=`<h3>${esc(LP.other)}</h3><ul>${P.unk.map(dk=>li('⚠ '+IT[dk].d.usb.unknown_name+' · '+LP.noDrv,'warn')).join('')}</ul>`;
  h+=`<h3>${esc(LP.drv)}</h3><div class="drv">${DRV.map((d,i)=>pc.drv.includes(d.n)?`<span class="okp">✓ ${esc(d.n)}</span>`:`<button class="btn sm${pl('drv')}" data-pc="drv:${i}">${esc(fill(LP.inst,{n:d.n}))}</button>`).join('')}</div></div>`}
 else if(pc.tab==='wsjt'){const coms=P.ports.map(p=>[p.com,p.com]),io=[{id:'rtk'},...P.audio];
  h+=`<div class="ws"><h3>Radio</h3><div class="row">${sel('rig',RIGS.map(r=>[r,r]),pc.rig,'Rig')}${sel('port',coms,pc.port,'Serial Port')}${sel('baud',WSJ.radio.baud.map(b=>[String(b),String(b)]),pc.baud,'Baud Rate')}</div>`;
  h+=`<div class="row"><div class="fld${pl('ptt')}"><span>PTT Method</span><div class="seg sm">${WSJ.radio.ptt_method.map(m=>`<button data-pc="ptt:${m}" aria-pressed="${pc.ptt===m}">${m}</button>`).join('')}</div></div>${sel('pport',coms,pc.pport,'Port',!(pc.ptt==='RTS'||pc.ptt==='DTR'))}</div>`;
  h+=`<button class="btn cat ${pc.cat||''}${pl('cat')}" data-pc="cat">Test CAT</button>`;
  h+=`<h3>Audio</h3><div class="row">${sel('ain',io.map(a=>[a.id,audName(a.id,'in')]),pc.ain,'Input')}${sel('aout',io.map(a=>[a.id,audName(a.id,'out')]),pc.aout,'Output')}</div>`;
  h+=`<div class="wfr"><div class="wf" role="img" aria-label="${esc(LP.wf)}"><svg viewBox="0 0 300 64" preserveAspectRatio="none">${wfall(P,300,64)}</svg></div><button class="btn tune${pc.tune?' on':''}${pl('tune')}" data-pc="tune" aria-pressed="${pc.tune}">Tune</button></div></div>`}
 else{if(!rk)h+=`<p>${esc(LP.noR)}</p>`;else{const d=IT[rk].d,mn=P.mn;h+=`<div class="row">${(d.menu||[]).map(m=>`<label class="fld${pl('m:'+m.id)}"><span>${esc(m.path)} · <b>${esc(m.label)}</b></span><select data-pcs="m:${m.id}">${m.options.map(o=>`<option value="${esc(o)}"${o===mn[m.id]?' selected':''}>${esc(o+(m.unit?' '+m.unit:''))}</option>`).join('')}</select></label>`).join('')}</div><p class="note">${esc(LP.menuNote)}</p>`}}
 document.getElementById('pcbody').innerHTML=h;
 if(ak){const n=box.querySelector(ak);if(n)n.focus()}}
function mini(k){""")
R(" if(i.kind==='ant')return`<svg viewBox=\"0 0 52 36\">",
  " if(i.kind==='pc')return`<svg viewBox=\"0 0 52 36\"><rect x=\"9\" y=\"3\" width=\"34\" height=\"23\" rx=\"2\" fill=\"var(--d-body)\"/><rect x=\"12\" y=\"6\" width=\"28\" height=\"17\" fill=\"#0a1a4a\"/><rect x=\"18\" y=\"9\" width=\"2\" height=\"8\" fill=\"#ffd23a\"/><rect x=\"28\" y=\"12\" width=\"2\" height=\"8\" fill=\"#ff6a3a\"/><path d=\"M4 33L9 26H43L48 33Z\" fill=\"var(--case)\" stroke=\"var(--ink)\"/></svg>`;\n if(i.kind==='ifc')return`<svg viewBox=\"0 0 52 36\"><rect x=\"6\" y=\"15\" width=\"8\" height=\"6\" rx=\"2\" fill=\"#9aa1ab\"/><rect x=\"14\" y=\"8\" width=\"24\" height=\"20\" rx=\"4\" fill=\"#16181c\"/><circle cx=\"42\" cy=\"13\" r=\"3\" fill=\"#9aa1ab\"/><circle cx=\"42\" cy=\"23\" r=\"3\" fill=\"#9aa1ab\"/><circle cx=\"19\" cy=\"13\" r=\"1.6\" fill=\"#3ad15a\"/></svg>`;\n if(i.kind==='ant')return`<svg viewBox=\"0 0 52 36\">")
R(" if(!forR(i.d))return`<svg viewBox=\"0 0 52 36\"><rect x=\"2\" y=\"12\"",
  " if(cb.kind==='usb'){const e=cb.ends[0],pl=e==='usb-b-m'?'<path d=\"M3 26V13L6 9H12L15 13V26Z\" fill=\"#2a2e35\" stroke=\"var(--ink)\"/>':e==='usb-c-m'?'<rect x=\"2\" y=\"13\" width=\"14\" height=\"10\" rx=\"5\" fill=\"#2a2e35\" stroke=\"var(--ink)\"/>':'<path d=\"M2 13h14l-3 9h-8z\" fill=\"#2a2e35\" stroke=\"var(--ink)\"/>';return`<svg viewBox=\"0 0 52 36\">${pl}<path d=\"M16 18C26 ${cb.data===false?6:30},30 6,36 18\" fill=\"none\" stroke=\"${cb.data===false?'#c9ced6':'#6b7280'}\" stroke-width=\"3\"/>${cb.data===false?'<path d=\"M24 4l-3 6h4l-3 6\" fill=\"none\" stroke=\"#d4a017\" stroke-width=\"2\"/>':''}<rect x=\"36\" y=\"12\" width=\"14\" height=\"12\" rx=\"2\" fill=\"#2a2e35\" stroke=\"var(--ink)\"/><rect x=\"39\" y=\"16\" width=\"8\" height=\"4\" fill=\"#c9ced6\"/></svg>`}\n if(cb.kind==='audio')return`<svg viewBox=\"0 0 52 36\"><rect x=\"2\" y=\"14\" width=\"10\" height=\"8\" rx=\"2\" fill=\"#16181c\"/><rect x=\"12\" y=\"16\" width=\"6\" height=\"4\" rx=\"2\" fill=\"#c9ced6\"/><path d=\"M18 18C28 6,30 30,38 18\" fill=\"none\" stroke=\"#30343b\" stroke-width=\"3\"/><circle cx=\"44\" cy=\"18\" r=\"7\" fill=\"#16181c\" stroke=\"var(--ink)\"/></svg>`;\n if(!forR(i.d))return`<svg viewBox=\"0 0 52 36\"><rect x=\"2\" y=\"12\"")

# ---- actions ----
R(" const E=ev();if(e!=='cord'&&!isCoax(END[e].cab)&&E.pk&&S.on[E.pk]&&E.mains&&!S.hotTip)",
  " const E=ev();if(e!=='cord'&&IT[END[e].cab].d.cable.kind==='dc'&&E.pk&&S.on[E.pk]&&E.mains&&!S.hotTip)")
R("if(p&&p.face!=='front')say('sideOnly',{r:rName(rk),l:p.label,f:fname(p.face).toLowerCase()});else if(!p)say('nofit',{e:endName(id),s:rName(rk)},'bad')}}",
  "if(p&&p.face!=='front')say('sideOnly',{r:dName(rk),l:p.label,f:fname(p.face).toLowerCase()});else if(!p)say('nofit',{e:endName(id),s:dName(rk)},'bad')}}")
R("function goMission(id){",
r"""// computer panel: settings and buttons
function pcSet(k,v){const pc=S.pc,rk=R1();
 if(k.startsWith('m:')){if(!rk)return;const m=IT[rk].d.menu.find(x=>x.id===k.slice(2));(S.menu[rk]=S.menu[rk]||{})[m.id]=v;pc.cat=null;return say('menuSet',{r:IT[rk].d.model,l:m.label,v:v+(m.unit?' '+m.unit:'')})}
 pc[k]=v;if(['rig','port','baud'].includes(k))pc.cat=null;S.msg=null;
 if(k==='ain'&&v){const P=ev().pc;say(P.rx?'rxOk':rk&&!S.on[rk]?'rxOff':'rxNo',{d:audName(v,'in'),r:rk?IT[rk].d.model:''},P.rx?'ok':'bad')}}
function pcAct(a){const pc=S.pc,[k,v]=a.split(':'),rk=R1();
 if(k==='tab'){pc.tab=v;S.msg=null;return}
 if(k==='drv'){const d=DRV[+v];if(!pc.drv.includes(d.n))pc.drv.push(d.n);pc.cat=null;return say('drvOk',{n:d.n},'ok')}
 if(k==='ptt'){pc.ptt=v;S.msg=null;return}
 if(k==='cat'){const P=ev().pc;if(P.cat){pc.cat='ok';S.flags.cat=true;return say('catOk',{r:IT[rk].d.model,p:pc.port,f:nf(GAME.mhz)},'ok')}
  pc.cat='bad';const cp=P.ports.find(p=>p.com===pc.port);return say(P.catWhy,{r:rk?IT[rk].d.model:'',p:pc.port,n:cp?cp.name:'',b:pc.baud,g:pc.rig},'bad')}
 if(k==='tune')tune()}
function tune(){const pc=S.pc,rk=R1(),o=rk?RO(rk):{};
 if(pc.tune){pc.tune=false;if(rk)S.tx[rk]=false;return say('tuneOff',o)}
 if(!rk)return say('tNoR',null,'bad');const E=ev(),P=E.pc,rf=E.rf;
 if(pc.rig&&!P.cat)return say('tCat',{...o,g:pc.rig},'bad');
 if(!pc.aout||!P.has(pc.aout))return say('tNoOut',null,'bad');
 if(!S.on[rk])return say('txOff',o,'bad');
 if(!P.key)return say(P.keyWhy,{...o,m:pc.ptt,p:pc.pport},'bad');
 if(!rf.ok)return say('noAnt',o,'bad');if(rf.rev)return say('mRev',null,'bad');
 pc.tune=true;S.tx[rk]=true;const E2=ev();if(E2.load>E2.P.output.a_peak)return;// settle() trips the supply
 if(!P.txAud)return say('tNoAud',{...o,d:audName(pc.aout,'out')},'bad');
 S.flags.tune=true;const mk=rf.mk,md=mk&&IT[mk].d,w=IT[rk].d.tx_power_max_w;
 if(rf.thru&&S.on[mk]&&inBand(md,GAME.mhz))return say('tOk',{...o,w,m:md.model,s:nf(GAME.swr[IT[rf.ak].d.id])},'ok');
 say('tOkN',{...o,w},'ok')}
function goMission(id){""")
open(P,'w').write(s);print('ok')

# ---- tail: front-view drops onto any bench device; panel events ----
T='./qsoready/src/tail.js'
t=open(T).read()
a="if(S.view==='front')for(const rk of radios())if(inR(G.o.slots[slotOf(rk)]))return'radioFront:'+rk;"
assert t.count(a)==1;t=t.replace(a,"if(S.view==='front')for(const rk of desk())if(inR(G.o.slots[slotOf(rk)]))return'radioFront:'+rk;")
a="const ro=new ResizeObserver"
assert t.count(a)==1
t=t.replace(a,"""const pcp=document.getElementById('pcp');
pcp.addEventListener('change',e=>{const s=e.target.closest('select[data-pcs]');if(!s)return;pcSet(s.dataset.pcs,s.value);settle();render()});
pcp.addEventListener('click',e=>{const b=e.target.closest('button[data-pc]');if(!b)return;pcAct(b.dataset.pc);settle();render()});
const ro=new ResizeObserver""")
open(T,'w').write(t);print('tail ok')
