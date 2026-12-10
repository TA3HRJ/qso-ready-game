#!/usr/bin/env python3
"""patch26: mission 10 - one radio, two antennas through a duplexer (second antenna slot, dxEv/dxTx). Every anchor must occur exactly once."""
import os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = R + '/qsoready/src/head.js'
def sub(old, new, cnt=1):
    s = open(J, encoding='utf-8').read(); n = s.count(old)
    assert n == cnt, f'anchor x{n} (want {cnt}): {old[:90]!r}'
    open(J, 'w', encoding='utf-8').write(s.replace(old, new))

# (first eight edits already applied by the failed first run)
# draw: one or two antenna slots
s = open(J, encoding='utf-8').read()
a0 = s.index(" const dk=D&&/^(item|dev):/.test(D)?D.split(':')[1]:null,a=o.ant;G.slots.ant=a;")
a1 = s.index(" const q=o.qso,rs=radios()")
old = s[a0:a1]
assert old.count('\n') == 4, old.count('\n')
new = r""" const dk=D&&/^(item|dev):/.test(D)?D.split(':')[1]:null;
 for(const[sk,a,ix]of open.includes('ant2')?[['ant',o.ant,0],['ant2',o.ant2,1]]:[['ant',o.ant,null]]){G.slots[sk]=a;const two=ix!=null,lab=two?String(ix+1):L.slot.ant;
  if(S.place[sk])s+=cg(S.place[sk],drawAnt(S.place[sk],o,rp,ix));
  else if(open.includes(sk)){const ok=dk&&IT[dk].kind==='ant';s+=`<g data-tgt="slot:${sk}" tabindex="0" role="button" aria-label="${L.slot.ant}${two?' '+lab:''}"><rect x="${a.x}" y="${a.y}" width="${a.w}" height="${a.h}" rx="8" fill="${ok?'var(--acc)':'var(--bench)'}" fill-opacity="${ok?.35:.7}" stroke="${ok?'var(--ink)':'var(--mute)'}" stroke-width="2.5" stroke-dasharray="6 5"/><text class="lb" x="${a.x+a.w/2}" y="${a.y+a.h/2+5}" text-anchor="middle" font-size="${two?18:13}" font-weight="700" fill="var(--ink)">${lab}</text></g>`;if(HN.slot===sk)s+=ringR(a,3)}
  else s+=`<rect x="${a.x}" y="${a.y}" width="${a.w}" height="${a.h}" rx="8" fill="var(--bench)" fill-opacity=".7" stroke="var(--mute)" stroke-width="2" stroke-dasharray="6 5"/>${lock(a.x+a.w/2,a.y+(o.wide?40:18))}<text class="lb" x="${a.x+a.w/2}" y="${a.y+(o.wide?76:40)}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">${L.slot.ant}</text>${o.wide?`<text class="lb" x="${a.x+a.w/2}" y="${a.y+96}" text-anchor="middle" font-size="13" fill="var(--mute)">${lockText('ant')}</text>`:''}`}
"""
s = s[:a0] + new + s[a1:]
open(J, 'w', encoding='utf-8').write(s)

# engine: duplexer used the other way round
sub("function mxTx(rk,o,E){", r"""// mission 10: the radio sits on the common ANT socket, each antenna on the socket that passes its band
function dxEv(){const mk=S.place.acc;if(!M().dx||!mk||IT[mk].d.type!=='multiplexer')return null;const rk=R1(),Lk={};
 for(const c in CAB)if(S.out[c]&&isCoax(c)){const[a,b]=CAB[c].map(e=>S.att[e]);if(a&&b){Lk[a]=b;Lk[b]=a}}
 const ra=rk&&rk+'.'+antPort(IT[rk].d).id,on={};
 for(const p of IT[mk].d.ports){if(p.id==='ant')continue;const t=Lk[mk+'.'+p.id];for(const sk of['ant','ant2']){const a=S.place[sk];if(a&&t===a+'.feed')on[p.id]=a}}
 return{mk,rk,com:!!ra&&Lk[ra]===mk+'.ant',on}}
const dxOk=(E,f,b)=>{const X=E.dx;if(!X)return false;const p=mxPass(X.mk,f)[0],a=p&&X.on[p.id];return!!a&&swrOf(a,b)<=3};
const dxSocks=(f,ak)=>{const mk=S.place.acc;if(!mk||!ak)return[];const p=mxPass(mk,f)[0];return[ak+'.feed',mk+'.'+(p||IT[mk].d.ports[1]).id]};
function dxTx(rk,o,E){const X=E.dx;if(S.tx[rk]){S.tx[rk]=false;return say('rx',o)}
 if(!X||!X.com)return say('dxNoCom',o,'bad');
 const b=bandOf(rk),f=BANDS[b][0],md=IT[X.mk].d,ps=mxPass(X.mk,f);
 if(!ps.length)return say('dxBlock',{...o,m:md.model,b,f:nf(f)},'bad');
 const pd=ps[0],pn=pd.id.toUpperCase(),ak=X.on[pd.id];
 if(!ak)return say('dxNoAnt',{...o,p:pn,b},'bad');
 if(IT[rk].d.tx_power_max_w>(pd.max_w||999))return say('mxHot',{...o,p:pn,w:pd.max_w},'bad');
 const sw=swrOf(ak,b);if(sw>3)return say('swrBad',{...o,m:md.model,s:nf(sw),a:IT[ak].d.model,b},'bad');
 S.tx[rk]=true;const E2=ev();if(E2.load>E2.P.output.a_peak)return;
 S.flags[f<60?'dxHF':'dxVHF']=true;
 say('dxOk',{...o,m:md.model,p:pn,b,s:nf(sw),a:IT[ak].d.model},'ok')}
function mxTx(rk,o,E){""")
sub("mx:mxEv(),", "mx:mxEv(),dx:dxEv(),")
sub("  if(M().mux||(S.place.acc&&IT[S.place.acc].d.type==='multiplexer'))return mxTx(rk,o,E);", "  if(M().dx)return dxTx(rk,o,E);\n  if(M().mux||(S.place.acc&&IT[S.place.acc].d.type==='multiplexer'))return mxTx(rk,o,E);")
sub(" if(E.mx){const X=E.mx;", " if(E.dx){const X=E.dx,ps=mxPass(X.mk,BANDS[BAND()][0]),a=X.com&&ps[0]&&X.on[ps[0].id];if(a)sw=swrOf(a)}\n else if(E.mx){const X=E.mx;")

# mission 10
sub("  winO:E=>({r:rName(R1()),a:IT.wire.d.model,t:itemName(S.place.tun),b:BAND(),s:nf(swrOf('wire'))})},",
"""  winO:E=>({r:rName(R1()),a:IT.wire.d.model,t:itemName(S.place.tun),b:BAND(),s:nf(swrOf('wire'))})},
 {id:'m10',dx:1,band:1,ptt:1,items:['cpvu8','btv','gp9','mx62','mx2000','jbp','feed','feed2'],open:['r1','pw','ant','ant2','acc'],
  start:m10start,
  steps:[{ok:()=>!!S.place.ant,h:()=>({slot:'ant',items:['cpvu8','btv']})},{ok:()=>!!S.place.ant2,h:()=>({slot:'ant2',items:['gp9','cpvu8']})},{ok:()=>!!S.place.acc,h:()=>({slot:'acc',items:MUXS})},
   {ok:E=>!!E.dx&&E.dx.com,h:E=>({items:['jbp'],socks:[E.dx?E.dx.rk&&E.dx.rk+'.'+antPort(IT[E.dx.rk].d).id:'',S.place.acc+'.ant']})},
   {ok:E=>dxOk(E,14.1,'20m'),h:()=>({items:['feed','feed2'],socks:dxSocks(14.1,S.place.ant)})},{ok:E=>dxOk(E,145,'2m'),h:()=>({items:['feed','feed2'],socks:dxSocks(145,S.place.ant2)})},
   {ok:()=>!!S.flags.dxHF,h:E=>needOn(R1(),E)||{act:'tx:'+R1(),view:'front'}},{ok:()=>!!S.flags.dxVHF,h:()=>({})}],
  winO:E=>{const X=E.dx,p=n=>X&&X.on[(mxPass(X.mk,n)[0]||{}).id];return{r:rName(R1()),m:IT[S.place.acc].d.model,a:IT[p(14.1)||S.place.ant].d.model,b:IT[p(145)||S.place.ant2].d.model}}},""")
sub("function m9start(){", """function m10start(){const r='ic705',p='psu10',b={place:{r1:r,pw:p},out:{},att:{cord:'wall'},on:{[p]:true,[r]:true},meta:{},band:'20m'};
 const c=cabFor(r);b.out[c]=true;CAB[c].forEach(e=>{const n=END[e];b.att[e]=n.leg?p+'.'+IT[p].d.ports.find(z=>z.dir==='out'&&z.pol===n.leg.pol&&mates(n.conn,z.conn)).id:r+'.'+dcPort(IT[r].d).id});return b}
function m9start(){""")

# messages
sub("mRev:'Metre ters bağlı: okuma yanlış.",
    "dxNoCom:'{r} yayında ama telsiz bölücünün ortak ANT soketine bağlı değil. Telsizin anten soketinden bölücünün ANT soketine kısa bir koaks tak: ANT, iki bandın ortak ucudur.',dxNoAnt:'{r} {b} bandında yayında ama bölücünün {p} soketinde anten yok. Bu bandı {p} geçiriyor: o sokete antenin besleme kablosunu tak.',dxBlock:'{m} {b} bandını ({f} MHz) hiçbir soketinden geçirmiyor.',dxOk:'{r} {b} bandında yayında: sinyal bölücüde {p} soketinden {a} antenine gidiyor, SWR {s}. Aynı telsiz, aynı çıkış, iki anten.',\n  mRev:'Metre ters bağlı: okuma yanlış.")
sub("mRev:'The meter is connected backwards",
    "dxNoCom:'The {r} is on air but the radio is not on the splitter\\'s common ANT socket. Run a short coax from the radio\\'s antenna socket to the splitter ANT socket: ANT is the end both bands share.',dxNoAnt:'The {r} is on air on {b}, but there is no antenna on the splitter\\'s {p} socket. {p} passes this band: run an antenna feed line to it.',dxBlock:'{m} passes {b} ({f} MHz) on none of its sockets.',dxOk:'The {r} is on air on {b}: the signal leaves the splitter on {p} for the {a}, SWR {s}. Same radio, same output, two antennas.',\n  mRev:'The meter is connected backwards")
sub(" m9:{name:'Tuner',lv:'Görev 9",
""" m10:{name:'İki anten',lv:'Görev 10 · Duplexer ile iki anten',h1:'Tek telsiz, iki anten',goal:()=>`IC-705'in tek bir anten soketi var ve HF'den 70 cm'ye her bandı o soketten verir. Dışarıda iki anten asılı: HF için bir dikey, 2 m / 70 cm için GP-9. Bölücü bu işte ters çalışır: telsiz ortak ANT soketine, her anten kendi bandını geçiren sokete bağlanır. Bandı bant çiplerinden seç; HF'de ve 2 m'de kısa yayın yap.`,
   how:['İki anteni ve bölücüyü yerine koy','Telsiz → bölücünün ANT soketi (ortak uç)','Her anten, kendi bandını geçiren sokete'],
   steps:()=>[['HF anteni pencerenin dışına as','Anten yeri 1: CP-VU8 ya da 6BTV.'],['İkinci anteni as','Anten yeri 2: GP-9 (2 m / 70 cm).'],['Bölücüyü masaya koy','Aksesuar yeri: duplexer ya da triplexer.'],['Telsizi bölücünün ANT soketine bağla','Kısa koaks (BNC → PL-259). ANT iki bandın ortak ucu.'],
    ['HF anteninin kablosunu HF soketine tak','Antenin FEED soketi → bölücünün HF\\'yi geçiren soketi.'],['İkinci antenin kablosunu doğru sokete tak','GP-9 FEED → 2 m\\'yi geçiren soket.'],['HF\\'de kısa yayın yap','Bant çiplerinden 20 m, sonra PTT.'],['2 m\\'de kısa yayın yap','Bant çiplerinden 2 m, sonra PTT: bölücü bandı kendi antenine yollar.']],
   win:o=>`Oldu! ${o.r} tek çıkıştan iki antene gitti: ${o.m} HF'yi ${o.a} antenine, 2 m'yi ${o.b} antenine yolladı. Üç anten gerekirse üçlü bölücü (triplexer) lazım: bir sonraki adım.`},
 m9:{name:'Tuner',lv:'Görev 9""")
sub(" m9:{name:'Tuner',lv:'Mission 9",
""" m10:{name:'Two antennas',lv:'Mission 10 · Two antennas through a duplexer',h1:'One radio, two antennas',goal:()=>`The IC-705 has a single antenna socket that carries every band from HF to 70 cm. Two antennas hang outside: a vertical for HF and a GP-9 for 2 m / 70 cm. The splitter works backwards here: the radio goes on the common ANT socket, each antenna on the socket that passes its band. Pick the band with the band chips; make a short transmission on HF and on 2 m.`,
   how:['Put the two antennas and the splitter in place','Radio → splitter ANT socket (the shared end)','Each antenna on the socket that passes its band'],
   steps:()=>[['Hang the HF antenna outside','Antenna slot 1: CP-VU8 or 6BTV.'],['Hang the second antenna','Antenna slot 2: GP-9 (2 m / 70 cm).'],['Put the splitter on the bench','Accessory slot: the duplexer or the triplexer.'],['Connect the radio to the splitter ANT socket','A short coax (BNC → PL-259). ANT is the end both bands share.'],
    ['Plug the HF antenna line into the HF socket','Antenna FEED socket → the splitter socket that passes HF.'],['Plug the second antenna line into the right socket','GP-9 FEED → the socket that passes 2 m.'],['Make a short transmission on HF','Band chips: 20 m, then PTT.'],['Make a short transmission on 2 m','Band chips: 2 m, then PTT: the splitter sends each band to its own antenna.']],
   win:o=>`Done! The ${o.r} went out of one output to two antennas: the ${o.m} sent HF to the ${o.a} and 2 m to the ${o.b}. For three antennas you need a triplexer: the next step.`},
 m9:{name:'Tuner',lv:'Mission 9""")
# ant 2 fits the antenna item card too
print('patch26 ok')
