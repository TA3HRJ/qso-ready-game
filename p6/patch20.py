J='qsoready/src/head.js';H='qsoready/src/head.html';T='qsoready/src/tail.js'
def sub(path,old,new,cnt=1):
    s=open(path).read();assert s.count(old)==cnt,(path,old[:70],s.count(old));open(path,'w').write(s.replace(old,new))
# catalog keys + kind
sub(J,"btv:'hustler-6btv'};","btv:'hustler-6btv',mx62:'diamond-mx-62m',mx2000:'diamond-mx-2000',jpp2:'generic-coax-rg58-pl259-pl259-1m'};")
sub(J,"meter:'acc',cable:","meter:'acc',multiplexer:'acc',cable:")
sub(J,"METERS=ofKind('acc'),","METERS=ofKind('acc').filter(k=>IT[k].d.type==='meter'),MUXS=ofKind('acc').filter(k=>IT[k].d.type==='multiplexer'),")
# game simplification: the splitters' pigtail plugs are drawn as SO-239 sockets so the radios reach them with the ordinary jumper coax
sub(J,"const IT={},CAB={},END={};","for(const id in DEV){const d=DEV[id];if(d.type==='multiplexer'){d.gameNote=1;d.ports.forEach(p=>{if(p.conn==='uhf-m')p.conn='uhf-f'})}}// game simplification: pigtail plugs become SO-239 sockets\nconst IT={},CAB={},END={};")
# per radio band
sub(J,"function BAND(){const rk=R1();if(!rk)return'20m';const rb=radioBands(rk);","const BAND=()=>bandOf(R1());\nfunction bandOf(rk){if(!rk)return'20m';const rb=radioBands(rk);")
sub(J,"const swrOf=(ak,b)=>","const swrOf=(ak,b)=>")
s=open(J).read();s=s.replace("${GAME.mhz.toFixed(3)}","${BANDS[bandOf(rk)][0].toFixed(3)}");open(J,'w').write(s)
# mission 7
sub(J," {id:'sb',free:1,hrd:1,band:1,ptt:1,"," {id:'m7',mux:1,band:1,ptt:1,items:['cpvu8','mx62','mx2000','jpp','jpp2','feed'],open:['r1','r2','pw','ant','acc'],\n  start:m7start,\n  steps:[{ok:()=>!!S.place.ant,h:()=>({slot:'ant',items:['cpvu8']})},{ok:()=>!!S.place.acc,h:()=>({slot:'acc',items:MUXS})},\n   {ok:E=>!!E.mx&&E.mx.feed,h:E=>({items:COAX,socks:[S.place.acc+'.ant',S.place.ant+'.feed'],view:'front'})},\n   {ok:E=>mxLinked(E,R2H()),h:E=>({items:COAX,socks:mxSocks(R2H()),view:'sock'})},{ok:E=>mxLinked(E,R1()),h:E=>({items:COAX,socks:mxSocks(R1()),view:'sock'})},\n   {ok:()=>!!S.flags['mx_'+R1()],h:()=>({act:'tx:'+R1(),view:'front'})},{ok:()=>!!S.flags['mx_'+R2H()+'_2m'],h:()=>({})},{ok:()=>!!S.flags['mx_'+R2H()+'_70cm'],h:()=>({})}],\n  winO:E=>({a:IT[R1()].d.model,b:IT[R2H()].d.model,m:IT[S.place.acc].d.model,t:IT[S.place.acc].d.model})},\n {id:'sb',free:1,hrd:1,band:1,ptt:1,")
sub(J,"const R1=()=>radios()[0];","const R1=()=>radios()[0],R2H=()=>radios()[1];")
sub(J,"// mission 4 starts from the mission 3 station","""// mission 7: HF radio and a 2 m / 70 cm radio, both powered, one antenna; the player builds the shared antenna path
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
function mxTx(rk,o,E){const X=E.mx,d=IT[rk].d;if(S.tx[rk]){S.tx[rk]=false;return say('rx',o)}
 if(!X||!X.feed)return say('mxNoAnt',o,'bad');const pid=X.R[rk].port;if(!pid)return say('mxNoPort',o,'bad');
 const b=bandOf(rk),f=BANDS[b][0],md=IT[X.mk].d,pd=port(md,pid),pn=pid.toUpperCase(),r=pd.range_mhz[0];
 if(!pd.range_mhz.some(([a,c])=>f>=a&&f<=c))return say('mxBlock',{...o,p:pn,b,f:nf(f),m:md.model,lo:nf(r[0]),hi:nf(r[1]),tip:md.ports.length>3&&d.bands.length>1?'tip3':'tip2'},'bad');
 if(d.tx_power_max_w>(pd.max_w||999))return say('mxHot',{...o,p:pn,w:pd.max_w},'bad');
 const sw=swrOf(X.ak,b);if(sw>3)return say('swrBad',{...o,m:md.model,s:nf(sw),a:IT[X.ak].d.model,b},'bad');
 S.tx[rk]=true;const E2=ev();if(E2.load>E2.P.output.a_peak)return;
 S.flags['mx_'+rk]=true;S.flags['mx_'+rk+'_'+b]=true;
 say('mxOk',{...o,m:md.model,p:pn,b,s:nf(sw),il:nf((md.rf.insertion_loss_db||{})[pid]||0)},'ok')}
// mission 4 starts from the mission 3 station""")
sub(J,"return{pk,P,mains,live,R,load:Math.round(load*10)/10,revAny,rf:rfEv(),pc:pcEv()}","return{pk,P,mains,live,R,load:Math.round(load*10)/10,revAny,rf:rfEv(),pc:pcEv(),mx:mxEv()}")
sub(J,"  const ant=M().open.includes('ant'),rf=E.rf;\n","  if(M().mux)return mxTx(rk,o,E);\n  const ant=M().open.includes('ant'),rf=E.rf;\n")
