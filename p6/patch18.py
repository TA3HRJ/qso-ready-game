J='qsoready/src/head.js';H='qsoready/src/head.html';T='qsoready/src/tail.js';B='qsoready/build.py'
def sub(path,old,new,cnt=1):
    s=open(path).read();assert s.count(old)==cnt,(path,old[:60],s.count(old));s=s.replace(old,new);open(path,'w').write(s)
# build: embed the new records
sub(B,"'wsjt-x']","'wsjt-x',\n        'icom-ic-7300', 'kenwood-tm-v71a', 'icom-ic-7300-dc', 'kenwood-pg-20', 'comet-gp-9', 'hustler-6btv', 'diamond-mx-62m', 'diamond-mx-2000']")
# REC keys
sub(J,"dr891:'digirig-dr-891-audio'};","dr891:'digirig-dr-891-audio',\n ic7300:'icom-ic-7300',v71a:'kenwood-tm-v71a',dc7300:'icom-ic-7300-dc',pg20:'kenwood-pg-20',gp9:'comet-gp-9',btv:'hustler-6btv'};")
# GAME + bands
sub(J,"const GAME={mhz:14.074,swr:{'diamond-cp-vu8':1.4},feedMin:10};","""// game values the catalog does not hold: the frequency on the radio's display follows the band, the SWR an antenna shows on a band, the shortest cable that reaches the mast
const GAME={get mhz(){try{return BANDS[BAND()][0]}catch(e){return 14.074}},feedMin:10};
const BANDS={'80m':[3.573,'HF'],'40m':[7.074,'HF'],'30m':[10.136,'HF'],'20m':[14.074,'HF'],'15m':[21.074,'HF'],'10m':[28.074,'HF'],'6m':[50.313,'6m'],'2m':[144.174,'2m'],'70cm':[432.174,'70cm']},PREF=['20m','2m','70cm','40m','15m','10m','6m','30m','80m'];
// SWR a mounted antenna shows on each band (game values; real SWR depends on the installation). A band missing from the table means the antenna does not cover it.
const SWRT={'diamond-cp-vu8':{'80m':3.4,'40m':2.3,'20m':1.4,'15m':1.4,'10m':1.5,'6m':1.6,'2m':1.4,'70cm':1.5},'hustler-6btv':{'80m':1.9,'40m':1.5,'30m':1.5,'20m':1.4,'15m':1.6,'10m':1.7},'comet-gp-9':{'2m':1.3,'70cm':1.4}};
const radioBands=rk=>Object.keys(BANDS).filter(b=>IT[rk].d.bands.includes(BANDS[b][1])),antBands=ak=>Object.keys(BANDS).filter(b=>inBand(IT[ak].d,BANDS[b][0]));
function BAND(){const rk=R1();if(!rk)return'20m';const rb=radioBands(rk);if(S.band&&rb.includes(S.band))return S.band;const ak=S.place.ant,cm=ak?rb.filter(b=>antBands(ak).includes(b)):[],l=cm.length?cm:rb;return PREF.find(b=>l.includes(b))||l[0]}
const swrOf=(ak,b)=>(SWRT[IT[ak].d.id]||{})[b||BAND()]||9.9;""")
sub(J,"'surecom-sw-102':{on:'hold',off:'hold',hold_s:2}","'icom-ic-7300':{off:'hold',hold_s:2},'kenwood-tm-v71a':{off:'hold',hold_s:1},'surecom-sw-102':{on:'hold',off:'hold',hold_s:2}")
# GAME.swr uses
sub(J,"s:nf(GAME.swr[IT[S.place.ant].d.id]),f:nf(GAME.mhz)","s:nf(swrOf(S.place.ant)),f:nf(GAME.mhz)")
sub(J,"s:nf(GAME.swr['diamond-cp-vu8']),no:","s:nf(swrOf('cpvu8')),no:")
sub(J,"s:nf(GAME.swr['diamond-cp-vu8']),k:nf(rule(IT.sw102.d).hold_s)","s:S.place.ant?nf(swrOf(S.place.ant)):'–',k:nf(rule(IT.sw102.d).hold_s)")
sub(J,"sw=W?GAME.swr[IT[rf.ak].d.id]:null","sw=W?swrOf(rf.ak):null")
sub(J,"S.flags.swr=true;return say('swrOk',{...mo,w:d.tx_power_max_w,s:nf(GAME.swr[IT[rf.ak].d.id])},'ok')}","if(swrOf(rf.ak)>3)return say('swrBad',{...mo,s:nf(swrOf(rf.ak)),a:IT[rf.ak].d.model,b:BAND()},'bad');S.flags.swr=true;return say('swrOk',{...mo,w:d.tx_power_max_w,s:nf(swrOf(rf.ak))},'ok')}")
sub(J,"if(rf.thru&&S.on[mk]&&inBand(md,GAME.mhz)){S.flags.swr=true;return say('tOk',{...o,w,m:md.model,s:nf(GAME.swr[IT[rf.ak].d.id])},'ok')}","if(rf.thru&&S.on[mk]&&inBand(md,GAME.mhz)){if(swrOf(rf.ak)>3)return say('swrBad',{...o,m:md.model,s:nf(swrOf(rf.ak)),a:IT[rf.ak].d.model,b:BAND()},'bad');S.flags.swr=true;return say('tOk',{...o,w,m:md.model,s:nf(swrOf(rf.ak))},'ok')}")
# missions: wider drawer for the early levels
sub(J,"const DCI=['psu10','psu25','ic705','ft891','opc','ftdc','ppc'];","const DCI=['psu10','psu25','ic705','ft891','opc','ftdc','ppc'],DCN=[...DCI,'ic7300','v71a','dc7300','pg20'];")
sub(J," {id:'m1',items:DCI,"," {id:'m1',items:DCN,")
sub(J," {id:'m2',items:DCI,"," {id:'m2',items:DCN,")
sub(J," {id:'m3',items:[...DCI,'cpvu8','sw102','sw102hf','jpp','jbp','feed'],open:['r1','pw','ant','acc'],ptt:1,"," {id:'m3',band:1,items:[...DCN,'cpvu8','gp9','btv','sw102','sw102hf','jpp','jbp','feed'],open:['r1','pw','ant','acc'],ptt:1,")
sub(J," {id:'sb',free:1,hrd:1,"," {id:'sb',free:1,hrd:1,band:1,")
# bench / m4start: PC missions need a radio that has USB data
sub(J,"function bench(){const s=SAVE.m1;let r='ic705',p='psu10';if(WON.m1&&s&&s.place){const rr=RADIOS.find(k=>Object.values(s.place).includes(k));if(rr)r=rr;","function bench(nu){const s=SAVE.m1;let r='ic705',p='psu10';if(WON.m1&&s&&s.place){const rr=RADIOS.find(k=>Object.values(s.place).includes(k));if(rr&&(!nu||IT[rr].d.usb))r=rr;")
sub(J,"function m4start(){const s=SAVE.m3;if(WON.m3&&okS(s)){","function m4start(){const s=SAVE.m3;if(WON.m3&&okS(s)&&s.place.r1&&IT[s.place.r1]&&IT[s.place.r1].d.usb&&s.place.ant==='cpvu8'){")
sub(J," const b=bench(),r=b.place.r1,j=jumperFor(r)"," const b=bench(1),r=b.place.r1,j=jumperFor(r)")
# state
sub(J,"place:{r1:null,r2:null,pw:null,ant:null,acc:null,pc:null,ifc:null},out:{},","band:null,place:{r1:null,r2:null,pw:null,ant:null,acc:null,pc:null,ifc:null},out:{},")
# glyphs
sub(J,"'dc-4pin':10,","'dc-4pin':10,'dc-2pin':10,")
sub(J," if(c==='dc-4pin')return`"," if(c==='dc-2pin')return`<rect x=\"${X(-10)}\" y=\"${Y(-7)}\" width=\"${r(20)}\" height=\"${r(14)}\" rx=\"2\" fill=\"#0b0c0f\" ${ol}/><rect x=\"${X(-7)}\" y=\"${Y(-3)}\" width=\"${r(5)}\" height=\"${r(6)}\" fill=\"#c9ced6\"/><rect x=\"${X(2)}\" y=\"${Y(-3)}\" width=\"${r(5)}\" height=\"${r(6)}\" fill=\"#c9ced6\"/>`;\n if(c==='dc-4pin')return`")
sub(J," if(c==='dc-oem-m')g=`"," if(c==='dc-2pin-m')g=`<rect x=\"-12\" y=\"-8\" width=\"24\" height=\"16\" rx=\"3\" fill=\"#1d2025\" stroke=\"#9aa1ab\" stroke-width=\"1.5\"/><rect x=\"-8\" y=\"-3\" width=\"5\" height=\"6\" fill=\"#c9ced6\"/><rect x=\"3\" y=\"-3\" width=\"5\" height=\"6\" fill=\"#c9ced6\"/>`;\n else if(c==='dc-oem-m')g=`")
sub(J,"if(sc0==='dc-oem'||sc0==='dc-4pin')return say('oem'","if(sc0==='dc-oem'||sc0==='dc-4pin'||sc0==='dc-2pin')return say('oem'")
# texts
sub(J,"swrOk:'{m}: {w} W, SWR {s}.',","swrOk:'{m}: {w} W, SWR {s}.',swrBad:'{m}: SWR {s}. {a}, {b} bandına uymuyor: güç antene gitmez, geri döner. Başka bir anten ya da başka bir bant seç.',",1) if False else None
s=open(J).read()
a="swrOk:'{m}: {w} W, SWR {s}.',"
assert s.count(a)==2
i=s.index(a);s=s[:i]+a+"swrBad:'{m}: SWR {s}. {a}, {b} bandına uymuyor: güç antene gitmez, geri döner. Başka bir anten ya da başka bir bant seç.',"+s[i+len(a):]
j=s.index(a,i+len(a)+10);s=s[:j]+a+"swrBad:'{m}: SWR {s}. The {a} does not suit {b}: the power does not go out, it comes back. Pick another antenna or another band.',"+s[j+len(a):]
open(J,'w').write(s)
sub(J," snd:'Ses',"," snd:'Ses',band:{t:'Bant',h:'Hangi bantta çalışacağını seç. Anten o bantta uyumlu değilse SWR yükselir.',f:'{f} MHz'},")
sub(J," snd:'Sound',"," snd:'Sound',band:{t:'Band',h:'Pick the band to work on. If the antenna does not suit that band, the SWR goes up.',f:'{f} MHz'},")
# band chips
sub(H,'  <div class="card cons" id="cons" hidden>','  <div class="card bandp" id="bandp" hidden></div>\n  <div class="card cons" id="cons" hidden>')
sub(H,'</style>','.bandp{padding:10px 14px}.bandp .row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.bandp .btn{margin:0;min-height:36px;padding:4px 10px}.bandp .btn.on{background:var(--acc);color:var(--accink)}.bandp .note{font-size:13px;color:var(--mute);margin:6px 0 0}\n</style>')
sub(J,"function sndBtn(L){","""function renderBand(L){const el=document.getElementById('bandp'),rk=R1(),show=!!(M().band&&rk);el.hidden=!show;if(!show)return;const b=BAND(),Lb=L.band;
 el.innerHTML=`<div class="row"><b>${esc(Lb.t)}</b>${radioBands(rk).map(x=>`<button type="button" class="btn sm${x===b?' on':''}" data-bd="${x}" aria-pressed="${x===b}">${x}</button>`).join('')}<span class="mono">${esc(fill(Lb.f,{f:nf(GAME.mhz)}))}</span></div><p class="note">${esc(Lb.h)}</p>`}
function sndBtn(L){""")
sub(J,"renderCons(L);renderShare(L);","renderCons(L);renderBand(L);renderShare(L);")
sub(T,"document.getElementById('cons').addEventListener","document.getElementById('bandp').addEventListener('click',e=>{const b=e.target.closest('button[data-bd]');if(!b)return;S.band=b.dataset.bd;S.msg=null;settle();render()});\ndocument.getElementById('cons').addEventListener")
