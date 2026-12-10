import sys
P='./qsoready/src/head.js'
s=open(P).read()
def R(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:80]); s=s.replace(a,b)

# --- records and kinds ---
R("feed:'generic-coax-rg213-pl259-pl259-15m'};",
  "feed:'generic-coax-rg213-pl259-pl259-15m',\n pc:'generic-laptop',dgr:'digirig-mobile',umb:'generic-usb-microb-a-1m',umc:'generic-usb-microb-a-charge-1m',ub:'generic-usb-b-a-1m',uc:'generic-usb-c-a-1m',dr891:'digirig-dr-891-audio'};")
R("const KIND={transceiver:'radio',power_supply:'power',antenna:'ant',meter:'acc',cable:'cable'};",
  "const KIND={transceiver:'radio',power_supply:'power',antenna:'ant',meter:'acc',cable:'cable',computer:'pc',interface:'ifc'};")
R("COAX=Object.keys(REC).filter(k=>DEV[REC[k]].type==='cable'&&DEV[REC[k]].cable.kind==='coax');",
  "COAX=Object.keys(REC).filter(k=>DEV[REC[k]].type==='cable'&&DEV[REC[k]].cable.kind==='coax'),USBS=Object.keys(REC).filter(k=>DEV[REC[k]].type==='cable'&&DEV[REC[k]].cable.kind==='usb');")
R("'dc-pp':'Powerpole'};","'dc-pp':'Powerpole','usb-a-m':'USB-A','usb-b-m':'USB-B','usb-c-m':'USB-C','usb-micro-m':'micro-USB','mdin6-m':'mini-DIN-6'};")
R("function lossDb(c){",
r"""// mission 4: what the computer sees over USB, and how each radio takes CAT, PTT and audio (game logic over the catalog's usb and menu blocks)
const WSJ=DEV['wsjt-x'].software;
const RIGS=['Icom IC-705','Icom IC-7300','Yaesu FT-891','Yaesu FT-991'];// a short slice of WSJT-X's Rig list
const DRV=[];for(const k in IT){const u=IT[k].d.usb;if(u&&!DRV.some(x=>x.n===u.driver))DRV.push({n:u.driver,chip:u.chip})}
const COM0={ic705:3,ft891:5,dgr:7};// the game gives each device fixed COM numbers; Windows numbers them as they appear
const LINK={'icom-ic-705':{key:(P,m,mn)=>mn.usb_send===`USB (${P.sid}) ${m}`,txUsb:mn=>/USB/.test(mn.data_mod)},
 'yaesu-ft-891':{baud:'cat_rate',key:(P,m,mn)=>P.sid==='std'&&mn.data_ptt===m,dataKey:mn=>mn.data_ptt==='DAKY',dataIn:mn=>mn.data_in==='REAR'}};
function lossDb(c){""")

# --- mission 4 ---
R(" {id:'m4',soon:true}];",
r""" {id:'m4',items:[...DCI,'cpvu8','sw102','sw102hf','jpp','jbp','feed','pc','dgr','umb','umc','ub','uc','dr891'],open:['r1','pw','ant','acc','pc','ifc'],
  start:m4start,
  steps:[{ok:()=>!!S.place.pc,h:()=>({slot:'pc',items:ofKind('pc')})},{ok:E=>!!E.pc&&E.pc.seen.includes(R1()),h:E=>!R1()?nR(E):{items:USBS,view:'sock'}},
   {ok:E=>!!E.pc&&E.pc.ports.some(p=>p.dk===R1()),h:()=>({pc:'dev',pcEl:'drv'})},
   {ok:E=>S.pc.cat==='ok'&&E.pc.cat,h:E=>nR(E)||{pc:'wsjt',pcEl:'cat'}},{ok:E=>E.pc.rx,h:E=>nR(E)||{pc:'wsjt',pcEl:'ain'}},
   {ok:()=>!!S.flags.tune,h:E=>nR(E)||{pc:'wsjt',pcEl:'tune'}}],
  winO:E=>{const r=IT[R1()].d,pc=S.pc,P=E.pc;return{r:r.model,p:pc.port,b:pc.baud,t:pc.ptt+(pc.ptt==='RTS'||pc.ptt==='DTR'?' · '+pc.pport:''),o:audName(pc.aout,'out'),w:r.tx_power_max_w}}}];
// mission 4 starts from the mission 3 station, or a default one: bench + vertical + HF meter + jumper + feed line
function m4start(){const s=SAVE.m3;if(WON.m3&&okS(s)){const c=JSON.parse(JSON.stringify(s));return{place:c.place,out:c.out,att:c.att,on:c.on,meta:{}}}
 const b=bench(),r=b.place.r1,j=jumperFor(r),ap=antPort(IT[r].d),je=CAB[j],ri=je.findIndex(e=>mates(END[e].conn,ap.conn));
 Object.assign(b.place,{ant:'cpvu8',acc:'sw102hf'});b.on.sw102hf=true;b.out[j]=true;b.out.feed=true;
 b.att[je[ri]]=r+'.'+ap.id;b.att[je[1-ri]]='sw102hf.tx';b.att[CAB.feed[0]]='sw102hf.ant';b.att[CAB.feed[1]]='cpvu8.feed';b.meta={};return b}
const nR=E=>!R1()?{slot:'r1',items:RADIOS}:needOn(R1(),E);""")
open(P,'w').write(s);print('ok')
