// ===== QSO Ready engine (P3): device facts come from CAT (the ShackVault slice build.py embeds above); missions are data =====
const DEV=CAT.dev,CONN=CAT.conn;
// game key → ShackVault record
const REC={psu10:'generic-psu-13v8-10a',psu25:'generic-psu-13v8-25a',gzv:'diamond-gzv4000',cx:'diamond-cx-210a',ic705:'icom-ic-705',ft891:'yaesu-ft-891',opc:'icom-opc-2421',ftdc:'yaesu-ft-891-dc',ppc:'generic-dc-pp-6',
 cpvu8:'diamond-cp-vu8',sw102:'surecom-sw-102',sw102hf:'surecom-sw-102hf',jpp:'generic-coax-rg58-pl259-pl259-1m',jbp:'generic-coax-rg58-bnc-pl259-1m',feed:'generic-coax-rg213-pl259-pl259-15m',
 pc:'generic-laptop',dgr:'digirig-mobile',umb:'generic-usb-microb-a-1m',umc:'generic-usb-microb-a-charge-1m',ub:'generic-usb-b-a-1m',uc:'generic-usb-c-a-1m',dr891:'digirig-dr-891-audio',
 ic7300:'icom-ic-7300',v71a:'kenwood-tm-v71a',dc7300:'icom-ic-7300-dc',pg20:'kenwood-pg-20',gp9:'comet-gp-9',btv:'hustler-6btv',mx62:'diamond-mx-62m',mx2000:'diamond-mx-2000',tee:'generic-coax-tee-uhf',mk2:'icom-ic-7300mk2',dcmk2:'icom-ic-7300mk2-dc',x50:'diamond-x50n',x510:'diamond-x510n',rh770:'diamond-rh770',na771:'nagoya-na-771',arrow:'arrow-ii-146-437-10wbp',
 aBB:'adapter-bnc-f-bnc-f',aNP:'adapter-n-f-pl259',aNS:'adapter-n-m-so239',aPP:'adapter-pl259-pl259',aPB:'adapter-pl259-bnc-f',aSB:'adapter-sma-f-bnc-f',aSM:'adapter-sma-m-bnc-f',aSS:'adapter-so239-so239',aSN:'adapter-so239-bnc-m',jpp2:'generic-coax-rg58-pl259-pl259-1m',feed2:'generic-coax-rg213-pl259-pl259-10m',feed3:'generic-coax-rg213-pl259-pl259-10m',v2m:'generic-vertical-2m',v70:'generic-vertical-70cm',
 ic7610:'icom-ic-7610',ic9700:'icom-ic-9700',dc7610:'icom-ic-7610-dc',dc9700:'icom-ic-9700-dc',router:'generic-router-wifi',lan1:'generic-lan-cat5e-2m',lan2:'generic-lan-cat5e-2m',lan3:'generic-lan-cat5e-2m',
 ftm300:'yaesu-ftm-300dr',ic2730:'icom-ic-2730a',at778:'anytone-at-778uv',dcftm:'yaesu-ftm-300dr-dc',dc2730:'icom-ic-2730a-dc',dc778:'anytone-at-778uv-dc',
 ah705:'icom-ah-705',ahc:'icom-ah705-coax',atu:'generic-atu-auto',wire:'generic-endfed-wire'};
const KIND={adapter:'acc',coax_switch:'acc',transceiver:'radio',power_supply:'power',antenna:'ant',meter:'acc',multiplexer:'acc',router:'acc',tuner:'tun',cable:'cable',computer:'pc',interface:'ifc'};
// game values the catalog does not hold: the frequency on the radio's display, the SWR the antenna shows there, the shortest cable that reaches the mast
// game values the catalog does not hold: the frequency on the radio's display follows the band, the SWR an antenna shows on a band, the shortest cable that reaches the mast
const GAME={get mhz(){try{return BANDS[BAND()][0]}catch(e){return 14.074}},feedMin:10};
const BANDS={'80m':[3.573,'HF'],'40m':[7.074,'HF'],'30m':[10.136,'HF'],'20m':[14.074,'HF'],'15m':[21.074,'HF'],'10m':[28.074,'HF'],'6m':[50.313,'6m'],'2m':[144.174,'2m'],'70cm':[432.174,'70cm']},PREF=['20m','2m','70cm','40m','15m','10m','6m','30m','80m'];
// SWR a mounted antenna shows on each band (game values; real SWR depends on the installation). A band missing from the table means the antenna does not cover it.
const SWRT={'diamond-cp-vu8':{'80m':3.4,'40m':2.3,'20m':1.4,'15m':1.4,'10m':1.5,'6m':1.6,'2m':1.4,'70cm':1.5},'hustler-6btv':{'80m':1.9,'40m':1.5,'30m':1.5,'20m':1.4,'15m':1.6,'10m':1.7},'comet-gp-9':{'2m':1.3,'70cm':1.4},'generic-vertical-2m':{'2m':1.3},'generic-vertical-70cm':{'70cm':1.4},'diamond-x50n':{'2m':1.4,'70cm':1.5},'diamond-x510n':{'2m':1.3,'70cm':1.4},'diamond-rh770':{'2m':1.6,'70cm':1.7},'nagoya-na-771':{'2m':1.8,'70cm':1.9},'arrow-ii-146-437-10wbp':{'2m':1.3,'70cm':1.4},'generic-endfed-wire':{'80m':5.5,'40m':5.5,'30m':5.5,'20m':5.5,'15m':5.5,'10m':5.5}};
const radioBands=rk=>Object.keys(BANDS).filter(b=>IT[rk].d.bands.includes(BANDS[b][1])),antBands=ak=>Object.keys(BANDS).filter(b=>inBand(IT[ak].d,BANDS[b][0]));
const BAND=()=>bandOf(R1());
function bandOf(rk){if(!rk)return'20m';const rb=radioBands(rk);if(S.band&&rb.includes(S.band))return S.band;const ak=S.place.ant,cm=ak?rb.filter(b=>antBands(ak).includes(b)):[],l=cm.length?cm:rb;return PREF.find(b=>l.includes(b))||l[0]}
const swrOf=(ak,b)=>(SWRT[IT[ak].d.id]||{})[b||BAND()]||19.9;
const tunMax=tk=>IT[tk].d.rf.match_swr_max||3;
// a tuner in the line, cabled the right way round and tuned for this antenna on this band, brings the SWR to about 1.2
function swrSeen(ak,b){const raw=swrOf(ak,b);try{const T=rfEv().tun;if(T&&T.linked&&!T.rev&&S.tun&&S.tun.k===ak+'|'+(b||BAND())&&raw<=tunMax(T.tk))return 1.2}catch(e){}return raw}
// how a power key switches on and off, where the catalog says only "push" or "hold"
const RULE={'icom-ic-705':{off:'hold',hold_s:1},'yaesu-ft-891':{on:'hold',off:'hold',hold_s:1},'icom-ic-7300':{off:'hold',hold_s:2},'icom-ic-7300mk2':{off:'hold',hold_s:2},'kenwood-tm-v71a':{off:'hold',hold_s:1},'yaesu-ftm-300dr':{off:'hold',hold_s:1},'icom-ic-2730a':{off:'hold',hold_s:1},'anytone-at-778uv':{off:'hold',hold_s:1},'icom-ic-7610':{off:'hold',hold_s:2},'icom-ic-9700':{off:'hold',hold_s:2},'surecom-sw-102':{on:'hold',off:'hold',hold_s:2},'surecom-sw-102hf':{on:'hold',off:'hold',hold_s:2}};

for(const id in DEV){const d=DEV[id];if(d.type==='multiplexer'){d.gameNote=1;d.ports.forEach(p=>{if(p.conn==='uhf-m')p.conn='uhf-f'})}}// game simplification: pigtail plugs become SO-239 sockets
const IT={},CAB={},END={};
for(const k in REC){const d=DEV[REC[k]];IT[k]={k,d,kind:d.type==='adapter'&&d.cable?'adp':KIND[d.type]};
 if(d.type==='cable')CAB[k]=d.cable.ends.map((conn,j)=>{const e=k+'.'+j;END[e]={conn,cab:k,j,leg:(d.cable.legs||[]).find(l=>l.end===j)};return e})}
END.cord={conn:'schuko-m',cab:null};
const ofKind=k=>Object.keys(IT).filter(x=>IT[x].kind===k);
const RADIOS=ofKind('radio'),PSUS=ofKind('power'),METERS=ofKind('acc').filter(k=>IT[k].d.type==='meter'),MUXS=ofKind('acc').filter(k=>IT[k].d.type==='multiplexer'),COAX=Object.keys(REC).filter(k=>DEV[REC[k]].type==='cable'&&DEV[REC[k]].cable.kind==='coax'),USBS=Object.keys(REC).filter(k=>DEV[REC[k]].type==='cable'&&DEV[REC[k]].cable.kind==='usb');
const ROUTERS=ofKind('acc').filter(k=>IT[k].d.type==='router'),LANS=Object.keys(REC).filter(k=>DEV[REC[k]].type==='cable'&&DEV[REC[k]].cable.kind==='lan'),HRDL=CAT.hrd||[],TUNERS=ofKind('tun'),ANTS=ofKind('ant').filter(k=>!(IT[k].d.rf||{}).needs_tuner&&IT[k].d.ports[0].conn==='uhf-f');// ANTS: the start picker leaves out antennas that cannot work without a tuner
const mates=(a,b)=>!!CONN[a]&&CONN[a].mates===b;
const port=(d,id)=>d.ports.find(p=>p.id===id);
const ctl=d=>(d.controls||[]).find(c=>c.action==='power');
const rule=d=>({on:'push',off:'push',hold_s:1,...(RULE[d.id]||{})});
const dcPort=d=>d.ports.find(p=>p.sig==='dc'&&p.conn!=='gnd-post'&&p.face!=='internal');
const antPort=d=>d.ports.find(p=>p.sig==='rf'&&p.conn!=='wire-post'&&p.face!=='internal');
const short=d=>d.model.split(' DC power cable')[0];
const forR=d=>(d.model.match(/with ([^)]+)\)/)||[])[1]||(/supplied/.test(d.model)?short(d):'');
const isCoax=c=>IT[c].d.cable.kind==='coax';
// a radio's own DC cable comes out of its box with it (free bench only; mission 1 still teaches choosing the cable)
function SUP(rk){const c=cabFor(rk);return c&&/supplied/.test(IT[c].d.model)?c:null}
function SUPSET(){return RADIOS.map(SUP).filter(Boolean)}
// v45: devices the mission starts with on the bench (e.g. both radios in mission 12) also live in the drawer, so a burnt one taken off can be replaced
function startOwn(m){try{const st=m.start?m.start():{};return Object.values(st.place||{}).filter(k=>k&&IT[k])}catch(e){return[]}}
function shownItems(){const m=M();if(m.free)return m.items.filter(k=>!SUPSET().includes(k));const ex=startOwn(m).filter(k=>!m.items.includes(k));return ex.length?[...ex,...m.items]:m.items}
// the drawer is a cabinet: one labelled drawer per kind of part. A drawer the player opened or shut stays so (qsor-drw);
// otherwise it opens by itself when it holds a part the current step needs. DWL is what is on screen, so a change slides.
const TMR=[['Icom','Icom Incorporated (Japan)'],['AnyTone','Qixiang Electron Science & Technology Co., Ltd.'],['Anytone','Qixiang Electron Science & Technology Co., Ltd.'],['Powerpole','Anderson Power Products, Inc.'],['Ham Radio Deluxe','HRD Software, LLC']];
const tmMark=(txt,seen)=>{for(const [w] of TMR){const i=txt.indexOf(w);if(i<0||seen.has(w.toLowerCase()))continue;seen.add(w.toLowerCase());return esc(txt.slice(0,i+w.length))+'<sup class="tm">®</sup>'+esc(txt.slice(i+w.length))}return esc(txt)};
const DWK=[['radio',['radio']],['power',['power']],['ant',['ant']],['tun',['tun']],['pc',['pc','ifc']],['dccab',[]],['coax',[]],['cable',['cable']],['adp',['adp']],['misc',['acc']]];
const dwOf=k=>{const i=IT[k];if(i.kind==='acc'&&i.d.type==='router')return'pc';if(i.kind==='cable'){const ck=(i.d.cable||{}).kind;return ck==='dc'?'dccab':ck==='coax'?'coax':'cable'}return(DWK.find(([,ks])=>ks.includes(i.kind))||DWK[DWK.length-1])[0]};
let DW={},DWL={};try{DW=JSON.parse(localStorage.getItem('qsor-drw')||'{}')||{}}catch(e){}
if(!Object.keys(DW).length&&window.__qsorDrw)DW={...window.__qsorDrw};// set only by the regression tests (AUDIT/pw-open-drawers.js)
const dwOpen=(c,hint)=>c in DW?!!DW[c]:!!(DW['*']||hint);
function dwSync(){const ds=[...document.querySelectorAll('#drawer .drw')];if(ds[0])void ds[0].offsetHeight;
 ds.forEach(e=>{const c=e.dataset.dw,op=dwOpen(c,e.classList.contains('hint'));DWL[c]=op;e.classList.toggle('open',op);e.querySelector('.drw-h').setAttribute('aria-expanded',op);e.querySelector('.drw-b').inert=!op})}
function dwToggle(c){const e=document.querySelector(`#drawer .drw[data-dw="${c}"]`);if(!e)return;const op=!e.classList.contains('open');if(op)document.querySelectorAll('#drawer .drw').forEach(x=>{DW[x.dataset.dw]=false});DW[c]=op;try{localStorage.setItem('qsor-drw',JSON.stringify(DW))}catch(x){}dwSync()}
const FACES=['left','rear','right'],CAP_N={'dc-term':2};
const SHORTC={'uhf-m':'PL-259','uhf-f':'SO-239','bnc-m':'BNC','bnc-f':'BNC','n-m':'N','n-f':'N','dc-pp':'Powerpole','usb-a-m':'USB-A','usb-b-m':'USB-B','usb-c-m':'USB-C','usb-micro-m':'micro-USB','mdin6-m':'mini-DIN-6'};
const cabFor=rk=>{const cs=Object.keys(CAB).filter(c=>CAB[c].some(e=>!END[e].leg&&mates(END[e].conn,dcPort(IT[rk].d).conn))&&CAB[c].some(e=>END[e].leg));return cs.find(c=>forR(IT[c].d)===IT[rk].d.model)||cs[0]};// two radios can share a DC plug shape: prefer the cable supplied with this radio
const jumperFor=rk=>Object.keys(CAB).find(c=>isCoax(c)&&IT[c].d.cable.len_m<GAME.feedMin&&CAB[c].some(e=>mates(END[e].conn,antPort(IT[rk].d).conn)));
const inBand=(d,f)=>(d.rf.range_mhz||[]).some(([a,b])=>f>=a&&f<=b);
// mission 4: what the computer sees over USB, and how each radio takes CAT, PTT and audio (game logic over the catalog's usb and menu blocks)
const WSJ=DEV['wsjt-x'].software;
const RIGS=['Icom IC-705','Icom IC-7300','Icom IC-7610','Icom IC-9700','Yaesu FT-891','Yaesu FT-991'],HRDR='Ham Radio Deluxe';// WSJT-X's Rig list also holds Ham Radio Deluxe (Network Server localhost:7809)
const OWN={wsjtx:'WSJT-X',hrd:'HRD Rig Control',dm:'DM780',js:'JS8Call'};function rel(w){const h=S.pc.held;for(const k in h)if(h[k]===w)delete h[k]}// a serial port has one owner// a short slice of WSJT-X's Rig list
const DRV=[];for(const k in IT){const u=IT[k].d.usb;if(u&&!DRV.some(x=>x.n===u.driver))DRV.push({n:u.driver,chip:u.chip})}
const PCR=['ic705','ft891','ic7300','ic7610','mk2'];// radios the HF computer missions run with (the IC-9700 has USB data but no HF: the HF meter and antenna do not fit it)
const COM0={ic705:3,ft891:5,dgr:7,ic7300:8,ic7610:9,ic9700:10,mk2:11},BIG=['ft891','ic7300','ic7610','ic9700','mk2'];// BIG: radios that need the 25 A supply// the game gives each device fixed COM numbers; Windows numbers them as they appear
const ICL={baud:'civ_baud',key:(P,m,mn)=>mn.usb_send===m,txUsb:mn=>mn.data_mod==='USB'};// IC-7300/7610/9700: one CI-V port, USB SEND with DTR/RTS, DATA MOD must be USB
const LINK={'icom-ic-705':{key:(P,m,mn)=>mn.usb_send===`USB (${P.sid}) ${m}`,txUsb:mn=>/USB/.test(mn.data_mod)},
 'yaesu-ft-891':{baud:'cat_rate',key:(P,m,mn)=>P.sid==='std'&&mn.data_ptt===m,dataKey:mn=>mn.data_ptt==='DAKY',dataIn:mn=>mn.data_in==='REAR'},
 'icom-ic-7300':ICL,'icom-ic-7300mk2':ICL,'icom-ic-7610':ICL,'icom-ic-9700':ICL};
function lossDb(c){const cb=IT[c].d.cable,b=DEV[cb.base];if(!b)return null;const t=b.cable.loss_db_100m,f=GAME.mhz;let i=t.findIndex(r=>r[0]>=f);if(i<1)i=1;const[a,b2]=[t[i-1],t[i]],v=a[1]+(b2[1]-a[1])*(f-a[0])/(b2[0]-a[0]);return v*cb.len_m/100}

// ---- missions: drawer, open slots, how the bench starts, steps with a check and a hint ----
const DCI=['psu10','psu25','gzv','ic705','ft891','opc','ftdc','ppc'],DCU=[...DCI,'ic7300','dc7300','mk2','dcmk2','ic7610','dc7610'],DCN=[...DCI,'ic7300','mk2','dcmk2','v71a','dc7300','pg20','ic7610','ic9700','dc7610','dc9700','ftm300','ic2730','at778','dcftm','dc2730','dc778'];
const R1=()=>{const r=radios();return r.includes(S.act)?S.act:r[0]},R2H=()=>radios()[1];
const pickR=()=>PICK&&PICK.r&&RADIOS.includes(PICK.r)?[PICK.r]:RADIOS,pickA=()=>PICK&&PICK.a&&ANTS.includes(PICK.a)?[PICK.a]:ANTS;
// mission 2 and 3 start from the bench the player built in mission 1 (or the default bench)
function bench(nu){const s=SAVE.m1;let r=PICK&&PICK.r&&(!nu||PCR.includes(PICK.r))?PICK.r:'ic705',p=['ic7300','mk2','ic7610','ic9700','ftm300','ic2730'].includes(r)?'psu25':'psu10';if(WON.m1&&s&&s.place){const rr=RADIOS.find(k=>Object.values(s.place).includes(k));if(rr&&(!nu||PCR.includes(rr)))r=rr;if(s.place.pw)p=s.place.pw}
 const c=cabFor(r),att={cord:'wall'};CAB[c].forEach(e=>{const n=END[e];if(!n.leg)att[e]=r+'.'+dcPort(IT[r].d).id;else att[e]=p+'.'+IT[p].d.ports.find(q=>q.dir==='out'&&q.pol===n.leg.pol&&mates(n.conn,q.conn)).id});
 return{place:{r1:r,pw:p},out:{[c]:true},att,on:{[p]:true,[r]:true}}}
const A2=()=>S.meta.a,B2=()=>S.meta.b;
const ADPK=Object.keys(IT).filter(k=>IT[k].kind==='adp');// every coax mission gets the adapter drawer (v43)
const MISSIONS=[
 {id:'m1',items:DCN,open:['r1','pw'],
  steps:[{ok:E=>!!E.pk,h:()=>({slot:'pw',items:PSUS})},{ok:()=>!!R1(),h:()=>({slot:'r1',items:pickR()})},{ok:E=>E.mains,h:()=>({cord:1})},
   {ok:E=>!!R1()&&E.R[R1()].fed,h:()=>feedHint(R1())},{ok:E=>E.live,h:()=>({act:'psuSw'})},{ok:()=>!!R1()&&!!S.on[R1()],h:()=>({act:'pwr:'+R1(),view:'front'})}],
  winO:E=>{const r=R1(),d=IT[r].d,P=E.P.output;return{r:d.model,a:nf(E.load),tx:d.power_in.tx_a_max,p:P.a_cont}}},
 {id:'m2',items:DCN,open:['r1','r2','pw'],ptt:1,
  start:()=>{const b=bench();b.meta={a:b.place.r1,b:RADIOS.find(k=>k!==b.place.r1)};return b},
  steps:[{ok:()=>!!slotOf(B2()),h:()=>({slot:freeR(),items:[B2()]})},{ok:E=>E.R[B2()].fed,h:E=>needOn(B2(),E)},{ok:()=>!!S.on[B2()],h:E=>needOn(B2(),E)},
   {ok:()=>!!S.flags['tx_'+B2()],h:E=>needOn(B2(),E)||{act:'tx:'+B2(),view:'front'}},{ok:()=>!!S.flags['tx_'+A2()],h:E=>needOn(A2(),E)||{act:'tx:'+A2(),view:'front'}},
   {ok:()=>!!S.flags.both,h:E=>needOn(A2(),E)||needOn(B2(),E)||{act:S.tx[B2()]?'tx:'+A2():'tx:'+B2(),view:'front'}}],
  winO:E=>{const a=IT[A2()].d,b=IT[B2()].d,P=E.P.output,t=a.power_in.tx_a_max+b.power_in.tx_a_max;return{a:a.model,b:b.model,ta:nf(a.power_in.tx_a_max),tb:nf(b.power_in.tx_a_max),t:nf(t),c:P.a_cont,p:P.a_peak,v:t<=P.a_cont?'ok':'peak'}}},
 {id:'m3',band:1,items:[...DCN,'cpvu8','gp9','btv','sw102','sw102hf','jpp','jpp2','jbp','feed','wire','atu','ah705','ahc',...ADPK],open:['r1','pw','ant','acc','tun'],ptt:1,
  start:bench,
  steps:[{ok:()=>!!S.place.ant,h:()=>({slot:'ant',items:pickA()})},{ok:E=>E.rf.feedAt,h:()=>({items:COAX,socks:[S.place.ant+'.feed'],view:'front'})},
   {ok:()=>!!S.place.acc,h:()=>({slot:'acc',items:METERS})},
   {ok:E=>E.rf.r2m,h:E=>({items:COAX,socks:[E.rf.ra,E.rf.mt],view:'sock'})},{ok:E=>E.rf.m2a,h:E=>({socks:[E.rf.ma,E.rf.af]})},
   {ok:()=>!!S.on[S.place.acc],h:()=>({act:'pwr:'+S.place.acc})},{ok:()=>!!S.flags.swr,h:E=>needOn(R1(),E)||{act:'tx:'+R1(),view:'front'}}],
  winO:E=>{const r=IT[R1()].d;return{r:r.model,w:r.tx_power_max_w,s:nf(swrSeen(S.place.ant)),f:nf(GAME.mhz),m:IT[S.place.acc].d.model}}},
 {id:'m4',items:[...DCU,'cpvu8','sw102','sw102hf','jpp','jbp','feed','pc','dgr','umb','umc','ub','uc','dr891',...ADPK],open:['r1','pw','ant','acc','pc','ifc'],
  start:m4start,
  steps:[{ok:()=>!!S.place.pc,h:()=>({slot:'pc',items:ofKind('pc')})},{ok:E=>!!E.pc&&E.pc.seen.includes(R1()),h:E=>!R1()?nR(E):{items:USBS,view:'sock'}},
   {ok:E=>!!E.pc&&E.pc.ports.some(p=>p.dk===R1()),h:()=>({pc:'dev',pcEl:'drv'})},
   {ok:E=>S.pc.cat==='ok'&&!!E.pc&&E.pc.cat,h:E=>nR(E)||{pc:'wsjt',pcEl:'cat'}},{ok:E=>!!E.pc&&E.pc.rx,h:E=>nR(E)||{pc:'wsjt',pcEl:'ain'}},
   {ok:()=>!!S.flags.tune,h:E=>nR(E)||{pc:'wsjt',pcEl:'tune'}}],
  winO:E=>{const r=IT[R1()].d,pc=S.pc,P=E.pc;return{r:r.model,p:pc.port,b:pc.baud,t:pc.ptt+(pc.ptt==='RTS'||pc.ptt==='DTR'?' · '+pc.pport:''),o:audName(pc.aout,'out'),w:r.tx_power_max_w}}},
 {id:'m5',hrd:1,items:[...DCU,'cpvu8','sw102','sw102hf','jpp','jbp','feed','pc','dgr','umb','umc','ub','uc','dr891',...ADPK],open:['r1','pw','ant','acc','pc','ifc'],
  start:m5start,
  steps:[{ok:E=>!!E.pc&&E.pc.hrdUp,h:()=>({pc:'prg'})},{ok:E=>S.pc.cat==='ok'&&S.pc.rig===HRDR&&!!E.pc&&E.pc.hrdUp,h:()=>({pc:'wsjt',pcEl:'rig'})},
   {ok:E=>S.pc.dmok==='ok'&&S.pc.dm==='hrd'&&!!E.pc&&E.pc.hrdUp,h:()=>({pc:'prg'})},{ok:E=>S.pc.jsok==='ok'&&S.pc.js==='hrd'&&!!E.pc&&E.pc.hrdUp,h:()=>({pc:'prg'})},
   {ok:()=>!!S.flags.tuneH,h:E=>nR(E)||{pc:'wsjt',pcEl:'tune'}}],
  winO:E=>{const r=IT[R1()].d;return{r:r.model,p:S.pc.hrd.port,w:r.tx_power_max_w}}},
 {id:'m6',log:1,items:[...DCU,'cpvu8','sw102','sw102hf','jpp','jbp','feed','pc','dgr','umb','umc','ub','uc','dr891',...ADPK],open:['r1','pw','ant','acc','pc','ifc'],
  start:m6start,
  steps:[{ok:E=>lgOk('wsjtx')&&lgOk('js8'),h:()=>({})},{ok:E=>lgOk('dm')&&lgOk('sdrc'),h:()=>({})},{ok:()=>!!S.log.tested.up&&lgEv().upOk,h:()=>({})}],
  winO:E=>({})},
 {id:'m7',mux:1,band:1,ptt:1,items:['cpvu8','mx62','mx2000','jpp','jpp2','feed',...ADPK],open:['r1','r2','pw','ant','acc'],
  start:m7start,
  steps:[{ok:()=>!!S.place.ant,h:()=>({slot:'ant',items:['cpvu8']})},{ok:()=>!!S.place.acc,h:()=>({slot:'acc',items:MUXS})},
   {ok:E=>!!E.mx&&E.mx.feed,h:E=>({items:COAX,socks:[S.place.acc+'.ant',S.place.ant+'.feed'],view:'front'})},
   {ok:E=>mxLinked(E,R2H()),h:E=>({items:COAX,socks:mxSocks(R2H()),view:'sock'})},{ok:E=>mxLinked(E,R1()),h:E=>({items:COAX,socks:mxSocks(R1()),view:'sock'})},
   {ok:()=>!!S.flags['mx_'+R1()],h:()=>({act:'tx:'+R1(),view:'front'})},{ok:()=>!!S.flags['mx_'+R2H()+'_2m'],h:()=>({})},{ok:()=>!!S.flags['mx_'+R2H()+'_70cm'],h:()=>({})}],
  winO:E=>({a:IT[R1()].d.model,b:IT[R2H()].d.model,m:IT[S.place.acc].d.model,t:IT[S.place.acc].d.model})},
 {id:'m8',net:1,items:[...DCN,'router','lan1','lan2','lan3','pc'],open:['r1','pw','acc','pc'],
  start:m8start,
  steps:[{ok:E=>!!E.net,h:()=>({slot:'acc',items:ROUTERS})},
   {ok:E=>!!E.net&&!!E.net.dev[S.place.pc]&&!!E.net.dev[S.place.pc].via,h:()=>({items:LANS,pc:'net',view:'sock'})},
   {ok:E=>!!E.net&&!!R1()&&!!E.net.dev[R1()]&&!!E.net.dev[R1()].via,h:()=>({items:LANS,pc:'net',view:'sock'})},
   {ok:E=>!!E.net&&!!E.net.nr&&!!S.net.nc[E.net.nr],h:()=>({pc:'net'})},
   {ok:E=>!!E.net&&E.net.hrdUp,h:()=>({pc:'net'})},
   {ok:E=>!!E.net&&E.net.srvUp,h:()=>({pc:'net'})},
   {ok:()=>!!S.flags.remote,h:()=>({pc:'net'})}],
  winO:E=>({r:rFull(E.net.nr),v:E.net.dev[E.net.nr].via,ip:S.net.hrd.ip,p:S.net.hrd.port})},
 {id:'m9',band:1,ptt:1,items:['wire','atu','ah705','jpp','jpp2','jbp','ahc','feed',...ADPK],open:['r1','pw','ant','tun'],
  start:m9start,
  steps:[{ok:()=>S.place.ant==='wire',h:()=>({slot:'ant',items:['wire']})},{ok:()=>!!S.place.tun,h:()=>({slot:'tun',items:TUNERS})},
   {ok:E=>!!E.rf.tun&&!!E.rf.af&&E.rf.tun.ant===E.rf.af,h:E=>({items:COAX,socks:[S.place.ant+'.feed',S.place.tun+'.ant'],view:'front'})},
   {ok:E=>!!E.rf.tun&&!!E.rf.ra&&E.rf.tun.trx===E.rf.ra,h:E=>({items:COAX,socks:[E.rf.ra,S.place.tun+'.trx'],view:'sock'})},
   {ok:()=>!!S.flags.heardBad,h:()=>({})},{ok:()=>!!S.flags.tuned,h:E=>needOn(R1(),E)||{act:'atu:'+S.place.tun}},
   {ok:()=>!!S.flags.heardClear,h:()=>({})},{ok:()=>!!S.flags.tunTx,h:E=>needOn(R1(),E)||{act:'tx:'+R1(),view:'front'}}],
  winO:E=>({r:rName(R1()),a:IT.wire.d.model,t:itemName(S.place.tun),b:BAND(),s:nf(swrOf('wire'))})},
 {id:'m10',dx:1,band:1,ptt:1,items:['cpvu8','btv','gp9','mx62','mx2000','jbp','feed','feed2',...ADPK],open:['r1','pw','ant','ant2','acc'],
  start:m10start,
  steps:[{ok:()=>!!S.place.ant,h:()=>({slot:'ant',items:['cpvu8','btv']})},{ok:()=>!!S.place.ant2,h:()=>({slot:'ant2',items:['gp9','cpvu8']})},{ok:()=>!!S.place.acc,h:()=>({slot:'acc',items:MUXS})},
   {ok:E=>!!E.dx&&E.dx.com,h:E=>({items:['jbp'],socks:[E.dx?E.dx.rk&&E.dx.rk+'.'+antPort(IT[E.dx.rk].d).id:'',S.place.acc+'.ant']})},
   {ok:E=>dxOk(E,14.1,'20m'),h:()=>({items:['feed','feed2'],socks:dxSocks(14.1,S.place.ant)})},{ok:E=>dxOk(E,145,'2m'),h:()=>({items:['feed','feed2'],socks:dxSocks(145,S.place.ant2)})},
   {ok:()=>!!S.flags.dxHF,h:E=>needOn(R1(),E)||{act:'tx:'+R1(),view:'front'}},{ok:()=>!!S.flags.dxVHF,h:()=>({})}],
  winO:E=>{const X=E.dx,p=n=>X&&X.on[(mxPass(X.mk,n)[0]||{}).id];return{r:rName(R1()),m:IT[S.place.acc].d.model,a:IT[p(14.1)||S.place.ant].d.model,b:IT[p(145)||S.place.ant2].d.model}}},
 {id:'m11',dx:1,band:1,ptt:1,items:['btv','cpvu8','v2m','v70','gp9','mx62','mx2000','jbp','feed','feed2','feed3',...ADPK],open:['r1','pw','ant','ant2','ant3','acc'],
  start:m10start,
  steps:[{ok:()=>!!S.place.ant&&!!S.place.ant2&&!!S.place.ant3,h:()=>{const k=['ant','ant2','ant3'].find(z=>!S.place[z]);return{slot:k,items:{ant:['btv','cpvu8'],ant2:['v2m','gp9'],ant3:['v70','gp9']}[k]}}},
   {ok:()=>!!S.place.acc&&IT[S.place.acc].d.ports.length>=4,h:()=>({slot:'acc',items:['mx2000']})},
   {ok:E=>!!E.dx&&E.dx.com,h:E=>({items:['jbp'],socks:[E.dx?E.dx.rk&&E.dx.rk+'.'+antPort(IT[E.dx.rk].d).id:'',S.place.acc+'.ant']})},
   {ok:E=>dxOk(E,14.1,'20m'),h:()=>({items:['feed','feed2','feed3'],socks:dxSocks(14.1,S.place.ant)})},{ok:E=>dxOk(E,145,'2m'),h:()=>({items:['feed','feed2','feed3'],socks:dxSocks(145,S.place.ant2)})},{ok:E=>dxOk(E,433,'70cm'),h:()=>({items:['feed','feed2','feed3'],socks:dxSocks(433,S.place.ant3)})},
   {ok:()=>!!S.flags.dxHF,h:E=>needOn(R1(),E)||{act:'tx:'+R1(),view:'front'}},{ok:()=>!!S.flags.dxVHF,h:()=>({})},{ok:()=>!!S.flags.dxUHF,h:()=>({})}],
  winO:E=>{const X=E.dx,p=n=>X&&X.on[(mxPass(X.mk,n)[0]||{}).id];return{r:rName(R1()),m:IT[S.place.acc].d.model,a:IT[p(14.1)||S.place.ant].d.model,b:IT[p(145)||S.place.ant2].d.model,c:IT[p(433)||S.place.ant3].d.model}}},
 {id:'m12',sh:1,band:1,ptt:1,items:['cpvu8','btv','cx','tee','jbp','jpp2','feed',...ADPK],open:['r1','r2','pw','ant','acc'],
  start:m12start,
  steps:[{ok:()=>!!S.place.ant,h:()=>({slot:'ant',items:['cpvu8','btv']})},{ok:()=>!!S.place.acc&&IT[S.place.acc].d.type==='coax_switch',h:()=>({slot:'acc',items:['cx']})},
   {ok:E=>!!E.rf.sw&&!!E.rf.sw.by.ic705,h:E=>({items:['jbp'],socks:['ic705.'+antPort(IT.ic705.d).id,S.place.acc+'.p1']})},{ok:E=>!!E.rf.sw&&!!E.rf.sw.by.ic7300,h:E=>({items:['jpp2'],socks:['ic7300.'+antPort(IT.ic7300.d).id,S.place.acc+'.p2']})},
   {ok:E=>!!E.rf.sw&&E.rf.sw.ant,h:E=>({items:['feed'],socks:[S.place.ant&&S.place.ant+'.feed',S.place.acc+'.com']})},
   {ok:()=>!!S.flags.tx_ic705,h:()=>({act:'swsel'})},{ok:()=>!!S.flags.tx_ic7300,h:()=>({act:'swsel'})}],
  winO:E=>({a:IT.ic705.d.model,b:IT.ic7300.d.model,m:IT[S.place.acc].d.model,n:IT[S.place.ant].d.model})},
 {id:'sb',free:1,hrd:1,band:1,ptt:1,items:Object.keys(IT),get open(){let a={},p={};try{a=S.add||{};p=S.place||{}}catch(e){}return['r1',...(a.r2||p.r2?['r2']:[]),'pw','ant',...(a.ant2||p.ant2?['ant2']:[]),...(a.ant3||p.ant3?['ant3']:[]),'acc','pc','ifc','tun']},
  start:()=>({}),
  steps:[{ok:()=>!!R1()&&!!S.on[R1()],h:()=>({})},{ok:E=>E.rf.ok,h:()=>({})},{ok:E=>S.pc.cat==='ok'&&!!E.pc&&E.pc.cat,h:()=>({})},{ok:E=>!!E.pc&&E.pc.rx,h:()=>({})},{ok:()=>!!S.flags.tune,h:()=>({})},{ok:()=>!!S.flags.swr,h:()=>({})}],
  winO:E=>({})},
 {id:'gun',daily:1,items:[...DCU,'cpvu8','sw102','sw102hf','jpp','jbp','feed','pc','dgr','umb','umc','ub','uc','dr891',...ADPK],open:['r1','pw','ant','acc','pc','ifc'],
  start:()=>gunStart(),
  steps:[{ok:()=>!!R1()&&!!S.on[R1()],h:()=>({})},{ok:E=>S.pc.cat==='ok'&&!!E.pc&&E.pc.cat,h:()=>({})},{ok:E=>!!E.pc&&E.pc.rx,h:()=>({})},{ok:()=>!!S.flags.swr,h:()=>({})}],
  winO:E=>{const r=IT[R1()].d,m=S.meta;return{n:m.f.length,mv:m.mv||0,tm:fmtT((m.t1||Date.now())-(m.t0||Date.now())),r:r.model,w:r.tx_power_max_w,s:nf(swrOf('cpvu8')),no:dayNo(m.day)}}}];
// mission 7: HF radio and a 2 m / 70 cm radio, both powered, one antenna; the player builds the shared antenna path
function m7start(){const r='ic7300',q='v71a',p='psu25',b={place:{r1:r,r2:q,pw:p},out:{},att:{cord:'wall'},on:{[p]:true,[r]:true,[q]:true},meta:{}};
 for(const x of[r,q]){const c=cabFor(x);b.out[c]=true;CAB[c].forEach(e=>{const n=END[e];b.att[e]=n.leg?p+'.'+IT[p].d.ports.find(z=>z.dir==='out'&&z.pol===n.leg.pol&&mates(n.conn,z.conn)).id:x+'.'+dcPort(IT[x].d).id})}return b}
// which splitter port passes a radio's band
const mxPass=(mk,f)=>IT[mk].d.ports.filter(p=>p.id!=='ant'&&p.range_mhz.some(([a,b])=>f>=a&&f<=b));
const mxLinked=(E,rk)=>!!rk&&!!E.mx&&!!E.mx.R[rk]&&!!E.mx.R[rk].port;
const mxSocks=rk=>{const mk=S.place.acc;if(!mk||!rk)return[];const ps=mxPass(mk,BANDS[bandOf(rk)][0]);return[rk+'.'+antPort(IT[rk].d).id,mk+'.'+(ps[0]||IT[mk].d.ports[1]).id]};
function mxEv(){const mk=S.place.acc;if(!mk||IT[mk].d.type!=='multiplexer')return null;const ak=S.place.ant,Lk={};
 for(const c in CAB)if(S.out[c]&&isCoax(c)){const[a,b]=CAB[c].map(e=>S.att[e]);if(a&&b){Lk[a]=b;Lk[b]=a}}
 const af=ak&&ak+'.feed',R={};for(const rk of radios()){const t=Lk[rk+'.'+antPort(IT[rk].d).id];R[rk]={port:t&&t.startsWith(mk+'.')&&t!==mk+'.ant'?t.slice(mk.length+1):null}}
 return{mk,ak,feed:!!af&&Lk[mk+'.ant']===af,R}}
// mission 10: the radio sits on the common ANT socket, each antenna on the socket that passes its band
function dxEv(){const mk=S.place.acc;if(!M().dx||!mk||IT[mk].d.type!=='multiplexer')return null;const rk=R1(),Lk={};
 for(const c in CAB)if(S.out[c]&&isCoax(c)){const[a,b]=CAB[c].map(e=>S.att[e]);if(a&&b){Lk[a]=b;Lk[b]=a}}
 const ra=rk&&rk+'.'+antPort(IT[rk].d).id,on={};
 for(const p of IT[mk].d.ports){if(p.id==='ant')continue;const t=Lk[mk+'.'+p.id];for(const sk of['ant','ant2','ant3']){const a=S.place[sk];if(a&&t===a+'.feed')on[p.id]=a}}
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
 S.flags[f<60?'dxHF':'dxVHF']=true;if(f>=300)S.flags.dxUHF=true;
 say('dxOk',{...o,m:md.model,p:pn,b,s:nf(sw),a:IT[ak].d.model},'ok')}
function mxTx(rk,o,E){const X=E.mx,d=IT[rk].d;if(S.tx[rk]){S.tx[rk]=false;return say('rx',o)}
 if(!X||!X.feed)return say('mxNoAnt',o,'bad');const pid=X.R[rk].port;if(!pid)return say('mxNoPort',o,'bad');
 const b=bandOf(rk),f=BANDS[b][0],md=IT[X.mk].d,pd=port(md,pid),pn=pid.toUpperCase(),r=pd.range_mhz[0];
 if(!pd.range_mhz.some(([a,c])=>f>=a&&f<=c))return say('mxBlock',{...o,p:pn,b,f:nf(f),m:md.model,lo:nf(r[0]),hi:nf(r[1]),tip:t()[new Set(radioBands(rk).map(x=>(mxPass(X.mk,BANDS[x][0])[0]||{}).id)).size>1?'tip3':'tip2']},'bad');
 if(d.tx_power_max_w>(pd.max_w||999))return say('mxHot',{...o,p:pn,w:pd.max_w},'bad');
 const sw=swrOf(X.ak,b);if(sw>3)return say('swrBad',{...o,m:md.model,s:nf(sw),a:IT[X.ak].d.model,b},'bad');
 S.tx[rk]=true;const E2=ev();if(E2.load>E2.P.output.a_peak)return;
 S.flags['mx_'+rk]=true;S.flags['mx_'+rk+'_'+b]=true;
 say('mxOk',{...o,m:md.model,p:pn,b,s:nf(sw),il:nf((md.rf.insertion_loss_db||{})[pid]||0)},'ok')}
// mission 4 starts from the mission 3 station, or a default one: bench + vertical + HF meter + jumper + feed line
function m4start(){const s=SAVE.m3;if(WON.m3&&okS(s)&&s.place.r1&&IT[s.place.r1]&&IT[s.place.r1].d.usb&&s.place.ant==='cpvu8'){const c=JSON.parse(JSON.stringify(s));return{place:c.place,out:c.out,att:c.att,on:c.on,meta:{}}}
 const b=bench(1),r=b.place.r1,j=jumperFor(r),ap=antPort(IT[r].d),je=CAB[j],ri=je.findIndex(e=>mates(END[e].conn,ap.conn));
 Object.assign(b.place,{ant:'cpvu8',acc:'sw102hf'});b.on.sw102hf=true;b.out[j]=true;b.out.feed=true;
 b.att[je[ri]]=r+'.'+ap.id;b.att[je[1-ri]]='sw102hf.tx';b.att[CAB.feed[0]]='sw102hf.ant';b.att[CAB.feed[1]]='cpvu8.feed';b.meta={};return b}
// mission 5 starts from a working station: the radio, WSJT-X already holding the radio's port, DM780 pointed at the same port
function m5start(){const rk=(SAVE.m4&&SAVE.m4.place&&SAVE.m4.place.r1)||'ic705',b=gunBench(rk);b.pc.tab='prg';b.pc.cat='ok';b.pc.held={[b.pc.port]:'wsjtx'};b.pc.dm=b.pc.port;b.meta={};return b}
const lgOk=k=>S.log.tested[k]===1&&lgEv().cp[k]===1;
// mission 6 starts messy on purpose: two paths for WSJT-X and JS8Call, DM780 not logging, two uploaders for LoTW and QRZ
function m6start(){const b=gunBench('ic705');b.meta={};b.log={src:{wsjtx:['gt','hrd'],js8:['gt','hrd'],dm:[],sdrc:['hrd']},fwd:true,up:{lotw:['hrd','gt'],qrz:['hrd','gt','sdrc'],eqsl:[],club:['gt']},tested:{}};return b}
const nR=E=>!R1()?{slot:'r1',items:RADIOS}:needOn(R1(),E);
const isPC=()=>M().open.includes('pc');
// ---- daily "find the fault": a working station from mission 4, the day's seed breaks it in four places ----
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dayNo=ds=>Math.round((Date.UTC(+ds.slice(0,4),+ds.slice(5,7)-1,+ds.slice(8,10))-Date.UTC(2026,11,1))/864e5)+1;
function rng(seed){let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return(h>>>0)/4294967296}}
const leadTo=(pw,n,same)=>pw+'.'+IT[pw].d.ports.find(q=>q.dir==='out'&&q.pol&&(same?q.pol===n.leg.pol:q.pol!==n.leg.pol)&&mates(n.conn,q.conn)).id;
function menuOk(rk){const m=(IT[rk].d.menu||[]).find(x=>x.id==='data_mod');return m&&m.default!=='USB'&&(LINK[IT[rk].d.id]||{}).txUsb?{[rk]:{data_mod:'USB'}}:{}}// a working bench has the radio's data input on USB
function gunBench(rk){const ft=!IT[rk].d.usb.audio,pw=BIG.includes(rk)?'psu25':'psu10',c=cabFor(rk),j=jumperFor(rk),ap=antPort(IT[rk].d),je=CAB[j],ri=je.findIndex(e=>mates(END[e].conn,ap.conn)),u=port(IT[rk].d,'usb').conn==='usb-micro'?'umb':'ub';
 const b={place:{r1:rk,pw,ant:'cpvu8',acc:'sw102hf',pc:'pc'},out:{[c]:true,[j]:true,feed:true,[u]:true},att:{cord:'wall'},on:{[pw]:true,[rk]:true,sw102hf:true},menu:menuOk(rk),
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
 small:{g:'pw',r:rk=>BIG.includes(rk),a:b=>{b.place.pw='psu10';delete b.on.psu25;b.on.psu10=true;for(const e in b.att)b.att[e]=b.att[e].replace(/^psu25\./,'psu10.')},x:(E,rk)=>!!E.pk&&IT[E.pk].d.output.a_peak>=IT[rk].d.power_in.tx_a_max},
 dc:{g:'pw',a:(b,rk)=>{delete b.att[CAB[cabFor(rk)].find(e=>!END[e].leg)]},x:(E,rk)=>E.R[rk].plug},
 feed:{g:'ant',a:b=>{delete b.att[CAB.feed[1]]},x:E=>E.rf.ok},
 mrev:{g:'ant',a:(b,rk)=>{const k=CAB[jumperFor(rk)].find(e=>b.att[e]==='sw102hf.tx');b.att[k]='sw102hf.ant';b.att[CAB.feed[0]]='sw102hf.tx'},x:E=>E.rf.thru},
 mvu:{g:'ant',a:b=>{b.place.acc='sw102';for(const e in b.att)b.att[e]=b.att[e].replace(/^sw102hf\./,'sw102.');delete b.on.sw102hf;b.on.sw102=true},x:E=>!!E.rf.mk&&inBand(IT[E.rf.mk].d,GAME.mhz)},
 moff:{g:'ant',a:b=>{b.on.sw102hf=false},x:E=>!!E.rf.mk&&!!S.on[E.rf.mk]},
 chg:{g:'pc',k:'usb',r:rk=>rk==='ic705',a:b=>{b.out.umb=false;b.out.umc=true;CAB.umb.forEach((e,i)=>{b.att[CAB.umc[i]]=b.att[e];delete b.att[e]})},x:(E,rk)=>!!PC_(E).seen&&E.pc.seen.includes(rk)},
 drv:{g:'pc',k:'usb',a:b=>{b.pc.drv=[]},x:(E,rk)=>!!PC_(E).ports&&E.pc.ports.some(p=>p.dk===rk)},
 port:{g:'pc',k:'cat',a:b=>{b.pc.port='COM'+(+b.pc.port.slice(3)+1)},x:E=>!!PC_(E).cat},
 rig:{g:'pc',k:'cat',a:(b,rk)=>{b.pc.rig=rk==='ft891'?'Yaesu FT-991':RIGS.find(x=>x.startsWith('Icom')&&x!==rFull(rk))},x:E=>!!PC_(E).cat},
 baud:{g:'pc',k:'cat',r:rk=>!!(LINK[REC[rk]]||{}).baud,a:(b,rk)=>{b.menu[rk]={...b.menu[rk],[LINK[REC[rk]].baud]:'9600'}},x:E=>!!PC_(E).cat},
 ain:{g:'pc',k:'rx',a:b=>{b.pc.ain='rtk'},x:E=>!!PC_(E).rx},
 jack:{g:'pc',k:'rx',r:rk=>rk==='ft891',a:b=>{b.att[CAB.dr891[0]]='dgr.cat'},x:E=>!!PC_(E).dlink},
 aout:{g:'pc',k:'tx',a:b=>{b.pc.aout='rtk'},x:E=>!!PC_(E).txAud},
 dmod:{g:'pc',k:'tx',r:rk=>!!(LINK[REC[rk]]||{}).txUsb,a:(b,rk)=>{b.menu[rk]={...b.menu[rk],data_mod:'MIC'}},x:E=>!!PC_(E).txAud},
 din:{g:'pc',k:'tx',r:rk=>rk==='ft891',a:b=>{b.menu.ft891={...b.menu.ft891,data_in:'MIC'}},x:E=>!!PC_(E).txAud},
 ptt:{g:'pc',k:'ptt',a:(b,rk)=>{b.pc.ptt='RTS';b.pc.pport='COM'+COM0[rk]},x:E=>!!PC_(E).key}};
const GICON={pw:'⚡',ant:'📡',pc:'💻'};
function gunStart(){const day=today(),rnd=rng('qsoready-'+day),pick=a=>a[Math.floor(rnd()*a.length)],rk=PCR[Math.floor(rnd()*4)],b=gunBench(rk),f=[];
 const pool=g=>Object.keys(FAULTS).filter(id=>FAULTS[id].g===g&&(!FAULTS[id].r||FAULTS[id].r(rk))&&!f.some(x=>FAULTS[x].k&&FAULTS[x].k===FAULTS[id].k)&&!f.includes(id));
 for(const g of['pw','ant','pc','pc'])f.push(pick(pool(g)));
 f.forEach(id=>FAULTS[id].a(b,rk));
 if(['mains','rev','dc'].some(id=>f.includes(id)))b.on[rk]=false;
 b.meta={day,f,fx:[],mv:0};b.msg={k:'gunIntro',o:{n:f.length},kind:''};return b}
const fmtT=ms=>{const s=Math.max(0,Math.round(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function tick(){if(M().daily&&!S.won){S.meta.mv=(S.meta.mv||0)+1;if(!S.meta.t0)S.meta.t0=Date.now()}}
const M=()=>MISSIONS.find(m=>m.id===CUR);
const steps=()=>M().steps;
const curStep=E=>steps().findIndex(s=>!s.ok(E));

const T={tr:{tap:'Dokunarak da olur: önce parça, sonra yer.',vBoth:'Hepsi',vFront:'Ön',vSock:'Soketler',vhb:'Ön yüz üstte, arka yüz hemen altında. Seçtiğin parça yerinde kalır.',ck:{coax:'Koaks',usb:'USB',audio:'Ses',lan:'LAN',dc:'DC'},chan:'Kablo kanalı',vhs:'Bir sokete dokun: adı ve tipi yazar.',dr:'Çekmece',tasks:'Adımlar',reset:'Görevi baştan başlat',next:'Sonraki görev →',src:'Kullanılan değerler',dh:'Uyarı',onDesk:'masada',inTray:'tepside',
 soon:'yakında',radio:'telsiz',
 slot:{radio:'Telsiz yeri',power:'Güç rafı',ant:'Anten yeri',acc:'Aksesuar yeri',pc:'Bilgisayar yeri',ifc:'Arayüz yeri',tun:'Tuner yeri'},
 itemTun:'{lo}–{hi} MHz, en çok {w} W. TRX {a}, ANT {b}. {m}:1 eşleşmeye kadar tune eder; DC ve kontrol kablosu oyunda yok sayılır.',rowTunV:'{lo}–{hi} MHz, en çok {w} W, oyunda {m}:1 eşleşmeye kadar',rowTunG:'Tuner (oyun kuralı)',rowTunGV:'Tuner hatta şeffaftır: telsiz → tuner TRX, tuner ANT → anten (arada metre olabilir). TUNE tuşu, açık telsizle o anki antene ve banda ayar yapar; bant değişince yeniden tune gerekir. Ayarlıyken SWR ≈ 1,2. Dinleme sesi SWR\'ye bağlıdır (cızırtı → net ses/FT8): ses oyun için çizilmiş bir örnektir.',pcN:'Bilgisayar',pcName:'Dizüstü bilgisayar · Windows',
 itemPC:'Windows · {n} USB-A · WSJT-X kurulu.',itemIfc:'USB ses kartı ve seri port, tek USB-C ile. PTT: {p}. Jaklar: {j}.',usbYes:' USB: CAT ve ses kartı.',usbNo:' USB: CAT; ses kartı yok.',
 usbName:'USB kablo · {x} ↔ {y}',chgName:'USB şarj kablosu · {x} ↔ {y}',itemUsb:'Veri ve güç · {m} m.',itemChg:'Yalnız şarj: veri hattı yok · {m} m.',chgS:'şarj',audName:'Ses/PTT kablosu · {b} {m}',itemAud:'{x} ↔ {y}: Digirig AUDIO ↔ FT-891 RTTY/DATA; ses giriş-çıkış ve PTT.',next2:'sonraki görev',closed:'bu görevde kapalı',
 face:{front:'Ön',rear:'Arka',left:'Sol yan',right:'Sağ yan',top:'Üst',bottom:'Alt'},
 psu:'Güç kaynağı',plugOf:'{r} fişi',lead:{'+':'+ kırmızı','-':'− siyah'},mainsPlug:'Şebeke fişi',term:'terminal',
 itemPsuR:'{v} V (düğmeyle {lo}–{hi} V) · {a} A en çok, {p} A tepe. Şalter, analog gösterge; {a} A\'lik + − vidalı terminal ARKADA.',add:{r:'Telsiz',a:'Anten ({n}/3)'},dock:'Çekmece',boxCab:' Kutusundan çıkan DC kablosuyla gelir.',itemAdp:'Adaptör: {a} ↔ {b}. Önce sokete tak (sürükle ya da dokun), sonra kablo ucunu adaptörün öbür ucuna tak. Üst üste takılabilir.',onSock:'sokette',itemTee:'T adaptörü: üç SO-239, ortası antene, ikisi telsizlere. Filtresi yok: bir telsiz yayın yapınca öbürü gücün yarısını anten girişine alır ve yanabilir. {hi} MHz\'e kadar.',itemSw:'{lo}–{hi} MHz · iki konumlu anahtar, üç SO-239: antene giden ortak soket, telsizler 1 ve 2. En çok {w} W (tek satıcı).',itemPsu:'{v} V · {a} A sürekli, {p} A tepe. Şalter, V/A göstergesi, + − terminal, {n} Powerpole.',itemRad:'{v} V harici besleme, en az {a} A. Alışta {rx} A, yayında {tx} A. Anten soketi {c}.',
 itemCab:'{r} kutusundan çıkar: {r} fişi ↔ kırmızı/siyah açık uç{f}.',fuse:', {a} A sigorta',cabName:'{m} DC kablosu',itemPP:'Powerpole ↔ Powerpole, {mm} mm².',ppName:'Powerpole kablo · {mm} mm²',
 coaxName:'{b} · {x} ↔ {y} · {m} m',itemCoax:'{use} {f} MHz\'de kayıp ≈ {db} dB.',feedUse:'Dışarıdaki antene yetişir.',jumpUse:'Masa üstü kısa bağlantı.',
 itemAnt:'{b} · en çok {w} W · besleme {c}.',itemMtr:'{lo}–{hi} MHz · en çok {w} W · {c} soket.',itemMux:'kapı başına {w} W. Ortak ANT soketi antene gider.',
 qso:'QSO READY',lamps:['Güç','Anten','Bağlantı'],tray:'Kablo tepsisi',wall:'Priz',ptt:'PTT',
 ms:{
  m1:{name:'İlk ışık',lv:'Görev 1 · Güç kur',h1:'İlk ışık',goal:'Çekmeceden bir güç kaynağı ve bir telsiz seç. Telsizin kendi DC kablosunu doğru soketlere tak, cihazları aç. Telsizin ekranı yanınca görev biter.',
   how:['Çekmeceden seç, boş yuvaya sürükle','Soketler görünümünde fişleri tak','Şalteri ve telsizin güç tuşunu aç'],
   steps:()=>{const r=R1(),n=r?IT[r].d.model:'telsiz',c=r&&cabFor(r);return[['Güç kaynağını rafa koy','Çekmecede birkaç güç kaynağı var. Telsizin yayında çektiği akıma yetecek olanı seç ve Güç rafına sürükle.'],['Telsizi masaya koy',(PICK&&PICK.r?`Seçtiğin telsiz: ${IT[PICK.r].d.model}. Çekmeceden boş Telsiz yerine koy.`:'Çekmecedeki telsizlerden birini boş Telsiz yerine koy.')],['Şebeke fişini prize tak','Güç kaynağının kablosu duvardaki prize.'],
    ['DC kablosunu bağla',r?`${endName(CAB[c][0])} → ${n} ${fname(dcPort(IT[r].d).face).toLowerCase()} · ${dcPort(IT[r].d).label}; kırmızı uç + terminale, siyah uç − terminale.`:'Telsizin kendi kutusundan çıkan kablo.'],['Şalteri aç','Göstergede 13,8 V görünmeli.'],
    ['Telsizi aç',r?`Ön görünümde ${ctl(IT[r].d).label}${rule(IT[r].d).on==='hold'?' tuşuna '+nf(rule(IT[r].d).hold_s)+' sn basılı tut':' tuşuna bas'}${ctl(IT[r].d).face==='top'?' (tuş gövdenin üstünde)':''}.`:'Ön görünümde güç tuşu.']]},
   win:o=>`İlk ışık! ${o.r} açıldı, kaynak ${o.a} A gösteriyor. QSO Ready panelinde Güç lambası yandı.`+' Sıradaki görevde masaya ikinci telsiz geliyor.'},
  m2:{name:'İki telsiz',lv:'Görev 2 · Güç bütçesi',h1:'İki telsiz, bir kaynak',goal:()=>`Görev 1'deki masa kurulu: ${IT[A2()].d.model} açık. Yanına ${IT[B2()].d.model} gelsin. Yayına geçince kaynak dayanmalı: hangi telsiz kaç amper çeker, kaynak kaç amper verir? Bu görevde telsizler yapay yüke (dummy load) bağlı sayılır.`,
   how:['İkinci telsizi boş Telsiz yerine koy','Kablosunu aynı terminallere tak','PTT ile yayına geç, göstergeyi izle'],
   steps:()=>{const a=IT[A2()].d,b=IT[B2()].d,c=cabFor(B2());return[[`${b.model}'i masaya koy`,'Boş Telsiz yerine.'],[`${b.model}'i besle`,`${endName(CAB[c][0])} → ${b.model} ${fname(dcPort(b).face).toLowerCase()} · ${dcPort(b).label}; uçlar aynı terminallere (bir terminale iki uç girer).`],
    [`${b.model}'i aç`,`${ctl(b).label}${rule(b).on==='hold'?': '+nf(rule(b).hold_s)+' sn basılı tut':': bas'}${ctl(b).face==='top'?' (gövdenin üstünde)':''}.`],[`${b.model} ile yayına geç`,'PTT\'ye bas, kaynağın göstergesini izle.'],[`${a.model} ile yayına geç`,'PTT\'ye bas, kaynağın göstergesini izle.'],
    ['İkisi aynı anda yayında','İki PTT birden. Kaynak ne gösteriyor?']]},
   win:o=>`İki telsiz, bir kaynak. ${o.a} yayında ${o.ta} A, ${o.b} ${o.tb} A: toplam ${o.t} A. Kaynak ${o.c} A sürekli, ${o.p} A tepe verir: `+(o.v==='ok'?'rahat dayanır.':'SSB gibi kesik yayında dayanır, FT8 gibi sürekli yayında ikisi birden fazla gelir.')},
  m8:{name:'Ağ ve uzaktan',lv:'Görev 7 · Ağ ve uzaktan kontrol',h1:'Telsizi ağa bağla, uzaktan kullan',goal:()=>`Masada bir bilgisayar ve ağ bağlantılı bir telsiz var: LAN soketi ya da Wi-Fi'ı olan. Bir router koy, ikisini de ona kaydet (LAN kablosu ya da Wi-Fi), telsizde ağ kontrolünü aç, HRD'yi telsize ağ üzerinden bağla, sonra HRD Remote Server'ı açıp uzak bir istemciyle dene.`,
   how:['Router\'ı koy; bilgisayarı ve telsizi ona bağla','Telsizde Network Control\'ü aç; HRD\'de telsizin IP\'sini ve portunu gir','Remote Server\'ı 7805 portunda aç, uzak istemciyi dene'],
   steps:()=>[['Router\'ı masaya koy','Çekmeceden Aksesuar yerine.'],['Bilgisayarı ağa bağla','LAN kablosu: bilgisayarın LAN soketi → router. Ya da Ağ sekmesinden Wi-Fi\'a katıl.'],['Telsizi ağa bağla','LAN soketi varsa kabloyla, Wi-Fi\'ı varsa Ağ sekmesinden; telsiz açık olmalı.'],['Telsizde ağ kontrolünü aç','Ağ sekmesi → Network Control. Varsayılan kapalı.'],
    ['HRD\'yi telsize ağdan bağla','Telsizi seç, Ağ durumundaki IP\'yi ve kontrol portunu gir (Icom: 50001).'],['Remote Server\'ı aç','HRD Remote Server, port 7805.'],['Uzak istemciyi dene','Uzak istemci testi.']],
   win:o=>`Ağdasın! ${o.r} ${o.v==='lan'?'LAN kablosuyla':'Wi-Fi ile'} router'a girdi, HRD onu ${o.ip}:${o.p} üzerinden yönetiyor ve Remote Server 7805'te uzak istemciye açık. Telsiz başka odada, kontrol ağdan.`},
  m10:{name:'İki anten',lv:'Görev 3 · Duplexer ile iki anten',h1:'Tek telsiz, iki anten',goal:()=>`IC-705'in tek bir anten soketi var ve HF'den 70 cm'ye her bandı o soketten verir. Dışarıda iki anten asılı: HF için bir dikey, 2 m / 70 cm için GP-9. Bölücü bu işte ters çalışır: telsiz ortak ANT soketine, her anten kendi bandını geçiren sokete bağlanır. Bandı bant çiplerinden seç; HF'de ve 2 m'de kısa yayın yap.`,
   how:['İki anteni ve bölücüyü yerine koy','Telsiz → bölücünün ANT soketi (ortak uç)','Her anten, kendi bandını geçiren sokete'],
   steps:()=>[['HF anteni pencerenin dışına as','Anten yeri 1: CP-VU8 ya da 6BTV.'],['İkinci anteni as','Anten yeri 2: GP-9 (2 m / 70 cm).'],['Bölücüyü masaya koy','Aksesuar yeri: duplexer ya da triplexer.'],['Telsizi bölücünün ANT soketine bağla','Kısa koaks (BNC → PL-259). ANT iki bandın ortak ucu.'],
    ['HF anteninin kablosunu HF soketine tak','Antenin FEED soketi → bölücünün HF\'yi geçiren soketi.'],['İkinci antenin kablosunu doğru sokete tak','GP-9 FEED → 2 m\'yi geçiren soket.'],['HF\'de kısa yayın yap','Bant çiplerinden 20 m, sonra PTT.'],['2 m\'de kısa yayın yap','Bant çiplerinden 2 m, sonra PTT: bölücü bandı kendi antenine yollar.']],
   win:o=>`Oldu! ${o.r} tek çıkıştan iki antene gitti: ${o.m} HF'yi ${o.a} antenine, 2 m'yi ${o.b} antenine yolladı. Üç anten gerekirse üçlü bölücü (triplexer) lazım: Anten sayısını 3 yap.`},
  m11:{name:'Üç anten',lv:'Görev 3 · Triplexer ile üç anten',h1:'Tek telsiz, üç anten',goal:()=>`Dışarıda üç anten asılı: HF için bir dikey, 2 m için bir dikey, 70 cm için bir dikey. Telsizin hâlâ tek anten soketi var. Triplexer bunu üçe böler: LOW soketi HF'yi, MID soketi 2 m'yi, HIGH soketi 70 cm'yi geçirir. Duplexer bu işte yetmez: iki soketi var ve 2 m ile 70 cm aynı soketten geçer. Bandı bant çiplerinden seç; üç bandın üçünde de kısa yayın yap.`,
   how:['Üç anteni ve triplexer\'ı yerine koy','Telsiz → triplexer\'ın ANT soketi (ortak uç)','Her anten, kendi bandını geçiren sokete'],
   steps:()=>[['Üç anteni pencerenin dışına as','Yer 1: HF (6BTV ya da CP-VU8). Yer 2: 2 m. Yer 3: 70 cm.'],['Triplexer\'ı masaya koy','Aksesuar yeri: MX-2000 (ANT, LOW, MID, HIGH).'],['Telsizi triplexer\'ın ANT soketine bağla','Kısa koaks. ANT üç bandın ortak ucu.'],
    ['HF anteninin kablosunu LOW soketine tak','Antenin FEED soketi → LOW (HF).'],['2 m anteninin kablosunu MID soketine tak','Antenin FEED soketi → MID (2 m).'],['70 cm anteninin kablosunu HIGH soketine tak','Antenin FEED soketi → HIGH (70 cm).'],
    ['HF\'de kısa yayın yap','Bant çiplerinden 20 m, sonra PTT.'],['2 m\'de kısa yayın yap','Bant çiplerinden 2 m, sonra PTT.'],['70 cm\'de kısa yayın yap','Bant çiplerinden 70 cm, sonra PTT: üç bant, üç anten, tek çıkış.']],
   win:o=>`Oldu! ${o.r} tek çıkıştan üç antene gitti: ${o.m} HF'yi ${o.a} antenine, 2 m'yi ${o.b} antenine, 70 cm'yi ${o.c} antenine yolladı.`},
  m12:{name:'Bir anten, iki telsiz',lv:'Görev 2 · Koaks anahtarı',h1:'Bir anten, iki telsiz',goal:()=>`Elinde iki telsiz (IC-705 ve IC-7300) ve tek anten var. İkisini de aynı antene bağlamak için koaks anahtarı kullanılır: anten ortak (COM) sokete, telsizler 1 ve 2 numaralı soketlere gider; düğme hangi telsizin antene bağlı olduğunu seçer. Aynı anda iki telsiz yayın yapmaz: önce birini, sonra anahtarı çevirip ötekini dene.`,
   how:['Anteni ve anahtarı yerine koy','Her telsiz bir numaralı sokete (1 ve 2)','Anten ortak (COM) sokete; düğmeyle seç'],
   steps:()=>[['Anteni pencerenin dışına as','Anten yeri: CP-VU8 ya da 6BTV.'],['Anahtarı masaya koy','Aksesuar yeri: CX-210A.'],['IC-705\'i anahtarın 1. soketine bağla','BNC → PL-259 kısa koaks.'],['IC-7300\'ü anahtarın 2. soketine bağla','PL-259 → PL-259 kısa koaks.'],['Anteni COM soketine bağla','Uzun besleme koaksı: antenin FEED soketi → COM.'],['Seçili telsizle kısa yayın yap','Bant çiplerinden 20 m; anahtar hangi telsizin sokettindeyse o yayın yapar.'],['Düğmeyi çevir, öbür telsizle yayın yap','Anahtar öteki konumda, öteki telsiz: aynı anten, sırayla.']],
   win:o=>`Oldu! Tek anten, iki telsiz: ${o.a} ve ${o.b} ${o.m} ile aynı ${o.n} antenini sırayla kullandı. Anahtar aynı anda yalnız birini bağlar: iki telsiz birlikte yayın yaparsa biri ötekinin gücünü yer.`},
 m9:{name:'Tuner',lv:'Görev 8 · Tuner ve tune',h1:'Tel anteni tune et',goal:()=>`Pencerenin dışında uzun bir tel anten var: hiçbir bantta telsize uymuyor. Telsiz ${BAND()} bandında. Önce dinle: hat cızırtıdan başka bir şey vermez. Sonra anten ile telsiz arasına bir tuner koy, tune et ve sesin nasıl temizlendiğini dinle.`,
   how:['Teli ve tuner\'ı yerine koy','Anten → tuner ANT, tuner TRX → telsiz','Dinle: cızırtı. TUNE: ses netleşir'],
   steps:()=>[['Teli pencerenin dışına as','Çekmeceden Anten yerine: uzun tel (end-fed).'],['Tuner\'ı masaya koy','Tuner yerine: AH-705 ya da genel otomatik tuner.'],['Besleme kablosunu tuner\'a bağla','Telin FEED soketi → tuner ANT (uzun koaks).'],['Telsizi tuner\'ın TRX ucuna bağla','Kısa koaks; soket tiplerine bak (BNC ya da SO-239).'],
    ['Dinle: cızırtıyı duy','Bant bölümünde Dinle düğmesi. Tune edilmemiş tel: SWR çok yüksek.'],['Tuner\'ı ayarla','Tuner\'ın TUNE tuşu. Telsiz açık olmalı.'],['Dinle: ses netleşti','Cızırtı gitti: konuşma ya da FT8 duyulur.'],['Kısa yayın yap','PTT: tuner ayarlıyken SWR düşük.']],
   win:o=>`Tune oldu! ${o.t}, ${o.a} telini ${o.b} bandında ${o.r} için eşleştirdi: SWR ${o.s}:1'den ≈1,2'ye. Cızırtı gitti, ses netleşti. Bandı değiştirirsen tuner'ı yeniden ayarlaman gerekir.`},
  m7:{name:'Tek anten',lv:'Görev 2 · Duplexer ve triplexer',h1:'İki telsiz, tek anten',goal:()=>`Masada iki telsiz var: HF için IC-7300, 2 m / 70 cm için TM-V71A. Dışarıda tek bir CP-VU8. İkisini aynı antene bölücüyle bağla: çekmecede duplexer ve triplexer var, ikisinden biri bu iş için doğru. Bant çiplerinden bandı seç, her bantta kısa yayın yap.`,
   how:['Anteni ve bölücüyü yerine koy','Antenden bölücünün ANT soketine besleme kablosu','Her telsizi bölücünün kendi bandını geçiren soketine bağla'],
   steps:()=>[['Anteni yerine koy','Çekmeceden pencerenin dışındaki Anten yerine.'],['Bölücüyü masaya koy','Duplexer ya da triplexer: Aksesuar yerine.'],['Besleme kablosunu bağla','Antenin FEED soketi → bölücünün ANT soketi.'],
    ['VHF/UHF telsizi bağla','TM-V71A anten soketi → bölücünün 2 m ve 70 cm\'yi geçiren soketi.'],['HF telsizi bağla','IC-7300 anten soketi → bölücünün HF soketi (LOW).'],['IC-7300 ile yayın yap','HF bandında (20 m) PTT.'],['TM-V71A 2 m\'de yayın yap','Bant çiplerinden 2 m, sonra PTT.'],['TM-V71A 70 cm\'de yayın yap','Bant çiplerinden 70 cm, sonra PTT.']],
   win:o=>`Tek anten, iki telsiz! ${o.m}: ${o.a} HF'yi, ${o.b} 2 m ve 70 cm'yi aynı antene verdi, biri yayındayken öbürü bölücüde ayrılıyor. Triplexer'da iki bantlı telsizin tek soketinden 2 m ya da 70 cm kaybolurdu: bu iş için doğru olan duplexer.`},
  m3:{name:'Anten',lv:'Görev 3 · Anten ve SWR',h1:'Anten bağla, SWR oku',goal:()=>`Pencerenin dışına anteni kur, besleme kablosunu içeri al. Arada bir SWR metre olsun: telsizden çıkan güç antene mi gidiyor, geri mi dönüyor? Telsizin ekranında ${nf(GAME.mhz)} MHz var. İstersen hatta bir tuner de koyabilirsin (isteğe bağlı); bandı 80 m'ye alırsan işe yarar.`,
   how:['Anteni ve SWR metreyi yerine koy','Telsiz → metre TX, metre ANT → anten','Metreyi aç, PTT ile kısa yayın yap'],
   steps:()=>{const r=R1(),d=r&&IT[r].d,ap=d&&antPort(d);return[['Anteni yerine koy','Çekmeceden pencerenin dışındaki Anten yerine.'],['Besleme kablosunu antene tak','Bir koaks kablonun ucu antenin FEED soketine.'],
    ['SWR metreyi masaya koy','Aksesuar yerine.'],['Telsizi metrenin TX ucuna bağla',d?`${d.model} ${fname(ap.face).toLowerCase()} · ${ap.label} (${connName(ap.conn)}) → metre TX.`:'Telsizin anten soketi → metre TX.'],
    ['Metrenin ANT ucunu antene bağla','Besleme kablosunun öbür ucu → metre ANT.'],['Metreyi aç','Kırmızı POWER tuşunu basılı tut.'],['Yayına geç, SWR\'ı oku','PTT: metre gücü ve SWR\'ı gösterir.']]},
   win:o=>`Anten hazır! ${o.r} ${o.w} W veriyor, ${o.m} ${o.f} MHz'de SWR ${o.s} okuyor. SWR 1'e ne kadar yakınsa güç o kadar çok antene gider, o kadar az telsize geri döner.`},
  m4:{name:'Bağlantı yuvası',lv:'Görev 4 · Bilgisayar bağlantısı',h1:'Telsizi bilgisayara bağla',goal:()=>`Görev 3'teki istasyon kurulu${R1()?': '+IT[R1()].d.model+' antene bağlı':''}. Şimdi bilgisayardaki WSJT-X telsizi yönetsin: frekansı okusun, sesi alsın, Tune ile yayına geçirsin. Bilgisayarın ekranı sahnenin altındaki panelde.`,
   how:['Bilgisayarı masaya koy, kabloları Soketler görünümünde tak','Aygıt Yöneticisi, WSJT-X ve telsiz menüsü','Önce Test CAT, sonra Tune'],
   steps:()=>{const r=R1(),d=r&&IT[r].d,u=d&&d.ports.find(p=>p.sig==='usb');return[['Bilgisayarı masaya koy','Çekmeceden Bilgisayar yerine.'],['Telsizi bilgisayara bağla',u?`${d.model} ${fname(u.face).toLowerCase()} · ${u.label} soketinden bilgisayara bir USB kablo.`:'Telsizin USB soketinden bilgisayara bir USB kablo.'],
    ['Telsizin portlarını görünür yap','Aygıt Yöneticisi: telsizin portları "Bağlantı noktaları" altında görünmeli.'],['Test CAT yeşil yansın','WSJT-X › Radio: telsiz, port ve hız. WSJT-X frekansı okuyabilmeli.'],
    ['Alış sesini bilgisayara al','WSJT-X › Audio › Input: şelalede sinyaller görünmeli.'],['Tune ile yayına geç','WSJT-X Tune: telsiz yayına geçmeli, metre gücü göstermeli.']]},
   win:o=>`Bağlantı kuruldu! WSJT-X ${o.r} ile ${o.p} üzerinden ${o.b} bps konuşuyor, PTT ${o.t}, ses ${o.o} aygıtına gidiyor. Tune ile ${o.w} W çıktı. QSO Ready panelinin üç lambası yanıyor.`},
  sb:{name:'Serbest kurulum',lv:'Serbest mod',h1:'Kendi istasyonunu kur',goal:'Çekmecedeki her şey senin: telsizler, kaynaklar, antenler, kablolar, bilgisayar. Altta Log akışı paneli de açık: QSO yollarını ve bulut yüklemelerini istediğin gibi kur. Hedef yok, süre yok. Aşağıdaki liste istasyonunun neresine kadar geldiğini gösterir. İstediğin kadar dene; Görevi baştan başlat masayı boşaltır.',
   how:['Çekmeceden istediğini al','Fişleri Soketler görünümünde tak','Bilgisayar paneli: sürücü, WSJT-X, HRD, telsiz menüsü'],
   steps:()=>[['Telsiz açık','Güç, kablo, şalter, güç tuşu.'],['Anten zinciri tamam','Telsizden antene koaks.'],['Test CAT yeşil','WSJT-X › Radio.'],['Şelalede sinyal','WSJT-X › Audio › Input.'],['Tune: telsiz yayında','WSJT-X › Tune.'],['SWR metre okuyor','Zincirde doğru banda uygun metre.']],
   win:o=>''},
  m6:{name:'Log akışı',lv:'Görev 6 · Log akışı',h1:'Loga tek kapı, buluta tek yükleyici',goal:()=>`QSO'lar programlardan HRD Logbook'a, oradan bulut servislerine akıyor. Şimdi bazı QSO'lar loga iki kez giriyor, bazıları hiç girmiyor, bazı servislere iki program birden yüklüyor. Çift kaydı ve kayıp QSO'yu bul, düzelt; her programda Test ile doğrula.`,
   how:['QSO yolu: her program loga hangi yoldan yazıyor','Bulut yükleme: her servise hangi program yüklüyor','Test düğmeleri sonucu gösterir'],
   steps:()=>[['WSJT-X ve JS8Call: QSO loga bir kez girsin','QSO yolu › Test: 1 ✓.'],['DM780 ve SDR-Control de loga bir kez girsin','QSO yolu › Test: 1 ✓.'],['Her buluta tek yükleyici','Bulut yükleme › Yüklemeyi dene. LoTW ve QRZ gerekli, diğerleri isteğe bağlı.']],
   win:o=>`Tek kapı, tek yükleyici! Her QSO HRD Logbook'a bir kez giriyor ve her servise yalnız bir program yüklüyor. Çift kayıt yok.`},
 m5:{name:'Telsiz kontrolü',lv:'Görev 5 · Telsiz kontrolü',h1:'Portu tek program açsın',goal:()=>`Masadaki ${R1()?IT[R1()].d.model:'telsiz'} çalışıyor ve WSJT-X onu yönetiyor. DM780 ve JS8Call de aynı telsizi kullanmak istiyor. Bilgisayarın Programlar sekmesinde üçünü de telsize bağla; sonra WSJT-X ile Tune yap.`,
   how:['Programlar sekmesi: HRD Rig Control, DM780, JS8Call','WSJT-X ayarında telsiz seçimi','Her programda Test düğmesi'],
   steps:()=>[['HRD Rig Control telsizin portunu açsın','Programlar › HRD Rig Control › Bağlan.'],['WSJT-X telsizi HRD üzerinden görsün','WSJT-X › Radio › Test CAT.'],['DM780 telsize bağlansın','Programlar › DM780 › Test.'],['JS8Call telsize bağlansın','Programlar › JS8Call › Test.'],['WSJT-X ile Tune','HRD üzerinden yayına geçsin.']],
   win:o=>`Tek kapı! HRD Rig Control ${o.p} portunu açtı; WSJT-X, DM780 ve JS8Call ${o.r} telsizine ona bağlanarak ulaşıyor. Tune ile ${o.w} W çıktı.`},
 gun:{name:'Arızayı bul',lv:()=>`Günlük · #${dayNo(S.meta.day||today())} · ${S.meta.day||today()}`,h1:'Arızayı bul',goal:()=>`Bu istasyon dün sorunsuz çalışıyordu: ${R1()?IT[R1()].d.model:'telsiz'}, dikey anten, SWR metre ve WSJT-X. Bugün ${(S.meta.f||[]).length||4} yerde arıza var. İpucu yok: dene, mesajları oku, düzelt. Tune ile metre SWR okuyunca biter. Her gün yeni arızalar.`,
   how:['Parçaları, kabloları ve ayarları kontrol et','Hamleler sayılır: fiş, tuş, ayar','Bitince sonucu paylaş'],
   steps:()=>[['Telsiz açık','Ekranı yanmalı.'],['Test CAT yeşil','WSJT-X › Radio › Test CAT.'],['Şelalede sinyal','WSJT-X › Audio › Input.'],['Tune: metre güç ve SWR okusun','WSJT-X › Tune.']],
   win:o=>`Hepsi bulundu! ${o.n} arıza, ${o.mv} hamle, ${o.tm}. ${o.r} ${o.w} W ile yayında, SWR ${o.s}. Yarın yeni arızalar.`},
 },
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
  nNoSsid:"Önce bir ağ seç.",nNoRouter:"Ortada router yok: önce router'ı masaya koy.",nWrong:"{s} şifreli, şifresini bilmiyorsun. Masadaki router'ın ağı {r}.",nJoinOff:"{d} kapalı: Wi-Fi'a katılması için önce açık olmalı.",nJoined:"{d} Wi-Fi'a katıldı: {s}.",nNcOn:"{r}: Network Control açık. Telsiz ağdan gelen bağlantıyı dinliyor.",nNcOff:"{r}: Network Control kapalı.",
  nNoRig:"HRD: telsiz seçilmedi.",nNoPc:"HRD ağda değil: bilgisayarı router'a bağla (kablo ya da Wi-Fi).",nNoRadio:"Masada ağ kullanabilen bir telsiz yok.",nRigOff:"HRD bağlanamadı: {r} kapalı.",nRigNet:"HRD bağlanamadı: {r} router'a bağlı değil (LAN kablosu ya da Wi-Fi), adresi yok.",nRig:"HRD'de {g} seçili ama o adreste {r} var: telsiz modeli uymuyor.",nIp:"HRD bağlanamadı: {ip} adresinde telsiz yok. Telsizin IP'si Ağ durumunda yazıyor.",nNc:"HRD bağlanamadı: {r} cevap vermiyor, Network Control kapalı (varsayılan: kapalı).",nPort:"HRD bağlanamadı: {p} portu telsizin kontrol portu değil. Icom'da kontrol 50001, seri 50002, ses 50003.",nHOk:"HRD {r} telsizine {ip}:{p} üzerinden bağlandı. Kablo yok: kontrol ağdan geliyor.",nHOff:"HRD bağlantısı kesildi.",
  nSrvNoHrd:"Remote Server açılmadı: paylaşacağı telsiz yok. Önce HRD telsize bağlı olmalı.",nSrvNoPort:"Önce Remote Server portunu seç.",nSrvOk:"Remote Server çalışıyor: TCP {p}.",nSrvOff:"Remote Server kapatıldı.",nTNoSrv:"Uzak istemci bağlanamadı: Remote Server kapalı.",nTPort:"Uzak istemci 7805'i arıyor, sunucu {p}'de: cevap yok.",nTNoHrd:"Uzak istemci sunucuya ulaştı ama telsiz kontrolü kopuk: HRD telsize bağlı değil.",nTOk:"Uzak istemci bağlandı: {r}, {f} MHz görünüyor. Telsizi başka odadan sürebilirsin.",
  tunOk:"{m}, {a} için {b} bandında ayarlandı: SWR {s}:1'den ≈1,2'ye indi. (Telsiz birkaç saniye taşıyıcı verdi.)",tunRev:"Tuner ters bağlı: TRX ucu telsize, ANT ucu antene gitmeli.",tunOff:"Tuner'ı ayarlamak için telsiz açık olmalı: tuner telsizin taşıyıcısıyla ayar yapar.",tNoChain:"Tuner hattın içinde değil: telsiz → tuner TRX, tuner ANT → anten (arada metre olabilir).",tunRange:"{m} {f} MHz'de çalışmaz: aralığı bu frekansı kapsamıyor.",tunFar:"{a}, {b} bandında SWR {s}:1: tuner en çok {m}:1 eşleştirir, burada yetmedi. Başka bir anten ya da bant dene.",
  swrBadT:"SWR {s}: tuner ayarlı değil. Tuner'ın TUNE tuşuna bas.",swrBadR:"{r} yayında ama SWR {s}: {a}, {b} bandına uymuyor, telsiz gücü kısar. Başka bir anten dene ya da hatta bir tuner koy.",txTun:"{r} tuner üzerinden yayında: SWR {s}.",
  placedBox:'{n} masaya kondu; kutusundan çıkan DC kablosu kablo tepsisine geldi.',adpOn:'{n} sokete takıldı. Kablo ucu artık "{c}" ister.',adpOff:'{n} sökülüp çekmeceye döndü.',adpBusy:'Önce bu sokete takılı kabloyu çıkar.',rDead:'{r} yanmış: açılmıyor. Masadan çıkarıp yenisini koy.',rDmg:'{a} yayın yaptı; aynı hatta filtre olmadığı için {p} W {b} telsizinin anten girişine geçti. {b} yandı. Alıcı girişi yalnız yaklaşık {s} W taşır (oyun varsayımı). Duplexer/triplexer ya da koaks anahtarı iki telsizi ayırır.',rSwap:'{n} masadan çıktı; yerine yenisi konabilir.',dmgTag:'YANDI',swL:'Anahtar {n}. konumda. Çevirmek için dokun.',swPos:'Anahtar {n}. konumda: ortak (COM) soket {n}. numaralı sokete bağlandı.',swOff:'{r} yayında ama anahtar öbür konumda: anahtar {n}. konumda, {r} ise {m}. sokete bağlı. Anahtarı çevir.',dxNoCom:'{r} yayında ama telsiz bölücünün ortak ANT soketine bağlı değil. Telsizin anten soketinden bölücünün ANT soketine kısa bir koaks tak: ANT, iki bandın ortak ucudur.',dxNoAnt:'{r} {b} bandında yayında ama bölücünün {p} soketinde anten yok. Bu bandı {p} geçiriyor: o sokete antenin besleme kablosunu tak.',dxBlock:'{m} {b} bandını ({f} MHz) hiçbir soketinden geçirmiyor.',dxOk:'{r} {b} bandında yayında: sinyal bölücüde {p} soketinden {a} antenine gidiyor, SWR {s}. Aynı telsiz, aynı çıkış.',
  mRev:'Metre ters bağlı: okuma yanlış. Kılavuz: TX ucu telsize, ANT ucu antene.',txAnt:'{r} yayında, doğrudan antene. Arada metre yok: SWR okunmuyor.',swrOk:'{m}: {w} W, SWR {s}.',mxNoAnt:'{r} yayında, ama bölücünün ANT soketinden antene yol yok. Besleme kablosunu antenin FEED soketinden bölücünün ANT soketine tak.',mxNoPort:'{r} bölücüye bağlı değil. Telsizin anten soketinden bölücünün bir soketine kısa koaks tak.',mxBlock:'{r} {b} bandında ({f} MHz) {p} soketine bağlı, ama {m} bu soketten yalnız {lo}–{hi} MHz geçirir: yayın bölücüde takılır, güç geri döner. {tip}',tip2:'Bu bandı geçiren soketi bul.',tip3:'İki bantlı telsizin tek anten soketi var: iki bandı da aynı soketten geçiren bölücü gerekir.',mxHot:'{r} {p} soketine fazla güç veriyor: kapı başına {w} W sınırı var.',mxOk:'{r} {b} bandında yayında: {m} {p} soketinden geçirdi, kayıp {il} dB, SWR {s}.',swrBad:'{m}: SWR {s}. {a}, {b} bandına uymuyor: güç antene gitmez, geri döner. Başka bir anten ya da başka bir bant seç.',
  catBusy:'Test CAT kırmızı: {p} portu {o} tarafından açık. Bir seri portu aynı anda yalnız bir program açabilir.',catNoHrd:'Test CAT kırmızı: HRD Rig Control\'a (localhost:7809) ulaşılamadı. Çalışmıyor ya da telsize bağlı değil.',catOkH:'Test CAT yeşil: WSJT-X, HRD Rig Control üzerinden {r} ile konuşuyor, {f} MHz okundu.',
  lgQ1:'{x}: QSO HRD Logbook\'a bir kez girdi.',lgQn:'{x}: QSO HRD Logbook\'a {n} kez girdi: çift kayıt.',lgQ0:'{x}: QSO HRD Logbook\'a ulaşmadı.',lgUok:'Yükleme: her servise tek program yüklüyor.',lgUdup:'{s}: {n} program yüklüyor, aynı QSO servise birden çok kez gider.',lgUnone:'{s}: yükleyen program yok.',
  hNoPort:'HRD Rig Control: telsiz portu seçilmedi.',hGone:'HRD Rig Control: {p} listede yok.',hPort:'HRD Rig Control: {p} portundan telsiz yanıt vermedi.',hOff:'HRD Rig Control: {r} kapalı, yanıt yok.',hNoBaud:'HRD Rig Control: hız seçilmedi.',hBaud:'HRD Rig Control: {p} doğru telsize gidiyor ama yanıt yok. {b} bps telsizin CAT hızıyla uyuşuyor mu?',
  hOk:'HRD Rig Control {p} portunu açtı: {r} bağlı. Diğer programlar artık ona bağlanabilir (localhost:7809).',hOffMsg:'HRD Rig Control bağlantıyı kesti; port boşta.',pBusy:'{p} portu {o} tarafından açık: erişim reddedildi. Bir seri portu aynı anda yalnız bir program açabilir.',
  pNoSrc:'{x}: telsiz bağlantısı seçilmedi.',pNoHrd:'{x}: HRD Rig Control\'a (localhost:7809) ulaşılamadı. HRD telsize bağlı değil.',pOk:'{x}: {p} portundan {r} ile konuşuyor.',pOkH:'{x}: HRD Rig Control üzerinden {r} ile konuşuyor.',pGone:'{x}: {p} listede yok.',pPort:'{x}: {p} portundan telsiz yanıt vermedi.',pOff:'{x}: {r} kapalı, yanıt yok.',
  drvOk:'{n} kuruldu.',catOk:'Test CAT yeşil: WSJT-X {p} üzerinden {r} ile konuşuyor, {f} MHz okundu.',catNoRig:'Test CAT kırmızı: Rig seçilmedi.',catNoPort:'Test CAT kırmızı: Serial Port seçilmedi.',catNoBaud:'Test CAT kırmızı: Baud Rate seçilmedi.',
  catGone:'Test CAT kırmızı: {p} listede yok. Port listesi bağlı aygıtlara göre değişir.',catPort:'Test CAT kırmızı: {p} = {n}. Bu porttan yanıt gelmedi.',catOff:'Test CAT kırmızı: {r} kapalı, yanıt yok.',
  catRig:'Test CAT kırmızı: WSJT-X {g} diliyle soruyor, masadaki telsiz {r}. Yanıt anlaşılmadı.',catBaud:'Test CAT kırmızı: {p} doğru telsize gidiyor ama yanıt yok. WSJT-X {b} bps ile konuşuyor; telsizin CAT hızı aynı mı?',
  menuSet:'{r} menüsü: {l} = {v}.',rxOk:'Şelalede FT8 sinyalleri akıyor: {d} telsizin sesini getiriyor.',rxNo:'Şelale boş: {d} telsizin sesini getirmiyor.',rxOff:'Şelale boş: {r} kapalı.',
  tuneOff:'Tune kapandı; {r} alışa döndü.',tNoR:'Masada telsiz yok.',tCat:'Tune çalışmadı: WSJT-X {g} ile CAT bağlantısı kuramadı (Rig control error).',tNoOut:'Tune çalışmadı: ses çıkışı (Output) seçilmedi.',tNoPtt:'Tune çalışmadı: PTT Method seçilmedi.',
  tCatPtt:'Tune düğmesi kırmızı ama {r} yayına geçmedi: PTT CAT ile, oysa CAT bağlantısı yok.',tVox:'Tune düğmesi kırmızı ama {r} yayına geçmedi: VOX seçili, telsizde VOX açık değil.',tNoPport:'Tune düğmesi kırmızı ama {r} yayına geçmedi: {m} için port seçilmedi.',
  tNoKey:'Tune düğmesi kırmızı ama {r} yayına geçmedi: {p} portunun {m} hattı telsizi anahtarlamadı.',tNoAud:'{r} yayında ama metre 0 W gösteriyor: ses {d} aygıtına gidiyor, telsizin vericisine ulaşmıyor.',tNoAudM:'{r} yayında ama metre 0 W gösteriyor: ses {d} aygıtına gidiyor ama telsiz USB sesini vericiye almıyor. Menü sekmesinde {l} ({u}) değerini USB yap.',
  tOk:'Tune: {r} yayında. {m}: {w} W, SWR {s}.',tOkN:'Tune: {r} {w} W ile yayında.',tuneLost:'Tune kesildi: {r} artık anahtarlanmıyor.',gunIntro:'Bugün {n} arıza var. Nereden başlayacağın sende.',copied:'Paylaşım metni kopyalandı.',noCopy:'Kopyalanamadı: kutudaki metni seçip kopyala.',saved:'Kart kaydedildi.',noSave:'Kart kaydedilmedi.'},
 fault:{mains:'Güç kaynağının fişi prizde değildi.',rev:'DC uçları ters bağlıydı.',small:'10 A kaynak FT-891\'in yayınına yetmiyordu.',dc:'DC fişi telsize takılı değildi.',feed:'Besleme kablosu antene takılı değildi.',mrev:'SWR metre ters bağlıydı.',mvu:'Masadaki SWR metre V/U modeliydi: 14 MHz\'i ölçmez.',moff:'SWR metre kapalıydı.',
  chg:'USB kablo yalnız şarj kablosuydu.',drv:'USB sürücüsü kurulu değildi.',port:'WSJT-X yanlış COM portundaydı.',rig:'WSJT-X\'te yanlış telsiz modeli seçiliydi.',baud:'Telsizin CAT RATE ayarı WSJT-X\'in hızıyla uyuşmuyordu.',ain:'WSJT-X bilgisayarın mikrofonunu dinliyordu.',jack:'DR-891 kablosu Digirig\'in CAT jakındaydı.',aout:'WSJT-X sesi bilgisayarın hoparlörüne gönderiyordu.',dmod:'IC-705\'te DATA MOD = MIC idi.',din:'FT-891\'de DATA IN SELECT = MIC idi.',ptt:'PTT, telsizin CAT portunun RTS hattındaydı.'},
 sh:{t:'Paylaşım kartı',copy:'Metni kopyala',save:'Kartı kaydet (PNG)',found:'Bugünün arızaları',ar:'arıza',mv:'hamle',st:'{r} istasyonu · {f} MHz',g:{pw:'GÜÇ',ant:'ANTEN',pc:'BİLGİSAYAR'}},
 snd:'Ses',cat:{t:'Katalog: TA3HX ShackVault',h:'Oyundaki her parça TA3HX ShackVault veritabanından gelir. Burada hepsini görebilirsin; veriler TA3HX ShackVault\'tan.',q:'Ara…',all:'Tümü',n:'{n} kayıt',more:'İlk {n} gösteriliyor, aramayı daralt.',g:'oyunda',r:'yalnız kayıt',full:'tam veri',link:'Üretici sayfası',cl:'Kapat',ty:{transceiver:'Telsiz',cable:'Kablo',antenna:'Anten',adapter:'Adaptör',power_supply:'Güç kaynağı',data_modem:'Veri modem',rotator:'Rotör',tuner:'Tuner',meter:'Metre',multiplexer:'Duplexer/triplexer',interface:'Arayüz',computer:'Bilgisayar',software:'Yazılım',router:'Router',coax_switch:'Koaks anahtarı'}},
 pick:{t:'Başlangıç: istasyonunu seç',h:'Telsizi ve anteni sen seç. Görevlerdeki ipuçları ve hazır istasyon bu seçimle başlar. İstediğin zaman üstteki ayar düğmesiyle değiştirebilirsin.',r:'Telsiz',a:'Anten',go:'Bu istasyonla başla',rnd:'Rastgele seç',skip:'Şimdilik atla',now:'Seçimin: {r} + {a}',b:'İstasyon seç'},band:{act:'Etkin telsiz',ls:'Dinle',m:{off:'',hiss:'Hafif fısıltı: anten yok ya da hat tamam değil.',crackle:'Cızırtı: SWR çok yüksek, sinyal yok denecek kadar zayıf.',weak:'Zayıf ve gürültülü: konuşma gürültünün içinde kayboluyor.',voice:'Net ses: karşıdaki istasyon konuşuyor.',ft8:'Net: FT8 sinyalleri duyuluyor.'},t:'Bant',h:'Hangi bantta çalışacağını seç. Anten o bantta uyumlu değilse SWR yükselir.',f:'{f} MHz'},bug:{b:'Hata bildir',t:'Hata bildir',k:'Ne tür?',kv:[['logic','Oyun mantığı yanlış (olması gereken olmadı)'],['ui','Görünüş / dokunma sorunu'],['text','Metin, çeviri ya da bilgi hatası'],['sound','Ses / titreşim'],['data','Cihaz verisi yanlış (TA3HX ShackVault)'],['other','Başka']],d:'Ne oldu?',ph:'Ne yapmaya çalışıyordun, ne bekliyordun, ne oldu?',ctx:'Rapora otomatik eklenenler (kişisel bilgi yok):',cp:'Kopyala',dl:'Dosya olarak kaydet',sd:'Gönder',ok:'Kopyalandı ✓',sent:'Gönderildi ✓',no:'Panoya kopyalanamadı: metni seçip kopyala.',cl:'Kapat',note:'Rapor sadece bu bilgileri içerir: görev, adım, dil, sürüm, ekran boyu ve istasyon durumu. Ad, e-posta ya da konum yok. Gönder düğmesine basarsan rapor yalnız oyunun sahibine (ve düzenleme yetkisi olanlara) görünür.'},
 cons:{t:'Bağlantılar',hint:'Bir satıra dokun: o kablo öne çıkar, diğerleri solar.',free:'boşta'},
 lg:{t:'Log akışı',qso:'QSO yolu',up:'Bulut yükleme',test:'Test QSO',testU:'Yüklemeyi dene',fwd:'GridTracker → HRD Logbook (2333) iletsin',opt:'isteğe bağlı',rt:{wsjtx:{gt:'GridTracker (UDP 2237)',hrd:'HRD Logbook (UDP 2333)'},js8:{gt:'GridTracker',hrd:'HRD Logbook (N1MM → 2333)'},dm:{hrd:'HRD Logbook (doğrudan)'},sdrc:{hrd:'HRD Logbook (2333)'}}},
 net:{tab:"Ağ",t:"Ağ durumu",none:"Router yok. Aksesuar yerine bir router koy.",rt:"Router · Wi-Fi: {s}",off:"ağda değil",lan:"kablo · {p}",wifi:"Wi-Fi",ip:"IP {ip}",fixed:"sabit IP {ip}: router adres vermez",wt:"Wi-Fi",ssid:"ağ seç",join:"Katıl",in:"Bağlı · {s}",lock:"şifreli",nct:"Telsizde Network Control",ncOn:"açık",ncOff:"kapalı",
  ht:"HRD Rig Control · ağ üzerinden",rig:"Telsiz (TA3HX ShackVault listesi)",ipl:"Telsizin IP adresi",port:"Port",con:"Bağlan",dis:"Bağlantıyı kes",up:"Bağlı · {ip}:{p}",down:"Bağlı değil",st:"HRD Remote Server",son:"Sunucuyu aç",soff:"Sunucuyu kapat",sup:"Çalışıyor · TCP {p}",sdown:"Kapalı",test:"Uzak istemci testi",lst:"Listede TA3HX ShackVault'taki {n} telsiz var; HRD'nin gerçek listesi daha uzun.",
  lanName:"LAN kablo · Cat5e · {m} m",itemLan:"RJ45 ↔ RJ45, {m} m. Bilgisayarı ya da telsizi router'a bağlar.",itemRt:"{n} LAN portu ve Wi-Fi ({s}). Adresleri router verir (DHCP).",dhcp:"router verir",nodhcp:"sabit, router vermez",
  rowNet:"{r} ağ",rowNetV:"{k}; kontrol {p}; adres: {d}",rowRt:"{r}",rowRtV:"{n} LAN portu, Wi-Fi {s}, adres aralığı {a}, geçit {g}. Belirli bir marka değil.",rowHn:"HRD ağ ve uzaktan kontrol",rowHnV:"Oyun kuralı: HRD telsize ağdan telsizin IP'si ve kontrol portuyla bağlanır, telsizde Network Control açık olmalı; HRD Remote Server TCP 7805'te uzak istemciye açılır. HRD'nin Icom LAN'a doğrudan bağlandığı HRD belgelerinde doğrulanmadı: gerçekte Icom için RS-BA1 ya da wfview gibi bir köprü gerekebilir.",rowHnS:"HRD: Remote Server (support.hamradiodeluxe.com/…/51000052485); Icom IC-7610 Basic Manual s. 59 (Network)"},
 pcp:{prg:'Programlar',hport:'Telsiz portu',hspeed:'Hız',hon:'Bağlan',hoff:'Bağlantıyı kes',hup:'Bağlı · {p}',hdown:'Bağlı değil',prad:'Telsiz bağlantısı',ptest:'Test',hrdSrc:'HRD Rig Control · localhost:7809',hnote:'WSJT-X telsizle HRD Rig Control üzerinden (Network Server localhost:7809) konuşur; seri port ve hız burada kullanılmaz.',t:'Bilgisayar',dev:'Aygıt Yöneticisi',wsjt:'WSJT-X',menu:'{r} menüsü',menu0:'Telsiz menüsü',ports:'Bağlantı noktaları (COM ve LPT)',audio:'Ses girişleri ve çıkışları',other:'Diğer aygıtlar',drv:'Sürücüler',inst:'{n} kur',none:'yok',mic:'Mikrofon',spk:'Hoparlör',noDrv:'sürücü yok',noR:'Masada telsiz yok.',menuNote:'Telsiz DATA modunda sayılır (WSJT-X Mode: Data/Pkt).',wf:'Şelale',noIn:'Input seçilmedi'},
 rowUsb:'{r} USB',rowUsbV:'Sürücü: {d}. Portlar: {p}. Ses kartı: {a}.',noAud:'yok',rowMenuV:'{p} · {o} · varsayılan {d}',rowPCV:'Windows dizüstü; sağ yanda 3 USB-A; ses aygıtı {a}.',rowDgV:'Ses kartı "{a}", seri port "{s}", PTT {p} ile.',rowDgS:'USB-C bir uçta, AUDIO ve CAT öbür uçta.',
 rowLg:'QSO ve yükleme kuralı',rowLgV:'QSO loga yalnız bir yoldan girer (doğrudan 2333 ya da GridTracker iletmesi); her bulut servisine yalnız bir program yükler. LoTW HRD Logbook\'tan TQSL ile imzalanarak gider. Oyunda LoTW ve QRZ gerekli, eQSL ve Club Log isteğe bağlıdır.',rowHrd:'HRD Rig Control',rowHrdV:'Telsizin portunu açan tek program; WSJT-X, DM780 ve JS8Call ona localhost:7809 ile bağlanır (WSJT-X Rig: Ham Radio Deluxe). Oyunda DM780/JS8Call doğrudan COM da seçebilir; port zaten açıksa erişim reddedilir.',rowWs:'WSJT-X Radio',rowWsV:'Rig, Serial Port, Baud Rate ({b}), PTT Method ({m}) ve port. Test CAT: yeşil bağlantı var, kırmızı yok.',rowWa:'WSJT-X Audio ve Tune',rowWaV:'Input ve Output ses aygıtı. Tune: modülasyonsuz taşıyıcıyla yayın; düğme kırmızı olur.',
 rowGame4V:'COM numaraları oyunda sabittir (IC-705 COM3-4, FT-891 COM5-6, Digirig COM7, IC-7300 COM8, IC-7610 COM9, IC-9700 COM10); Windows sırayla verir. IC-705 kılavuzunda USB hız ayarı yok: oyunda her hız kabul edilir. IC-7300/7610/9700: CI-V USB Baud Rate "Auto" iken her hız kabul edilir, sabit bir hıza ayarlarsan WSJT-X ile aynı olmalı. Bu üç telsizin USB ayrıntıları (COM adı, seçenek listeleri) doğrulanmadı. Telsiz DATA modunda sayılır. Sürücüsüz aygıt adları varsayımdır. Rig listesinde yalnız birkaç model var.',
 srch:['Değer','Oyunda','Kaynak'],gameRec:'Oyun tip kaydı: tipik bir ürün, belirli bir marka değil',
 rowPow:'{r} harici besleme',rowPowV:'{v} V; kaynak en az {a} A. Alışta {rx} A, yayında en çok {tx} A.',rowSock:'{r} soketleri',rowSockOk:'Yerler kılavuz çiziminden ölçüldü.',rowSockAp:'Yerler yaklaşık.',
 rowKey:'{r} {k} tuşu',keyV:{push:'Basınca açılır',hold:'{s} sn basılı tutunca açılır'},offV:{push:'basınca kapanır.',hold:'{s} sn basılı tutunca kapanır.'},onTop:' Tuş gövdenin üstünde.',rowPsuV:'{v} V · {a} A sürekli, {p} A tepe; markasız tip',len:' · {m} m',unv:' (doğrulanmadı)',
 rowAnt:'{b}; {w} W\'a kadar; besleme {c}.',rowMtr:'{lo}–{hi} MHz, {w} W\'a kadar, en az {mn} W. TX sol yanda, ANT sağ yanda.',rowGame:'Oyun değerleri',rowGameV:'Telsiz ekranı {f} MHz; antenin SWR\'ı {s}. Gerçek SWR kuruluma bağlıdır. Metre tuşu oyunda {k} sn basılı tutulur.',rowDummy:'Yapay yük',rowDummyV:'Görev 2\'de telsizler yapay yüke bağlı sayılır: antensiz yayın yapılmaz.',
 data:'Değerler TA3HX ShackVault {v} kataloğundan okunur. TA3HX ShackVault, bu oyun için TA3HX tarafından tutulan amatör telsiz ekipman kataloğudur: her değer üreticinin kılavuzundan ya da ürün sayfasından, çoğunda sayfa numarasıyla, aktarılır ve kaynağı tabloda yazar; kaynağı bulunamayan değer "doğrulanmadı" diye işaretlenir. Katalog ve oyun Claude (Anthropic) yardımıyla hazırlanıyor; her değişiklik depodaki AUDIT/LOG.md dosyasında kayıtlı.',srcS:'Kaynakları ve oyundaki karşılıklarını görmek için aç.',srcN:'{n} değer, alfabetik',dwE:'Bu görevde bu çekmece boş.',dw:{radio:'Telsizler',power:'Güç kaynakları',ant:'Antenler',tun:'Tunerler',pc:'Bilgisayar ve ağ',dccab:'Güç kabloları',coax:'Anten kabloları',cable:'Diğer kablolar',adp:'Adaptör ve konnektör',misc:'Diğer'},
 beta:['Oyun henüz beta sürümünde: bilinen sorunlar var.','Sorun bildir'],
 fam:{tools:'Telsizci araçları',coax:'Kablo veritabanı',rep:'Röleler',exam:'Sınav hazırlık',contacts:'AnyTone rehber',line:'Kod MIT · veri TA3HX ShackVault',src:'Kullanılan değerler',op:'İşleten:',legal:'Marka ve ürün adları sahiplerinindir; bu site hiçbir kurum ya da üreticiyle bağlantılı değildir. Bilgiler bilgi amaçlıdır, garanti verilmez.',legalLink:'Ticari markalar ve sorumluluk reddi'},
 acT:{dup:'Duplexer (iki bant ayırıcı)',tri:'Triplexer (üç bant ayırıcı)',mux:'Bant ayırıcı',mtr:'SWR/güç metre',sw:'Koaks anahtarı',rt:'Yönlendirici'},news:{h:'Yenilikler',cur:'Sürüm {v} · {d}',ver:'Sürüm {v}',upd:'Oyun güncellendi: sürüm {v}.'},legal:{tmH:'Ticari markalar',reg:'Sahibinin kendi belgesinde ® ile gösterilen adlar:',tm:['Bu oyunda geçen marka, ürün, kurum ve şirket adları (ör. Icom, Yaesu, Kenwood, AnyTone, Diamond, Comet, Digirig) sahiplerinin ticari markaları ya da tescilli ticari markaları olabilir ve yalnızca tanımlama amacıyla kullanılır.','Bu proje adı geçen hiçbir kurum ya da üreticiyle bağlantılı değildir; onlar tarafından desteklenmez, onaylanmaz ya da sponsor edilmez. Lisans bu adlar üzerinde herhangi bir hak vermez.'],dH:'Sorumluluk reddi',lic:['Amatör telsiz istasyonu kurup yayın yapmak lisans gerektirir: Türkiye\'de Kıyı Emniyeti Genel Müdürlüğü\'nün (KEGM) verdiği Amatör Telsizcilik Belgesi ve çağrı işareti, başka ülkelerde o ülkenin yetkili kurumunun lisansı. Bu oyun eğitim amaçlı bir simülasyondur ve lisans yerine geçmez. Gerçek bir kurulumda yürürlükteki mevzuata ve üreticinin talimatlarına uyun.','Sınava hazırlık: sinav.aprsagent.com'],d:['Bu bir oyundur, gerçek bir istasyonun kurulum kılavuzu değildir. Cihaz değerleri TA3HX ShackVault kataloğundan ve üretici belgelerinden derlenmiştir; doğrulanmamış değerler oyunda ve tabloda öyle işaretlidir. Aktarım hatası olabilir; kurulumdan önce cihazın kendi kılavuzuna bakın.','Elektrik ve anten işleri gerçek tehlike taşır. Lisans koşullarına, band planına ve güvenlik kurallarına uymak kullanıcının sorumluluğudur.','Cihaz çizimleri temsilîdir, ürün fotoğrafı değildir.','Dış bağlantılar üçüncü taraf sitelere gider; içeriklerinden bu site sorumlu değildir.','Bilgiler "olduğu gibi" sunulur. Doğruluk, eksiksizlik ya da belirli bir amaca uygunluk konusunda hiçbir garanti verilmez ve kullanımdan doğabilecek zararlardan sorumluluk kabul edilmez.']},
 disc:['QSO Ready bir oyundur, teknik danışmanlık değildir.','Marka ve model adları sahiplerinin ticari markalarıdır, yalnız cihazı tanımlamak için kullanılır; üreticilerle bağlantımız ya da onayları yoktur.','Bu bir beta sürümüdür: çizimler stilizedir. Kaynağı kılavuz olan soket yerleri kılavuz çiziminden ölçüldü. Cihazın kılavuzu her zaman önceliklidir.','Gerçek kurulumda sigorta, kutup ve lisans kurallarına uyun.','Hata bildir düğmesi yalnızca oyun durumunu (görev, adım, dil, ekran boyu) toplar; ad, e-posta ya da konum toplamaz. Göndermek senin seçimindir.']},
en:{tap:'Tapping works too: part first, then place.',vBoth:'All',vFront:'Front',vSock:'Sockets',vhb:'Front panels on top, rear panels right below. What you picked stays put.',ck:{coax:'Coax',usb:'USB',audio:'Audio',lan:'LAN',dc:'DC'},chan:'Cable channel',vhs:'Tap a socket to see its name and type.',dr:'Drawer',tasks:'Steps',reset:'Restart mission',next:'Next mission →',src:'Values used',dh:'Notice',onDesk:'on the bench',inTray:'in the tray',
 soon:'soon',radio:'radio',
 slot:{radio:'Radio slot',power:'Power shelf',ant:'Antenna slot',acc:'Accessory slot',pc:'Computer slot',ifc:'Interface slot',tun:'Tuner slot'},
 itemTun:'{lo}–{hi} MHz, up to {w} W. TRX {a}, ANT {b}. Tunes up to {m}:1; the DC and control cables are ignored in the game.',rowTunV:'{lo}–{hi} MHz, up to {w} W, tunes up to {m}:1 in the game',rowTunG:'Tuner (game rule)',rowTunGV:'The tuner is transparent in the line: radio → tuner TRX, tuner ANT → antenna (a meter may sit in between). The TUNE key tunes for the antenna and band at that moment with the radio on; a band change needs a new tune. When tuned the SWR is about 1.2. The listening sound follows the SWR (crackle → clear voice or FT8): the sound is a sketch made for the game.',pcN:'Laptop',pcName:'Laptop · Windows',
 itemPC:'Windows · {n} USB-A · WSJT-X installed.',itemIfc:'USB sound card and serial port on one USB-C. PTT: {p}. Jacks: {j}.',usbYes:' USB: CAT and a sound card.',usbNo:' USB: CAT; no sound card.',
 usbName:'USB cable · {x} ↔ {y}',chgName:'USB charge cable · {x} ↔ {y}',itemUsb:'Data and power · {m} m.',itemChg:'Charge only: no data lines · {m} m.',chgS:'charge',audName:'Audio/PTT cable · {b} {m}',itemAud:'{x} ↔ {y}: Digirig AUDIO ↔ FT-891 RTTY/DATA; audio in/out and PTT.',next2:'later mission',closed:'closed in this mission',
 face:{front:'Front',rear:'Rear',left:'Left side',right:'Right side',top:'Top',bottom:'Bottom'},
 psu:'Power supply',plugOf:'{r} plug',lead:{'+':'+ red','-':'− black'},mainsPlug:'Mains plug',term:'terminal',
 itemPsuR:'{v} V (knob sets {lo}–{hi} V) · {a} A max, {p} A peak. Switch, analog meter; the {a} A + − screw terminals are on the REAR.',add:{r:'Radio',a:'Antenna ({n}/3)'},dock:'Drawer',boxCab:' Comes with its own DC cable from the box.',itemAdp:'Adapter: {a} ↔ {b}. Put it on a socket first (drag or tap), then plug the cable into its other end. Adapters can be stacked.',onSock:'on a socket',itemTee:'T adapter: three SO-239, the middle one to the antenna, two to radios. It has no filter: when one radio transmits the other takes half the power on its antenna input and can burn out. Up to {hi} MHz.',itemSw:'{lo}–{hi} MHz · two-position switch, three SO-239: the antenna goes on the common socket, the radios on 1 and 2. Up to {w} W (one seller).',itemPsu:'{v} V · {a} A continuous, {p} A peak. Switch, V/A meter, + − terminals, {n} Powerpoles.',itemRad:'{v} V external power, at least {a} A. {rx} A receiving, {tx} A transmitting. Antenna socket {c}.',
 itemCab:'Supplied with the {r}: {r} plug ↔ red/black bare ends{f}.',fuse:', {a} A fuse',cabName:'{m} DC cable',itemPP:'Powerpole ↔ Powerpole, {mm} mm².',ppName:'Powerpole cable · {mm} mm²',
 coaxName:'{b} · {x} ↔ {y} · {m} m',itemCoax:'{use} Loss at {f} MHz ≈ {db} dB.',feedUse:'Reaches the antenna outside.',jumpUse:'Short bench link.',
 itemAnt:'{b} · up to {w} W · feed {c}.',itemMtr:'{lo}–{hi} MHz · up to {w} W · {c} sockets.',itemMux:'{w} W per port. The common ANT socket goes to the antenna.',
 qso:'QSO READY',lamps:['Power','Antenna','Link'],tray:'Cable tray',wall:'Outlet',ptt:'PTT',
 ms:{
  m1:{name:'First light',lv:'Mission 1 · Power up',h1:'First light',goal:'Pick a supply and a radio from the drawer. Plug the radio\'s own DC cable into the right sockets and switch things on. The mission ends when the radio\'s screen lights up.',
   how:['Pick from the drawer, drag to an empty slot','Plug the ends in the Sockets view','Flip the switch and press the radio\'s power key'],
   steps:()=>{const r=R1(),n=r?IT[r].d.model:'radio',c=r&&cabFor(r);return[['Put a supply on the shelf','The drawer has several supplies. Pick one that covers the current the radio draws on transmit and drag it to the Power shelf.'],['Put a radio on the bench',(PICK&&PICK.r?`Your pick: ${IT[PICK.r].d.model}. From the drawer into the empty Radio slot.`:'One of the drawer radios into the empty Radio slot.')],['Plug the mains plug in','The supply\'s cord into the wall outlet.'],
    ['Connect the DC cable',r?`${endName(CAB[c][0])} → ${n} ${fname(dcPort(IT[r].d).face).toLowerCase()} · ${dcPort(IT[r].d).label}; red end to +, black end to −.`:'The cable from the radio\'s own box.'],['Switch the supply on','The meter should read 13.8 V.'],
    ['Switch the radio on',r?`In the Front view, ${rule(IT[r].d).on==='hold'?'hold '+ctl(IT[r].d).label+' for '+nf(rule(IT[r].d).hold_s)+' s':'press '+ctl(IT[r].d).label}${ctl(IT[r].d).face==='top'?' (the key is on top of the body)':''}.`:'The power key in the Front view.']]},
   win:o=>`First light! The ${o.r} is on and the supply reads ${o.a} A. The Power lamp on the QSO Ready board is lit.`+' In the next mission a second radio joins the bench.'},
  m2:{name:'Two radios',lv:'Mission 2 · Power budget',h1:'Two radios, one supply',goal:()=>`The bench from Mission 1 is set up: the ${IT[A2()].d.model} is on. Add the ${IT[B2()].d.model}. When you transmit, the supply has to hold: how many amps does each radio draw, and how many does the supply give? In this mission the radios count as connected to a dummy load.`,
   how:['Put the second radio in the empty Radio slot','Plug its cable into the same terminals','Key up with PTT and watch the meter'],
   steps:()=>{const a=IT[A2()].d,b=IT[B2()].d,c=cabFor(B2());return[[`Put the ${b.model} on the bench`,'Into the empty Radio slot.'],[`Feed the ${b.model}`,`${endName(CAB[c][0])} → ${b.model} ${fname(dcPort(b).face).toLowerCase()} · ${dcPort(b).label}; leads onto the same terminals (a terminal takes two leads).`],
    [`Switch the ${b.model} on`,`${ctl(b).label}${rule(b).on==='hold'?': hold for '+nf(rule(b).hold_s)+' s':': press'}${ctl(b).face==='top'?' (on top of the body)':''}.`],[`Transmit on the ${b.model}`,'Press PTT and watch the supply\'s meter.'],[`Transmit on the ${a.model}`,'Press PTT and watch the supply\'s meter.'],
    ['Both on air at once','Both PTTs at once. What does the supply show?']]},
   win:o=>`Two radios, one supply. The ${o.a} draws ${o.ta} A on transmit, the ${o.b} ${o.tb} A: ${o.t} A in all. The supply gives ${o.c} A continuous and ${o.p} A peak: `+(o.v==='ok'?'it holds easily.':'it holds for broken-up speech like SSB, but both together are too much for continuous modes like FT8.')},
  m8:{name:'Network and remote',lv:'Mission 7 · Network and remote control',h1:'Put the radio on the network, run it remotely',goal:()=>`The bench has a computer and a network radio: one with a LAN socket or Wi-Fi. Put a router in, register both on it (LAN cable or Wi-Fi), switch on the radio's network control, connect HRD to the radio over the network, then start HRD Remote Server and try it from a remote client.`,
   how:['Put the router in; join the computer and the radio to it','Switch on Network Control in the radio; enter its IP and port in HRD','Start Remote Server on port 7805 and try the remote client'],
   steps:()=>[['Put the router on the bench','From the drawer to the Accessory slot.'],['Put the computer on the network','LAN cable: computer LAN socket → router. Or join Wi-Fi in the Network tab.'],['Put the radio on the network','LAN cable if it has a LAN socket, Wi-Fi in the Network tab if it has Wi-Fi; the radio must be on.'],['Switch on the radio\'s network control','Network tab → Network Control. Default is off.'],
    ['Connect HRD to the radio over the network','Pick the radio, enter the IP from the Network status and the control port (Icom: 50001).'],['Start Remote Server','HRD Remote Server, port 7805.'],['Try the remote client','Remote client test.']],
   win:o=>`You are on the network! The ${o.r} joined the router ${o.v==='lan'?'by LAN cable':'over Wi-Fi'}, HRD runs it at ${o.ip}:${o.p}, and Remote Server is open to a remote client on 7805. The radio can sit in another room: control comes over the network.`},
  m10:{name:'Two antennas',lv:'Mission 3 · Two antennas through a duplexer',h1:'One radio, two antennas',goal:()=>`The IC-705 has a single antenna socket that carries every band from HF to 70 cm. Two antennas hang outside: a vertical for HF and a GP-9 for 2 m / 70 cm. The splitter works backwards here: the radio goes on the common ANT socket, each antenna on the socket that passes its band. Pick the band with the band chips; make a short transmission on HF and on 2 m.`,
   how:['Put the two antennas and the splitter in place','Radio → splitter ANT socket (the shared end)','Each antenna on the socket that passes its band'],
   steps:()=>[['Hang the HF antenna outside','Antenna slot 1: CP-VU8 or 6BTV.'],['Hang the second antenna','Antenna slot 2: GP-9 (2 m / 70 cm).'],['Put the splitter on the bench','Accessory slot: the duplexer or the triplexer.'],['Connect the radio to the splitter ANT socket','A short coax (BNC → PL-259). ANT is the end both bands share.'],
    ['Plug the HF antenna line into the HF socket','Antenna FEED socket → the splitter socket that passes HF.'],['Plug the second antenna line into the right socket','GP-9 FEED → the socket that passes 2 m.'],['Make a short transmission on HF','Band chips: 20 m, then PTT.'],['Make a short transmission on 2 m','Band chips: 2 m, then PTT: the splitter sends each band to its own antenna.']],
   win:o=>`Done! The ${o.r} went out of one output to two antennas: the ${o.m} sent HF to the ${o.a} and 2 m to the ${o.b}. For three antennas you need a triplexer: set the number of antennas to 3.`},
  m11:{name:'Three antennas',lv:'Mission 3 · Three antennas through a triplexer',h1:'One radio, three antennas',goal:()=>`Three antennas hang outside: a vertical for HF, a vertical for 2 m and a vertical for 70 cm. The radio still has a single antenna socket. The triplexer splits it three ways: LOW passes HF, MID passes 2 m, HIGH passes 70 cm. A duplexer is not enough here: it has two sockets and 2 m and 70 cm go through the same one. Pick the band with the band chips; make a short transmission on all three bands.`,
   how:['Put the three antennas and the triplexer in place','Radio → triplexer ANT socket (the shared end)','Each antenna on the socket that passes its band'],
   steps:()=>[['Hang the three antennas outside','Slot 1: HF (6BTV or CP-VU8). Slot 2: 2 m. Slot 3: 70 cm.'],['Put the triplexer on the bench','Accessory slot: the MX-2000 (ANT, LOW, MID, HIGH).'],['Connect the radio to the triplexer ANT socket','A short coax. ANT is the end all three bands share.'],
    ['Plug the HF antenna line into LOW','Antenna FEED socket → LOW (HF).'],['Plug the 2 m antenna line into MID','Antenna FEED socket → MID (2 m).'],['Plug the 70 cm antenna line into HIGH','Antenna FEED socket → HIGH (70 cm).'],
    ['Make a short transmission on HF','Band chips: 20 m, then PTT.'],['Make a short transmission on 2 m','Band chips: 2 m, then PTT.'],['Make a short transmission on 70 cm','Band chips: 70 cm, then PTT: three bands, three antennas, one output.']],
   win:o=>`Done! The ${o.r} went out of one output to three antennas: the ${o.m} sent HF to the ${o.a}, 2 m to the ${o.b} and 70 cm to the ${o.c}.`},
  m12:{name:'One antenna, two radios',lv:'Mission 2 · Coax switch',h1:'One antenna, two radios',goal:()=>`You have two radios (an IC-705 and an IC-7300) and one antenna. A coax switch lets both use it: the antenna goes on the common (COM) socket, the radios go on sockets 1 and 2, and the knob picks which radio is connected. Two radios never transmit at once: try one, then turn the switch and try the other.`,
   how:['Put the antenna and the switch in place','Each radio on its own socket (1 and 2)','Antenna on COM; pick with the knob'],
   steps:()=>[['Hang the antenna outside','Antenna slot: CP-VU8 or 6BTV.'],['Put the switch on the bench','Accessory slot: the CX-210A.'],['Connect the IC-705 to switch socket 1','A short BNC → PL-259 coax.'],['Connect the IC-7300 to switch socket 2','A short PL-259 → PL-259 coax.'],['Connect the antenna to COM','The long feed line: antenna FEED socket → COM.'],['Make a short transmission with the selected radio','Band chips: 20 m; whichever radio sits on the selected socket transmits.'],['Turn the knob and transmit with the other radio','Switch in the other position, other radio: same antenna, one at a time.']],
   win:o=>`Done! One antenna, two radios: the ${o.a} and the ${o.b} took turns on the same ${o.n} through the ${o.m}. The switch connects only one at a time: if both radios transmit together, one takes the other's power.`},
 m9:{name:'Tuner',lv:'Mission 8 · Tuner and tuning',h1:'Tune the wire antenna',goal:()=>`Outside the window hangs a long wire antenna that suits no band. The radio is on ${BAND()}. Listen first: the line gives nothing but crackle. Then put a tuner between the antenna and the radio, tune, and hear how the sound clears.`,
   how:['Put the wire and the tuner in place','Antenna → tuner ANT, tuner TRX → radio','Listen: crackle. TUNE: the sound clears'],
   steps:()=>[['Hang the wire outside the window','From the drawer to the Antenna slot: the end-fed wire.'],['Put the tuner on the bench','Tuner slot: AH-705 or the generic automatic tuner.'],['Connect the feed line to the tuner','Wire FEED socket → tuner ANT (the long coax).'],['Connect the radio to the tuner TRX','A short coax; mind the connector types (BNC or SO-239).'],
    ['Listen: hear the crackle','The Listen button in the band bar. An untuned wire: the SWR is far too high.'],['Tune the tuner','The tuner TUNE key. The radio must be on.'],['Listen: the sound is clear','The crackle is gone: speech or FT8 comes through.'],['Make a short transmission','PTT: with the tuner tuned the SWR is low.']],
   win:o=>`Tuned! The ${o.t} matched the ${o.a} on ${o.b} for the ${o.r}: SWR from ${o.s}:1 to about 1.2. The crackle is gone and the sound is clear. If you change band, you must tune again.`},
  m7:{name:'One antenna',lv:'Mission 2 · Duplexer and triplexer',h1:'Two radios, one antenna',goal:()=>`Two radios sit on the bench: the IC-7300 for HF and the TM-V71A for 2 m / 70 cm. Outside there is one CP-VU8. Join both to that one antenna with a splitter: the drawer holds a duplexer and a triplexer, and only one is right for the job. Pick the band with the band chips and make a short transmission on each band.`,
   how:['Put the antenna and the splitter in place','Feed line from the antenna to the splitter ANT socket','Plug each radio into the splitter socket that passes its band'],
   steps:()=>[['Put the antenna up','From the drawer to the Antenna spot outside the window.'],['Put the splitter on the bench','Duplexer or triplexer: into the Accessory slot.'],['Connect the feed line','Antenna FEED socket → splitter ANT socket.'],
    ['Connect the VHF/UHF radio','TM-V71A antenna socket → the splitter socket that passes 2 m and 70 cm.'],['Connect the HF radio','IC-7300 antenna socket → the splitter HF socket (LOW).'],['Transmit with the IC-7300','On an HF band (20 m), PTT.'],['Transmit on 2 m with the TM-V71A','Pick 2 m in the band chips, then PTT.'],['Transmit on 70 cm with the TM-V71A','Pick 70 cm in the band chips, then PTT.']],
   win:o=>`One antenna, two radios! ${o.m}: the ${o.a} carries HF and the ${o.b} carries 2 m and 70 cm to the same antenna, and each signal is split off inside the box. A triplexer would have cut either 2 m or 70 cm from the dual-band radio's single socket: the duplexer is the right tool here.`},
  m3:{name:'Antenna',lv:'Mission 3 · Antenna and SWR',h1:'Connect the antenna, read the SWR',goal:()=>`Put the antenna up outside the window and bring the feed line in. Put an SWR meter in between: does the radio's power go into the antenna, or come back? The radio's display shows ${nf(GAME.mhz)} MHz. If you like, you may also put a tuner in the line (optional); it helps if you pick 80 m.`,
   how:['Put the antenna and the SWR meter in place','Radio → meter TX, meter ANT → antenna','Switch the meter on, key up briefly with PTT'],
   steps:()=>{const r=R1(),d=r&&IT[r].d,ap=d&&antPort(d);return[['Put the antenna up','From the drawer to the Antenna slot outside the window.'],['Plug the feed line into the antenna','One end of a coax cable into the antenna\'s FEED socket.'],
    ['Put an SWR meter on the bench','Into the Accessory slot.'],['Connect the radio to the meter\'s TX',d?`${d.model} ${fname(ap.face).toLowerCase()} · ${ap.label} (${connName(ap.conn)}) → meter TX.`:'The radio\'s antenna socket → meter TX.'],
    ['Connect the meter\'s ANT to the antenna','The other end of the feed line → meter ANT.'],['Switch the meter on','Hold the red POWER key.'],['Key up and read the SWR','PTT: the meter shows power and SWR.']]},
   win:o=>`Antenna ready! The ${o.r} gives ${o.w} W and the ${o.m} reads SWR ${o.s} at ${o.f} MHz. The closer the SWR is to 1, the more power goes into the antenna and the less comes back to the radio.`},
  m4:{name:'Link slot',lv:'Mission 4 · Computer link',h1:'Connect the radio to the computer',goal:()=>`The station from Mission 3 is set up${R1()?': the '+IT[R1()].d.model+' is on the antenna':''}. Now let WSJT-X on the computer run the radio: read the frequency, take the audio and key up with Tune. The computer's screen is in the panel below the scene.`,
   how:['Put the computer on the bench, plug cables in the Sockets view','Device Manager, WSJT-X and the radio menu','Test CAT first, then Tune'],
   steps:()=>{const r=R1(),d=r&&IT[r].d,u=d&&d.ports.find(p=>p.sig==='usb');return[['Put the computer on the bench','From the drawer to the Computer slot.'],['Connect the radio to the computer',u?`A USB cable from the ${d.model} ${fname(u.face).toLowerCase()} · ${u.label} socket to the computer.`:'A USB cable from the radio\'s USB socket to the computer.'],
    ['Make the radio\'s ports show up','Device Manager: the radio\'s ports should appear under "Ports".'],['Get a green Test CAT','WSJT-X › Radio: radio, port and speed. WSJT-X should read the frequency.'],
    ['Bring the receive audio in','WSJT-X › Audio › Input: signals should show on the waterfall.'],['Key up with Tune','WSJT-X Tune: the radio should transmit and the meter show power.']]},
   win:o=>`Link up! WSJT-X talks to the ${o.r} on ${o.p} at ${o.b} bps, PTT ${o.t}, audio goes to ${o.o}. Tune gave ${o.w} W. All three lamps on the QSO Ready board are lit.`},
  sb:{name:'Sandbox',lv:'Free mode',h1:'Build your own station',goal:'Everything in the drawer is yours: radios, supplies, antennas, cables, the computer. The Log flow panel is open below too: set up QSO paths and cloud uploads as you like. No goal, no clock. The list below shows how far your station has come. Try whatever you like; Restart the mission clears the bench.',
   how:['Take anything from the drawer','Plug cables in the Sockets view','Computer panel: drivers, WSJT-X, HRD, radio menu'],
   steps:()=>[['Radio on','Power, cable, switch, power key.'],['Antenna chain complete','Coax from the radio to the antenna.'],['Test CAT green','WSJT-X › Radio.'],['Signals in the waterfall','WSJT-X › Audio › Input.'],['Tune: radio on air','WSJT-X › Tune.'],['SWR meter reads','A meter in the chain that fits the band.']],
   win:o=>''},
  m6:{name:'Log flow',lv:'Mission 6 · Log flow',h1:'One door to the log, one uploader per cloud',goal:()=>`QSOs flow from the programs into HRD Logbook and from there to the cloud services. Right now some QSOs enter the log twice, some never arrive, and two programs upload to some services. Find the duplicates and the missing QSOs, fix them, and check each program with Test.`,
   how:['QSO path: how each program writes to the log','Cloud upload: which program uploads to each service','The Test buttons show the result'],
   steps:()=>[['WSJT-X and JS8Call: the QSO enters the log once','QSO path › Test: 1 ✓.'],['DM780 and SDR-Control also log once','QSO path › Test: 1 ✓.'],['One uploader per cloud','Cloud upload › Try upload. LoTW and QRZ are required, the others optional.']],
   win:o=>`One door, one uploader! Every QSO enters HRD Logbook once and each service gets uploads from only one program. No duplicates.`},
  m5:{name:'Radio control',lv:'Mission 5 · Radio control',h1:'One program opens the port',goal:()=>`The ${R1()?IT[R1()].d.model:'radio'} on the bench works and WSJT-X controls it. DM780 and JS8Call want the same radio. On the computer's Programs tab connect all three to the radio, then Tune from WSJT-X.`,
   how:['Programs tab: HRD Rig Control, DM780, JS8Call','The radio choice in WSJT-X settings','A Test button in every program'],
   steps:()=>[['HRD Rig Control opens the radio\'s port','Programs › HRD Rig Control › Connect.'],['WSJT-X sees the radio through HRD','WSJT-X › Radio › Test CAT.'],['DM780 connects to the radio','Programs › DM780 › Test.'],['JS8Call connects to the radio','Programs › JS8Call › Test.'],['Tune from WSJT-X','It must go on air through HRD.']],
   win:o=>`One door! HRD Rig Control opened ${o.p}; WSJT-X, DM780 and JS8Call reach the ${o.r} through it. Tune gave ${o.w} W.`},
  gun:{name:'Find the fault',lv:()=>`Daily · #${dayNo(S.meta.day||today())} · ${S.meta.day||today()}`,h1:'Find the fault',goal:()=>`This station worked fine yesterday: ${R1()?'the '+IT[R1()].d.model:'a radio'}, a vertical, an SWR meter and WSJT-X. Today it is broken in ${(S.meta.f||[]).length||4} places. No hints: try things, read the messages, fix them. It ends when Tune makes the meter read the SWR. New faults every day.`,
   how:['Check the parts, cables and settings','Moves count: plugs, keys, settings','Share your result at the end'],
   steps:()=>[['Radio on','Its screen should light up.'],['Test CAT green','WSJT-X › Radio › Test CAT.'],['Signals on the waterfall','WSJT-X › Audio › Input.'],['Tune: the meter reads power and SWR','WSJT-X › Tune.']],
   win:o=>`All found! ${o.n} faults, ${o.mv} moves, ${o.tm}. The ${o.r} is on air with ${o.w} W, SWR ${o.s}. New faults tomorrow.`},
 },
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
  nNoSsid:"Pick a network first.",nNoRouter:"There is no router: put the router on the bench first.",nWrong:"{s} is locked and you do not know its password. The router on the bench is {r}.",nJoinOff:"{d} is off: switch it on before it can join Wi-Fi.",nJoined:"{d} joined Wi-Fi: {s}.",nNcOn:"{r}: Network Control is on. The radio now listens for a connection from the network.",nNcOff:"{r}: Network Control is off.",
  nNoRig:"HRD: no radio selected.",nNoPc:"HRD is not on the network: connect the computer to the router (cable or Wi-Fi).",nNoRadio:"There is no network-capable radio on the bench.",nRigOff:"HRD could not connect: the {r} is off.",nRigNet:"HRD could not connect: the {r} is not on the router (LAN cable or Wi-Fi), so it has no address.",nRig:"HRD has {g} selected but the {r} answers at that address: wrong radio model.",nIp:"HRD could not connect: no radio at {ip}. The radio's IP is shown in the Network status.",nNc:"HRD could not connect: the {r} does not answer, Network Control is off (default: off).",nPort:"HRD could not connect: port {p} is not the radio's control port. On Icom: control 50001, serial 50002, audio 50003.",nHOk:"HRD connected to the {r} at {ip}:{p}. No cable: control comes over the network.",nHOff:"HRD disconnected.",
  nSrvNoHrd:"Remote Server did not start: it has no radio to share. HRD must be connected to the radio first.",nSrvNoPort:"Pick the Remote Server port first.",nSrvOk:"Remote Server is running: TCP {p}.",nSrvOff:"Remote Server stopped.",nTNoSrv:"The remote client could not connect: Remote Server is off.",nTPort:"The remote client calls 7805 but the server is on {p}: no answer.",nTNoHrd:"The remote client reached the server but radio control is down: HRD is not connected to the radio.",nTOk:"Remote client connected: the {r} shows {f} MHz. You can run the radio from another room.",
  tunOk:"{m} tuned for the {a} on {b}: the SWR fell from {s}:1 to about 1.2. (The radio sent a carrier for a few seconds.)",tunRev:"The tuner is connected backwards: TRX goes to the radio, ANT to the antenna.",tunOff:"The radio must be on to tune: the tuner tunes on the radio's carrier.",tNoChain:"The tuner is not in the line: radio → tuner TRX, tuner ANT → antenna (a meter may sit in between).",tunRange:"The {m} does not work at {f} MHz: its range does not cover it.",tunFar:"The {a} on {b} has an SWR of {s}:1: the tuner matches up to {m}:1, which is not enough here. Try another antenna or band.",
  swrBadT:"SWR {s}: the tuner is not tuned. Press the tuner's TUNE key.",swrBadR:"The {r} is on air but the SWR is {s}: the {a} does not suit {b}, and the radio cuts its power. Try another antenna, or put a tuner in the line.",txTun:"The {r} is on air through the tuner: SWR {s}.",
  placedBox:'The {n} is on the bench; its own DC cable from the box is in the cable tray.',adpOn:'{n} is on the socket. The cable end now has to fit "{c}".',adpOff:'{n} is off and back in the drawer.',adpBusy:'Unplug the cable on this socket first.',rDead:'The {r} is burnt out and will not power on. Take it off the bench and put a new one in.',rDmg:'The {a} transmitted; with no filter on the shared line {p} W went into the antenna input of the {b}. The {b} is dead. A receiver input takes only about {s} W (a game assumption). A duplexer/triplexer or a coax switch keeps two radios apart.',rSwap:'The {n} is off the bench; a new one can go in.',dmgTag:'DEAD',swL:'Switch in position {n}. Tap to turn it.',swPos:'Switch in position {n}: the common socket goes to whatever is on socket {n}.',swOff:'The {r} is on air but the switch is in the other position: it is in position {n}, and the {r} is on socket {m}. Turn the switch.',dxNoCom:'The {r} is on air but the radio is not on the splitter\'s common ANT socket. Run a short coax from the radio\'s antenna socket to the splitter ANT socket: ANT is the end both bands share.',dxNoAnt:'The {r} is on air on {b}, but there is no antenna on the splitter\'s {p} socket. {p} passes this band: run an antenna feed line to it.',dxBlock:'{m} passes {b} ({f} MHz) on none of its sockets.',dxOk:'The {r} is on air on {b}: the signal leaves the splitter on {p} for the {a}, SWR {s}. Same radio, same output.',
  mRev:'The meter is connected backwards: the reading is wrong. The manual says: TX to the radio, ANT to the antenna.',txAnt:'The {r} is on air straight into the antenna. No meter in between: no SWR reading.',swrOk:'{m}: {w} W, SWR {s}.',mxNoAnt:'The {r} is on air, but there is no path from the splitter ANT socket to the antenna. Run the feed line from the antenna FEED socket to the splitter ANT socket.',mxNoPort:'The {r} is not connected to the splitter. Run a short coax from the radio antenna socket to a splitter socket.',mxBlock:'The {r} is on {b} ({f} MHz) and plugged into {p}, but the {m} passes only {lo}–{hi} MHz there: the signal stops in the splitter and the power comes back. {tip}',tip2:'Find the socket that passes this band.',tip3:'A dual-band radio has one antenna socket: it needs a splitter that passes both bands through the same socket.',mxHot:'The {r} puts too much power into {p}: the limit is {w} W per port.',mxOk:'The {r} is on air on {b}: the {m} passed it through {p}, loss {il} dB, SWR {s}.',swrBad:'{m}: SWR {s}. The {a} does not suit {b}: the power does not go out, it comes back. Pick another antenna or another band.',
  catBusy:'Test CAT red: {p} is open in {o}. A serial port can be opened by only one program at a time.',catNoHrd:'Test CAT red: HRD Rig Control (localhost:7809) did not answer. It is not running or not connected to the radio.',catOkH:'Test CAT green: WSJT-X talks to the {r} through HRD Rig Control and read {f} MHz.',
  lgQ1:'{x}: the QSO entered HRD Logbook once.',lgQn:'{x}: the QSO entered HRD Logbook {n} times: duplicate.',lgQ0:'{x}: the QSO never reached HRD Logbook.',lgUok:'Upload: every service gets uploads from one program.',lgUdup:'{s}: {n} programs upload, the same QSO goes to the service more than once.',lgUnone:'{s}: no program uploads.',
  hNoPort:'HRD Rig Control: no radio port selected.',hGone:'HRD Rig Control: {p} is not in the list.',hPort:'HRD Rig Control: the radio did not answer on {p}.',hOff:'HRD Rig Control: the {r} is off, no answer.',hNoBaud:'HRD Rig Control: no speed selected.',hBaud:'HRD Rig Control: {p} goes to the right radio but nothing answers. Does {b} bps match the radio\'s CAT speed?',
  hOk:'HRD Rig Control opened {p}: the {r} is connected. Other programs can now connect to it (localhost:7809).',hOffMsg:'HRD Rig Control disconnected; the port is free.',pBusy:'{p} is open in {o}: access denied. A serial port can be opened by only one program at a time.',
  pNoSrc:'{x}: no radio connection selected.',pNoHrd:'{x}: HRD Rig Control (localhost:7809) did not answer. HRD is not connected to the radio.',pOk:'{x}: talks to the {r} on {p}.',pOkH:'{x}: talks to the {r} through HRD Rig Control.',pGone:'{x}: {p} is not in the list.',pPort:'{x}: the radio did not answer on {p}.',pOff:'{x}: the {r} is off, no answer.',
  drvOk:'{n} installed.',catOk:'Test CAT green: WSJT-X talks to the {r} on {p} and read {f} MHz.',catNoRig:'Test CAT red: no Rig selected.',catNoPort:'Test CAT red: no Serial Port selected.',catNoBaud:'Test CAT red: no Baud Rate selected.',
  catGone:'Test CAT red: {p} is not in the list. The port list follows the connected devices.',catPort:'Test CAT red: {p} = {n}. No answer came from this port.',catOff:'Test CAT red: the {r} is off, no answer.',
  catRig:'Test CAT red: WSJT-X asks in the {g}\'s language and the radio on the bench is the {r}. The answer was not understood.',catBaud:'Test CAT red: {p} goes to the right radio but no answer comes back. WSJT-X talks at {b} bps; is the radio\'s CAT rate the same?',
  menuSet:'{r} menu: {l} = {v}.',rxOk:'FT8 signals are flowing down the waterfall: {d} brings in the radio\'s audio.',rxNo:'The waterfall is empty: {d} does not bring in the radio\'s audio.',rxOff:'The waterfall is empty: the {r} is off.',
  tuneOff:'Tune off; the {r} is back on receive.',tNoR:'There is no radio on the bench.',tCat:'Tune did not start: WSJT-X has no CAT link to the {g} (Rig control error).',tNoOut:'Tune did not start: no audio Output selected.',tNoPtt:'Tune did not start: no PTT Method selected.',
  tCatPtt:'The Tune button is red but the {r} did not key up: PTT is by CAT, and there is no CAT link.',tVox:'The Tune button is red but the {r} did not key up: VOX is selected and VOX is not on in the radio.',tNoPport:'The Tune button is red but the {r} did not key up: no port selected for {m}.',
  tNoKey:'The Tune button is red but the {r} did not key up: the {m} line of {p} did not key the radio.',tNoAud:'The {r} is on air but the meter reads 0 W: the audio goes to {d} and does not reach the transmitter.',tNoAudM:'The {r} is on air but the meter reads 0 W: the audio goes to {d}, but the radio does not take USB audio into its transmitter. In the Menu tab set {l} ({u}) to USB.',
  tOk:'Tune: the {r} is on air. {m}: {w} W, SWR {s}.',tOkN:'Tune: the {r} is on air with {w} W.',tuneLost:'Tune stopped: the {r} is no longer keyed.',gunIntro:'Today there are {n} faults. Where you start is up to you.',copied:'Share text copied.',noCopy:'Could not copy: select the text in the box and copy it.',saved:'Card saved.',noSave:'Card not saved.'},
 fault:{mains:'The supply\'s plug was not in the outlet.',rev:'The DC leads were reversed.',small:'The 10 A supply could not carry the FT-891 on transmit.',dc:'The DC plug was not in the radio.',feed:'The feed line was not plugged into the antenna.',mrev:'The SWR meter was connected backwards.',mvu:'The meter on the bench was the V/U model: it does not read 14 MHz.',moff:'The SWR meter was off.',
  chg:'The USB cable was a charge-only cable.',drv:'The USB driver was not installed.',port:'WSJT-X was on the wrong COM port.',rig:'The wrong radio model was selected in WSJT-X.',baud:'The radio\'s CAT RATE did not match WSJT-X\'s speed.',ain:'WSJT-X was listening to the computer\'s microphone.',jack:'The DR-891 cable was in the Digirig\'s CAT jack.',aout:'WSJT-X was sending audio to the computer\'s speakers.',dmod:'DATA MOD on the IC-705 was MIC.',din:'DATA IN SELECT on the FT-891 was MIC.',ptt:'PTT was on the RTS line of the radio\'s CAT port.'},
 sh:{t:'Share card',copy:'Copy text',save:'Save card (PNG)',found:'Today\'s faults',ar:'faults',mv:'moves',st:'{r} station · {f} MHz',g:{pw:'POWER',ant:'ANTENNA',pc:'COMPUTER'}},
 snd:'Sound',cat:{t:'Catalog: TA3HX ShackVault',h:'Every part in the game comes from the TA3HX ShackVault database. All of them are listed here, with their data from TA3HX ShackVault.',q:'Search…',all:'All',n:'{n} records',more:'Showing the first {n}; narrow the search.',g:'in game',r:'record only',full:'full data',link:'Maker page',cl:'Close',ty:{transceiver:'Radio',cable:'Cable',antenna:'Antenna',adapter:'Adapter',power_supply:'Power supply',data_modem:'Data modem',rotator:'Rotator',tuner:'Tuner',meter:'Meter',multiplexer:'Duplexer/triplexer',interface:'Interface',computer:'Computer',software:'Software',router:'Router',coax_switch:'Coax switch'}},
 pick:{t:'Start: choose your station',h:'Pick the radio and the antenna. Hints and the ready-made bench follow your choice. Change it any time with the settings button at the top.',r:'Radio',a:'Antenna',go:'Start with this station',rnd:'Surprise me',skip:'Skip for now',now:'Your pick: {r} + {a}',b:'Choose station'},band:{act:'Active radio',ls:'Listen',m:{off:'',hiss:'Faint hiss: no antenna, or the line is not complete.',crackle:'Crackle: the SWR is far too high, almost no signal gets through.',weak:'Weak and noisy: speech sinks into the noise.',voice:'Clear audio: a station is talking.',ft8:'Clear: FT8 signals are coming in.'},t:'Band',h:'Pick the band to work on. If the antenna does not suit that band, the SWR goes up.',f:'{f} MHz'},bug:{b:'Report a bug',t:'Report a bug',k:'What kind?',kv:[['logic','Game logic is wrong (expected result did not happen)'],['ui','Look or touch problem'],['text','Text, translation or fact error'],['sound','Sound / vibration'],['data','Device data is wrong (TA3HX ShackVault)'],['other','Something else']],d:'What happened?',ph:'What were you trying to do, what did you expect, what happened?',ctx:'Added to the report automatically (no personal data):',cp:'Copy',dl:'Save as file',sd:'Send',ok:'Copied ✓',sent:'Sent ✓',no:'Could not copy: select the text and copy it.',cl:'Close',note:'The report holds only: mission, step, language, version, screen size and station state. No name, email or location. If you press Send, the report is visible only to the owner of the game (and people who can edit it).'},
 cons:{t:'Connections',hint:'Tap a row: that cable stands out, the others fade.',free:'free'},
 lg:{t:'Log flow',qso:'QSO path',up:'Cloud upload',test:'Test QSO',testU:'Try upload',fwd:'GridTracker forwards to HRD Logbook (2333)',opt:'optional',rt:{wsjtx:{gt:'GridTracker (UDP 2237)',hrd:'HRD Logbook (UDP 2333)'},js8:{gt:'GridTracker',hrd:'HRD Logbook (N1MM → 2333)'},dm:{hrd:'HRD Logbook (direct)'},sdrc:{hrd:'HRD Logbook (2333)'}}},
 net:{tab:"Network",t:"Network status",none:"No router. Put a router in the Accessory slot.",rt:"Router · Wi-Fi: {s}",off:"not on the network",lan:"cable · {p}",wifi:"Wi-Fi",ip:"IP {ip}",fixed:"fixed IP {ip}: the router gives no address",wt:"Wi-Fi",ssid:"pick a network",join:"Join",in:"Joined · {s}",lock:"locked",nct:"Radio Network Control",ncOn:"on",ncOff:"off",
  ht:"HRD Rig Control · over the network",rig:"Radio (TA3HX ShackVault list)",ipl:"Radio IP address",port:"Port",con:"Connect",dis:"Disconnect",up:"Connected · {ip}:{p}",down:"Not connected",st:"HRD Remote Server",son:"Start server",soff:"Stop server",sup:"Running · TCP {p}",sdown:"Off",test:"Remote client test",lst:"The list holds the {n} radios in TA3HX ShackVault; the real HRD list is longer.",
  lanName:"LAN cable · Cat5e · {m} m",itemLan:"RJ45 ↔ RJ45, {m} m. Joins the computer or a radio to the router.",itemRt:"{n} LAN ports and Wi-Fi ({s}). The router hands out the addresses (DHCP).",dhcp:"given by the router",nodhcp:"fixed, not given by the router",
  rowNet:"{r} network",rowNetV:"{k}; control {p}; address: {d}",rowRt:"{r}",rowRtV:"{n} LAN ports, Wi-Fi {s}, address range {a}, gateway {g}. Not a specific brand.",rowHn:"HRD network and remote control",rowHnV:"Game rule: HRD reaches the radio over the network by the radio's IP and control port, and the radio's Network Control must be on; HRD Remote Server opens to a remote client on TCP 7805. HRD's own documents do not confirm a direct HRD link to an Icom LAN radio: in practice Icom may need a bridge such as RS-BA1 or wfview.",rowHnS:"HRD: Remote Server (support.hamradiodeluxe.com/…/51000052485); Icom IC-7610 Basic Manual p. 59 (Network)"},
 pcp:{prg:'Programs',hport:'Radio port',hspeed:'Speed',hon:'Connect',hoff:'Disconnect',hup:'Connected · {p}',hdown:'Not connected',prad:'Radio connection',ptest:'Test',hrdSrc:'HRD Rig Control · localhost:7809',hnote:'WSJT-X talks to the radio through HRD Rig Control (Network Server localhost:7809); the serial port and speed are not used here.',t:'Computer',dev:'Device Manager',wsjt:'WSJT-X',menu:'{r} menu',menu0:'Radio menu',ports:'Ports (COM & LPT)',audio:'Audio inputs and outputs',other:'Other devices',drv:'Drivers',inst:'Install {n}',none:'none',mic:'Microphone',spk:'Speakers',noDrv:'no driver',noR:'There is no radio on the bench.',menuNote:'The radio counts as in DATA mode (WSJT-X Mode: Data/Pkt).',wf:'Waterfall',noIn:'No Input selected'},
 rowUsb:'{r} USB',rowUsbV:'Driver: {d}. Ports: {p}. Sound card: {a}.',noAud:'none',rowMenuV:'{p} · {o} · default {d}',rowPCV:'Windows laptop; 3 USB-A on the right side; sound device {a}.',rowDgV:'Sound card "{a}", serial port "{s}", PTT by {p}.',rowDgS:'USB-C at one end, AUDIO and CAT at the other.',
 rowLg:'QSO and upload rule',rowLgV:'A QSO enters the log by one route only (direct 2333 or GridTracker forwarding); each cloud service gets uploads from one program only. LoTW goes from HRD Logbook, signed by TQSL. In the game LoTW and QRZ are required, eQSL and Club Log optional.',rowHrd:'HRD Rig Control',rowHrdV:'The one program that opens the radio\'s port; WSJT-X, DM780 and JS8Call connect to it at localhost:7809 (WSJT-X Rig: Ham Radio Deluxe). In the game DM780/JS8Call can also pick a COM port directly; if it is already open, access is denied.',rowWs:'WSJT-X Radio',rowWsV:'Rig, Serial Port, Baud Rate ({b}), PTT Method ({m}) and port. Test CAT: green means a link, red none.',rowWa:'WSJT-X Audio and Tune',rowWaV:'Input and Output sound device. Tune: transmits an unmodulated carrier; the button turns red.',
 rowGame4V:'COM numbers are fixed in the game (IC-705 COM3-4, FT-891 COM5-6, Digirig COM7, IC-7300 COM8, IC-7610 COM9, IC-9700 COM10); Windows numbers them as they appear. The IC-705 manual has no USB speed setting: the game accepts any speed. IC-7300/7610/9700: with CI-V USB Baud Rate on "Auto" any speed is accepted; set to a fixed speed it must match WSJT-X. The USB details of these three radios (COM name, option lists) are unverified. The radio counts as in DATA mode. Device names before a driver is installed are assumed. The Rig list holds only a few models.',
 srch:['Value','In the game','Source'],gameRec:'Game type record: a typical product, not a specific brand',
 rowPow:'{r} external power',rowPowV:'{v} V; supply of at least {a} A. {rx} A receiving, up to {tx} A transmitting.',rowSock:'{r} sockets',rowSockOk:'Positions measured from the manual drawing.',rowSockAp:'Positions approximate.',
 rowKey:'{r} {k} key',keyV:{push:'Push to switch on',hold:'Hold {s} s to switch on'},offV:{push:'push to switch off.',hold:'hold {s} s to switch off.'},onTop:' The key is on top of the body.',rowPsuV:'{v} V · {a} A continuous, {p} A peak; unbranded type',len:' · {m} m',unv:' (not verified)',
 rowAnt:'{b}; up to {w} W; feed {c}.',rowMtr:'{lo}–{hi} MHz, up to {w} W, at least {mn} W. TX on the left side, ANT on the right side.',rowGame:'Game values',rowGameV:'Radio display {f} MHz; antenna SWR {s}. Real SWR depends on the installation. In the game the meter key is held for {k} s.',rowDummy:'Dummy load',rowDummyV:'In Mission 2 the radios count as connected to a dummy load: never transmit without an antenna.',
 data:'Values are read from the TA3HX ShackVault {v} catalogue. TA3HX ShackVault is the amateur radio equipment catalogue TA3HX keeps for this game: every value is taken from the maker\'s manual or product page, most with a page number, and the source is shown in the table; a value without a source is marked "unverified". The catalogue and the game are made with the help of Claude (Anthropic); every change is recorded in AUDIT/LOG.md in the repository.',srcS:'Open to see the sources and what each value does in the game.',srcN:'{n} values, A–Z',dwE:'This drawer is empty in this mission.',dw:{radio:'Radios',power:'Power supplies',ant:'Antennas',tun:'Tuners',pc:'Computer & network',dccab:'Power cables',coax:'Antenna cables',cable:'Other cables',adp:'Adapters & connectors',misc:'Other'},
 beta:['This game is in beta: there are known issues.','Report a problem'],
 fam:{tools:'Ham radio tools',coax:'Coax cables',rep:'Repeaters',exam:'Exam prep',contacts:'AnyTone contacts',line:'Code MIT · data TA3HX ShackVault',src:'Values used',op:'Operated by',legal:'Brand and product names belong to their owners; this site is not affiliated with any organisation or manufacturer. Information only, without warranty.',legalLink:'Trademarks and disclaimer'},
 acT:{dup:'Duplexer (two-band splitter)',tri:'Triplexer (three-band splitter)',mux:'Band splitter',mtr:'SWR/power meter',sw:'Coax switch',rt:'Router'},news:{h:'What\'s new',cur:'Version {v} · {d}',ver:'Version {v}',upd:'The game was updated: version {v}.'},legal:{tmH:'Trademarks',reg:'Names shown with ® in their owner\'s own documents:',tm:['Brand, product, organisation and company names in this game (e.g. Icom, Yaesu, Kenwood, AnyTone, Diamond, Comet, Digirig) may be trademarks or registered trademarks of their respective owners and are used only for identification.','This project is not affiliated with, endorsed, approved or sponsored by any organisation or manufacturer named. The licence grants no rights in these names.'],dH:'Disclaimer',lic:['Setting up an amateur radio station and transmitting requires a licence: in Türkiye the Amateur Radio Certificate and callsign issued by the Directorate General of Coastal Safety (Kıyı Emniyeti Genel Müdürlüğü, KEGM), elsewhere a licence from your country\'s authority. This game is an educational simulation and does not replace a licence. For a real installation, follow the regulations in force and the manufacturer\'s instructions.','Exam prep (Türkiye): sinav.aprsagent.com'],d:['This is a game, not an installation manual for a real station. Device values are compiled from the TA3HX ShackVault catalogue and manufacturer documents; unverified values are marked as such in the game and the table. Transcription errors are possible; check the device manual before you build.','Electrical and antenna work carries real danger. Staying within your licence, the band plan and safety rules is your responsibility.','Device drawings are representative, not product photographs.','External links lead to third-party sites; this site is not responsible for their content.','Information is provided "as is", without any warranty of accuracy, completeness or fitness for a particular purpose, and no liability is accepted for any damage arising from its use.']},
 disc:['QSO Ready is a game, not technical advice.','Brand and model names are trademarks of their owners, used only to identify devices; we are not affiliated with or endorsed by the makers.','This is a beta version: drawings are stylised. Socket positions sourced from a manual are measured from its drawing. The device manual always takes precedence.','In a real station, follow fuse, polarity and licence rules.','The report button gathers only game state (mission, step, language, screen size); no name, email or location. Sending is your choice.']}};

// ---- state: one save per mission ----
// mission bar: variants of one theme share a button; ＋1 / －1 step through them (one antenna, two, three; two ways to share an antenna)
const DN={m1:1,m2:2,m7:2,m12:2,m3:3,m10:3,m11:3,m4:4,m5:5,m6:6,m8:7,m9:8};// shown mission number: variants share the number of their group, so the bar has no gaps
const MGROUPS=[{ids:['m3','m10','m11'],opts:['1','2','3']},{ids:['m2','m7','m12'],opts:[0,1,2]}];
const GTXT={tr:[{name:'Anten',lab:'Anten sayısı:'},{name:'Telsiz',lab:'Telsiz görevi:',o:['Güç bütçesi','Bölücü','Koaks anahtarı']}],en:[{name:'Antenna',lab:'Number of antennas:'},{name:'Radio',lab:'Radio mission:',o:['Power budget','Splitter','Coax switch']}]};
const STYPE={r1:'radio',r2:'radio',pw:'power',ant:'ant',ant2:'ant',ant3:'ant',acc:'acc',pc:'pc',ifc:'ifc',tun:'tun'},SKEY='qsor-p4';
let CUR='m1',L0='tr',WON={},SAVE={},PICK=null,PICKOPEN=false;
const blank=()=>({sw:{},dead:{},adp:{},add:{},act:null,view:'both',focus:null,band:null,place:{r1:null,r2:null,pw:null,ant:null,ant2:null,ant3:null,acc:null,pc:null,ifc:null,tun:null},tun:{k:null},out:{},att:{},on:{},tx:{},trip:false,won:false,hotTip:false,flags:{},meta:{},msg:null,
 pc:{drv:[],rig:'',port:'',baud:'',ptt:'',pport:'',ain:'',aout:'',tab:'dev',cat:null,tune:false,hrd:{port:'',baud:'',on:false},dm:'',js:'',dmok:null,jsok:null,held:{}},menu:{},net:{w:{},ws:{},nc:{},hrd:{rig:'',ip:'',port:'',on:false},srv:{on:false,port:''}},log:{src:{},fwd:false,up:{},tested:{}}});
function fresh(mid){const m=MISSIONS.find(x=>x.id===mid),s=blank(),st=m.start?m.start():{};for(const k of['place','out','att','on','meta','pc','menu','net','tun','log'])Object.assign(s[k],st[k]||{});if(st.msg)s.msg=st.msg;if(st.band)s.band=st.band;return s}
let S=blank(),sel=null,G={socks:[],slots:{},tray:null};
try{const v=JSON.parse(localStorage.getItem(SKEY)||'null');if(v&&v.cur){CUR=MISSIONS.some(m=>m.id===v.cur&&!m.soon)?v.cur:'m1';L0=v.L||'tr';WON=v.won||{};SAVE=v.save||{};PICK=v.pick||null}}catch(e){}
try{const h=window.claude?.hot?.data;if(h&&h.cur){CUR=h.cur;L0=h.L;WON=h.won||{};SAVE=h.save||{};PICK=h.pick||null}}catch(e){}
const okS=v=>v&&v.place&&v.out&&v.att&&v.on&&v.flags&&v.meta;
const load=mid=>okS(SAVE[mid])&&(mid!=='gun'||SAVE[mid].meta.day===today())?{...blank(),...SAVE[mid],place:{...blank().place,...SAVE[mid].place},pc:{...blank().pc,...(SAVE[mid].pc||{})},net:{...blank().net,...(SAVE[mid].net||{})},tun:{...blank().tun,...(SAVE[mid].tun||{})},view:SAVE[mid].view==='sock'?'sock':'both'}:fresh(mid);
S=load(CUR);
const persist=()=>{SAVE[CUR]=S;const v={cur:CUR,L:L0,won:WON,save:SAVE,pick:PICK};try{localStorage.setItem(SKEY,JSON.stringify(v))}catch(e){}return v};
try{window.claude?.hot?.snapshot?.(()=>persist())}catch(e){}

const t=()=>T[L0],esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fill=(s,o)=>s.replace(/\{(\w+)\}/g,(_,k)=>o[k]??'');
const nf=v=>{const s=String(Math.round(v*1000)/1000);return L0==='tr'?s.replace('.',','):s};
const fname=f=>t().face[f]||f;
const slotOf=d=>Object.keys(S.place).find(k=>S.place[k]===d);
const radios=()=>['r1','r2'].map(k=>S.place[k]).filter(Boolean);
const freeR=()=>M().open.find(k=>STYPE[k]==='radio'&&!S.place[k]);
function rFull(k){return IT[k].d.brand+' '+IT[k].d.model}// function declarations: missions may start at load
const rName=k=>IT[k].d.model,dName=k=>IT[k].kind==='pc'?t().pcN:IT[k].d.model;
// devices on the bench that have a Sockets view: radios, then the computer and the interface
const desk=()=>[...radios(),...['pc','ifc'].map(k=>S.place[k]).filter(Boolean),...(S.place.pw&&IT[S.place.pw].d.ports.some(q=>q.face==='rear'&&q.pos&&q.sig==='dc')?[S.place.pw]:[])];
const deskDev=()=>desk().filter(k=>IT[k].kind!=='power');
const menuV=rk=>{const o={};(IT[rk].d.menu||[]).forEach(m=>o[m.id]=(S.menu[rk]||{})[m.id]??m.default);return o};
const audName=(id,dir)=>{const L=t().pcp;if(!id)return'—';const n=id==='rtk'?IT.pc.d.pc.audio:IT[id].d.usb.audio;return(dir==='out'?L.spk:L.mic)+' ('+n+')'};
const RO=k=>{const d=IT[k].d,c=ctl(d);return{r:d.model,m:d.model,k:c.label,s:nf(rule(d).hold_s)}};
const connName=c=>CONN[c]?CONN[c][L0]:c;
const sc=c=>SHORTC[c]||connName(c);
function itemName(k){const i=IT[k],d=i.d,L=t();
 if(i.kind==='pc')return L.pcName;if(i.kind==='ifc')return d.model;
 if(i.kind==='power')return L.psu+' · '+d.output.a_cont+' A';
 if(i.kind==='cable'){const cb=d.cable,x=sc(cb.ends[0]),y=sc(cb.ends[1]);if(cb.kind==='usb')return fill(cb.data===false?L.chgName:L.usbName,{x,y});if(cb.kind==='audio')return fill(L.audName,{b:d.brand,m:d.model.split(' ')[0]});if(cb.kind==='coax')return fill(L.coaxName,{b:DEV[cb.base]?DEV[cb.base].model:'Coax',x:sc(cb.ends[0]),y:sc(cb.ends[1]),m:nf(cb.len_m)});if(cb.kind==='lan')return fill(L.net.lanName,{m:nf(cb.len_m)});if(!forR(d))return fill(L.ppName,{mm:nf(cb.mm2)});return fill(L.cabName,{m:(d.model.match(/supplied with (.+?)\)/)||[])[1]||short(d)})}
 return d.brand+' '+d.model}
// v46: an accessory's description starts with what it is (duplexer, triplexer, SWR meter, coax switch)
function accType(k){const i=IT[k];if(i.kind!=='acc')return'';const d=i.d,A=t().acT;if((d.rf||{}).tee)return'';if(d.type==='coax_switch')return A.sw;if(d.type==='router')return A.rt;
 if(d.type==='multiplexer'){const n=d.ports.filter(p=>p.id!=='ant').length;return n===2?A.dup:n===3?A.tri:A.mux}return A.mtr}
function itemDesc(k){const a=accType(k),x=itemDesc0(k);return a?a+' · '+x:x}
function itemDesc0(k){const i=IT[k],d=i.d,L=t();
 if(i.kind==='adp')return fill(L.itemAdp,{a:connName(d.cable.ends[0]),b:connName(d.cable.ends[1])});
 if(i.kind==='power'&&!d.ports.some(p=>p.conn==='dc-pp'))return fill(L.itemPsuR,{v:nf(d.output.v_nom),a:d.output.a_cont,p:d.output.a_peak,lo:d.output.v_adj?d.output.v_adj[0]:'',hi:d.output.v_adj?d.output.v_adj[1]:''});
 if(i.kind==='power')return fill(L.itemPsu,{v:nf(d.output.v_nom),a:d.output.a_cont,p:d.output.a_peak,n:d.ports.filter(p=>p.conn==='dc-pp').length});
 if(i.kind==='radio')return fill(L.itemRad,{v:nf(d.power_in.v_nom),a:d.power_in.psu_min_a,rx:nf(d.power_in.rx_a),tx:nf(d.power_in.tx_a_max),c:sc(antPort(d).conn)})+(isPC()&&d.usb?(d.usb.audio?L.usbYes:L.usbNo):'')+(M().free&&SUP(k)?L.boxCab:'');
 if(i.kind==='pc')return fill(L.itemPC,{n:d.ports.filter(p=>p.conn==='usb-a').length});
 if(i.kind==='ifc')return fill(L.itemIfc,{p:d.usb.ptt,j:d.ports.filter(p=>p.conn==='jack35').map(p=>p.label).join(', ')});
 if(i.kind==='ant')return fill(L.itemAnt,{b:d.bands.join(' '),w:d.rf.max_w,c:sc(d.ports[0].conn)});
 if(i.kind==='tun')return fill(L.itemTun,{lo:nf(d.rf.range_mhz[0][0]),hi:nf(d.rf.range_mhz[d.rf.range_mhz.length-1][1]),w:d.rf.max_w,a:sc(port(d,'trx').conn),b:sc(port(d,'ant').conn),m:nf(d.rf.match_swr_max)});
 if(i.kind==='acc'&&d.type==='router')return fill(L.net.itemRt,{n:d.ports.length,s:d.network.ssid});
 if(i.kind==='acc'&&(d.rf||{}).tee)return fill(L.itemTee,{hi:nf(d.rf.range_mhz[0][1])});
 if(i.kind==='acc'&&d.type==='coax_switch')return fill(L.itemSw,{lo:nf(d.rf.range_mhz[0][0]),hi:nf(d.rf.range_mhz[0][1]),w:d.rf.max_w});
 if(i.kind==='acc'&&d.type==='multiplexer')return d.ports.filter(p=>p.id!=='ant').map(p=>p.id.toUpperCase()+' '+nf(p.range_mhz[0][0])+'–'+nf(p.range_mhz[0][1])).join(' · ')+' MHz · '+L.itemMux.replace('{w}',d.rf.max_w_cw||d.rf.max_w);
 if(i.kind==='acc'){const r=d.rf.range_mhz[0];return fill(L.itemMtr,{lo:nf(r[0]),hi:nf(r[1]),w:d.rf.max_w,c:sc(port(d,'tx').conn)})}
 const cb=d.cable;if(cb.kind==='lan')return fill(L.net.itemLan,{m:nf(cb.len_m)});if(cb.kind==='usb')return fill(cb.data===false?L.itemChg:L.itemUsb,{m:nf(cb.len_m)});if(cb.kind==='audio')return fill(L.itemAud,{x:connName(cb.ends[0]),y:connName(cb.ends[1])});
 if(cb.kind==='coax'){const db=lossDb(k);return fill(L.itemCoax,{use:cb.len_m>=GAME.feedMin?L.feedUse:L.jumpUse,f:nf(GAME.mhz),db:db==null?'?':nf(Math.round(db*100)/100)})}
 if(!forR(d))return fill(L.itemPP,{mm:nf(cb.mm2)});
 return fill(L.itemCab,{r:forR(d),f:cb.fuse_a?fill(L.fuse,{a:cb.fuse_a}):''})}
function endName(e){const L=t();if(e==='cord')return L.mainsPlug;const n=END[e],d=IT[n.cab].d;
 if(n.leg)return L.lead[n.leg.pol]+(Object.keys(CAB).filter(c=>S.out[c]&&!isCoax(c)).length>1?' · '+forR(d):'');
 if(forR(d))return fill(L.plugOf,{r:forR(d)});
 if(d.cable.kind==='usb')return sc(n.conn)+' · '+(d.cable.data===false?L.chgS:nf(d.cable.len_m)+' m');if(d.cable.kind==='audio')return sc(n.conn)+' · '+d.model.split(' ')[0];
 const cb=d.cable,same=cb.ends[0]===cb.ends[1];return sc(n.conn)+(cb.len_m?' · '+nf(cb.len_m)+' m':' · '+nf(cb.mm2)+' mm²')+(same?' · '+(n.j+1):'')}
const sockPort=id=>{const[d,p]=id.split('.');return port(IT[d].d,p)};
const sockName=id=>{if(id==='wall')return t().wall;const[d]=id.split('.'),p=sockPort(id);return IT[d].kind==='power'?t().psu+' '+p.label+(p.conn==='dc-term'?' '+t().term:''):dName(d)+' '+p.label};
// adapters stacked on a socket change the connector a cable end has to fit (S.adp[socket]=[{k,f}], f = which adapter end is on the socket side)
const adpOf=id=>{try{return(S.adp||{})[id]||[]}catch(e){return[]}};
const sockConn=id=>{if(id==='wall')return'schuko-f';const a=adpOf(id);if(a.length){const l=a[a.length-1];return IT[l.k].d.cable.ends[1-l.f]}return sockPort(id).conn};
const holders=sid=>Object.keys(S.att).filter(e=>S.att[e]===sid);
const capOf=sid=>sid==='wall'?1:(CAP_N[sockConn(sid)]||1);
const psuOut=sid=>!!sid&&!!S.place.pw&&sid.startsWith(S.place.pw+'.')&&sockPort(sid).dir==='out';

// ---- power path, and the RF path radio → (meter) → antenna ----
function rfEv(){const rk=R1(),mk=S.place.acc,ak=S.place.ant,Lk={};
 for(const c in CAB)if(S.out[c]&&isCoax(c)){const[a,b]=CAB[c].map(e=>S.att[e]);if(a&&b){Lk[a]=b;Lk[b]=a}}
 let swi=null;
 if(mk&&(IT[mk].d.type==='coax_switch'||(IT[mk].d.rf||{}).tee)){const by={};for(const k of radios()){const q=Lk[k+'.'+antPort(IT[k].d).id];if(q===mk+'.p1'||q===mk+'.p2')by[k]=q.slice(mk.length+1)}const sel=(IT[mk].d.rf||{}).tee?(by[rk]||'p1'):(S.sw||(S.sw={}))[mk]||'p1';
  const A=Lk[mk+'.'+sel],B=Lk[mk+'.com'];swi={mk,sel,by,B,mine:rk&&by[rk],off:!!rk&&!!by[rk]&&by[rk]!==sel};if(A&&B){Lk[A]=B;Lk[B]=A}}
 const tk=S.place.tun;let tun=null;
 if(tk){const A=Lk[tk+'.trx'],B=Lk[tk+'.ant'],raS=rk&&rk+'.'+antPort(IT[rk].d).id,mtS=mk&&mk+'.tx',afS=ak&&ak+'.feed';tun={tk,trx:A,ant:B,linked:!!A&&!!B,rev:false};
  if(A&&B){tun.rev=A===afS||B===raS||B===mtS;Lk[A]=B;Lk[B]=A}}// radio -> tuner -> antenna behaves like one cable for the rest of the path logic
 const pe=s=>s&&Lk[s],ra=rk&&rk+'.'+antPort(IT[rk].d).id,mt=mk&&mk+'.tx',ma=mk&&mk+'.ant',af=ak&&ak+'.feed';
 const r2m=!!mt&&pe(ra)===mt,m2a=!!af&&pe(ma)===af,direct=!!af&&pe(ra)===af,rev=!!ma&&pe(ra)===ma&&!!af&&pe(mt)===af;
 return{sw:swi&&{...swi,ant:!!af&&swi.B===af},rk,mk,ak,ra,mt,ma,af,tun,r2m,m2a,direct,rev,thru:r2m&&m2a,ok:(r2m&&m2a)||direct||rev,feedAt:!!af&&holders(af).length>0}}
// what the computer sees and what works: COM ports, sound devices, CAT, receive audio, transmit audio, PTT
function pcEv(){const pk=S.place.pc;if(!pk)return null;const seen=[],chg=[],ports=[],audio=[],unk=[];
 for(const c in CAB){const cb=IT[c].d.cable;if(!S.out[c]||cb.kind!=='usb')continue;const a=CAB[c].map(e=>S.att[e]);if(!a[0]||!a[1])continue;
  const i=a.findIndex(x=>x.startsWith(pk+'.'));if(i<0||a[1-i].startsWith(pk+'.'))continue;const o=a[1-i],dk=o.split('.')[0];
  if(!slotOf(dk)||!IT[dk].d.usb||sockPort(o).sig!=='usb')continue;(cb.data===false?chg:seen).push(dk)}
 for(const dk of seen){const u=IT[dk].d.usb;if(u.audio)audio.push({id:dk,name:u.audio});
  if(S.pc.drv.some(n=>(DRV.find(x=>x.n===n)||{}).chip===u.chip))u.serial.forEach((p,j)=>ports.push({com:'COM'+(COM0[dk]+j),dk,sid:p.id,name:p.name,role:p.role}));else unk.push(dk)}
 const rk=R1(),pc=S.pc,mn=rk?menuV(rk):{},lk=rk&&LINK[IT[rk].d.id]||{},PO=n=>ports.find(p=>p.com===n),cp=PO(pc.port),bd=lk.baud?mn[lk.baud]:null;
 const HR=pc.hrd||{},hp=PO(HR.port),held=pc.held||{},hrdUp=!!HR.on&&held[HR.port]==='hrd'&&!!hp&&!!rk&&hp.dk===rk&&hp.role==='cat'&&!!S.on[rk]&&(!bd||bd==='Auto'||bd===HR.baud),hold=held[pc.port];
 const catWhy=!pc.rig?'catNoRig':pc.rig===HRDR?(hrdUp?'':'catNoHrd'):hold&&hold!=='wsjtx'?'catBusy':!pc.port?'catNoPort':!cp?'catGone':!pc.baud?'catNoBaud':!rk||cp.dk!==rk||cp.role!=='cat'?'catPort':!S.on[rk]?'catOff':pc.rig!==rFull(rk)?'catRig':bd&&bd!=='Auto'&&bd!==pc.baud?'catBaud':'',cat=!catWhy;
 const dlink=!!rk&&slotOf('dgr')&&Object.keys(CAB).some(c=>{if(!S.out[c]||IT[c].d.cable.kind!=='audio')return false;const a=CAB[c].map(e=>S.att[e]);return a.includes('dgr.audio')&&a.some(x=>x&&x.startsWith(rk+'.')&&sockPort(x).conn==='mdin6')});
 const has=id=>id==='rtk'||audio.some(a=>a.id===id),via=id=>!!rk&&(id===rk?audio.some(a=>a.id===rk):id==='dgr'&&seen.includes('dgr')&&!!dlink);
 const rx=!!rk&&!!S.on[rk]&&has(pc.ain)&&via(pc.ain);
 const txAud=!!rk&&has(pc.aout)&&via(pc.aout)&&(pc.aout===rk?!!lk.txUsb&&lk.txUsb(mn):!!lk.dataIn&&lk.dataIn(mn));
 let key=false,keyWhy='';const m=pc.ptt;
 if(m==='CAT'){key=cat;if(!cat)keyWhy='tCatPtt'}else if(m==='VOX')keyWhy='tVox';
 else if(m==='RTS'||m==='DTR'){const pp=PO(pc.pport);if(!pp)keyWhy='tNoPport';else if(pp.dk===rk)key=!!lk.key&&lk.key(pp,m,mn);else if(pp.dk==='dgr')key=m===IT.dgr.d.usb.ptt&&!!dlink&&!!lk.dataKey&&lk.dataKey(mn);if(!key&&!keyWhy)keyWhy='tNoKey'}
 else keyWhy='tNoPtt';
 return{pk,seen,chg,ports,audio,unk,cat,catWhy,rx,txAud,key,keyWhy,dlink,mn,has,hrdUp,held}}
function ev(){const pk=S.place.pw,P=pk?IT[pk].d:null,mains=!!pk&&S.att.cord==='wall',live=!!pk&&!!S.on[pk]&&mains&&!S.trip;
 const revOf=c=>CAB[c].some(e=>{const n=END[e],s=S.att[e];return n.leg&&psuOut(s)&&sockPort(s).pol&&sockPort(s).pol!==n.leg.pol});
 const R={};let load=0;
 for(const rk of RADIOS){const d=IT[rk].d,dc=dcPort(d),placed=!!slotOf(rk),pe=holders(rk+'.'+dc.id)[0],plug=placed&&!!pe;let leads=false,rev=false,fed=false;
  if(plug){const os=CAB[END[pe].cab].filter(e=>e!==pe);leads=os.every(e=>psuOut(S.att[e]));rev=leads&&revOf(END[pe].cab);fed=leads&&!rev}
  R[rk]={placed,plug,leads,rev,fed};if(S.on[rk]&&fed&&live)load+=S.tx[rk]?d.power_in.tx_a_max:d.power_in.rx_a}
 const revAny=Object.keys(CAB).some(c=>S.out[c]&&!isCoax(c)&&revOf(c));
 return{pk,P,mains,live,R,load:Math.round(load*10)/10,revAny,rf:rfEv(),pc:pcEv(),mx:mxEv(),dx:dxEv(),net:netEv()}}
// ---- mission 8: network. The router hands out addresses (DHCP); a radio answers HRD only on its own address and its control port ----
const NETSSID=['QSO-Ready','KOMSU_5G'];// functions, not consts: the first mission may start before this line runs
function NET(k){return IT[k].d.network||null}
function lanPort(d){return d.ports.find(p=>p.conn==='rj45-lan')}
function wlanOf(dk){return IT[dk].kind==='pc'||!!(NET(dk)&&NET(dk).wlan)}
function ipOf(dk){return IT[dk].kind==='pc'?'192.168.1.20':'192.168.1.'+(31+RADIOS.indexOf(dk))}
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
// mission 9: an HF radio on 40 m and an end-fed wire that no band suits until a tuner is in the line
function m12start(){const r='ic705',q='ic7300',p='psu25',b={place:{r1:r,r2:q,pw:p},out:{},att:{cord:'wall'},on:{[p]:true,[r]:true,[q]:true},meta:{},band:'20m'};
 for(const x of[r,q]){const c=cabFor(x);b.out[c]=true;CAB[c].forEach(e=>{const n=END[e];b.att[e]=n.leg?p+'.'+IT[p].d.ports.find(z=>z.dir==='out'&&z.pol===n.leg.pol&&mates(n.conn,z.conn)).id:x+'.'+dcPort(IT[x].d).id})}return b}
function m10start(){const r='ic705',p='psu10',b={place:{r1:r,pw:p},out:{},att:{cord:'wall'},on:{[p]:true,[r]:true},meta:{},band:'20m'};
 const c=cabFor(r);b.out[c]=true;CAB[c].forEach(e=>{const n=END[e];b.att[e]=n.leg?p+'.'+IT[p].d.ports.find(z=>z.dir==='out'&&z.pol===n.leg.pol&&mates(n.conn,z.conn)).id:r+'.'+dcPort(IT[r].d).id});return b}
function m9start(){const ok=RADIOS.filter(k=>IT[k].d.bands.includes('HF')),r=PICK&&PICK.r&&ok.includes(PICK.r)?PICK.r:'ic7300',p='psu25',b={place:{r1:r,pw:p},out:{},att:{cord:'wall'},on:{[p]:true,[r]:true},meta:{},band:'40m'};
 const c=cabFor(r);b.out[c]=true;CAB[c].forEach(e=>{const n=END[e];b.att[e]=n.leg?p+'.'+IT[p].d.ports.find(z=>z.dir==='out'&&z.pol===n.leg.pol&&mates(n.conn,z.conn)).id:r+'.'+dcPort(IT[r].d).id});return b}
function m8start(){const ok=RADIOS.filter(k=>NET(k)&&NET(k).control_port),r=PICK&&PICK.r&&ok.includes(PICK.r)?PICK.r:'ic7610',p='psu25',b={place:{r1:r,pw:p,pc:'pc'},out:{},att:{cord:'wall'},on:{[p]:true,[r]:true},meta:{},pc:{tab:'net'}};
 const c=cabFor(r);b.out[c]=true;CAB[c].forEach(e=>{const n=END[e];b.att[e]=n.leg?p+'.'+IT[p].d.ports.find(z=>z.dir==='out'&&z.pol===n.leg.pol&&mates(n.conn,z.conn)).id:r+'.'+dcPort(IT[r].d).id});return b}
// ---- mission 6: QSO log flow. Every QSO reaches HRD Logbook by one route; every cloud service gets uploads from one program ----
const LGS=[['wsjtx','WSJT-X'],['js8','JS8Call'],['dm','DM780'],['sdrc','SDR-Control']],LGR={wsjtx:['gt','hrd'],js8:['gt','hrd'],dm:['hrd'],sdrc:['hrd']},LGU=[['hrd','HRD Logbook'],['gt','GridTracker'],['sdrc','SDR-Control']],LGV=[['lotw','LoTW',1],['qrz','QRZ Logbook',1],['eqsl','eQSL',0],['club','Club Log',0]];
function lgEv(){const g=S.log,cp={},up={};for(const[k]of LGS){const r=g.src[k]||[];cp[k]=(r.includes('hrd')?1:0)+(r.includes('gt')&&g.fwd?1:0)}
 for(const[v,,req]of LGV){up[v]=LGU.filter(([u])=>(g.up[v]||[]).includes(u)).length}return{cp,up,upOk:LGV.every(([v,,req])=>up[v]<=1&&(!req||up[v]===1))}}
function lgSet(a,on){const g=S.log,[k,x,y]=a.split(':');g.tested={};S.msg=null;
 if(k==='fwd'){g.fwd=on;return}const m=k==='src'?g.src:g.up,arr=m[x]=(m[x]||[]).filter(z=>z!==y);if(on)arr.push(y)}
function lgAct(a){const g=S.log,[k,x]=a.split(':'),E=lgEv(),L=t();
 if(k==='q'){const n=E.cp[x],nm=LGS.find(z=>z[0]===x)[1];g.tested[x]=n;return say(n===1?'lgQ1':n?'lgQn':'lgQ0',{x:nm,n},n===1?'ok':'bad')}
 if(k==='u'){const bad=LGV.find(([v,,req])=>E.up[v]>1||(req&&!E.up[v]));if(bad){const n=E.up[bad[0]];return say(n>1?'lgUdup':'lgUnone',{s:bad[1],n},'bad')}g.tested.up=true;say('lgUok',null,'ok')}}
// ---- physical damage: a radio that transmits into a line it shares with another radio pushes power into that radio's antenna socket.
// Isolation comes from the parts between them (catalog: duplexer 50 dB, triplexer 60 dB, coax switch >60 dB); a plain T gives 3 dB.
// RXSAFE_W is a game assumption: the catalog holds no receiver input limit.
const RXSAFE_W=1;
function isoNum(v,def){const m=String(v==null?'':v).match(/\d+(\.\d+)?/);return m?+m[0]:def}
function rfIso(a,b,f){const Lk={};for(const c in CAB)if(S.out[c]&&isCoax(c)){const[x,y]=CAB[c].map(e=>S.att[e]);if(x&&y){(Lk[x]=Lk[x]||[]).push([y,0]);(Lk[y]=Lk[y]||[]).push([x,0])}}
 const nb=sk=>{const out=(Lk[sk]||[]).slice(),key=sk.split('.')[0],pt=sk.slice(key.length+1),it=IT[key];if(!it)return out;const d=it.d,rf=d.rf||{};
  const to=(ids,db)=>ids.forEach(i=>out.push([key+'.'+i,db]));
  if(rf.tee){to(['com','p1','p2'].filter(i=>i!==pt),rf.split_loss_db||3)}
  else if(d.type==='coax_switch'){const sel=(S.sw||{})[key]||'p1',iso=isoNum(rf.isolation_db,60);if(pt==='com')out.push([key+'.'+sel,0],[key+'.'+(sel==='p1'?'p2':'p1'),iso]);else out.push([key+'.com',pt===sel?0:iso])}
  else if(d.type==='multiplexer'){const iso=isoNum(rf.isolation_db,50),pass=id=>mxPass(key,f).some(x=>x.id===id);
   if(pt==='ant')d.ports.filter(p=>p.id!=='ant').forEach(p=>out.push([key+'.'+p.id,pass(p.id)?0:iso]));else d.ports.filter(p=>p.id!==pt).forEach(p=>out.push([key+'.'+p.id,p.id==='ant'?(pass(pt)?0:iso):iso]))}
  else if(d.type==='meter'){const o=pt==='tx'?'ant':pt==='ant'?'tx':null;if(o&&d.ports.some(p=>p.id===o))out.push([key+'.'+o,0])}
  else if(it.kind==='tun'){const o=pt==='trx'?'ant':pt==='ant'?'trx':null;if(o)out.push([key+'.'+o,0])}
  return out};
 const s0=a+'.'+antPort(IT[a].d).id,t0=b+'.'+antPort(IT[b].d).id,dist={[s0]:0},todo=[s0],done={};
 while(todo.length){todo.sort((x,y)=>dist[x]-dist[y]);const u=todo.shift();if(done[u])continue;done[u]=1;if(u===t0)return dist[u];for(const[v,w]of nb(u)){const nd=dist[u]+w;if(dist[v]==null||nd<dist[v]){dist[v]=nd;todo.push(v)}}}
 return null}
function damageCheck(){const D=S.dead||(S.dead={});let hit=false;
 for(const a of radios()){if(!S.on[a]||!S.tx[a]||D[a])continue;const f=BANDS[bandOf(a)][0],w=IT[a].d.tx_power_max_w||5;
  for(const b of radios()){if(b===a||D[b]||!slotOf(b))continue;const iso=rfIso(a,b,f);if(iso==null)continue;const p=w*Math.pow(10,-iso/10);
   if(p>RXSAFE_W){D[b]=true;S.on[b]=false;S.tx[b]=false;hit=true;say('rDmg',{a:rName(a),b:rName(b),p:nf(Math.round(p*10)/10),w:w,s:RXSAFE_W},'bad')}}}
 return hit}
function say(k,o,kind){S.msg={k,o:o||{},kind:kind||''}}
function settle(){let E=ev();if(LST){const m=rxMode(E);if(m==='crackle')S.flags.heardBad=1;if(m==='voice'||m==='ft8')S.flags.heardClear=1}
 for(const rk of RADIOS)if(S.on[rk]&&!(E.live&&E.R[rk].fed)){S.on[rk]=false;S.tx[rk]=false;if(!S.trip)say('rLost',RO(rk),'bad')}
 damageCheck();E=ev();if(E.live&&E.load>E.P.output.a_peak){const tl=E.load;S.trip=true;for(const rk of RADIOS){S.on[rk]=false;S.tx[rk]=false}S.flags.tripped=Math.max(S.flags.tripped||0,tl);say('trip',{t:nf(tl),p:E.P.output.a_peak},'bad')}
 if(S.pc.tune){const rk=R1(),P=ev().pc;if(!rk||!S.tx[rk]||!P||!P.key){S.pc.tune=false;if(rk&&S.tx[rk]){S.tx[rk]=false;say('tuneLost',RO(rk),'bad')}}}
 E=ev();if(S.on[E.pk]&&E.mains&&E.revAny)say('rev',null,'bad');
 if(M().daily&&!S.won){const E=ev(),rk=R1();if(rk)for(const id of S.meta.f)if(!S.meta.fx.includes(id)&&FAULTS[id].x(E,rk))S.meta.fx.push(id)}
 if(!S.won&&!M().free&&!radios().some(k=>(S.dead||{})[k])&&curStep(ev())<0){S.won=true;if(M().daily){S.meta.t1=Date.now();S.meta.f.forEach(id=>{if(!S.meta.fx.includes(id))S.meta.fx.push(id)})}WON[CUR]=M().daily?S.meta.day:true;S.winO=M().winO(ev());say('win',null,'ok')}}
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
  if(M().open.includes('tun')){const a=o.slots.acc,x=a.x+a.w+20;if(W-x-16>=170)o.slots.tun={x,y:desk+28,w:Math.min(200,W-x-16),h:110};else{o.row2=122;o.slots.tun={x:o.slots.pw.x,y:desk+150,w:Math.min(300,W-o.slots.pw.x-16),h:110}}}
  o.out={x:56,y:desk+50,w:64,h:64};o.rest={x:88,y:desk+150};o.tray={x:16,y:desk+160+(o.row2||0),w:W-32}}
 else{const na=ANS().length,ww=na>2?160:na>1?132:104;o={wide,win:{x:12,y:12,w:ww,h:96},qso:{x:ww+24,y:12,w:W-ww-36,h:96},slots:{r1:{x:12,y:120,w:W-24,h:150},r2:{x:12,y:282,w:W-24,h:150},pw:{x:12,y:456,w:W-104,h:112},acc:{x:12,y:592,w:W-24,h:110}}};
  o.out={x:W-76,y:464,w:64,h:64};o.rest={x:W-44,y:556};const tn=M().open.includes('tun');if(tn)o.slots.tun={x:12,y:714,w:W-24,h:110};o.tray={x:12,y:tn?836:714,w:W-24}}
 {const r2=o.slots.r2;o.slots.pc={x:r2.x,y:r2.y,w:r2.w*.62,h:r2.h};o.slots.ifc={x:r2.x+r2.w*.65,y:r2.y,w:r2.w*.35,h:r2.h};
  if(M().open.includes('r2')&&M().open.includes('pc')){o.low=['pc','ifc'];// v46 sandbox: the two radios stay side by side in the top row; the computer and interface get their own row below
   if(wide){const pw=o.slots.pw,tn0=o.slots.tun,tb=tn0&&tn0.y===o.desk+150,lw=Math.max(240,Math.min(380,W-pw.x-16-(tb?200:0)));o.row2=Math.max(o.row2||0,142);o.slots.pc={x:pw.x,y:o.desk+150,w:lw*.62,h:130};o.slots.ifc={x:pw.x+lw*.65,y:o.desk+150,w:lw*.35,h:130};const tn=o.slots.tun;if(tn&&tn.y===o.desk+150){tn.x=pw.x+lw+20;tn.w=Math.min(200,W-tn.x-16)}o.tray.y=o.desk+160+o.row2}
   else{o.slots.pc={x:12,y:o.tray.y,w:(W-24)*.62,h:150};o.slots.ifc={x:12+(W-24)*.65,y:o.tray.y,w:(W-24)*.35,h:150};o.tray.y+=162}}}
 o.dy=0;o.rear=[];o.ch=null;
 if(S.view==='both'){const ds=desk();if(ds.length){const nO=Object.keys(CAB).filter(c=>S.out[c]).length,ch=nO?Math.min(100,30+nO*7):26;let end;
  if(wide){// v44: one row per device (side-by-side boxes squeezed the side faces and their labels ran into the next device)
   const x0=o.slots.r1.x,w=W-x0-16;let y=o.desk+22;ds.forEach(k=>{const bh=IT[k].kind==='radio'?160:IT[k].kind==='pc'?120:130;o.rear.push({k,x:x0,y,w,h:bh});y+=bh+10});end=y-10}
  else{const r2t=o.slots.r2;let y=r2t.y+r2t.h+10;ds.forEach(k=>{const bh=IT[k].kind==='radio'?230:IT[k].kind==='pc'?130:150;o.rear.push({k,x:12,y,w:W-24,h:bh});y+=bh+8});end=y-8}
  o.dy=end+ch-o.slots.pw.y;o.ch={y:end+6,h:ch-12,n:nO};
  ['pw','acc','tun',...(o.low||[])].forEach(k=>{if(o.slots[k])o.slots[k].y+=o.dy});o.out.y+=o.dy;o.rest.y+=o.dy;o.tray.y+=o.dy}}
 o.tray.h=Math.max(1,rows)*70+16;o.H=o.tray.y+o.tray.h+12;
 o.ant={x:o.win.x+14,y:o.win.y+(o.wide?96:30),w:o.win.w-28,h:o.wide?136:56};
 {const A=ANS(),n=A.length;if(n>1){const a=o.ant,h=(a.w-3*(n-1))/n;A.forEach((k,i)=>{o[k]={...a,x:a.x+i*(h+3),w:h}})}}return o}
const ANS=()=>['ant','ant2','ant3'].filter(k=>M().open.includes(k));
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
function panels(s,d){let r=panels0(s,d);const bad=q=>q.some(p=>!(p.w>0&&p.h>0));if(bad(r))r=panels0({...s,w:Math.max(s.w,330),h:Math.max(s.h,150)},d);return r}// a tiny region must not give a negative scale
function panels0(s,d){const fs=FACES.filter(f=>d.ports.some(p=>p.face===f&&p.pos)),[W0,H0,D0]=d.look.dims_mm,fw=f=>f==='rear'?W0:D0,n=fs.length;
 const HH=k=>Math.max(H0*k,30),// v44: a thin face (laptop side) is drawn at least 30 px tall, so its sockets read
 L=(f,x,y,k)=>({f,x,y,w:fw(f)*k,h:HH(k),k,list:d.ports.filter(q=>q.face===f&&q.pos)});
 if(n===1&&fw(fs[0])/H0>1.8){const RW=d.ports.filter(q=>q.face===fs[0]&&q.pos&&q.pos[1]<.5).reduce((a,q)=>a+lw(q.label)+6,0)>s.w-8?ROW:22,k=Math.min((s.w-24)/fw(fs[0]),(s.h-CAP-2*RW-6)/H0),w=fw(fs[0])*k,p=L(fs[0],s.x+(s.w-w)/2,s.y+CAP+RW+(s.h-CAP-2*RW-HH(k))/2,k);p.rows=true;p.cap={x:s.x+4,y:s.y+15};return[p]}
 const tot=fs.reduce((a,f)=>a+fw(f),0),mx=Math.max(...fs.map(fw)),kS=Math.min((s.w-(n+1)*COL)/tot,(s.h-CAP-6)/H0),kT=Math.min((s.w-2*COL)/mx,(s.h-n*(CAP+6))/(n*H0)),k=Math.max(kS,kT);
 if(kS>=kT){const g=(s.w-tot*k)/(n+1);let x=s.x+g;const y=s.y+CAP+(s.h-CAP-HH(k))/2;return fs.map((f,i)=>{const p=L(f,x,y,k);p.cl=i?{id:'m'+i,x:x-g/2,a:'middle'}:{id:'l',x:x-8,a:'end'};p.cr=i<n-1?{id:'m'+(i+1),x:x+p.w+g/2,a:'middle'}:{id:'r',x:x+p.w+8,a:'start'};x+=p.w+g;return p})}
 const rh=s.h/n;return fs.map((f,i)=>{const w=fw(f)*k,x=s.x+(s.w-w)/2,y=s.y+i*rh+CAP+(rh-CAP-HH(k))/2,p=L(f,x,y,k);p.cl={id:'l'+i,x:x-8,a:'end'};p.cr={id:'r'+i,x:x+w+8,a:'start'};return p})}
const panelPos=(p,q)=>({x:p.x+(p.f==='left'?1-q.pos[0]:q.pos[0])*p.w,y:p.y+q.pos[1]*p.h});
function sockRegion(o){if(o.wide){const y=o.qso.y+o.qso.h+14,r=o.slots.r1;return{x:r.x,y,w:o.slots.r2.x+o.slots.r2.w-r.x,h:r.y+r.h-y}}
 return{x:o.slots.r1.x,y:o.slots.r1.y,w:o.slots.r1.w,h:o.slots.r2.y+o.slots.r2.h-o.slots.r1.y}}
const sockView=()=>S.view==='sock'&&desk().length>0;
const bothView=()=>S.view==='both'&&desk().length>0;
// one colour per cable type, so a bundle reads at a glance
const CLK=[['coax','#e3b505'],['usb','#3aa86b'],['audio','#9a5cd1'],['lan','#2a7fd1'],['dc','#d4232c']];
function cst(c){const cb=IT[c].d.cable,k=cb.kind;return k==='coax'?{c:'#e3b505',o:'#5b4a00',w:cb.len_m>=GAME.feedMin?6:5}:k==='usb'?{c:'#3aa86b',o:'#14532d',w:4}:k==='audio'?{c:'#9a5cd1',o:'#3b1f5c',w:4}:k==='lan'?{c:'#2a7fd1',o:'#0f3d6e',w:4}:{c:'#d4232c',o:'#16181c',w:5}}
// polyline with rounded corners
function rr(p,r){p=p.filter((z,i)=>!i||z.x!==p[i-1].x||z.y!==p[i-1].y);let d=`M${p[0].x.toFixed(1)} ${p[0].y.toFixed(1)}`;
 for(let i=1;i<p.length-1;i++){const a=p[i-1],b=p[i],c=p[i+1],l1=Math.hypot(b.x-a.x,b.y-a.y),l2=Math.hypot(c.x-b.x,c.y-b.y),q=Math.min(r,l1/2,l2/2),u=(b.x-a.x)/l1,v=(b.y-a.y)/l1,w=(c.x-b.x)/l2,z=(c.y-b.y)/l2;
  d+=`L${(b.x-u*q).toFixed(1)} ${(b.y-v*q).toFixed(1)}Q${b.x.toFixed(1)} ${b.y.toFixed(1)} ${(b.x+w*q).toFixed(1)} ${(b.y+z*q).toFixed(1)}`}
 const z=p[p.length-1];return d+`L${z.x.toFixed(1)} ${z.y.toFixed(1)}`}
const focusR=()=>{const rs=desk();return rs.includes(S.focus)?S.focus:rs[0]};

// ---- glyphs ----
const inT=p=>G.tray&&p.y>G.tray.y&&p.y<G.tray.y+G.tray.h;
const sag=(a,b,d)=>{if(inT(a)&&inT(b))d=-Math.abs(d)*.6;return sag0(a,b,d)};
const sag0=(a,b,d)=>`M${a.x} ${a.y}C${a.x} ${a.y+d},${b.x} ${b.y+d},${b.x} ${b.y}`;
const SR={'bnc-f':8,'uhf-f':10,'n-f':9,'dc-oem':9,'dc-4pin':10,'dc-2pin':10,'usb-micro':8,'usb-b':7,'mdin6':7,'mdin8':7,'jack35':6.5,'jack25':5,'gnd-post':6.5,'rj45':8,'dc-term':12,'dc-pp':11,'usb-a':9,'usb-c':7,'rj45-lan':9};
function sockG(c,x,y,pol,z){z=z||1;const r=v=>(v*z).toFixed(1),X=v=>(x+v*z).toFixed(1),Y=v=>(y+v*z).toFixed(1),ol='stroke="#9aa1ab" stroke-width="2"';
 if(c==='dc-term')return`<circle cx="${x}" cy="${y}" r="14" fill="${pol==='+'?'#d4232c':'#16181c'}" stroke="${pol==='+'?'#7a0f14':'#c9ced6'}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="4" fill="#c9ced6"/>`;
 if(c==='dc-pp')return`<rect x="${x-11}" y="${y-7}" width="10" height="14" rx="2" fill="#0b0c0f" stroke="#d4232c" stroke-width="2.5"/><rect x="${x+1}" y="${y-7}" width="10" height="14" rx="2" fill="#0b0c0f" stroke="#8d96bd" stroke-width="2.5"/>`;
 if(c==='dc-oem')return`<rect x="${X(-9)}" y="${Y(-6)}" width="${r(18)}" height="${r(12)}" rx="2" fill="#0b0c0f" ${ol}/><path d="M${X(-4)} ${Y(-2)}v${r(4)}M${X(4)} ${Y(-2)}v${r(4)}" ${ol}/>`;
 if(c==='dc-2pin')return`<rect x="${X(-10)}" y="${Y(-7)}" width="${r(20)}" height="${r(14)}" rx="2" fill="#0b0c0f" ${ol}/><rect x="${X(-7)}" y="${Y(-3)}" width="${r(5)}" height="${r(6)}" fill="#c9ced6"/><rect x="${X(2)}" y="${Y(-3)}" width="${r(5)}" height="${r(6)}" fill="#c9ced6"/>`;
 if(c==='dc-4pin')return`<rect x="${X(-10)}" y="${Y(-10)}" width="${r(20)}" height="${r(20)}" rx="2" fill="#e9e4d6" stroke="#5b616b" stroke-width="1.5"/>${[[-4.5,-4.5],[4.5,-4.5],[-4.5,4.5],[4.5,4.5]].map(([a,b])=>`<rect x="${X(a-3)}" y="${Y(b-3)}" width="${r(6)}" height="${r(6)}" fill="#8c8473"/><rect x="${X(a-1.5)}" y="${Y(b-.8)}" width="${r(3)}" height="${r(1.6)}" fill="${a<0?'#16181c':'#d4232c'}"/>`).join('')}`;
 if(c==='bnc-f')return`<circle cx="${x}" cy="${y}" r="${r(8)}" fill="#b9bec7" stroke="#5b616b" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="${r(3)}" fill="#16181c"/><path d="M${X(-10)} ${y}h${r(3)}M${X(7)} ${y}h${r(3)}" stroke="#b9bec7" stroke-width="3"/>`;
 if(c==='uhf-f'||c==='n-f')return`<rect x="${X(-10)}" y="${Y(-10)}" width="${r(20)}" height="${r(20)}" rx="2" fill="#b9bec7" stroke="#5b616b" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="${r(7)}" fill="#8a9099"/><circle cx="${x}" cy="${y}" r="${r(c==='n-f'?3.5:4.5)}" fill="#e9e4d6"/><circle cx="${x}" cy="${y}" r="${r(1.3)}" fill="#16181c"/>`;
 if(c==='usb-micro')return`<path d="M${X(-8)} ${Y(-3)}h${r(16)}l${r(-2)} ${r(6)}h${r(-12)}z" fill="#0b0c0f" ${ol}/>`;
 if(c==='usb-a')return`<rect x="${X(-9)}" y="${Y(-4.5)}" width="${r(18)}" height="${r(9)}" rx="1" fill="#0b0c0f" ${ol}/><rect x="${X(-7)}" y="${Y(-1.5)}" width="${r(14)}" height="${r(3)}" fill="#1f6fd1"/>`;
 if(c==='usb-c')return`<rect x="${X(-7)}" y="${Y(-3.5)}" width="${r(14)}" height="${r(7)}" rx="${r(3.5)}" fill="#0b0c0f" ${ol}/>`;
 if(c==='usb-b')return`<path d="M${X(-6)} ${Y(6)}V${Y(-3)}L${X(-3.5)} ${Y(-6)}H${X(3.5)}L${X(6)} ${Y(-3)}V${Y(6)}Z" fill="#0b0c0f" ${ol}/>`;
 if(c==='mdin6'||c==='mdin8')return`<circle cx="${x}" cy="${y}" r="${r(7)}" fill="#0b0c0f" ${ol}/>${[...Array(c==='mdin6'?6:8)].map((_,i,a)=>{const g=(150-300*i/(a.length-1)+90)*Math.PI/180;return`<circle cx="${(x+3.6*z*Math.cos(g)).toFixed(1)}" cy="${(y+3.6*z*Math.sin(g)).toFixed(1)}" r="${r(.7)}" fill="#d4a017"/>`}).join('')}`;
 if(c==='rj45-lan')return`<rect x="${X(-9)}" y="${Y(-7)}" width="${r(18)}" height="${r(14)}" rx="2" fill="#0b0c0f" ${ol}/><rect x="${X(-5)}" y="${Y(-3)}" width="${r(10)}" height="${r(8)}" fill="#1d2025"/><path d="M${X(-4)} ${Y(1)}v${r(4)}M${X(-1.3)} ${Y(1)}v${r(4)}M${X(1.3)} ${Y(1)}v${r(4)}M${X(4)} ${Y(1)}v${r(4)}" stroke="#d4a017" stroke-width="1.2"/>`;
 if(c==='gnd-post')return`<path d="M${X(-6.5)} ${y}l${r(3.2)} ${r(-5.5)}h${r(6.5)}l${r(3.2)} ${r(5.5)}l${r(-3.2)} ${r(5.5)}h${r(-6.5)}z" fill="#c9ced6" stroke="#5b616b" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="${r(2)}" fill="#16181c"/>`;
 return`<circle cx="${x}" cy="${y}" r="${r(c==='jack25'?5:6.5)}" fill="#0b0c0f" ${ol}/>`}
let HLC=null;// UI only: the cable picked in the connection list
const hlOf=D=>HLC&&S.out[HLC]?HLC:D&&D.startsWith('end:')&&END[D.slice(4)]?END[D.slice(4)].cab:null;
function endG(e,x,y){const n=END[e],c=n.conn;let g='';
 if(c==='dc-2pin-m')g=`<rect x="-12" y="-8" width="24" height="16" rx="3" fill="#1d2025" stroke="#9aa1ab" stroke-width="1.5"/><rect x="-8" y="-3" width="5" height="6" fill="#c9ced6"/><rect x="3" y="-3" width="5" height="6" fill="#c9ced6"/>`;
 else if(c==='dc-oem-m')g=`<rect x="-12" y="-8" width="24" height="16" rx="3" fill="#1d2025" stroke="#9aa1ab" stroke-width="1.5"/><rect x="-7" y="-3" width="4" height="6" fill="#c9ced6"/><rect x="3" y="-3" width="4" height="6" fill="#c9ced6"/>`;
 else if(c==='dc-lead')g=`<rect x="-8" y="-5" width="12" height="10" rx="3" fill="${n.leg&&n.leg.pol==='+'?'#d4232c':'#16181c'}" stroke="#ffffff" stroke-width="1.5"/><rect x="4" y="-2.5" width="8" height="5" rx="1" fill="#d08a3a"/>`;
 else if(c==='dc-pp')g=`<rect x="-11" y="-8" width="10" height="16" rx="2" fill="#d4232c"/><rect x="1" y="-8" width="10" height="16" rx="2" fill="#16181c" stroke="#ffffff55"/>`;
 else if(c==='dc-4pin-m')g=`<rect x="-11" y="-11" width="22" height="22" rx="3" fill="#e9e4d6" stroke="#5b616b" stroke-width="1.5"/>${[[-4.5,-4.5],[4.5,-4.5],[-4.5,4.5],[4.5,4.5]].map(([a,b])=>`<rect x="${a-2.8}" y="${b-2.8}" width="5.6" height="5.6" fill="#b8b1a0"/>`).join('')}`;
 else if(c==='uhf-m'||c==='n-m')g=`<path d="M-12 0l6-10.4h12l6 10.4l-6 10.4h-12z" fill="#c9ced6" stroke="#5b616b" stroke-width="1.5"/><circle r="6" fill="#8a9099"/><circle r="1.8" fill="#e9e4d6"/>`;
 else if(c==='usb-a-m')g=`<rect x="-12" y="-8" width="24" height="16" rx="3" fill="#2a2e35" stroke="#9aa1ab" stroke-width="1.5"/><rect x="-8" y="-3" width="16" height="6" rx="1" fill="#c9ced6"/>`;
 else if(c==='usb-b-m')g=`<path d="M-9 10V-4L-5 -9H5L9 -4V10Z" fill="#2a2e35" stroke="#9aa1ab" stroke-width="1.5"/><rect x="-4" y="-3" width="8" height="8" fill="#c9ced6"/>`;
 else if(c==='usb-c-m')g=`<rect x="-11" y="-7" width="22" height="14" rx="7" fill="#2a2e35" stroke="#9aa1ab" stroke-width="1.5"/><rect x="-6" y="-2" width="12" height="4" rx="2" fill="#c9ced6"/>`;
 else if(c==='usb-micro-m')g=`<path d="M-11 -6h22l-4 12h-14z" fill="#2a2e35" stroke="#9aa1ab" stroke-width="1.5"/><rect x="-6" y="-2" width="12" height="3" fill="#c9ced6"/>`;
 else if(c==='jack35-m')g=`<rect x="-13" y="-6" width="16" height="12" rx="3" fill="#16181c" stroke="#9aa1ab" stroke-width="1.5"/><rect x="3" y="-2.5" width="11" height="5" rx="2.5" fill="#c9ced6"/><path d="M7 -2.5v5M10 -2.5v5" stroke="#5b616b"/>`;
 else if(c==='mdin6-m')g=`<circle r="11" fill="#16181c" stroke="#9aa1ab" stroke-width="1.5"/>${[0,1,2,3,4,5].map(i=>{const a=(150-60*i+90)*Math.PI/180;return`<circle cx="${(5*Math.cos(a)).toFixed(1)}" cy="${(5*Math.sin(a)).toFixed(1)}" r="1.2" fill="#d4a017"/>`}).join('')}`;
 else if(c==='rj45-lan-m')g=`<rect x="-11" y="-8" width="22" height="16" rx="3" fill="#2a7fd1" stroke="#9aa1ab" stroke-width="1.5"/><rect x="-6" y="-8" width="12" height="5" fill="#cfe3f7"/><path d="M-4 2v5M-1.3 2v5M1.3 2v5M4 2v5" stroke="#d4a017" stroke-width="1.2"/>`;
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
 const it=c.items.sort((a,b)=>a.y-b.y),sp=it.length>1?Math.max(13.5,Math.min(16,(c.bot-6-c.top)/(it.length-1))):16;let last=-1e9;it.forEach(q=>{q.ly=Math.max(q.y,last+sp);last=q.ly});
 const over=last-(c.bot-6);if(over>0){let nx=1e9;[...it].reverse().forEach(q=>{q.ly=Math.min(q.ly-over,nx-sp);nx=q.ly})}
 it.forEach(q=>{const sx=c.a==='end'?q.x-q.r-1:q.x+q.r+1,ex=c.a==='end'?c.x+3:c.a==='start'?c.x-3:c.x+(q.x<c.x?-1:1)*(q.lab.length*3.9+4);
  s+=`<path d="M${sx.toFixed(1)} ${q.y.toFixed(1)}L${(c.a==='middle'?ex:(sx+ex)/2).toFixed(1)} ${q.ly.toFixed(1)}L${ex.toFixed(1)} ${q.ly.toFixed(1)}" fill="none" stroke="var(--mute)" stroke-width="1.5" pointer-events="none"/><text class="lb" x="${c.x}" y="${(q.ly+4.5).toFixed(1)}" text-anchor="${c.a}" font-size="13" font-weight="${q.dc?800:700}" fill="var(--ink)" pointer-events="none">${esc(q.lab)}</text>`})});return s}

// ---- draw ----
const svg=document.getElementById('scene');
let HN={};
// step light: the devices the current hint is about stay bright, the rest calm down (still fully usable). No hint -> nothing dims.
function litDevs(){const h=HN||{},set=new Set();if(S.view==='sock')return set;
 (h.socks||[]).forEach(id=>set.add(String(id).split('.')[0]));
 if(h.act){const[,r]=h.act.split(':');if(h.act==='psuSw')set.add(S.place.pw);else if(r)set.add(r)}
 if(h.cord||h.back)set.add(h.back||S.place.pw);
 if(h.pc&&S.place.pc)set.add(S.place.pc);
 set.delete(null);set.delete(undefined);return set}
function pttG(rk,r){const d=IT[rk].d,on=!!S.on[rk],tx=!!S.tx[rk],b={x:Math.max(r.x+4,r.x+r.w-6-lw(rFull(rk))-72),y:r.y,w:64,h:24};
 return`<g data-act="tx:${rk}" tabindex="0" role="switch" aria-checked="${tx}" aria-label="${esc(d.model)} PTT"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="8" fill="${tx?'#d4232c':'var(--bg)'}" stroke="${on?'var(--ink)':'var(--mute)'}" stroke-width="2" ${on?'':'stroke-dasharray="4 3"'}/><circle cx="${b.x+13}" cy="${b.y+12}" r="5" fill="${tx?'#fff':on?'#d4232c':'var(--mute)'}"/><text x="${b.x+24}" y="${b.y+17}" font-size="13" font-weight="800" fill="${tx?'#fff':on?'var(--ink)':'var(--mute)'}">${t().ptt}</text></g>`+(on&&HN.act==='tx:'+rk?ringR(b,3):'')}
function drawFront(rk,r,rp){const d=IT[rk].d,g=radioGeo(d,r),ly=d.look.layout,on=!!S.on[rk],tx=!!S.tx[rk];let s='';
 const X=v=>g.x+v*g.w,Y=v=>g.y+v*g.h;
 s+=`<text class="lb" x="${r.x+r.w-6}" y="${r.y+14}" text-anchor="end" font-size="13" font-weight="700" fill="var(--ink)">${esc(rFull(rk))}</text>`;
 s+=`<g data-drag="dev:${rk}" tabindex="0" role="button" aria-label="${esc(rFull(rk))}"><rect x="${g.x+2}" y="${g.y+3}" width="${g.w}" height="${g.h}" rx="7" fill="var(--d-sh)"/><rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="7" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="1.5"/><rect x="${g.x+3}" y="${g.y+4}" width="${g.w-6}" height="${g.h-7}" rx="4" fill="var(--d-face)"/>`;
 const[dx,dy,dw,dh]=ly.display.rect.map((v,i)=>i%2?v*g.h:v*g.w),DX=g.x+dx,DY=g.y+dy;
 if(on&&ly.display.kind==='tft-touch'){s+=`<rect x="${DX}" y="${DY}" width="${dw}" height="${dh}" rx="2" fill="#0b1d3a"/><text class="mono" x="${DX+5}" y="${DY+dh*.28}" font-size="${dh*.2}" fill="#fff">${BANDS[bandOf(rk)][0].toFixed(3)}</text>`;let sd=11;for(let j=0;j<4;j++)for(let i=0;i<16;i++){sd=sd*16807%2147483647;const v=sd/2147483647;s+=`<rect x="${(DX+3+i*(dw-6)/16).toFixed(1)}" y="${(DY+dh*.48+j*dh*.11).toFixed(1)}" width="${((dw-6)/16+.2).toFixed(1)}" height="${(dh*.11).toFixed(1)}" fill="${v>.85?'#ffc800':v>.55?'#1f6fd1':'#123a6e'}"/>`}}
 else if(on)s+=`<rect x="${DX}" y="${DY}" width="${dw}" height="${dh}" rx="2" fill="#0d2a2a"/><text class="mono" x="${DX+dw/2}" y="${DY+dh*.68}" text-anchor="middle" font-size="${Math.min(dh*.55,dw/6.2).toFixed(1)}" fill="#7dffb0">${BANDS[bandOf(rk)][0].toFixed(3)}.00</text>`;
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
 d.ports.filter(p=>p.pos).forEach(p=>rp[rk+'.'+p.id]={x:p.face==='left'?g.x-2:p.face==='right'?g.x+g.w+2:g.x+p.pos[0]*g.w,y:p.face==='rear'?g.y+g.h-3:g.y+p.pos[1]*g.h});
 if((S.dead||{})[rk])s+=`<rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="6" fill="#000" opacity=".55" pointer-events="none"/><text x="${g.x+g.w/2}" y="${g.y+g.h/2+6}" text-anchor="middle" font-size="18" font-weight="800" fill="#ff5a4d" pointer-events="none">✖ ${esc(t().m.dmgTag)}</text>`;
 return s}
function drawSock(rk,o,rp,RG){const d=IT[rk].d,reg=RG||sockRegion(o),others=RG?[]:desk().filter(k=>k!==rk),rw=others.length&&o.wide?128:0,th=others.length&&!o.wide?44:0;let s='';
 const ps=panels({x:reg.x,y:reg.y+th,w:reg.w-rw,h:reg.h-th},d);
 s+=`<g data-drag="dev:${rk}" tabindex="0" role="button" aria-label="${esc(rFull(rk))}">`;
 ps.forEach((p,j)=>{const fe=p.f==='left'?p.x+p.w-5:p.f==='right'?p.x:null,fins=p.f==='rear'&&(d.look.layout||{}).rear_fins;
  s+=`<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="7" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="1.5"/>${fe!=null?`<rect x="${fe}" y="${p.y+2}" width="5" height="${p.h-4}" rx="2" fill="var(--d-face)"/>`:''}`;
  if(fins){const[a,b]=fins;for(let x=p.x+a*p.w;x<p.x+b*p.w-3;x+=7)s+=`<rect x="${x.toFixed(1)}" y="${(p.y+p.h*.48).toFixed(1)}" width="3" height="${(p.h*.42).toFixed(1)}" rx="1.5" fill="var(--d-face)"/>`}
  const cp=p.cap||{x:p.x,y:p.y-8};s+=`<text class="lb" x="${cp.x}" y="${cp.y}" font-size="13" font-weight="700" fill="var(--ink)">${j?'':esc(dName(rk))+' · '}${fname(p.f)}</text>`});s+='</g>';
 const cols=new Map(),col=(c,b)=>{if(!cols.has(c.id))cols.set(c.id,{...c,...b,items:[]});return cols.get(c.id)};
 ps.forEach(p=>{const z=Math.max(.8,Math.min(1.25,p.k/1.5));
  p.list.forEach(q=>{const c=panelPos(p,q);rp[rk+'.'+q.id]=c;s+=sockG(q.conn,c.x,c.y,q.pol,z);G.socks.push({id:rk+'.'+q.id,x:c.x,y:c.y,r:11});
   const it={x:c.x,y:c.y,r:(SR[q.conn]||6)*z,lab:q.label,dc:q===dcPort(d)||q===antPort(d)},lim={l:reg.x+4,r:reg.x+reg.w-rw-4};
   if(p.rows)col(q.pos[1]<.5?{id:'top'}:{id:'bot'},q.pos[1]<.5?{row:'top',y:p.y-10,py:p.y,...lim}:{row:'bot',y:p.y+p.h+19,py:p.y+p.h,...lim}).items.push(it);
   else col(c.x<p.x+p.w/2?p.cl:p.cr,{top:p.y+6,bot:p.y+p.h}).items.push(it)})});
 s+=sockLabels([...cols.values()]);
 let xr=reg.x+reg.w-2;others.forEach((k,i)=>{const bw=Math.min(o.wide?124:150,Math.max(90,lw(dName(k))+30)),b=o.wide?{x:reg.x+reg.w-bw-2,y:reg.y+4+i*44,w:bw,h:36}:{x:xr-bw,y:reg.y+4,w:bw,h:36};xr-=bw+8;s+=`<g data-act="focus:${k}" tabindex="0" role="button" aria-label="${esc(dName(k))}"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10" fill="var(--d-body)" stroke="var(--ink)" stroke-width="2"/><text x="${b.x+10}" y="${b.y+23}" font-size="13" font-weight="800" fill="#fff">${esc(dName(k))} ▸</text></g>`;
  IT[k].d.ports.forEach(p=>rp[k+'.'+p.id]={x:b.x-14,y:b.y+b.h/2})});
 return s}
// SWR meter: front face with its display and keys; TX and ANT stick out of the side faces
function drawMux(mk,r,E,rp){const d=IT[mk].d,w=Math.min(r.w,230),x0=r.x+(r.w-w)/2,y0=r.y+22,h=r.h-30,ps=d.ports.filter(p=>p.id!=='ant'),a=d.ports.find(p=>p.id==='ant');let s='';
 s+=`<text class="lb" x="${r.x+4}" y="${r.y+14}" font-size="13" font-weight="700" fill="var(--ink)">${esc(itemName(mk))}</text>`;
 s+=`<g data-drag="dev:${mk}" tabindex="0" role="button" aria-label="${esc(itemName(mk))}"><rect x="${x0+3}" y="${y0+4}" width="${w}" height="${h}" rx="8" fill="var(--d-sh)"/><rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="8" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="1.5"/></g>`;
 const put=(p,x,y,lab,al)=>{s+=sockG(p.conn,x,y);rp[mk+'.'+p.id]={x,y};G.socks.push({id:mk+'.'+p.id,x,y,r:13});s+=`<text x="${al==='end'?x-16:x}" y="${al==='end'?y+4:y+28}" text-anchor="${al}" font-size="11" font-weight="800" fill="#fff" pointer-events="none">${esc(lab)}</text>`};
 put(a,x0+w*.16,y0+h/2,'ANT','middle');
 ps.forEach((p,i)=>{const q=p.range_mhz[0];put(p,x0+w*.86,y0+h*(i+1)/(ps.length+1),p.id.toUpperCase()+' '+nf(q[0])+'–'+nf(q[1]),'end')});
 return s}
function drawTee(mk,r,E,rp){const d=IT[mk].d,w=Math.min(r.w,230),x0=r.x+(r.w-w)/2,y0=r.y+22,h=r.h-30;let s='';
 s+=`<text class="lb" x="${r.x+4}" y="${r.y+14}" font-size="13" font-weight="700" fill="var(--ink)">${esc(itemName(mk))}</text>`;
 s+=`<g data-drag="dev:${mk}" tabindex="0" role="button" aria-label="${esc(itemName(mk))}"><rect x="${x0+3}" y="${y0+4}" width="${w}" height="${h}" rx="8" fill="var(--d-sh)"/><rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="8" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="1.5"/></g>`;
 const px={com:[x0+w*.14,y0+h*.5],p1:[x0+w*.86,y0+h*.28],p2:[x0+w*.86,y0+h*.72]},kc=[x0+w*.5,y0+h*.5];
 s+=`<path d="M${px.com[0]} ${px.com[1]}L${kc[0]} ${kc[1]}L${px.p1[0]-16} ${px.p1[1]}M${kc[0]} ${kc[1]}L${px.p2[0]-16} ${px.p2[1]}" fill="none" stroke="#e8a317" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".9" pointer-events="none"/>`;
 d.ports.forEach(p=>{const x=px[p.id][0],y=px[p.id][1];s+=sockG(p.conn,x,y);rp[mk+'.'+p.id]={x,y};G.socks.push({id:mk+'.'+p.id,x,y,r:13});s+=`<text x="${p.id==='com'?x:x-16}" y="${p.id==='com'?y+28:y+4}" text-anchor="${p.id==='com'?'middle':'end'}" font-size="11" font-weight="800" fill="#fff" pointer-events="none">${esc(p.id==='com'?'COM':p.label)}</text>`});
 return s}
function drawSwitch(mk,r,E,rp){const d=IT[mk].d,w=Math.min(r.w,230),x0=r.x+(r.w-w)/2,y0=r.y+22,h=r.h-30,sel=(S.sw||(S.sw={}))[mk]||'p1',L=t();let s='';
 s+=`<text class="lb" x="${r.x+4}" y="${r.y+14}" font-size="13" font-weight="700" fill="var(--ink)">${esc(itemName(mk))}</text>`;
 s+=`<g data-drag="dev:${mk}" tabindex="0" role="button" aria-label="${esc(itemName(mk))}"><rect x="${x0+3}" y="${y0+4}" width="${w}" height="${h}" rx="8" fill="var(--d-sh)"/><rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="8" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="1.5"/></g>`;
 const px={com:[x0+w*.14,y0+h*.5],p1:[x0+w*.86,y0+h*.28],p2:[x0+w*.86,y0+h*.72]},kc=[x0+w*.5,y0+h*.5],kr=Math.min(h*.3,24);
 const lab=(p,x,y,l,al)=>{s+=sockG(p.conn,x,y);rp[mk+'.'+p.id]={x,y};G.socks.push({id:mk+'.'+p.id,x,y,r:13});s+=`<text x="${al==='end'?x-16:x}" y="${al==='end'?y+4:y+28}" text-anchor="${al}" font-size="11" font-weight="800" fill="#fff" pointer-events="none">${esc(l)}</text>`};
 d.ports.forEach(p=>lab(p,px[p.id][0],px[p.id][1],p.id==='com'?'COM':p.label,p.id==='com'?'middle':'end'));
 const sp=px[sel],ang=Math.atan2(sp[1]-kc[1],sp[0]-kc[0]);
 s+=`<path d="M${px.com[0]} ${px.com[1]}L${kc[0]} ${kc[1]}L${sp[0]-16} ${sp[1]}" fill="none" stroke="#3ad15a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".85" pointer-events="none"/>`;
 s+=`<g data-act="swsel" tabindex="0" role="button" aria-label="${esc(fill(L.m.swL,{n:sel.slice(1)}))}"><circle cx="${kc[0]}" cy="${kc[1]}" r="${kr+8}" fill="transparent"/><circle cx="${kc[0]}" cy="${kc[1]}" r="${kr}" fill="#2a2e35" stroke="#9aa1ab" stroke-width="2"/><path d="M${kc[0]} ${kc[1]}L${(kc[0]+Math.cos(ang)*kr*.85).toFixed(1)} ${(kc[1]+Math.sin(ang)*kr*.85).toFixed(1)}" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/></g>`;
 return s}
// router: four LAN sockets on the front, a Wi-Fi name, a lamp per used socket
function drawRouter(mk,r,E,rp){const d=IT[mk].d,w=Math.min(r.w,230),x0=r.x+(r.w-w)/2,y0=r.y+34,h=r.h-42,X=E.net;let s='';
 s+=`<text class="lb" x="${r.x+4}" y="${r.y+14}" font-size="13" font-weight="700" fill="var(--ink)">${esc(itemName(mk))}</text>`;
 s+=`<g data-drag="dev:${mk}" tabindex="0" role="button" aria-label="${esc(itemName(mk))}"><path d="M${x0+w*.2} ${y0}L${x0+w*.16} ${y0-24}M${x0+w*.8} ${y0}L${x0+w*.84} ${y0-24}" stroke="var(--d-ol)" stroke-width="5" stroke-linecap="round"/><rect x="${x0+3}" y="${y0+4}" width="${w}" height="${h}" rx="8" fill="var(--d-sh)"/><rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="8" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="1.5"/>`;
 const wf=X&&Object.values(X.dev).some(v=>v.via==='wifi');
 s+=`<text x="${x0+10}" y="${y0+16}" font-size="12" font-weight="800" fill="#fff">Wi-Fi ${esc(d.network.ssid)}${wf?' ◉':''}</text></g>`;
 d.ports.forEach((p,i)=>{const x=x0+w*(.14+i*.24),y=y0+h*.62,used=!!X&&Object.values(X.dev).some(v=>v.port===p.id);
  s+=sockG(p.conn,x,y);rp[mk+'.'+p.id]={x,y};G.socks.push({id:mk+'.'+p.id,x,y,r:13});
  s+=`<circle cx="${x}" cy="${y-16}" r="3.5" fill="${used?'#3ad15a':'#4a5160'}" pointer-events="none"/><text x="${x}" y="${y+25}" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" pointer-events="none">${esc(p.label)}</text>`});
 return s}
// tuner: TRX towards the radio, ANT towards the antenna, one TUNE key; lamp on when tuned for this antenna and band
function drawTuner(tk,r,E,rp){const d=IT[tk].d,w=Math.min(r.w,230),x0=r.x+(r.w-w)/2,y0=r.y+22,h=r.h-30,T=E.rf.tun,ok=!!T&&T.linked&&!T.rev&&!!E.rf.ak&&S.tun.k===E.rf.ak+'|'+BAND();let s='';
 s+=`<text class="lb" x="${r.x+4}" y="${r.y+14}" font-size="13" font-weight="700" fill="var(--ink)">${esc(itemName(tk))}</text>`;
 s+=`<g data-drag="dev:${tk}" tabindex="0" role="button" aria-label="${esc(itemName(tk))}"><rect x="${x0+3}" y="${y0+4}" width="${w}" height="${h}" rx="8" fill="var(--d-sh)"/><rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="8" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="1.5"/><circle cx="${x0+w*.5}" cy="${y0+h*.2}" r="5" fill="${ok?'#3ad15a':'#4a5160'}"/><text x="${x0+w*.5+10}" y="${y0+h*.2+4}" font-size="11" font-weight="800" fill="#fff">${ok?'TUNED':'—'}</text></g>`;
 const put=(p,x,y)=>{s+=sockG(p.conn,x,y);rp[tk+'.'+p.id]={x,y};G.socks.push({id:tk+'.'+p.id,x,y,r:13});s+=`<text x="${x}" y="${y+26}" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" pointer-events="none">${esc(p.label)}</text>`};
 put(port(d,'trx'),x0+w*.16,y0+h*.4);put(port(d,'ant'),x0+w*.84,y0+h*.4);
 const b={x:x0+w*.5-34,y:y0+h*.52,w:68,h:26};
 s+=`<g data-act="atu:${tk}" tabindex="0" role="button" aria-label="TUNE"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="8" fill="${ok?'#3ad15a':'var(--bg)'}" stroke="var(--ink)" stroke-width="2"/><text x="${b.x+b.w/2}" y="${b.y+18}" text-anchor="middle" font-size="13" font-weight="800" fill="${ok?'#16181c':'var(--ink)'}">TUNE</text></g>`;
 if(HN.act==='atu:'+tk)s+=ringR(b,3);return s}
function drawMeter(mk,r,E,rp){const d=IT[mk].d,ly=d.look.layout,f=fitFace(d,0,0,r.w-80,r.h-40,'front'),g={x:r.x+(r.w-f.w)/2,y:r.y+22,w:f.w,h:f.h},on=!!S.on[mk],rf=E.rf;let s='';
 s+=`<text class="lb" x="${r.x+4}" y="${r.y+14}" font-size="13" font-weight="700" fill="var(--ink)">${esc(itemName(mk))}</text>`;
 s+=`<g data-drag="dev:${mk}" tabindex="0" role="button" aria-label="${esc(itemName(mk))}"><rect x="${g.x+2}" y="${g.y+3}" width="${g.w}" height="${g.h}" rx="6" fill="var(--d-sh)"/><rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="6" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="1.5"/>`;
 const[dx,dy,dw,dh]=ly.display.rect,D={x:g.x+dx*g.w,y:g.y+dy*g.h,w:dw*g.w,h:dh*g.h};
 const tx=rf.rk&&S.tx[rf.rk],ok=on&&tx&&inBand(d,GAME.mhz)&&tx;
 s+=`<rect x="${D.x}" y="${D.y}" width="${D.w}" height="${D.h}" rx="2" fill="${on?'#c9d8a8':'#0b0d12'}"/>`;
 if(on){const fs=Math.min(D.h*.32,D.w/5.2),W=ok&&rf.thru&&!(E.pc&&!E.pc.txAud)?IT[rf.rk].d.tx_power_max_w:0,sw=W?swrSeen(rf.ak):null;
  s+=`<text class="mono" x="${D.x+3}" y="${D.y+D.h*.42}" font-size="${fs.toFixed(1)}" fill="#1d2a10">${W?W.toFixed(0)+'W':'0W'}</text><text class="mono" x="${D.x+3}" y="${D.y+D.h*.88}" font-size="${fs.toFixed(1)}" fill="#1d2a10">${sw?'S'+sw.toFixed(2):'S-.--'}</text>`}
 (ly.buttons||[]).forEach((b,i)=>{if(i)s+=`<circle cx="${g.x+b.pos[0]*g.w}" cy="${g.y+b.pos[1]*g.h}" r="${Math.min(7,g.w*.09)}" fill="${b.color==='blue'?'#2f6fd1':'#f0c419'}"/>`});
 s+='</g>';
 const c=ctl(d),pk={x:g.x+c.pos[0]*g.w,y:g.y+c.pos[1]*g.h};
 s+=`<g data-act="pwr:${mk}" tabindex="0" role="button" aria-label="${esc(d.model+' '+c.label)}"><circle cx="${pk.x}" cy="${pk.y}" r="16" fill="transparent"/><circle cx="${pk.x}" cy="${pk.y}" r="${Math.min(7,g.w*.09)}" fill="#d4232c" stroke="${on?'#3ad15a':'#ffffff66'}" stroke-width="${on?3:1}"/></g>`;
 if(HN.act==='pwr:'+mk)s+=ring(pk.x,pk.y,12);
 d.ports.filter(p=>p.sig==='rf').forEach(p=>{const x=p.face==='left'?g.x-12:g.x+g.w+12,y=g.y+p.pos[1]*g.h;s+=`<rect x="${p.face==='left'?x:g.x+g.w}" y="${y-4}" width="12" height="8" fill="#8a9099"/>`+sockG(p.conn,x,y);rp[mk+'.'+p.id]={x,y};G.socks.push({id:mk+'.'+p.id,x,y,r:13});
  s+=`<text class="lb" x="${x}" y="${y+26}" text-anchor="middle" font-size="13" font-weight="800" fill="var(--ink)">${esc(p.label)}</text>`});
 return s}
// mission 4: the laptop with WSJT-X on its screen, and the Digirig; their sockets are in the Sockets view
function wfall(P,w,h,sm){const pc=S.pc,on=!!P&&!!pc.ain&&P.has(pc.ain),rx=!!P&&P.rx;let s=`<rect width="${w}" height="${h}" fill="${on?'#0a1a4a':'#05070d'}"/>`,sd=7;
 if(on){const n=sm?8:24,m=sm?5:10;for(let j=0;j<m;j++)for(let i=0;i<n;i++){sd=sd*16807%2147483647;const v=sd/2147483647;if(v>.6)s+=`<rect x="${(i*w/n).toFixed(1)}" y="${(j*h/m).toFixed(1)}" width="${(w/n+.3).toFixed(1)}" height="${(h/m+.3).toFixed(1)}" fill="#12307a" opacity="${(v-.5).toFixed(2)}"/>`}
  if(rx)[[.12,.1],[.22,.45],[.31,0],[.44,.3],[.52,.62],[.63,.15],[.71,.5],[.83,.05],[.9,.4]].forEach(([x,y],i)=>{s+=`<rect x="${(x*w).toFixed(1)}" y="${(y*h).toFixed(1)}" width="${Math.max(2,w*.018).toFixed(1)}" height="${(h*.42).toFixed(1)}" fill="${i%3?'#ffd23a':'#ff6a3a'}"/>`})}
 if(pc.tune)s+=`<rect x="${(w*.5).toFixed(1)}" y="0" width="${Math.max(2,w*.01).toFixed(1)}" height="${h}" fill="#ff3b3b"/>`;return s}
function drawPC(pk,r,E,rp){const d=IT[pk].d,w=Math.min(r.w-40,(r.h-28)*1.5),h=w/1.5,x=r.x+(r.w-w)/2-8,y=r.y+r.h-h-4,sh=h*.8;let s='';
 s+=`<text class="lb" x="${r.x+4}" y="${r.y+14}" font-size="13" font-weight="700" fill="var(--ink)">${esc(itemName(pk))}</text>`;
 s+=`<g data-drag="dev:${pk}" tabindex="0" role="button" aria-label="${esc(itemName(pk))}"><rect x="${x+w*.06}" y="${y}" width="${w*.88}" height="${sh}" rx="5" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="1.5"/>`;
 const sx=x+w*.06+4,sy=y+4,sw=w*.88-8,shh=sh-8;
 s+=`<svg x="${sx}" y="${sy}" width="${sw}" height="${shh}" viewBox="0 0 ${sw.toFixed(1)} ${shh.toFixed(1)}"><rect width="${sw}" height="${shh}" fill="#e9ecf0"/><rect width="${sw}" height="11" fill="#c9ced6"/><text x="3" y="8.5" font-size="8" font-weight="700" fill="#16181c">WSJT-X</text>${S.pc.tune?`<rect x="${sw-24}" y="1.5" width="22" height="8" rx="2" fill="#d4232c"/>`:''}<g transform="translate(2 13)">${wfall(E.pc,sw-4,shh-15,true)}</g></svg>`;
 s+=`<path d="M${x} ${y+h}L${x+w*.06} ${y+sh}H${x+w*.94}L${x+w} ${y+h}Z" fill="var(--case)" stroke="var(--d-ol)" stroke-width="1.5"/></g>`;
 d.ports.forEach((p,j)=>rp[pk+'.'+p.id]={x:x+w+8,y:y+sh-10+j*14});return s}
function drawIfc(dk,r,rp){const d=IT[dk].d,[W0,H0]=d.look.dims_mm,bw=Math.max(24,Math.min(r.w-56,64)),bh=bw*H0/W0,x=r.x+(r.w-bw)/2,y=r.y+r.h-bh-24;let s='';
 s+=`<text class="lb" x="${r.x+r.w/2}" y="${r.y+14}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">${esc(d.brand)}</text>`;
 s+=`<g data-drag="dev:${dk}" tabindex="0" role="button" aria-label="${esc(itemName(dk))}"><rect x="${x+2}" y="${y+3}" width="${bw}" height="${bh}" rx="6" fill="var(--d-sh)"/><rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="6" fill="#16181c" stroke="var(--d-ol)" stroke-width="1.5"/><circle cx="${x+bw*.2}" cy="${y+bh*.3}" r="2.5" fill="${S.place.pc&&ev().pc&&ev().pc.seen.includes(dk)?'#3ad15a':'#3b4049'}"/></g>`;
 d.ports.filter(p=>p.pos).forEach(p=>rp[dk+'.'+p.id]={x:p.face==='left'?x-10:x+bw+10,y:y+p.pos[0]*bh});return s}
// antenna outside the window: mast, radials and the FEED socket at its base
function drawAnt(ak,o,rp,ix,n){const d=IT[ak].d,w=o.win,two=ix!=null,kk=!two?1:n>2?.3:.5,x=w.x+w.w*(!two?.68:n>2?[.17,.5,.83][ix]:ix?.77:.3),top=w.y+8,base=w.y+w.h-(o.wide?44:26),fy=base+(o.wide?20:12);let s='';
 s+=`<g data-drag="dev:${ak}" tabindex="0" role="button" aria-label="${esc(itemName(ak))}"><rect x="${x-16}" y="${top}" width="32" height="${fy-top}" fill="transparent"/><path d="M${x} ${top}V${base}" stroke="#f4f5f7" stroke-width="4" stroke-linecap="round"/><path d="M${x} ${top}V${base}" stroke="#5b616b" stroke-width="1"/>`;
 [[.25,6],[.5,9],[.72,7]].forEach(([v,wd])=>{const y=top+(base-top)*v;s+=`<rect x="${x-wd/2}" y="${y}" width="${wd}" height="10" rx="2" fill="#e9ecf0" stroke="#5b616b"/>`});
 s+=`<path d="M${x} ${base}l${-w.w*.32*kk} 12M${x} ${base}l${w.w*.22*kk} 14M${x} ${base}l-8 18" stroke="#e9ecf0" stroke-width="2.5"/><rect x="${x-5}" y="${base-2}" width="10" height="${fy-base}" fill="#8a9099"/></g>`;
 if(two&&o.wide)s+=`<text class="lb" x="${x}" y="${w.y+w.h-6}" text-anchor="middle" font-size="${n>2?9:11}" font-weight="700" fill="var(--ink)">${esc(d.model)}</text>`;
 if(o.wide&&!two)s+=`<text class="lb" x="${w.x+8}" y="${w.y+22}" font-size="13" font-weight="700" fill="var(--ink)">${esc(d.model)} · FEED</text>`;
 s+=sockG(d.ports[0].conn,x,fy,null,o.wide?1:.8);rp[ak+'.feed']={x,y:fy};G.socks.push({id:ak+'.feed',x,y:fy,r:13});
 return s}
function lockText(k){const L=t(),i=MISSIONS.findIndex(m=>m.id===CUR);return MISSIONS.slice(i+1).some(m=>(m.open||[]).includes(k))?L.next2:L.closed}
function draw(){const W=svg.clientWidth||700,outs=Object.keys(CAB).filter(c=>S.out[c]),TP=trayPack(W,outs.filter(c=>CAB[c].some(e=>!S.att[e]))),o=lay(W,TP.rows),L=t(),E=ev(),D=drag&&drag.src||sel,sv=sockView(),bv=bothView(),open=M().open,rp={};let s='';
 HN=hintNow(E);G={socks:[],slots:{},tray:o.tray,o};const LS=litDevs(),cg=(k,str)=>LS.size&&k&&!LS.has(k)?`<g class="calm">${str}</g>`:str;
 s+=`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient></defs>`;
 const w=o.win;s+=`<rect x="${w.x}" y="${w.y}" width="${w.w}" height="${w.h}" rx="10" fill="url(#sky)" stroke="var(--ink)" stroke-width="3"/><path d="M${w.x+w.w/2} ${w.y}v${o.wide?80:24}" stroke="var(--ink)" stroke-width="3"/>`;
 const dk=D&&/^(item|dev):/.test(D)?D.split(':')[1]:null;
 const AN=ANS();for(const[sk,a,ix]of AN.length>1?AN.map((k,i)=>[k,o[k],i]):[['ant',o.ant,null]]){G.slots[sk]=a;const two=ix!=null,lab=two?String(ix+1):L.slot.ant;
  if(S.place[sk])s+=cg(S.place[sk],drawAnt(S.place[sk],o,rp,ix,AN.length));
  else if(open.includes(sk)){const ok=dk&&IT[dk].kind==='ant';s+=`<g data-tgt="slot:${sk}" tabindex="0" role="button" aria-label="${L.slot.ant}${two?' '+lab:''}"><rect x="${a.x}" y="${a.y}" width="${a.w}" height="${a.h}" rx="8" fill="${ok?'var(--acc)':'var(--bench)'}" fill-opacity="${ok?.35:.7}" stroke="${ok?'var(--ink)':'var(--mute)'}" stroke-width="2.5" stroke-dasharray="6 5"/><text class="lb" x="${a.x+a.w/2}" y="${a.y+a.h/2+5}" text-anchor="middle" font-size="${two?18:13}" font-weight="700" fill="var(--ink)">${lab}</text></g>`;if(HN.slot===sk)s+=ringR(a,3)}
  else s+=`<rect x="${a.x}" y="${a.y}" width="${a.w}" height="${a.h}" rx="8" fill="var(--bench)" fill-opacity=".7" stroke="var(--mute)" stroke-width="2" stroke-dasharray="6 5"/>${lock(a.x+a.w/2,a.y+(o.wide?40:18))}<text class="lb" x="${a.x+a.w/2}" y="${a.y+(o.wide?76:40)}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">${L.slot.ant}</text>${o.wide?`<text class="lb" x="${a.x+a.w/2}" y="${a.y+96}" text-anchor="middle" font-size="13" fill="var(--mute)">${lockText('ant')}</text>`:''}`}
 const q=o.qso,rs=radios(),lit=[rs.length>0&&rs.every(k=>S.on[k]),E.rf.ok&&!E.rf.rev&&!!E.rf.rk&&!!S.on[E.rf.rk],!!E.pc&&E.pc.cat&&E.pc.rx];
 s+=`<rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" rx="3" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="2"/><text x="${q.x+14}" y="${q.y+30}" font-size="20" font-weight="900" style="font-family:var(--sans)" fill="${lit.every(Boolean)?'var(--acc)':'var(--d-txt)'}">${L.qso}</text>`;
 let lx=q.x+14;L.lamps.forEach((l,i)=>{const x=lx;lx+=33+l.length*8;s+=`<circle cx="${x+9}" cy="${q.y+60}" r="9" fill="${lit[i]?'#3ad15a':'#4a5160'}" stroke="#00000055"/><text x="${x+23}" y="${q.y+65}" font-size="13" font-weight="700" fill="${lit[i]?'#ffffff':'var(--d-txt)'}">${l}</text>`});
 const hideR=k=>sv&&['radio','pc','ifc'].includes(STYPE[k]),SL=[...(open.includes('pc')?['r1',...(open.includes('r2')?['r2']:[]),'pc','ifc','pw','acc']:['r1','r2','pw','acc']),...(open.includes('tun')?['tun']:[])];
 if(o.wide)s+=`<rect x="0" y="${o.desk}" width="${W}" height="16" fill="var(--board)"/><rect x="0" y="${o.desk}" width="${W}" height="3" fill="var(--ink)" opacity=".5"/><rect x="170" y="${o.desk+142+(o.dy||0)}" width="${W-170}" height="10" fill="var(--board)"/>`;
 else['r1','r2','pw','acc',...(open.includes('tun')?['tun']:[])].filter(k=>!(sv&&k==='r1')).forEach(k=>{const r=o.slots[k];s+=`<rect x="0" y="${r.y+r.h}" width="${W}" height="8" fill="var(--board)"/>`});
 if(o.low&&!o.wide)s+=`<rect x="0" y="${o.slots.pc.y-12}" width="${W}" height="8" fill="var(--board)"/>`;
 if(o.row2)s+=`<rect x="170" y="${o.desk+142+o.row2+(o.dy||0)}" width="${W-170}" height="10" fill="var(--board)"/>`;
 if(bv&&o.ch&&o.ch.n)s+=`<rect x="${o.wide?170:12}" y="${o.ch.y}" width="${W-(o.wide?186:24)}" height="${o.ch.h}" rx="6" fill="var(--board)" fill-opacity=".35"/><text class="lb" x="${o.wide?W-22:22}" y="${o.ch.y+o.ch.h-4}" text-anchor="${o.wide?'end':'start'}" font-size="11" font-weight="700" fill="var(--mute)">${L.chan}</text>`;
 const u=o.out;s+=`<text class="lb" x="${u.x+u.w/2}" y="${u.y-8}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--mute)">${L.wall}</text><rect x="${u.x}" y="${u.y}" width="${u.w}" height="${u.h}" rx="12" fill="#f4f5f7" stroke="var(--ink)" stroke-width="2"/><circle cx="${u.x+u.w/2}" cy="${u.y+u.h/2}" r="20" fill="#dfe2e7" stroke="#9aa1ab" stroke-width="2"/><circle cx="${u.x+u.w/2-8}" cy="${u.y+u.h/2}" r="3" fill="#3b4049"/><circle cx="${u.x+u.w/2+8}" cy="${u.y+u.h/2}" r="3" fill="#3b4049"/>`;
 G.socks.push({id:'wall',x:u.x+u.w/2,y:u.y+u.h/2,r:15});
 for(const k of SL){if(hideR(k))continue;const r=o.slots[k];G.slots[k]=r;const d=S.place[k];if(d)continue;
  const op=open.includes(k),ok=op&&dk&&IT[dk].kind===STYPE[k];
  s+=`<g data-tgt="slot:${k}" tabindex="0" role="button" aria-label="${L.slot[STYPE[k]]}"><rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="12" fill="${ok?'var(--acc)':'var(--bg)'}" fill-opacity="${ok?.25:.5}" stroke="${ok?'var(--ink)':'var(--mute)'}" stroke-width="2.5" stroke-dasharray="8 6"/>${op?'':lock(r.x+r.w/2,r.y+r.h/2-22)}<text x="${r.x+r.w/2}" y="${r.y+r.h/2+5}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--mute)">${L.slot[STYPE[k]]}</text>${op?'':`<text x="${r.x+r.w/2}" y="${r.y+r.h/2+24}" text-anchor="middle" font-size="13" fill="var(--mute)">${lockText(k)}</text>`}</g>`;
  if(HN.slot===k)s+=ringR(r,3)}
 let pg=null;const pk=S.place.pw;
 if(pk){const P=IT[pk].d,r=o.slots.pw;pg=psuGeo(P,r);const b=pg.b,on=!!S.on[pk]&&E.mains,A=E.load,over=A>P.output.a_cont;
  const c0=s.length;s+=`<text class="lb" x="${r.x+4}" y="${r.y+14}" font-size="13" font-weight="700" fill="var(--ink)">${esc(itemName(pk))}</text>`;
  s+=`<g data-drag="dev:${pk}" tabindex="0" role="button" aria-label="${esc(itemName(pk))}"><rect x="${b.x+3}" y="${b.y+4}" width="${b.w}" height="${b.h}" rx="10" fill="var(--d-sh)"/><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10" fill="var(--case)" stroke="var(--d-ol)" stroke-width="2"/></g>`;
  if(HN.back===pk)s+=ringR(b,5);
  const dd=pg.d,fs=Math.min(20,dd.h*.4),an=(P.look.layout.display||{}).kind==='analog';s+='<g pointer-events="none">';if(an){const cx=dd.x+dd.w/2,cy=dd.y+dd.h*.95,rr=Math.min(dd.w*.42,dd.h*.85),fr=on&&!S.trip?Math.min(1,A/P.output.a_cont):0,ag=(-60+120*fr)*Math.PI/180;s+=`<rect x="${dd.x}" y="${dd.y}" width="${dd.w}" height="${dd.h}" rx="5" fill="#efe6c8" stroke="#1d2025" stroke-width="1.5"/><path d="M${(cx-rr*.87).toFixed(1)} ${(cy-rr*.5).toFixed(1)}A${rr.toFixed(1)} ${rr.toFixed(1)} 0 0 1 ${(cx+rr*.87).toFixed(1)} ${(cy-rr*.5).toFixed(1)}" fill="none" stroke="#5b4a2a" stroke-width="1.5"/><path d="M${cx} ${cy}L${(cx+rr*.9*Math.sin(ag)).toFixed(1)} ${(cy-rr*.9*Math.cos(ag)).toFixed(1)}" stroke="${S.trip?'#d4232c':'#1d2025'}" stroke-width="2" stroke-linecap="round"/><text x="${dd.x+dd.w-5}" y="${dd.y+dd.h*.3}" text-anchor="end" font-size="${(fs*.55).toFixed(1)}" font-weight="800" fill="#3a3220">A</text>`}else s+=`<rect x="${dd.x}" y="${dd.y}" width="${dd.w}" height="${dd.h}" rx="6" fill="${on?(S.trip?'#3a0b0e':'var(--d-lcd)'):'#0b0d12'}"/>`+(!an&&on?(S.trip?`<text class="mono" x="${dd.x+dd.w/2}" y="${dd.y+dd.h*.62}" text-anchor="middle" font-size="${fs}" fill="#ff4d5e">PROT</text>`:`<text class="mono" x="${dd.x+6}" y="${dd.y+dd.h*.48}" font-size="${fs}" fill="var(--d-li)">${P.output.v_nom.toFixed(1)} V</text><text class="mono" x="${dd.x+6}" y="${dd.y+dd.h*.86}" font-size="${fs*.8}" fill="${over?'#d4232c':'var(--d-li)'}">${A.toFixed(1)} A</text>`):'');s+='</g>';// display: taps reach the case
  const sw=pg.sw,son=!!S.on[pk];s+=`<g data-act="psuSw" tabindex="0" role="switch" aria-checked="${son}" aria-label="${esc(ctl(P).label)}"><rect x="${sw.x-6}" y="${sw.y-8}" width="${sw.w+12}" height="${sw.h+16}" fill="transparent"/><rect x="${sw.x}" y="${sw.y}" width="${sw.w}" height="${sw.h}" rx="5" fill="#1d2025"/><rect x="${sw.x+3}" y="${son?sw.y+3:sw.y+sw.h/2}" width="${sw.w-6}" height="${sw.h/2-3}" rx="3" fill="${son?(on&&!S.trip?'#3ad15a':'#5b616b'):'#3b4049'}"/><text x="${sw.x+sw.w/2}" y="${sw.y+15}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">I</text><text x="${sw.x+sw.w/2}" y="${sw.y+sw.h-5}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">O</text></g>`;
  if(HN.act==='psuSw')s+=ringR(sw,5);
  P.ports.filter(p=>p.face==='front'&&p.pos).forEach(p=>{const c=pg[p.id];s+=sockG(p.conn,c.x,c.y,p.pol);G.socks.push({id:pk+'.'+p.id,x:c.x,y:c.y,r:15})});
  P.ports.filter(p=>p.face==='front'&&p.pol).forEach(p=>{const c=pg[p.id];s+=`<text x="${c.x}" y="${c.y+5}" text-anchor="middle" font-size="14" font-weight="900" fill="#fff" pointer-events="none">${p.pol==='+'?'+':'−'}</text>`});if(LS.size&&!LS.has(pk))s=s.slice(0,c0)+'<g class="calm">'+s.slice(c0)+'</g>'}
 const tnr=S.place.tun?drawTuner(S.place.tun,o.slots.tun,E,rp):'';
 const mtr=S.place.acc?(IT[S.place.acc].d.type==='coax_switch'?drawSwitch:(IT[S.place.acc].d.rf||{}).tee?drawTee:IT[S.place.acc].d.type==='multiplexer'?drawMux:IT[S.place.acc].d.type==='router'?drawRouter:drawMeter)(S.place.acc,o.slots.acc,E,rp):'';
 const fp=s.length;let fp2=-1;if(sv)s+=drawSock(focusR(),o,rp);else{const fr=bv?{}:rp;for(const rk of radios())s+=cg(rk,drawFront(rk,o.slots[slotOf(rk)],fr));if(S.place.pc)s+=cg(S.place.pc,drawPC(S.place.pc,o.slots.pc,E,fr));if(S.place.ifc)s+=cg(S.place.ifc,drawIfc(S.place.ifc,o.slots.ifc,fr));fp2=s.length;if(bv)o.rear.forEach(g=>{s+=cg(g.k,drawSock(g.k,o,rp,{x:g.x,y:g.y,w:g.w,h:g.h}))})}
 const held=D&&D.startsWith('end:')?D.slice(4):null;
 if(held)G.socks.forEach(k=>{if(mates(END[held].conn,sockConn(k.id))&&holders(k.id).filter(e=>e!==held).length<capOf(k.id))s+=ring(k.x,k.y,17)});
 else{if(HN.cord&&pg)s+=ring(u.x+u.w/2,u.y+u.h/2,30);(HN.socks||[]).forEach(id=>{const k=G.socks.find(x=>x.id===id);if(k&&holders(id).length<capOf(id))s+=ring(k.x,k.y,17)})}
 const tr=o.tray;
 s+=`<g data-tgt="tray"><rect x="${tr.x}" y="${tr.y}" width="${tr.w}" height="${tr.h}" rx="12" fill="var(--bg)" fill-opacity=".55" stroke="var(--mute)" stroke-width="2" stroke-dasharray="4 5"/><text x="${tr.x+10}" y="${tr.y+18}" font-size="13" font-weight="700" fill="var(--mute)">${L.tray}</text></g>`;
 const tpos=e=>({x:tr.x+TP.pos[e].dx,y:tr.y+40+TP.pos[e].row*70});
 const P=e=>{const v=S.att[e];if(v){if(v==='wall')return{x:u.x+u.w/2,y:u.y+u.h/2};const i=holders(v).indexOf(e),[d,p]=v.split('.');let z=null;z=(d===pk&&pg&&pg[p])||rp[v]||null;if(z)return i>0?{x:z.x+9*i,y:z.y+13*i}:z}return e==='cord'?o.rest:tpos(e)};
 if(S.place.acc)s+=cg(S.place.acc,mtr);if(S.place.tun)s+=cg(S.place.tun,tnr);// tuner and meter under the cables, so a cable to them stays visible (v43)
 const cb0=s.length; s+='<g pointer-events="none">';// cable bodies: taps pass through to the device underneath
 if(pg){const c=P('cord'),from={x:o.wide?pg.b.x:pg.b.x+pg.b.w,y:pg.b.y+16};s+=`<path d="${sag(from,c,40)}" stroke="#6b7280" stroke-width="5" fill="none" stroke-linecap="round"/>`}
 const hc=hlOf(D),dimE=(e,g)=>hc&&END[e]&&END[e].cab!==hc?`<g opacity=".22">${g}</g>`:g;
 const at=e=>{const v=S.att[e];return!!v&&(v==='wall'||(v.split('.')[0]===pk&&!!pg&&!!pg[v.split('.')[1]])||!!rp[v])},CH=bv&&o.ch,jog=p=>o.wide&&p.x<170&&p.y<o.desk?[{x:150,y:p.y}]:[],RT=new Map();
 if(CH){const it=[];outs.forEach(c=>{const es=CAB[c];if(!es.every(at))return;const pl=es.filter(e=>!END[e].leg),lg=es.filter(e=>END[e].leg);let A,B,J=null;
   if(pl.length===1&&lg.length){A=P(pl[0]);const Ls=lg.map(P);J={x:Ls.reduce((q,z)=>q+z.x,0)/Ls.length,y:Math.min(...Ls.map(z=>z.y))-24};B=J}else{A=P(es[0]);B=P(es[es.length-1])}
   const xa=jog(A).length?150:A.x,xb=jog(B).length?150:B.x;it.push({c,A,B,J,xa,xb,lo:Math.min(xa,xb),hi:Math.max(xa,xb)})});
  it.sort((p,q)=>p.lo-q.lo||q.hi-p.hi);const lanes=[];it.forEach(r=>{let i=lanes.findIndex(x=>x+14<=r.lo);if(i<0){i=lanes.length;lanes.push(0)}lanes[i]=r.hi;r.ln=i});
  const sp=Math.max(3.5,Math.min(9,CH.h/(lanes.length+1)));it.forEach(r=>{r.y=CH.y+(r.ln+1)*sp;RT.set(r.c,r)})}
 outs.forEach(c=>{const a0=s.length,es=CAB[c],cb=IT[c].d.cable,pl=es.filter(e=>!END[e].leg),lg=es.filter(e=>END[e].leg),st=cst(c),rt=RT.get(c),
   ln=(d,x)=>`<path d="${d}" stroke="${x.o}" stroke-width="${x.w+3}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${x.c}" stroke-width="${x.w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  if(pl.length===1&&lg.length){const a=P(pl[0]),Ls=lg.map(P),mx=Ls.reduce((q,z)=>q+z.x,0)/Ls.length,J=rt?rt.J:[a,...Ls].every(inT)?{x:(a.x+mx)/2,y:a.y-(cb.fuse_a?52:22)}:{x:(a.x+mx)/2,y:Math.max(a.y,...Ls.map(z=>z.y))+30};
   s+=rt?ln(rr([a,...jog(a),{x:rt.xa,y:rt.y},{x:rt.xb,y:rt.y},J],9),st):ln(sag(a,J,30),st);
   lg.forEach((e,i)=>{const z=Ls[i],pc=END[e].leg.pol==='+'?{c:'#d4232c',o:'#16181c',w:4}:{c:'#3b4049',o:'#000',w:4};
    s+=rt?ln(rr([J,{x:z.x,y:J.y},z],7),pc):ln(sag(J,z,20),pc);
    if(cb.fuse_a){const m0=(J.y+z.y)/2,f=rt?{x:z.x,y:J.y<z.y?Math.min(m0,z.y-23):m0}:{x:(J.x+z.x)/2,y:J.y<z.y?Math.min(m0,z.y-23):m0};s+=`<g pointer-events="none"><rect x="${f.x-11}" y="${f.y-5}" width="22" height="10" rx="5" fill="#f1d27a" stroke="#7a5c12" stroke-width="1.5"/><text x="${f.x}" y="${f.y+2.7}" text-anchor="middle" font-size="7.5" font-weight="900" fill="#3a2a00">${cb.fuse_a} A</text></g>`}})}
  else{const a=P(es[0]),b=P(es[es.length-1]);s+=rt?ln(rr([a,...jog(a),{x:rt.xa,y:rt.y},{x:rt.xb,y:rt.y},...jog(b).reverse(),b],9),st):ln(sag(a,b,40),st)}
  if(hc&&hc!==c)s=s.slice(0,a0)+'<g opacity=".22">'+s.slice(a0)+'</g>'});
 s+='</g>';
 if(bv&&!o.wide&&fp2>=0){const fr=s.slice(fp,fp2),mid=s.slice(fp2,cb0),cb=s.slice(cb0);s=s.slice(0,fp)+mid+cb+fr}// phone: cables run behind the radio fronts but over the rear panels, so plugged ends stay visible
 const ends=[...(pg?['cord']:[]),...outs.flatMap(c=>CAB[c])];
 ends.forEach(e=>{const p=P(e);s+=dimE(e,endG(e,p.x,p.y));if(!S.att[e]&&e!=='cord')s+=`<text class="lb" x="${p.x}" y="${p.y+34}" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">${esc(endName(e))}</text>`});
 if(HN.cord&&pg&&!held&&!S.att.cord)s+=ring(o.rest.x,o.rest.y,22);
 for(const sid in(S.adp||{})){const k=G.socks.find(z=>z.id===sid),l=S.adp[sid];if(!k)continue;const far=connName(sockConn(sid));s+=`<g data-drag="adp:${sid}" tabindex="0" role="button" aria-label="${esc(far)}"><rect x="${k.x-18}" y="${k.y-18}" width="36" height="36" rx="9" fill="none" stroke="#e8a317" stroke-width="3.5"/><text x="${k.x}" y="${k.y-22}" text-anchor="middle" font-size="10" font-weight="800" fill="#e8a317">${l.length>1?l.length+'× ':''}${esc(far)}</text></g>`}
 G.socks.forEach(k=>{s+=`<circle data-tgt="sock:${k.id}" cx="${k.x}" cy="${k.y}" r="${k.r}" fill="transparent" tabindex="-1"><title>${esc(sockName(k.id))}</title></circle>`});
 ends.filter(e=>S.att[e]).forEach(e=>{const p=P(e),g=dimE(e,endG(e,p.x,p.y));s+=held&&e!==held?`<g pointer-events="none">${g}</g>`:g});// while an end is held, plugged ends let taps through to the socket under them
 svg.setAttribute('viewBox',`0 0 ${W} ${o.H}`);svg.setAttribute('height',o.H);svg.innerHTML=s;
 svg.setAttribute('aria-label',L.ms[CUR].h1+': '+L.ms[CUR].steps().map((x,i)=>(steps()[i].ok(E)?'✓ ':'✕ ')+x[0]).join(', '))}

// ---- page ----
function srcRows(L){const rows=[],u=v=>v===false?L.unv:'',its=M().items;
 for(const rk of its.filter(k=>IT[k].kind==='radio')){const d=IT[rk].d,pi=d.power_in,pl=d.look.port_layout||{},c=ctl(d),ru=rule(d);
  rows.push([fill(L.rowPow,{r:d.model}),fill(L.rowPowV,{v:nf(pi.v_nom),a:pi.psu_min_a,rx:nf(pi.rx_a),tx:nf(pi.tx_a_max)}),pi.src]);
  const by=FACES.concat('front').filter(f=>d.ports.some(p=>p.face===f)).map(f=>fname(f)+': '+d.ports.filter(p=>p.face===f).map(p=>p.label).join(', ')).join(' · ');
  rows.push([fill(L.rowSock,{r:d.model}),by+'. '+(pl.verified?L.rowSockOk:L.rowSockAp),pl.src||'']);
  rows.push([fill(L.rowKey,{r:d.model,k:c.label}),fill(L.keyV[ru.on],{s:nf(ru.hold_s)})+'; '+fill(L.offV[ru.off],{s:nf(ru.hold_s)})+(c.face==='top'?L.onTop:'')+u(c.verified),c.src]);
  if(isPC()&&d.usb){const b=d.usb;rows.push([fill(L.rowUsb,{r:d.model}),fill(L.rowUsbV,{d:b.driver,p:b.serial.map(x=>x.name).join(' · '),a:b.audio||L.noAud})+u(b.verified),b.src+(b.verify?' — '+b.verify:'')]);
   (d.menu||[]).forEach(m=>rows.push([d.model+' '+m.label,fill(L.rowMenuV,{p:m.path,o:m.options.join(' / '),d:m.default})+(m.unit?' '+m.unit:''),m.src+(m.verify?' — '+m.verify:'')]))}}
 its.filter(k=>IT[k].kind==='ant').forEach(k=>{const d=IT[k].d;rows.push([itemName(k),fill(L.rowAnt,{b:d.bands.join(' '),w:d.rf.max_w,c:connName(d.ports[0].conn)})+u(d.ports[0].verified),d.ports[0].src])});
 its.filter(k=>IT[k].kind==='acc'&&IT[k].d.type==='meter').forEach(k=>{const d=IT[k].d,r=d.rf.range_mhz[0],pl=d.look.port_layout||{},c=ctl(d),ru=rule(d);
  rows.push([fill(L.rowSock,{r:itemName(k)}),fill(L.rowMtr,{lo:nf(r[0]),hi:nf(r[1]),w:d.rf.max_w,mn:nf(d.rf.min_w)})+' '+connName(port(d,'tx').conn)+'.'+u(pl.verified),pl.src||'']);
  rows.push([fill(L.rowKey,{r:d.model,k:c.label}),fill(L.keyV[ru.on],{s:nf(ru.hold_s)})+'; '+fill(L.offV[ru.off],{s:nf(ru.hold_s)})+u(c.verified),c.src])});
 its.filter(k=>IT[k].kind==='pc').forEach(k=>{const d=IT[k].d;rows.push([itemName(k),fill(L.rowPCV,{a:d.pc.audio}),L.gameRec])});
 its.filter(k=>IT[k].kind==='ifc').forEach(k=>{const d=IT[k].d,b=d.usb,pl=d.look.port_layout||{};rows.push([fill(L.rowSock,{r:d.model}),L.rowDgS+u(pl.verified),pl.src||'']);rows.push([fill(L.rowUsb,{r:d.model}),fill(L.rowDgV,{a:b.audio,s:b.serial[0].name,p:b.ptt})+u(b.verified),b.src])});
 its.filter(k=>IT[k].kind==='cable').forEach(c=>{const d=IT[c].d,cb=d.cable;rows.push([itemName(c),itemDesc(c)+(cb.len_m&&cb.kind!=='coax'&&cb.kind!=='usb'?fill(L.len,{m:nf(cb.len_m)}):'')+u(cb.verified),/^Game type record/.test(cb.src)?L.gameRec+(cb.base?' · '+DEV[cb.base].cable.src:''):cb.src])});
 its.filter(k=>IT[k].kind==='power').forEach(k=>{const o=IT[k].d.output;rows.push([itemName(k),fill(L.rowPsuV,{v:nf(o.v_nom),a:o.a_cont,p:o.a_peak}),/^Game type record/.test(o.src)?L.gameRec:o.src])});
 if(CUR==='m2')rows.push([L.rowDummy,L.rowDummyV,'QSO Ready']);
 if(isPC()){const W=DEV['wsjt-x'];rows.push([L.rowWs,fill(L.rowWsV,{b:WSJ.radio.baud.join(', '),m:WSJ.radio.ptt_method.join(', ')}),W.src]);rows.push([L.rowWa,L.rowWaV,W.src]);rows.push([L.rowGame,L.rowGame4V,'QSO Ready'])}
 if(M().log)rows.push([L.rowLg,L.rowLgV,'HRD: QSO Forwarding (support.hamradiodeluxe.com/…/51000052684); HRD: WSJT-X/FT8 ile HRD Logbook, N1MM yayını → 2333 (hamradiodeluxe.com blog); GridTracker: WSJT-X yapılandırması (docs.gridtracker.org, Appendix B)']);
 if(M().hrd)rows.push([L.rowHrd,L.rowHrdV,'HRD: Getting started with Rig Control (support.hamradiodeluxe.com/…/51000052476); HRD: Generic configuration for DM 780 (…/51000056269)']);
 if(CUR==='m3')rows.push([L.rowGame,fill(L.rowGameV,{f:nf(GAME.mhz),s:S.place.ant?nf(swrSeen(S.place.ant)):'–',k:nf(rule(IT.sw102.d).hold_s)}),'QSO Ready']);
 if(its.some(k=>IT[k].kind==='tun')){its.filter(k=>IT[k].kind==='tun').forEach(k=>{const d=IT[k].d,r=d.rf;rows.push([itemName(k),fill(L.rowTunV,{lo:nf(r.range_mhz[0][0]),hi:nf(r.range_mhz[r.range_mhz.length-1][1]),w:r.max_w,m:nf(r.match_swr_max)})+u(r.verified),r.src+(r.match_verify?' — '+r.match_verify:'')+(r.verify?' — '+r.verify:'')])});rows.push([L.rowTunG,L.rowTunGV,'QSO Ready'])}
 if(M().net||M().free){for(const k of RADIOS.filter(x=>NET(x)&&its.includes(x))){const n=NET(k),d=IT[k].d;rows.push([fill(L.net.rowNet,{r:d.model}),fill(L.net.rowNetV,{k:[n.lan&&'LAN',n.wlan&&'Wi-Fi'].filter(Boolean).join(' + '),p:n.control_port?'UDP '+n.control_port:'–',d:n.dhcp===false?L.net.nodhcp:L.net.dhcp})+(n.needs?' — '+n.needs:'')+u(n.verified),n.src+(n.verify?' — '+n.verify:'')])}
  its.filter(k=>IT[k].kind==='acc'&&IT[k].d.type==='router').forEach(k=>{const d=IT[k].d,n=d.network;rows.push([fill(L.net.rowRt,{r:d.model}),fill(L.net.rowRtV,{n:d.ports.length,s:n.ssid,a:n.subnet,g:n.gateway})+u(n.verified),n.src])});
  rows.push([L.net.rowHn,L.net.rowHnV,L.net.rowHnS])}
 return rows}
const wonM=m=>m.daily?WON[m.id]===today():!!WON[m.id];
const mtext=(ML,k)=>typeof ML[k]==='function'?ML[k]():ML[k];
function render(){const L=t(),ML=L.ms[CUR],E=ev(),cur=curStep(E),ST=ML.steps(),H=hintNow(E);
 document.documentElement.lang=L0;
 for(const k of['dr','tap','tasks','src','dh'])document.getElementById('t-'+k).textContent=L[k];
 for(const k of['lv','h1','goal'])document.getElementById('t-'+k).textContent=mtext(ML,k);
 document.getElementById('how').innerHTML=ML.how.map((h,i)=>`<li><b>${i+1}</b>${esc(h)}</li>`).join('');
 {const bt=(m,i,vis)=>`<button data-m="${m.id}"${vis?'':' hidden'} aria-current="${m.id===CUR}" class="${wonM(m)?'done':''}" ${m.soon?'disabled':''}><b>${wonM(m)?'✓':m.daily?'★':m.id==='sb'?'∞':DN[m.id]}</b><span>${esc(L.ms[m.id].name)}${m.soon?` <small>· ${L.soon}</small>`:''}</span></button>`;
 document.getElementById('mbar').innerHTML=MISSIONS.map((m,i)=>{const gi=MGROUPS.findIndex(g=>g.ids.includes(m.id));if(gi<0)return bt(m,i,true);const g=MGROUPS[gi];if(g.ids[0]!==m.id)return'';
  const on=g.ids.includes(CUR),sh=on?CUR:g.ids[0],h=bt(MISSIONS.find(x=>x.id===sh),i,true).replace(/<span>.*?<\/span>/,'<span>'+esc(GTXT[L0][gi].name)+'</span>').replace('data-m="'+sh+'"','data-m="'+sh+'" data-g="'+gi+'"');return h+g.ids.filter(id=>id!==sh).map(id=>`<button data-m="${id}" hidden></button>`).join('')}).join('')}
 {const gi=MGROUPS.findIndex(g=>g.ids.includes(CUR)),v=document.getElementById('vsel');if(gi<0)v.innerHTML='';else{const g=MGROUPS[gi],G=GTXT[L0][gi];v.innerHTML=`<span>${esc(G.lab)}</span>`+g.ids.map((id,k)=>`<button data-vm="${id}" aria-pressed="${id===CUR}">${esc(G.o?G.o[k]:g.opts[k])}</button>`).join('')}}
 document.querySelectorAll('#lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===L0));
 const rs=desk(),fr=focusR(),nud=!!H.view&&S.view!=='both'&&S.view!==H.view&&rs.length>0&&(H.view!=='sock'||Object.keys(CAB).some(c=>S.out[c]));
 document.getElementById('view').innerHTML=[['both',L.vBoth],['front',L.vFront],['sock',L.vSock]].map(([v,l])=>`<button data-v="${v}" aria-pressed="${S.view===v}" class="${nud&&H.view===v?'nudge':''}">${l}</button>`).join('');
 const fc=document.getElementById('focus');fc.hidden=!(S.view==='sock'&&rs.length>1);fc.innerHTML=rs.map(k=>`<button data-f="${k}" aria-pressed="${k===fr}">${esc(dName(k))}</button>`).join('');
 document.getElementById('vhint').innerHTML=(S.view==='sock'?esc(L.vhs):S.view==='both'?esc(L.vhb):'')+(Object.keys(CAB).some(c=>S.out[c])?' <span class="cl">'+CLK.map(([k,c])=>`<i style="background:${c}"></i>${esc(L.ck[k])}`).join('')+'</span>':'');
 const used=k=>IT[k].kind==='cable'?!!S.out[k]:IT[k].kind==='adp'?adpUsed(k):!!slotOf(k),pulse=k=>(H.items||[]).includes(k);
 document.getElementById('drawerCard').classList.toggle('dropok',backable(sel));
 {const TMS=new Set(),ib=k=>`<button class="item${used(k)?' used':''}${sel==='item:'+k?' sel':''}${!used(k)&&pulse(k)?' pulse-b':''}" ${used(k)?'aria-disabled="true"':`data-drag="item:${k}"`}>${mini(k)}<span>${tmMark(itemName(k),TMS)}<small>${used(k)?(IT[k].kind==='cable'?L.inTray:IT[k].kind==='adp'?L.onSock:L.onDesk):esc(itemDesc(k))}</small></span></button>`,Ld=L.dw,ks=shownItems();document.getElementById('drawer').innerHTML=DWK.map(([c])=>{const its=ks.filter(k=>dwOf(k)===c);
  const free=its.filter(k=>!used(k)).length,hint=its.some(k=>!used(k)&&pulse(k)),op=c in DWL?DWL[c]:dwOpen(c,hint);
  return`<div class="drw${op?' open':''}${hint?' hint':''}${its.length?'':' empty'}" data-dw="${c}"><button class="drw-h" type="button" data-dwt="${c}" aria-expanded="${op}"><i class="pull" aria-hidden="true"></i><b>${esc(Ld[c])}</b><small>${free}/${its.length}</small></button><div class="drw-b"${op?'':' inert'}><div class="drw-in"><div class="items">${its.length?its.map(ib).join(''):`<p class="drw-e">${esc(L.dwE)}</p>`}</div></div></div></div>`}).join('');dwSync()}
 document.getElementById('tasks').innerHTML=ST.map(([a,b],i)=>{const d=steps()[i].ok(E);return`<li class="${d?'done':i===cur?'cur':''}"><span class="bx">${d?'✓':i+1}</span><div><b>${esc(a)}</b><small>${esc(b)}</small></div></li>`}).join('');
 const box=document.getElementById('msg'),m=S.msg;box.className='msg'+(m&&m.kind?' '+m.kind:'');box.textContent=m?(m.k==='win'?(S.winO?ML.win(S.winO):''):fill(L.m[m.k]||m.k,m.o)):ST[cur<0?ST.length-1:cur][1];
 document.getElementById('reset').textContent=L.reset;
 const nx=MISSIONS[MISSIONS.findIndex(x=>x.id===CUR)+1],nb=document.getElementById('next');nb.hidden=!(S.won&&nx&&!nx.soon);nb.textContent=L.next;nb.className='btn go';
 document.getElementById('srch').innerHTML=L.srch.map(h=>`<th>${h}</th>`).join('');document.getElementById('t-srcs').textContent=L.srcS;
 {const rs=srcRows(L).slice().sort((x,y)=>String(x[0]).localeCompare(String(y[0]),L0,{sensitivity:'base'})||String(x[1]).localeCompare(String(y[1]),L0));document.getElementById('srcb').innerHTML=rs.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('');document.getElementById('srcn').textContent=fill(L.srcN,{n:rs.length});document.getElementById('srcf').textContent=fill(L.data,{v:CAT.ver})}
 document.getElementById('beta').innerHTML=`<b>BETA</b>${esc(L.beta[0])} <a href="https://github.com/TA3HRJ/qso-ready-game/issues" target="_blank" rel="noopener">${esc(L.beta[1])}</a>`+(VPREV&&VPREV!==VER?` <span class="upd">${esc(fill(L.news.upd,{v:VER}))} <a href="#news">${esc(L.news.h)}</a></span>`:'');
 {const N=L.news,nb=document.getElementById('newsb'),op=nb.querySelector('details')?.open;nb.innerHTML=`<details class="srcd"${op?' open':''}><summary><h2>${esc(N.h)}</h2><span>${esc(fill(N.cur,{v:VER,d:vDate(NEWS[0].d)}))}</span></summary><ul class="news">${NEWS.map(n=>`<li><b>${esc(fill(N.ver,{v:n.v}))}</b> <small>${esc(vDate(n.d))}</small> ${esc(L0==='tr'?n.tr:n.en)}</li>`).join('')}</ul></details>`;
  const vl=document.getElementById('verl');if(vl)vl.textContent=fill(N.cur,{v:VER,d:vDate(NEWS[0].d)})}
 document.getElementById('disc').innerHTML=L.disc.map(p=>`<p>${esc(p)}</p>`).join('');
 document.querySelectorAll('[data-fi]').forEach(e=>e.textContent=L.fam[e.dataset.fi]);
 {const G=L.legal;document.getElementById('legalb').innerHTML=`<h2>${esc(G.tmH)}</h2><p>${esc(G.tm[0])}</p><p>${esc(G.reg)}</p><ul>${TMR.filter(([w])=>w!=='Anytone').map(([w,o])=>`<li>${esc(w)}<sup class="tm">®</sup> — ${esc(o)}</li>`).join('')}</ul>${G.tm.slice(1).map(p=>`<p>${esc(p)}</p>`).join('')}<h2>${esc(G.dH)}</h2><ul><li>${esc(G.lic[0])} <a href="https://sinav.aprsagent.com/">${esc(G.lic[1])}</a></li>${G.d.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`}
 renderPC(L,E,H);renderAdd(L);renderLG(L);renderCons(L);renderBand(L);renderPick(L);renderShare(L);draw();persist();sndBtn(L);feedback();lstSync(E);ambSync(E)}
// ---- feedback: ONE place turns state changes into sparkle, click, sound and haptics (render() calls it after drawing) ----
let SND=true,PV=null,AC=null;try{SND=localStorage.getItem('qsor-snd')!=='0'}catch(e){}
function tone(f,t0,d,ty,v){const c=AC.currentTime+t0,o=AC.createOscillator(),g=AC.createGain();o.type=ty||'sine';o.frequency.value=f;g.gain.setValueAtTime(0.0001,c);g.gain.exponentialRampToValueAtTime(v||.12,c+.01);g.gain.exponentialRampToValueAtTime(.0001,c+d);o.connect(g);g.connect(AC.destination);o.start(c);o.stop(c+d+.02)}
const FXS={plug:[[330,0,.05,'square',.07],[660,.04,.08,'sine',.1]],step:[[523,0,.12],[659,.1,.16]],win:[[523,0,.14],[659,.12,.14],[784,.24,.14],[1047,.36,.34]],bad:[[196,0,.16,'sawtooth',.06]]},FXV={plug:12,step:[18,40,18],win:[30,50,30,50,80],bad:[40]};
function fxSound(k){try{if(navigator.vibrate)navigator.vibrate(FXV[k])}catch(e){}if(!SND)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();FXS[k].forEach(a=>tone(...a))}catch(e){}}
function fxPulse(x,y){const d=document.createElement('i');d.className='fxp';d.style.left=x+'px';d.style.top=y+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),700)}
function fxConfetti(){const C=['#b0413e','#24506e','#b57a18','#36884d','#22201a'],w=innerWidth;for(let i=0;i<44;i++){const d=document.createElement('i');d.className='fxc';d.style.cssText=`left:${w/2+(Math.random()-.5)*Math.min(w,520)}px;top:${innerHeight*.3}px;background:${C[i%5]};--dx:${(Math.random()-.5)*260}px;--dy:${180+Math.random()*260}px;--r:${(Math.random()-.5)*720}deg;animation-delay:${Math.random()*.15}s`;document.body.appendChild(d);setTimeout(()=>d.remove(),1900)}}
function feedback(){const E=ev(),n={m:CUR,att:{...S.att},done:steps().filter(x=>x.ok(E)).length,won:S.won,msg:S.msg},p=PV;PV=n;if(!p||p.m!==n.m)return;
 let k=null;const r=document.getElementById('scene').getBoundingClientRect();
 for(const e in n.att){const a=n.att[e];if(a&&a!=='wall'&&a!==p.att[e]){const q=G.socks.find(z=>z.id===a);if(q)fxPulse(r.left+q.x,r.top+q.y);k='plug'}}
 if(n.done>p.done){k='step';const li=document.querySelectorAll('#tasks li.done')[n.done-1];if(li){li.classList.add('pop');setTimeout(()=>li.classList.remove('pop'),900)}}
 if(n.won&&!p.won){k='win';fxConfetti();document.getElementById('msg').classList.add('cele')}
 else if(!k&&n.msg&&n.msg!==p.msg&&n.msg.kind==='bad'){k='bad';const m=document.getElementById('msg');m.classList.remove('shake');void m.offsetWidth;m.classList.add('shake')}
 if(k)fxSound(k)}
// ---- listening: what the speaker would play, by link quality: hiss, cracks, weak voice, clear voice (a babble) or FT8 tones ----
let LST=false,LSTN=null,LSTM='';
function rxMode(E){const rk=R1();if(!rk||!S.on[rk])return'off';if(!M().open.includes('ant'))return'hiss';let sw=null;
 if(E.dx){const X=E.dx,ps=mxPass(X.mk,BANDS[BAND()][0]),a=X.com&&ps[0]&&X.on[ps[0].id];if(a)sw=swrOf(a)}
 else if(E.mx){const X=E.mx;if(X.feed&&X.R[rk]&&X.R[rk].port)sw=swrOf(X.ak)}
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
// ---- ambient band: once the radio is on, a quiet, endless, unintelligible QSO in the background (sound key off = silent).
// HF without a PC: Morse calls; HF with the PC receiving: FT8-like warble in 15 s slots; VHF/UHF: FM bursts with squelch tails.
// No antenna or a bad match: the same, fainter (or crackling). The Listen key (LST) takes over while it is on.
let AMBN=null,AMBM='';
function ambKind(on,m,hf,pcrx){if(!on||m==='off')return'off';const k=hf?(pcrx?'ft8':'cw'):'fm';
 return m==='crackle'?k+'-x':m==='hiss'||m==='weak'?k+'-w':k}
function ambBuild(k){const c=AC,out=c.createGain(),T=[],nodes=[out],kind=k.split('-')[0],faint=k.endsWith('-w')||k.endsWith('-x');out.gain.value=faint?.35:1;out.connect(c.destination);let live=true;
 const later=(f,ms)=>T.push(setTimeout(()=>{if(live)f()},ms)),rnd=(a,b)=>a+Math.random()*(b-a);
 const noise=(spiky)=>{const n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=spiky?(Math.random()<.0015?(Math.random()*2-1):(Math.random()*2-1)*.03):Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;s.loop=true;s.start();nodes.push(s);return s};
 const chain=(src,ty,f,q,g)=>{const fl=c.createBiquadFilter();fl.type=ty;fl.frequency.value=f;fl.Q.value=q;const ga=c.createGain();ga.gain.value=g;src.connect(fl);fl.connect(ga);ga.connect(out);nodes.push(fl,ga);return{fl,ga}};
 chain(noise(),'lowpass',2800,.7,.012);// band noise floor
 if(k.endsWith('-x'))chain(noise(true),'bandpass',2200,.5,.25);
 const osc=g0=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';g.gain.value=0;o.connect(g);g.connect(out);o.start();nodes.push(o,g);return{o,g}};
 if(kind==='cw'){const {o,g}=osc();// random letters at about 18 wpm, one station after another, long gaps
  const tx=()=>{const f=rnd(560,780),a=rnd(.02,.055),dit=rnd(.06,.075);let t=c.currentTime+.1;o.frequency.setValueAtTime(f,t);
   const words=2+Math.floor(Math.random()*3);for(let w=0;w<words;w++){const ls=2+Math.floor(Math.random()*4);
    for(let l=0;l<ls;l++){const el=1+Math.floor(Math.random()*4);for(let e=0;e<el;e++){const d=Math.random()<.45?dit*3:dit;g.gain.setTargetAtTime(a,t,.004);g.gain.setTargetAtTime(0,t+d,.004);t+=d+dit}t+=dit*2}t+=dit*4}
   later(tx,(t-c.currentTime)*1000+rnd(4000,11000))};later(tx,rnd(600,2500))}
 else if(kind==='ft8'){// 79 tones of 0.16 s, 6.25 Hz apart, starting on the 15 s marks; 2–4 stations per slot
  const st=[0,1,2,3].map(()=>osc());
  const slot=()=>{const now=c.currentTime,wait=(15-((Date.now()/1000)%15))%15,t0=now+wait+.5;
   st.forEach((s,i)=>{if(i>1&&Math.random()<.5)return;const base=rnd(700,2100),a=rnd(.008,.02);s.g.gain.setTargetAtTime(a,t0,.02);
    for(let n=0;n<79;n++)s.o.frequency.setValueAtTime(base+Math.floor(Math.random()*8)*6.25,t0+n*.16);s.g.gain.setTargetAtTime(0,t0+12.64,.02)});
   later(slot,(wait+15)*1000-200)};slot()}
 else{const v=chain(noise(),'bandpass',900,1.2,0),sq=chain(noise(),'highpass',1500,.7,0);// FM: squelch opens, a few syllables, squelch tail
  const tx=()=>{let t=c.currentTime+.05;const a=rnd(.05,.12),len=rnd(1.6,4.2);sq.ga.gain.setTargetAtTime(.04,t,.01);sq.ga.gain.setTargetAtTime(0,t+.12,.02);t+=.15;
   for(const e=t+len;t<e;t+=.11){v.ga.gain.linearRampToValueAtTime(Math.random()>.2?a*rnd(.5,1):0,t+.05);v.fl.frequency.linearRampToValueAtTime(rnd(350,2200),t+.06)}
   v.ga.gain.linearRampToValueAtTime(0,t+.05);sq.ga.gain.setTargetAtTime(.05,t+.06,.01);sq.ga.gain.setTargetAtTime(0,t+.26,.03);
   later(tx,(t-c.currentTime)*1000+rnd(5000,13000))};later(tx,rnd(800,3000))}
 return{stop(){live=false;T.forEach(clearTimeout);nodes.forEach(n=>{try{n.stop&&n.stop()}catch(e){}try{n.disconnect()}catch(e){}})}}}
function ambSync(E){const rk=R1(),on=!!(rk&&S.on[rk]),m=SND&&!LST&&on?ambKind(on,rxMode(E),!!(BANDS[BAND()]&&BANDS[BAND()][1]==='HF'),!!(E.pc&&E.pc.rx)):'off';
 if(m!==AMBM){if(AMBN){AMBN.stop();AMBN=null}AMBM=m;
 if(m!=='off')try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();AMBN=ambBuild(m)}catch(e){AMBM=''}}
 document.documentElement.dataset.amb=AMBN?AMBM:m==='off'?'off':'fail'}
const VER='46';
// v46: what changed, for players who never open GitHub (newest first; one line per version, TR and EN)
const NEWS=[
 {v:'46',d:'2026-12-11',tr:'Masada yanmış telsiz varken görev bitmiyor. T adaptörü ve koaks anahtarının kendi simgeleri var. Serbest kurulumda iki telsiz yan yana. Chrome sekmesinde oyun simgesi görünüyor.',en:'A mission is not won while a burnt radio is on the bench. The T adapter and the coax switch have their own icons. In free build the two radios sit side by side. The game icon shows in the Chrome tab.'},
 {v:'45',d:'2026-12-11',tr:'Görevin masada başlattığı cihazlar çekmecede de duruyor: yanan telsizi çıkarıp yenisini takabilirsin.',en:'Devices a mission starts with also sit in their drawer: take a burnt radio off and put a new one in.'},
 {v:'44',d:'2026-12-11',tr:'Arka ve yan panellerde her cihazın kendi sırası var; dizüstünün soketleri okunuyor.',en:'Rear and side panels get one row per device; the laptop sockets are readable.'},
 {v:'43',d:'2026-12-11',tr:'Boş çekmeceler de görünüyor; kablolar tuner ve aksesuarın üstünden geçiyor; koaks kullanan görevlerde adaptörler var.',en:'Empty drawers show too; cables run over the tuner and the accessory; every coax mission has adapters.'},
 {v:'42',d:'2026-12-11',tr:'Telsiz açıkken arka planda sembolik bir QSO sesi (CW, FT8 ya da FM); çekmeceler daha ayrıntılı.',en:'A quiet symbolic QSO plays while a radio is on (CW, FT8 or FM); finer drawers.'},
 {v:'41',d:'2026-12-11',tr:'Lisans notu sadeleşti.',en:'The licence notice is shorter.'},
 {v:'40',d:'2026-12-11',tr:'Türe göre açılır çekmeceler; açılır ve alfabetik değer tablosu; TA3HX ShackVault notu; ® işaretleri; lisans notu.',en:'Drawers by kind that slide open; a collapsible A–Z values table; TA3HX ShackVault note; ® marks; licence notice.'},
 {v:'39',d:'2026-12-10',tr:'aprsagent.com aile görünümü; açık ve koyu tema.',en:'The aprsagent.com family look; light and dark theme.'}];
const VPREV=(()=>{try{const p=localStorage.getItem('qsor-ver');localStorage.setItem('qsor-ver',VER);return p}catch(e){return null}})();
const vDate=d=>new Date(d+'T12:00:00Z').toLocaleDateString(L0==='tr'?'tr-TR':'en-GB',{day:'numeric',month:'long',year:'numeric'});

// bug report: a dialog that gathers non-personal context; copy, save as file, or send to the artifact's own store when the page has one
let DB=null;try{const u=window.claude&&window.claude.use;if(u)u('db').then(d=>{DB=d}).catch(()=>{})}catch(e){}
function bugCtx(){const E=ev(),st=curStep(E),m=M(),on=Object.keys(S.on).filter(k=>S.on[k]);
 return{game:'QSO Ready',ver:VER,mission:CUR,step:st<0?'done':st+1+'/'+steps().length,lang:L0,view:S.view,sound:SND?1:0,screen:innerWidth+'x'+innerHeight,
  place:S.place,on,flags:Object.keys(S.flags).filter(k=>S.flags[k]),msg:S.msg&&S.msg.k||null,band:typeof BAND==='function'?BAND():null,day:m.daily?(S.meta&&S.meta.day)||today():null}}
function bugText(kind,desc){const c=bugCtx();return`[QSO Ready ${VER}] ${kind}\n${desc||'(no description)'}\n---\n${JSON.stringify(c)}`}
function catIn(id){return Object.values(REC).includes(id)}
function renderCat(){const d=document.getElementById('catd'),L=t().cat,q=(d.querySelector('#catq')||{}).value||'',ty=(d.querySelector('#catty')||{}).value||'';
 const rows=(CAT.all||[]).filter(r=>(!ty||r.t===ty)&&(!q||(r.b+' '+r.m+' '+r.id).toLowerCase().includes(q.toLowerCase()))),N=60;
 const li=r=>`<li><b>${esc(r.b)} ${esc(r.m)}</b><span class="tg${catIn(r.id)?' g':''}">${catIn(r.id)?L.g:r.full?L.full:L.r}</span><small>${esc(L.ty[r.t]||r.t)}${r.bd?' · '+esc(r.bd.join(' '))+'':''}${r.w?' · '+r.w+' W':''}${r.y?' · '+r.y:''}${r.u?' · <a href="'+esc(r.u)+'" target="_blank" rel="noopener">'+esc(L.link)+'</a>':''}</small></li>`;
 const types=[...new Set((CAT.all||[]).map(r=>r.t))].sort();
 d.innerHTML=`<div class="in"><h2 id="catt">${esc(L.t)}</h2><p class="note">${esc(L.h)}</p><div class="fl"><input id="catq" type="search" placeholder="${esc(L.q)}" value="${esc(q)}"><select id="catty"><option value="">${esc(L.all)}</option>${types.map(x=>`<option value="${x}"${x===ty?' selected':''}>${esc(L.ty[x]||x)}</option>`).join('')}</select></div>
 <p class="note">${esc(fill(L.n,{n:rows.length}))}${rows.length>N?' · '+esc(fill(L.more,{n:N})):''}</p><ul>${rows.slice(0,N).map(li).join('')}</ul><div class="row"><button class="btn" id="catx" type="button">${esc(L.cl)}</button></div></div>`;
 const qi=d.querySelector('#catq');if(q&&document.activeElement!==qi){}}
function renderBug(){const d=document.getElementById('bugd'),L=t().bug,c=bugCtx();
 d.innerHTML=`<form method="dialog"><h2 id="bugt">${esc(L.t)}</h2><label>${esc(L.k)}<select id="bugk">${L.kv.map(([v,n])=>`<option value="${v}">${esc(n)}</option>`).join('')}</select></label>
 <label>${esc(L.d)}<textarea id="bugx" placeholder="${esc(L.ph)}" maxlength="1500"></textarea></label><p class="note">${esc(L.ctx)}</p><pre>${esc(JSON.stringify(c))}</pre>
 <div class="row"><button class="btn go" type="button" data-bg="cp">${esc(L.cp)}</button><button class="btn" type="button" data-bg="dl"${DL?'':' hidden'}>${esc(L.dl)}</button><button class="btn" type="button" data-bg="sd"${DB&&DB.collection?'':' hidden'}>${esc(L.sd)}</button><button class="btn" value="x">${esc(L.cl)}</button></div>
 <p class="note" id="bugm" role="status" aria-live="polite">${esc(L.note)}</p></form>`}
function bugAct(a){const L=t().bug,k=document.getElementById('bugk'),x=document.getElementById('bugx'),m=document.getElementById('bugm'),kind=k.value,txt=bugText(kind,x.value.trim());
 if(a==='cp'){const f=()=>{x.focus();x.value=txt;x.select();m.textContent=L.no};try{navigator.clipboard.writeText(txt).then(()=>{m.textContent=L.ok},f)}catch(e){f()}}
 else if(a==='dl'&&DL)DL.save({filename:'qso-ready-bug-'+CUR+'.txt',data:new Blob([txt],{type:'text/plain'})}).then(()=>{m.textContent=L.ok}).catch(()=>{});
 else if(a==='sd'&&DB)DB.collection('reports').doc('r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)).set({kind,desc:x.value.trim().slice(0,1500),ctx:bugCtx(),at:Date.now()}).then(()=>{m.textContent=L.sent}).catch(()=>{m.textContent=L.no})}
const pickShow=()=>PICKOPEN||(!PICK&&CUR==='m1'&&!WON.m1&&!S.place.r1&&!S.place.pw);
function renderPick(L){const el=document.getElementById('pickp'),Lp=L.pick,sh=pickShow(),b=document.getElementById('pickb');b.setAttribute('aria-label',Lp.b);b.title=Lp.b;el.hidden=!sh;if(!sh)return;
 const sel=PICK||{},bt=(k,g)=>`<button type="button" class="btn${sel[g]===k?' on':''}" data-pk="${g}:${k}" aria-pressed="${sel[g]===k}">${esc(itemName(k))}<small>${esc(IT[k].d.bands.join(' '))}${g==='r'?' · '+IT[k].d.tx_power_max_w+' W':''}</small></button>`;
 el.innerHTML=`<h2>${esc(Lp.t)}</h2><p class="note">${esc(Lp.h)}</p><div class="grp"><b>${esc(Lp.r)}</b><div class="row">${RADIOS.map(k=>bt(k,'r')).join('')}</div></div><div class="grp"><b>${esc(Lp.a)}</b><div class="row">${ANTS.map(k=>bt(k,'a')).join('')}</div></div>
 <div class="row"><button type="button" class="btn go" data-pk="go"${sel.r&&sel.a?'':' disabled'}>${esc(Lp.go)}</button><button type="button" class="btn" data-pk="rnd">${esc(Lp.rnd)}</button><button type="button" class="btn" data-pk="skip">${esc(Lp.skip)}</button></div>${sel.r&&sel.a?`<p class="note">${esc(fill(Lp.now,{r:itemName(sel.r),a:itemName(sel.a)}))}</p>`:''}`}
function pickAct(a){const[g,k]=a.split(':');if(g==='r'||g==='a'){PICK={...(PICK||{}),[g]:k};PICKOPEN=true;return}
 if(a==='rnd'){const r=RADIOS,n=ANTS,x=r[Math.floor(Math.random()*r.length)],y=n[Math.floor(Math.random()*n.length)];PICK={r:x,a:y};PICKOPEN=true;return}
 if(a==='skip'){PICK=PICK||{};PICKOPEN=false;return}if(a==='go'){PICKOPEN=false;if(!PICK||!PICK.r||!PICK.a)return}}
function renderBand(L){const el=document.getElementById('bandp'),rk=R1(),show=!!(M().band&&rk);el.hidden=!show;if(!show)return;const rs=radios(),Lb=L.band,all=Object.keys(BANDS).filter(x=>rs.some(r=>radioBands(r).includes(x))),act=x=>rs.some(r=>bandOf(r)===x);
 const AR=(M().free||M().sh)&&rs.length>1?`<div class="row"><b>${esc(Lb.act)}</b>${rs.map(r=>`<button type="button" class="btn sm${r===rk?' on':''}" data-ar="${r}" aria-pressed="${r===rk}">${esc(IT[r].d.model)}${(S.dead||{})[r]?' ✖':''}</button>`).join('')}</div>`:'';
 el.innerHTML=AR+`<div class="row"><b>${esc(Lb.t)}</b>${all.map(x=>`<button type="button" class="btn sm${act(x)?' on':''}" data-bd="${x}" aria-pressed="${act(x)}">${x}</button>`).join('')}<button type="button" class="btn sm${LST?' on':''}" id="lstb" data-ls="1" aria-pressed="${LST}" data-mode="${LST?rxMode(ev()):'off'}"><svg class="ic" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2.5 11V8a5.5 5.5 0 0 1 11 0v3"/><rect x="1.5" y="9.5" width="3" height="4.5"/><rect x="11.5" y="9.5" width="3" height="4.5"/></svg> ${esc(Lb.ls)}</button>${LST?`<span class="note" role="status">${esc(Lb.m[rxMode(ev())]||'')}</span>`:''}<span class="mono">${rs.map(r=>esc(fill(Lb.f,{f:nf(BANDS[bandOf(r)][0])}))).join(' · ')}</span></div><p class="note">${esc(Lb.h)}</p>`}
function sndBtn(L){{const c=document.getElementById('cat');c.setAttribute('aria-label',L.cat.t);c.title=L.cat.t}const g=document.getElementById('bug');g.setAttribute('aria-label',L.bug.b);g.title=L.bug.b;const b=document.getElementById('snd');b.innerHTML=SND?'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2z"/><path d="M11.5 5.5a3.5 3.5 0 0 1 0 5M13.5 3.5a6.3 6.3 0 0 1 0 9"/></svg>':'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2z"/><path d="M11 6l4 4M15 6l-4 4"/></svg>';b.setAttribute('aria-label',L.snd);b.setAttribute('aria-pressed',SND);b.title=L.snd}
// daily result: a spoiler-free card and text to share, and the list of today's faults
let DL={save:({filename,data})=>{const u=URL.createObjectURL(data),a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);return Promise.resolve()}};// plain-browser fallback; inside Claude the downloads capability replaces it
try{const u=window.claude&&window.claude.use;if(u)u('downloads').then(d=>{DL=d;if(M().daily&&S.won)render()}).catch(()=>{})}catch(e){}
const GCOL={pw:'#b0413e',ant:'#24506e',pc:'#22201a'};
function shareText(L){const o=S.winO,m=S.meta;return`QSO Ready · ${L.ms.gun.name} #${o.no}\n${m.fx.map(id=>GICON[FAULTS[id].g]).join('')} ${o.n}/${o.n} · ${o.mv} ${L.sh.mv} · ${o.tm}`}
function shareSVG(L){const o=S.winO,m=S.meta,F='Arial, Helvetica, sans-serif';let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630"><defs><pattern id="am" width="36" height="36" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="36" fill="#b0413e"/><rect x="18" width="9" height="36" fill="#24506e"/></pattern></defs><rect width="1200" height="630" fill="#f6f3ea"/><rect width="1200" height="14" fill="url(#am)"/><rect x="40" y="40" width="1120" height="550" rx="4" fill="#fdfbf5" stroke="#22201a" stroke-width="4"/>`;
 s+=`<text x="90" y="150" font-family="${F}" font-weight="900" font-size="84" fill="#22201a">QSO READY</text><text x="92" y="212" font-family="${F}" font-weight="700" font-size="38" fill="#635c50">${esc(L.ms.gun.name)} #${o.no} · ${esc(m.day)}</text>`;
 [0,1,2].forEach(i=>s+=`<circle cx="${960+i*62}" cy="122" r="22" fill="#2e7a43" stroke="#22201a" stroke-width="4"/>`);
 m.fx.forEach((id,i)=>{const g=FAULTS[id].g,x=90+i*262;s+=`<rect x="${x}" y="262" width="240" height="120" rx="4" fill="${GCOL[g]}"/><text x="${x+22}" y="312" font-family="${F}" font-weight="900" font-size="34" fill="#fdfbf5">${i+1}</text><text x="${x+22}" y="358" font-family="${F}" font-weight="800" font-size="28" fill="#ffffff">${esc(L.sh.g[g])}</text>`});
 s+=`<text x="90" y="488" font-family="${F}" font-weight="900" font-size="58" fill="#22201a">${o.n}/${o.n} ${esc(L.sh.ar)} · ${o.mv} ${esc(L.sh.mv)} · ${o.tm}</text><text x="92" y="548" font-family="${F}" font-weight="600" font-size="30" fill="#635c50">${esc(fill(L.sh.st,{r:o.r,f:nf(GAME.mhz)}))}</text></svg>`;return s}
function renderShare(L){const box=document.getElementById('share'),on=!!M().daily&&S.won&&!!S.winO;box.hidden=!on;if(!on)return;
 box.innerHTML=`<h3>${esc(L.sh.t)}</h3><div class="shc">${shareSVG(L)}</div><textarea id="shtxt" readonly rows="2">${esc(shareText(L))}</textarea><div><button class="btn go" data-sh="copy">${esc(L.sh.copy)}</button>${DL?` <button class="btn" data-sh="save">${esc(L.sh.save)}</button>`:''}</div><h3>${esc(L.sh.found)}</h3><ol class="fl">${S.meta.fx.map(id=>`<li><span class="gsq" style="background:${GCOL[FAULTS[id].g]}" aria-hidden="true"></span>${esc(L.fault[id])}</li>`).join('')}</ol>`}
async function shareAct(k){const L=t();
 if(k==='copy'){const tx=shareText(L);try{await navigator.clipboard.writeText(tx);say('copied',null,'ok')}catch(e){const a=document.getElementById('shtxt');if(a){a.focus();a.select()}let ok=false;try{ok=document.execCommand('copy')}catch(e2){}say(ok?'copied':'noCopy',null,ok?'ok':'bad')}}
 if(k==='save'&&DL){try{const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(shareSVG(L));await img.decode();const c=document.createElement('canvas');c.width=1200;c.height=630;c.getContext('2d').drawImage(img,0,0);
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));await DL.save({filename:`qso-ready-${S.meta.day}.png`,data:blob});say('saved',null,'ok')}catch(e){say('noSave',null,'bad')}}
 render()}
// the computer's screen: Device Manager, WSJT-X settings and main window, the radio's menu
function renderCons(L){const box=document.getElementById('cons'),C=L.cons,outs=Object.keys(CAB).filter(c=>S.out[c]);box.hidden=outs.length<2||!!M().log;if(box.hidden)return;if(HLC&&!S.out[HLC])HLC=null;
 document.getElementById('t-cons').textContent=C.t;
 document.getElementById('consb').innerHTML=`<p class="note">${esc(C.hint)}</p>`+outs.map(c=>{const es=CAB[c].map(e=>{const a=S.att[e];return`${endName(e)} → ${a==='wall'?L.wall:a?sockName(a):C.free}`});return`<button class="cr${HLC===c?' on':''}" data-hl="${c}" aria-pressed="${HLC===c}"><b>${esc(itemName(c))}</b><small>${es.map(esc).join('<br>')}</small></button>`}).join('')}
// free bench: one radio slot and one antenna slot to start; "+" opens the next one (radio 2, antenna 2 and 3), "-" closes an empty one
function renderAdd(L){const box=document.getElementById('addbar'),on=!!M().free;box.hidden=!on;if(!on)return;const A=S.add||{},P=S.place,LA=L.add,o=M().open;
 const nA=['ant','ant2','ant3'].filter(k=>o.includes(k)).length,lastA=['ant3','ant2'].find(k=>o.includes(k)),b=(a,l,dis)=>`<button type="button" class="btn sm" data-act="${a}"${dis?' disabled':''}>${esc(l)}</button>`;
 box.innerHTML=`<span>${esc(LA.r)}</span>${o.includes('r2')?b('sub:r2','－',!!P.r2):b('add:r2','＋')}<span>${esc(fill(LA.a,{n:nA}))}</span>${b('add:ant',' ＋',nA>=3)}${b('sub:ant','－',nA<2||!!P[lastA])}`}
function renderLG(L){const box=document.getElementById('lgp'),show=!!(M().log||M().free);box.hidden=!show;if(!show)return;const g=S.log,E=lgEv(),LL=L.lg,ck=(a,on,lab)=>`<label class="chk"><input type="checkbox" data-lg="${a}"${on?' checked':''}> <span>${esc(lab)}</span></label>`;
 document.getElementById('t-lg').textContent=LL.t;
 let h=`<h3>${esc(LL.qso)}</h3><div class="lgr">`;
 for(const[k,n]of LGS){const r=g.src[k]||[],tv=g.tested[k];h+=`<div class="lgrow"><b>${n}</b><div>${LGR[k].map(x=>ck('src:'+k+':'+x,r.includes(x),LL.rt[k][x])).join('')}</div><button class="btn sm" data-lga="q:${k}">${esc(LL.test)}</button>${tv===undefined?'':`<span class="lgc ${tv===1?'ok':'bad'}">${tv===1?'1 ✓':tv+' ✗'}</span>`}</div>`}
 h+=`<div class="lgrow"><b>GridTracker</b><div>${ck('fwd',g.fwd,LL.fwd)}</div></div></div><h3>${esc(LL.up)}</h3><div class="lgr">`;
 for(const[v,n,req]of LGV)h+=`<div class="lgrow"><b>${n}${req?'':` <small>· ${esc(LL.opt)}</small>`}</b><div>${LGU.map(([u,un])=>ck('up:'+v+':'+u,(g.up[v]||[]).includes(u),un)).join('')}</div></div>`;
 h+=`<div class="lgu"><button class="btn sm" data-lga="u">${esc(LL.testU)}</button>${g.tested.up?`<span class="lgc ok">✓</span>`:''}</div>`;
 document.getElementById('lgbody').innerHTML=h}
function renderPC(L,E,H){const box=document.getElementById('pcp'),show=M().open.includes('pc')&&!!S.place.pc&&!M().log;box.hidden=!show;if(!show)return;
 const P=E.pc,pc=S.pc,rk=R1(),LP=L.pcp,tabs=[['dev',LP.dev],['wsjt',LP.wsjt.replace('-','\u2011')],['menu',rk&&IT[rk].d.menu?fill(LP.menu,{r:IT[rk].d.model}):LP.menu0],...(M().hrd?[['prg',LP.prg]]:[]),...(M().net||M().free?[['net',L.net.tab]]:[])];
 if(M().net){tabs.splice(0,tabs.length,['net',L.net.tab]);pc.tab='net'}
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
 else if(pc.tab==='net'){const NL=L.net,N=S.net,X=E.net;
  if(!X)h+=`<p>${esc(NL.none)}</p>`;
  else{const nd=IT[X.mk].d.network,ids=Object.keys(X.dev),nrs=ids.filter(dk=>IT[dk].kind==='radio'&&NET(dk)&&NET(dk).control_port);
   h+=`<div class="dm"><h3>${esc(NL.t)} · ${esc(fill(NL.rt,{s:nd.ssid}))}</h3><ul>${ids.map(dk=>{const v=X.dev[dk];return li(dName(dk)+' · '+(v.via==='lan'?fill(NL.lan,{p:port(IT[X.mk].d,v.port).label}):v.via==='wifi'?NL.wifi:NL.off)+(v.ip?' · '+fill(NL.ip,{ip:v.ip}):v.fixed?' · '+fill(NL.fixed,{ip:v.fixed}):''),v.via?'':'none')}).join('')}</ul></div>`;
   h+=`<div class="ws"><h3>${esc(NL.wt)}</h3>`+ids.filter(wlanOf).map(dk=>{const j=N.w[dk];return`<div class="row">${sel('net.ws.'+dk,NETSSID.map(x=>[x,x===nd.ssid?x:x+' · '+NL.lock]),N.ws[dk]||'',dName(dk)+' · '+NL.ssid)}<button class="btn cat ${j?'ok':''}" data-pc="net:join:${dk}">${esc(j?fill(NL.in,{s:j}):NL.join)}</button></div>`}).join('');
   h+=nrs.map(dk=>`<div><button class="btn cat ${N.nc[dk]?'ok':''}" data-pc="net:nc:${dk}">${esc(NL.nct+' · '+rName(dk)+': '+(N.nc[dk]?NL.ncOn:NL.ncOff))}</button></div>`).join('');
   const ips=[...new Set(['192.168.1.1',...ids.map(dk=>X.dev[dk].ip).filter(Boolean),'192.168.1.50','192.168.1.99'])].sort((a,b)=>+a.split('.')[3]-+b.split('.')[3]),H=N.hrd,up=X.hrdUp,op=a=>a.map(i=>[i,i]);
   h+=`<h3>${esc(NL.ht)}</h3><div class="row">${sel('net.hrd.rig',op(HRDL),H.rig,NL.rig)}${sel('net.hrd.ip',op(ips),H.ip,NL.ipl)}${sel('net.hrd.port',op(['50001','50002','50003','4532','7805','7809']),H.port,NL.port)}</div><div><button class="btn cat ${up?'ok':''}" data-pc="net:hrd:${H.on?'off':'on'}">${esc(H.on?NL.dis:NL.con)}</button> <span class="pst">${up?'●':'○'} ${esc(up?fill(NL.up,{ip:H.ip,p:H.port}):NL.down)}</span></div>`;
   h+=`<h3>${esc(NL.st)}</h3><div class="row">${sel('net.srv.port',op(['7805','7806','7809','4532']),N.srv.port,NL.port)}</div><div><button class="btn cat ${X.srvUp?'ok':''}" data-pc="net:srv:${N.srv.on?'off':'on'}">${esc(N.srv.on?NL.soff:NL.son)}</button> <span class="pst">${X.srvUp?'●':'○'} ${esc(X.srvUp?fill(NL.sup,{p:N.srv.port}):NL.sdown)}</span> <button class="btn" data-pc="net:test">${esc(NL.test)}</button></div><p class="note">${esc(fill(NL.lst,{n:HRDL.length}))}</p></div>`}}
 else if(pc.tab==='prg'){const coms=P.ports.map(p=>[p.com,p.com]),HR=pc.hrd,srcs=[...coms,['hrd',LP.hrdSrc]];
  h+=`<div class="ws"><h3>HRD Rig Control</h3><div class="row">${sel('hrd.port',coms,HR.port,LP.hport)}${sel('hrd.baud',WSJ.radio.baud.map(b=>[String(b),String(b)]),HR.baud,LP.hspeed)}</div><div><button class="btn cat ${P.hrdUp?'ok':''}" data-pc="hrd:${HR.on?'off':'on'}">${esc(HR.on?LP.hoff:LP.hon)}</button> <span class="pst">${P.hrdUp?'●':'○'} ${esc(P.hrdUp?fill(LP.hup,{p:HR.port}):LP.hdown)}</span></div>`;
  for(const [q,n] of [['dm','DM780'],['js','JS8Call']])h+=`<h3>${n}</h3><div class="row">${sel(q,srcs,pc[q],LP.prad)}</div><button class="btn cat ${pc[q+'ok']||''}" data-pc="${q}:test">${esc(LP.ptest)}</button>`;
  h+='</div>'}
 else if(pc.tab==='wsjt'){const coms=P.ports.map(p=>[p.com,p.com]),io=[{id:'rtk'},...P.audio];
  h+=`<div class="ws"><h3>Radio</h3><div class="row">${sel('rig',(M().hrd?[...RIGS,HRDR]:RIGS).map(r=>[r,r]),pc.rig,'Rig')}${sel('port',coms,pc.port,'Serial Port',pc.rig===HRDR)}${sel('baud',WSJ.radio.baud.map(b=>[String(b),String(b)]),pc.baud,'Baud Rate',pc.rig===HRDR)}</div>${pc.rig===HRDR?`<p class="note">${esc(LP.hnote)}</p>`:''}`;
  h+=`<div class="row"><div class="fld${pl('ptt')}"><span>PTT Method</span><div class="seg sm">${WSJ.radio.ptt_method.map(m=>`<button data-pc="ptt:${m}" aria-pressed="${pc.ptt===m}">${m}</button>`).join('')}</div></div>${sel('pport',coms,pc.pport,'Port',!(pc.ptt==='RTS'||pc.ptt==='DTR'))}</div>`;
  h+=`<button class="btn cat ${pc.cat||''}${pl('cat')}" data-pc="cat">Test CAT</button>`;
  h+=`<h3>Audio</h3><div class="row">${sel('ain',io.map(a=>[a.id,audName(a.id,'in')]),pc.ain,'Input')}${sel('aout',io.map(a=>[a.id,audName(a.id,'out')]),pc.aout,'Output')}</div>`;
  h+=`<div class="wfr"><div class="wf" role="img" aria-label="${esc(LP.wf)}"><svg viewBox="0 0 300 64" preserveAspectRatio="none">${wfall(P,300,64)}</svg></div><button class="btn tune${pc.tune?' on':''}${pl('tune')}" data-pc="tune" aria-pressed="${pc.tune}">Tune</button></div></div>`}
 else{if(!rk)h+=`<p>${esc(LP.noR)}</p>`;else{const d=IT[rk].d,mn=P.mn;h+=`<div class="row">${(d.menu||[]).map(m=>`<label class="fld${pl('m:'+m.id)}"><span>${esc(m.path)} · <b>${esc(m.label)}</b></span><select data-pcs="m:${m.id}">${m.options.map(o=>`<option value="${esc(o)}"${o===mn[m.id]?' selected':''}>${esc(o+(m.unit?' '+m.unit:''))}</option>`).join('')}</select></label>`).join('')}</div><p class="note">${esc(LP.menuNote)}</p>`}}
 document.getElementById('pcbody').innerHTML=h;
 if(ak){const n=box.querySelector(ak);if(n)n.focus()}}
function mini(k){const i=IT[k];
 if(i.kind==='power'){const big=i.d.output.a_cont>15;return`<svg viewBox="0 0 52 36"><rect x="2" y="${big?3:6}" width="48" height="${big?30:26}" rx="5" fill="var(--case)" stroke="var(--ink)" stroke-width="1.5"/><rect x="12" y="11" width="16" height="16" rx="2" fill="var(--d-lcd)"/><circle cx="36" cy="15" r="4" fill="#d4232c"/><circle cx="44" cy="15" r="4" fill="#16181c"/><rect x="33" y="22" width="14" height="6" rx="1" fill="#3b4049"/><rect x="5" y="14" width="5" height="10" rx="1" fill="#1d2025"/></svg>`}
 if(i.kind==='radio'){const[w,h]=i.d.look.dims_mm,k=Math.min(48/w,28/h),W=w*k,H=h*k,x=(52-W)/2,y=(36-H)/2,dr=i.d.look.layout.display.rect;return`<svg viewBox="0 0 52 36"><rect x="${x}" y="${y}" width="${W}" height="${H}" rx="3" fill="var(--d-body)"/><rect x="${x+dr[0]*W}" y="${y+dr[1]*H}" width="${dr[2]*W}" height="${dr[3]*H}" rx="1" fill="${i.d.look.layout.display.kind==='tft-touch'?'#1f6fd1':'#2b8a5a'}"/><circle cx="${x+W*.85}" cy="${y+H*.55}" r="${Math.min(5,H*.3)}" fill="var(--d-knob)" stroke="#ffffff55"/></svg>`}
 if(i.kind==='pc')return`<svg viewBox="0 0 52 36"><rect x="9" y="3" width="34" height="23" rx="2" fill="var(--d-body)"/><rect x="12" y="6" width="28" height="17" fill="#0a1a4a"/><rect x="18" y="9" width="2" height="8" fill="#ffd23a"/><rect x="28" y="12" width="2" height="8" fill="#ff6a3a"/><path d="M4 33L9 26H43L48 33Z" fill="var(--case)" stroke="var(--ink)"/></svg>`;
 if(i.kind==='ifc')return`<svg viewBox="0 0 52 36"><rect x="6" y="15" width="8" height="6" rx="2" fill="#9aa1ab"/><rect x="14" y="8" width="24" height="20" rx="4" fill="#16181c"/><circle cx="42" cy="13" r="3" fill="#9aa1ab"/><circle cx="42" cy="23" r="3" fill="#9aa1ab"/><circle cx="19" cy="13" r="1.6" fill="#3ad15a"/></svg>`;
 if(i.kind==='ant')return`<svg viewBox="0 0 52 36"><path d="M26 2V28" stroke="var(--ink)" stroke-width="2.5"/><rect x="23" y="9" width="6" height="5" fill="var(--case)" stroke="var(--ink)"/><rect x="22" y="18" width="8" height="5" fill="var(--case)" stroke="var(--ink)"/><path d="M26 28l-14 6M26 28l12 6M26 28v7" stroke="var(--ink)" stroke-width="1.5"/></svg>`;
 if(i.kind==='tun')return`<svg viewBox="0 0 52 36"><rect x="8" y="6" width="36" height="24" rx="4" fill="#2a2e35" stroke="#16181c"/><circle cx="8" cy="18" r="4" fill="#c9ced6"/><circle cx="44" cy="18" r="4" fill="#c9ced6"/><circle cx="26" cy="14" r="5" fill="#d4232c" stroke="#fff"/><rect x="19" y="22" width="14" height="5" rx="2" fill="#3ad15a"/></svg>`;
 if(i.kind==='acc'&&i.d.type==='router')return`<svg viewBox="0 0 52 36"><path d="M14 12L12 2M38 12L40 2" stroke="#16181c" stroke-width="2.5"/><rect x="4" y="12" width="44" height="20" rx="4" fill="#e9ecf0" stroke="#16181c" stroke-width="1.5"/>${[0,1,2,3].map(j=>`<rect x="${11+j*8}" y="20" width="6" height="7" rx="1" fill="#16181c"/>`).join('')}<circle cx="9" cy="17" r="1.6" fill="#3ad15a"/></svg>`;
 if(i.kind==='acc'&&i.d.type==='multiplexer'){const n=i.d.ports.filter(p=>p.id!=='ant').length,ys=n===3?[10,18,26]:[12,24];return`<svg viewBox="0 0 52 36"><rect x="8" y="4" width="36" height="28" rx="4" fill="#8a9099" stroke="#30343b"/><circle cx="8" cy="18" r="4" fill="#c9ced6" stroke="#30343b"/>${ys.map(y=>`<circle cx="44" cy="${y}" r="3.5" fill="#c9ced6" stroke="#30343b"/>`).join('')}<text x="25" y="21" text-anchor="middle" font-size="9" font-weight="800" fill="#16181c">${n===3?'TRI':'DUP'}</text></svg>`}
 if(i.kind==='acc'&&i.d.type==='coax_switch')return`<svg viewBox="0 0 52 36"><rect x="6" y="5" width="40" height="26" rx="4" fill="#2a2e35" stroke="#16181c"/><circle cx="10" cy="24" r="4" fill="#c9ced6"/><circle cx="42" cy="11" r="4" fill="#c9ced6"/><circle cx="42" cy="24" r="4" fill="#c9ced6"/><circle cx="24" cy="17" r="7" fill="none" stroke="#e9ecf0" stroke-width="1.5"/><path d="M24 17L29 12" stroke="#e8a317" stroke-width="2.5" stroke-linecap="round"/></svg>`;
 if(i.kind==='acc'&&(i.d.rf||{}).tee)return`<svg viewBox="0 0 52 36"><rect x="6" y="20" width="40" height="9" rx="3" fill="#c9ced6" stroke="var(--ink)"/><rect x="21" y="4" width="10" height="17" rx="3" fill="#c9ced6" stroke="var(--ink)"/><circle cx="6" cy="24.5" r="4" fill="#8a9099" stroke="var(--ink)"/><circle cx="46" cy="24.5" r="4" fill="#8a9099" stroke="var(--ink)"/><circle cx="26" cy="5" r="4" fill="#8a9099" stroke="var(--ink)"/></svg>`;
 if(i.kind==='acc'){const hf=/HF/.test(i.d.model);return`<svg viewBox="0 0 52 36"><rect x="4" y="9" width="6" height="6" fill="#8a9099"/><rect x="42" y="9" width="6" height="6" fill="#8a9099"/><rect x="10" y="3" width="32" height="31" rx="3" fill="#1d2025"/><rect x="13" y="6" width="22" height="13" rx="1" fill="#c9d8a8"/><text x="24" y="16" text-anchor="middle" font-size="8" font-weight="800" fill="#1d2a10">${hf?'HF':'V/U'}</text><circle cx="17" cy="27" r="3" fill="#d4232c"/><circle cx="26" cy="27" r="3" fill="#2f6fd1"/><circle cx="35" cy="27" r="3" fill="#f0c419"/></svg>`}
 if(i.kind==='adp')return`<svg viewBox="0 0 52 36"><rect x="4" y="12" width="14" height="12" rx="2" fill="#c9ced6" stroke="var(--ink)"/><rect x="18" y="9" width="16" height="18" rx="3" fill="#e8a317" stroke="var(--ink)"/><circle cx="43" cy="18" r="7" fill="#c9ced6" stroke="var(--ink)"/></svg>`;
 const cb=i.d.cable;
 if(cb.kind==='lan')return`<svg viewBox="0 0 52 36"><rect x="2" y="12" width="13" height="12" rx="2" fill="#2a7fd1" stroke="var(--ink)"/><path d="M15 18C26 6,28 30,37 18" fill="none" stroke="#2a7fd1" stroke-width="3"/><rect x="37" y="12" width="13" height="12" rx="2" fill="#2a7fd1" stroke="var(--ink)"/></svg>`;
 if(cb.kind==='coax'){const big=cb.len_m>=GAME.feedMin,e0=cb.ends[0];return`<svg viewBox="0 0 52 36"><path d="M10 18C20 ${big?2:10},32 ${big?34:26},42 18" fill="none" stroke="#30343b" stroke-width="${big?5:3.5}"/>${big?'<circle cx="26" cy="18" r="9" fill="none" stroke="#30343b" stroke-width="3"/>':''}<${e0==='bnc-m'?'circle cx="7" cy="18" r="6"':'rect x="1" y="12" width="12" height="12" rx="2"'} fill="#c9ced6" stroke="var(--ink)"/><rect x="39" y="12" width="12" height="12" rx="2" fill="#c9ced6" stroke="var(--ink)"/></svg>`}
 if(cb.kind==='usb'){const e=cb.ends[0],pl=e==='usb-b-m'?'<path d="M3 26V13L6 9H12L15 13V26Z" fill="#2a2e35" stroke="var(--ink)"/>':e==='usb-c-m'?'<rect x="2" y="13" width="14" height="10" rx="5" fill="#2a2e35" stroke="var(--ink)"/>':'<path d="M2 13h14l-3 9h-8z" fill="#2a2e35" stroke="var(--ink)"/>';return`<svg viewBox="0 0 52 36">${pl}<path d="M16 18C26 ${cb.data===false?6:30},30 6,36 18" fill="none" stroke="${cb.data===false?'#c9ced6':'#6b7280'}" stroke-width="3"/>${cb.data===false?'<path d="M24 4l-3 6h4l-3 6" fill="none" stroke="#d4a017" stroke-width="2"/>':''}<rect x="36" y="12" width="14" height="12" rx="2" fill="#2a2e35" stroke="var(--ink)"/><rect x="39" y="16" width="8" height="4" fill="#c9ced6"/></svg>`}
 if(cb.kind==='audio')return`<svg viewBox="0 0 52 36"><rect x="2" y="14" width="10" height="8" rx="2" fill="#16181c"/><rect x="12" y="16" width="6" height="4" rx="2" fill="#c9ced6"/><path d="M18 18C28 6,30 30,38 18" fill="none" stroke="#30343b" stroke-width="3"/><circle cx="44" cy="18" r="7" fill="#16181c" stroke="var(--ink)"/></svg>`;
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
 say('placed',{n:itemName(dev)},'ok');
 if(M().free&&IT[dev].kind==='radio'){const c=SUP(dev);if(c&&!S.out[c]){S.out[c]=true;say('placedBox',{n:itemName(dev),c:itemName(c)},'ok')}}}
function remove(dev){const was=slotOf(dev);if(!was)return;if(S.on[dev])return say('busyOn',null,'bad');if(S.flags){delete S.flags['tx_'+dev];delete S.flags.both}if(S.dead&&S.dead[dev]){delete S.dead[dev];say('rSwap',{n:itemName(dev)},'ok')}
 for(const sid in(S.adp||{}))if(sid.startsWith(dev+'.'))delete S.adp[sid];
 let n=0;for(const e in S.att)if(S.att[e].startsWith(dev+'.')||(IT[dev].kind==='power'&&e==='cord')){delete S.att[e];if(e!=='cord')n++}
 S.place[was]=null;if(IT[dev].kind==='power')S.trip=false;say(n?'backLeads':'back',{n:itemName(dev)});
 if(M().free&&IT[dev].kind==='radio'){const c=SUP(dev);if(c&&S.out[c]){CAB[c].forEach(e=>delete S.att[e]);S.out[c]=false}}}
function takeOut(c){S.out[c]=true;const feed=isCoax(c)&&IT[c].d.cable.len_m>=GAME.feedMin,rk=radios().find(k=>cabFor(k)===c)||R1();if(rk&&!feed){if(S.view!=='both')S.view='sock';S.focus=rk}say('out',{n:itemName(c)})}
function putBack(c){CAB[c].forEach(e=>delete S.att[e]);S.out[c]=false;say('back',{n:itemName(c)})}
function attach(e,sid){const ec=END[e].conn,sc0=sockConn(sid),L=t();
 if(!mates(ec,sc0)){if(ec==='dc-lead'&&sc0==='dc-pp')return say('leadPP',null,'bad');if(sc0==='dc-oem'||sc0==='dc-4pin'||sc0==='dc-2pin')return say('oem',{s:sockName(sid),e:endName(e)},'bad');return say('nofit',{e:endName(e),s:connName(sc0)},'bad')}
 const hs=holders(sid).filter(x=>x!==e);if(hs.length>=capOf(sid))return say('busy',null,'bad');
 const[dk]=sid.split('.');if(IT[dk]&&IT[dk].kind==='ant'&&END[e].cab&&(IT[END[e].cab].d.cable.len_m||0)<GAME.feedMin)return say('shortCab',{n:itemName(END[e].cab),m:GAME.feedMin},'bad');
 S.att[e]=sid;say('fit',{e:endName(e),s:sockName(sid)},'ok');
 const E=ev();if(e!=='cord'&&IT[END[e].cab].d.cable.kind==='dc'&&E.pk&&S.on[E.pk]&&E.mains&&!S.hotTip){S.hotTip=true;S.msg.k='hot';S.msg.kind=''}}
// hold=true when the key was held for the device's hold time
function addAct(kind,k){const A=S.add||(S.add={}),o=M().open;
 if(kind==='add'){if(k==='r2')A.r2=true;else{const n=['ant2','ant3'].find(x=>!o.includes(x));if(n)A[n]=true}}
 else{if(k==='r2'){if(!S.place.r2)A.r2=false}else{const n=['ant3','ant2'].find(x=>o.includes(x));if(n&&!S.place[n])A[n]=false}}S.msg=null}
function act(a,hold){const a0=a.split(':');if((M().free||M().sh)&&(a0[0]==='tx'||a0[0]==='pwr')&&a0[1]!==R1()&&radios().includes(a0[1]))S.act=a0[1];const E=ev(),[kind,rk]=a.split(':');if(kind!=='focus')tick();
 if((kind==='add'||kind==='sub')&&M().free){addAct(kind,rk);return}
 if(a==='psuSw'){const pk=E.pk;S.on[pk]=!S.on[pk];if(!S.on[pk]){const was=S.trip;S.trip=false;for(const k of RADIOS){S.on[k]=false;S.tx[k]=false}say(was?'psuReset':'psuOff')}else if(!E.mains)say('noMains',null,'bad');else say('psuOn',{v:nf(E.P.output.v_nom)},'ok');return}
 if(kind==='focus'){S.focus=rk;say('focus',{r:rName(rk)});return}
 if(kind==='atu'){const T=E.rf.tun,r1=R1(),o=r1?RO(r1):{};
  if(!T||!T.linked)return say('tNoChain',null,'bad');if(T.rev)return say('tunRev',null,'bad');if(!r1||!S.on[r1])return say('tunOff',null,'bad');
  if(!E.rf.ok)return say('noAnt',o,'bad');const d=IT[T.tk].d,raw=swrOf(E.rf.ak),mx=tunMax(T.tk);
  if(!inBand(d,GAME.mhz))return say('tunRange',{m:itemName(T.tk),f:nf(GAME.mhz)},'bad');
  if(raw>mx)return say('tunFar',{a:IT[E.rf.ak].d.model,b:BAND(),s:nf(raw),m:nf(mx)},'bad');
  S.tun.k=E.rf.ak+'|'+BAND();S.flags.tuned=true;return say('tunOk',{m:itemName(T.tk),a:IT[E.rf.ak].d.model,b:BAND(),s:nf(raw)},'ok')}
 if(kind==='swsel'){const mk=S.place.acc;if(!mk||IT[mk].d.type!=='coax_switch')return;const n=((S.sw||(S.sw={}))[mk]||'p1')==='p1'?'p2':'p1';(S.sw||(S.sw={}))[mk]=n;for(const k of radios())S.tx[k]=false;return say('swPos',{n:n.slice(1)},'ok')}
 if(kind==='pwr'&&IT[rk].kind==='acc'){const ru=rule(IT[rk].d),o=RO(rk);
  if(S.on[rk]){if(ru.off==='hold'&&!hold)return say('holdOff',o);S.on[rk]=false;return say('mOffMsg',o)}
  if(ru.on==='hold'&&!hold)return say('holdOn',o);S.on[rk]=true;return say('mOn',o,'ok')}
 if(kind==='pwr'){const d=IT[rk].d,ru=rule(d),o=RO(rk),R=E.R[rk];if((S.dead||{})[rk])return say('rDead',o,'bad');
  if(S.on[rk]){if(ru.off==='hold'&&!hold)return say('holdOff',o);S.on[rk]=false;S.tx[rk]=false;return say('rOff',o)}
  if(ru.on==='hold'&&!hold)return say('holdOn',o);
  if(!R.plug)return say('rNoPlug',o,'bad');if(!R.leads)return say('rNoLead',o,'bad');if(!E.mains)return say('rNoMains',o,'bad');if(S.trip)return say('rTrip',o,'bad');if(!S.on[E.pk])return say('rNoPsu',o,'bad');if(R.rev)return say('rev',null,'bad');
  S.on[rk]=true;say('rOn',{...o,a:nf(d.power_in.rx_a)},'ok');return}
 if(kind==='tx'){const d=IT[rk].d,o=RO(rk);if(!S.on[rk])return say('txOff',o,'bad');
  if(S.tx[rk]){S.tx[rk]=false;return say('rx',o)}
  if(M().dx)return dxTx(rk,o,E);
  if(M().mux||(S.place.acc&&IT[S.place.acc].d.type==='multiplexer'))return mxTx(rk,o,E);
  const ant=M().open.includes('ant'),rf=E.rf;
  if(M().sh)for(const k of radios())if(k!==rk)S.tx[k]=false;
  if(rf.sw&&rf.sw.off)return say('swOff',{...o,n:rf.sw.sel.slice(1),m:rf.sw.mine.slice(1)},'bad');
  if(ant&&!rf.ok)return say('noAnt',o,'bad');
  S.tx[rk]=true;const E2=ev(),P=E2.P.output;if(E2.load>P.a_peak)return;// settle() trips the supply
  if(!(M().sh&&!(rf.sw&&S.place.acc&&IT[S.place.acc].d.type==='coax_switch')))S.flags['tx_'+rk]=true;if(RADIOS.filter(k=>slotOf(k)).length>1&&radios().every(k=>S.tx[k]))S.flags.both=true;
  if(ant){const mk=rf.mk,md=mk&&IT[mk].d,mo={...o,m:md&&md.model};
   if(rf.tun&&rf.tun.linked&&rf.tun.rev)return say('tunRev',null,'bad');if(rf.direct){const sw=swrSeen(rf.ak),tn=!!rf.tun&&rf.tun.linked;if(sw>3)return say(tn?'swrBadT':'swrBadR',{...o,s:nf(sw),a:IT[rf.ak].d.model,b:BAND()},'bad');if(tn)S.flags.tunTx=true;return say(tn?'txTun':'txAnt',{...o,s:nf(sw)})}if(rf.rev)return say('mRev',null,'bad');if(!S.on[mk])return say('mOff',mo,'bad');
   if(!inBand(md,GAME.mhz)){const r=md.rf.range_mhz[0];return say('mRange',{...mo,lo:nf(r[0]),hi:nf(r[1]),f:nf(GAME.mhz)},'bad')}
   if(swrSeen(rf.ak)>3)return say('swrBad',{...mo,s:nf(swrSeen(rf.ak)),a:IT[rf.ak].d.model,b:BAND()},'bad');S.flags.swr=true;return say('swrOk',{...mo,w:d.tx_power_max_w,s:nf(swrSeen(rf.ak))},'ok')}
  say(E2.load>P.a_cont?'txPeak':'txOn',{...o,a:nf(d.power_in.tx_a_max),t:nf(E2.load),c:P.a_cont,p:P.a_peak},E2.load>P.a_cont?'':'ok')}}
const holdable=a=>{const[kind,rk]=a.split(':');if(kind!=='pwr')return false;const ru=rule(IT[rk].d);return(S.on[rk]?ru.off:ru.on)==='hold'};
const holdS=a=>rule(IT[a.split(':')[1]].d).hold_s;
function drop(src,tgt){const[k,id]=src.split(':');if(tgt)tick();
 if(k==='adp'){if(tgt==='drawer')unplugAdp(id)}
 else if(k==='item'){if(IT[id].kind==='adp'){if(tgt&&tgt.startsWith('sock:'))plugAdp(id,tgt.slice(5))}else if(IT[id].kind!=='cable'){if(tgt&&tgt.startsWith('slot:'))place(id,tgt.slice(5))}else if(tgt&&tgt!=='drawer')takeOut(id)}
 else if(k==='dev'){if(tgt&&tgt.startsWith('slot:'))place(id,tgt.slice(5));else if(tgt==='drawer')remove(id)}
 else if(k==='end'){if(!tgt)return;if(tgt.startsWith('sock:'))attach(id,tgt.slice(5));else if(tgt==='tray'||(tgt==='drawer'&&id==='cord')){if(S.att[id]){delete S.att[id];say('detached',{n:endName(id)})}}else if(tgt==='drawer')putBack(END[id].cab);
  else if(tgt.startsWith('radioFront:')){const rk=tgt.slice(11),p=IT[rk].d.ports.find(q=>q.pos&&mates(END[id].conn,q.conn));if(p&&p.face!=='front')say('sideOnly',{r:dName(rk),l:p.label,f:fname(p.face).toLowerCase()});else if(!p)say('nofit',{e:endName(id),s:dName(rk)},'bad')}}
 settle()}
function adpUsed(k){return Object.values(S.adp||{}).some(l=>l.some(x=>x.k===k))}
function plugAdp(k,sid){if(sid==='wall')return say('nofit',{e:itemName(k),s:connName('schuko-f')},'bad');const ends=IT[k].d.cable.ends,cur=sockConn(sid);
 if(sockPort(sid).sig!=='rf')return say('nofit',{e:itemName(k),s:connName(cur)},'bad');
 if(holders(sid).length)return say('adpBusy',null,'bad');if(adpUsed(k))return;
 const f=mates(ends[0],cur)?0:mates(ends[1],cur)?1:-1;if(f<0)return say('nofit',{e:itemName(k),s:connName(cur)},'bad');
 (S.adp||(S.adp={}))[sid]=[...adpOf(sid),{k,f}];if(S.view==='front')S.view='sock';say('adpOn',{n:itemName(k),c:connName(ends[1-f])},'ok')}
function unplugAdp(sid){const l=adpOf(sid);if(!l.length)return;if(holders(sid).length)return say('adpBusy',null,'bad');const x=l[l.length-1];S.adp[sid]=l.slice(0,-1);if(!S.adp[sid].length)delete S.adp[sid];say('adpOff',{n:itemName(x.k)})}
function info(sid){say('info',{l:sockName(sid),c:connName(sockConn(sid))})}
const dockable=v=>!!v&&(v.startsWith('dev:')||v.startsWith('adp:'));
const backable=v=>!!v&&(v.startsWith('dev:')||v.startsWith('end:')||v.startsWith('adp:'));
// ---- press-and-hold ring: shows the press is on a key that needs holding, and how long ----
const ringEl=document.createElement('div');ringEl.id='hring';ringEl.hidden=true;document.body.appendChild(ringEl);
function ringOn(el,sec){const r=el.getBoundingClientRect(),d=68;ringEl.style.cssText=`left:${r.left+r.width/2-d/2}px;top:${r.top+r.height/2-d/2}px;width:${d}px;height:${d}px`;
 ringEl.innerHTML=`<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" class="bg"/><circle cx="32" cy="32" r="28" class="fg" style="animation-duration:${sec}s"/></svg><span>${nf(sec)} ${L0==='tr'?'sn':'s'}</span>`;ringEl.hidden=false}
const ringOff=()=>{ringEl.hidden=true};
// tapping a device body flashes its keys: "the key is here", without saying which one is right
function flashKeys(g){const r=g.getBoundingClientRect();document.querySelectorAll('#scene [data-act]').forEach(k=>{const b=k.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2;
 if(cx>=r.left&&cx<=r.right&&cy>=r.top-18&&cy<=r.bottom+18){k.classList.remove('flash');void k.getBoundingClientRect();k.classList.add('flash');setTimeout(()=>k.classList.remove('flash'),1000)}})}
function tap(el){const dv=el.closest('[data-drag^="dev:"]'),dk=dv&&!el.closest('[data-act]')?dv.dataset.drag:null;if(dk)setTimeout(()=>{const g=document.querySelector(`#scene [data-drag="${dk}"]`);if(g)flashKeys(g)},0);const tg=el.closest('[data-tgt]'),dg=el.closest('[data-drag]'),ac=el.closest('[data-act]');
 if(backable(sel)&&el.closest('#drawerCard')){const s0=sel;sel=null;drop(s0,'drawer')}
 else if(sel&&tg){const s0=sel;sel=null;drop(s0,tg.dataset.tgt)}
 else if(ac){sel=null;act(ac.dataset.act);settle()}
 else if(dg){const v=dg.dataset.drag;if(sel===v){sel=null;S.msg=null}else if(v.startsWith('item:')&&IT[v.slice(5)].kind==='cable'){sel=null;takeOut(v.slice(5))}else{sel=v;const[k,id]=v.split(':');if(k==='item'&&IT[id].kind==='adp'){if(S.view==='front')S.view='sock'}else if(k==='item'&&S.view==='sock')S.view='front';say(k==='end'?'selEnd':k==='dev'?'selDevB':'selDev',{n:k==='end'?endName(id):itemName(id)})}}
 else if(tg&&tg.dataset.tgt.startsWith('sock:'))info(tg.dataset.tgt.slice(5));
 else if(sel){sel=null;S.msg=null}
 render();dockSync()}
// computer panel: settings and buttons
function pcSet(k,v){const pc=S.pc,rk=R1();tick();
 if(k.startsWith('net.'))return netSet(k.slice(4),v);
 if(k.startsWith('m:')){if(!rk)return;const m=IT[rk].d.menu.find(x=>x.id===k.slice(2));(S.menu[rk]=S.menu[rk]||{})[m.id]=v;if(m.id===(LINK[IT[rk].d.id]||{}).baud)pc.cat=null;return say('menuSet',{r:IT[rk].d.model,l:m.label,v:v+(m.unit?' '+m.unit:'')})}
 if(k==='hrd.port'||k==='hrd.baud'){rel('hrd');pc.hrd={...pc.hrd,on:false,[k.slice(4)]:v};S.msg=null;return}
 if(k==='dm'||k==='js'){rel(k);pc[k]=v;pc[k+'ok']=null;S.msg=null;return}
 pc[k]=v;if(['rig','port','baud'].includes(k)){pc.cat=null;rel('wsjtx')}S.msg=null;
 if(k==='ain'&&v){const P=ev().pc;say(P.rx?'rxOk':rk&&!S.on[rk]?'rxOff':'rxNo',{d:audName(v,'in'),r:rk?IT[rk].d.model:''},P.rx?'ok':'bad')}}
function pcAct(a){const pc=S.pc,[k,v]=a.split(':'),rk=R1();if(k!=='tab')tick();
 if(k==='net')return netAct(a.slice(4));
 if(k==='tab'){pc.tab=v;S.msg=null;return}
 if(k==='drv'){const d=DRV[+v];if(!pc.drv.includes(d.n))pc.drv.push(d.n);pc.cat=null;return say('drvOk',{n:d.n},'ok')}
 if(k==='ptt'){pc.ptt=v;S.msg=null;return}
 if(k==='cat'){const P=ev().pc;if(P.cat){pc.cat='ok';S.flags.cat=true;if(pc.rig!==HRDR)pc.held[pc.port]='wsjtx';return say(pc.rig===HRDR?'catOkH':'catOk',{r:IT[rk].d.model,p:pc.port,f:nf(GAME.mhz)},'ok')}
  pc.cat='bad';const cp=P.ports.find(p=>p.com===pc.port);return say(P.catWhy,{r:rk?IT[rk].d.model:'',p:pc.port,n:cp?cp.name:'',b:pc.baud,g:pc.rig,o:OWN[(pc.held||{})[pc.port]]||''},'bad')}
 if(k==='hrd'){const P=ev().pc,H=pc.hrd;if(v==='off'){rel('hrd');H.on=false;return say('hOffMsg',null)}
  const cp=P.ports.find(p=>p.com===H.port),ho=pc.held[H.port],lk=rk&&LINK[IT[rk].d.id]||{},bd=lk.baud?P.mn[lk.baud]:null;
  const why=!H.port?'hNoPort':!cp?'hGone':ho&&ho!=='hrd'?'pBusy':!rk||cp.dk!==rk||cp.role!=='cat'?'hPort':!S.on[rk]?'hOff':!H.baud?'hNoBaud':bd&&bd!==H.baud?'hBaud':'';
  if(why){H.on=false;return say(why,{p:H.port,o:OWN[ho]||'',r:rk?IT[rk].d.model:'',b:H.baud},'bad')}
  H.on=true;pc.held[H.port]='hrd';return say('hOk',{p:H.port,r:IT[rk].d.model},'ok')}
 if(k==='dm'||k==='js'){const src=pc[k],P=ev().pc,x=OWN[k];if(!src)return say('pNoSrc',{x},'bad');
  if(src==='hrd'){if(!P.hrdUp){pc[k+'ok']='bad';return say('pNoHrd',{x},'bad')}pc[k+'ok']='ok';return say('pOkH',{x,r:IT[rk].d.model},'ok')}
  const cp=P.ports.find(p=>p.com===src),ho=pc.held[src],why=!cp?'pGone':ho&&ho!==k?'pBusy':!rk||cp.dk!==rk||cp.role!=='cat'?'pPort':!S.on[rk]?'pOff':'';
  if(why){pc[k+'ok']='bad';return say(why,{x,p:src,o:OWN[ho]||'',r:rk?IT[rk].d.model:''},'bad')}
  pc.held[src]=k;pc[k+'ok']='ok';return say('pOk',{x,r:IT[rk].d.model,p:src},'ok')}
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
 if(!P.txAud){const l=(LINK[IT[rk].d.id]||{}).txUsb&&pc.aout===rk&&(IT[rk].d.menu||[]).find(m=>m.id==='data_mod');return say(l?'tNoAudM':'tNoAud',{...o,d:audName(pc.aout,'out'),l:l?l.label:'',u:l?l.path:''},'bad')}
 S.flags.tune=true;if(pc.rig===HRDR)S.flags.tuneH=true;const mk=rf.mk,md=mk&&IT[mk].d,w=IT[rk].d.tx_power_max_w;
 if(rf.thru&&S.on[mk]&&inBand(md,GAME.mhz)){if(swrSeen(rf.ak)>3)return say('swrBad',{...o,m:md.model,s:nf(swrSeen(rf.ak)),a:IT[rf.ak].d.model,b:BAND()},'bad');S.flags.swr=true;return say('tOk',{...o,w,m:md.model,s:nf(swrSeen(rf.ak))},'ok')}
 if(rf.thru&&S.on[mk])return say('mRange',{...o,m:md.model,lo:nf(md.rf.range_mhz[0][0]),hi:nf(md.rf.range_mhz[0][1]),f:nf(GAME.mhz)},'bad');if(rf.thru)return say('mOff',{...o,m:md.model},'bad');
 say('tOkN',{...o,w},'ok')}
function goMission(id){SAVE[CUR]=S;CUR=id;S=load(id);sel=null;render();try{scrollTo({top:0})}catch(e){}}

// ---- pointer drag, and press-and-hold on keys whose rule says hold ----
let drag=null,P0=null,LP=null,raf=0,HT=0,held=false,KD=0;
function edge(){raf=0;if(!drag||!LP)return;const m=70,y=LP.y,h=innerHeight;let v=y<m?-(m-y)/4:y>h-m?(y-(h-m))/4:0;if(v){scrollBy(0,v);drag.tgt=hit(LP.x,LP.y,drag.src);raf=requestAnimationFrame(edge)}}const ghost=document.getElementById('ghost');
const dock=document.getElementById('dock');
function dockSync(){const on=(!!drag&&dockable(drag.src))||dockable(sel);dock.hidden=!on;dock.querySelector('#dockt').textContent=t().dock;dock.setAttribute('aria-label',t().dock);if(!on)dock.classList.remove('hot')}
function hit(cx,cy,src){const el=document.elementFromPoint(cx,cy);if(el&&el.closest('#drawerCard,#dock'))return'drawer';
 const r=svg.getBoundingClientRect(),x=cx-r.left,y=cy-r.top;if(x<0||y<0||x>r.width||y>r.height)return null;
 const inR=(b)=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;
 if(src.startsWith('end:')){const e=src.slice(4),near=G.socks.map(k=>({k,d:Math.hypot(k.x-x,k.y-y)})).filter(o=>o.d<(G.o.wide?30:34)).sort((a,b)=>a.d-b.d);
  const good=near.find(o=>mates(END[e].conn,sockConn(o.k.id))&&holders(o.k.id).filter(z=>z!==e).length<capOf(o.k.id));if(good)return'sock:'+good.k.id;if(near[0])return'sock:'+near[0].k.id;
  if(inR(G.tray))return'tray';if(S.view!=='sock')for(const rk of desk().filter(k=>IT[k].kind!=='power'))if(inR(G.o.slots[slotOf(rk)]))return'radioFront:'+rk;return null}
 if(src.startsWith('item:')&&IT[src.slice(5)].kind==='cable')return'scene';
 for(const k in G.slots)if(inR(G.slots[k]))return'slot:'+k;return null}
function holdDone(a){HT=0;ringOff();held=true;act(a,true);settle();render()}
document.addEventListener('pointerdown',e=>{if(e.button>0)return;const el=e.target.closest('[data-drag],[data-act],[data-tgt]');if(!el)return;P0={el,x:e.clientX,y:e.clientY};held=false;
 const a=el.getAttribute('data-act');if(a&&holdable(a)){HT=setTimeout(()=>holdDone(a),holdS(a)*1000);ringOn(el,holdS(a))}
 if(el.hasAttribute('data-drag'))e.preventDefault()});
document.addEventListener('pointermove',e=>{if(!P0)return;const src=P0.el.dataset&&P0.el.dataset.drag;if(!src)return;
 if(!drag){if(Math.hypot(e.clientX-P0.x,e.clientY-P0.y)<8)return;drag={src,tgt:null};sel=null;dockSync();const[k,id]=src.split(':');if(k==='item'&&IT[id].kind!=='cable'&&S.view==='sock'){S.view='front';render()}ghost.textContent=k==='end'?endName(id):itemName(id);ghost.hidden=false;draw()}
 ghost.style.transform=`translate(${e.clientX+12}px,${e.clientY-38}px)`;LP={x:e.clientX,y:e.clientY};drag.tgt=hit(e.clientX,e.clientY,drag.src);dock.classList.toggle('hot',drag.tgt==='drawer');if(!raf)raf=requestAnimationFrame(edge)});
document.addEventListener('pointerup',e=>{clearTimeout(HT);HT=0;ringOff();if(!P0)return;const el=P0.el;P0=null;if(held){held=false;return}
 if(drag){const d=drag;drag=null;ghost.hidden=true;d.tgt=hit(e.clientX,e.clientY,d.src);drop(d.src,d.tgt);render();dockSync()}else tap(el)});
document.addEventListener('pointercancel',()=>{clearTimeout(HT);HT=0;ringOff();P0=null;if(drag){drag=null;ghost.hidden=true;render();dockSync()}});
document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('[data-act]'))e.preventDefault()});
document.addEventListener('keyup',()=>{KD=0});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const el=document.activeElement;if(!el||!el.closest||!el.closest('[data-drag],[data-act],[data-tgt]'))return;
 e.preventDefault();const a=el.getAttribute('data-act');
 if(e.repeat){if(a&&KD&&holdable(a)&&Date.now()-KD>=holdS(a)*1000){KD=0;holdDone(a);const n=document.querySelector(`[data-act="${a}"]`);if(n)n.focus()}return}
 KD=Date.now();const key=['drag','act','tgt'].map(x=>el.getAttribute('data-'+x)).find(Boolean);tap(el);const n=document.querySelector(`[data-drag="${key}"],[data-act="${key}"],[data-tgt="${key}"]`);if(n)n.focus()});
dock.addEventListener('click',()=>{if(!dockable(sel))return;const s0=sel;sel=null;drop(s0,'drawer');render();dockSync()});
document.getElementById('drawerCard').addEventListener('click',e=>{const h=e.target.closest('.drw-h');if(h&&!backable(sel)){dwToggle(h.dataset.dwt);return}if(!backable(sel)||e.target.closest('[data-drag]'))return;const s0=sel;sel=null;drop(s0,'drawer');render()});
document.getElementById('view').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.view=b.dataset.v;S.msg=null;render()});
document.getElementById('focus').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.focus=b.dataset.f;render()});
document.getElementById('mbar').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;goMission(b.dataset.m)});
document.getElementById('vsel').addEventListener('click',e=>{const b=e.target.closest('button[data-vm]');if(b)goMission(b.dataset.vm)});
document.getElementById('lang').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;L0=b.dataset.l;render()});
document.getElementById('reset').addEventListener('click',()=>{S=fresh(CUR);sel=null;render()});
document.getElementById('next').addEventListener('click',()=>{const i=MISSIONS.findIndex(x=>x.id===CUR);goMission(MISSIONS[i+1].id)});
const pcp=document.getElementById('pcp');
pcp.addEventListener('change',e=>{const s=e.target.closest('select[data-pcs]');if(!s)return;pcSet(s.dataset.pcs,s.value);settle();render()});
pcp.addEventListener('click',e=>{const b=e.target.closest('button[data-pc]');if(!b)return;pcAct(b.dataset.pc);settle();render()});
document.getElementById('share').addEventListener('click',e=>{const b=e.target.closest('button[data-sh]');if(b)shareAct(b.dataset.sh)});
const ro=new ResizeObserver(()=>draw());ro.observe(svg);
render();

const lgp=document.getElementById('lgp');
lgp.addEventListener('change',e=>{const i=e.target.closest('input[data-lg]');if(!i)return;lgSet(i.dataset.lg,i.checked);settle();render()});
lgp.addEventListener('click',e=>{const b=e.target.closest('button[data-lga]');if(!b)return;lgAct(b.dataset.lga);settle();render()});
document.getElementById('bandp').addEventListener('click',e=>{const l=e.target.closest('button[data-ls]');if(l){LST=!LST;S.msg=null;if(LST&&SND)fxSound('step');settle();render();return}const ar=e.target.closest('button[data-ar]');if(ar){S.act=ar.dataset.ar;S.msg=null;settle();render();return}const b=e.target.closest('button[data-bd]');if(!b)return;S.band=b.dataset.bd;S.msg=null;settle();render()});
document.getElementById('pickp').addEventListener('click',e=>{const b=e.target.closest('button[data-pk]');if(!b||b.disabled)return;pickAct(b.dataset.pk);render()});
document.getElementById('pickb').addEventListener('click',()=>{PICKOPEN=!PICKOPEN;render()});
document.getElementById('cons').addEventListener('click',e=>{const b=e.target.closest('button[data-hl]');if(!b)return;HLC=HLC===b.dataset.hl?null:b.dataset.hl;render()});
document.getElementById('bug').addEventListener('click',()=>{renderBug();const d=document.getElementById('bugd');if(d.showModal)d.showModal();else d.setAttribute('open','')});
document.getElementById('cat').addEventListener('click',()=>{renderCat();const d=document.getElementById('catd');if(d.showModal)d.showModal();else d.setAttribute('open','')});
{const d=document.getElementById('catd');d.addEventListener('click',e=>{if(e.target.id==='catx')d.close&&d.close()});d.addEventListener('input',e=>{if(e.target.id==='catq'){const p=e.target.selectionStart;renderCat();const i=d.querySelector('#catq');i.focus();i.setSelectionRange(p,p)}});d.addEventListener('change',e=>{if(e.target.id==='catty')renderCat()})}
document.getElementById('bugd').addEventListener('click',e=>{const b=e.target.closest('button[data-bg]');if(b)bugAct(b.dataset.bg)});
document.getElementById('snd').addEventListener('click',()=>{SND=!SND;try{localStorage.setItem('qsor-snd',SND?'1':'0')}catch(e){}if(SND)fxSound('step');render()});
