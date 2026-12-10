p='../qsoready/src/head.js';t=open(p).read()
R=[]
def rep(a,b):
    assert t.count(a)==1,(t.count(a),a[:80]);R.append((a,b))
# state
rep("const blank=()=>({act:null,","const blank=()=>({sw:{},act:null,")
# rfEv: the switch joins the selected port to COM
rep("function rfEv(){const rk=R1(),mk=S.place.acc,ak=S.place.ant,Lk={};\n for(const c in CAB)if(S.out[c]&&isCoax(c)){const[a,b]=CAB[c].map(e=>S.att[e]);if(a&&b){Lk[a]=b;Lk[b]=a}}\n",
"""function rfEv(){const rk=R1(),mk=S.place.acc,ak=S.place.ant,Lk={};
 for(const c in CAB)if(S.out[c]&&isCoax(c)){const[a,b]=CAB[c].map(e=>S.att[e]);if(a&&b){Lk[a]=b;Lk[b]=a}}
 let swi=null;
 if(mk&&IT[mk].d.type==='coax_switch'){const sel=S.sw[mk]||'p1',by={};for(const k of radios()){const q=Lk[k+'.'+antPort(IT[k].d).id];if(q===mk+'.p1'||q===mk+'.p2')by[k]=q.slice(mk.length+1)}
  const A=Lk[mk+'.'+sel],B=Lk[mk+'.com'];swi={mk,sel,by,B,mine:rk&&by[rk],off:!!rk&&!!by[rk]&&by[rk]!==sel};if(A&&B){Lk[A]=B;Lk[B]=A}}
""")
rep("return{rk,mk,ak,ra,mt,ma,af,tun,r2m,m2a,direct,rev,","return{sw:swi&&{...swi,ant:!!af&&swi.B===af},rk,mk,ak,ra,mt,ma,af,tun,r2m,m2a,direct,rev,")
# tx handler
rep("  if(ant&&!rf.ok)return say('noAnt',o,'bad');","  if(M().sh)for(const k of radios())if(k!==rk)S.tx[k]=false;\n  if(rf.sw&&rf.sw.off)return say('swOff',{...o,n:rf.sw.sel.slice(1),m:rf.sw.mine.slice(1)},'bad');\n  if(ant&&!rf.ok)return say('noAnt',o,'bad');")
# act: active radio switching also in the sharing mission; the knob
rep("if(M().free&&(a0[0]==='tx'||a0[0]==='pwr')","if((M().free||M().sh)&&(a0[0]==='tx'||a0[0]==='pwr')")
rep(" if(kind==='pwr'&&IT[rk].kind==='acc'){"," if(kind==='swsel'){const mk=S.place.acc;if(!mk||IT[mk].d.type!=='coax_switch')return;const n=(S.sw[mk]||'p1')==='p1'?'p2':'p1';S.sw[mk]=n;for(const k of radios())S.tx[k]=false;return say('swPos',{n:n.slice(1)},'ok')}\n if(kind==='pwr'&&IT[rk].kind==='acc'){")
rep("const AR=M().free&&rs.length>1?","const AR=(M().free||M().sh)&&rs.length>1?")
# draw
rep("IT[S.place.acc].d.type==='multiplexer'?drawMux:","IT[S.place.acc].d.type==='coax_switch'?drawSwitch:IT[S.place.acc].d.type==='multiplexer'?drawMux:")
rep("// router: four LAN sockets","""function drawSwitch(mk,r,E,rp){const d=IT[mk].d,w=Math.min(r.w,230),x0=r.x+(r.w-w)/2,y0=r.y+22,h=r.h-30,sel=S.sw[mk]||'p1',L=t();let s='';
 s+=`<text class="lb" x="${r.x+4}" y="${r.y+14}" font-size="13" font-weight="700" fill="var(--ink)">${esc(itemName(mk))}</text>`;
 s+=`<g data-drag="dev:${mk}" tabindex="0" role="button" aria-label="${esc(itemName(mk))}"><rect x="${x0+3}" y="${y0+4}" width="${w}" height="${h}" rx="8" fill="var(--d-sh)"/><rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="8" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="1.5"/></g>`;
 const px={com:[x0+w*.14,y0+h*.5],p1:[x0+w*.86,y0+h*.28],p2:[x0+w*.86,y0+h*.72]},kc=[x0+w*.5,y0+h*.5],kr=Math.min(h*.3,24);
 const lab=(p,x,y,l,al)=>{s+=sockG(p.conn,x,y);rp[mk+'.'+p.id]={x,y};G.socks.push({id:mk+'.'+p.id,x,y,r:13});s+=`<text x="${al==='end'?x-16:x}" y="${al==='end'?y+4:y+28}" text-anchor="${al}" font-size="11" font-weight="800" fill="#fff" pointer-events="none">${esc(l)}</text>`};
 d.ports.forEach(p=>lab(p,px[p.id][0],px[p.id][1],p.id==='com'?'COM':p.label,p.id==='com'?'middle':'end'));
 const sp=px[sel],ang=Math.atan2(sp[1]-kc[1],sp[0]-kc[0]);
 s+=`<path d="M${px.com[0]} ${px.com[1]}L${kc[0]} ${kc[1]}L${sp[0]-16} ${sp[1]}" fill="none" stroke="#3ad15a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".85" pointer-events="none"/>`;
 s+=`<g data-act="swsel" tabindex="0" role="button" aria-label="${esc(fill(L.swL,{n:sel.slice(1)}))}"><circle cx="${kc[0]}" cy="${kc[1]}" r="${kr+8}" fill="transparent"/><circle cx="${kc[0]}" cy="${kc[1]}" r="${kr}" fill="#2a2e35" stroke="#9aa1ab" stroke-width="2"/><path d="M${kc[0]} ${kc[1]}L${(kc[0]+Math.cos(ang)*kr*.85).toFixed(1)} ${(kc[1]+Math.sin(ang)*kr*.85).toFixed(1)}" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/></g>`;
 return s}
// router: four LAN sockets""")
# texts
rep("dxNoCom:'{r} yayında ama telsiz","swL:'Anahtar {n}. konumda. Çevirmek için dokun.',swPos:'Anahtar {n}. konumda: ortak soket {n}. sokettekine bağlı.',swOff:'{r} yayında ama anahtar öbür konumda: anahtar {n}. konumda, {r} ise {m}. sokete bağlı. Anahtarı çevir.',dxNoCom:'{r} yayında ama telsiz")
rep("dxNoCom:'The {r} is on air but the radio","swL:'Switch in position {n}. Tap to turn it.',swPos:'Switch in position {n}: the common socket goes to whatever is on socket {n}.',swOff:'The {r} is on air but the switch is in the other position: it is in position {n}, and the {r} is on socket {m}. Turn the switch.',dxNoCom:'The {r} is on air but the radio")
# mission
mis=""" {id:'m12',sh:1,band:1,ptt:1,items:['cpvu8','btv','cx','jbp','jpp2','feed'],open:['r1','r2','pw','ant','acc'],
  start:m12start,
  steps:[{ok:()=>!!S.place.ant,h:()=>({slot:'ant',items:['cpvu8','btv']})},{ok:()=>!!S.place.acc&&IT[S.place.acc].d.type==='coax_switch',h:()=>({slot:'acc',items:['cx']})},
   {ok:E=>!!E.rf.sw&&!!E.rf.sw.by.ic705,h:E=>({items:['jbp'],socks:['ic705.'+antPort(IT.ic705.d).id,S.place.acc+'.p1']})},{ok:E=>!!E.rf.sw&&!!E.rf.sw.by.ic7300,h:E=>({items:['jpp2'],socks:['ic7300.'+antPort(IT.ic7300.d).id,S.place.acc+'.p2']})},
   {ok:E=>!!E.rf.sw&&E.rf.sw.ant,h:E=>({items:['feed'],socks:[S.place.ant&&S.place.ant+'.feed',S.place.acc+'.com']})},
   {ok:()=>!!S.flags.tx_ic705,h:()=>({act:'swsel'})},{ok:()=>!!S.flags.tx_ic7300,h:()=>({act:'swsel'})}],
  winO:E=>({a:IT.ic705.d.model,b:IT.ic7300.d.model,m:IT[S.place.acc].d.model,n:IT[S.place.ant].d.model})},
"""
rep(" {id:'sb',free:1,",mis+" {id:'sb',free:1,")
tr="""  m12:{name:'Bir anten, iki telsiz',lv:'Görev 12 · Koaks anahtarı',h1:'Bir anten, iki telsiz',goal:()=>`Elinde iki telsiz (IC-705 ve IC-7300) ve tek anten var. İkisini de aynı antene bağlamak için koaks anahtarı kullanılır: anten ortak (COM) sokete, telsizler 1 ve 2 numaralı soketlere gider; düğme hangi telsizin antene bağlı olduğunu seçer. Aynı anda iki telsiz yayın yapmaz: önce birini, sonra anahtarı çevirip ötekini dene.`,
   how:['Anteni ve anahtarı yerine koy','Her telsiz bir numaralı sokete (1 ve 2)','Anten ortak (COM) sokete; düğmeyle seç'],
   steps:()=>[['Anteni pencerenin dışına as','Anten yeri: CP-VU8 ya da 6BTV.'],['Anahtarı masaya koy','Aksesuar yeri: CX-210A.'],['IC-705\\'i anahtarın 1. soketine bağla','BNC → PL-259 kısa koaks.'],['IC-7300\\'ü anahtarın 2. soketine bağla','PL-259 → PL-259 kısa koaks.'],['Anteni COM soketine bağla','Uzun besleme koaksı: antenin FEED soketi → COM.'],['Seçili telsizle kısa yayın yap','Bant çiplerinden 20 m; anahtar hangi telsizin sokettindeyse o yayın yapar.'],['Düğmeyi çevir, öbür telsizle yayın yap','Anahtar öteki konumda, öteki telsiz: aynı anten, sırayla.']],
   win:o=>`Oldu! Tek anten, iki telsiz: ${o.a} ve ${o.b} ${o.m} ile aynı ${o.n} antenini sırayla kullandı. Anahtar aynı anda yalnız birini bağlar: iki telsiz birlikte yayın yaparsa biri ötekinin gücünü yer.`},
"""
en="""  m12:{name:'One antenna, two radios',lv:'Mission 12 · Coax switch',h1:'One antenna, two radios',goal:()=>`You have two radios (an IC-705 and an IC-7300) and one antenna. A coax switch lets both use it: the antenna goes on the common (COM) socket, the radios go on sockets 1 and 2, and the knob picks which radio is connected. Two radios never transmit at once: try one, then turn the switch and try the other.`,
   how:['Put the antenna and the switch in place','Each radio on its own socket (1 and 2)','Antenna on COM; pick with the knob'],
   steps:()=>[['Hang the antenna outside','Antenna slot: CP-VU8 or 6BTV.'],['Put the switch on the bench','Accessory slot: the CX-210A.'],['Connect the IC-705 to switch socket 1','A short BNC → PL-259 coax.'],['Connect the IC-7300 to switch socket 2','A short PL-259 → PL-259 coax.'],['Connect the antenna to COM','The long feed line: antenna FEED socket → COM.'],['Make a short transmission with the selected radio','Band chips: 20 m; whichever radio sits on the selected socket transmits.'],['Turn the knob and transmit with the other radio','Switch in the other position, other radio: same antenna, one at a time.']],
   win:o=>`Done! One antenna, two radios: the ${o.a} and the ${o.b} took turns on the same ${o.n} through the ${o.m}. The switch connects only one at a time: if both radios transmit together, one takes the other's power.`},
"""
rep(" m9:{name:'Tuner',lv:'Görev 9",tr+" m9:{name:'Tuner',lv:'Görev 9")
rep(" m9:{name:'Tuner',lv:'Mission 9",en+" m9:{name:'Tuner',lv:'Mission 9")
# start
rep("function m10start(){","""function m12start(){const r='ic705',q='ic7300',p='psu25',b={place:{r1:r,r2:q,pw:p},out:{},att:{cord:'wall'},on:{[p]:true,[r]:true,[q]:true},meta:{},band:'20m'};
 for(const x of[r,q]){const c=cabFor(x);b.out[c]=true;CAB[c].forEach(e=>{const n=END[e];b.att[e]=n.leg?p+'.'+IT[p].d.ports.find(z=>z.dir==='out'&&z.pol===n.leg.pol&&mates(n.conn,z.conn)).id:x+'.'+dcPort(IT[x].d).id})}return b}
function m10start(){""")
for a,b in R:t=t.replace(a,b,1)
open(p,'w').write(t)
b=open('../qsoready/src/head.js').read()
print('ok')
