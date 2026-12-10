// ===== QSO Ready engine (P3): device facts come from CAT (the ShackVault slice build.py embeds above); missions are data =====
const DEV=CAT.dev,CONN=CAT.conn;
// game key → ShackVault record
const REC={psu10:'generic-psu-13v8-10a',psu25:'generic-psu-13v8-25a',ic705:'icom-ic-705',ft891:'yaesu-ft-891',opc:'icom-opc-2421',ftdc:'yaesu-ft-891-dc',ppc:'generic-dc-pp-6',
 cpvu8:'diamond-cp-vu8',sw102:'surecom-sw-102',sw102hf:'surecom-sw-102hf',jpp:'generic-coax-rg58-pl259-pl259-1m',jbp:'generic-coax-rg58-bnc-pl259-1m',feed:'generic-coax-rg213-pl259-pl259-15m'};
const KIND={transceiver:'radio',power_supply:'power',antenna:'ant',meter:'acc',cable:'cable'};
// game values the catalog does not hold: the frequency on the radio's display, the SWR the antenna shows there, the shortest cable that reaches the mast
const GAME={mhz:14.074,swr:{'diamond-cp-vu8':1.4},feedMin:10};
// how a power key switches on and off, where the catalog says only "push" or "hold"
const RULE={'icom-ic-705':{off:'hold',hold_s:1},'yaesu-ft-891':{on:'hold',off:'hold',hold_s:1},'surecom-sw-102':{on:'hold',off:'hold',hold_s:2},'surecom-sw-102hf':{on:'hold',off:'hold',hold_s:2}};

const IT={},CAB={},END={};
for(const k in REC){const d=DEV[REC[k]];IT[k]={k,d,kind:KIND[d.type]};
 if(d.type==='cable')CAB[k]=d.cable.ends.map((conn,j)=>{const e=k+'.'+j;END[e]={conn,cab:k,j,leg:(d.cable.legs||[]).find(l=>l.end===j)};return e})}
END.cord={conn:'schuko-m',cab:null};
const ofKind=k=>Object.keys(IT).filter(x=>IT[x].kind===k);
const RADIOS=ofKind('radio'),PSUS=ofKind('power'),METERS=ofKind('acc'),COAX=Object.keys(REC).filter(k=>DEV[REC[k]].type==='cable'&&DEV[REC[k]].cable.kind==='coax');
const mates=(a,b)=>!!CONN[a]&&CONN[a].mates===b;
const port=(d,id)=>d.ports.find(p=>p.id===id);
const ctl=d=>(d.controls||[]).find(c=>c.action==='power');
const rule=d=>({on:'push',off:'push',hold_s:1,...(RULE[d.id]||{})});
const dcPort=d=>d.ports.find(p=>p.sig==='dc'&&p.conn!=='gnd-post'&&p.face!=='internal');
const antPort=d=>d.ports.find(p=>p.sig==='rf'&&p.conn!=='wire-post'&&p.face!=='internal');
const short=d=>d.model.split(' DC power cable')[0];
const forR=d=>(d.model.match(/with ([^)]+)\)/)||[])[1]||(/supplied/.test(d.model)?short(d):'');
const isCoax=c=>IT[c].d.cable.kind==='coax';
const FACES=['left','rear','right'],CAP_N={'dc-term':2};
const SHORTC={'uhf-m':'PL-259','uhf-f':'SO-239','bnc-m':'BNC','bnc-f':'BNC','n-m':'N','n-f':'N','dc-pp':'Powerpole'};
const cabFor=rk=>Object.keys(CAB).find(c=>CAB[c].some(e=>!END[e].leg&&mates(END[e].conn,dcPort(IT[rk].d).conn))&&CAB[c].some(e=>END[e].leg));
const jumperFor=rk=>Object.keys(CAB).find(c=>isCoax(c)&&IT[c].d.cable.len_m<GAME.feedMin&&CAB[c].some(e=>mates(END[e].conn,antPort(IT[rk].d).conn)));
const inBand=(d,f)=>(d.rf.range_mhz||[]).some(([a,b])=>f>=a&&f<=b);
function lossDb(c){const cb=IT[c].d.cable,b=DEV[cb.base];if(!b)return null;const t=b.cable.loss_db_100m,f=GAME.mhz;let i=t.findIndex(r=>r[0]>=f);if(i<1)i=1;const[a,b2]=[t[i-1],t[i]],v=a[1]+(b2[1]-a[1])*(f-a[0])/(b2[0]-a[0]);return v*cb.len_m/100}

// ---- missions: drawer, open slots, how the bench starts, steps with a check and a hint ----
const DCI=['psu10','psu25','ic705','ft891','opc','ftdc','ppc'];
const R1=()=>radios()[0];
// mission 2 and 3 start from the bench the player built in mission 1 (or the default bench)
function bench(){const s=SAVE.m1;let r='ic705',p='psu10';if(WON.m1&&s&&s.place){const rr=RADIOS.find(k=>Object.values(s.place).includes(k));if(rr)r=rr;if(s.place.pw)p=s.place.pw}
 const c=cabFor(r),att={cord:'wall'};CAB[c].forEach(e=>{const n=END[e];if(!n.leg)att[e]=r+'.'+dcPort(IT[r].d).id;else att[e]=p+'.'+IT[p].d.ports.find(q=>q.dir==='out'&&q.pol===n.leg.pol&&mates(n.conn,q.conn)).id});
 return{place:{r1:r,pw:p},out:{[c]:true},att,on:{[p]:true,[r]:true}}}
const A2=()=>S.meta.a,B2=()=>S.meta.b;
const MISSIONS=[
 {id:'m1',items:DCI,open:['r1','pw'],
  steps:[{ok:E=>!!E.pk,h:()=>({slot:'pw',items:PSUS})},{ok:()=>!!R1(),h:()=>({slot:'r1',items:RADIOS})},{ok:E=>E.mains,h:()=>({cord:1})},
   {ok:E=>!!R1()&&E.R[R1()].fed,h:()=>feedHint(R1())},{ok:E=>E.live,h:()=>({act:'psuSw'})},{ok:()=>!!R1()&&!!S.on[R1()],h:()=>({act:'pwr:'+R1(),view:'front'})}],
  winO:E=>{const r=R1(),d=IT[r].d,P=E.P.output;return{r:d.model,a:nf(E.load),tx:d.power_in.tx_a_max,p:P.a_cont}}},
 {id:'m2',items:DCI,open:['r1','r2','pw'],ptt:1,
  start:()=>{const b=bench();b.meta={a:b.place.r1,b:RADIOS.find(k=>k!==b.place.r1)};return b},
  steps:[{ok:()=>!!slotOf(B2()),h:()=>({slot:freeR(),items:[B2()]})},{ok:E=>E.R[B2()].fed,h:E=>needOn(B2(),E)},{ok:()=>!!S.on[B2()],h:E=>needOn(B2(),E)},
   {ok:()=>!!S.flags['tx_'+B2()],h:E=>needOn(B2(),E)||{act:'tx:'+B2(),view:'front'}},{ok:()=>!!S.flags['tx_'+A2()],h:E=>needOn(A2(),E)||{act:'tx:'+A2(),view:'front'}},
   {ok:()=>!!S.flags.both,h:E=>needOn(A2(),E)||needOn(B2(),E)||{act:S.tx[B2()]?'tx:'+A2():'tx:'+B2(),view:'front'}}],
  winO:E=>{const a=IT[A2()].d,b=IT[B2()].d,P=E.P.output,t=a.power_in.tx_a_max+b.power_in.tx_a_max;return{a:a.model,b:b.model,ta:nf(a.power_in.tx_a_max),tb:nf(b.power_in.tx_a_max),t:nf(t),c:P.a_cont,p:P.a_peak,v:t<=P.a_cont?'ok':'peak'}}},
 {id:'m3',items:[...DCI,'cpvu8','sw102','sw102hf','jpp','jbp','feed'],open:['r1','pw','ant','acc'],ptt:1,
  start:bench,
  steps:[{ok:()=>!!S.place.ant,h:()=>({slot:'ant',items:ofKind('ant')})},{ok:E=>E.rf.feedAt,h:()=>({items:COAX,socks:[S.place.ant+'.feed'],view:'front'})},
   {ok:()=>!!S.place.acc,h:()=>({slot:'acc',items:METERS})},
   {ok:E=>E.rf.r2m,h:E=>({items:COAX,socks:[E.rf.ra,E.rf.mt],view:'sock'})},{ok:E=>E.rf.m2a,h:E=>({socks:[E.rf.ma,E.rf.af]})},
   {ok:()=>!!S.on[S.place.acc],h:()=>({act:'pwr:'+S.place.acc})},{ok:()=>!!S.flags.swr,h:E=>needOn(R1(),E)||{act:'tx:'+R1(),view:'front'}}],
  winO:E=>{const r=IT[R1()].d;return{r:r.model,w:r.tx_power_max_w,s:nf(GAME.swr[IT[S.place.ant].d.id]),f:nf(GAME.mhz),m:IT[S.place.acc].d.model}}},
 {id:'m4',soon:true}];
const M=()=>MISSIONS.find(m=>m.id===CUR);
const steps=()=>M().steps;
const curStep=E=>steps().findIndex(s=>!s.ok(E));

const T={tr:{tap:'Dokunarak da olur: önce parça, sonra yer.',vFront:'Ön',vSock:'Soketler',vhs:'Bir sokete dokun: adı ve tipi yazar.',dr:'Çekmece',tasks:'Adımlar',reset:'Görevi baştan başlat',next:'Sonraki görev →',src:'Kullanılan değerler',dh:'Uyarı',onDesk:'masada',inTray:'tepside',
 soon:'yakında',radio:'telsiz',
 slot:{radio:'Telsiz yeri',power:'Güç rafı',ant:'Anten yeri',acc:'Aksesuar yeri'},next2:'sonraki görev',closed:'bu görevde kapalı',
 face:{front:'Ön',rear:'Arka',left:'Sol yan',right:'Sağ yan',top:'Üst',bottom:'Alt'},
 psu:'Güç kaynağı',plugOf:'{r} fişi',lead:{'+':'+ kırmızı','-':'− siyah'},mainsPlug:'Şebeke fişi',term:'terminal',
 itemPsu:'{v} V · {a} A sürekli, {p} A tepe. Şalter, V/A göstergesi, + − terminal, {n} Powerpole.',itemRad:'{v} V harici besleme, en az {a} A. Alışta {rx} A, yayında {tx} A. Anten soketi {c}.',
 itemCab:'{r} kutusundan çıkar: {r} fişi ↔ kırmızı/siyah açık uç{f}.',fuse:', {a} A sigorta',cabName:'{m} DC kablosu',itemPP:'Powerpole ↔ Powerpole, {mm} mm².',ppName:'Powerpole kablo · {mm} mm²',
 coaxName:'{b} · {x} ↔ {y} · {m} m',itemCoax:'{use} {f} MHz\'de kayıp ≈ {db} dB.',feedUse:'Dışarıdaki antene yetişir.',jumpUse:'Masa üstü kısa bağlantı.',
 itemAnt:'{b} · en çok {w} W · besleme {c}.',itemMtr:'{lo}–{hi} MHz · en çok {w} W · {c} soket.',
 qso:'QSO READY',lamps:['Güç','Anten','Bağlantı'],tray:'Kablo tepsisi',wall:'Priz',ptt:'PTT',
 ms:{
  m1:{name:'İlk ışık',lv:'Görev 1 · Güç kur',h1:'İlk ışık',goal:'Çekmeceden bir güç kaynağı ve bir telsiz seç. Telsizin kendi DC kablosunu doğru soketlere tak, cihazları aç. Telsizin ekranı yanınca görev biter.',
   how:['Çekmeceden seç, boş yuvaya sürükle','Soketler görünümünde fişleri tak','Şalteri ve telsizin güç tuşunu aç'],
   steps:()=>{const r=R1(),n=r?IT[r].d.model:'telsiz',c=r&&cabFor(r);return[['Güç kaynağını rafa koy','Çekmecede iki kaynak var: 10 A ve 25 A. Birini Güç rafına sürükle.'],['Telsizi masaya koy','IC-705 ya da FT-891: birini boş Telsiz yerine.'],['Şebeke fişini prize tak','Güç kaynağının kablosu duvardaki prize.'],
    ['DC kablosunu bağla',r?`${endName(CAB[c][0])} → ${n} ${fname(dcPort(IT[r].d).face).toLowerCase()} · ${dcPort(IT[r].d).label}; kırmızı uç + terminale, siyah uç − terminale.`:'Telsizin kendi kutusundan çıkan kablo.'],['Şalteri aç','Göstergede 13,8 V görünmeli.'],
    ['Telsizi aç',r?`Ön görünümde ${ctl(IT[r].d).label}${rule(IT[r].d).on==='hold'?' tuşuna '+nf(rule(IT[r].d).hold_s)+' sn basılı tut':' tuşuna bas'}${ctl(IT[r].d).face==='top'?' (tuş gövdenin üstünde)':''}.`:'Ön görünümde güç tuşu.']]},
   win:o=>`İlk ışık! ${o.r} açıldı, kaynak ${o.a} A gösteriyor. QSO Ready panelinde Güç lambası yandı.`+' Sıradaki görevde masaya ikinci telsiz geliyor.'},
  m2:{name:'İki telsiz',lv:'Görev 2 · Güç bütçesi',h1:'İki telsiz, bir kaynak',goal:()=>`Görev 1'deki masa kurulu: ${IT[A2()].d.model} açık. Yanına ${IT[B2()].d.model} gelsin. Yayına geçince kaynak dayanmalı: hangi telsiz kaç amper çeker, kaynak kaç amper verir? Bu görevde telsizler yapay yüke (dummy load) bağlı sayılır.`,
   how:['İkinci telsizi boş Telsiz yerine koy','Kablosunu aynı terminallere tak','PTT ile yayına geç, göstergeyi izle'],
   steps:()=>{const a=IT[A2()].d,b=IT[B2()].d,c=cabFor(B2());return[[`${b.model}'i masaya koy`,'Boş Telsiz yerine.'],[`${b.model}'i besle`,`${endName(CAB[c][0])} → ${b.model} ${fname(dcPort(b).face).toLowerCase()} · ${dcPort(b).label}; uçlar aynı terminallere (bir terminale iki uç girer).`],
    [`${b.model}'i aç`,`${ctl(b).label}${rule(b).on==='hold'?': '+nf(rule(b).hold_s)+' sn basılı tut':': bas'}${ctl(b).face==='top'?' (gövdenin üstünde)':''}.`],[`${b.model} ile yayına geç`,'PTT\'ye bas, kaynağın göstergesini izle.'],[`${a.model} ile yayına geç`,'PTT\'ye bas, kaynağın göstergesini izle.'],
    ['İkisi aynı anda yayında','İki PTT birden. Kaynak ne gösteriyor?']]},
   win:o=>`İki telsiz, bir kaynak. ${o.a} yayında ${o.ta} A, ${o.b} ${o.tb} A: toplam ${o.t} A. Kaynak ${o.c} A sürekli, ${o.p} A tepe verir: `+(o.v==='ok'?'rahat dayanır.':'SSB gibi kesik yayında dayanır, FT8 gibi sürekli yayında ikisi birden fazla gelir.')},
  m3:{name:'Anten',lv:'Görev 3 · Anten ve SWR',h1:'Anten bağla, SWR oku',goal:()=>`Pencerenin dışına anteni kur, besleme kablosunu içeri al. Arada bir SWR metre olsun: telsizden çıkan güç antene mi gidiyor, geri mi dönüyor? Telsizin ekranında ${nf(GAME.mhz)} MHz var.`,
   how:['Anteni ve SWR metreyi yerine koy','Telsiz → metre TX, metre ANT → anten','Metreyi aç, PTT ile kısa yayın yap'],
   steps:()=>{const r=R1(),d=r&&IT[r].d,ap=d&&antPort(d);return[['Anteni yerine koy','Çekmeceden pencerenin dışındaki Anten yerine.'],['Besleme kablosunu antene tak','Bir koaks kablonun ucu antenin FEED soketine.'],
    ['SWR metreyi masaya koy','Aksesuar yerine.'],['Telsizi metrenin TX ucuna bağla',d?`${d.model} ${fname(ap.face).toLowerCase()} · ${ap.label} (${connName(ap.conn)}) → metre TX.`:'Telsizin anten soketi → metre TX.'],
    ['Metrenin ANT ucunu antene bağla','Besleme kablosunun öbür ucu → metre ANT.'],['Metreyi aç','Kırmızı POWER tuşunu basılı tut.'],['Yayına geç, SWR\'ı oku','PTT: metre gücü ve SWR\'ı gösterir.']]},
   win:o=>`Anten hazır! ${o.r} ${o.w} W veriyor, ${o.m} ${o.f} MHz'de SWR ${o.s} okuyor. SWR 1'e ne kadar yakınsa güç o kadar çok antene gider, o kadar az telsize geri döner.`},
  m4:{name:'Bağlantı yuvası'}},
 m:{selDev:'{n} elinde: şimdi uygun bir yuvaya dokun.',selDevB:'{n} elinde: başka bir yuvaya ya da çekmeceye dokun.',selEnd:'{n} elinde: şimdi bir sokete dokun.',placed:'{n} yerine oturdu.',
  wrongSlot:'Burası {s}. {n} buraya olmaz.',full:'Bu yuva dolu.',locked:'Bu yuva bu görevde kapalı.',
  out:'{n} kablo tepsisinde. Uçlarını soketlere sürükle.',back:'{n} çekmeceye döndü.',backLeads:'{n} çekmeceye döndü; ona takılı uçlar tepsiye düştü.',fit:'{e} → {s}: oturdu.',nofit:'Olmaz: {e} bu sokete girmez ({s}).',leadPP:'Çıplak uç Powerpole yuvasına girmez. Çıplak uçlar bağlama terminaline gider: kırmızı +, siyah −.',oem:'{s} başka bir fiş ister: {e} girmez. Her telsiz kendi kutusundan çıkan kabloyla beslenir.',
  busy:'Bu sokette yer yok.',sideOnly:'{r} {l} soketi {f} panelde. Üstten "Soketler" görünümüne geç.',info:'{l}: {c}.',hot:'İpucu: DC bağlantılarını şalter kapalıyken yap.',
  noMains:'Şalter açık ama gösterge karanlık: şebeke fişi prizde değil.',psuOn:'Güç kaynağı açıldı: {v} V.',psuOff:'Güç kaynağı kapandı.',psuReset:'Güç kaynağı kapandı; koruma sıfırlandı.',
  rNoPlug:'{r} açılmıyor: DC kablosu telsize takılı değil.',rNoLead:'{r} açılmıyor: kırmızı ve siyah uçların ikisi de terminale bağlı olmalı.',rNoMains:'{r} açılmıyor: güç kaynağının fişi prizde değil.',rNoPsu:'{r} açılmıyor: güç kaynağı kapalı.',rTrip:'{r} açılmıyor: kaynak korumada. Şalteri kapatıp aç.',
  rev:'Kutuplar ters! Kırmızı uç + terminale, siyah uç − terminale. Kılavuz: DC kablonun kutuplarını asla ters bağlama. Şalteri kapat, uçları değiştir.',
  rOn:'{r} açıldı, alışta {a} A çekiyor.',rOff:'{r} kapandı.',holdOn:'{r} kapalı. Açmak için {k} tuşuna {s} sn basılı tut.',holdOff:'{r} açık. Kapatmak için {k} tuşuna {s} sn basılı tut.',rLost:'{r} söndü: besleme kesildi.',busyOn:'Önce kapat: açık cihaz yerinden alınmaz.',
  txOff:'Önce {r} açılmalı.',txOn:'{r} yayında: {a} A çekiyor. Kaynaktan toplam {t} A.',txPeak:'{r} yayında: toplam {t} A. Sürekli sınır {c} A aşıldı ama tepe sınırı {p} A içinde: kısa yayında dayanır.',rx:'{r} alışa döndü.',
  trip:'Kaynak korumaya geçti! Yük {t} A, kaynak en çok {p} A verir. Bütün telsizler söndü. Şalteri kapat; daha güçlü bir kaynak gerek.',detached:'{n} soketten çıktı.',focus:'{r} soketleri gösteriliyor.',
  shortCab:'{n} dışarıdaki antene yetişmez: en az {m} m besleme kablosu gerekir.',noAnt:'Yayın yok: {r} antene bağlı değil. Antensiz yayın yapma; güç geri döner. Önce anten zincirini kur.',
  mOn:'{m} açıldı.',mOffMsg:'{m} kapandı.',mOff:'{r} yayında, ama {m} kapalı: okuma yok. Metreyi aç.',mRange:'{m} okumuyor: {lo}–{hi} MHz ölçer, telsiz {f} MHz\'de. Bu banda uygun metreyi seç.',
  mRev:'Metre ters bağlı: okuma yanlış. Kılavuz: TX ucu telsize, ANT ucu antene.',txAnt:'{r} yayında, doğrudan antene. Arada metre yok: SWR okunmuyor.',swrOk:'{m}: {w} W, SWR {s}.'},
 srch:['Değer','Oyunda','Kaynak'],gameRec:'Oyun tip kaydı: tipik bir ürün, belirli bir marka değil',
 rowPow:'{r} harici besleme',rowPowV:'{v} V; kaynak en az {a} A. Alışta {rx} A, yayında {tx} A\'e kadar.',rowSock:'{r} soketleri',rowSockOk:'Yerler kılavuz çiziminden ölçüldü.',rowSockAp:'Yerler yaklaşık.',
 rowKey:'{r} {k} tuşu',keyV:{push:'Basınca açılır',hold:'{s} sn basılı tutunca açılır'},offV:{push:'basınca kapanır.',hold:'{s} sn basılı tutunca kapanır.'},onTop:' Tuş gövdenin üstünde.',rowPsuV:'{v} V · {a} A sürekli, {p} A tepe; markasız tip',len:' · {m} m',unv:' (doğrulanmadı)',
 rowAnt:'{b}; {w} W\'a kadar; besleme {c}.',rowMtr:'{lo}–{hi} MHz, {w} W\'a kadar, en az {mn} W. TX sol yanda, ANT sağ yanda.',rowGame:'Oyun değerleri',rowGameV:'Telsiz ekranı {f} MHz; antenin SWR\'ı {s}. Gerçek SWR kuruluma bağlıdır. Metre tuşu oyunda {k} sn basılı tutulur.',rowDummy:'Yapay yük',rowDummyV:'Görev 2\'de telsizler yapay yüke bağlı sayılır: antensiz yayın yapılmaz.',
 data:'Değerler {s} {v} veritabanından okunur.',
 disc:['QSO Ready bir oyundur, teknik danışmanlık değildir.','Marka ve model adları sahiplerinin ticari markalarıdır, yalnız cihazı tanımlamak için kullanılır; üreticilerle bağlantımız ya da onayları yoktur.','Bu bir prototiptir: çizimler stilizedir. Kaynağı kılavuz olan soket yerleri kılavuz çiziminden ölçüldü. Cihazın kılavuzu her zaman önceliklidir.','Gerçek kurulumda sigorta, kutup ve lisans kurallarına uyun.']},
en:{tap:'Tapping works too: part first, then place.',vFront:'Front',vSock:'Sockets',vhs:'Tap a socket to see its name and type.',dr:'Drawer',tasks:'Steps',reset:'Restart mission',next:'Next mission →',src:'Values used',dh:'Notice',onDesk:'on the bench',inTray:'in the tray',
 soon:'soon',radio:'radio',
 slot:{radio:'Radio slot',power:'Power shelf',ant:'Antenna slot',acc:'Accessory slot'},next2:'later mission',closed:'closed in this mission',
 face:{front:'Front',rear:'Rear',left:'Left side',right:'Right side',top:'Top',bottom:'Bottom'},
 psu:'Power supply',plugOf:'{r} plug',lead:{'+':'+ red','-':'− black'},mainsPlug:'Mains plug',term:'terminal',
 itemPsu:'{v} V · {a} A continuous, {p} A peak. Switch, V/A meter, + − terminals, {n} Powerpoles.',itemRad:'{v} V external power, at least {a} A. {rx} A receiving, {tx} A transmitting. Antenna socket {c}.',
 itemCab:'Supplied with the {r}: {r} plug ↔ red/black bare ends{f}.',fuse:', {a} A fuse',cabName:'{m} DC cable',itemPP:'Powerpole ↔ Powerpole, {mm} mm².',ppName:'Powerpole cable · {mm} mm²',
 coaxName:'{b} · {x} ↔ {y} · {m} m',itemCoax:'{use} Loss at {f} MHz ≈ {db} dB.',feedUse:'Reaches the antenna outside.',jumpUse:'Short bench link.',
 itemAnt:'{b} · up to {w} W · feed {c}.',itemMtr:'{lo}–{hi} MHz · up to {w} W · {c} sockets.',
 qso:'QSO READY',lamps:['Power','Antenna','Link'],tray:'Cable tray',wall:'Outlet',ptt:'PTT',
 ms:{
  m1:{name:'First light',lv:'Mission 1 · Power up',h1:'First light',goal:'Pick a supply and a radio from the drawer. Plug the radio\'s own DC cable into the right sockets and switch things on. The mission ends when the radio\'s screen lights up.',
   how:['Pick from the drawer, drag to an empty slot','Plug the ends in the Sockets view','Flip the switch and press the radio\'s power key'],
   steps:()=>{const r=R1(),n=r?IT[r].d.model:'radio',c=r&&cabFor(r);return[['Put a supply on the shelf','The drawer has two: 10 A and 25 A. Drag one to the Power shelf.'],['Put a radio on the bench','IC-705 or FT-891: one into the empty Radio slot.'],['Plug the mains plug in','The supply\'s cord into the wall outlet.'],
    ['Connect the DC cable',r?`${endName(CAB[c][0])} → ${n} ${fname(dcPort(IT[r].d).face).toLowerCase()} · ${dcPort(IT[r].d).label}; red end to +, black end to −.`:'The cable from the radio\'s own box.'],['Switch the supply on','The meter should read 13.8 V.'],
    ['Switch the radio on',r?`In the Front view, ${rule(IT[r].d).on==='hold'?'hold '+ctl(IT[r].d).label+' for '+nf(rule(IT[r].d).hold_s)+' s':'press '+ctl(IT[r].d).label}${ctl(IT[r].d).face==='top'?' (the key is on top of the body)':''}.`:'The power key in the Front view.']]},
   win:o=>`First light! The ${o.r} is on and the supply reads ${o.a} A. The Power lamp on the QSO Ready board is lit.`+' In the next mission a second radio joins the bench.'},
  m2:{name:'Two radios',lv:'Mission 2 · Power budget',h1:'Two radios, one supply',goal:()=>`The bench from Mission 1 is set up: the ${IT[A2()].d.model} is on. Add the ${IT[B2()].d.model}. When you transmit, the supply has to hold: how many amps does each radio draw, and how many does the supply give? In this mission the radios count as connected to a dummy load.`,
   how:['Put the second radio in the empty Radio slot','Plug its cable into the same terminals','Key up with PTT and watch the meter'],
   steps:()=>{const a=IT[A2()].d,b=IT[B2()].d,c=cabFor(B2());return[[`Put the ${b.model} on the bench`,'Into the empty Radio slot.'],[`Feed the ${b.model}`,`${endName(CAB[c][0])} → ${b.model} ${fname(dcPort(b).face).toLowerCase()} · ${dcPort(b).label}; leads onto the same terminals (a terminal takes two leads).`],
    [`Switch the ${b.model} on`,`${ctl(b).label}${rule(b).on==='hold'?': hold for '+nf(rule(b).hold_s)+' s':': press'}${ctl(b).face==='top'?' (on top of the body)':''}.`],[`Transmit on the ${b.model}`,'Press PTT and watch the supply\'s meter.'],[`Transmit on the ${a.model}`,'Press PTT and watch the supply\'s meter.'],
    ['Both on air at once','Both PTTs at once. What does the supply show?']]},
   win:o=>`Two radios, one supply. The ${o.a} draws ${o.ta} A on transmit, the ${o.b} ${o.tb} A: ${o.t} A in all. The supply gives ${o.c} A continuous and ${o.p} A peak: `+(o.v==='ok'?'it holds easily.':'it holds for broken-up speech like SSB, but both together are too much for continuous modes like FT8.')},
  m3:{name:'Antenna',lv:'Mission 3 · Antenna and SWR',h1:'Connect the antenna, read the SWR',goal:()=>`Put the antenna up outside the window and bring the feed line in. Put an SWR meter in between: does the radio's power go into the antenna, or come back? The radio's display shows ${nf(GAME.mhz)} MHz.`,
   how:['Put the antenna and the SWR meter in place','Radio → meter TX, meter ANT → antenna','Switch the meter on, key up briefly with PTT'],
   steps:()=>{const r=R1(),d=r&&IT[r].d,ap=d&&antPort(d);return[['Put the antenna up','From the drawer to the Antenna slot outside the window.'],['Plug the feed line into the antenna','One end of a coax cable into the antenna\'s FEED socket.'],
    ['Put an SWR meter on the bench','Into the Accessory slot.'],['Connect the radio to the meter\'s TX',d?`${d.model} ${fname(ap.face).toLowerCase()} · ${ap.label} (${connName(ap.conn)}) → meter TX.`:'The radio\'s antenna socket → meter TX.'],
    ['Connect the meter\'s ANT to the antenna','The other end of the feed line → meter ANT.'],['Switch the meter on','Hold the red POWER key.'],['Key up and read the SWR','PTT: the meter shows power and SWR.']]},
   win:o=>`Antenna ready! The ${o.r} gives ${o.w} W and the ${o.m} reads SWR ${o.s} at ${o.f} MHz. The closer the SWR is to 1, the more power goes into the antenna and the less comes back to the radio.`},
  m4:{name:'Link slot'}},
 m:{selDev:'Holding {n}: now tap a suitable slot.',selDevB:'Holding {n}: tap another slot, or the drawer.',selEnd:'Holding {n}: now tap a socket.',placed:'{n} is in place.',
  wrongSlot:'This is the {s}. {n} does not go here.',full:'This slot is taken.',locked:'This slot is closed in this mission.',
  out:'{n} is in the cable tray. Drag its ends to sockets.',back:'{n} went back to the drawer.',backLeads:'{n} went back to the drawer; the ends on it fell into the tray.',fit:'{e} → {s}: plugged in.',nofit:'No: {e} does not fit this socket ({s}).',leadPP:'A bare end does not go into a Powerpole. Bare ends go to the binding posts: red to +, black to −.',oem:'{s} takes another plug: the {e} does not fit. Each radio runs on the cable from its own box.',
  busy:'No room on this socket.',sideOnly:'The {r} {l} socket is on its {f} panel. Switch to the "Sockets" view above.',info:'{l}: {c}.',hot:'Tip: make DC connections with the supply switched off.',
  noMains:'Switch is on but the meter is dark: the mains plug is not in the outlet.',psuOn:'Supply on: {v} V.',psuOff:'Supply off.',psuReset:'Supply off; protection reset.',
  rNoPlug:'The {r} will not start: the DC cable is not in the radio.',rNoLead:'The {r} will not start: both the red and black ends must be on the terminals.',rNoMains:'The {r} will not start: the supply is not plugged into the outlet.',rNoPsu:'The {r} will not start: the supply is off.',rTrip:'The {r} will not start: the supply is in protection. Switch it off and on.',
  rev:'Reversed polarity! Red end to +, black end to −. The manual says: never reverse the DC cable polarity. Switch off and swap the ends.',
  rOn:'The {r} is on, drawing {a} A on receive.',rOff:'{r} off.',holdOn:'The {r} is off. To switch it on, hold {k} for {s} s.',holdOff:'The {r} is on. To switch it off, hold {k} for {s} s.',rLost:'The {r} went dark: power was cut.',busyOn:'Switch it off first: a device that is on cannot be moved.',
  txOff:'Switch the {r} on first.',txOn:'{r} on air: drawing {a} A. {t} A from the supply in all.',txPeak:'{r} on air: {t} A in all. Over the {c} A continuous limit but inside the {p} A peak: it holds for short transmissions.',rx:'{r} back on receive.',
  trip:'The supply went into protection! Load {t} A, the supply gives at most {p} A. All radios went dark. Switch off; a bigger supply is needed.',detached:'{n} unplugged.',focus:'Showing the {r} sockets.',
  shortCab:'The {n} does not reach the antenna outside: a feed line of at least {m} m is needed.',noAnt:'No transmission: the {r} is not connected to an antenna. Never transmit without an antenna; the power comes back. Build the antenna chain first.',
  mOn:'{m} on.',mOffMsg:'{m} off.',mOff:'The {r} is on air but the {m} is off: no reading. Switch the meter on.',mRange:'The {m} does not read: it covers {lo}–{hi} MHz and the radio is on {f} MHz. Pick the meter for this band.',
  mRev:'The meter is connected backwards: the reading is wrong. The manual says: TX to the radio, ANT to the antenna.',txAnt:'The {r} is on air straight into the antenna. No meter in between: no SWR reading.',swrOk:'{m}: {w} W, SWR {s}.'},
 srch:['Value','In the game','Source'],gameRec:'Game type record: a typical product, not a specific brand',
 rowPow:'{r} external power',rowPowV:'{v} V; supply of at least {a} A. {rx} A receiving, up to {tx} A transmitting.',rowSock:'{r} sockets',rowSockOk:'Positions measured from the manual drawing.',rowSockAp:'Positions approximate.',
 rowKey:'{r} {k} key',keyV:{push:'Push to switch on',hold:'Hold {s} s to switch on'},offV:{push:'push to switch off.',hold:'hold {s} s to switch off.'},onTop:' The key is on top of the body.',rowPsuV:'{v} V · {a} A continuous, {p} A peak; unbranded type',len:' · {m} m',unv:' (not verified)',
 rowAnt:'{b}; up to {w} W; feed {c}.',rowMtr:'{lo}–{hi} MHz, up to {w} W, at least {mn} W. TX on the left side, ANT on the right side.',rowGame:'Game values',rowGameV:'Radio display {f} MHz; antenna SWR {s}. Real SWR depends on the installation. In the game the meter key is held for {k} s.',rowDummy:'Dummy load',rowDummyV:'In Mission 2 the radios count as connected to a dummy load: never transmit without an antenna.',
 data:'Values are read from the {s} {v} database.',
 disc:['QSO Ready is a game, not technical advice.','Brand and model names are trademarks of their owners, used only to identify devices; we are not affiliated with or endorsed by the makers.','This is a prototype: drawings are stylised. Socket positions sourced from a manual are measured from its drawing. The device manual always takes precedence.','In a real station, follow fuse, polarity and licence rules.']}};

// ---- state: one save per mission ----
const STYPE={r1:'radio',r2:'radio',pw:'power',ant:'ant',acc:'acc'},SKEY='qsor-p4';
let CUR='m1',L0='tr',WON={},SAVE={};
const blank=()=>({view:'front',focus:null,place:{r1:null,r2:null,pw:null,ant:null,acc:null},out:{},att:{},on:{},tx:{},trip:false,won:false,hotTip:false,flags:{},meta:{},msg:null});
function fresh(mid){const m=MISSIONS.find(x=>x.id===mid),s=blank(),st=m.start?m.start():{};for(const k of['place','out','att','on','meta'])Object.assign(s[k],st[k]||{});return s}
let S=blank(),sel=null,G={socks:[],slots:{},tray:null};
try{const v=JSON.parse(localStorage.getItem(SKEY)||'null');if(v&&v.cur){CUR=MISSIONS.some(m=>m.id===v.cur&&!m.soon)?v.cur:'m1';L0=v.L||'tr';WON=v.won||{};SAVE=v.save||{}}}catch(e){}
try{const h=window.claude?.hot?.data;if(h&&h.cur){CUR=h.cur;L0=h.L;WON=h.won||{};SAVE=h.save||{}}}catch(e){}
const okS=v=>v&&v.place&&v.out&&v.att&&v.on&&v.flags&&v.meta;
const load=mid=>okS(SAVE[mid])?{...blank(),...SAVE[mid],place:{...blank().place,...SAVE[mid].place}}:fresh(mid);
S=load(CUR);
const persist=()=>{SAVE[CUR]=S;const v={cur:CUR,L:L0,won:WON,save:SAVE};try{localStorage.setItem(SKEY,JSON.stringify(v))}catch(e){}return v};
try{window.claude?.hot?.snapshot?.(()=>persist())}catch(e){}

const t=()=>T[L0],esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fill=(s,o)=>s.replace(/\{(\w+)\}/g,(_,k)=>o[k]??'');
const nf=v=>{const s=String(Math.round(v*1000)/1000);return L0==='tr'?s.replace('.',','):s};
const fname=f=>t().face[f]||f;
const slotOf=d=>Object.keys(S.place).find(k=>S.place[k]===d);
const radios=()=>['r1','r2'].map(k=>S.place[k]).filter(Boolean);
const freeR=()=>M().open.find(k=>STYPE[k]==='radio'&&!S.place[k]);
const rName=k=>IT[k].d.model,rFull=k=>IT[k].d.brand+' '+IT[k].d.model;
const RO=k=>{const d=IT[k].d,c=ctl(d);return{r:d.model,m:d.model,k:c.label,s:nf(rule(d).hold_s)}};
const connName=c=>CONN[c]?CONN[c][L0]:c;
const sc=c=>SHORTC[c]||connName(c);
function itemName(k){const i=IT[k],d=i.d,L=t();
 if(i.kind==='power')return L.psu+' · '+d.output.a_cont+' A';
 if(i.kind==='cable'){const cb=d.cable;if(cb.kind==='coax')return fill(L.coaxName,{b:DEV[cb.base]?DEV[cb.base].model:'Coax',x:sc(cb.ends[0]),y:sc(cb.ends[1]),m:nf(cb.len_m)});if(!forR(d))return fill(L.ppName,{mm:nf(cb.mm2)});return fill(L.cabName,{m:short(d)})}
 return d.brand+' '+d.model}
function itemDesc(k){const i=IT[k],d=i.d,L=t();
 if(i.kind==='power')return fill(L.itemPsu,{v:nf(d.output.v_nom),a:d.output.a_cont,p:d.output.a_peak,n:d.ports.filter(p=>p.conn==='dc-pp').length});
 if(i.kind==='radio')return fill(L.itemRad,{v:nf(d.power_in.v_nom),a:d.power_in.psu_min_a,rx:nf(d.power_in.rx_a),tx:nf(d.power_in.tx_a_max),c:sc(antPort(d).conn)});
 if(i.kind==='ant')return fill(L.itemAnt,{b:d.bands.join(' '),w:d.rf.max_w,c:sc(d.ports[0].conn)});
 if(i.kind==='acc'){const r=d.rf.range_mhz[0];return fill(L.itemMtr,{lo:nf(r[0]),hi:nf(r[1]),w:d.rf.max_w,c:sc(port(d,'tx').conn)})}
 const cb=d.cable;if(cb.kind==='coax'){const db=lossDb(k);return fill(L.itemCoax,{use:cb.len_m>=GAME.feedMin?L.feedUse:L.jumpUse,f:nf(GAME.mhz),db:db==null?'?':nf(Math.round(db*100)/100)})}
 if(!forR(d))return fill(L.itemPP,{mm:nf(cb.mm2)});
 return fill(L.itemCab,{r:forR(d),f:cb.fuse_a?fill(L.fuse,{a:cb.fuse_a}):''})}
function endName(e){const L=t();if(e==='cord')return L.mainsPlug;const n=END[e],d=IT[n.cab].d;
 if(n.leg)return L.lead[n.leg.pol]+(Object.keys(CAB).filter(c=>S.out[c]&&!isCoax(c)).length>1?' · '+forR(d):'');
 if(forR(d))return fill(L.plugOf,{r:forR(d)});
 const cb=d.cable,same=cb.ends[0]===cb.ends[1];return sc(n.conn)+(cb.len_m?' · '+nf(cb.len_m)+' m':' · '+nf(cb.mm2)+' mm²')+(same?' · '+(n.j+1):'')}
const sockPort=id=>{const[d,p]=id.split('.');return port(IT[d].d,p)};
const sockName=id=>{if(id==='wall')return t().wall;const[d]=id.split('.'),p=sockPort(id);return IT[d].kind==='power'?t().psu+' '+p.label+(p.conn==='dc-term'?' '+t().term:''):IT[d].d.model+' '+p.label};
const sockConn=id=>id==='wall'?'schuko-f':sockPort(id).conn;
const holders=sid=>Object.keys(S.att).filter(e=>S.att[e]===sid);
const capOf=sid=>sid==='wall'?1:(CAP_N[sockConn(sid)]||1);
const psuOut=sid=>!!sid&&!!S.place.pw&&sid.startsWith(S.place.pw+'.')&&sockPort(sid).dir==='out';

// ---- power path, and the RF path radio → (meter) → antenna ----
function rfEv(){const rk=R1(),mk=S.place.acc,ak=S.place.ant,Lk={};
 for(const c in CAB)if(S.out[c]&&isCoax(c)){const[a,b]=CAB[c].map(e=>S.att[e]);if(a&&b){Lk[a]=b;Lk[b]=a}}
 const pe=s=>s&&Lk[s],ra=rk&&rk+'.'+antPort(IT[rk].d).id,mt=mk&&mk+'.tx',ma=mk&&mk+'.ant',af=ak&&ak+'.feed';
 const r2m=!!mt&&pe(ra)===mt,m2a=!!af&&pe(ma)===af,direct=!!af&&pe(ra)===af,rev=!!ma&&pe(ra)===ma&&!!af&&pe(mt)===af;
 return{rk,mk,ak,ra,mt,ma,af,r2m,m2a,direct,rev,thru:r2m&&m2a,ok:(r2m&&m2a)||direct||rev,feedAt:!!af&&holders(af).length>0}}
function ev(){const pk=S.place.pw,P=pk?IT[pk].d:null,mains=!!pk&&S.att.cord==='wall',live=!!pk&&!!S.on[pk]&&mains&&!S.trip;
 const revOf=c=>CAB[c].some(e=>{const n=END[e],s=S.att[e];return n.leg&&psuOut(s)&&sockPort(s).pol&&sockPort(s).pol!==n.leg.pol});
 const R={};let load=0;
 for(const rk of RADIOS){const d=IT[rk].d,dc=dcPort(d),placed=!!slotOf(rk),pe=holders(rk+'.'+dc.id)[0],plug=placed&&!!pe;let leads=false,rev=false,fed=false;
  if(plug){const os=CAB[END[pe].cab].filter(e=>e!==pe);leads=os.every(e=>psuOut(S.att[e]));rev=leads&&revOf(END[pe].cab);fed=leads&&!rev}
  R[rk]={placed,plug,leads,rev,fed};if(S.on[rk]&&fed&&live)load+=S.tx[rk]?d.power_in.tx_a_max:d.power_in.rx_a}
 const revAny=Object.keys(CAB).some(c=>S.out[c]&&!isCoax(c)&&revOf(c));
 return{pk,P,mains,live,R,load:Math.round(load*10)/10,revAny,rf:rfEv()}}
function say(k,o,kind){S.msg={k,o:o||{},kind:kind||''}}
function settle(){let E=ev();
 for(const rk of RADIOS)if(S.on[rk]&&!(E.live&&E.R[rk].fed)){S.on[rk]=false;S.tx[rk]=false;if(!S.trip)say('rLost',RO(rk),'bad')}
 E=ev();if(E.live&&E.load>E.P.output.a_peak){const tl=E.load;S.trip=true;for(const rk of RADIOS){S.on[rk]=false;S.tx[rk]=false}S.flags.tripped=Math.max(S.flags.tripped||0,tl);say('trip',{t:nf(tl),p:E.P.output.a_peak},'bad')}
 E=ev();if(S.on[E.pk]&&E.mains&&E.revAny)say('rev',null,'bad');
 if(!S.won&&curStep(ev())<0){S.won=true;WON[CUR]=true;S.winO=M().winO(ev());say('win',null,'ok')}}
function needOf(cab,rk){const o={},P=S.place.pw;CAB[cab].forEach(e=>{const n=END[e];if(!n.leg)o[e]=rk+'.'+dcPort(IT[rk].d).id;else if(P){const p=IT[P].d.ports.find(q=>q.dir==='out'&&q.pol===n.leg.pol&&mates(n.conn,q.conn));if(p)o[e]=P+'.'+p.id}});return o}
function feedHint(rk){const c=cabFor(rk),nd=needOf(c,rk);return{items:[c],socks:Object.keys(nd).filter(e=>S.att[e]!==nd[e]).map(e=>nd[e]),view:'sock'}}
// what it takes to get a radio running, or null when it runs
function needOn(rk,E){if(!slotOf(rk))return{slot:freeR(),items:[rk]};
 if(!E.pk)return{slot:'pw',items:PSUS};
 if(S.trip)return{act:'psuSw'};
 if(S.flags.tripped>IT[E.pk].d.output.a_peak&&!S.on[E.pk])return{items:PSUS.filter(p=>p!==E.pk),back:E.pk};
 if(!E.mains)return{cord:1};if(!E.R[rk].fed)return feedHint(rk);if(!E.live)return{act:'psuSw'};if(!S.on[rk])return{act:'pwr:'+rk,view:'front'};return null}
function hintNow(E){const cur=curStep(E);if(cur<0)return{};if(S.trip)return{act:'psuSw'};return steps()[cur].h(E)||{}}

// ---- geometry ----
function lay(W,rows){const wide=W>=640;let o;
 if(wide){const rw=Math.min(250,(W-218)/2),desk=290;
  o={wide,H:0,win:{x:16,y:16,w:150,h:250},qso:{x:W-286,y:16,w:270,h:96},slots:{r1:{x:186,y:desk-140,w:rw,h:140},r2:{x:202+rw,y:desk-140,w:rw,h:140},pw:{x:186,y:desk+28,w:Math.min(300,W-500),h:110}},desk};
  o.slots.acc={x:o.slots.pw.x+o.slots.pw.w+20,y:desk+28,w:Math.min(200,W-o.slots.pw.x-o.slots.pw.w-36),h:110};
  o.out={x:56,y:desk+50,w:64,h:64};o.rest={x:88,y:desk+150};o.tray={x:16,y:desk+160,w:W-32}}
 else{o={wide,win:{x:12,y:12,w:104,h:96},qso:{x:128,y:12,w:W-140,h:96},slots:{r1:{x:12,y:120,w:W-24,h:150},r2:{x:12,y:282,w:W-24,h:150},pw:{x:12,y:456,w:W-104,h:112},acc:{x:12,y:592,w:W-24,h:110}}};
  o.out={x:W-76,y:464,w:64,h:64};o.rest={x:W-44,y:556};o.tray={x:12,y:714,w:W-24}}
 o.tray.h=Math.max(1,rows)*70+16;o.H=o.tray.y+o.tray.h+12;
 o.ant={x:o.win.x+14,y:o.win.y+(o.wide?96:30),w:o.win.w-28,h:o.wide?136:56};return o}
// cable ends in the tray: groups per cable, wrapped into rows
function trayPack(W,outs){const wide=W>=640,ES=wide?82:92,avail=(wide?W-32:W-24)-88,pos={};let x=0,row=0;
 outs.forEach(c=>{const n=CAB[c].length,gw=(n-1)*ES;if(x>0&&x+gw>avail){row++;x=0}CAB[c].forEach((e,k)=>pos[e]={dx:44+x+k*ES,row});x+=gw+ES+24});return{pos,rows:outs.length?row+1:1}}
function fitFace(d,bx,by,bw,bh,face){const[w0,h0,d0]=d.look.dims_mm,fw=face==='left'||face==='right'?d0:w0,k=Math.min(bw/fw,bh/h0);return{x:bx,y:by,w:fw*k,h:h0*k,k}}
function psuGeo(P,p){const b=fitFace(P,p.x,p.y+22,p.w,p.h-24,'front'),X=v=>b.x+v*b.w,Y=v=>b.y+v*b.h,g={b};
 const ds=P.look.layout.display.rect;g.d={x:X(ds[0]),y:Y(ds[1]),w:ds[2]*b.w,h:ds[3]*b.h};
 const c=ctl(P);g.sw={x:X(c.pos[0])-13,y:Y(c.pos[1])-20,w:26,h:40};
 P.ports.filter(q=>q.face==='front'&&q.pos).forEach(q=>g[q.id]={x:X(q.pos[0]),y:Y(q.pos[1])});return g}
function radioGeo(d,s){const f=fitFace(d,0,0,s.w-20,s.h-(ctl(d).face==='top'?50:34),'front');return{x:s.x+(s.w-f.w)/2,y:s.y+s.h-f.h-4,w:f.w,h:f.h}}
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
const SR={'bnc-f':8,'uhf-f':10,'n-f':9,'dc-oem':9,'dc-4pin':10,'usb-micro':8,'usb-b':7,'mdin6':7,'mdin8':7,'jack35':6.5,'jack25':5,'gnd-post':6.5,'rj45':8,'dc-term':12,'dc-pp':11};
function sockG(c,x,y,pol,z){z=z||1;const r=v=>(v*z).toFixed(1),X=v=>(x+v*z).toFixed(1),Y=v=>(y+v*z).toFixed(1),ol='stroke="#9aa1ab" stroke-width="2"';
 if(c==='dc-term')return`<circle cx="${x}" cy="${y}" r="12" fill="${pol==='+'?'#d4232c':'#16181c'}" stroke="#00000055" stroke-width="2"/><circle cx="${x}" cy="${y}" r="5" fill="#c9ced6"/>`;
 if(c==='dc-pp')return`<rect x="${x-11}" y="${y-7}" width="10" height="14" rx="2" fill="#0b0c0f" stroke="#d4232c" stroke-width="2.5"/><rect x="${x+1}" y="${y-7}" width="10" height="14" rx="2" fill="#0b0c0f" stroke="#8d96bd" stroke-width="2.5"/>`;
 if(c==='dc-oem')return`<rect x="${X(-9)}" y="${Y(-6)}" width="${r(18)}" height="${r(12)}" rx="2" fill="#0b0c0f" ${ol}/><path d="M${X(-4)} ${Y(-2)}v${r(4)}M${X(4)} ${Y(-2)}v${r(4)}" ${ol}/>`;
 if(c==='dc-4pin')return`<rect x="${X(-10)}" y="${Y(-10)}" width="${r(20)}" height="${r(20)}" rx="2" fill="#e9e4d6" stroke="#5b616b" stroke-width="1.5"/>${[[-4.5,-4.5],[4.5,-4.5],[-4.5,4.5],[4.5,4.5]].map(([a,b])=>`<rect x="${X(a-3)}" y="${Y(b-3)}" width="${r(6)}" height="${r(6)}" fill="#8c8473"/><rect x="${X(a-1.5)}" y="${Y(b-.8)}" width="${r(3)}" height="${r(1.6)}" fill="${a<0?'#16181c':'#d4232c'}"/>`).join('')}`;
 if(c==='bnc-f')return`<circle cx="${x}" cy="${y}" r="${r(8)}" fill="#b9bec7" stroke="#5b616b" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="${r(3)}" fill="#16181c"/><path d="M${X(-10)} ${y}h${r(3)}M${X(7)} ${y}h${r(3)}" stroke="#b9bec7" stroke-width="3"/>`;
 if(c==='uhf-f'||c==='n-f')return`<rect x="${X(-10)}" y="${Y(-10)}" width="${r(20)}" height="${r(20)}" rx="2" fill="#b9bec7" stroke="#5b616b" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="${r(7)}" fill="#8a9099"/><circle cx="${x}" cy="${y}" r="${r(c==='n-f'?3.5:4.5)}" fill="#e9e4d6"/><circle cx="${x}" cy="${y}" r="${r(1.3)}" fill="#16181c"/>`;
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
 else if(c==='uhf-m'||c==='n-m')g=`<path d="M-12 0l6-10.4h12l6 10.4l-6 10.4h-12z" fill="#c9ced6" stroke="#5b616b" stroke-width="1.5"/><circle r="6" fill="#8a9099"/><circle r="1.8" fill="#e9e4d6"/>`;
 else if(c==='bnc-m')g=`<circle r="10" fill="#c9ced6" stroke="#5b616b" stroke-width="1.5"/><path d="M-10 -3h-3v6h3M10 -3h3v6h-3" fill="#c9ced6" stroke="#5b616b"/><circle r="4" fill="#8a9099"/><circle r="1.4" fill="#e9e4d6"/>`;
 else g=`<circle r="12" fill="#eef0f3" stroke="#5b616b" stroke-width="2"/><circle cx="-4.5" r="2.2" fill="#5b616b"/><circle cx="4.5" r="2.2" fill="#5b616b"/>`;
 const on=sel===('end:'+e);
 return`<g transform="translate(${x} ${y})" data-drag="end:${e}" tabindex="0" role="button" aria-label="${esc(endName(e))}"><circle r="22" fill="transparent"/>${on?'<circle r="18" fill="none" stroke="var(--acc)" stroke-width="4"/>':''}${g}</g>`}
function ring(x,y,r){return`<circle class="pulse" cx="${x}" cy="${y}" r="${r}" fill="none" stroke="var(--acc)" stroke-width="4"/>`}
function ringR(o,p){return`<rect class="pulse" x="${o.x-p}" y="${o.y-p}" width="${o.w+2*p}" height="${o.h+2*p}" rx="12" fill="none" stroke="var(--acc)" stroke-width="4"/>`}
function lock(x,y){return`<g transform="translate(${x} ${y})"><rect x="-8" y="-2" width="16" height="12" rx="2" fill="var(--mute)"/><path d="M-5 -2v-4a5 5 0 0 1 10 0v4" fill="none" stroke="var(--mute)" stroke-width="2.5"/></g>`}
const lw=s=>s.length*7.6+4;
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
let HN={};
function pttG(rk,r){const d=IT[rk].d,on=!!S.on[rk],tx=!!S.tx[rk],b={x:Math.max(r.x+4,r.x+r.w-6-lw(rFull(rk))-72),y:r.y,w:64,h:24};
 return`<g data-act="tx:${rk}" tabindex="0" role="switch" aria-checked="${tx}" aria-label="${esc(d.model)} PTT"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="8" fill="${tx?'#d4232c':'var(--bg)'}" stroke="${on?'var(--ink)':'var(--mute)'}" stroke-width="2" ${on?'':'stroke-dasharray="4 3"'}/><circle cx="${b.x+13}" cy="${b.y+12}" r="5" fill="${tx?'#fff':on?'#d4232c':'var(--mute)'}"/><text x="${b.x+24}" y="${b.y+17}" font-size="13" font-weight="800" fill="${tx?'#fff':on?'var(--ink)':'var(--mute)'}">${t().ptt}</text></g>`+(on&&HN.act==='tx:'+rk?ringR(b,3):'')}
function drawFront(rk,r,rp){const d=IT[rk].d,g=radioGeo(d,r),ly=d.look.layout,on=!!S.on[rk],tx=!!S.tx[rk];let s='';
 const X=v=>g.x+v*g.w,Y=v=>g.y+v*g.h;
 s+=`<text class="lb" x="${r.x+r.w-6}" y="${r.y+14}" text-anchor="end" font-size="13" font-weight="700" fill="var(--ink)">${esc(rFull(rk))}</text>`;
 s+=`<g data-drag="dev:${rk}" tabindex="0" role="button" aria-label="${esc(rFull(rk))}"><rect x="${g.x+2}" y="${g.y+3}" width="${g.w}" height="${g.h}" rx="7" fill="var(--d-sh)"/><rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="7" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="1.5"/><rect x="${g.x+3}" y="${g.y+4}" width="${g.w-6}" height="${g.h-7}" rx="4" fill="var(--d-face)"/>`;
 const[dx,dy,dw,dh]=ly.display.rect.map((v,i)=>i%2?v*g.h:v*g.w),DX=g.x+dx,DY=g.y+dy;
 if(on&&ly.display.kind==='tft-touch'){s+=`<rect x="${DX}" y="${DY}" width="${dw}" height="${dh}" rx="2" fill="#0b1d3a"/><text class="mono" x="${DX+5}" y="${DY+dh*.28}" font-size="${dh*.2}" fill="#fff">${GAME.mhz.toFixed(3)}</text>`;let sd=11;for(let j=0;j<4;j++)for(let i=0;i<16;i++){sd=sd*16807%2147483647;const v=sd/2147483647;s+=`<rect x="${(DX+3+i*(dw-6)/16).toFixed(1)}" y="${(DY+dh*.48+j*dh*.11).toFixed(1)}" width="${((dw-6)/16+.2).toFixed(1)}" height="${(dh*.11).toFixed(1)}" fill="${v>.85?'#ffc800':v>.55?'#1f6fd1':'#123a6e'}"/>`}}
 else if(on)s+=`<rect x="${DX}" y="${DY}" width="${dw}" height="${dh}" rx="2" fill="#0d2a2a"/><text class="mono" x="${DX+dw/2}" y="${DY+dh*.68}" text-anchor="middle" font-size="${Math.min(dh*.55,dw/6.2).toFixed(1)}" fill="#7dffb0">${GAME.mhz.toFixed(3)}.00</text>`;
 else s+=`<rect x="${DX}" y="${DY}" width="${dw}" height="${dh}" rx="2" fill="#07090d"/><path d="M${DX+dw*.55} ${DY}l${dw*.18} 0l${-dw*.3} ${dh}l${-dw*.18} 0z" fill="#ffffff10"/>`;
 if(tx)s+=`<rect x="${DX+dw-26}" y="${DY+3}" width="22" height="13" rx="3" fill="#d4232c"/><text x="${DX+dw-15}" y="${DY+13.5}" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">TX</text>`;
 (ly.keyrows||[]).forEach(kr=>{const kw=(kr.x1-kr.x0)*g.w/kr.n;for(let i=0;i<kr.n;i++)s+=`<rect x="${(X(kr.x0)+i*kw+kw*.12).toFixed(1)}" y="${(Y(kr.y)-3).toFixed(1)}" width="${(kw*.76).toFixed(1)}" height="6" rx="2" fill="var(--d-key)"/>`});
 (ly.knobs||[]).forEach(kn=>{const rr=kn.d*g.h/2;s+=`<circle cx="${X(kn.pos[0])}" cy="${Y(kn.pos[1])}" r="${rr}" fill="var(--d-knob)" stroke="var(--d-ol)"/><circle cx="${X(kn.pos[0])+rr*.4}" cy="${Y(kn.pos[1])-rr*.35}" r="${rr*.16}" fill="var(--d-key)"/>`});
 s+=`</g>`;
 const c=ctl(d),top=c.face==='top',pk={x:X(c.pos[0]),y:top?g.y-2:Y(c.pos[1])};
 s+=`<g data-act="pwr:${rk}" tabindex="0" role="button" aria-label="${esc(d.model+' '+c.label)}"><circle cx="${pk.x}" cy="${pk.y}" r="18" fill="transparent"/>${top?`<rect x="${pk.x-10}" y="${pk.y-6}" width="20" height="8" rx="3" fill="${on?'#3ad15a':'var(--d-key)'}" stroke="var(--d-ol)"/>`:`<rect x="${pk.x-7}" y="${pk.y-5}" width="14" height="10" rx="3" fill="${on?'#3ad15a':'var(--d-key)'}" stroke="#ffffff66"/>`}</g>`;
 s+=`<text class="lb" x="${top?pk.x+12:pk.x-8}" y="${top?pk.y-9:g.y-6}" text-anchor="${top?'end':'start'}" font-size="13" font-weight="700" fill="var(--ink)">⏻ ${esc(c.label)}</text>`;
 if(HN.act==='pwr:'+rk)s+=ring(pk.x,pk.y,14);
 if(M().ptt)s+=pttG(rk,r);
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
   const it={x:c.x,y:c.y,r:(SR[q.conn]||6)*z,lab:q.label,dc:q===dcPort(d)||q===antPort(d)},lim={l:reg.x+4,r:reg.x+reg.w-rw-4};
   if(p.rows)col(q.pos[1]<.5?{id:'top'}:{id:'bot'},q.pos[1]<.5?{row:'top',y:p.y-10,py:p.y,...lim}:{row:'bot',y:p.y+p.h+19,py:p.y+p.h,...lim}).items.push(it);
   else col(c.x<p.x+p.w/2?p.cl:p.cr,{top:p.y+6,bot:p.y+p.h}).items.push(it)})});
 s+=sockLabels([...cols.values()]);
 others.forEach((k,i)=>{const b=o.wide?{x:reg.x+reg.w-92,y:reg.y+4+i*44,w:90,h:36}:{x:reg.x+reg.w-92-i*98,y:reg.y+4,w:90,h:36};s+=`<g data-act="focus:${k}" tabindex="0" role="button" aria-label="${esc(rName(k))}"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10" fill="var(--d-body)" stroke="var(--ink)" stroke-width="2"/><text x="${b.x+10}" y="${b.y+23}" font-size="13" font-weight="800" fill="#fff">${esc(rName(k))} ▸</text></g>`;
  IT[k].d.ports.forEach(p=>rp[k+'.'+p.id]={x:b.x-14,y:b.y+b.h/2})});
 return s}
// SWR meter: front face with its display and keys; TX and ANT stick out of the side faces
function drawMeter(mk,r,E,rp){const d=IT[mk].d,ly=d.look.layout,f=fitFace(d,0,0,r.w-80,r.h-40,'front'),g={x:r.x+(r.w-f.w)/2,y:r.y+22,w:f.w,h:f.h},on=!!S.on[mk],rf=E.rf;let s='';
 s+=`<text class="lb" x="${r.x+4}" y="${r.y+14}" font-size="13" font-weight="700" fill="var(--ink)">${esc(itemName(mk))}</text>`;
 s+=`<g data-drag="dev:${mk}" tabindex="0" role="button" aria-label="${esc(itemName(mk))}"><rect x="${g.x+2}" y="${g.y+3}" width="${g.w}" height="${g.h}" rx="6" fill="var(--d-sh)"/><rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="6" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="1.5"/>`;
 const[dx,dy,dw,dh]=ly.display.rect,D={x:g.x+dx*g.w,y:g.y+dy*g.h,w:dw*g.w,h:dh*g.h};
 const tx=rf.rk&&S.tx[rf.rk],ok=on&&tx&&inBand(d,GAME.mhz)&&tx;
 s+=`<rect x="${D.x}" y="${D.y}" width="${D.w}" height="${D.h}" rx="2" fill="${on?'#c9d8a8':'#0b0d12'}"/>`;
 if(on){const fs=Math.min(D.h*.32,D.w/5.2),W=ok&&rf.thru?IT[rf.rk].d.tx_power_max_w:0,sw=ok&&rf.thru?GAME.swr[IT[rf.ak].d.id]:null;
  s+=`<text class="mono" x="${D.x+3}" y="${D.y+D.h*.42}" font-size="${fs.toFixed(1)}" fill="#1d2a10">${W?W.toFixed(0)+'W':'0W'}</text><text class="mono" x="${D.x+3}" y="${D.y+D.h*.88}" font-size="${fs.toFixed(1)}" fill="#1d2a10">${sw?'S'+sw.toFixed(2):'S-.--'}</text>`}
 (ly.buttons||[]).forEach((b,i)=>{if(i)s+=`<circle cx="${g.x+b.pos[0]*g.w}" cy="${g.y+b.pos[1]*g.h}" r="${Math.min(7,g.w*.09)}" fill="${b.color==='blue'?'#2f6fd1':'#f0c419'}"/>`});
 s+='</g>';
 const c=ctl(d),pk={x:g.x+c.pos[0]*g.w,y:g.y+c.pos[1]*g.h};
 s+=`<g data-act="pwr:${mk}" tabindex="0" role="button" aria-label="${esc(d.model+' '+c.label)}"><circle cx="${pk.x}" cy="${pk.y}" r="16" fill="transparent"/><circle cx="${pk.x}" cy="${pk.y}" r="${Math.min(7,g.w*.09)}" fill="#d4232c" stroke="${on?'#3ad15a':'#ffffff66'}" stroke-width="${on?3:1}"/></g>`;
 if(HN.act==='pwr:'+mk)s+=ring(pk.x,pk.y,12);
 d.ports.filter(p=>p.sig==='rf').forEach(p=>{const x=p.face==='left'?g.x-12:g.x+g.w+12,y=g.y+p.pos[1]*g.h;s+=`<rect x="${p.face==='left'?x:g.x+g.w}" y="${y-4}" width="12" height="8" fill="#8a9099"/>`+sockG(p.conn,x,y);rp[mk+'.'+p.id]={x,y};G.socks.push({id:mk+'.'+p.id,x,y,r:13});
  s+=`<text class="lb" x="${x}" y="${y+26}" text-anchor="middle" font-size="13" font-weight="800" fill="var(--ink)">${esc(p.label)}</text>`});
 return s}
// antenna outside the window: mast, radials and the FEED socket at its base
function drawAnt(ak,o,rp){const d=IT[ak].d,w=o.win,x=w.x+w.w*.68,top=w.y+8,base=w.y+w.h-(o.wide?44:26),fy=base+(o.wide?20:12);let s='';
 s+=`<g data-drag="dev:${ak}" tabindex="0" role="button" aria-label="${esc(itemName(ak))}"><rect x="${x-16}" y="${top}" width="32" height="${fy-top}" fill="transparent"/><path d="M${x} ${top}V${base}" stroke="#f4f5f7" stroke-width="4" stroke-linecap="round"/><path d="M${x} ${top}V${base}" stroke="#5b616b" stroke-width="1"/>`;
 [[.25,6],[.5,9],[.72,7]].forEach(([v,wd])=>{const y=top+(base-top)*v;s+=`<rect x="${x-wd/2}" y="${y}" width="${wd}" height="10" rx="2" fill="#e9ecf0" stroke="#5b616b"/>`});
 s+=`<path d="M${x} ${base}l${-w.w*.32} 12M${x} ${base}l${w.w*.22} 14M${x} ${base}l-8 18" stroke="#e9ecf0" stroke-width="2.5"/><rect x="${x-5}" y="${base-2}" width="10" height="${fy-base}" fill="#8a9099"/></g>`;
 if(o.wide)s+=`<text class="lb" x="${w.x+8}" y="${w.y+22}" font-size="13" font-weight="700" fill="var(--ink)">${esc(d.model)} · FEED</text>`;
 s+=sockG(d.ports[0].conn,x,fy,null,o.wide?1:.8);rp[ak+'.feed']={x,y:fy};G.socks.push({id:ak+'.feed',x,y:fy,r:13});
 return s}
function lockText(k){const L=t(),i=MISSIONS.findIndex(m=>m.id===CUR);return MISSIONS.slice(i+1).some(m=>(m.open||[]).includes(k))?L.next2:L.closed}
function draw(){const W=svg.clientWidth||700,outs=Object.keys(CAB).filter(c=>S.out[c]),TP=trayPack(W,outs),o=lay(W,TP.rows),L=t(),E=ev(),D=drag&&drag.src||sel,sv=sockView(),open=M().open,rp={};let s='';
 HN=hintNow(E);G={socks:[],slots:{},tray:o.tray,o};
 s+=`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient></defs>`;
 const w=o.win;s+=`<rect x="${w.x}" y="${w.y}" width="${w.w}" height="${w.h}" rx="10" fill="url(#sky)" stroke="var(--ink)" stroke-width="3"/><path d="M${w.x+w.w/2} ${w.y}v${o.wide?80:24}" stroke="var(--ink)" stroke-width="3"/>`;
 const dk=D&&/^(item|dev):/.test(D)?D.split(':')[1]:null,a=o.ant;G.slots.ant=a;
 if(S.place.ant)s+=drawAnt(S.place.ant,o,rp);
 else if(open.includes('ant')){const ok=dk&&IT[dk].kind==='ant';s+=`<g data-tgt="slot:ant" tabindex="0" role="button" aria-label="${L.slot.ant}"><rect x="${a.x}" y="${a.y}" width="${a.w}" height="${a.h}" rx="8" fill="${ok?'var(--acc)':'var(--bench)'}" fill-opacity="${ok?.35:.7}" stroke="${ok?'var(--ink)':'var(--mute)'}" stroke-width="2.5" stroke-dasharray="6 5"/><text class="lb" x="${a.x+a.w/2}" y="${a.y+a.h/2+5}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">${L.slot.ant}</text></g>`;if(HN.slot==='ant')s+=ringR(a,3)}
 else s+=`<rect x="${a.x}" y="${a.y}" width="${a.w}" height="${a.h}" rx="8" fill="var(--bench)" fill-opacity=".7" stroke="var(--mute)" stroke-width="2" stroke-dasharray="6 5"/>${lock(a.x+a.w/2,a.y+(o.wide?40:18))}<text class="lb" x="${a.x+a.w/2}" y="${a.y+(o.wide?76:40)}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">${L.slot.ant}</text>${o.wide?`<text class="lb" x="${a.x+a.w/2}" y="${a.y+96}" text-anchor="middle" font-size="13" fill="var(--mute)">${lockText('ant')}</text>`:''}`;
 const q=o.qso,rs=radios(),lit=[rs.length>0&&rs.every(k=>S.on[k]),E.rf.ok&&!E.rf.rev&&!!E.rf.rk&&!!S.on[E.rf.rk],false];
 s+=`<rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" rx="12" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="2"/><text x="${q.x+14}" y="${q.y+30}" font-size="20" font-weight="900" style="font-family:var(--disp),Nunito,sans-serif" fill="${lit.every(Boolean)?'var(--acc)':'var(--d-txt)'}">${L.qso}</text>`;
 let lx=q.x+14;L.lamps.forEach((l,i)=>{const x=lx;lx+=33+l.length*8;s+=`<circle cx="${x+9}" cy="${q.y+60}" r="9" fill="${lit[i]?'#3ad15a':'#4a5160'}" stroke="#00000055"/><text x="${x+23}" y="${q.y+65}" font-size="13" font-weight="700" fill="${lit[i]?'#ffffff':'var(--d-txt)'}">${l}</text>`});
 const hideR=k=>sv&&STYPE[k]==='radio';
 if(o.wide)s+=`<rect x="0" y="${o.desk}" width="${W}" height="16" fill="var(--board)"/><rect x="0" y="${o.desk}" width="${W}" height="3" fill="var(--ink)" opacity=".5"/><rect x="170" y="${o.desk+142}" width="${W-170}" height="10" fill="var(--board)"/>`;
 else['r1','r2','pw','acc'].filter(k=>!(sv&&k==='r1')).forEach(k=>{const r=o.slots[k];s+=`<rect x="0" y="${r.y+r.h}" width="${W}" height="8" fill="var(--board)"/>`});
 const u=o.out;s+=`<text class="lb" x="${u.x+u.w/2}" y="${u.y-8}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--mute)">${L.wall}</text><rect x="${u.x}" y="${u.y}" width="${u.w}" height="${u.h}" rx="12" fill="#f4f5f7" stroke="var(--ink)" stroke-width="2"/><circle cx="${u.x+u.w/2}" cy="${u.y+u.h/2}" r="20" fill="#dfe2e7" stroke="#9aa1ab" stroke-width="2"/><circle cx="${u.x+u.w/2-8}" cy="${u.y+u.h/2}" r="3" fill="#3b4049"/><circle cx="${u.x+u.w/2+8}" cy="${u.y+u.h/2}" r="3" fill="#3b4049"/>`;
 G.socks.push({id:'wall',x:u.x+u.w/2,y:u.y+u.h/2,r:15});
 for(const k of['r1','r2','pw','acc']){if(hideR(k))continue;const r=o.slots[k];G.slots[k]=r;const d=S.place[k];if(d)continue;
  const op=open.includes(k),ok=op&&dk&&IT[dk].kind===STYPE[k];
  s+=`<g data-tgt="slot:${k}" tabindex="0" role="button" aria-label="${L.slot[STYPE[k]]}"><rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="12" fill="${ok?'var(--acc)':'var(--bg)'}" fill-opacity="${ok?.25:.5}" stroke="${ok?'var(--ink)':'var(--mute)'}" stroke-width="2.5" stroke-dasharray="8 6"/>${op?'':lock(r.x+r.w/2,r.y+r.h/2-22)}<text x="${r.x+r.w/2}" y="${r.y+r.h/2+5}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--mute)">${L.slot[STYPE[k]]}</text>${op?'':`<text x="${r.x+r.w/2}" y="${r.y+r.h/2+24}" text-anchor="middle" font-size="13" fill="var(--mute)">${lockText(k)}</text>`}</g>`;
  if(HN.slot===k)s+=ringR(r,3)}
 let pg=null;const pk=S.place.pw;
 if(pk){const P=IT[pk].d,r=o.slots.pw;pg=psuGeo(P,r);const b=pg.b,on=!!S.on[pk]&&E.mains,A=E.load,over=A>P.output.a_cont;
  s+=`<text class="lb" x="${r.x+4}" y="${r.y+14}" font-size="13" font-weight="700" fill="var(--ink)">${esc(itemName(pk))}</text>`;
  s+=`<g data-drag="dev:${pk}" tabindex="0" role="button" aria-label="${esc(itemName(pk))}"><rect x="${b.x+3}" y="${b.y+4}" width="${b.w}" height="${b.h}" rx="10" fill="var(--d-sh)"/><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10" fill="var(--case)" stroke="var(--d-ol)" stroke-width="2"/></g>`;
  if(HN.back===pk)s+=ringR(b,5);
  const dd=pg.d,fs=Math.min(20,dd.h*.4);s+=`<rect x="${dd.x}" y="${dd.y}" width="${dd.w}" height="${dd.h}" rx="6" fill="${on?(S.trip?'#3a0b0e':'var(--d-lcd)'):'#0b0d12'}"/>`+(on?(S.trip?`<text class="mono" x="${dd.x+dd.w/2}" y="${dd.y+dd.h*.62}" text-anchor="middle" font-size="${fs}" fill="#ff4d5e">PROT</text>`:`<text class="mono" x="${dd.x+6}" y="${dd.y+dd.h*.48}" font-size="${fs}" fill="var(--d-li)">${P.output.v_nom.toFixed(1)} V</text><text class="mono" x="${dd.x+6}" y="${dd.y+dd.h*.86}" font-size="${fs*.8}" fill="${over?'#d4232c':'var(--d-li)'}">${A.toFixed(1)} A</text>`):'');
  const sw=pg.sw,son=!!S.on[pk];s+=`<g data-act="psuSw" tabindex="0" role="switch" aria-checked="${son}" aria-label="${esc(ctl(P).label)}"><rect x="${sw.x-6}" y="${sw.y-8}" width="${sw.w+12}" height="${sw.h+16}" fill="transparent"/><rect x="${sw.x}" y="${sw.y}" width="${sw.w}" height="${sw.h}" rx="5" fill="#1d2025"/><rect x="${sw.x+3}" y="${son?sw.y+3:sw.y+sw.h/2}" width="${sw.w-6}" height="${sw.h/2-3}" rx="3" fill="${son?(on&&!S.trip?'#3ad15a':'#5b616b'):'#3b4049'}"/><text x="${sw.x+sw.w/2}" y="${sw.y+15}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">I</text><text x="${sw.x+sw.w/2}" y="${sw.y+sw.h-5}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">O</text></g>`;
  if(HN.act==='psuSw')s+=ringR(sw,5);
  P.ports.filter(p=>p.face==='front'&&p.pos).forEach(p=>{const c=pg[p.id];s+=sockG(p.conn,c.x,c.y,p.pol);G.socks.push({id:pk+'.'+p.id,x:c.x,y:c.y,r:15})});
  P.ports.filter(p=>p.face==='front'&&p.pol).forEach(p=>{const c=pg[p.id];s+=`<text x="${c.x}" y="${c.y+5}" text-anchor="middle" font-size="14" font-weight="900" fill="#fff" pointer-events="none">${p.pol==='+'?'+':'−'}</text>`})}
 const mtr=S.place.acc?drawMeter(S.place.acc,o.slots.acc,E,rp):'';
 if(sv)s+=drawSock(focusR(),o,rp);else for(const rk of radios())s+=drawFront(rk,o.slots[slotOf(rk)],rp);
 const held=D&&D.startsWith('end:')?D.slice(4):null;
 if(held)G.socks.forEach(k=>{if(mates(END[held].conn,sockConn(k.id))&&holders(k.id).filter(e=>e!==held).length<capOf(k.id))s+=ring(k.x,k.y,17)});
 else{if(HN.cord&&pg)s+=ring(u.x+u.w/2,u.y+u.h/2,30);(HN.socks||[]).forEach(id=>{const k=G.socks.find(x=>x.id===id);if(k&&holders(id).length<capOf(id))s+=ring(k.x,k.y,17)})}
 const tr=o.tray;
 s+=`<g data-tgt="tray"><rect x="${tr.x}" y="${tr.y}" width="${tr.w}" height="${tr.h}" rx="12" fill="var(--bg)" fill-opacity=".55" stroke="var(--mute)" stroke-width="2" stroke-dasharray="4 5"/><text x="${tr.x+10}" y="${tr.y+18}" font-size="13" font-weight="700" fill="var(--mute)">${L.tray}</text></g>`;
 const tpos=e=>({x:tr.x+TP.pos[e].dx,y:tr.y+40+TP.pos[e].row*70});
 const P=e=>{const v=S.att[e];if(v){if(v==='wall')return{x:u.x+u.w/2,y:u.y+u.h/2};const i=holders(v).indexOf(e),[d,p]=v.split('.');let z=null;if(d===pk&&pg)z=pg[p];else if(rp[v])z=rp[v];if(z)return i>0?{x:z.x+9*i,y:z.y+13*i}:z}return e==='cord'?o.rest:tpos(e)};
 if(pg){const c=P('cord'),from={x:o.wide?pg.b.x:pg.b.x+pg.b.w,y:pg.b.y+16};s+=`<path d="${sag(from,c,40)}" stroke="#6b7280" stroke-width="5" fill="none" stroke-linecap="round"/>`}
 outs.forEach(c=>{const es=CAB[c],cb=IT[c].d.cable,pl=es.filter(e=>!END[e].leg),lg=es.filter(e=>END[e].leg);
  if(pl.length===1&&lg.length){const a=P(pl[0]),Ls=lg.map(P),mx=Ls.reduce((s,z)=>s+z.x,0)/Ls.length,J=[a,...Ls].every(inT)?{x:(a.x+mx)/2,y:a.y-22}:{x:(a.x+mx)/2,y:Math.max(a.y,...Ls.map(z=>z.y))+30};
   s+=`<path d="${sag(a,J,30)}" stroke="var(--dcb)" stroke-width="6" fill="none" stroke-linecap="round"/>`;
   lg.forEach((e,i)=>{const z=Ls[i];s+=`<path d="${sag(J,z,20)}" stroke="${END[e].leg.pol==='+'?'var(--dc)':'var(--dcb)'}" stroke-width="4" fill="none"/>`;if(cb.fuse_a){const f={x:(J.x*2+z.x)/3,y:(J.y*2+z.y)/3+10};s+=`<rect x="${f.x-8}" y="${f.y-5}" width="16" height="10" rx="3" fill="#2a2e35" stroke="#ffffff55"/>`}})}
  else{const a=P(es[0]),b=P(es[es.length-1]);if(cb.kind==='coax')s+=`<path d="${sag(a,b,40)}" stroke="#30343b" stroke-width="${cb.len_m>=GAME.feedMin?8:6}" fill="none" stroke-linecap="round"/><path d="${sag(a,b,40)}" stroke="#6b7280" stroke-width="1.5" fill="none"/>`;
   else s+=`<path d="${sag(a,b,40)}" stroke="var(--dcb)" stroke-width="6" fill="none"/><path d="${sag({x:a.x+3,y:a.y},{x:b.x+3,y:b.y},40)}" stroke="var(--dc)" stroke-width="3" fill="none"/>`}});
 s+=mtr;// the meter sits on top of the cables that run past it
 const ends=[...(pg?['cord']:[]),...outs.flatMap(c=>CAB[c])];
 ends.forEach(e=>{const p=P(e);s+=endG(e,p.x,p.y);if(!S.att[e]&&e!=='cord')s+=`<text class="lb" x="${p.x}" y="${p.y+34}" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">${esc(endName(e))}</text>`});
 if(HN.cord&&pg&&!held&&!S.att.cord)s+=ring(o.rest.x,o.rest.y,22);
 G.socks.forEach(k=>{s+=`<circle data-tgt="sock:${k.id}" cx="${k.x}" cy="${k.y}" r="${k.r}" fill="transparent" tabindex="-1"><title>${esc(sockName(k.id))}</title></circle>`});
 ends.filter(e=>S.att[e]).forEach(e=>{const p=P(e);s+=endG(e,p.x,p.y)});
 svg.setAttribute('viewBox',`0 0 ${W} ${o.H}`);svg.setAttribute('height',o.H);svg.innerHTML=s;
 svg.setAttribute('aria-label',L.ms[CUR].h1+': '+L.ms[CUR].steps().map((x,i)=>(steps()[i].ok(E)?'✓ ':'✕ ')+x[0]).join(', '))}

// ---- page ----
function srcRows(L){const rows=[],u=v=>v===false?L.unv:'',its=M().items;
 for(const rk of its.filter(k=>IT[k].kind==='radio')){const d=IT[rk].d,pi=d.power_in,pl=d.look.port_layout||{},c=ctl(d),ru=rule(d);
  rows.push([fill(L.rowPow,{r:d.model}),fill(L.rowPowV,{v:nf(pi.v_nom),a:pi.psu_min_a,rx:nf(pi.rx_a),tx:nf(pi.tx_a_max)}),pi.src]);
  const by=FACES.concat('front').filter(f=>d.ports.some(p=>p.face===f)).map(f=>fname(f)+': '+d.ports.filter(p=>p.face===f).map(p=>p.label).join(', ')).join(' · ');
  rows.push([fill(L.rowSock,{r:d.model}),by+'. '+(pl.verified?L.rowSockOk:L.rowSockAp),pl.src||'']);
  rows.push([fill(L.rowKey,{r:d.model,k:c.label}),fill(L.keyV[ru.on],{s:nf(ru.hold_s)})+'; '+fill(L.offV[ru.off],{s:nf(ru.hold_s)})+(c.face==='top'?L.onTop:'')+u(c.verified),c.src])}
 its.filter(k=>IT[k].kind==='ant').forEach(k=>{const d=IT[k].d;rows.push([itemName(k),fill(L.rowAnt,{b:d.bands.join(' '),w:d.rf.max_w,c:connName(d.ports[0].conn)})+u(d.ports[0].verified),d.ports[0].src])});
 its.filter(k=>IT[k].kind==='acc').forEach(k=>{const d=IT[k].d,r=d.rf.range_mhz[0],pl=d.look.port_layout||{},c=ctl(d),ru=rule(d);
  rows.push([fill(L.rowSock,{r:itemName(k)}),fill(L.rowMtr,{lo:nf(r[0]),hi:nf(r[1]),w:d.rf.max_w,mn:nf(d.rf.min_w)})+' '+connName(port(d,'tx').conn)+'.'+u(pl.verified),pl.src||'']);
  rows.push([fill(L.rowKey,{r:d.model,k:c.label}),fill(L.keyV[ru.on],{s:nf(ru.hold_s)})+'; '+fill(L.offV[ru.off],{s:nf(ru.hold_s)})+u(c.verified),c.src])});
 its.filter(k=>IT[k].kind==='cable').forEach(c=>{const d=IT[c].d,cb=d.cable;rows.push([itemName(c),itemDesc(c)+(cb.len_m&&cb.kind!=='coax'?fill(L.len,{m:nf(cb.len_m)}):'')+u(cb.verified),/^Game type record/.test(cb.src)?L.gameRec+(cb.base?' · '+DEV[cb.base].cable.src:''):cb.src])});
 its.filter(k=>IT[k].kind==='power').forEach(k=>{const o=IT[k].d.output;rows.push([itemName(k),fill(L.rowPsuV,{v:nf(o.v_nom),a:o.a_cont,p:o.a_peak}),/^Game type record/.test(o.src)?L.gameRec:o.src])});
 if(CUR==='m2')rows.push([L.rowDummy,L.rowDummyV,'QSO Ready']);
 if(CUR==='m3')rows.push([L.rowGame,fill(L.rowGameV,{f:nf(GAME.mhz),s:nf(GAME.swr['diamond-cp-vu8']),k:nf(rule(IT.sw102.d).hold_s)}),'QSO Ready']);
 return rows}
const mtext=(ML,k)=>typeof ML[k]==='function'?ML[k]():ML[k];
function render(){const L=t(),ML=L.ms[CUR],E=ev(),cur=curStep(E),ST=ML.steps(),H=hintNow(E);
 document.documentElement.lang=L0;
 for(const k of['dr','tap','tasks','src','dh'])document.getElementById('t-'+k).textContent=L[k];
 for(const k of['lv','h1','goal'])document.getElementById('t-'+k).textContent=mtext(ML,k);
 document.getElementById('how').innerHTML=ML.how.map((h,i)=>`<li><b>${i+1}</b>${esc(h)}</li>`).join('');
 document.getElementById('mbar').innerHTML=MISSIONS.map((m,i)=>`<button data-m="${m.id}" aria-current="${m.id===CUR}" class="${WON[m.id]?'done':''}" ${m.soon?'disabled':''}><b>${WON[m.id]?'✓':i+1}</b><span>${esc(L.ms[m.id].name)}${m.soon?` <small>· ${L.soon}</small>`:''}</span></button>`).join('');
 document.querySelectorAll('#lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===L0));
 const rs=radios(),fr=focusR(),nud=!!H.view&&S.view!==H.view&&rs.length>0&&(H.view!=='sock'||Object.keys(CAB).some(c=>S.out[c]));
 document.getElementById('view').innerHTML=[['front',L.vFront],['sock',L.vSock]].map(([v,l])=>`<button data-v="${v}" aria-pressed="${S.view===v}" class="${nud&&H.view===v?'nudge':''}">${l}</button>`).join('');
 const fc=document.getElementById('focus');fc.hidden=!(S.view==='sock'&&rs.length>1);fc.innerHTML=rs.map(k=>`<button data-f="${k}" aria-pressed="${k===fr}">${esc(rName(k))}</button>`).join('');
 document.getElementById('vhint').textContent=S.view==='sock'?L.vhs:'';
 const used=k=>IT[k].kind==='cable'?!!S.out[k]:!!slotOf(k),pulse=k=>(H.items||[]).includes(k);
 document.getElementById('drawerCard').classList.toggle('dropok',backable(sel));
 document.getElementById('drawer').innerHTML=M().items.map(k=>`<button class="item${used(k)?' used':''}${sel==='item:'+k?' sel':''}${!used(k)&&pulse(k)?' pulse-b':''}" ${used(k)?'aria-disabled="true"':`data-drag="item:${k}"`}>${mini(k)}<span>${esc(itemName(k))}<small>${used(k)?(IT[k].kind==='cable'?L.inTray:L.onDesk):esc(itemDesc(k))}</small></span></button>`).join('');
 document.getElementById('tasks').innerHTML=ST.map(([a,b],i)=>{const d=steps()[i].ok(E);return`<li class="${d?'done':i===cur?'cur':''}"><span class="bx">${d?'✓':i+1}</span><div><b>${esc(a)}</b><small>${esc(b)}</small></div></li>`}).join('');
 const box=document.getElementById('msg'),m=S.msg;box.className='msg'+(m&&m.kind?' '+m.kind:'');box.textContent=m?(m.k==='win'?(S.winO?ML.win(S.winO):''):fill(L.m[m.k]||m.k,m.o)):ST[cur<0?ST.length-1:cur][1];
 document.getElementById('reset').textContent=L.reset;
 const nx=MISSIONS[MISSIONS.findIndex(x=>x.id===CUR)+1],nb=document.getElementById('next');nb.hidden=!(S.won&&nx&&!nx.soon);nb.textContent=L.next;nb.className='btn go';
 document.getElementById('srch').innerHTML=L.srch.map(h=>`<th>${h}</th>`).join('');
 document.getElementById('srcb').innerHTML=srcRows(L).map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')+`<tr><td colspan="3" style="color:var(--mute)">${esc(fill(L.data,{s:CAT.src,v:CAT.ver}))}</td></tr>`;
 document.getElementById('disc').innerHTML=L.disc.map(p=>`<p>${esc(p)}</p>`).join('');
 draw();persist()}
function mini(k){const i=IT[k];
 if(i.kind==='power'){const big=i.d.output.a_cont>15;return`<svg viewBox="0 0 52 36"><rect x="2" y="${big?3:6}" width="48" height="${big?30:26}" rx="5" fill="var(--case)" stroke="var(--ink)" stroke-width="1.5"/><rect x="12" y="11" width="16" height="16" rx="2" fill="var(--d-lcd)"/><circle cx="36" cy="15" r="4" fill="#d4232c"/><circle cx="44" cy="15" r="4" fill="#16181c"/><rect x="33" y="22" width="14" height="6" rx="1" fill="#3b4049"/><rect x="5" y="14" width="5" height="10" rx="1" fill="#1d2025"/></svg>`}
 if(i.kind==='radio'){const[w,h]=i.d.look.dims_mm,k=Math.min(48/w,28/h),W=w*k,H=h*k,x=(52-W)/2,y=(36-H)/2,dr=i.d.look.layout.display.rect;return`<svg viewBox="0 0 52 36"><rect x="${x}" y="${y}" width="${W}" height="${H}" rx="3" fill="var(--d-body)"/><rect x="${x+dr[0]*W}" y="${y+dr[1]*H}" width="${dr[2]*W}" height="${dr[3]*H}" rx="1" fill="${i.d.look.layout.display.kind==='tft-touch'?'#1f6fd1':'#2b8a5a'}"/><circle cx="${x+W*.85}" cy="${y+H*.55}" r="${Math.min(5,H*.3)}" fill="var(--d-knob)" stroke="#ffffff55"/></svg>`}
 if(i.kind==='ant')return`<svg viewBox="0 0 52 36"><path d="M26 2V28" stroke="var(--ink)" stroke-width="2.5"/><rect x="23" y="9" width="6" height="5" fill="var(--case)" stroke="var(--ink)"/><rect x="22" y="18" width="8" height="5" fill="var(--case)" stroke="var(--ink)"/><path d="M26 28l-14 6M26 28l12 6M26 28v7" stroke="var(--ink)" stroke-width="1.5"/></svg>`;
 if(i.kind==='acc'){const hf=/HF/.test(i.d.model);return`<svg viewBox="0 0 52 36"><rect x="4" y="9" width="6" height="6" fill="#8a9099"/><rect x="42" y="9" width="6" height="6" fill="#8a9099"/><rect x="10" y="3" width="32" height="31" rx="3" fill="#1d2025"/><rect x="13" y="6" width="22" height="13" rx="1" fill="#c9d8a8"/><text x="24" y="16" text-anchor="middle" font-size="8" font-weight="800" fill="#1d2a10">${hf?'HF':'V/U'}</text><circle cx="17" cy="27" r="3" fill="#d4232c"/><circle cx="26" cy="27" r="3" fill="#2f6fd1"/><circle cx="35" cy="27" r="3" fill="#f0c419"/></svg>`}
 const cb=i.d.cable;
 if(cb.kind==='coax'){const big=cb.len_m>=GAME.feedMin,e0=cb.ends[0];return`<svg viewBox="0 0 52 36"><path d="M10 18C20 ${big?2:10},32 ${big?34:26},42 18" fill="none" stroke="#30343b" stroke-width="${big?5:3.5}"/>${big?'<circle cx="26" cy="18" r="9" fill="none" stroke="#30343b" stroke-width="3"/>':''}<${e0==='bnc-m'?'circle cx="7" cy="18" r="6"':'rect x="1" y="12" width="12" height="12" rx="2"'} fill="#c9ced6" stroke="var(--ink)"/><rect x="39" y="12" width="12" height="12" rx="2" fill="#c9ced6" stroke="var(--ink)"/></svg>`}
 if(!forR(i.d))return`<svg viewBox="0 0 52 36"><rect x="2" y="12" width="12" height="12" rx="2" fill="#d4232c"/><path d="M14 16C26 12,26 24,38 20M14 20C26 16,26 28,38 24" fill="none" stroke="var(--dcb)" stroke-width="3"/><rect x="38" y="12" width="12" height="12" rx="2" fill="#d4232c"/></svg>`;
 const p=END[CAB[k][0]].conn,plug=p==='dc-4pin-m'?'<rect x="2" y="10" width="14" height="14" rx="2" fill="#e9e4d6" stroke="var(--ink)"/>':'<rect x="2" y="12" width="16" height="11" rx="2" fill="#1d2025" stroke="#9aa1ab"/>';
 return`<svg viewBox="0 0 52 36">${plug}<path d="M17 18C26 18 28 12 37 12M17 18C26 18 28 24 37 24" fill="none" stroke="var(--dcb)" stroke-width="3"/><rect x="37" y="8" width="12" height="8" rx="3" fill="#d4232c"/><rect x="37" y="20" width="12" height="8" rx="3" fill="#16181c" stroke="#ffffff55"/></svg>`}

// ---- actions ----
function place(dev,slot){const ty=STYPE[slot],L=t();
 if(!M().open.includes(slot))return say('locked');
 if(IT[dev].kind!==ty)return say('wrongSlot',{s:L.slot[ty],n:itemName(dev)},'bad');
 if(S.place[slot]&&S.place[slot]!==dev)return say('full',null,'bad');
 const was=slotOf(dev);if(was===slot)return;
 if(was&&S.on[dev])return say('busyOn',null,'bad');
 if(was)S.place[was]=null;S.place[slot]=dev;
 say('placed',{n:itemName(dev)},'ok')}
function remove(dev){const was=slotOf(dev);if(!was)return;if(S.on[dev])return say('busyOn',null,'bad');
 let n=0;for(const e in S.att)if(S.att[e].startsWith(dev+'.')||(IT[dev].kind==='power'&&e==='cord')){delete S.att[e];if(e!=='cord')n++}
 S.place[was]=null;if(IT[dev].kind==='power')S.trip=false;say(n?'backLeads':'back',{n:itemName(dev)})}
function takeOut(c){S.out[c]=true;const feed=isCoax(c)&&IT[c].d.cable.len_m>=GAME.feedMin,rk=radios().find(k=>cabFor(k)===c)||R1();if(rk&&!feed){S.view='sock';S.focus=rk}say('out',{n:itemName(c)})}
function putBack(c){CAB[c].forEach(e=>delete S.att[e]);S.out[c]=false;say('back',{n:itemName(c)})}
function attach(e,sid){const ec=END[e].conn,sc0=sockConn(sid),L=t();
 if(!mates(ec,sc0)){if(ec==='dc-lead'&&sc0==='dc-pp')return say('leadPP',null,'bad');if(sc0==='dc-oem'||sc0==='dc-4pin')return say('oem',{s:sockName(sid),e:endName(e)},'bad');return say('nofit',{e:endName(e),s:connName(sc0)},'bad')}
 const hs=holders(sid).filter(x=>x!==e);if(hs.length>=capOf(sid))return say('busy',null,'bad');
 const[dk]=sid.split('.');if(IT[dk]&&IT[dk].kind==='ant'&&END[e].cab&&(IT[END[e].cab].d.cable.len_m||0)<GAME.feedMin)return say('shortCab',{n:itemName(END[e].cab),m:GAME.feedMin},'bad');
 S.att[e]=sid;say('fit',{e:endName(e),s:sockName(sid)},'ok');
 const E=ev();if(e!=='cord'&&!isCoax(END[e].cab)&&E.pk&&S.on[E.pk]&&E.mains&&!S.hotTip){S.hotTip=true;S.msg.k='hot';S.msg.kind=''}}
// hold=true when the key was held for the device's hold time
function act(a,hold){const E=ev(),[kind,rk]=a.split(':');
 if(a==='psuSw'){const pk=E.pk;S.on[pk]=!S.on[pk];if(!S.on[pk]){const was=S.trip;S.trip=false;for(const k of RADIOS){S.on[k]=false;S.tx[k]=false}say(was?'psuReset':'psuOff')}else if(!E.mains)say('noMains',null,'bad');else say('psuOn',{v:nf(E.P.output.v_nom)},'ok');return}
 if(kind==='focus'){S.focus=rk;say('focus',{r:rName(rk)});return}
 if(kind==='pwr'&&IT[rk].kind==='acc'){const ru=rule(IT[rk].d),o=RO(rk);
  if(S.on[rk]){if(ru.off==='hold'&&!hold)return say('holdOff',o);S.on[rk]=false;return say('mOffMsg',o)}
  if(ru.on==='hold'&&!hold)return say('holdOn',o);S.on[rk]=true;return say('mOn',o,'ok')}
 if(kind==='pwr'){const d=IT[rk].d,ru=rule(d),o=RO(rk),R=E.R[rk];
  if(S.on[rk]){if(ru.off==='hold'&&!hold)return say('holdOff',o);S.on[rk]=false;S.tx[rk]=false;return say('rOff',o)}
  if(ru.on==='hold'&&!hold)return say('holdOn',o);
  if(!R.plug)return say('rNoPlug',o,'bad');if(!R.leads)return say('rNoLead',o,'bad');if(!E.mains)return say('rNoMains',o,'bad');if(S.trip)return say('rTrip',o,'bad');if(!S.on[E.pk])return say('rNoPsu',o,'bad');if(R.rev)return say('rev',null,'bad');
  S.on[rk]=true;say('rOn',{...o,a:nf(d.power_in.rx_a)},'ok');return}
 if(kind==='tx'){const d=IT[rk].d,o=RO(rk);if(!S.on[rk])return say('txOff',o,'bad');
  if(S.tx[rk]){S.tx[rk]=false;return say('rx',o)}
  const ant=M().open.includes('ant'),rf=E.rf;
  if(ant&&!rf.ok)return say('noAnt',o,'bad');
  S.tx[rk]=true;const E2=ev(),P=E2.P.output;if(E2.load>P.a_peak)return;// settle() trips the supply
  S.flags['tx_'+rk]=true;if(RADIOS.filter(k=>slotOf(k)).length>1&&radios().every(k=>S.tx[k]))S.flags.both=true;
  if(ant){const mk=rf.mk,md=mk&&IT[mk].d,mo={...o,m:md&&md.model};
   if(rf.direct)return say('txAnt',o);if(rf.rev)return say('mRev',null,'bad');if(!S.on[mk])return say('mOff',mo,'bad');
   if(!inBand(md,GAME.mhz)){const r=md.rf.range_mhz[0];return say('mRange',{...mo,lo:nf(r[0]),hi:nf(r[1]),f:nf(GAME.mhz)},'bad')}
   S.flags.swr=true;return say('swrOk',{...mo,w:d.tx_power_max_w,s:nf(GAME.swr[IT[rf.ak].d.id])},'ok')}
  say(E2.load>P.a_cont?'txPeak':'txOn',{...o,a:nf(d.power_in.tx_a_max),t:nf(E2.load),c:P.a_cont,p:P.a_peak},E2.load>P.a_cont?'':'ok')}}
const holdable=a=>{const[kind,rk]=a.split(':');if(kind!=='pwr')return false;const ru=rule(IT[rk].d);return(S.on[rk]?ru.off:ru.on)==='hold'};
const holdS=a=>rule(IT[a.split(':')[1]].d).hold_s;
function drop(src,tgt){const[k,id]=src.split(':');
 if(k==='item'){if(IT[id].kind!=='cable'){if(tgt&&tgt.startsWith('slot:'))place(id,tgt.slice(5))}else if(tgt&&tgt!=='drawer')takeOut(id)}
 else if(k==='dev'){if(tgt&&tgt.startsWith('slot:'))place(id,tgt.slice(5));else if(tgt==='drawer')remove(id)}
 else if(k==='end'){if(!tgt)return;if(tgt.startsWith('sock:'))attach(id,tgt.slice(5));else if(tgt==='tray'||(tgt==='drawer'&&id==='cord')){if(S.att[id]){delete S.att[id];say('detached',{n:endName(id)})}}else if(tgt==='drawer')putBack(END[id].cab);
  else if(tgt.startsWith('radioFront:')){const rk=tgt.slice(11),p=IT[rk].d.ports.find(q=>q.pos&&mates(END[id].conn,q.conn));if(p&&p.face!=='front')say('sideOnly',{r:rName(rk),l:p.label,f:fname(p.face).toLowerCase()});else if(!p)say('nofit',{e:endName(id),s:rName(rk)},'bad')}}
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
function goMission(id){SAVE[CUR]=S;CUR=id;S=load(id);sel=null;render();try{scrollTo({top:0})}catch(e){}}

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
