// ===== QSO Ready engine (P3): device facts come from CAT (the ShackVault slice build.py embeds above); missions are data =====
const DEV=CAT.dev,CONN=CAT.conn;
const REC={psu10:'generic-psu-13v8-10a',psu25:'generic-psu-13v8-25a',ic705:'icom-ic-705',ft891:'yaesu-ft-891',opc:'icom-opc-2421',ftdc:'yaesu-ft-891-dc'};
// ---- missions: what is in the drawer, which radios count, how the bench starts, and the step checks ----
const MISSIONS=[
 {id:'m1',items:['psu10','ic705','opc','ftdc'],radios:['ic705'],
  steps:[(E)=>!!E.pk,()=>!!slotOf('ic705'),E=>E.mains,E=>E.R.ic705.fed,E=>E.live,()=>!!S.on.ic705]},
 {id:'m2',items:['psu10','psu25','ic705','ft891','opc','ftdc'],radios:['ic705','ft891'],
  start:{place:{r1:'ic705',r2:null,pw:'psu10'},out:{opc:true},att:{cord:'wall','opc.0':'ic705.dc','opc.1':'psu10.pos','opc.2':'psu10.neg'},on:{psu10:true,ic705:true}},
  steps:[()=>!!slotOf('ft891'),E=>E.R.ft891.fed,()=>!!S.on.ft891,()=>!!S.flags.tx_ft891,()=>!!S.flags.tx_ic705,()=>!!S.flags.both]},
 {id:'m3',soon:true},{id:'m4',soon:true}];
// which radio's power key each step waits for (for the pulse ring)
const PWR_STEP={m1:{5:'ic705'},m2:{2:'ft891'}};
// ---- game rules the catalog does not hold (yet): how a power key switches off ----
const RULE={'icom-ic-705':{off:'hold',hold_s:1},'yaesu-ft-891':{on:'hold',off:'hold',hold_s:1}};

const IT={},CAB={},END={};
for(const k in REC){const d=DEV[REC[k]],kind=d.type==='transceiver'?'radio':d.type==='power_supply'?'power':'cable';IT[k]={k,d,kind};
 if(kind==='cable')CAB[k]=d.cable.ends.map((conn,j)=>{const e=k+'.'+j;END[e]={conn,cab:k,j,leg:(d.cable.legs||[]).find(l=>l.end===j)};return e})}
END.cord={conn:'schuko-m',cab:null};
const mates=(a,b)=>!!CONN[a]&&CONN[a].mates===b;
const port=(d,id)=>d.ports.find(p=>p.id===id);
const ctl=d=>(d.controls||[]).find(c=>c.action==='power');
const rule=d=>({on:'push',off:'push',hold_s:1,...(RULE[d.id]||{})});
const dcPort=d=>d.ports.find(p=>p.sig==='dc'&&p.conn!=='gnd-post'&&p.face!=='internal');
const short=d=>d.model.split(' DC power cable')[0];
const forR=d=>(d.model.match(/with ([^)]+)\)/)||[])[1]||(/supplied/.test(d.model)?short(d):'');
const FACES=['left','rear','right'],CAP_N={'dc-term':2};

const T={tr:{tap:'Dokunarak da olur: önce parça, sonra yer.',vFront:'Ön',vSock:'Soketler',vhs:'Bir sokete dokun: adı ve tipi yazar.',dr:'Çekmece',tasks:'Adımlar',reset:'Görevi baştan başlat',next:'Sonraki görev →',src:'Kullanılan değerler',dh:'Uyarı',onDesk:'masada',inTray:'tepside',
 soon:'yakında',
 slot:{radio:'Telsiz yeri',power:'Güç rafı',ant:'Anten yeri',bat:'Akü yeri'},next2:'sonraki görev',
 face:{front:'Ön',rear:'Arka',left:'Sol yan',right:'Sağ yan',top:'Üst',bottom:'Alt'},
 psu:'Güç kaynağı',plugOf:'{r} fişi',lead:{'+':'+ kırmızı','-':'− siyah'},mainsPlug:'Şebeke fişi',term:'terminal',
 itemPsu:'{v} V · {a} A sürekli, {p} A tepe. Şalter, V/A göstergesi, + − terminal, {n} Powerpole.',itemRad:'{v} V harici besleme, en az {a} A. Alışta {rx} A, yayında {tx} A.',
 itemCab:'{r} kutusundan çıkar: {r} fişi ↔ kırmızı/siyah açık uç{f}.',fuse:', {a} A sigorta',cabName:'{m} DC kablosu',
 qso:'QSO READY',lamps:['Güç','Anten','Bağlantı'],tray:'Kablo tepsisi',wall:'Priz',ptt:'PTT',
 ms:{
  m1:{name:'İlk ışık',lv:'Görev 1 · Güç kur',h1:'İlk ışık',goal:'Masayı kur, kabloyu doğru soketlere tak, cihazları aç. Telsizin ekranı yanınca görev biter.',
   how:['Çekmeceden sürükle, boş yuvaya bırak','Soketler görünümünde fişleri tak','Şalteri ve POWER tuşunu aç'],
   steps:()=>[['Güç kaynağını rafa koy','Çekmeceden Güç rafına sürükle.'],['Telsizi masaya koy','Icom IC-705, boş bir Telsiz yerine.'],['Şebeke fişini prize tak','Güç kaynağının kablosu duvardaki prize.'],
    ['DC kablosunu bağla',`${endName('opc.0')} → IC-705 ${fname(dcPort(IT.ic705.d).face).toLowerCase()} · ${dcPort(IT.ic705.d).label}; kırmızı uç + terminale, siyah uç − terminale.`],['Şalteri aç','Göstergede 13,8 V görünmeli.'],['Telsizi aç',`Ön görünümde ${ctl(IT.ic705.d).label} tuşuna bas.`]],
   win:'İlk ışık! IC-705 açıldı, kaynak 0,5 A gösteriyor. QSO Ready panelinde Güç lambası yandı. Sıradaki görevde masaya ikinci telsiz geliyor.'},
  m2:{name:'İki telsiz',lv:'Görev 2 · Güç bütçesi',h1:'İki telsiz, bir kaynak',goal:'IC-705 kurulu ve açık. Yanına FT-891 gelsin. Yayına geçince kaynak dayanmalı: hangi telsiz kaç amper çeker, kaynak kaç amper verir?',
   how:['FT-891\'i boş Telsiz yerine koy','Kablosunu aynı terminallere tak','PTT ile yayına geç, göstergeyi izle'],
   steps:()=>[['FT-891\'i masaya koy','Boş Telsiz yerine. En az 23 A ister.'],['FT-891\'i besle',`${endName('ftdc.0')} → FT-891 arka · DC IN; uçlar aynı terminallere (bir terminale iki uç girer).`],
    ['FT-891\'i aç','PWR/LOCK gövdenin üstünde: 1 sn basılı tut.'],['FT-891 ile yayına geç','PTT: yayında 23 A çeker. Kaynak dayanmalı.'],['IC-705 ile yayına geç','PTT: yayında 3 A\'den az.'],['İkisi aynı anda yayında','23 A + 3 A. Kaynak dayanıyor mu?']],
   win:'İki telsiz, bir kaynak. FT-891 yayında 23 A, IC-705 3 A: toplam 26 A. 25 A kaynağın sürekli sınırı 25 A, tepe sınırı 27 A: SSB gibi kesik yayında dayanır, FT8 gibi sürekli yayında ikisi birden fazla gelir.'},
  m3:{name:'Anten'},m4:{name:'Bağlantı yuvası'}},
 m:{selDev:'{n} elinde: şimdi uygun bir yuvaya dokun.',selDevB:'{n} elinde: başka bir yuvaya ya da çekmeceye dokun.',selEnd:'{n} elinde: şimdi bir sokete dokun.',placed:'{n} yerine oturdu.',placedR:'{n} yerine oturdu. En az {a} A ister; kaynak {p} A verir, yeter.',placedLow:'{n} yerine oturdu. En az {a} A ister ama kaynak {p} A verir: alışta çalışır, yayında yetmeyebilir.',
  wrongSlot:'Burası {s}. {n} buraya olmaz.',full:'Bu yuva dolu.',locked:'Bu yuva sonraki görevde açılacak.',
  out:'{n} kablo tepsisinde. Uçlarını soketlere sürükle.',back:'{n} çekmeceye döndü.',backLeads:'{n} çekmeceye döndü; ona takılı uçlar tepsiye düştü.',fit:'{e} → {s}: oturdu.',nofit:'Olmaz: {e} bu sokete girmez ({s}).',leadPP:'Çıplak uç Powerpole yuvasına girmez. Çıplak uçlar bağlama terminaline gider: kırmızı +, siyah −.',oem:'{s} başka bir fiş ister: {e} girmez. Her telsiz kendi kutusundan çıkan kabloyla beslenir.',
  busy:'Bu sokette yer yok.',sideOnly:'{r} soketleri {f} panelde. Üstten "Soketler" görünümüne geç.',info:'{l}: {c}.',hot:'İpucu: DC bağlantılarını şalter kapalıyken yap.',
  noMains:'Şalter açık ama gösterge karanlık: şebeke fişi prizde değil.',psuOn:'Güç kaynağı açıldı: {v} V.',psuOff:'Güç kaynağı kapandı.',psuReset:'Güç kaynağı kapandı; koruma sıfırlandı.',
  rNoPlug:'{r} açılmıyor: DC kablosu telsize takılı değil.',rNoLead:'{r} açılmıyor: kırmızı ve siyah uçların ikisi de terminale bağlı olmalı.',rNoMains:'{r} açılmıyor: güç kaynağının fişi prizde değil.',rNoPsu:'{r} açılmıyor: güç kaynağı kapalı.',rTrip:'{r} açılmıyor: kaynak korumada. Şalteri kapatıp aç.',
  rev:'Kutuplar ters! Kırmızı uç + terminale, siyah uç − terminale. Kılavuz: DC kablonun kutuplarını asla ters bağlama. Şalteri kapat, uçları değiştir.',
  rOn:'{r} açıldı, alışta {a} A çekiyor.',rOff:'{r} kapandı.',holdOn:'{r} kapalı. Açmak için {k} tuşuna {s} sn basılı tut.',holdOff:'{r} açık. Kapatmak için {k} tuşuna {s} sn basılı tut.',rLost:'{r} söndü: besleme kesildi.',busyOn:'Önce kapat: açık cihaz yerinden alınmaz.',
  txOff:'Önce {r} açılmalı.',txOn:'{r} yayında: {a} A çekiyor. Kaynaktan toplam {t} A.',txPeak:'{r} yayında: toplam {t} A. Sürekli sınır {c} A aşıldı ama tepe sınırı {p} A içinde: kısa yayında dayanır.',rx:'{r} alışa döndü.',
  trip:'Kaynak korumaya geçti! Yük {t} A, kaynak en çok {p} A verir. Bütün telsizler söndü. Şalteri kapat; daha güçlü bir kaynak gerek.',detached:'{n} soketten çıktı.',focus:'{r} soketleri gösteriliyor.'},
 srch:['Değer','Oyunda','Kaynak'],gameRec:'Oyun tip kaydı: tipik bir masa kaynağı, belirli bir ürün değil',
 rowPow:'{r} harici besleme',rowPowV:'{v} V; kaynak en az {a} A. Alışta {rx} A, yayında {tx} A\'e kadar.',rowSock:'{r} soketleri',rowSockOk:'Yerler kılavuz çiziminden ölçüldü.',rowSockAp:'Yerler yaklaşık.',
 rowKey:'{r} {k} tuşu',keyV:{push:'Basınca açılır',hold:'{s} sn basılı tutunca açılır'},offV:{push:'basınca kapanır.',hold:'{s} sn basılı tutunca kapanır.'},onTop:' Tuş gövdenin üstünde.',rowPsuV:'{v} V · {a} A sürekli, {p} A tepe; markasız tip',len:' · {m} m',unv:' (doğrulanmadı)',
 data:'Değerler {s} {v} veritabanından okunur.',
 disc:['QSO Ready bir oyundur, teknik danışmanlık değildir.','Marka ve model adları sahiplerinin ticari markalarıdır, yalnız cihazı tanımlamak için kullanılır; üreticilerle bağlantımız ya da onayları yoktur.','Bu bir prototiptir: çizimler stilizedir. Kaynağı kılavuz olan soket yerleri kılavuz çiziminden ölçüldü. Cihazın kılavuzu her zaman önceliklidir.','Gerçek kurulumda sigorta, kutup ve lisans kurallarına uyun.']},
en:{tap:'Tapping works too: part first, then place.',vFront:'Front',vSock:'Sockets',vhs:'Tap a socket to see its name and type.',dr:'Drawer',tasks:'Steps',reset:'Restart mission',next:'Next mission →',src:'Values used',dh:'Notice',onDesk:'on the bench',inTray:'in the tray',
 soon:'soon',
 slot:{radio:'Radio slot',power:'Power shelf',ant:'Antenna slot',bat:'Battery slot'},next2:'later mission',
 face:{front:'Front',rear:'Rear',left:'Left side',right:'Right side',top:'Top',bottom:'Bottom'},
 psu:'Power supply',plugOf:'{r} plug',lead:{'+':'+ red','-':'− black'},mainsPlug:'Mains plug',term:'terminal',
 itemPsu:'{v} V · {a} A continuous, {p} A peak. Switch, V/A meter, + − terminals, {n} Powerpoles.',itemRad:'{v} V external power, at least {a} A. {rx} A receiving, {tx} A transmitting.',
 itemCab:'Supplied with the {r}: {r} plug ↔ red/black bare ends{f}.',fuse:', {a} A fuse',cabName:'{m} DC cable',
 qso:'QSO READY',lamps:['Power','Antenna','Link'],tray:'Cable tray',wall:'Outlet',ptt:'PTT',
 ms:{
  m1:{name:'First light',lv:'Mission 1 · Power up',h1:'First light',goal:'Set up the bench, plug the cable into the right sockets, switch things on. The mission ends when the radio\'s screen lights up.',
   how:['Drag from the drawer to an empty slot','Plug the ends in the Sockets view','Flip the switch and press POWER'],
   steps:()=>[['Put the supply on the shelf','Drag it from the drawer to the Power shelf.'],['Put the radio on the bench','Icom IC-705, into an empty Radio slot.'],['Plug the mains plug in','The supply\'s cord into the wall outlet.'],
    ['Connect the DC cable',`${endName('opc.0')} → IC-705 ${fname(dcPort(IT.ic705.d).face).toLowerCase()} · ${dcPort(IT.ic705.d).label}; red end to +, black end to −.`],['Switch the supply on','The meter should read 13.8 V.'],['Switch the radio on',`Press ${ctl(IT.ic705.d).label} in the Front view.`]],
   win:'First light! The IC-705 is on and the supply reads 0.5 A. The Power lamp on the QSO Ready board is lit. In the next mission a second radio joins the bench.'},
  m2:{name:'Two radios',lv:'Mission 2 · Power budget',h1:'Two radios, one supply',goal:'The IC-705 is set up and on. Add the FT-891. When you transmit, the supply has to hold: how many amps does each radio draw, and how many does the supply give?',
   how:['Put the FT-891 in the empty Radio slot','Plug its cable into the same terminals','Key up with PTT and watch the meter'],
   steps:()=>[['Put the FT-891 on the bench','Into the empty Radio slot. It needs at least 23 A.'],['Feed the FT-891',`${endName('ftdc.0')} → FT-891 rear · DC IN; leads onto the same terminals (a terminal takes two leads).`],
    ['Switch the FT-891 on','PWR/LOCK is on top of the body: hold it for 1 s.'],['Transmit on the FT-891','PTT: it draws 23 A on transmit. The supply has to hold.'],['Transmit on the IC-705','PTT: under 3 A on transmit.'],['Both on air at once','23 A + 3 A. Does the supply hold?']],
   win:'Two radios, one supply. The FT-891 draws 23 A on transmit, the IC-705 3 A: 26 A in all. The 25 A supply gives 25 A continuous and 27 A peak: it holds for broken-up speech like SSB, but both together are too much for continuous modes like FT8.'},
  m3:{name:'Antenna'},m4:{name:'Link slot'}},
 m:{selDev:'Holding {n}: now tap a suitable slot.',selDevB:'Holding {n}: tap another slot, or the drawer.',selEnd:'Holding {n}: now tap a socket.',placed:'{n} is in place.',placedR:'{n} is in place. It needs at least {a} A; the supply gives {p} A, enough.',placedLow:'{n} is in place. It needs at least {a} A but the supply gives {p} A: fine on receive, may not hold on transmit.',
  wrongSlot:'This is the {s}. {n} does not go here.',full:'This slot is taken.',locked:'This slot opens in a later mission.',
  out:'{n} is in the cable tray. Drag its ends to sockets.',back:'{n} went back to the drawer.',backLeads:'{n} went back to the drawer; the ends on it fell into the tray.',fit:'{e} → {s}: plugged in.',nofit:'No: {e} does not fit this socket ({s}).',leadPP:'A bare end does not go into a Powerpole. Bare ends go to the binding posts: red to +, black to −.',oem:'{s} takes another plug: the {e} does not fit. Each radio runs on the cable from its own box.',
  busy:'No room on this socket.',sideOnly:'The {r} sockets are on its {f} panel. Switch to the "Sockets" view above.',info:'{l}: {c}.',hot:'Tip: make DC connections with the supply switched off.',
  noMains:'Switch is on but the meter is dark: the mains plug is not in the outlet.',psuOn:'Supply on: {v} V.',psuOff:'Supply off.',psuReset:'Supply off; protection reset.',
  rNoPlug:'The {r} will not start: the DC cable is not in the radio.',rNoLead:'The {r} will not start: both the red and black ends must be on the terminals.',rNoMains:'The {r} will not start: the supply is not plugged into the outlet.',rNoPsu:'The {r} will not start: the supply is off.',rTrip:'The {r} will not start: the supply is in protection. Switch it off and on.',
  rev:'Reversed polarity! Red end to +, black end to −. The manual says: never reverse the DC cable polarity. Switch off and swap the ends.',
  rOn:'The {r} is on, drawing {a} A on receive.',rOff:'{r} off.',holdOn:'The {r} is off. To switch it on, hold {k} for {s} s.',holdOff:'The {r} is on. To switch it off, hold {k} for {s} s.',rLost:'The {r} went dark: power was cut.',busyOn:'Switch it off first: a device that is on cannot be moved.',
  txOff:'Switch the {r} on first.',txOn:'{r} on air: drawing {a} A. {t} A from the supply in all.',txPeak:'{r} on air: {t} A in all. Over the {c} A continuous limit but inside the {p} A peak: it holds for short transmissions.',rx:'{r} back on receive.',
  trip:'The supply went into protection! Load {t} A, the supply gives at most {p} A. All radios went dark. Switch off; a bigger supply is needed.',detached:'{n} unplugged.',focus:'Showing the {r} sockets.'},
 srch:['Value','In the game','Source'],gameRec:'Game type record: a typical desk supply, not a specific product',
 rowPow:'{r} external power',rowPowV:'{v} V; supply of at least {a} A. {rx} A receiving, up to {tx} A transmitting.',rowSock:'{r} sockets',rowSockOk:'Positions measured from the manual drawing.',rowSockAp:'Positions approximate.',
 rowKey:'{r} {k} key',keyV:{push:'Push to switch on',hold:'Hold {s} s to switch on'},offV:{push:'push to switch off.',hold:'hold {s} s to switch off.'},onTop:' The key is on top of the body.',rowPsuV:'{v} V · {a} A continuous, {p} A peak; unbranded type',len:' · {m} m',unv:' (not verified)',
 data:'Values are read from the {s} {v} database.',
 disc:['QSO Ready is a game, not technical advice.','Brand and model names are trademarks of their owners, used only to identify devices; we are not affiliated with or endorsed by the makers.','This is a prototype: drawings are stylised. Socket positions sourced from a manual are measured from its drawing. The device manual always takes precedence.','In a real station, follow fuse, polarity and licence rules.']}};

// ---- state: one save per mission ----
const STYPE={r1:'radio',r2:'radio',pw:'power',ant:'ant',bat:'bat'},SKEY='qsor-p3';
let CUR='m1',L0='tr',WON={},SAVE={};
const M=()=>MISSIONS.find(m=>m.id===CUR);
const blank=()=>({view:'front',focus:null,place:{r1:null,r2:null,pw:null},out:{},att:{},on:{},tx:{},trip:false,won:false,hotTip:false,flags:{},msg:null});
function fresh(mid){const m=MISSIONS.find(x=>x.id===mid),s=blank(),st=m.start||{};Object.assign(s.place,st.place||{});Object.assign(s.out,st.out||{});Object.assign(s.att,st.att||{});Object.assign(s.on,st.on||{});return s}
let S=fresh('m1'),sel=null,G={socks:[],slots:{},tray:null};
try{const v=JSON.parse(localStorage.getItem(SKEY)||'null');if(v&&v.cur){CUR=MISSIONS.some(m=>m.id===v.cur&&!m.soon)?v.cur:'m1';L0=v.L||'tr';WON=v.won||{};SAVE=v.save||{}}}catch(e){}
try{const h=window.claude?.hot?.data;if(h&&h.cur){CUR=h.cur;L0=h.L;WON=h.won||{};SAVE=h.save||{}}}catch(e){}
const okS=v=>v&&v.place&&v.out&&v.att&&v.on&&v.flags;
S=okS(SAVE[CUR])?{...blank(),...SAVE[CUR]}:fresh(CUR);
const persist=()=>{SAVE[CUR]=S;const v={cur:CUR,L:L0,won:WON,save:SAVE};try{localStorage.setItem(SKEY,JSON.stringify(v))}catch(e){}return v};
try{window.claude?.hot?.snapshot?.(()=>persist())}catch(e){}

const t=()=>T[L0],esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fill=(s,o)=>s.replace(/\{(\w+)\}/g,(_,k)=>o[k]??'');
const nf=v=>L0==='tr'?String(v).replace('.',','):String(v);
const fname=f=>t().face[f]||f;
const slotOf=d=>Object.keys(S.place).find(k=>S.place[k]===d);
const inM=k=>M().items.includes(k);
const radios=()=>M().radios.filter(k=>slotOf(k));
const rName=k=>IT[k].d.model,rFull=k=>IT[k].d.brand+' '+IT[k].d.model;
const RO=k=>{const d=IT[k].d,c=ctl(d);return{r:d.model,k:c.label,s:nf(rule(d).hold_s)}};
const itemName=k=>{const i=IT[k],L=t();return i.kind==='power'?L.psu+' · '+i.d.output.a_cont+' A':i.kind==='radio'?rFull(k):fill(L.cabName,{m:short(i.d)})};
function itemDesc(k){const i=IT[k],d=i.d,L=t();
 if(i.kind==='power')return fill(L.itemPsu,{v:nf(d.output.v_nom),a:d.output.a_cont,p:d.output.a_peak,n:d.ports.filter(p=>p.conn==='dc-pp').length});
 if(i.kind==='radio')return fill(L.itemRad,{v:nf(d.power_in.v_nom),a:d.power_in.psu_min_a,rx:nf(d.power_in.rx_a),tx:nf(d.power_in.tx_a_max)});
 return fill(L.itemCab,{r:forR(d),f:d.cable.fuse_a?fill(L.fuse,{a:d.cable.fuse_a}):''})}
function endName(e){const L=t();if(e==='cord')return L.mainsPlug;const n=END[e];if(n.leg)return L.lead[n.leg.pol]+(Object.keys(CAB).filter(c=>S.out[c]).length>1?' · '+forR(IT[n.cab].d):'');return fill(L.plugOf,{r:forR(IT[n.cab].d)})}
const sockPort=id=>{const[d,p]=id.split('.');return port(IT[d].d,p)};
const sockName=id=>{if(id==='wall')return t().wall;const[d]=id.split('.'),p=sockPort(id);return IT[d].kind==='radio'?rName(d)+' '+p.label:t().psu+' '+p.label+(p.conn==='dc-term'?' '+t().term:'')};
const sockConn=id=>id==='wall'?'schuko-f':sockPort(id).conn;
const connName=c=>CONN[c]?CONN[c][L0]:c;
const holders=sid=>Object.keys(S.att).filter(e=>S.att[e]===sid);
const capOf=sid=>sid==='wall'?1:(CAP_N[sockConn(sid)]||1);
const psuOut=sid=>!!sid&&!!S.place.pw&&sid.startsWith(S.place.pw+'.')&&sockPort(sid).dir==='out';

// ---- power path: cable ends and legs, the placed supply's output poles, and the load against its limits ----
function ev(){const pk=S.place.pw,P=pk?IT[pk].d:null,mains=!!pk&&S.att.cord==='wall',live=!!pk&&!!S.on[pk]&&mains&&!S.trip;
 const revOf=c=>CAB[c].some(e=>{const n=END[e],s=S.att[e];return n.leg&&psuOut(s)&&sockPort(s).pol&&sockPort(s).pol!==n.leg.pol});
 const R={};let load=0;
 for(const rk of M().radios){const d=IT[rk].d,dc=dcPort(d),placed=!!slotOf(rk),pe=holders(rk+'.'+dc.id)[0],plug=placed&&!!pe;let leads=false,rev=false,fed=false;
  if(plug){const os=CAB[END[pe].cab].filter(e=>e!==pe);leads=os.every(e=>psuOut(S.att[e]));rev=leads&&revOf(END[pe].cab);fed=leads&&!rev}
  R[rk]={placed,plug,leads,rev,fed};if(S.on[rk]&&fed&&live)load+=S.tx[rk]?d.power_in.tx_a_max:d.power_in.rx_a}
 const revAny=Object.keys(CAB).some(c=>S.out[c]&&revOf(c));
 return{pk,P,mains,live,R,load:Math.round(load*10)/10,revAny}}
const steps=()=>M().steps;
const curStep=E=>steps().findIndex(f=>!f(E));
function say(k,o,kind){S.msg={k,o:o||{},kind:kind||''}}
function settle(){let E=ev();
 for(const rk of M().radios)if(S.on[rk]&&!(E.live&&E.R[rk].fed)){S.on[rk]=false;S.tx[rk]=false;if(!S.trip)say('rLost',RO(rk),'bad')}
 E=ev();if(E.live&&E.load>E.P.output.a_peak){const tl=E.load;S.trip=true;for(const rk of M().radios){S.on[rk]=false;S.tx[rk]=false}S.flags.tripped=true;say('trip',{t:nf(tl),p:E.P.output.a_peak},'bad')}
 E=ev();if(S.on[E.pk]&&E.mains&&E.revAny)say('rev',null,'bad');
 if(!S.won&&curStep(ev())<0){S.won=true;WON[CUR]=true;say('win',null,'ok')}}
function needOf(cab,rk){const o={},P=S.place.pw;CAB[cab].forEach(e=>{const n=END[e];if(!n.leg)o[e]=rk+'.'+dcPort(IT[rk].d).id;else if(P){const p=IT[P].d.ports.find(q=>q.dir==='out'&&q.pol===n.leg.pol&&mates(n.conn,q.conn));if(p)o[e]=P+'.'+p.id}});return o}
const cabFor=rk=>Object.keys(CAB).find(c=>inM(c)&&mates(END[CAB[c][0]].conn,dcPort(IT[rk].d).conn));

// ---- geometry ----
function lay(W){const wide=W>=640;let o;
 if(wide){const rw=Math.min(250,(W-218)/2),desk=290;
  o={wide,H:0,win:{x:16,y:16,w:150,h:250},qso:{x:W-286,y:16,w:270,h:96},slots:{r1:{x:186,y:desk-140,w:rw,h:140},r2:{x:202+rw,y:desk-140,w:rw,h:140},pw:{x:186,y:desk+28,w:Math.min(300,W-500),h:110}},desk};
  o.slots.bat={x:o.slots.pw.x+o.slots.pw.w+20,y:desk+28,w:Math.min(200,W-o.slots.pw.x-o.slots.pw.w-36),h:110};
  o.out={x:56,y:desk+50,w:64,h:64};o.rest={x:88,y:desk+150};o.tray={x:16,y:desk+160,w:W-32,h:76};o.H=o.tray.y+o.tray.h+12}
 else{o={wide,win:{x:12,y:12,w:104,h:96},qso:{x:128,y:12,w:W-140,h:96},slots:{r1:{x:12,y:120,w:W-24,h:150},r2:{x:12,y:282,w:W-24,h:150},pw:{x:12,y:456,w:W-104,h:112}}};
  o.out={x:W-76,y:464,w:64,h:64};o.rest={x:W-44,y:556};o.tray={x:12,y:588,w:W-24,h:162};o.H=o.tray.y+o.tray.h+12}
 o.ant={x:o.win.x+14,y:o.win.y+(o.wide?96:30),w:o.win.w-28,h:o.wide?136:56};return o}
function fitFace(d,bx,by,bw,bh,face){const[w0,h0,d0]=d.look.dims_mm,fw=face==='left'||face==='right'?d0:w0,k=Math.min(bw/fw,bh/h0);return{x:bx,y:by,w:fw*k,h:h0*k,k}}
function psuGeo(P,p){const b=fitFace(P,p.x,p.y+22,p.w,p.h-24,'front'),X=v=>b.x+v*b.w,Y=v=>b.y+v*b.h,g={b};
 const ds=P.look.layout.display.rect;g.d={x:X(ds[0]),y:Y(ds[1]),w:ds[2]*b.w,h:ds[3]*b.h};
 const c=ctl(P);g.sw={x:X(c.pos[0])-13,y:Y(c.pos[1])-20,w:26,h:40};
 P.ports.filter(q=>q.face==='front'&&q.pos).forEach(q=>g[q.id]={x:X(q.pos[0]),y:Y(q.pos[1])});return g}
function radioGeo(d,s){const f=fitFace(d,0,0,s.w-20,s.h-(ctl(d).face==='top'?50:34),'front');return{x:s.x+(s.w-f.w)/2,y:s.y+s.h-f.h-4,w:f.w,h:f.h}}
// socket faces in the Sockets view: side faces get label columns at their edges, a wide rear face gets label rows above and below
const COL=76,CAP=22,ROW=34;
function panels(s,d){const fs=FACES.filter(f=>d.ports.some(p=>p.face===f&&p.pos)),[W0,H0,D0]=d.look.dims_mm,fw=f=>f==='rear'?W0:D0,n=fs.length;
 const L=(f,x,y,k)=>({f,x,y,w:fw(f)*k,h:H0*k,k,list:d.ports.filter(q=>q.face===f&&q.pos)});
 if(n===1&&fw(fs[0])/H0>1.8){const RW=d.ports.filter(q=>q.face===fs[0]&&q.pos&&q.pos[1]<.5).reduce((a,q)=>a+lw(q.label)+6,0)>s.w-8?ROW:22,k=Math.min((s.w-24)/fw(fs[0]),(s.h-CAP-2*RW-6)/H0),w=fw(fs[0])*k,p=L(fs[0],s.x+(s.w-w)/2,s.y+CAP+RW+(s.h-CAP-2*RW-H0*k)/2,k);p.rows=true;p.cap={x:s.x+4,y:s.y+15};return[p]}
 const tot=fs.reduce((a,f)=>a+fw(f),0),mx=Math.max(...fs.map(fw)),kS=Math.min((s.w-(n+1)*COL)/tot,(s.h-CAP-6)/H0),kT=Math.min((s.w-2*COL)/mx,(s.h-n*(CAP+6))/(n*H0)),k=Math.max(kS,kT);
 if(kS>=kT){const g=(s.w-tot*k)/(n+1);let x=s.x+g;const y=s.y+CAP+(s.h-CAP-H0*k)/2;return fs.map((f,i)=>{const p=L(f,x,y,k);p.cl=i?{id:'m'+i,x:x-g/2,a:'middle'}:{id:'l',x:x-8,a:'end'};p.cr=i<n-1?{id:'m'+(i+1),x:x+p.w+g/2,a:'middle'}:{id:'r',x:x+p.w+8,a:'start'};x+=p.w+g;return p})}
 const rh=s.h/n;return fs.map((f,i)=>{const w=fw(f)*k,x=s.x+(s.w-w)/2,y=s.y+i*rh+CAP+(rh-CAP-H0*k)/2,p=L(f,x,y,k);p.cl={id:'l'+i,x:x-8,a:'end'};p.cr={id:'r'+i,x:x+w+8,a:'start'};return p})}
const panelPos=(p,q)=>({x:p.x+(p.f==='left'?1-q.pos[0]:q.pos[0])*p.w,y:p.y+q.pos[1]*p.h});
function sockRegion(o){if(o.wide){const y=o.qso.y+o.qso.h+14,r=o.slots.r1;return{x:r.x,y,w:o.slots.r2.x+o.slots.r2.w-r.x,h:r.y+r.h-y}}
 return{x:o.slots.r1.x,y:o.slots.r1.y,w:o.slots.r1.w,h:o.slots.r2.y+o.slots.r2.h-o.slots.r1.y}}
const sockView=()=>S.view==='sock'&&radios().length>0;
const focusR=()=>{const rs=radios();return rs.includes(S.focus)?S.focus:rs[0]};

// ---- glyphs ----
const inT=p=>G.tray&&p.y>G.tray.y&&p.y<G.tray.y+G.tray.h;
const sag=(a,b,d)=>{if(inT(a)&&inT(b))d=-Math.abs(d)*.6;return sag0(a,b,d)};
const sag0=(a,b,d)=>`M${a.x} ${a.y}C${a.x} ${a.y+d},${b.x} ${b.y+d},${b.x} ${b.y}`;
const SR={'bnc-f':8,'uhf-f':10,'dc-oem':9,'dc-4pin':10,'usb-micro':8,'usb-b':7,'mdin6':7,'mdin8':7,'jack35':6.5,'jack25':5,'gnd-post':6.5,'rj45':8,'dc-term':12,'dc-pp':11};
function sockG(c,x,y,pol,z){z=z||1;const r=v=>(v*z).toFixed(1),X=v=>(x+v*z).toFixed(1),Y=v=>(y+v*z).toFixed(1),ol='stroke="#9aa1ab" stroke-width="2"';
 if(c==='dc-term')return`<circle cx="${x}" cy="${y}" r="12" fill="${pol==='+'?'#d4232c':'#16181c'}" stroke="#00000055" stroke-width="2"/><circle cx="${x}" cy="${y}" r="5" fill="#c9ced6"/>`;
 if(c==='dc-pp')return`<rect x="${x-11}" y="${y-7}" width="10" height="14" rx="2" fill="#0b0c0f" stroke="#d4232c" stroke-width="2.5"/><rect x="${x+1}" y="${y-7}" width="10" height="14" rx="2" fill="#0b0c0f" stroke="#8d96bd" stroke-width="2.5"/>`;
 if(c==='dc-oem')return`<rect x="${X(-9)}" y="${Y(-6)}" width="${r(18)}" height="${r(12)}" rx="2" fill="#0b0c0f" ${ol}/><path d="M${X(-4)} ${Y(-2)}v${r(4)}M${X(4)} ${Y(-2)}v${r(4)}" ${ol}/>`;
 if(c==='dc-4pin')return`<rect x="${X(-10)}" y="${Y(-10)}" width="${r(20)}" height="${r(20)}" rx="2" fill="#e9e4d6" stroke="#5b616b" stroke-width="1.5"/>${[[-4.5,-4.5],[4.5,-4.5],[-4.5,4.5],[4.5,4.5]].map(([a,b])=>`<rect x="${X(a-3)}" y="${Y(b-3)}" width="${r(6)}" height="${r(6)}" fill="#8c8473"/><rect x="${X(a-1.5)}" y="${Y(b-.8)}" width="${r(3)}" height="${r(1.6)}" fill="${a<0?'#16181c':'#d4232c'}"/>`).join('')}`;
 if(c==='bnc-f')return`<circle cx="${x}" cy="${y}" r="${r(8)}" fill="#b9bec7" stroke="#5b616b" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="${r(3)}" fill="#16181c"/><path d="M${X(-10)} ${y}h${r(3)}M${X(7)} ${y}h${r(3)}" stroke="#b9bec7" stroke-width="3"/>`;
 if(c==='uhf-f')return`<rect x="${X(-10)}" y="${Y(-10)}" width="${r(20)}" height="${r(20)}" rx="2" fill="#b9bec7" stroke="#5b616b" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="${r(7)}" fill="#8a9099"/><circle cx="${x}" cy="${y}" r="${r(4.5)}" fill="#e9e4d6"/><circle cx="${x}" cy="${y}" r="${r(1.3)}" fill="#16181c"/>`;
 if(c==='usb-micro')return`<path d="M${X(-8)} ${Y(-3)}h${r(16)}l${r(-2)} ${r(6)}h${r(-12)}z" fill="#0b0c0f" ${ol}/>`;
 if(c==='usb-b')return`<path d="M${X(-6)} ${Y(6)}V${Y(-3)}L${X(-3.5)} ${Y(-6)}H${X(3.5)}L${X(6)} ${Y(-3)}V${Y(6)}Z" fill="#0b0c0f" ${ol}/>`;
 if(c==='mdin6'||c==='mdin8')return`<circle cx="${x}" cy="${y}" r="${r(7)}" fill="#0b0c0f" ${ol}/>${[...Array(c==='mdin6'?6:8)].map((_,i,a)=>{const g=(150-300*i/(a.length-1)+90)*Math.PI/180;return`<circle cx="${(x+3.6*z*Math.cos(g)).toFixed(1)}" cy="${(y+3.6*z*Math.sin(g)).toFixed(1)}" r="${r(.7)}" fill="#d4a017"/>`}).join('')}`;
 if(c==='gnd-post')return`<path d="M${X(-6.5)} ${y}l${r(3.2)} ${r(-5.5)}h${r(6.5)}l${r(3.2)} ${r(5.5)}l${r(-3.2)} ${r(5.5)}h${r(-6.5)}z" fill="#c9ced6" stroke="#5b616b" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="${r(2)}" fill="#16181c"/>`;
 return`<circle cx="${x}" cy="${y}" r="${r(c==='jack25'?5:6.5)}" fill="#0b0c0f" ${ol}/>`}
function endG(e,x,y){const n=END[e],c=n.conn;let g='';
 if(c==='dc-oem-m')g=`<rect x="-12" y="-8" width="24" height="16" rx="3" fill="#1d2025" stroke="#9aa1ab" stroke-width="1.5"/><rect x="-7" y="-3" width="4" height="6" fill="#c9ced6"/><rect x="3" y="-3" width="4" height="6" fill="#c9ced6"/>`;
 else if(c==='dc-lead')g=`<rect x="-13" y="-6" width="19" height="12" rx="4" fill="${n.leg&&n.leg.pol==='+'?'#d4232c':'#16181c'}" stroke="#ffffff66"/><rect x="6" y="-3" width="9" height="6" rx="1" fill="#d08a3a"/>`;
 else if(c==='dc-pp')g=`<rect x="-11" y="-8" width="10" height="16" rx="2" fill="#d4232c"/><rect x="1" y="-8" width="10" height="16" rx="2" fill="#16181c" stroke="#ffffff55"/>`;
 else if(c==='dc-4pin-m')g=`<rect x="-11" y="-11" width="22" height="22" rx="3" fill="#e9e4d6" stroke="#5b616b" stroke-width="1.5"/>${[[-4.5,-4.5],[4.5,-4.5],[-4.5,4.5],[4.5,4.5]].map(([a,b])=>`<rect x="${a-2.8}" y="${b-2.8}" width="5.6" height="5.6" fill="#b8b1a0"/>`).join('')}`;
 else g=`<circle r="12" fill="#eef0f3" stroke="#5b616b" stroke-width="2"/><circle cx="-4.5" r="2.2" fill="#5b616b"/><circle cx="4.5" r="2.2" fill="#5b616b"/>`;
 const on=sel===('end:'+e);
 return`<g transform="translate(${x} ${y})" data-drag="end:${e}" tabindex="0" role="button" aria-label="${esc(endName(e))}"><circle r="22" fill="transparent"/>${on?'<circle r="18" fill="none" stroke="var(--acc)" stroke-width="4"/>':''}${g}</g>`}
function ring(x,y,r){return`<circle class="pulse" cx="${x}" cy="${y}" r="${r}" fill="none" stroke="var(--acc)" stroke-width="4"/>`}
function ringR(o,p){return`<rect class="pulse" x="${o.x-p}" y="${o.y-p}" width="${o.w+2*p}" height="${o.h+2*p}" rx="12" fill="none" stroke="var(--acc)" stroke-width="4"/>`}
function lock(x,y){return`<g transform="translate(${x} ${y})"><rect x="-8" y="-2" width="16" height="12" rx="2" fill="var(--mute)"/><path d="M-5 -2v-4a5 5 0 0 1 10 0v4" fill="none" stroke="var(--mute)" stroke-width="2.5"/></g>`}
const lw=s=>s.length*7.6+4;
// socket names beside the nearer panel edge (columns) or above/below a wide face (rows), joined by leader lines
function sockLabels(cols){let s='';cols.forEach(c=>{
 if(c.row){const it=c.items.sort((a,b)=>a.x-b.x),lv=it.reduce((a,q)=>a+lw(q.lab)+6,0)>c.r-c.l?2:1;
  for(let v=0;v<lv;v++){const sub=it.filter((_,i)=>i%lv===v);let last=-1e9;sub.forEach(q=>{q.lv=v;q.lx=Math.max(q.x,c.l+lw(q.lab)/2,last+lw(q.lab)/2+6);last=q.lx+lw(q.lab)/2});
   last=c.r;[...sub].reverse().forEach(q=>{q.lx=Math.min(q.lx,last-lw(q.lab)/2);last=q.lx-lw(q.lab)/2-6})}
  it.forEach(q=>{const top=c.row==='top',ty=top?c.y-q.lv*15:c.y+q.lv*15,ey=top?ty+5:ty-15,sy=top?q.y-q.r-1:q.y+q.r+1,ky=top?c.py-3:c.py+3;
   s+=`<path d="M${q.x.toFixed(1)} ${sy.toFixed(1)}L${q.x.toFixed(1)} ${ky.toFixed(1)}L${q.lx.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="var(--mute)" stroke-width="1.5" pointer-events="none"/><text class="lb" x="${q.lx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" font-size="13" font-weight="${q.dc?800:700}" fill="var(--ink)" pointer-events="none">${esc(q.lab)}</text>`});return}
 const it=c.items.sort((a,b)=>a.y-b.y);let last=-1e9;it.forEach(q=>{q.ly=Math.max(q.y,last+16);last=q.ly});
 const over=last-(c.bot-6);if(over>0)it.forEach(q=>q.ly=Math.max(c.top,q.ly-over));
 it.forEach(q=>{const sx=c.a==='end'?q.x-q.r-1:q.x+q.r+1,ex=c.a==='end'?c.x+3:c.a==='start'?c.x-3:c.x+(q.x<c.x?-1:1)*(q.lab.length*3.9+4);
  s+=`<path d="M${sx.toFixed(1)} ${q.y.toFixed(1)}L${(c.a==='middle'?ex:(sx+ex)/2).toFixed(1)} ${q.ly.toFixed(1)}L${ex.toFixed(1)} ${q.ly.toFixed(1)}" fill="none" stroke="var(--mute)" stroke-width="1.5" pointer-events="none"/><text class="lb" x="${c.x}" y="${(q.ly+4.5).toFixed(1)}" text-anchor="${c.a}" font-size="13" font-weight="${q.dc?800:700}" fill="var(--ink)" pointer-events="none">${esc(q.lab)}</text>`})});return s}

// ---- draw ----
const svg=document.getElementById('scene');
function drawFront(rk,r,cur,rp){const d=IT[rk].d,g=radioGeo(d,r),ly=d.look.layout,on=!!S.on[rk],tx=!!S.tx[rk],L=t();let s='';
 const X=v=>g.x+v*g.w,Y=v=>g.y+v*g.h;
 s+=`<text class="lb" x="${r.x+r.w-6}" y="${r.y+14}" text-anchor="end" font-size="13" font-weight="700" fill="var(--ink)">${esc(rFull(rk))}</text>`;
 s+=`<g data-drag="dev:${rk}" tabindex="0" role="button" aria-label="${esc(rFull(rk))}"><rect x="${g.x+2}" y="${g.y+3}" width="${g.w}" height="${g.h}" rx="7" fill="var(--d-sh)"/><rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="7" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="1.5"/><rect x="${g.x+3}" y="${g.y+4}" width="${g.w-6}" height="${g.h-7}" rx="4" fill="var(--d-face)"/>`;
 const[dx,dy,dw,dh]=ly.display.rect.map((v,i)=>i%2?v*g.h:v*g.w),DX=g.x+dx,DY=g.y+dy;
 if(on&&ly.display.kind==='tft-touch'){s+=`<rect x="${DX}" y="${DY}" width="${dw}" height="${dh}" rx="2" fill="#0b1d3a"/><text class="mono" x="${DX+5}" y="${DY+dh*.28}" font-size="${dh*.2}" fill="#fff">14.074</text>`;let sd=11;for(let j=0;j<4;j++)for(let i=0;i<16;i++){sd=sd*16807%2147483647;const v=sd/2147483647;s+=`<rect x="${(DX+3+i*(dw-6)/16).toFixed(1)}" y="${(DY+dh*.48+j*dh*.11).toFixed(1)}" width="${((dw-6)/16+.2).toFixed(1)}" height="${(dh*.11).toFixed(1)}" fill="${v>.85?'#ffc800':v>.55?'#1f6fd1':'#123a6e'}"/>`}}
 else if(on)s+=`<rect x="${DX}" y="${DY}" width="${dw}" height="${dh}" rx="2" fill="#0d2a2a"/><text class="mono" x="${DX+dw/2}" y="${DY+dh*.68}" text-anchor="middle" font-size="${Math.min(dh*.55,dw/6.2).toFixed(1)}" fill="#7dffb0">14.074.00</text>`;
 else s+=`<rect x="${DX}" y="${DY}" width="${dw}" height="${dh}" rx="2" fill="#07090d"/><path d="M${DX+dw*.55} ${DY}l${dw*.18} 0l${-dw*.3} ${dh}l${-dw*.18} 0z" fill="#ffffff10"/>`;
 if(tx)s+=`<rect x="${DX+dw-26}" y="${DY+3}" width="22" height="13" rx="3" fill="#d4232c"/><text x="${DX+dw-15}" y="${DY+13.5}" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">TX</text>`;
 (ly.keyrows||[]).forEach(kr=>{const kw=(kr.x1-kr.x0)*g.w/kr.n;for(let i=0;i<kr.n;i++)s+=`<rect x="${(X(kr.x0)+i*kw+kw*.12).toFixed(1)}" y="${(Y(kr.y)-3).toFixed(1)}" width="${(kw*.76).toFixed(1)}" height="6" rx="2" fill="var(--d-key)"/>`});
 (ly.knobs||[]).forEach(kn=>{const rr=kn.d*g.h/2;s+=`<circle cx="${X(kn.pos[0])}" cy="${Y(kn.pos[1])}" r="${rr}" fill="var(--d-knob)" stroke="var(--d-ol)"/><circle cx="${X(kn.pos[0])+rr*.4}" cy="${Y(kn.pos[1])-rr*.35}" r="${rr*.16}" fill="var(--d-key)"/>`});
 s+=`</g>`;
 // power key: on the front face, or on the top face drawn at the top edge
 const c=ctl(d),top=c.face==='top',pk={x:X(c.pos[0]),y:top?g.y-2:Y(c.pos[1])};
 s+=`<g data-act="pwr:${rk}" tabindex="0" role="button" aria-label="${esc(d.model+' '+c.label)}"><circle cx="${pk.x}" cy="${pk.y}" r="18" fill="transparent"/>${top?`<rect x="${pk.x-10}" y="${pk.y-6}" width="20" height="8" rx="3" fill="${on?'#3ad15a':'var(--d-key)'}" stroke="var(--d-ol)"/>`:`<rect x="${pk.x-7}" y="${pk.y-5}" width="14" height="10" rx="3" fill="${on?'#3ad15a':'var(--d-key)'}" stroke="#ffffff66"/>`}</g>`;
 s+=`<text class="lb" x="${top?pk.x+12:pk.x-8}" y="${top?pk.y-9:g.y-6}" text-anchor="${top?'end':'start'}" font-size="13" font-weight="700" fill="var(--ink)">⏻ ${esc(c.label)}</text>`;
 if((PWR_STEP[CUR]||{})[cur]===rk)s+=ring(pk.x,pk.y,14);
 // PTT: a game control, a latching transmit test
 if(CUR!=='m1'){const b={x:Math.max(r.x+4,r.x+r.w-6-lw(rFull(rk))-72),y:r.y,w:64,h:24};s+=`<g data-act="tx:${rk}" tabindex="0" role="switch" aria-checked="${tx}" aria-label="${esc(d.model)} PTT"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="8" fill="${tx?'#d4232c':'var(--bg)'}" stroke="${on?'var(--ink)':'var(--mute)'}" stroke-width="2" ${on?'':'stroke-dasharray="4 3"'}/><circle cx="${b.x+13}" cy="${b.y+12}" r="5" fill="${tx?'#fff':on?'#d4232c':'var(--mute)'}"/><text x="${b.x+24}" y="${b.y+17}" font-size="13" font-weight="800" fill="${tx?'#fff':on?'var(--ink)':'var(--mute)'}">${L.ptt}</text></g>`;
  const want=(cur===3&&rk==='ft891')||(cur===4&&rk==='ic705')||(cur===5&&!tx);if(on&&want)s+=ringR(b,3)}
 d.ports.filter(p=>p.pos).forEach(p=>rp[rk+'.'+p.id]={x:p.face==='left'?g.x-2:p.face==='right'?g.x+g.w+2:g.x+p.pos[0]*g.w,y:p.face==='rear'?g.y+g.h*.5:g.y+p.pos[1]*g.h});
 return s}
function drawSock(rk,o,rp){const d=IT[rk].d,reg=sockRegion(o),others=radios().filter(k=>k!==rk),rw=others.length&&o.wide?128:0,th=others.length&&!o.wide?44:0;let s='';
 const ps=panels({x:reg.x,y:reg.y+th,w:reg.w-rw,h:reg.h-th},d);
 s+=`<g data-drag="dev:${rk}" tabindex="0" role="button" aria-label="${esc(rFull(rk))}">`;
 ps.forEach((p,j)=>{const fe=p.f==='left'?p.x+p.w-5:p.f==='right'?p.x:null,fins=p.f==='rear'&&d.look.layout.rear_fins;
  s+=`<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="7" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="1.5"/>${fe!=null?`<rect x="${fe}" y="${p.y+2}" width="5" height="${p.h-4}" rx="2" fill="var(--d-face)"/>`:''}`;
  if(fins){const[a,b]=fins;for(let x=p.x+a*p.w;x<p.x+b*p.w-3;x+=7)s+=`<rect x="${x.toFixed(1)}" y="${(p.y+p.h*.48).toFixed(1)}" width="3" height="${(p.h*.42).toFixed(1)}" rx="1.5" fill="var(--d-face)"/>`}
  const cp=p.cap||{x:p.x,y:p.y-8};s+=`<text class="lb" x="${cp.x}" y="${cp.y}" font-size="13" font-weight="700" fill="var(--ink)">${j?'':esc(d.model)+' · '}${fname(p.f)}</text>`});s+='</g>';
 const cols=new Map(),col=(c,b)=>{if(!cols.has(c.id))cols.set(c.id,{...c,...b,items:[]});return cols.get(c.id)};
 ps.forEach(p=>{const z=Math.max(.8,Math.min(1.25,p.k/1.5));
  p.list.forEach(q=>{const c=panelPos(p,q);rp[rk+'.'+q.id]=c;s+=sockG(q.conn,c.x,c.y,q.pol,z);G.socks.push({id:rk+'.'+q.id,x:c.x,y:c.y,r:11});
   const it={x:c.x,y:c.y,r:(SR[q.conn]||6)*z,lab:q.label,dc:q===dcPort(d)},lim={l:reg.x+4,r:reg.x+reg.w-rw-4};
   if(p.rows)col(q.pos[1]<.5?{id:'top'}:{id:'bot'},q.pos[1]<.5?{row:'top',y:p.y-10,py:p.y,...lim}:{row:'bot',y:p.y+p.h+19,py:p.y+p.h,...lim}).items.push(it);
   else col(c.x<p.x+p.w/2?p.cl:p.cr,{top:p.y+6,bot:p.y+p.h}).items.push(it)})});
 s+=sockLabels([...cols.values()]);
 // the other radios: a tag to switch to them; their cables end at the tag
 others.forEach((k,i)=>{const b=o.wide?{x:reg.x+reg.w-92,y:reg.y+4+i*44,w:90,h:36}:{x:reg.x+reg.w-92-i*98,y:reg.y+4,w:90,h:36};s+=`<g data-act="focus:${k}" tabindex="0" role="button" aria-label="${esc(rName(k))}"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10" fill="var(--d-body)" stroke="var(--ink)" stroke-width="2"/><text x="${b.x+10}" y="${b.y+23}" font-size="13" font-weight="800" fill="#fff">${esc(rName(k))} ▸</text></g>`;
  IT[k].d.ports.forEach(p=>rp[k+'.'+p.id]={x:b.x-14,y:b.y+b.h/2})});
 return s}
function draw(){const W=svg.clientWidth||700,o=lay(W),L=t(),E=ev(),cur=curStep(E),D=drag&&drag.src||sel,sv=sockView();let s='';
 G={socks:[],slots:{},tray:o.tray,o};
 s+=`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient></defs>`;
 const w=o.win;s+=`<rect x="${w.x}" y="${w.y}" width="${w.w}" height="${w.h}" rx="10" fill="url(#sky)" stroke="var(--ink)" stroke-width="3"/><path d="M${w.x+w.w/2} ${w.y}v${o.wide?80:24}" stroke="var(--ink)" stroke-width="3"/>`;
 const a=o.ant;s+=`<rect x="${a.x}" y="${a.y}" width="${a.w}" height="${a.h}" rx="8" fill="var(--bench)" fill-opacity=".7" stroke="var(--mute)" stroke-width="2" stroke-dasharray="6 5"/>${lock(a.x+a.w/2,a.y+(o.wide?40:18))}<text class="lb" x="${a.x+a.w/2}" y="${a.y+(o.wide?76:40)}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">${L.slot.ant}</text>${o.wide?`<text class="lb" x="${a.x+a.w/2}" y="${a.y+96}" text-anchor="middle" font-size="13" fill="var(--mute)">${L.next2}</text>`:''}`;
 G.slots.ant=a;
 const q=o.qso,lit=[M().radios.every(k=>S.on[k]),false,false];
 s+=`<rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" rx="12" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="2"/><text x="${q.x+14}" y="${q.y+30}" font-size="20" font-weight="900" style="font-family:var(--disp),Nunito,sans-serif" fill="${lit.every(Boolean)?'var(--acc)':'var(--d-txt)'}">${L.qso}</text>`;
 let lx=q.x+14;L.lamps.forEach((l,i)=>{const x=lx;lx+=33+l.length*8;s+=`<circle cx="${x+9}" cy="${q.y+60}" r="9" fill="${lit[i]?'#3ad15a':'#4a5160'}" stroke="#00000055"/><text x="${x+23}" y="${q.y+65}" font-size="13" font-weight="700" fill="${lit[i]?'#ffffff':'var(--d-txt)'}">${l}</text>`});
 const hideR=k=>sv&&STYPE[k]==='radio';
 if(o.wide)s+=`<rect x="0" y="${o.desk}" width="${W}" height="16" fill="var(--board)"/><rect x="0" y="${o.desk}" width="${W}" height="3" fill="var(--ink)" opacity=".5"/><rect x="170" y="${o.desk+142}" width="${W-170}" height="10" fill="var(--board)"/>`;
 else['r1','r2','pw'].filter(k=>!(sv&&k==='r1')).forEach(k=>{const r=o.slots[k];s+=`<rect x="0" y="${r.y+r.h}" width="${W}" height="8" fill="var(--board)"/>`});
 const u=o.out;s+=`<text class="lb" x="${u.x+u.w/2}" y="${u.y-8}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--mute)">${L.wall}</text><rect x="${u.x}" y="${u.y}" width="${u.w}" height="${u.h}" rx="12" fill="#f4f5f7" stroke="var(--ink)" stroke-width="2"/><circle cx="${u.x+u.w/2}" cy="${u.y+u.h/2}" r="20" fill="#dfe2e7" stroke="#9aa1ab" stroke-width="2"/><circle cx="${u.x+u.w/2-8}" cy="${u.y+u.h/2}" r="3" fill="#3b4049"/><circle cx="${u.x+u.w/2+8}" cy="${u.y+u.h/2}" r="3" fill="#3b4049"/>`;
 G.socks.push({id:'wall',x:u.x+u.w/2,y:u.y+u.h/2,r:15});
 const dk=D&&/^(item|dev):/.test(D)?D.split(':')[1]:null;
 for(const k of['r1','r2','pw',...(o.slots.bat?['bat']:[])]){if(hideR(k))continue;const r=o.slots[k];G.slots[k]=r;const d=S.place[k];
  const ok=dk&&IT[dk].kind===STYPE[k]&&!d;
  if(!d)s+=`<g data-tgt="slot:${k}" tabindex="0" role="button" aria-label="${L.slot[STYPE[k]]}"><rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="12" fill="${ok?'var(--acc)':'var(--bg)'}" fill-opacity="${ok?.25:.5}" stroke="${ok?'var(--ink)':'var(--mute)'}" stroke-width="2.5" stroke-dasharray="8 6"/>${k==='bat'?lock(r.x+r.w/2,r.y+r.h/2-20):''}<text x="${r.x+r.w/2}" y="${r.y+r.h/2+5}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--mute)">${L.slot[STYPE[k]]}</text>${k==='bat'?`<text x="${r.x+r.w/2}" y="${r.y+r.h/2+24}" text-anchor="middle" font-size="13" fill="var(--mute)">${L.next2}</text>`:''}</g>`}
 const want=CUR==='m1'?(cur===0?'pw':cur===1?(S.place.r1?'r2':'r1'):null):(cur===0?(S.place.r1?'r2':'r1'):null);
 if(want&&!S.place[want]&&G.slots[want])s+=ringR(o.slots[want],3);
 // power supply, laid out from its catalog front face
 let pg=null;const pk=S.place.pw;
 if(pk){const P=IT[pk].d,r=o.slots.pw;pg=psuGeo(P,r);const b=pg.b,on=!!S.on[pk]&&E.mains,A=E.load,over=A>P.output.a_cont;
  s+=`<text class="lb" x="${r.x+4}" y="${r.y+14}" font-size="13" font-weight="700" fill="var(--ink)">${esc(itemName(pk))}</text>`;
  s+=`<g data-drag="dev:${pk}" tabindex="0" role="button" aria-label="${esc(itemName(pk))}"><rect x="${b.x+3}" y="${b.y+4}" width="${b.w}" height="${b.h}" rx="10" fill="var(--d-sh)"/><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10" fill="var(--case)" stroke="var(--d-ol)" stroke-width="2"/></g>`;
  const dd=pg.d,fs=Math.min(20,dd.h*.4);s+=`<rect x="${dd.x}" y="${dd.y}" width="${dd.w}" height="${dd.h}" rx="6" fill="${on?(S.trip?'#3a0b0e':'var(--d-lcd)'):'#0b0d12'}"/>`+(on?(S.trip?`<text class="mono" x="${dd.x+dd.w/2}" y="${dd.y+dd.h*.62}" text-anchor="middle" font-size="${fs}" fill="#ff4d5e">PROT</text>`:`<text class="mono" x="${dd.x+6}" y="${dd.y+dd.h*.48}" font-size="${fs}" fill="var(--d-li)">${P.output.v_nom.toFixed(1)} V</text><text class="mono" x="${dd.x+6}" y="${dd.y+dd.h*.86}" font-size="${fs*.8}" fill="${over?'#d4232c':'var(--d-li)'}">${A.toFixed(1)} A</text>`):'');
  const sw=pg.sw,son=!!S.on[pk];s+=`<g data-act="psuSw" tabindex="0" role="switch" aria-checked="${son}" aria-label="${esc(ctl(P).label)}"><rect x="${sw.x-6}" y="${sw.y-8}" width="${sw.w+12}" height="${sw.h+16}" fill="transparent"/><rect x="${sw.x}" y="${sw.y}" width="${sw.w}" height="${sw.h}" rx="5" fill="#1d2025"/><rect x="${sw.x+3}" y="${son?sw.y+3:sw.y+sw.h/2}" width="${sw.w-6}" height="${sw.h/2-3}" rx="3" fill="${son?(on&&!S.trip?'#3ad15a':'#5b616b'):'#3b4049'}"/><text x="${sw.x+sw.w/2}" y="${sw.y+15}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">I</text><text x="${sw.x+sw.w/2}" y="${sw.y+sw.h-5}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">O</text></g>`;
  if((CUR==='m1'&&cur===4)||S.trip||(CUR==='m2'&&!S.on[pk]&&E.mains))s+=ringR(sw,5);
  P.ports.filter(p=>p.face==='front'&&p.pos).forEach(p=>{const c=pg[p.id];s+=sockG(p.conn,c.x,c.y,p.pol);G.socks.push({id:pk+'.'+p.id,x:c.x,y:c.y,r:15})});
  P.ports.filter(p=>p.face==='front'&&p.pol).forEach(p=>{const c=pg[p.id];s+=`<text x="${c.x}" y="${c.y+5}" text-anchor="middle" font-size="14" font-weight="900" fill="#fff" pointer-events="none">${p.pol==='+'?'+':'−'}</text>`})}
 // radios
 const rp={};
 if(sv)s+=drawSock(focusR(),o,rp);else for(const rk of radios())s+=drawFront(rk,o.slots[slotOf(rk)],cur,rp);
 // highlights for the held end, or for what the step wants
 const held=D&&D.startsWith('end:')?D.slice(4):null;
 if(held)G.socks.forEach(k=>{if(mates(END[held].conn,sockConn(k.id))&&holders(k.id).filter(e=>e!==held).length<capOf(k.id))s+=ring(k.x,k.y,17)});
 else if(CUR==='m1'&&cur===2&&pg)s+=ring(u.x+u.w/2,u.y+u.h/2,30);
 else{const rk=CUR==='m1'&&cur===3?'ic705':CUR==='m2'&&cur===1?'ft891':null,cb=rk&&cabFor(rk);if(cb&&S.out[cb]){const nd=needOf(cb,rk);for(const e in nd)if(S.att[e]!==nd[e]){const k=G.socks.find(x=>x.id===nd[e]);if(k)s+=ring(k.x,k.y,17)}}}
 // tray
 const tr=o.tray,outs=Object.keys(CAB).filter(c=>S.out[c]);
 s+=`<g data-tgt="tray"><rect x="${tr.x}" y="${tr.y}" width="${tr.w}" height="${tr.h}" rx="12" fill="var(--bg)" fill-opacity=".55" stroke="var(--mute)" stroke-width="2" stroke-dasharray="4 5"/><text x="${tr.x+10}" y="${tr.y+18}" font-size="13" font-weight="700" fill="var(--mute)">${L.tray}</text></g>`;
 const tpos={};let n=0;outs.forEach((c,ci)=>CAB[c].forEach((e,k)=>{tpos[e]=o.wide?{x:tr.x+150+n*82+ci*30,y:tr.y+34}:{x:tr.x+44+k*92,y:tr.y+42+ci*70};n++}));
 const P=e=>{const v=S.att[e];if(v){if(v==='wall')return{x:u.x+u.w/2,y:u.y+u.h/2};const i=holders(v).indexOf(e),[d,p]=v.split('.');let z=null;if(d===pk&&pg)z=pg[p];else if(rp[v])z=rp[v];if(z)return i>0?{x:z.x+9*i,y:z.y+13*i}:z}return e==='cord'?o.rest:tpos[e]};
 if(pg){const c=P('cord'),from={x:o.wide?pg.b.x:pg.b.x+pg.b.w,y:pg.b.y+16};s+=`<path d="${sag(from,c,40)}" stroke="#6b7280" stroke-width="5" fill="none" stroke-linecap="round"/>`}
 outs.forEach(c=>{const es=CAB[c],cb=IT[c].d.cable,pl=es.filter(e=>!END[e].leg),lg=es.filter(e=>END[e].leg);
  if(pl.length===1&&lg.length){const a=P(pl[0]),Ls=lg.map(P),mx=Ls.reduce((s,z)=>s+z.x,0)/Ls.length,J=[a,...Ls].every(inT)?{x:(a.x+mx)/2,y:a.y-22}:{x:(a.x+mx)/2,y:Math.max(a.y,...Ls.map(z=>z.y))+30};
   s+=`<path d="${sag(a,J,30)}" stroke="var(--dcb)" stroke-width="6" fill="none" stroke-linecap="round"/>`;
   lg.forEach((e,i)=>{const z=Ls[i];s+=`<path d="${sag(J,z,20)}" stroke="${END[e].leg.pol==='+'?'var(--dc)':'var(--dcb)'}" stroke-width="4" fill="none"/>`;if(cb.fuse_a){const f={x:(J.x*2+z.x)/3,y:(J.y*2+z.y)/3+10};s+=`<rect x="${f.x-8}" y="${f.y-5}" width="16" height="10" rx="3" fill="#2a2e35" stroke="#ffffff55"/>`}})}
  else{const a=P(es[0]),b=P(es[es.length-1]);s+=`<path d="${sag(a,b,40)}" stroke="var(--dcb)" stroke-width="6" fill="none"/><path d="${sag({x:a.x+3,y:a.y},{x:b.x+3,y:b.y},40)}" stroke="var(--dc)" stroke-width="3" fill="none"/>`}});
 const ends=[...(pg?['cord']:[]),...outs.flatMap(c=>CAB[c])];
 ends.forEach(e=>{const p=P(e);s+=endG(e,p.x,p.y);if(!S.att[e]&&e!=='cord')s+=`<text class="lb" x="${p.x}" y="${p.y+34}" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">${esc(endName(e))}</text>`});
 if(CUR==='m1'&&cur===2&&pg&&!held)s+=ring(o.rest.x,o.rest.y,22);
 G.socks.forEach(k=>{s+=`<circle data-tgt="sock:${k.id}" cx="${k.x}" cy="${k.y}" r="${k.r}" fill="transparent" tabindex="-1"><title>${esc(sockName(k.id))}</title></circle>`});
 ends.filter(e=>S.att[e]).forEach(e=>{const p=P(e);s+=endG(e,p.x,p.y)});
 svg.setAttribute('viewBox',`0 0 ${W} ${o.H}`);svg.setAttribute('height',o.H);svg.innerHTML=s;
 svg.setAttribute('aria-label',L.ms[CUR].h1+': '+L.ms[CUR].steps().map((x,i)=>(steps()[i](E)?'✓ ':'✕ ')+x[0]).join(', '))}

// ---- page ----
function srcRows(L){const rows=[],u=v=>v===false?L.unv:'';
 for(const rk of M().radios){const d=IT[rk].d,pi=d.power_in,pl=d.look.port_layout||{},c=ctl(d),ru=rule(d);
  rows.push([fill(L.rowPow,{r:d.model}),fill(L.rowPowV,{v:nf(pi.v_nom),a:pi.psu_min_a,rx:nf(pi.rx_a),tx:nf(pi.tx_a_max)}),pi.src]);
  const by=FACES.concat('front').filter(f=>d.ports.some(p=>p.face===f)).map(f=>fname(f)+': '+d.ports.filter(p=>p.face===f).map(p=>p.label).join(', ')).join(' · ');
  rows.push([fill(L.rowSock,{r:d.model}),by+'. '+(pl.verified?L.rowSockOk:L.rowSockAp),pl.src||'']);
  rows.push([fill(L.rowKey,{r:d.model,k:c.label}),fill(L.keyV[ru.on],{s:nf(ru.hold_s)})+'; '+fill(L.offV[ru.off],{s:nf(ru.hold_s)})+(c.face==='top'?L.onTop:'')+u(c.verified),c.src])}
 M().items.filter(k=>IT[k].kind==='cable').forEach(c=>{const d=IT[c].d,cb=d.cable;rows.push([itemName(c),itemDesc(c)+(cb.len_m?fill(L.len,{m:nf(cb.len_m)}):'')+u(cb.verified),cb.src])});
 M().items.filter(k=>IT[k].kind==='power').forEach(k=>{const o=IT[k].d.output;rows.push([itemName(k),fill(L.rowPsuV,{v:nf(o.v_nom),a:o.a_cont,p:o.a_peak}),/^Game type record/.test(o.src)?L.gameRec:o.src])});
 return rows}
function render(){const L=t(),ML=L.ms[CUR],E=ev(),cur=curStep(E),ST=ML.steps();
 document.documentElement.lang=L0;
 for(const k of['dr','tap','tasks','src','dh'])document.getElementById('t-'+k).textContent=L[k];
 for(const k of['lv','h1','goal'])document.getElementById('t-'+k).textContent=ML[k];
 document.getElementById('how').innerHTML=ML.how.map((h,i)=>`<li><b>${i+1}</b>${esc(h)}</li>`).join('');
 document.getElementById('mbar').innerHTML=MISSIONS.map((m,i)=>`<button data-m="${m.id}" aria-current="${m.id===CUR}" class="${WON[m.id]?'done':''}" ${m.soon?'disabled':''}><b>${WON[m.id]?'✓':i+1}</b><span>${esc(L.ms[m.id].name)}${m.soon?` <small>· ${L.soon}</small>`:''}</span></button>`).join('');
 document.querySelectorAll('#lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===L0));
 const rs=radios(),fr=focusR(),needSock=(CUR==='m1'&&cur===3)||(CUR==='m2'&&cur===1),needFront=(CUR==='m1'&&cur===5)||(CUR==='m2'&&cur>=2);
 const nud=(needSock&&S.view==='front'&&Object.keys(CAB).some(c=>S.out[c]))||(needFront&&S.view==='sock');
 document.getElementById('view').innerHTML=[['front',L.vFront],['sock',L.vSock]].map(([v,l])=>`<button data-v="${v}" aria-pressed="${S.view===v}" class="${nud&&S.view!==v?'nudge':''}">${l}</button>`).join('');
 const fc=document.getElementById('focus');fc.hidden=!(S.view==='sock'&&rs.length>1);fc.innerHTML=rs.map(k=>`<button data-f="${k}" aria-pressed="${k===fr}">${esc(rName(k))}</button>`).join('');
 document.getElementById('vhint').textContent=S.view==='sock'?L.vhs:'';
 const used=k=>IT[k].kind==='cable'?!!S.out[k]:!!slotOf(k),pulse=k=>(CUR==='m1'&&((cur===0&&k==='psu10')||(cur===1&&k==='ic705')||(cur===3&&k==='opc')))||(CUR==='m2'&&((cur===0&&k==='ft891')||(cur===1&&k==='ftdc')||(S.flags.tripped&&S.place.pw==='psu10'&&k==='psu25')));
 document.getElementById('drawerCard').classList.toggle('dropok',backable(sel));
 document.getElementById('drawer').innerHTML=M().items.map(k=>`<button class="item${used(k)?' used':''}${sel==='item:'+k?' sel':''}${!used(k)&&pulse(k)?' pulse-b':''}" ${used(k)?'aria-disabled="true"':`data-drag="item:${k}"`}>${mini(k)}<span>${esc(itemName(k))}<small>${used(k)?(IT[k].kind==='cable'?L.inTray:L.onDesk):esc(itemDesc(k))}</small></span></button>`).join('');
 document.getElementById('tasks').innerHTML=ST.map(([a,b],i)=>{const d=steps()[i](E);return`<li class="${d?'done':i===cur?'cur':''}"><span class="bx">${d?'✓':i+1}</span><div><b>${esc(a)}</b><small>${esc(b)}</small></div></li>`}).join('');
 const box=document.getElementById('msg'),m=S.msg;box.className='msg'+(m&&m.kind?' '+m.kind:'');box.textContent=m?(m.k==='win'?ML.win:fill(L.m[m.k]||m.k,m.o)):ST[cur<0?ST.length-1:cur][1];
 document.getElementById('reset').textContent=L.reset;
 const nx=MISSIONS[MISSIONS.findIndex(x=>x.id===CUR)+1],nb=document.getElementById('next');nb.hidden=!(S.won&&nx&&!nx.soon);nb.textContent=L.next;nb.className='btn go';
 document.getElementById('srch').innerHTML=L.srch.map(h=>`<th>${h}</th>`).join('');
 document.getElementById('srcb').innerHTML=srcRows(L).map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')+`<tr><td colspan="3" style="color:var(--mute)">${esc(fill(L.data,{s:CAT.src,v:CAT.ver}))}</td></tr>`;
 document.getElementById('disc').innerHTML=L.disc.map(p=>`<p>${esc(p)}</p>`).join('');
 draw();persist()}
function mini(k){const i=IT[k];
 if(i.kind==='power'){const big=i.d.output.a_cont>15;return`<svg viewBox="0 0 52 36"><rect x="2" y="${big?3:6}" width="48" height="${big?30:26}" rx="5" fill="var(--case)" stroke="var(--ink)" stroke-width="1.5"/><rect x="12" y="11" width="16" height="16" rx="2" fill="var(--d-lcd)"/><circle cx="36" cy="15" r="4" fill="#d4232c"/><circle cx="44" cy="15" r="4" fill="#16181c"/><rect x="33" y="22" width="14" height="6" rx="1" fill="#3b4049"/><rect x="5" y="14" width="5" height="10" rx="1" fill="#1d2025"/></svg>`}
 if(i.kind==='radio'){const[w,h]=i.d.look.dims_mm,k=Math.min(48/w,28/h),W=w*k,H=h*k,x=(52-W)/2,y=(36-H)/2,dr=i.d.look.layout.display.rect;return`<svg viewBox="0 0 52 36"><rect x="${x}" y="${y}" width="${W}" height="${H}" rx="3" fill="var(--d-body)"/><rect x="${x+dr[0]*W}" y="${y+dr[1]*H}" width="${dr[2]*W}" height="${dr[3]*H}" rx="1" fill="${i.d.look.layout.display.kind==='tft-touch'?'#1f6fd1':'#2b8a5a'}"/><circle cx="${x+W*.85}" cy="${y+H*.55}" r="${Math.min(5,H*.3)}" fill="var(--d-knob)" stroke="#ffffff55"/></svg>`}
 const p=END[CAB[k][0]].conn,plug=p==='dc-4pin-m'?'<rect x="2" y="10" width="14" height="14" rx="2" fill="#e9e4d6" stroke="var(--ink)"/>':'<rect x="2" y="12" width="16" height="11" rx="2" fill="#1d2025" stroke="#9aa1ab"/>';
 return`<svg viewBox="0 0 52 36">${plug}<path d="M17 18C26 18 28 12 37 12M17 18C26 18 28 24 37 24" fill="none" stroke="var(--dcb)" stroke-width="3"/><rect x="37" y="8" width="12" height="8" rx="3" fill="#d4232c"/><rect x="37" y="20" width="12" height="8" rx="3" fill="#16181c" stroke="#ffffff55"/></svg>`}

// ---- actions ----
function place(dev,slot){const ty=STYPE[slot],L=t();
 if(ty==='ant'||ty==='bat')return say('locked');
 if(IT[dev].kind!==ty)return say('wrongSlot',{s:L.slot[ty],n:itemName(dev)},'bad');
 if(S.place[slot]&&S.place[slot]!==dev)return say('full',null,'bad');
 const was=slotOf(dev);if(was===slot)return;
 if(was&&S.on[dev])return say('busyOn',null,'bad');
 if(was)S.place[was]=null;S.place[slot]=dev;
 const pk=S.place.pw;
 if(IT[dev].kind==='radio'&&pk){const need=IT[dev].d.power_in.psu_min_a,have=IT[pk].d.output.a_cont;say(need<=have?'placedR':'placedLow',{n:itemName(dev),a:need,p:have},need<=have?'ok':'')}
 else if(IT[dev].kind==='power'){const low=radios().find(k=>IT[k].d.power_in.psu_min_a>IT[dev].d.output.a_cont);say(low?'placedLow':'placed',low?{n:itemName(dev),a:IT[low].d.power_in.psu_min_a,p:IT[dev].d.output.a_cont}:{n:itemName(dev)},low?'':'ok')}
 else say('placed',{n:itemName(dev)},'ok')}
function remove(dev){const was=slotOf(dev);if(!was)return;if(S.on[dev])return say('busyOn',null,'bad');
 let n=0;for(const e in S.att)if(S.att[e].startsWith(dev+'.')||(IT[dev].kind==='power'&&e==='cord')){delete S.att[e];if(e!=='cord')n++}
 S.place[was]=null;if(IT[dev].kind==='power')S.trip=false;say(n?'backLeads':'back',{n:itemName(dev)})}
function takeOut(c){S.out[c]=true;S.view='sock';const rk=M().radios.find(k=>slotOf(k)&&cabFor(k)===c);if(rk)S.focus=rk;say('out',{n:itemName(c)})}
function putBack(c){CAB[c].forEach(e=>delete S.att[e]);S.out[c]=false;say('back',{n:itemName(c)})}
function attach(e,sid){const ec=END[e].conn,sc=sockConn(sid);
 if(!mates(ec,sc)){if(ec==='dc-lead'&&sc==='dc-pp')return say('leadPP',null,'bad');if(sc==='dc-oem'||sc==='dc-4pin')return say('oem',{s:sockName(sid),e:endName(e)},'bad');return say('nofit',{e:endName(e),s:connName(sc)},'bad')}
 const hs=holders(sid).filter(x=>x!==e);if(hs.length>=capOf(sid))return say('busy',null,'bad');
 S.att[e]=sid;say('fit',{e:endName(e),s:sockName(sid)},'ok');
 const E=ev();if(e!=='cord'&&E.pk&&S.on[E.pk]&&E.mains&&!S.hotTip){S.hotTip=true;S.msg.k='hot';S.msg.kind=''}}
// hold=true when the key was held for the radio's hold time
function act(a,hold){const E=ev(),[kind,rk]=a.split(':');
 if(a==='psuSw'){const pk=E.pk;S.on[pk]=!S.on[pk];if(!S.on[pk]){const was=S.trip;S.trip=false;for(const k of M().radios){S.on[k]=false;S.tx[k]=false}say(was?'psuReset':'psuOff')}else if(!E.mains)say('noMains',null,'bad');else say('psuOn',{v:nf(E.P.output.v_nom)},'ok');return}
 if(kind==='focus'){S.focus=rk;say('focus',{r:rName(rk)});return}
 if(kind==='pwr'){const d=IT[rk].d,ru=rule(d),o=RO(rk),R=E.R[rk];
  if(S.on[rk]){if(ru.off==='hold'&&!hold)return say('holdOff',o);S.on[rk]=false;S.tx[rk]=false;return say('rOff',o)}
  if(ru.on==='hold'&&!hold)return say('holdOn',o);
  if(!R.plug)return say('rNoPlug',o,'bad');if(!R.leads)return say('rNoLead',o,'bad');if(!E.mains)return say('rNoMains',o,'bad');if(S.trip)return say('rTrip',o,'bad');if(!S.on[E.pk])return say('rNoPsu',o,'bad');if(R.rev)return say('rev',null,'bad');
  S.on[rk]=true;say('rOn',{...o,a:nf(d.power_in.rx_a)},'ok');return}
 if(kind==='tx'){const d=IT[rk].d,o=RO(rk);if(!S.on[rk])return say('txOff',o,'bad');
  S.tx[rk]=!S.tx[rk];if(!S.tx[rk])return say('rx',o);
  const E2=ev(),P=E2.P.output;if(E2.load>P.a_peak)return;// settle() trips the supply
  S.flags['tx_'+rk]=true;if(M().radios.every(k=>S.tx[k]))S.flags.both=true;
  say(E2.load>P.a_cont?'txPeak':'txOn',{...o,a:nf(d.power_in.tx_a_max),t:nf(E2.load),c:P.a_cont,p:P.a_peak},E2.load>P.a_cont?'':'ok')}}
const holdable=a=>{const[kind,rk]=a.split(':');if(kind!=='pwr')return false;const ru=rule(IT[rk].d);return(S.on[rk]?ru.off:ru.on)==='hold'};
const holdS=a=>rule(IT[a.split(':')[1]].d).hold_s;
function drop(src,tgt){const[k,id]=src.split(':');
 if(k==='item'){if(IT[id].kind!=='cable'){if(tgt&&tgt.startsWith('slot:'))place(id,tgt.slice(5))}else if(tgt&&tgt!=='drawer')takeOut(id)}
 else if(k==='dev'){if(tgt&&tgt.startsWith('slot:'))place(id,tgt.slice(5));else if(tgt==='drawer')remove(id)}
 else if(k==='end'){if(!tgt)return;if(tgt.startsWith('sock:'))attach(id,tgt.slice(5));else if(tgt==='tray'||(tgt==='drawer'&&id==='cord')){if(S.att[id]){delete S.att[id];say('detached',{n:endName(id)})}}else if(tgt==='drawer')putBack(END[id].cab);else if(tgt.startsWith('radioFront:')){const rk=tgt.slice(11),f=dcPort(IT[rk].d).face;say('sideOnly',{r:rName(rk),f:fname(f).toLowerCase()})}}
 settle()}
function info(sid){say('info',{l:sockName(sid),c:connName(sockConn(sid))})}
const backable=v=>!!v&&(v.startsWith('dev:')||v.startsWith('end:'));
function tap(el){const tg=el.closest('[data-tgt]'),dg=el.closest('[data-drag]'),ac=el.closest('[data-act]');
 if(backable(sel)&&el.closest('#drawerCard')){const s0=sel;sel=null;drop(s0,'drawer')}
 else if(sel&&tg){const s0=sel;sel=null;drop(s0,tg.dataset.tgt)}
 else if(ac){sel=null;act(ac.dataset.act);settle()}
 else if(dg){const v=dg.dataset.drag;if(sel===v){sel=null;S.msg=null}else if(v.startsWith('item:')&&IT[v.slice(5)].kind==='cable'){sel=null;takeOut(v.slice(5))}else{sel=v;const[k,id]=v.split(':');if(k==='item'&&S.view==='sock')S.view='front';say(k==='end'?'selEnd':k==='dev'?'selDevB':'selDev',{n:k==='end'?endName(id):itemName(id)})}}
 else if(tg&&tg.dataset.tgt.startsWith('sock:'))info(tg.dataset.tgt.slice(5));
 else if(sel){sel=null;S.msg=null}
 render()}
function goMission(id){SAVE[CUR]=S;CUR=id;S=okS(SAVE[id])?{...blank(),...SAVE[id]}:fresh(id);sel=null;render();try{scrollTo({top:0})}catch(e){}}

// ---- pointer drag, and press-and-hold on keys whose rule says hold ----
let drag=null,P0=null,LP=null,raf=0,HT=0,held=false,KD=0;
function edge(){raf=0;if(!drag||!LP)return;const m=70,y=LP.y,h=innerHeight;let v=y<m?-(m-y)/4:y>h-m?(y-(h-m))/4:0;if(v){scrollBy(0,v);drag.tgt=hit(LP.x,LP.y,drag.src);raf=requestAnimationFrame(edge)}}const ghost=document.getElementById('ghost');
function hit(cx,cy,src){const el=document.elementFromPoint(cx,cy);if(el&&el.closest('#drawerCard'))return'drawer';
 const r=svg.getBoundingClientRect(),x=cx-r.left,y=cy-r.top;if(x<0||y<0||x>r.width||y>r.height)return null;
 const inR=(b)=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;
 if(src.startsWith('end:')){const e=src.slice(4),near=G.socks.map(k=>({k,d:Math.hypot(k.x-x,k.y-y)})).filter(o=>o.d<(G.o.wide?30:34)).sort((a,b)=>a.d-b.d);
  const good=near.find(o=>mates(END[e].conn,sockConn(o.k.id))&&holders(o.k.id).filter(z=>z!==e).length<capOf(o.k.id));if(good)return'sock:'+good.k.id;if(near[0])return'sock:'+near[0].k.id;
  if(inR(G.tray))return'tray';if(S.view==='front')for(const rk of radios())if(inR(G.o.slots[slotOf(rk)]))return'radioFront:'+rk;return null}
 if(src.startsWith('item:')&&IT[src.slice(5)].kind==='cable')return'scene';
 for(const k in G.slots)if(inR(G.slots[k]))return'slot:'+k;return null}
function holdDone(a){HT=0;held=true;act(a,true);settle();render()}
document.addEventListener('pointerdown',e=>{if(e.button>0)return;const el=e.target.closest('[data-drag],[data-act],[data-tgt]');if(!el)return;P0={el,x:e.clientX,y:e.clientY};held=false;
 const a=el.getAttribute('data-act');if(a&&holdable(a))HT=setTimeout(()=>holdDone(a),holdS(a)*1000);
 if(el.hasAttribute('data-drag'))e.preventDefault()});
document.addEventListener('pointermove',e=>{if(!P0)return;const src=P0.el.dataset&&P0.el.dataset.drag;if(!src)return;
 if(!drag){if(Math.hypot(e.clientX-P0.x,e.clientY-P0.y)<8)return;drag={src,tgt:null};sel=null;const[k,id]=src.split(':');if(k==='item'&&IT[id].kind!=='cable'&&S.view==='sock'){S.view='front';render()}ghost.textContent=k==='end'?endName(id):itemName(id);ghost.hidden=false;draw()}
 ghost.style.transform=`translate(${e.clientX+12}px,${e.clientY-38}px)`;LP={x:e.clientX,y:e.clientY};drag.tgt=hit(e.clientX,e.clientY,drag.src);if(!raf)raf=requestAnimationFrame(edge)});
document.addEventListener('pointerup',e=>{clearTimeout(HT);HT=0;if(!P0)return;const el=P0.el;P0=null;if(held){held=false;return}
 if(drag){const d=drag;drag=null;ghost.hidden=true;d.tgt=hit(e.clientX,e.clientY,d.src);drop(d.src,d.tgt);render()}else tap(el)});
document.addEventListener('pointercancel',()=>{clearTimeout(HT);HT=0;P0=null;if(drag){drag=null;ghost.hidden=true;render()}});
document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('[data-act]'))e.preventDefault()});
document.addEventListener('keyup',()=>{KD=0});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const el=document.activeElement;if(!el||!el.closest||!el.closest('[data-drag],[data-act],[data-tgt]'))return;
 e.preventDefault();const a=el.getAttribute('data-act');
 if(e.repeat){if(a&&KD&&holdable(a)&&Date.now()-KD>=holdS(a)*1000){KD=0;holdDone(a);const n=document.querySelector(`[data-act="${a}"]`);if(n)n.focus()}return}
 KD=Date.now();const key=['drag','act','tgt'].map(x=>el.getAttribute('data-'+x)).find(Boolean);tap(el);const n=document.querySelector(`[data-drag="${key}"],[data-act="${key}"],[data-tgt="${key}"]`);if(n)n.focus()});
document.getElementById('drawerCard').addEventListener('click',e=>{if(!backable(sel)||e.target.closest('[data-drag]'))return;const s0=sel;sel=null;drop(s0,'drawer');render()});
document.getElementById('view').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.view=b.dataset.v;S.msg=null;render()});
document.getElementById('focus').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.focus=b.dataset.f;render()});
document.getElementById('mbar').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;goMission(b.dataset.m)});
document.getElementById('lang').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;L0=b.dataset.l;render()});
document.getElementById('reset').addEventListener('click',()=>{S=fresh(CUR);sel=null;render()});
document.getElementById('next').addEventListener('click',()=>{const i=MISSIONS.findIndex(x=>x.id===CUR);goMission(MISSIONS[i+1].id)});
const ro=new ResizeObserver(()=>draw());ro.observe(svg);
render();
