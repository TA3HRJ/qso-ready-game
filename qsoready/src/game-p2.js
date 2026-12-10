// ===== QSO Ready engine (P2): every device fact comes from CAT, the ShackVault slice build.py embeds above =====
const DEV=CAT.dev,CONN=CAT.conn;
// ---- mission: which catalog records are on the bench and in the drawer ----
const MISSION={items:[{k:'psu',id:'generic-psu-13v8-10a',kind:'power'},{k:'ic705',id:'icom-ic-705',kind:'radio'},{k:'opc',id:'icom-opc-2421',kind:'cable'},{k:'ft',id:'yaesu-ft-891-dc',kind:'cable'}]};
// ---- game rules the catalog does not hold (yet): how the power key switches off ----
const RULE={'icom-ic-705':{off:'hold',hold_s:1},'yaesu-ft-891':{on:'hold',off:'hold',hold_s:1}};

const IT={},KIND={},CAB={},END={};
MISSION.items.forEach(i=>{IT[i.k]={...i,d:DEV[i.id]};
 if(i.kind==='cable'){const c=DEV[i.id].cable;CAB[i.k]=c.ends.map((conn,j)=>{const e=i.k+'.'+j;END[e]={conn,cab:i.k,j,leg:(c.legs||[]).find(l=>l.end===j)};return e})}else KIND[i.k]=i.kind});
const R='ic705',RAD=IT[R].d,PSU=IT.psu.d;
const mates=(a,b)=>!!CONN[a]&&CONN[a].mates===b;
const port=(d,id)=>d.ports.find(p=>p.id===id);
const ctl=d=>(d.controls||[]).find(c=>c.action==='power');
const rule=d=>({on:'push',off:'push',hold_s:1,...(RULE[d.id]||{})});
const cord=PSU.ports.find(p=>p.captive&&p.sig==='ac');END.cord={conn:cord.conn,cab:null};
const WALL=CONN[cord.conn].mates;
const dcIn=RAD.ports.find(p=>p.sig==='dc'&&p.conn!=='gnd-post'&&p.face!=='internal');
const RIGHT=Object.keys(CAB).find(c=>mates(END[CAB[c][0]].conn,dcIn.conn));
const PCT=ctl(RAD),PRULE=rule(RAD);
const short=d=>d.model.split(' DC power cable')[0];
const forR=d=>(d.model.match(/with ([^)]+)\)/)||[])[1]||(/supplied/.test(d.model)?short(d):'');
const FACES=['left','rear','right'];

const T={tr:{lv:'Prototip · Görev 1',h1:'İlk ışık',goal:'Masayı kur, kabloyu doğru soketlere tak, cihazları aç. Telsizin ekranı yanınca görev biter.',
 how:['Çekmeceden sürükle, boş yuvaya bırak','Soketler görünümünde fişleri tak','Şalteri ve POWER tuşunu aç'],tap:'Dokunarak da olur: önce parça, sonra yer.',
 vFront:'Ön',vSock:'Soketler',vhs:'Bir sokete dokun: adı ve tipi yazar.',dr:'Çekmece',tasks:'Adımlar',reset:'Baştan başla',src:'Kullanılan değerler',dh:'Uyarı',onDesk:'masada',
 slot:{radio:'Telsiz yeri',power:'Güç rafı',ant:'Anten yeri',bat:'Akü yeri'},next:'sonraki görev',
 face:{front:'Ön',rear:'Arka',left:'Sol yan',right:'Sağ yan',top:'Üst',bottom:'Alt'},
 psu:'Güç kaynağı',plugOf:'{r} fişi',lead:{'+':'+ kırmızı','-':'− siyah'},mainsPlug:'Şebeke fişi',term:'terminal',
 itemPsu:'{v} V · {a} A. Şalter, V/A göstergesi, + − terminal, {n} Powerpole.',itemRad:'Batarya takılı değil; {v} V harici besleme, en az {a} A.',
 itemCab:'{r} kutusundan çıkar: {r} fişi ↔ kırmızı/siyah açık uç{f}.',fuse:', {a} A sigorta',cabName:'{m} DC kablosu',
 steps:()=>[['Güç kaynağını rafa koy','Çekmeceden Güç rafına sürükle.'],['Telsizi masaya koy',`${rn()}, boş bir Telsiz yerine.`],['Şebeke fişini prize tak','Güç kaynağının kablosu duvardaki prize.'],
  ['DC kablosunu bağla',`${endName(CAB[RIGHT][0])} → ${rn()} ${fname(dcIn.face).toLowerCase()} · ${dcIn.label}; kırmızı uç + terminale, siyah uç − terminale.`],['Şalteri aç',`Göstergede ${nf(PSU.output.v_nom)} V görünmeli.`],['Telsizi aç',`Ön görünümde ${PCT.label} tuşuna bas.`]],
 qso:'QSO READY',lamps:['Güç','Anten','Bağlantı'],tray:'Kablo tepsisi',wall:'Priz',
 m:{selDev:'{n} elinde: şimdi uygun bir yuvaya dokun.',selEnd:'{n} elinde: şimdi bir sokete dokun.',placed:'{n} yerine oturdu.',placedR:'{n} yerine oturdu. En az {a} A ister; güç kaynağı {p} A verir, yeter.',wrongSlot:'Burası {s}. {n} buraya olmaz.',full:'Bu yuva dolu.',locked:'Bu yuva sonraki görevde açılacak.',
  out:'{n} kablo tepsisinde. Uçlarını soketlere sürükle.',back:'{n} çekmeceye döndü.',fit:'{e} → {s}: oturdu.',nofit:'Olmaz: {e} bu sokete girmez ({s}).',leadPP:'Çıplak uç Powerpole yuvasına girmez. Çıplak uçlar bağlama terminaline gider: kırmızı +, siyah −.',oem:'{s} üreticiye özel: {e} girmez. Telsizin kutusundan çıkan kabloyu kullan.',
  busy:'Bu sokette zaten bir fiş var.',sideOnly:'{r} soketleri yan panellerde. Üstten "Soketler" görünümüne geç.',info:'{l}: {c}.',hot:'İpucu: DC bağlantılarını şalter kapalıyken yap.',
  noMains:'Şalter açık ama gösterge karanlık: şebeke fişi prizde değil.',psuOn:'Güç kaynağı açıldı: {v} V.',psuOff:'Güç kaynağı kapandı.',
  rNoPlug:'{r} açılmıyor: DC kablosu telsize takılı değil.',rNoLead:'{r} açılmıyor: kırmızı ve siyah uçların ikisi de terminale bağlı olmalı.',rNoMains:'{r} açılmıyor: güç kaynağının fişi prizde değil.',rNoPsu:'{r} açılmıyor: güç kaynağı kapalı.',rCap:'{r} açılmıyor: en az {a} A ister, kaynak yalnız {p} A verir.',
  rev:'Kutuplar ters! Kırmızı uç + terminale, siyah uç − terminale. Kılavuz: DC kablonun kutuplarını asla ters bağlama. Şalteri kapat, uçları değiştir.',
  rOn:'İlk ışık! {r} açıldı, kaynak {a} A gösteriyor. QSO Ready panelinde Güç lambası yandı; Anten ve Bağlantı sonraki görevlerde.',rOff:'{r} kapandı.',holdOff:'{r} açık. Kapatmak için {k} tuşuna {s} sn basılı tut.',rLost:'{r} söndü: besleme kesildi.',busyOn:'Önce kapat: açık cihaz yerinden alınmaz.',frontOnly:'{k} tuşu ön panelde: "Ön" görünümüne geç.',detached:'{n} soketten çıktı.'},
 srch:['Değer','Oyunda','Kaynak'],gameRec:'Oyun tip kaydı: tipik bir masa kaynağı, belirli bir ürün değil',
 rowPow:'{r} harici besleme',rowPowV:'{v} V; kaynak en az {a} A. Alışta {rx} A, yayında {tx} A\'e kadar.',rowSock:'{r} soketleri',rowSockOk:'Yerler kılavuz çiziminden ölçüldü.',rowSockAp:'Yerler yaklaşık.',
 rowKey:'{r} {k} tuşu',rowKeyV:'Basınca açılır; {s} sn basılı tutunca kapanır.',rowPsuV:'{v} V · {a} A sürekli, markasız tip',len:' · {m} m',unv:' (doğrulanmadı)',
 data:'Değerler {s} {v} veritabanından okunur.',
 disc:['QSO Ready bir oyundur, teknik danışmanlık değildir.','Marka ve model adları sahiplerinin ticari markalarıdır, yalnız cihazı tanımlamak için kullanılır; üreticilerle bağlantımız ya da onayları yoktur.','Bu bir prototiptir: çizimler stilizedir. Kaynağı kılavuz olan soket yerleri kılavuz çiziminden ölçüldü. Cihazın kılavuzu her zaman önceliklidir.','Gerçek kurulumda sigorta, kutup ve lisans kurallarına uyun.']},
en:{lv:'Prototype · Mission 1',h1:'First light',goal:'Set up the bench, plug the cable into the right sockets, switch things on. The mission ends when the radio\'s screen lights up.',
 how:['Drag from the drawer to an empty slot','Plug the ends in the Sockets view','Flip the switch and press POWER'],tap:'Tapping works too: part first, then place.',
 vFront:'Front',vSock:'Sockets',vhs:'Tap a socket to see its name and type.',dr:'Drawer',tasks:'Steps',reset:'Start over',src:'Values used',dh:'Notice',onDesk:'on the bench',
 slot:{radio:'Radio slot',power:'Power shelf',ant:'Antenna slot',bat:'Battery slot'},next:'next mission',
 face:{front:'Front',rear:'Rear',left:'Left side',right:'Right side',top:'Top',bottom:'Bottom'},
 psu:'Power supply',plugOf:'{r} plug',lead:{'+':'+ red','-':'− black'},mainsPlug:'Mains plug',term:'terminal',
 itemPsu:'{v} V · {a} A. Switch, V/A meter, + − terminals, {n} Powerpoles.',itemRad:'No battery fitted; needs {v} V external power, at least {a} A.',
 itemCab:'Supplied with the {r}: {r} plug ↔ red/black bare ends{f}.',fuse:', {a} A fuse',cabName:'{m} DC cable',
 steps:()=>[['Put the supply on the shelf','Drag it from the drawer to the Power shelf.'],['Put the radio on the bench',`${rn()}, into an empty Radio slot.`],['Plug the mains plug in','The supply\'s cord into the wall outlet.'],
  ['Connect the DC cable',`${endName(CAB[RIGHT][0])} → ${rn()} ${fname(dcIn.face).toLowerCase()} · ${dcIn.label}; red end to +, black end to −.`],['Switch the supply on',`The meter should read ${nf(PSU.output.v_nom)} V.`],['Switch the radio on',`Press ${PCT.label} in the Front view.`]],
 qso:'QSO READY',lamps:['Power','Antenna','Link'],tray:'Cable tray',wall:'Outlet',
 m:{selDev:'Holding {n}: now tap a suitable slot.',selEnd:'Holding {n}: now tap a socket.',placed:'{n} is in place.',placedR:'{n} is in place. It needs at least {a} A; the supply gives {p} A, enough.',wrongSlot:'This is the {s}. {n} does not go here.',full:'This slot is taken.',locked:'This slot opens in a later mission.',
  out:'{n} is in the cable tray. Drag its ends to sockets.',back:'{n} went back to the drawer.',fit:'{e} → {s}: plugged in.',nofit:'No: {e} does not fit this socket ({s}).',leadPP:'A bare end does not go into a Powerpole. Bare ends go to the binding posts: red to +, black to −.',oem:'{s} is maker-specific: the {e} does not fit. Use the cable supplied with the radio.',
  busy:'Something is already plugged in here.',sideOnly:'The {r} sockets are on its side panels. Switch to the "Sockets" view above.',info:'{l}: {c}.',hot:'Tip: make DC connections with the supply switched off.',
  noMains:'Switch is on but the meter is dark: the mains plug is not in the outlet.',psuOn:'Supply on: {v} V.',psuOff:'Supply off.',
  rNoPlug:'The {r} will not start: the DC cable is not in the radio.',rNoLead:'The {r} will not start: both the red and black ends must be on the terminals.',rNoMains:'The {r} will not start: the supply is not plugged into the outlet.',rNoPsu:'The {r} will not start: the supply is off.',rCap:'The {r} will not start: it needs at least {a} A and the supply gives only {p} A.',
  rev:'Reversed polarity! Red end to +, black end to −. The manual says: never reverse the DC cable polarity. Switch off and swap the ends.',
  rOn:'First light! The {r} is on and the supply reads {a} A. The Power lamp on the QSO Ready board is lit; Antenna and Link come in later missions.',rOff:'{r} off.',holdOff:'The {r} is on. To switch it off, hold {k} for {s} s.',rLost:'The {r} went dark: power was cut.',busyOn:'Switch it off first: a device that is on cannot be moved.',frontOnly:'{k} is on the front panel: switch to the "Front" view.',detached:'{n} unplugged.'},
 srch:['Value','In the game','Source'],gameRec:'Game type record: a typical desk supply, not a specific product',
 rowPow:'{r} external power',rowPowV:'{v} V; supply of at least {a} A. {rx} A receiving, up to {tx} A transmitting.',rowSock:'{r} sockets',rowSockOk:'Positions measured from the manual drawing.',rowSockAp:'Positions approximate.',
 rowKey:'{r} {k} key',rowKeyV:'Push to switch on; hold for {s} s to switch off.',rowPsuV:'{v} V · {a} A continuous, unbranded type',len:' · {m} m',unv:' (not verified)',
 data:'Values are read from the {s} {v} database.',
 disc:['QSO Ready is a game, not technical advice.','Brand and model names are trademarks of their owners, used only to identify devices; we are not affiliated with or endorsed by the makers.','This is a prototype: drawings are stylised. Socket positions sourced from a manual are measured from its drawing. The device manual always takes precedence.','In a real station, follow fuse, polarity and licence rules.']}};

const fresh=()=>({L:'tr',view:'front',place:{r1:null,r2:null,pw:null},out:Object.fromEntries(Object.keys(CAB).map(c=>[c,false])),att:{},psuOn:false,radioOn:false,won:false,hotTip:false,msg:null});
const STYPE={r1:'radio',r2:'radio',pw:'power',ant:'ant',bat:'bat'},SKEY='qsor-p2';
let S=fresh(),sel=null,G={socks:[],slots:{},tray:null};
const okS=v=>v&&v.place&&v.out&&Object.keys(CAB).every(c=>c in v.out);
try{const v=JSON.parse(localStorage.getItem(SKEY)||'null');if(okS(v))S={...fresh(),...v}}catch(e){}
try{const h=window.claude?.hot?.data;if(okS(h))S={...fresh(),...h}}catch(e){}
try{window.claude?.hot?.snapshot?.(()=>S)}catch(e){}
const t=()=>T[S.L],esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fill=(s,o)=>s.replace(/\{(\w+)\}/g,(_,k)=>o[k]??'');
const nf=v=>S.L==='tr'?String(v).replace('.',','):String(v);
const rn=()=>RAD.brand+' '+RAD.model,fname=f=>t().face[f]||f;
const RO=()=>({r:RAD.model,k:PCT.label,s:nf(PRULE.hold_s)});
const slotOf=d=>Object.keys(S.place).find(k=>S.place[k]===d);
const itemName=k=>{const i=IT[k],L=t();return i.kind==='power'?L.psu:i.kind==='radio'?rn():fill(L.cabName,{m:short(i.d)})};
function itemDesc(k){const i=IT[k],d=i.d,L=t();
 if(i.kind==='power')return fill(L.itemPsu,{v:nf(d.output.v_nom),a:d.output.a_cont,n:d.ports.filter(p=>p.conn==='dc-pp').length});
 if(i.kind==='radio')return fill(L.itemRad,{v:nf(d.power_in.v_nom),a:d.power_in.psu_min_a});
 return fill(L.itemCab,{r:forR(d),f:d.cable.fuse_a?fill(L.fuse,{a:d.cable.fuse_a}):''})}
function endName(e){const L=t();if(e==='cord')return L.mainsPlug;const n=END[e];if(n.leg)return L.lead[n.leg.pol];return fill(L.plugOf,{r:forR(IT[n.cab].d)})}
const sockPort=id=>{const[d,p]=id.split('.');return port(d===R?RAD:PSU,p)};
const sockName=id=>{if(id==='wall')return t().wall;const[d]=id.split('.'),p=sockPort(id);return d===R?RAD.model+' '+p.label:t().psu+' '+p.label+(p.conn==='dc-term'?' '+t().term:'')};
const sockConn=id=>id==='wall'?WALL:sockPort(id).conn;
const connName=c=>CONN[c]?CONN[c][S.L]:c;
const holder=sid=>Object.keys(S.att).find(e=>S.att[e]===sid);
const psuOut=sid=>sid&&sid.startsWith('psu.')&&sockPort(sid).dir==='out';

// ---- power path, read from the cable's ends and legs and the supply's output poles ----
function ev(){const mains=S.att.cord==='wall',live=S.place.pw==='psu'&&S.psuOn&&mains,radio=!!slotOf(R);
 const pe=holder(R+'.'+dcIn.id),plug=radio&&!!pe;let leads=false,rev=false,fed=false;
 const revOf=c=>CAB[c].some(e=>{const n=END[e],s=S.att[e];return n.leg&&psuOut(s)&&sockPort(s).pol&&sockPort(s).pol!==n.leg.pol});
 if(plug){const os=CAB[END[pe].cab].filter(e=>e!==pe);leads=os.every(e=>psuOut(S.att[e]));rev=leads&&revOf(END[pe].cab);fed=leads&&!rev}
 const revAny=Object.keys(CAB).some(c=>S.out[c]&&revOf(c));
 const cap=PSU.output.a_cont>=(RAD.power_in.psu_min_a||0);
 return{live,radio,plug,leads,rev,revAny,fed,cap,mains}}
const STEP=[()=>S.place.pw==='psu',()=>!!slotOf(R),()=>S.att.cord==='wall',E=>E.fed,E=>E.live,()=>S.radioOn];
function say(k,o,kind){S.msg={k,o:o||{},kind:kind||''}}
function settle(){const E=ev();if(S.radioOn&&!(E.live&&E.fed)){S.radioOn=false;say('rLost',RO(),'bad')}if(S.psuOn&&E.mains&&E.revAny&&S.place.pw)say('rev',null,'bad')}
function need(){const o={};CAB[RIGHT].forEach(e=>{const n=END[e];if(!n.leg)o[e]=R+'.'+dcIn.id;else{const p=PSU.ports.find(q=>q.dir==='out'&&q.pol===n.leg.pol&&mates(n.conn,q.conn));if(p)o[e]='psu.'+p.id}});return o}

// ---- geometry ----
function lay(W){const wide=W>=640;let o;
 if(wide){const rw=Math.min(250,(W-218)/2),desk=290;
  o={wide,H:0,win:{x:16,y:16,w:150,h:250},qso:{x:W-286,y:16,w:270,h:96},slots:{r1:{x:186,y:desk-140,w:rw,h:140},r2:{x:202+rw,y:desk-140,w:rw,h:140},pw:{x:186,y:desk+28,w:Math.min(300,W-500),h:110}},desk};
  o.slots.bat={x:o.slots.pw.x+o.slots.pw.w+20,y:desk+28,w:Math.min(200,W-o.slots.pw.x-o.slots.pw.w-36),h:110};
  o.out={x:56,y:desk+50,w:64,h:64};o.rest={x:88,y:desk+150};o.tray={x:16,y:desk+160,w:W-32,h:76};o.H=o.tray.y+o.tray.h+12}
 else{o={wide,win:{x:12,y:12,w:104,h:96},qso:{x:128,y:12,w:W-140,h:96},slots:{r1:{x:12,y:120,w:W-24,h:150},r2:{x:12,y:282,w:W-24,h:150},pw:{x:12,y:456,w:W-104,h:112}}};
  o.out={x:W-76,y:464,w:64,h:64};o.rest={x:W-44,y:556};o.tray={x:12,y:588,w:W-24,h:162};o.H=o.tray.y+o.tray.h+12}
 o.ant={x:o.win.x+14,y:o.win.y+(o.wide?96:30),w:o.win.w-28,h:o.wide?136:56};return o}
// a face drawn from look.dims_mm, sized to fit a box
function fitFace(d,bx,by,bw,bh,face){const[w0,h0,d0]=d.look.dims_mm,fw=face==='left'||face==='right'?d0:w0,k=Math.min(bw/fw,bh/h0);return{x:bx,y:by,w:fw*k,h:h0*k,k}}
function psuGeo(p){const b=fitFace(PSU,p.x,p.y+22,p.w,p.h-24,'front'),X=v=>b.x+v*b.w,Y=v=>b.y+v*b.h,g={b};
 const ds=PSU.look.layout.display.rect;g.d={x:X(ds[0]),y:Y(ds[1]),w:ds[2]*b.w,h:ds[3]*b.h};
 const c=ctl(PSU);g.sw={x:X(c.pos[0])-13,y:Y(c.pos[1])-20,w:26,h:40};
 PSU.ports.filter(q=>q.face==='front'&&q.pos).forEach(q=>g[q.id]={x:X(q.pos[0]),y:Y(q.pos[1])});return g}
function radioGeo(s){const f=fitFace(RAD,0,0,s.w-20,s.h-30,'front');return{x:s.x+(s.w-f.w)/2,y:s.y+s.h-f.h-4,w:f.w,h:f.h}}
// side panels laid out in a region with a label column beside every panel edge; side by side or stacked, whichever draws them larger
const COL=76,CAP=22;
function panels(s){const fs=FACES.filter(f=>RAD.ports.some(p=>p.face===f&&p.pos)),[W0,H0,D0]=RAD.look.dims_mm,fw=f=>f==='rear'?W0:D0,n=fs.length;
 const tot=fs.reduce((a,f)=>a+fw(f),0),mx=Math.max(...fs.map(fw)),kS=Math.min((s.w-(n+1)*COL)/tot,(s.h-CAP-6)/H0),kT=Math.min((s.w-2*COL)/mx,(s.h-n*(CAP+6))/(n*H0)),k=Math.max(kS,kT),side=kS>=kT;
 const L=(f,x,y)=>({f,x,y,w:fw(f)*k,h:H0*k,k,list:RAD.ports.filter(q=>q.face===f&&q.pos)});
 if(side){const g=(s.w-tot*k)/(n+1);let x=s.x+g;const y=s.y+CAP+(s.h-CAP-H0*k)/2;return fs.map((f,i)=>{const p=L(f,x,y);p.cl=i?{id:'m'+i,x:x-g/2,a:'middle'}:{id:'l',x:x-8,a:'end'};p.cr=i<n-1?{id:'m'+(i+1),x:x+p.w+g/2,a:'middle'}:{id:'r',x:x+p.w+8,a:'start'};x+=p.w+g;return p})}
 const rh=(s.h)/n;return fs.map((f,i)=>{const w=fw(f)*k,x=s.x+(s.w-w)/2,y=s.y+i*rh+CAP+(rh-CAP-H0*k)/2,p=L(f,x,y);p.cl={id:'l'+i,x:x-8,a:'end'};p.cr={id:'r'+i,x:x+w+8,a:'start'};return p})}
// as seen looking straight at the face: on the left side the front edge is on the right
function sockRegion(o,rs){const r=o.slots[rs],ot=rs==='r1'?'r2':'r1',b=o.slots[ot];if(S.place[ot])return r;
 if(o.wide){const y=o.qso.y+o.qso.h+14;return{x:o.slots.r1.x,y,w:o.slots.r2.x+o.slots.r2.w-o.slots.r1.x,h:r.y+r.h-y}}
 return{x:r.x,y:o.slots.r1.y,w:r.w,h:o.slots.r2.y+o.slots.r2.h-o.slots.r1.y}}
const covered=(o,k)=>S.view==='sock'&&STYPE[k]==='radio'&&!S.place[k]&&slotOf(R)&&slotOf(R)!==k;
const panelPos=(p,q)=>({x:p.x+(p.f==='left'?1-q.pos[0]:q.pos[0])*p.w,y:p.y+q.pos[1]*p.h});

// ---- glyphs ----
const inT=p=>G.tray&&p.y>G.tray.y&&p.y<G.tray.y+G.tray.h;
const sag=(a,b,d)=>{if(inT(a)&&inT(b))d=-Math.abs(d)*.6;return sag0(a,b,d)};
const sag0=(a,b,d)=>`M${a.x} ${a.y}C${a.x} ${a.y+d},${b.x} ${b.y+d},${b.x} ${b.y}`;
const SR={'bnc-f':8,'dc-oem':9,'usb-micro':8,'jack35':6.5,'jack25':5,'gnd-post':6.5,'dc-term':12,'dc-pp':11,'dc-4pin':10};
function sockG(c,x,y,pol,z){z=z||1;const r=v=>(v*z).toFixed(1),X=v=>(x+v*z).toFixed(1),Y=v=>(y+v*z).toFixed(1);
 if(c==='dc-term')return`<circle cx="${x}" cy="${y}" r="12" fill="${pol==='+'?'#d4232c':'#16181c'}" stroke="#00000055" stroke-width="2"/><circle cx="${x}" cy="${y}" r="5" fill="#c9ced6"/>`;
 if(c==='dc-pp')return`<rect x="${x-11}" y="${y-7}" width="10" height="14" rx="2" fill="#0b0c0f" stroke="#d4232c" stroke-width="2.5"/><rect x="${x+1}" y="${y-7}" width="10" height="14" rx="2" fill="#0b0c0f" stroke="#8d96bd" stroke-width="2.5"/>`;
 if(c==='dc-oem')return`<rect x="${X(-9)}" y="${Y(-6)}" width="${r(18)}" height="${r(12)}" rx="2" fill="#0b0c0f" stroke="#9aa1ab" stroke-width="2"/><path d="M${X(-4)} ${Y(-2)}v${r(4)}M${X(4)} ${Y(-2)}v${r(4)}" stroke="#9aa1ab" stroke-width="2"/>`;
 if(c==='bnc-f')return`<circle cx="${x}" cy="${y}" r="${r(8)}" fill="#b9bec7" stroke="#5b616b" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="${r(3)}" fill="#16181c"/><path d="M${X(-10)} ${y}h${r(3)}M${X(7)} ${y}h${r(3)}" stroke="#b9bec7" stroke-width="3"/>`;
 if(c==='usb-micro')return`<path d="M${X(-8)} ${Y(-3)}h${r(16)}l${r(-2)} ${r(6)}h${r(-12)}z" fill="#0b0c0f" stroke="#9aa1ab" stroke-width="2"/>`;
 if(c==='gnd-post')return`<path d="M${X(-6.5)} ${y}l${r(3.2)} ${r(-5.5)}h${r(6.5)}l${r(3.2)} ${r(5.5)}l${r(-3.2)} ${r(5.5)}h${r(-6.5)}z" fill="#c9ced6" stroke="#5b616b" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="${r(2)}" fill="#16181c"/>`;
 return`<circle cx="${x}" cy="${y}" r="${r(c==='jack25'?5:6.5)}" fill="#0b0c0f" stroke="#9aa1ab" stroke-width="2"/>`}
function endG(e,x,y){const n=END[e],c=n.conn;let g='';
 if(c==='dc-oem-m')g=`<rect x="-12" y="-8" width="24" height="16" rx="3" fill="#1d2025" stroke="#9aa1ab" stroke-width="1.5"/><rect x="-7" y="-3" width="4" height="6" fill="#c9ced6"/><rect x="3" y="-3" width="4" height="6" fill="#c9ced6"/>`;
 else if(c==='dc-lead')g=`<rect x="-13" y="-6" width="19" height="12" rx="4" fill="${n.leg&&n.leg.pol==='+'?'#d4232c':'#16181c'}" stroke="#ffffff66"/><rect x="6" y="-3" width="9" height="6" rx="1" fill="#d08a3a"/>`;
 else if(c==='dc-pp')g=`<rect x="-11" y="-8" width="10" height="16" rx="2" fill="#d4232c"/><rect x="1" y="-8" width="10" height="16" rx="2" fill="#16181c" stroke="#ffffff55"/>`;
 else if(c==='dc-4pin-m')g=`<rect x="-10" y="-10" width="20" height="20" rx="3" fill="#e9e4d6" stroke="#5b616b" stroke-width="1.5"/>${[[-4,-4],[4,-4],[-4,4],[4,4]].map(([a,b])=>`<rect x="${a-2.5}" y="${b-2.5}" width="5" height="5" fill="#b8b1a0"/>`).join('')}`;
 else g=`<circle r="12" fill="#eef0f3" stroke="#5b616b" stroke-width="2"/><circle cx="-4.5" r="2.2" fill="#5b616b"/><circle cx="4.5" r="2.2" fill="#5b616b"/>`;
 const on=sel===('end:'+e);
 return`<g transform="translate(${x} ${y})" data-drag="end:${e}" tabindex="0" role="button" aria-label="${esc(endName(e))}"><circle r="22" fill="transparent"/>${on?'<circle r="18" fill="none" stroke="var(--acc)" stroke-width="4"/>':''}${g}</g>`}
function ring(x,y,r){return`<circle class="pulse" cx="${x}" cy="${y}" r="${r}" fill="none" stroke="var(--acc)" stroke-width="4"/>`}
function ringR(o,p){return`<rect class="pulse" x="${o.x-p}" y="${o.y-p}" width="${o.w+2*p}" height="${o.h+2*p}" rx="12" fill="none" stroke="var(--acc)" stroke-width="4"/>`}
function lock(x,y){return`<g transform="translate(${x} ${y})"><rect x="-8" y="-2" width="16" height="12" rx="2" fill="var(--mute)"/><path d="M-5 -2v-4a5 5 0 0 1 10 0v4" fill="none" stroke="var(--mute)" stroke-width="2.5"/></g>`}
// socket names in the column beside the nearer panel edge, joined by a leader line (as in a manual's panel figure)
function sockLabels(cols){let s='';cols.forEach(c=>{const it=c.items.sort((a,b)=>a.y-b.y);let last=-1e9;it.forEach(q=>{q.ly=Math.max(q.y,last+16);last=q.ly});
  const over=last-(c.bot-6);if(over>0)it.forEach(q=>q.ly=Math.max(c.top,q.ly-over));
  it.forEach(q=>{const sx=c.a==='end'?q.x-q.r-1:q.x+q.r+1,ex=c.a==='end'?c.x+3:c.a==='start'?c.x-3:c.x+(q.x<c.x?-1:1)*(q.lab.length*3.9+4);
   const tx=c.a==='middle'?c.x:c.x;s+=`<path d="M${sx.toFixed(1)} ${q.y.toFixed(1)}L${(c.a==='middle'?ex:(sx+ex)/2).toFixed(1)} ${q.ly.toFixed(1)}L${ex.toFixed(1)} ${q.ly.toFixed(1)}" fill="none" stroke="var(--mute)" stroke-width="1.5" pointer-events="none"/><text class="lb" x="${tx}" y="${(q.ly+4.5).toFixed(1)}" text-anchor="${c.a}" font-size="13" font-weight="${q.dc?800:700}" fill="var(--ink)" pointer-events="none">${esc(q.lab)}</text>`})});return s}

// ---- draw ----
const svg=document.getElementById('scene');
function draw(){const W=svg.clientWidth||700,o=lay(W),L=t(),E=ev(),cur=STEP.findIndex(f=>!f(E)),D=drag&&drag.src||sel;let s='';
 G={socks:[],slots:{},tray:o.tray,o};
 s+=`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient></defs>`;
 const w=o.win;s+=`<rect x="${w.x}" y="${w.y}" width="${w.w}" height="${w.h}" rx="10" fill="url(#sky)" stroke="var(--ink)" stroke-width="3"/><path d="M${w.x+w.w/2} ${w.y}v${o.wide?80:24}" stroke="var(--ink)" stroke-width="3"/>`;
 const a=o.ant;s+=`<rect x="${a.x}" y="${a.y}" width="${a.w}" height="${a.h}" rx="8" fill="var(--bench)" fill-opacity=".7" stroke="var(--mute)" stroke-width="2" stroke-dasharray="6 5"/>${lock(a.x+a.w/2,a.y+(o.wide?40:18))}<text class="lb" x="${a.x+a.w/2}" y="${a.y+(o.wide?76:40)}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">${L.slot.ant}</text>${o.wide?`<text class="lb" x="${a.x+a.w/2}" y="${a.y+96}" text-anchor="middle" font-size="13" fill="var(--mute)">${L.next}</text>`:''}`;
 G.slots.ant=a;
 const q=o.qso,lit=[S.radioOn,false,false];
 s+=`<rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" rx="12" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="2"/><text x="${q.x+14}" y="${q.y+30}" font-size="20" font-weight="900" style="font-family:var(--disp),Nunito,sans-serif" fill="${lit.every(Boolean)?'var(--acc)':'var(--d-txt)'}">${L.qso}</text>`;
 let lx=q.x+14;L.lamps.forEach((l,i)=>{const x=lx;lx+=33+l.length*8;s+=`<circle cx="${x+9}" cy="${q.y+60}" r="9" fill="${lit[i]?'#3ad15a':'#4a5160'}" stroke="#00000055"/><text x="${x+23}" y="${q.y+65}" font-size="13" font-weight="700" fill="${lit[i]?'#ffffff':'var(--d-txt)'}">${l}</text>`});
 if(o.wide)s+=`<rect x="0" y="${o.desk}" width="${W}" height="16" fill="var(--board)"/><rect x="0" y="${o.desk}" width="${W}" height="3" fill="var(--ink)" opacity=".5"/><rect x="170" y="${o.desk+142}" width="${W-170}" height="10" fill="var(--board)"/>`;
 else['r1','r2','pw'].filter(k=>!covered(o,k)).forEach(k=>{const r=o.slots[k];s+=`<rect x="0" y="${r.y+r.h}" width="${W}" height="8" fill="var(--board)"/>`});
 const u=o.out;s+=`<text class="lb" x="${u.x+u.w/2}" y="${u.y-8}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--mute)">${L.wall}</text><rect x="${u.x}" y="${u.y}" width="${u.w}" height="${u.h}" rx="12" fill="#f4f5f7" stroke="var(--ink)" stroke-width="2"/><circle cx="${u.x+u.w/2}" cy="${u.y+u.h/2}" r="20" fill="#dfe2e7" stroke="#9aa1ab" stroke-width="2"/><circle cx="${u.x+u.w/2-8}" cy="${u.y+u.h/2}" r="3" fill="#3b4049"/><circle cx="${u.x+u.w/2+8}" cy="${u.y+u.h/2}" r="3" fill="#3b4049"/>`;
 G.socks.push({id:'wall',x:u.x+u.w/2,y:u.y+u.h/2});
 for(const k of['r1','r2','pw',...(o.slots.bat?['bat']:[])]){if(covered(o,k))continue;const r=o.slots[k];G.slots[k]=r;const d=S.place[k],dk=D&&/^(item|dev):/.test(D)?D.split(':')[1]:null;
  const ok=dk&&KIND[dk]===STYPE[k]&&!d;
  if(!d)s+=`<g data-tgt="slot:${k}" tabindex="0" role="button" aria-label="${L.slot[STYPE[k]]}"><rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="12" fill="${ok?'var(--acc)':'var(--bg)'}" fill-opacity="${ok?.25:.5}" stroke="${ok?'var(--ink)':'var(--mute)'}" stroke-width="2.5" stroke-dasharray="8 6"/>${k==='bat'?lock(r.x+r.w/2,r.y+r.h/2-20):''}<text x="${r.x+r.w/2}" y="${r.y+r.h/2+5}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--mute)">${L.slot[STYPE[k]]}</text>${k==='bat'?`<text x="${r.x+r.w/2}" y="${r.y+r.h/2+24}" text-anchor="middle" font-size="13" fill="var(--mute)">${L.next}</text>`:''}</g>`}
 const hiSlot=k=>(cur===0&&k==='pw'&&!S.place.pw)||(cur===1&&STYPE[k]==='radio'&&!S.place[k]&&k===(S.place.r1?'r2':'r1'));
 for(const k of['r1','r2','pw'])if(hiSlot(k)&&!S.place[k]&&!covered(o,k))s+=ringR(o.slots[k],3);
 // power supply, laid out from its catalog front face
 let pg=null;if(S.place.pw==='psu'){const r=o.slots.pw;pg=psuGeo(r);const b=pg.b,on=S.psuOn&&E.mains,A=S.radioOn?RAD.power_in.rx_a:0;
  s+=`<text class="lb" x="${r.x+4}" y="${r.y+14}" font-size="13" font-weight="700" fill="var(--ink)">${L.psu} · ${nf(PSU.output.v_nom)} V ${PSU.output.a_cont} A</text>`;
  s+=`<g data-drag="dev:psu" tabindex="0" role="button" aria-label="${L.psu}"><rect x="${b.x+3}" y="${b.y+4}" width="${b.w}" height="${b.h}" rx="10" fill="var(--d-sh)"/><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10" fill="var(--case)" stroke="var(--d-ol)" stroke-width="2"/></g>`;
  const d=pg.d,fs=Math.min(20,d.h*.4);s+=`<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="6" fill="${on?'var(--d-lcd)':'#0b0d12'}"/>`+(on?`<text class="mono" x="${d.x+6}" y="${d.y+d.h*.48}" font-size="${fs}" fill="var(--d-li)">${PSU.output.v_nom.toFixed(1)} V</text><text class="mono" x="${d.x+6}" y="${d.y+d.h*.86}" font-size="${fs*.8}" fill="var(--d-li)">${A.toFixed(1)} A</text>`:'');
  const sw=pg.sw;s+=`<g data-act="psuSw" tabindex="0" role="switch" aria-checked="${S.psuOn}" aria-label="${esc(ctl(PSU).label)}"><rect x="${sw.x-6}" y="${sw.y-8}" width="${sw.w+12}" height="${sw.h+16}" fill="transparent"/><rect x="${sw.x}" y="${sw.y}" width="${sw.w}" height="${sw.h}" rx="5" fill="#1d2025"/><rect x="${sw.x+3}" y="${S.psuOn?sw.y+3:sw.y+sw.h/2}" width="${sw.w-6}" height="${sw.h/2-3}" rx="3" fill="${S.psuOn?(on?'#3ad15a':'#5b616b'):'#3b4049'}"/><text x="${sw.x+sw.w/2}" y="${sw.y+15}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">I</text><text x="${sw.x+sw.w/2}" y="${sw.y+sw.h-5}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">O</text></g>`;
  if(cur===4)s+=ringR(sw,5);
  PSU.ports.filter(p=>p.face==='front'&&p.pos).forEach(p=>{const c=pg[p.id];s+=sockG(p.conn,c.x,c.y,p.pol);G.socks.push({id:'psu.'+p.id,x:c.x,y:c.y})});
  PSU.ports.filter(p=>p.face==='front'&&p.pol).forEach(p=>{const c=pg[p.id];s+=`<text x="${c.x}" y="${c.y+5}" text-anchor="middle" font-size="14" font-weight="900" fill="#fff" pointer-events="none">${p.pol==='+'?'+':'−'}</text>`})}
 // radio: front from look.layout, sockets from ports[].pos on their own faces
 const rs=slotOf(R);let rp={};
 if(rs){const r=o.slots[rs],g=radioGeo(r),ly=RAD.look.layout;
  if(S.view==='front'){s+=`<text class="lb" x="${r.x+r.w-6}" y="${r.y+14}" text-anchor="end" font-size="13" font-weight="700" fill="var(--ink)">${esc(rn())}</text>`;
   const X=v=>g.x+v*g.w,Y=v=>g.y+v*g.h;
   s+=`<g data-drag="dev:${R}" tabindex="0" role="button" aria-label="${esc(rn())}"><rect x="${g.x+2}" y="${g.y+3}" width="${g.w}" height="${g.h}" rx="7" fill="var(--d-sh)"/><rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="7" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="1.5"/><rect x="${g.x+3}" y="${g.y+4}" width="${g.w-6}" height="${g.h-7}" rx="4" fill="var(--d-face)"/>`;
   const[dx,dy,dw,dh]=ly.display.rect.map((v,i)=>i%2?v*g.h:v*g.w);
   if(S.radioOn){s+=`<rect x="${g.x+dx}" y="${g.y+dy}" width="${dw}" height="${dh}" rx="2" fill="#0b1d3a"/><text class="mono" x="${g.x+dx+5}" y="${g.y+dy+dh*.28}" font-size="${dh*.2}" fill="#fff">14.074</text>`;let sd=11;for(let j=0;j<4;j++)for(let i=0;i<16;i++){sd=sd*16807%2147483647;const v=sd/2147483647;s+=`<rect x="${(g.x+dx+3+i*(dw-6)/16).toFixed(1)}" y="${(g.y+dy+dh*.48+j*dh*.11).toFixed(1)}" width="${((dw-6)/16+.2).toFixed(1)}" height="${(dh*.11).toFixed(1)}" fill="${v>.85?'#ffc800':v>.55?'#1f6fd1':'#123a6e'}"/>`}}
   else s+=`<rect x="${g.x+dx}" y="${g.y+dy}" width="${dw}" height="${dh}" rx="2" fill="#07090d"/><path d="M${g.x+dx+dw*.55} ${g.y+dy}l${dw*.18} 0l${-dw*.3} ${dh}l${-dw*.18} 0z" fill="#ffffff10"/>`;
   (ly.keyrows||[]).forEach(kr=>{const kw=(kr.x1-kr.x0)*g.w/kr.n;for(let i=0;i<kr.n;i++)s+=`<rect x="${(X(kr.x0)+i*kw+kw*.12).toFixed(1)}" y="${(Y(kr.y)-3).toFixed(1)}" width="${(kw*.76).toFixed(1)}" height="6" rx="2" fill="var(--d-key)"/>`});
   (ly.knobs||[]).forEach(kn=>{const rr=kn.d*g.h/2;s+=`<circle cx="${X(kn.pos[0])}" cy="${Y(kn.pos[1])}" r="${rr}" fill="var(--d-knob)" stroke="var(--d-ol)"/><circle cx="${X(kn.pos[0])+rr*.4}" cy="${Y(kn.pos[1])-rr*.35}" r="${rr*.16}" fill="var(--d-key)"/>`});
   s+=`<circle cx="${g.x+g.w-8}" cy="${g.y+9}" r="3.5" fill="${S.radioOn?'#3ad15a':'#1f3a26'}"/></g>`;
   const pk={x:X(PCT.pos[0]),y:Y(PCT.pos[1])};s+=`<g data-act="pwr" tabindex="0" role="button" aria-label="${esc(RAD.model+' '+PCT.label)}"><circle cx="${pk.x}" cy="${pk.y}" r="18" fill="transparent"/><rect x="${pk.x-7}" y="${pk.y-5}" width="14" height="10" rx="3" fill="${S.radioOn?'#3ad15a':'var(--d-key)'}" stroke="#ffffff66"/></g><text class="lb" x="${pk.x-8}" y="${g.y-6}" font-size="13" font-weight="700" fill="var(--ink)">⏻ ${esc(PCT.label)}</text>`;
   if(cur===5)s+=ring(pk.x,pk.y,14);
   RAD.ports.filter(p=>p.pos).forEach(p=>rp[p.id]={x:p.face==='left'?g.x-2:p.face==='right'?g.x+g.w+2:g.x+p.pos[0]*g.w,y:p.face==='rear'?g.y:g.y+p.pos[1]*g.h})}
  else{const ps=panels(sockRegion(o,rs));s+=`<g data-drag="dev:${R}" tabindex="0" role="button" aria-label="${esc(rn())}">`;
   ps.forEach((p,j)=>{const fe=p.f==='left'?p.x+p.w-5:p.f==='right'?p.x:null;
    s+=`<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="7" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="1.5"/>${fe!=null?`<rect x="${fe}" y="${p.y+2}" width="5" height="${p.h-4}" rx="2" fill="var(--d-face)"/>`:''}<text class="lb" x="${p.x}" y="${p.y-8}" font-size="13" font-weight="700" fill="var(--ink)">${j?'':esc(RAD.model)+' · '}${fname(p.f)}</text>`});s+='</g>';
   const cols=new Map(),col=(c,bot)=>{const k=c.id;if(!cols.has(k))cols.set(k,{...c,top:bot.t,bot:bot.b,items:[]});return cols.get(k)};
   ps.forEach(p=>{const z=Math.max(.8,Math.min(1.2,p.k/1.5));
    p.list.forEach(q=>{const c=panelPos(p,q);rp[q.id]=c;s+=sockG(q.conn,c.x,c.y,q.pol,z);G.socks.push({id:R+'.'+q.id,x:c.x,y:c.y});
     col(c.x<p.x+p.w/2?p.cl:p.cr,{t:p.y+6,b:p.y+p.h}).items.push({x:c.x,y:c.y,r:(SR[q.conn]||6)*z,lab:q.label,dc:q.id===dcIn.id})})});
   s+=sockLabels([...cols.values()])}}
 // highlights for the held end
 const held=D&&D.startsWith('end:')?D.slice(4):null;
 if(held)G.socks.forEach(k=>{if(mates(END[held].conn,sockConn(k.id))&&(!holder(k.id)||holder(k.id)===held))s+=ring(k.x,k.y,17)});
 else if(cur===2&&pg)s+=ring(u.x+u.w/2,u.y+u.h/2,30);
 else if(cur===3&&S.out[RIGHT]){const nd=need();for(const e in nd)if(S.att[e]!==nd[e]){const k=G.socks.find(x=>x.id===nd[e]);if(k)s+=ring(k.x,k.y,17)}}
 // tray
 const tr=o.tray,outs=Object.keys(CAB).filter(c=>S.out[c]);
 s+=`<g data-tgt="tray"><rect x="${tr.x}" y="${tr.y}" width="${tr.w}" height="${tr.h}" rx="12" fill="var(--bg)" fill-opacity=".55" stroke="var(--mute)" stroke-width="2" stroke-dasharray="4 5"/><text x="${tr.x+10}" y="${tr.y+18}" font-size="13" font-weight="700" fill="var(--mute)">${L.tray}</text></g>`;
 const tpos={};let n=0;outs.forEach((c,ci)=>CAB[c].forEach((e,k)=>{tpos[e]=o.wide?{x:tr.x+150+n*82+ci*30,y:tr.y+34}:{x:tr.x+44+k*92,y:tr.y+42+ci*70};n++}));
 const P=e=>{const v=S.att[e];if(v){if(v==='wall')return{x:u.x+u.w/2,y:u.y+u.h/2};const[d,p]=v.split('.');if(d==='psu'&&pg)return pg[p];if(d===R&&rp[p])return rp[p]}return e==='cord'?o.rest:tpos[e]};
 // cables: one trunk to the plug, then a leg per pole; inline fuse holders from cable.fuse_a
 if(pg){const c=P('cord'),from={x:o.wide?pg.b.x:pg.b.x+pg.b.w,y:pg.b.y+16};s+=`<path d="${sag(from,c,40)}" stroke="#6b7280" stroke-width="5" fill="none" stroke-linecap="round"/>`}
 outs.forEach(c=>{const es=CAB[c],cb=IT[c].d.cable,pl=es.filter(e=>!END[e].leg),lg=es.filter(e=>END[e].leg);
  if(pl.length===1&&lg.length){const a=P(pl[0]),Ls=lg.map(P),mx=Ls.reduce((s,z)=>s+z.x,0)/Ls.length,J=[a,...Ls].every(inT)?{x:(a.x+mx)/2,y:a.y-22}:{x:(a.x+mx)/2,y:Math.max(a.y,...Ls.map(z=>z.y))+30};
   s+=`<path d="${sag(a,J,30)}" stroke="var(--dcb)" stroke-width="6" fill="none" stroke-linecap="round"/>`;
   lg.forEach((e,i)=>{const z=Ls[i];s+=`<path d="${sag(J,z,20)}" stroke="${END[e].leg.pol==='+'?'var(--dc)':'var(--dcb)'}" stroke-width="4" fill="none"/>`;if(cb.fuse_a){const f={x:(J.x*2+z.x)/3,y:(J.y*2+z.y)/3+10};s+=`<rect x="${f.x-8}" y="${f.y-5}" width="16" height="10" rx="3" fill="#2a2e35" stroke="#ffffff55"/>`}})}
  else{const a=P(es[0]),b=P(es[es.length-1]);s+=`<path d="${sag(a,b,40)}" stroke="var(--dcb)" stroke-width="6" fill="none"/><path d="${sag({x:a.x+3,y:a.y},{x:b.x+3,y:b.y},40)}" stroke="var(--dc)" stroke-width="3" fill="none"/>`}});
 const ends=[...(pg?['cord']:[]),...outs.flatMap(c=>CAB[c])];
 ends.forEach(e=>{const p=P(e);s+=endG(e,p.x,p.y);if(!S.att[e]&&e!=='cord')s+=`<text class="lb" x="${p.x}" y="${p.y+34}" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">${esc(endName(e))}</text>`});
 if(cur===2&&pg&&!held)s+=ring(o.rest.x,o.rest.y,22);
 G.socks.forEach(k=>{s+=`<circle data-tgt="sock:${k.id}" cx="${k.x}" cy="${k.y}" r="${k.id.startsWith(R+'.')?11:15}" fill="transparent" tabindex="-1"><title>${esc(sockName(k.id))}</title></circle>`});
 ends.filter(e=>S.att[e]).forEach(e=>{const p=P(e);s+=endG(e,p.x,p.y)});
 svg.setAttribute('viewBox',`0 0 ${W} ${o.H}`);svg.setAttribute('height',o.H);svg.innerHTML=s;
 svg.setAttribute('aria-label',L.h1+': '+L.steps().map((x,i)=>(STEP[i](E)?'✓ ':'✕ ')+x[0]).join(', '))}

// ---- page ----
function srcRows(L){const pi=RAD.power_in,pl=RAD.look.port_layout||{},rows=[],u=v=>v===false?L.unv:'';
 rows.push([fill(L.rowPow,{r:RAD.model}),fill(L.rowPowV,{v:nf(pi.v_nom),a:pi.psu_min_a,rx:nf(pi.rx_a),tx:nf(pi.tx_a_max)}),pi.src]);
 const by=FACES.concat('front').filter(f=>RAD.ports.some(p=>p.face===f)).map(f=>fname(f)+': '+RAD.ports.filter(p=>p.face===f).map(p=>p.label).join(', ')).join(' · ');
 rows.push([fill(L.rowSock,{r:RAD.model}),by+'. '+(pl.verified?L.rowSockOk:L.rowSockAp),pl.src||'']);
 rows.push([fill(L.rowKey,{r:RAD.model,k:PCT.label}),fill(L.rowKeyV,{s:nf(PRULE.hold_s)})+u(PCT.verified),PCT.src]);
 Object.keys(CAB).forEach(c=>{const d=IT[c].d,cb=d.cable;rows.push([itemName(c),itemDesc(c)+(cb.len_m?fill(L.len,{m:nf(cb.len_m)}):'')+u(cb.verified),cb.src])});
 rows.push([L.psu,fill(L.rowPsuV,{v:nf(PSU.output.v_nom),a:PSU.output.a_cont}),/^Game type record/.test(PSU.output.src)?L.gameRec:PSU.output.src]);
 return rows}
function render(){const L=t(),E=ev(),cur=STEP.findIndex(f=>!f(E)),ST=L.steps();
 document.documentElement.lang=S.L;
 for(const k of['lv','h1','goal','dr','tap','tasks','src','dh'])document.getElementById('t-'+k).textContent=L[k];
 document.getElementById('how').innerHTML=L.how.map((h,i)=>`<li><b>${i+1}</b>${h}</li>`).join('');
 document.querySelectorAll('#lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===S.L));
 const nud=(cur===3&&S.out[RIGHT]&&S.view==='front')||(cur===5&&S.view==='sock');
 document.getElementById('view').innerHTML=[['front',L.vFront],['sock',L.vSock]].map(([v,l])=>`<button data-v="${v}" aria-pressed="${S.view===v}" class="${nud&&S.view!==v?'nudge':''}">${l}</button>`).join('');
 document.getElementById('vhint').textContent=S.view==='sock'?L.vhs:'';
 const used=k=>KIND[k]?!!slotOf(k):S.out[k],pulse=k=>(cur===0&&k==='psu')||(cur===1&&k===R)||(cur===3&&k===RIGHT&&!S.out[RIGHT]);
 document.getElementById('drawer').innerHTML=MISSION.items.map(i=>i.k).map(k=>`<button class="item${used(k)?' used':''}${sel==='item:'+k?' sel':''}${!used(k)&&pulse(k)?' pulse-b':''}" ${used(k)?'aria-disabled="true"':`data-drag="item:${k}"`}>${mini(k)}<span>${esc(itemName(k))}<small>${used(k)?L.onDesk:esc(itemDesc(k))}</small></span></button>`).join('');
 document.getElementById('tasks').innerHTML=ST.map(([a,b],i)=>{const d=STEP[i](E);return`<li class="${d?'done':i===cur?'cur':''}"><span class="bx">${d?'✓':i+1}</span><div><b>${esc(a)}</b><small>${esc(b)}</small></div></li>`}).join('');
 const box=document.getElementById('msg'),m=S.msg;box.className='msg'+(m&&m.kind?' '+m.kind:'');box.textContent=m?fill(L.m[m.k]||m.k,m.o):ST[cur<0?5:cur][1];
 document.getElementById('reset').textContent=L.reset;
 document.getElementById('srch').innerHTML=L.srch.map(h=>`<th>${h}</th>`).join('');
 document.getElementById('srcb').innerHTML=srcRows(L).map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')+`<tr><td colspan="3" style="color:var(--mute)">${esc(fill(L.data,{s:CAT.src,v:CAT.ver}))}</td></tr>`;
 document.getElementById('disc').innerHTML=L.disc.map(p=>`<p>${esc(p)}</p>`).join('');
 draw();try{localStorage.setItem(SKEY,JSON.stringify(S))}catch(e){}}
function mini(k){const i=IT[k];
 if(i.kind==='power')return`<svg viewBox="0 0 52 36"><rect x="2" y="6" width="48" height="26" rx="5" fill="var(--case)" stroke="var(--ink)" stroke-width="1.5"/><rect x="12" y="11" width="16" height="16" rx="2" fill="var(--d-lcd)"/><circle cx="36" cy="15" r="4" fill="#d4232c"/><circle cx="44" cy="15" r="4" fill="#16181c"/><rect x="33" y="22" width="14" height="6" rx="1" fill="#3b4049"/><rect x="5" y="14" width="5" height="10" rx="1" fill="#1d2025"/></svg>`;
 if(i.kind==='radio')return`<svg viewBox="0 0 52 36"><rect x="2" y="7" width="48" height="22" rx="3" fill="var(--d-body)"/><rect x="11" y="10" width="22" height="14" rx="1" fill="#1f6fd1"/><circle cx="43" cy="19" r="5" fill="var(--d-knob)" stroke="#ffffff55"/></svg>`;
 const p=END[CAB[k][0]].conn,plug=p==='dc-4pin-m'?'<rect x="2" y="10" width="14" height="14" rx="2" fill="#e9e4d6" stroke="var(--ink)"/>':'<rect x="2" y="12" width="16" height="11" rx="2" fill="#1d2025" stroke="#9aa1ab"/>';
 return`<svg viewBox="0 0 52 36">${plug}<path d="M17 18C26 18 28 12 37 12M17 18C26 18 28 24 37 24" fill="none" stroke="var(--dcb)" stroke-width="3"/><rect x="37" y="8" width="12" height="8" rx="3" fill="#d4232c"/><rect x="37" y="20" width="12" height="8" rx="3" fill="#16181c" stroke="#ffffff55"/></svg>`}

// ---- actions ----
function place(dev,slot){const ty=STYPE[slot];
 if(ty==='ant'||ty==='bat')return say('locked');
 if(KIND[dev]!==ty)return say('wrongSlot',{s:t().slot[ty],n:itemName(dev)},'bad');
 if(S.place[slot]&&S.place[slot]!==dev)return say('full',null,'bad');
 const was=slotOf(dev);if(was===slot)return;
 if(was&&((dev==='psu'&&S.psuOn)||(dev===R&&S.radioOn)))return say('busyOn',null,'bad');
 if(was)S.place[was]=null;S.place[slot]=dev;
 if(dev===R&&S.place.pw==='psu'&&ev().cap)say('placedR',{n:itemName(dev),a:RAD.power_in.psu_min_a,p:PSU.output.a_cont},'ok');else say('placed',{n:itemName(dev)},'ok')}
function remove(dev){const was=slotOf(dev);if(!was)return;if((dev==='psu'&&S.psuOn)||(dev===R&&S.radioOn))return say('busyOn',null,'bad');
 for(const e in S.att)if(S.att[e].startsWith(dev+'.')||(dev==='psu'&&e==='cord'))delete S.att[e];S.place[was]=null;say('back',{n:itemName(dev)})}
function takeOut(c){S.out[c]=true;S.view='sock';say('out',{n:itemName(c)})}
function putBack(c){CAB[c].forEach(e=>delete S.att[e]);S.out[c]=false;say('back',{n:itemName(c)})}
function attach(e,sid){const ec=END[e].conn,sc=sockConn(sid);
 if(!mates(ec,sc)){if(ec==='dc-lead'&&sc==='dc-pp')return say('leadPP',null,'bad');if(sc==='dc-oem')return say('oem',{s:sockName(sid),e:endName(e)},'bad');return say('nofit',{e:endName(e),s:connName(sc)},'bad')}
 const h=holder(sid);if(h&&h!==e)return say('busy',null,'bad');
 S.att[e]=sid;const E=ev();say('fit',{e:endName(e),s:sockName(sid)},'ok');
 if(e!=='cord'&&S.psuOn&&E.mains&&!S.hotTip){S.hotTip=true;S.msg.k='hot';S.msg.kind=''}}
// hold=true when the key was held for rule.hold_s seconds
function act(a,hold){const E=ev();
 if(a==='psuSw'){S.psuOn=!S.psuOn;if(!S.psuOn)say('psuOff');else if(!E.mains)say('noMains',null,'bad');else say('psuOn',{v:nf(PSU.output.v_nom)},'ok');return}
 if(a==='pwr'){const o=RO();
  if(S.radioOn){if(PRULE.off==='hold'&&!hold)return say('holdOff',o);S.radioOn=false;return say('rOff',o)}
  if(PRULE.on==='hold'&&!hold)return say('holdOff',o);
  if(!E.plug)return say('rNoPlug',o,'bad');if(!E.leads)return say('rNoLead',o,'bad');if(!E.mains)return say('rNoMains',o,'bad');if(!S.psuOn)return say('rNoPsu',o,'bad');if(E.rev)return say('rev',null,'bad');
  if(!E.cap)return say('rCap',{...o,a:RAD.power_in.psu_min_a,p:PSU.output.a_cont},'bad');
  S.radioOn=true;S.won=true;say('rOn',{...o,a:nf(RAD.power_in.rx_a)},'ok')}}
const holdable=a=>a==='pwr'&&(S.radioOn?PRULE.off:PRULE.on)==='hold';
function drop(src,tgt){const[k,id]=src.split(':');
 if(k==='item'){if(KIND[id]){if(tgt&&tgt.startsWith('slot:'))place(id,tgt.slice(5))}else if(tgt&&tgt!=='drawer')takeOut(id)}
 else if(k==='dev'){if(tgt&&tgt.startsWith('slot:'))place(id,tgt.slice(5));else if(tgt==='drawer')remove(id)}
 else if(k==='end'){if(!tgt)return;if(tgt.startsWith('sock:'))attach(id,tgt.slice(5));else if(tgt==='tray'||(tgt==='drawer'&&id==='cord')){if(S.att[id]){delete S.att[id];say('detached',{n:endName(id)})}}else if(tgt==='drawer')putBack(END[id].cab);else if(tgt==='radioFront')say('sideOnly',RO())}
 settle()}
function info(sid){say('info',{l:sockName(sid),c:connName(sockConn(sid))})}
function tap(el){const tg=el.closest('[data-tgt]'),dg=el.closest('[data-drag]'),ac=el.closest('[data-act]');
 if(sel&&tg){const s0=sel;sel=null;drop(s0,tg.dataset.tgt)}
 else if(ac){sel=null;act(ac.dataset.act);settle()}
 else if(dg){const v=dg.dataset.drag;if(sel===v){sel=null;S.msg=null}else if(v.startsWith('item:')&&!KIND[v.slice(5)]){sel=null;takeOut(v.slice(5))}else{sel=v;const[k,id]=v.split(':');say(k==='end'?'selEnd':'selDev',{n:k==='end'?endName(id):itemName(id)})}}
 else if(tg&&tg.dataset.tgt.startsWith('sock:'))info(tg.dataset.tgt.slice(5));
 else if(sel){sel=null;S.msg=null}
 render()}

// ---- pointer drag, and press-and-hold on keys whose rule says hold ----
let drag=null,P0=null,LP=null,raf=0,HT=0,held=false,KD=0;
function edge(){raf=0;if(!drag||!LP)return;const m=70,y=LP.y,h=innerHeight;let v=y<m?-(m-y)/4:y>h-m?(y-(h-m))/4:0;if(v){scrollBy(0,v);drag.tgt=hit(LP.x,LP.y,drag.src);raf=requestAnimationFrame(edge)}}const ghost=document.getElementById('ghost');
function hit(cx,cy,src){const el=document.elementFromPoint(cx,cy);if(el&&el.closest('#drawerCard'))return'drawer';
 const r=svg.getBoundingClientRect(),x=cx-r.left,y=cy-r.top;if(x<0||y<0||x>r.width||y>r.height)return null;
 const inR=(b)=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;
 if(src.startsWith('end:')){const e=src.slice(4),near=G.socks.map(k=>({k,d:Math.hypot(k.x-x,k.y-y)})).filter(o=>o.d<(G.o.wide?30:34)).sort((a,b)=>a.d-b.d);
  const good=near.find(o=>mates(END[e].conn,sockConn(o.k.id))&&(!holder(o.k.id)||holder(o.k.id)===e));if(good)return'sock:'+good.k.id;if(near[0])return'sock:'+near[0].k.id;
  if(inR(G.tray))return'tray';const rs=slotOf(R);if(rs&&S.view==='front'&&inR(G.slots[rs]))return'radioFront';return null}
 if(src.startsWith('item:')&&!KIND[src.slice(5)])return'scene';
 for(const k in G.slots)if(inR(G.slots[k]))return'slot:'+k;return null}
function holdDone(a){HT=0;held=true;act(a,true);settle();render()}
document.addEventListener('pointerdown',e=>{if(e.button>0)return;const el=e.target.closest('[data-drag],[data-act],[data-tgt]');if(!el)return;P0={el,x:e.clientX,y:e.clientY};held=false;
 const a=el.getAttribute('data-act');if(a&&holdable(a))HT=setTimeout(()=>holdDone(a),PRULE.hold_s*1000);
 if(el.hasAttribute('data-drag'))e.preventDefault()});
document.addEventListener('pointermove',e=>{if(!P0)return;const src=P0.el.dataset&&P0.el.dataset.drag;if(!src)return;
 if(!drag){if(Math.hypot(e.clientX-P0.x,e.clientY-P0.y)<8)return;drag={src,tgt:null};sel=null;const[k,id]=src.split(':');ghost.textContent=k==='end'?endName(id):itemName(id);ghost.hidden=false;draw()}
 ghost.style.transform=`translate(${e.clientX+12}px,${e.clientY-38}px)`;LP={x:e.clientX,y:e.clientY};drag.tgt=hit(e.clientX,e.clientY,drag.src);if(!raf)raf=requestAnimationFrame(edge)});
document.addEventListener('pointerup',e=>{clearTimeout(HT);HT=0;if(!P0)return;const el=P0.el;P0=null;if(held){held=false;return}
 if(drag){const d=drag;drag=null;ghost.hidden=true;d.tgt=hit(e.clientX,e.clientY,d.src);drop(d.src,d.tgt);render()}else tap(el)});
document.addEventListener('pointercancel',()=>{clearTimeout(HT);HT=0;P0=null;if(drag){drag=null;ghost.hidden=true;render()}});
document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('[data-act]'))e.preventDefault()});
document.addEventListener('keyup',()=>{KD=0});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const el=document.activeElement;if(!el||!el.closest||!el.closest('[data-drag],[data-act],[data-tgt]'))return;
 e.preventDefault();const a=el.getAttribute('data-act');
 if(e.repeat){if(a&&KD&&holdable(a)&&Date.now()-KD>=PRULE.hold_s*1000){KD=0;holdDone(a);const n=document.querySelector(`[data-act="${a}"]`);if(n)n.focus()}return}
 KD=Date.now();const key=['drag','act','tgt'].map(x=>el.getAttribute('data-'+x)).find(Boolean);tap(el);const n=document.querySelector(`[data-drag="${key}"],[data-act="${key}"],[data-tgt="${key}"]`);if(n)n.focus()});
document.getElementById('view').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.view=b.dataset.v;S.msg=null;render()});
document.getElementById('lang').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.L=b.dataset.l;render()});
document.getElementById('reset').addEventListener('click',()=>{const l=S.L;S=fresh();S.L=l;sel=null;render()});
const ro=new ResizeObserver(()=>draw());ro.observe(svg);
render();
