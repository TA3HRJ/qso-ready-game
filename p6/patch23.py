#!/usr/bin/env python3
"""patch23: dual-band mobiles, tuners (AH-705, generic ATU) + tuner slot, end-fed wire that needs a tuner,
listening sound (crackle -> voice babble / FT8 by link quality), mission 9 (tune the wire).
Every anchor must occur exactly once."""
import os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = R + '/qsoready/src/head.js'
T = R + '/qsoready/src/tail.js'
B = R + '/qsoready/build.py'

def sub(path, old, new, cnt=1):
    s = open(path, encoding='utf-8').read()
    n = s.count(old)
    assert n == cnt, f'{os.path.basename(path)}: anchor x{n} (want {cnt}): {old[:80]!r}'
    open(path, 'w', encoding='utf-8').write(s.replace(old, new))

# ---------------- build.py ----------------
sub(B, "'icom-ic-7610-dc', 'icom-ic-9700-dc', 'generic-router-wifi', 'generic-lan-cat5e-2m']",
    "'icom-ic-7610-dc', 'icom-ic-9700-dc', 'generic-router-wifi', 'generic-lan-cat5e-2m',\n        'yaesu-ftm-300dr', 'icom-ic-2730a', 'anytone-at-778uv', 'yaesu-ftm-300dr-dc', 'icom-ic-2730a-dc', 'anytone-at-778uv-dc',\n        'icom-ah-705', 'icom-ah705-coax', 'generic-atu-auto', 'generic-endfed-wire']")

# ---------------- catalog keys ----------------
sub(J, "lan3:'generic-lan-cat5e-2m'};",
    "lan3:'generic-lan-cat5e-2m',\n ftm300:'yaesu-ftm-300dr',ic2730:'icom-ic-2730a',at778:'anytone-at-778uv',dcftm:'yaesu-ftm-300dr-dc',dc2730:'icom-ic-2730a-dc',dc778:'anytone-at-778uv-dc',\n ah705:'icom-ah-705',ahc:'icom-ah705-coax',atu:'generic-atu-auto',wire:'generic-endfed-wire'};")
sub(J, "router:'acc',cable:'cable'", "router:'acc',tuner:'tun',cable:'cable'")
sub(J, "HRDL=CAT.hrd||[];", "HRDL=CAT.hrd||[],TUNERS=ofKind('tun'),ANTS=ofKind('ant').filter(k=>!(IT[k].d.rf||{}).needs_tuner);// ANTS: the start picker leaves out antennas that cannot work without a tuner")
sub(J, "'ic7610','ic9700','dc7610','dc9700'];", "'ic7610','ic9700','dc7610','dc9700','ftm300','ic2730','at778','dcftm','dc2730','dc778'];")
sub(J, "p=['ic7300','ic7610','ic9700'].includes(r)?'psu25':'psu10';", "p=['ic7300','ic7610','ic9700','ftm300','ic2730'].includes(r)?'psu25':'psu10';")
sub(J, "'comet-gp-9':{'2m':1.3,'70cm':1.4}};", "'comet-gp-9':{'2m':1.3,'70cm':1.4},'generic-endfed-wire':{'80m':5.5,'40m':5.5,'30m':5.5,'20m':5.5,'15m':5.5,'10m':5.5}};")
sub(J, "'kenwood-tm-v71a':{off:'hold',hold_s:1},", "'kenwood-tm-v71a':{off:'hold',hold_s:1},'yaesu-ftm-300dr':{off:'hold',hold_s:1},'icom-ic-2730a':{off:'hold',hold_s:1},'anytone-at-778uv':{off:'hold',hold_s:1},'icom-ic-7610':{off:'hold',hold_s:2},'icom-ic-9700':{off:'hold',hold_s:2},")
# the picker leaves tuner-only antennas out
s = open(J, encoding='utf-8').read()
s = s.replace("ofKind('ant').includes(PICK.a)?[PICK.a]:ofKind('ant')", "ANTS.includes(PICK.a)?[PICK.a]:ANTS")
s = s.replace("${ofKind('ant').map(k=>bt(k,'a')).join('')}", "${ANTS.map(k=>bt(k,'a')).join('')}")
s = s.replace("n=ofKind('ant'),x=r[Math.floor", "n=ANTS,x=r[Math.floor")
open(J, 'w', encoding='utf-8').write(s)
assert "ofKind('ant')" in s and s.count("ofKind('ant')") == 1, s.count("ofKind('ant')")

# ---------------- state ----------------
sub(J, "place:{r1:null,r2:null,pw:null,ant:null,acc:null,pc:null,ifc:null},", "place:{r1:null,r2:null,pw:null,ant:null,acc:null,pc:null,ifc:null,tun:null},tun:{k:null},")
sub(J, "'pc','menu','net','log'])Object.assign(s[k],st[k]||{})", "'pc','menu','net','tun','log'])Object.assign(s[k],st[k]||{})")
sub(J, "if(st.msg)s.msg=st.msg;return s}", "if(st.msg)s.msg=st.msg;if(st.band)s.band=st.band;return s}")
sub(J, "net:{...blank().net,...(SAVE[mid].net||{})}}:fresh(mid)", "net:{...blank().net,...(SAVE[mid].net||{})},tun:{...blank().tun,...(SAVE[mid].tun||{})}}:fresh(mid)")
sub(J, "STYPE={r1:'radio',r2:'radio',pw:'power',ant:'ant',acc:'acc',pc:'pc',ifc:'ifc'}", "STYPE={r1:'radio',r2:'radio',pw:'power',ant:'ant',acc:'acc',pc:'pc',ifc:'ifc',tun:'tun'}")

# ---------------- RF path: the tuner is transparent once both of its sockets are cabled ----------------
sub(J, " const pe=s=>s&&Lk[s],ra=rk&&rk+'.'+antPort(IT[rk].d).id,",
    """ const tk=S.place.tun;let tun=null;
 if(tk){const A=Lk[tk+'.trx'],B=Lk[tk+'.ant'],raS=rk&&rk+'.'+antPort(IT[rk].d).id,mtS=mk&&mk+'.tx',afS=ak&&ak+'.feed';tun={tk,trx:A,ant:B,linked:!!A&&!!B,rev:false};
  if(A&&B){tun.rev=A===afS||B===raS||B===mtS;Lk[A]=B;Lk[B]=A}}// radio -> tuner -> antenna behaves like one cable for the rest of the path logic
 const pe=s=>s&&Lk[s],ra=rk&&rk+'.'+antPort(IT[rk].d).id,""")
sub(J, "return{rk,mk,ak,ra,mt,ma,af,r2m,m2a,direct,rev,", "return{rk,mk,ak,ra,mt,ma,af,tun,r2m,m2a,direct,rev,")
# SWR the radio sees
sub(J, "const swrOf=(ak,b)=>(SWRT[IT[ak].d.id]||{})[b||BAND()]||9.9;",
    """const swrOf=(ak,b)=>(SWRT[IT[ak].d.id]||{})[b||BAND()]||9.9;
const tunMax=tk=>IT[tk].d.rf.match_swr_max||3;
// a tuner in the line, cabled the right way round and tuned for this antenna on this band, brings the SWR to about 1.2
function swrSeen(ak,b){const raw=swrOf(ak,b);try{const T=rfEv().tun;if(T&&T.linked&&!T.rev&&S.tun&&S.tun.k===ak+'|'+(b||BAND())&&raw<=tunMax(T.tk))return 1.2}catch(e){}return raw}""")
s = open(J, encoding='utf-8').read()
print('swrOf(rf.ak):', s.count('swrOf(rf.ak)'), ' swrOf(S.place.ant):', s.count('swrOf(S.place.ant)'))
s = s.replace('swrOf(rf.ak)', 'swrSeen(rf.ak)').replace('swrOf(S.place.ant)', 'swrSeen(S.place.ant)')
open(J, 'w', encoding='utf-8').write(s)

# transmit with the antenna wired straight in (through a tuner or not): SWR matters, a tuner is named
sub(J, "if(rf.direct)return say('txAnt',o);",
    "if(rf.tun&&rf.tun.linked&&rf.tun.rev)return say('tunRev',null,'bad');if(rf.direct){const sw=swrSeen(rf.ak),tn=!!rf.tun&&rf.tun.linked;if(sw>3)return say(tn?'swrBadT':'swrBadR',{...o,s:nf(sw),a:IT[rf.ak].d.model,b:BAND()},'bad');if(tn)S.flags.tunTx=true;return say(tn?'txTun':'txAnt',{...o,s:nf(sw)})}")
# the TUNE key on the tuner
sub(J, " if(kind==='pwr'&&IT[rk].kind==='acc'){",
    """ if(kind==='atu'){const T=E.rf.tun,r1=R1(),o=r1?RO(r1):{};
  if(!T||!T.linked)return say('tNoChain',null,'bad');if(T.rev)return say('tunRev',null,'bad');if(!r1||!S.on[r1])return say('tunOff',null,'bad');
  if(!E.rf.ok)return say('noAnt',o,'bad');const d=IT[T.tk].d,raw=swrOf(E.rf.ak),mx=tunMax(T.tk);
  if(!inBand(d,GAME.mhz))return say('tunRange',{m:itemName(T.tk),f:nf(GAME.mhz)},'bad');
  if(raw>mx)return say('tunFar',{a:IT[E.rf.ak].d.model,b:BAND(),s:nf(raw),m:nf(mx)},'bad');
  S.tun.k=E.rf.ak+'|'+BAND();S.flags.tuned=true;return say('tunOk',{m:itemName(T.tk),a:IT[E.rf.ak].d.model,b:BAND(),s:nf(raw)},'ok')}
 if(kind==='pwr'&&IT[rk].kind==='acc'){""")

# ---------------- geometry: the tuner slot ----------------
sub(J, "  o.out={x:56,y:desk+50,w:64,h:64};o.rest={x:88,y:desk+150};o.tray={x:16,y:desk+160,w:W-32}}",
    "  if(M().open.includes('tun')){const a=o.slots.acc,x=a.x+a.w+20;if(W-x-16>=170)o.slots.tun={x,y:desk+28,w:Math.min(200,W-x-16),h:110};else{o.row2=122;o.slots.tun={x:o.slots.pw.x,y:desk+150,w:Math.min(300,W-o.slots.pw.x-16),h:110}}}\n  o.out={x:56,y:desk+50,w:64,h:64};o.rest={x:88,y:desk+150};o.tray={x:16,y:desk+160+(o.row2||0),w:W-32}}")
sub(J, "o.out={x:W-76,y:464,w:64,h:64};o.rest={x:W-44,y:556};o.tray={x:12,y:714,w:W-24}}",
    "o.out={x:W-76,y:464,w:64,h:64};o.rest={x:W-44,y:556};const tn=M().open.includes('tun');if(tn)o.slots.tun={x:12,y:714,w:W-24,h:110};o.tray={x:12,y:tn?836:714,w:W-24}}")
sub(J, "SL=open.includes('pc')?['r1','pc','ifc','pw','acc']:['r1','r2','pw','acc'];",
    "SL=[...(open.includes('pc')?['r1','pc','ifc','pw','acc']:['r1','r2','pw','acc']),...(open.includes('tun')?['tun']:[])];")
sub(J, "else['r1','r2','pw','acc'].filter(k=>!(sv&&k==='r1'))", "else['r1','r2','pw','acc',...(open.includes('tun')?['tun']:[])].filter(k=>!(sv&&k==='r1'))")
sub(J, " const u=o.out;s+=`<text class=\"lb\"", " if(o.row2)s+=`<rect x=\"170\" y=\"${o.desk+142+o.row2}\" width=\"${W-170}\" height=\"10\" fill=\"var(--board)\"/>`;\n const u=o.out;s+=`<text class=\"lb\"")
DRAWT = r"""// tuner: TRX towards the radio, ANT towards the antenna, one TUNE key; lamp on when tuned for this antenna and band
function drawTuner(tk,r,E,rp){const d=IT[tk].d,w=Math.min(r.w,230),x0=r.x+(r.w-w)/2,y0=r.y+22,h=r.h-30,T=E.rf.tun,ok=!!T&&T.linked&&!T.rev&&!!E.rf.ak&&S.tun.k===E.rf.ak+'|'+BAND();let s='';
 s+=`<text class="lb" x="${r.x+4}" y="${r.y+14}" font-size="13" font-weight="700" fill="var(--ink)">${esc(itemName(tk))}</text>`;
 s+=`<g data-drag="dev:${tk}" tabindex="0" role="button" aria-label="${esc(itemName(tk))}"><rect x="${x0+3}" y="${y0+4}" width="${w}" height="${h}" rx="8" fill="var(--d-sh)"/><rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="8" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="1.5"/><circle cx="${x0+w*.5}" cy="${y0+h*.2}" r="5" fill="${ok?'#3ad15a':'#4a5160'}"/><text x="${x0+w*.5+10}" y="${y0+h*.2+4}" font-size="11" font-weight="800" fill="#fff">${ok?'TUNED':'—'}</text></g>`;
 const put=(p,x,y)=>{s+=sockG(p.conn,x,y);rp[tk+'.'+p.id]={x,y};G.socks.push({id:tk+'.'+p.id,x,y,r:13});s+=`<text x="${x}" y="${y+26}" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" pointer-events="none">${esc(p.label)}</text>`};
 put(port(d,'trx'),x0+w*.16,y0+h*.4);put(port(d,'ant'),x0+w*.84,y0+h*.4);
 const b={x:x0+w*.5-34,y:y0+h*.52,w:68,h:26};
 s+=`<g data-act="atu:${tk}" tabindex="0" role="button" aria-label="TUNE"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="8" fill="${ok?'#3ad15a':'var(--bg)'}" stroke="var(--ink)" stroke-width="2"/><text x="${b.x+b.w/2}" y="${b.y+18}" text-anchor="middle" font-size="13" font-weight="800" fill="${ok?'#16181c':'var(--ink)'}">TUNE</text></g>`;
 if(HN.act==='atu:'+tk)s+=ringR(b,3);return s}
"""
sub(J, "function drawMeter(mk,r,E,rp){", DRAWT + "function drawMeter(mk,r,E,rp){")
sub(J, " s+=cg(S.place.acc,mtr);// the meter sits on top of the cables that run past it",
    " s+=cg(S.place.acc,mtr);// the meter sits on top of the cables that run past it\n if(S.place.tun)s+=cg(S.place.tun,drawTuner(S.place.tun,o.slots.tun,E,rp));")

# ---------------- names, glyphs, table ----------------
sub(J, " if(i.kind==='acc'&&d.type==='router')return fill(L.net.itemRt",
    " if(i.kind==='tun')return fill(L.itemTun,{lo:nf(d.rf.range_mhz[0][0]),hi:nf(d.rf.range_mhz[d.rf.range_mhz.length-1][1]),w:d.rf.max_w,a:sc(port(d,'trx').conn),b:sc(port(d,'ant').conn),m:nf(d.rf.match_swr_max)});\n if(i.kind==='acc'&&d.type==='router')return fill(L.net.itemRt")
sub(J, " if(i.kind==='acc'&&i.d.type==='router')return`<svg",
    " if(i.kind==='tun')return`<svg viewBox=\"0 0 52 36\"><rect x=\"8\" y=\"6\" width=\"36\" height=\"24\" rx=\"4\" fill=\"#2a2e35\" stroke=\"#16181c\"/><circle cx=\"8\" cy=\"18\" r=\"4\" fill=\"#c9ced6\"/><circle cx=\"44\" cy=\"18\" r=\"4\" fill=\"#c9ced6\"/><circle cx=\"26\" cy=\"14\" r=\"5\" fill=\"#d4232c\" stroke=\"#fff\"/><rect x=\"19\" y=\"22\" width=\"14\" height=\"5\" rx=\"2\" fill=\"#3ad15a\"/></svg>`;\n if(i.kind==='acc'&&i.d.type==='router')return`<svg")
sub(J, " if(M().net||M().free){for(const k of RADIOS",
    """ if(its.some(k=>IT[k].kind==='tun')){its.filter(k=>IT[k].kind==='tun').forEach(k=>{const d=IT[k].d,r=d.rf;rows.push([itemName(k),fill(L.rowTunV,{lo:nf(r.range_mhz[0][0]),hi:nf(r.range_mhz[r.range_mhz.length-1][1]),w:r.max_w,m:nf(r.match_swr_max)})+u(r.verified),r.src+(r.match_verify?' — '+r.match_verify:'')+(r.verify?' — '+r.verify:'')])});rows.push([L.rowTunG,L.rowTunGV,'QSO Ready'])}
 if(M().net||M().free){for(const k of RADIOS""")

# ---------------- listening sound ----------------
LST = r"""// ---- listening: what the speaker would play, by link quality: hiss, cracks, weak voice, clear voice (a babble) or FT8 tones ----
let LST=false,LSTN=null,LSTM='';
function rxMode(E){const rk=R1();if(!rk||!S.on[rk])return'off';if(!M().open.includes('ant'))return'hiss';let sw=null;
 if(E.mx){const X=E.mx;if(X.feed&&X.R[rk]&&X.R[rk].port)sw=swrOf(X.ak)}
 else if(E.rf.ok&&!E.rf.rev&&!(E.rf.tun&&E.rf.tun.rev))sw=swrSeen(E.rf.ak);
 if(sw==null)return'hiss';if(sw>3)return'crackle';if(sw>1.8)return'weak';
 return E.pc&&E.pc.rx&&BANDS[BAND()][1]==='HF'?'ft8':'voice'}
function lstBuild(m){const c=AC,out=c.createGain(),ids=[],nodes=[out];out.gain.value=.9;out.connect(c.destination);
 const noise=(sec,spiky)=>{const n=Math.floor(c.sampleRate*sec),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=spiky?(Math.random()<.0015?(Math.random()*2-1):(Math.random()*2-1)*.03):Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;s.loop=true;s.start();nodes.push(s);return s};
 const path=(src,ty,f,q,g)=>{const fl=c.createBiquadFilter();fl.type=ty;fl.frequency.value=f;fl.Q.value=q;const ga=c.createGain();ga.gain.value=g;src.connect(fl);fl.connect(ga);ga.connect(out);nodes.push(fl,ga);return{fl,ga}};
 if(m==='hiss')path(noise(2),'lowpass',3500,.7,.03);
 else if(m==='crackle'){path(noise(2,true),'bandpass',2200,.5,.9);path(noise(2),'lowpass',5000,.7,.05)}
 else{path(noise(2),'lowpass',4000,.7,m==='weak'?.09:.02);
  if(m==='weak'||m==='voice'){const v=path(noise(2),'bandpass',900,1.2,0);// syllables: the gain and the formant move every ~110 ms
   ids.push(setInterval(()=>{const t=c.currentTime,on=Math.random()>.18;v.ga.gain.linearRampToValueAtTime(on?(m==='weak'?.09:.34)*(.5+Math.random()*.5):0,t+.05);v.fl.frequency.linearRampToValueAtTime(350+Math.random()*1900,t+.06)},110))}
  if(m==='ft8')[[720,.05],[1180,.045],[1760,.04]].forEach(([f0,g])=>{const o=c.createOscillator(),ga=c.createGain();o.type='sine';o.frequency.value=f0;ga.gain.value=g;o.connect(ga);ga.connect(out);o.start();nodes.push(o,ga);
   ids.push(setInterval(()=>{o.frequency.setValueAtTime(f0+Math.floor(Math.random()*8)*25,c.currentTime)},160))})}
 return{stop(){ids.forEach(clearInterval);nodes.forEach(n=>{try{n.stop&&n.stop()}catch(e){}try{n.disconnect()}catch(e){}})}}}
function lstSync(E){const m=LST&&SND?rxMode(E):'off';if(m===LSTM)return;if(LSTN){LSTN.stop();LSTN=null}LSTM=m;if(m==='off')return;
 try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();LSTN=lstBuild(m)}catch(e){LSTM=''}}
"""
sub(J, "const VER='13';", LST + "const VER='14';")
sub(J, "sndBtn(L);feedback()}", "sndBtn(L);feedback();lstSync(E)}")
sub(J, "function settle(){let E=ev();", "function settle(){let E=ev();if(LST){const m=rxMode(E);if(m==='crackle')S.flags.heardBad=1;if(m==='voice'||m==='ft8')S.flags.heardClear=1}")
sub(J, "<span class=\"mono\">${rs.map(r=>esc(fill(Lb.f",
    "<button type=\"button\" class=\"btn sm${LST?' on':''}\" id=\"lstb\" data-ls=\"1\" aria-pressed=\"${LST}\" data-mode=\"${LST?rxMode(ev()):'off'}\">🎧 ${esc(Lb.ls)}</button>${LST?`<span class=\"note\" role=\"status\">${esc(Lb.m[rxMode(ev())]||'')}</span>`:''}<span class=\"mono\">${rs.map(r=>esc(fill(Lb.f")
sub(T, "document.getElementById('bandp').addEventListener('click',e=>{const b=e.target.closest('button[data-bd]');",
    "document.getElementById('bandp').addEventListener('click',e=>{const l=e.target.closest('button[data-ls]');if(l){LST=!LST;S.msg=null;if(LST&&SND)fxSound('step');settle();render();return}const b=e.target.closest('button[data-bd]');")

# ---------------- mission 9 + optional tuner in mission 3 and the sandbox ----------------
M9 = r""" {id:'m9',band:1,ptt:1,items:['wire','atu','ah705','jpp','jbp','ahc','feed'],open:['r1','pw','ant','tun'],
  start:m9start,
  steps:[{ok:()=>S.place.ant==='wire',h:()=>({slot:'ant',items:['wire']})},{ok:()=>!!S.place.tun,h:()=>({slot:'tun',items:TUNERS})},
   {ok:E=>!!E.rf.tun&&!!E.rf.af&&E.rf.tun.ant===E.rf.af,h:E=>({items:COAX,socks:[S.place.ant+'.feed',S.place.tun+'.ant'],view:'front'})},
   {ok:E=>!!E.rf.tun&&!!E.rf.ra&&E.rf.tun.trx===E.rf.ra,h:E=>({items:COAX,socks:[E.rf.ra,S.place.tun+'.trx'],view:'sock'})},
   {ok:()=>!!S.flags.heardBad,h:()=>({})},{ok:()=>!!S.flags.tuned,h:E=>needOn(R1(),E)||{act:'atu:'+S.place.tun}},
   {ok:()=>!!S.flags.heardClear,h:()=>({})},{ok:()=>!!S.flags.tunTx,h:E=>needOn(R1(),E)||{act:'tx:'+R1(),view:'front'}}],
  winO:E=>({r:rName(R1()),a:IT.wire.d.model,t:itemName(S.place.tun),b:BAND(),s:nf(swrOf('wire'))})},
"""
sub(J, " {id:'sb',free:1,", M9 + " {id:'sb',free:1,")
M9S = r"""// mission 9: an HF radio on 40 m and an end-fed wire that no band suits until a tuner is in the line
function m9start(){const ok=RADIOS.filter(k=>IT[k].d.bands.includes('HF')),r=PICK&&PICK.r&&ok.includes(PICK.r)?PICK.r:'ic7300',p='psu25',b={place:{r1:r,pw:p},out:{},att:{cord:'wall'},on:{[p]:true,[r]:true},meta:{},band:'40m'};
 const c=cabFor(r);b.out[c]=true;CAB[c].forEach(e=>{const n=END[e];b.att[e]=n.leg?p+'.'+IT[p].d.ports.find(z=>z.dir==='out'&&z.pol===n.leg.pol&&mates(n.conn,z.conn)).id:r+'.'+dcPort(IT[r].d).id});return b}
"""
sub(J, "function m8start(){", M9S + "function m8start(){")
sub(J, " {id:'m3',band:1,items:[...DCN,'cpvu8','gp9','btv','sw102','sw102hf','jpp','jbp','feed'],open:['r1','pw','ant','acc'],ptt:1,",
    " {id:'m3',band:1,items:[...DCN,'cpvu8','gp9','btv','sw102','sw102hf','jpp','jbp','feed','wire','atu','ah705','ahc'],open:['r1','pw','ant','acc','tun'],ptt:1,")
sub(J, " {id:'sb',free:1,hrd:1,band:1,ptt:1,items:Object.keys(IT),open:['r1','pw','ant','acc','pc','ifc'],",
    " {id:'sb',free:1,hrd:1,band:1,ptt:1,items:Object.keys(IT),open:['r1','pw','ant','acc','pc','ifc','tun'],")

# ---------------- texts ----------------
sub(J, "band:{t:'Bant',", "band:{ls:'Dinle',m:{off:'',hiss:'Hafif fısıltı: anten yok ya da hat tamam değil.',crackle:'Cızırtı: SWR çok yüksek, sinyal yok denecek kadar zayıf.',weak:'Zayıf ve gürültülü: konuşma gürültünün içinde kayboluyor.',voice:'Net ses: karşıdaki istasyon konuşuyor.',ft8:'Net: FT8 sinyalleri duyuluyor.'},t:'Bant',")
sub(J, "band:{t:'Band',", "band:{ls:'Listen',m:{off:'',hiss:'Faint hiss: no antenna, or the line is not complete.',crackle:'Crackle: the SWR is far too high, almost no signal gets through.',weak:'Weak and noisy: speech sinks into the noise.',voice:'Clear audio: a station is talking.',ft8:'Clear: FT8 signals are coming in.'},t:'Band',")
sub(J, "slot:{radio:'Telsiz yeri',power:'Güç rafı',ant:'Anten yeri',acc:'Aksesuar yeri',pc:'Bilgisayar yeri',ifc:'Arayüz yeri'}", "slot:{radio:'Telsiz yeri',power:'Güç rafı',ant:'Anten yeri',acc:'Aksesuar yeri',pc:'Bilgisayar yeri',ifc:'Arayüz yeri',tun:'Tuner yeri'},\n itemTun:'{lo}–{hi} MHz, en çok {w} W. TRX {a}, ANT {b}. {m}:1 eşleşmeye kadar tune eder; DC ve kontrol kablosu oyunda yok sayılır.',rowTunV:'{lo}–{hi} MHz, en çok {w} W, oyunda {m}:1 eşleşmeye kadar',rowTunG:'Tuner (oyun kuralı)',rowTunGV:'Tuner hatta şeffaftır: telsiz → tuner TRX, tuner ANT → anten (arada metre olabilir). TUNE tuşu, açık telsizle o anki antene ve banda ayar yapar; bant değişince yeniden tune gerekir. Ayarlıyken SWR ≈ 1,2. Dinleme sesi SWR\\'ye bağlıdır (cızırtı → net ses/FT8): ses oyun için çizilmiş bir örnektir.'")
sub(J, "slot:{radio:'Radio slot',power:'Power shelf',ant:'Antenna slot',acc:'Accessory slot',pc:'Computer slot',ifc:'Interface slot'}", "slot:{radio:'Radio slot',power:'Power shelf',ant:'Antenna slot',acc:'Accessory slot',pc:'Computer slot',ifc:'Interface slot',tun:'Tuner slot'},\n itemTun:'{lo}–{hi} MHz, up to {w} W. TRX {a}, ANT {b}. Tunes up to {m}:1; the DC and control cables are ignored in the game.',rowTunV:'{lo}–{hi} MHz, up to {w} W, tunes up to {m}:1 in the game',rowTunG:'Tuner (game rule)',rowTunGV:'The tuner is transparent in the line: radio → tuner TRX, tuner ANT → antenna (a meter may sit in between). The TUNE key tunes for the antenna and band at that moment with the radio on; a band change needs a new tune. When tuned the SWR is about 1.2. The listening sound follows the SWR (crackle → clear voice or FT8): the sound is a sketch made for the game.'")
TR_M = """  tunOk:"{m}, {a} için {b} bandında ayarlandı: SWR {s}:1'den ≈1,2'ye indi. (Telsiz birkaç saniye taşıyıcı verdi.)",tunRev:"Tuner ters bağlı: TRX ucu telsize, ANT ucu antene gitmeli.",tunOff:"Tuner'ı ayarlamak için telsiz açık olmalı: tuner telsizin taşıyıcısıyla ayar yapar.",tNoChain:"Tuner hattın içinde değil: telsiz → tuner TRX, tuner ANT → anten (arada metre olabilir).",tunRange:"{m} {f} MHz'de çalışmaz: aralığı bu frekansı kapsamıyor.",tunFar:"{a}, {b} bandında SWR {s}:1: tuner en çok {m}:1 eşleştirir, burada yetmedi. Başka bir anten ya da bant dene.",
  swrBadT:"SWR {s}: tuner ayarlı değil. Tuner'ın TUNE tuşuna bas.",swrBadR:"{r} yayında ama SWR {s}: {a}, {b} bandına uymuyor, telsiz gücü kısar. Başka bir anten dene ya da hatta bir tuner koy.",txTun:"{r} tuner üzerinden yayında: SWR {s}.",
"""
EN_M = """  tunOk:"{m} tuned for the {a} on {b}: the SWR fell from {s}:1 to about 1.2. (The radio sent a carrier for a few seconds.)",tunRev:"The tuner is connected backwards: TRX goes to the radio, ANT to the antenna.",tunOff:"The radio must be on to tune: the tuner tunes on the radio's carrier.",tNoChain:"The tuner is not in the line: radio → tuner TRX, tuner ANT → antenna (a meter may sit in between).",tunRange:"The {m} does not work at {f} MHz: its range does not cover it.",tunFar:"The {a} on {b} has an SWR of {s}:1: the tuner matches up to {m}:1, which is not enough here. Try another antenna or band.",
  swrBadT:"SWR {s}: the tuner is not tuned. Press the tuner's TUNE key.",swrBadR:"The {r} is on air but the SWR is {s}: the {a} does not suit {b}, and the radio cuts its power. Try another antenna, or put a tuner in the line.",txTun:"The {r} is on air through the tuner: SWR {s}.",
"""
sub(J, "  mRev:'Metre ters bağlı", TR_M + "  mRev:'Metre ters bağlı")
sub(J, "  mRev:'The meter is connected backwards", EN_M + "  mRev:'The meter is connected backwards")
TR_MS = """  m9:{name:'Tuner',lv:'Görev 9 · Tuner ve tune',h1:'Tel anteni tune et',goal:()=>`Pencerenin dışında uzun bir tel anten var: hiçbir bantta telsize uymuyor. Telsiz ${BAND()} bandında. Önce dinle: hat cızırtıdan başka bir şey vermez. Sonra anten ile telsiz arasına bir tuner koy, tune et ve sesin nasıl temizlendiğini dinle.`,
   how:['Teli ve tuner\\'ı yerine koy','Anten → tuner ANT, tuner TRX → telsiz','Dinle: cızırtı. TUNE: ses netleşir'],
   steps:()=>[['Teli pencerenin dışına as','Çekmeceden Anten yerine: uzun tel (end-fed).'],['Tuner\\'ı masaya koy','Tuner yerine: AH-705 ya da genel otomatik tuner.'],['Besleme kablosunu tuner\\'a bağla','Telin FEED soketi → tuner ANT (uzun koaks).'],['Telsizi tuner\\'ın TRX ucuna bağla','Kısa koaks; soket tiplerine bak (BNC ya da SO-239).'],
    ['Dinle: cızırtıyı duy','Bant bölümünde Dinle düğmesi. Tune edilmemiş tel: SWR çok yüksek.'],['Tuner\\'ı ayarla','Tuner\\'ın TUNE tuşu. Telsiz açık olmalı.'],['Dinle: ses netleşti','Cızırtı gitti: konuşma ya da FT8 duyulur.'],['Kısa yayın yap','PTT: tuner ayarlıyken SWR düşük.']],
   win:o=>`Tune oldu! ${o.t}, ${o.a} telini ${o.b} bandında ${o.r} için eşleştirdi: SWR ${o.s}:1'den ≈1,2'ye. Cızırtı gitti, ses netleşti. Bandı değiştirirsen tuner'ı yeniden ayarlaman gerekir.`},
"""
EN_MS = """  m9:{name:'Tuner',lv:'Mission 9 · Tuner and tuning',h1:'Tune the wire antenna',goal:()=>`Outside the window hangs a long wire antenna that suits no band. The radio is on ${BAND()}. Listen first: the line gives nothing but crackle. Then put a tuner between the antenna and the radio, tune, and hear how the sound clears.`,
   how:['Put the wire and the tuner in place','Antenna → tuner ANT, tuner TRX → radio','Listen: crackle. TUNE: the sound clears'],
   steps:()=>[['Hang the wire outside the window','From the drawer to the Antenna slot: the end-fed wire.'],['Put the tuner on the bench','Tuner slot: AH-705 or the generic automatic tuner.'],['Connect the feed line to the tuner','Wire FEED socket → tuner ANT (the long coax).'],['Connect the radio to the tuner TRX','A short coax; mind the connector types (BNC or SO-239).'],
    ['Listen: hear the crackle','The Listen button in the band bar. An untuned wire: the SWR is far too high.'],['Tune the tuner','The tuner TUNE key. The radio must be on.'],['Listen: the sound is clear','The crackle is gone: speech or FT8 comes through.'],['Make a short transmission','PTT: with the tuner tuned the SWR is low.']],
   win:o=>`Tuned! The ${o.t} matched the ${o.a} on ${o.b} for the ${o.r}: SWR from ${o.s}:1 to about 1.2. The crackle is gone and the sound is clear. If you change band, you must tune again.`},
"""
sub(J, "  m7:{name:'Tek anten'", TR_MS + "  m7:{name:'Tek anten'")
sub(J, "  m7:{name:'One antenna'", EN_MS + "  m7:{name:'One antenna'")
sub(J, "Telsizin ekranında ${nf(GAME.mhz)} MHz var.`", "Telsizin ekranında ${nf(GAME.mhz)} MHz var. İstersen hatta bir tuner de koyabilirsin (isteğe bağlı); bandı 80 m'ye alırsan işe yarar.`")
sub(J, "The radio's display shows ${nf(GAME.mhz)} MHz.`", "The radio's display shows ${nf(GAME.mhz)} MHz. If you like, you may also put a tuner in the line (optional); it helps if you pick 80 m.`")
print('patch23 ok')
