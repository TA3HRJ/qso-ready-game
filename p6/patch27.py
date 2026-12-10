p='../qsoready/src/head.js';t=open(p).read()
R=[]
def rep(a,b,n=1):
    assert t.count(a)==n,(t.count(a),a[:80]);R.append((a,b))
# REC keys
rep("feed2:'generic-coax-rg213-pl259-pl259-10m',","feed2:'generic-coax-rg213-pl259-pl259-10m',feed3:'generic-coax-rg213-pl259-pl259-10m',v2m:'generic-vertical-2m',v70:'generic-vertical-70cm',")
# SWR
rep("'comet-gp-9':{'2m':1.3,'70cm':1.4},","'comet-gp-9':{'2m':1.3,'70cm':1.4},'generic-vertical-2m':{'2m':1.3},'generic-vertical-70cm':{'70cm':1.4},")
# slots
rep("ant:'ant',ant2:'ant',acc:'acc'","ant:'ant',ant2:'ant',ant3:'ant',acc:'acc'")
rep("ant:null,ant2:null,acc:null","ant:null,ant2:null,ant3:null,acc:null")
# dxEv
rep("for(const sk of['ant','ant2']){","for(const sk of['ant','ant2','ant3']){")
# flags
rep("S.flags[f<60?'dxHF':'dxVHF']=true;","S.flags[f<60?'dxHF':'dxVHF']=true;if(f>=300)S.flags.dxUHF=true;")
# lay mobile window + split
rep("const a2=M().open.includes('ant2'),ww=a2?132:104;","const na=ANS().length,ww=na>2?160:na>1?132:104;")
rep("if(M().open.includes('ant2')){const a=o.ant,h=a.w/2;o.ant={...a,w:h-3};o.ant2={...a,x:a.x+h+3,w:h-3}}return o}",
 "{const A=ANS(),n=A.length;if(n>1){const a=o.ant,h=(a.w-3*(n-1))/n;A.forEach((k,i)=>{o[k]={...a,x:a.x+i*(h+3),w:h}})}}return o}\nconst ANS=()=>['ant','ant2','ant3'].filter(k=>M().open.includes(k));")
# drawAnt
rep("function drawAnt(ak,o,rp,ix){const d=IT[ak].d,w=o.win,two=ix!=null,kk=two?.5:1,x=w.x+w.w*(two?(ix?.77:.3):.68),",
 "function drawAnt(ak,o,rp,ix,n){const d=IT[ak].d,w=o.win,two=ix!=null,kk=!two?1:n>2?.3:.5,x=w.x+w.w*(!two?.68:n>2?[.17,.5,.83][ix]:ix?.77:.3),")
rep("font-size=\"11\" font-weight=\"700\" fill=\"var(--ink)\">${esc(d.model)}</text>`;\n if(o.wide&&!two)","font-size=\"${n>2?9:11}\" font-weight=\"700\" fill=\"var(--ink)\">${esc(d.model)}</text>`;\n if(o.wide&&!two)")
# draw loop
rep("for(const[sk,a,ix]of open.includes('ant2')?[['ant',o.ant,0],['ant2',o.ant2,1]]:[['ant',o.ant,null]]){","const AN=ANS();for(const[sk,a,ix]of AN.length>1?AN.map((k,i)=>[k,o[k],i]):[['ant',o.ant,null]]){")
rep("drawAnt(S.place[sk],o,rp,ix));","drawAnt(S.place[sk],o,rp,ix,AN.length));")
# dxOk text
rep("Aynı telsiz, aynı çıkış, iki anten.'","Aynı telsiz, aynı çıkış.'")
rep("Same radio, same output, two antennas.'","Same radio, same output.'")
# m10 start reuse + mission
mis=""" {id:'m11',dx:1,band:1,ptt:1,items:['btv','cpvu8','v2m','v70','gp9','mx62','mx2000','jbp','feed','feed2','feed3'],open:['r1','pw','ant','ant2','ant3','acc'],
  start:m10start,
  steps:[{ok:()=>!!S.place.ant&&!!S.place.ant2&&!!S.place.ant3,h:()=>{const k=['ant','ant2','ant3'].find(z=>!S.place[z]);return{slot:k,items:{ant:['btv','cpvu8'],ant2:['v2m','gp9'],ant3:['v70','gp9']}[k]}}},
   {ok:()=>!!S.place.acc&&IT[S.place.acc].d.ports.length>=4,h:()=>({slot:'acc',items:['mx2000']})},
   {ok:E=>!!E.dx&&E.dx.com,h:E=>({items:['jbp'],socks:[E.dx?E.dx.rk&&E.dx.rk+'.'+antPort(IT[E.dx.rk].d).id:'',S.place.acc+'.ant']})},
   {ok:E=>dxOk(E,14.1,'20m'),h:()=>({items:['feed','feed2','feed3'],socks:dxSocks(14.1,S.place.ant)})},{ok:E=>dxOk(E,145,'2m'),h:()=>({items:['feed','feed2','feed3'],socks:dxSocks(145,S.place.ant2)})},{ok:E=>dxOk(E,433,'70cm'),h:()=>({items:['feed','feed2','feed3'],socks:dxSocks(433,S.place.ant3)})},
   {ok:()=>!!S.flags.dxHF,h:E=>needOn(R1(),E)||{act:'tx:'+R1(),view:'front'}},{ok:()=>!!S.flags.dxVHF,h:()=>({})},{ok:()=>!!S.flags.dxUHF,h:()=>({})}],
  winO:E=>{const X=E.dx,p=n=>X&&X.on[(mxPass(X.mk,n)[0]||{}).id];return{r:rName(R1()),m:IT[S.place.acc].d.model,a:IT[p(14.1)||S.place.ant].d.model,b:IT[p(145)||S.place.ant2].d.model,c:IT[p(433)||S.place.ant3].d.model}}},
"""
rep(" {id:'sb',free:1,",mis+" {id:'sb',free:1,")
tr="""  m11:{name:'Üç anten',lv:'Görev 11 · Triplexer ile üç anten',h1:'Tek telsiz, üç anten',goal:()=>`Dışarıda üç anten asılı: HF için bir dikey, 2 m için bir dikey, 70 cm için bir dikey. Telsizin hâlâ tek anten soketi var. Triplexer bunu üçe böler: LOW soketi HF'yi, MID soketi 2 m'yi, HIGH soketi 70 cm'yi geçirir. Duplexer bu işte yetmez: iki soketi var ve 2 m ile 70 cm aynı soketten geçer. Bandı bant çiplerinden seç; üç bandın üçünde de kısa yayın yap.`,
   how:['Üç anteni ve triplexer\\'ı yerine koy','Telsiz → triplexer\\'ın ANT soketi (ortak uç)','Her anten, kendi bandını geçiren sokete'],
   steps:()=>[['Üç anteni pencerenin dışına as','Yer 1: HF (6BTV ya da CP-VU8). Yer 2: 2 m. Yer 3: 70 cm.'],['Triplexer\\'ı masaya koy','Aksesuar yeri: MX-2000 (ANT, LOW, MID, HIGH).'],['Telsizi triplexer\\'ın ANT soketine bağla','Kısa koaks. ANT üç bandın ortak ucu.'],
    ['HF anteninin kablosunu LOW soketine tak','Antenin FEED soketi → LOW (HF).'],['2 m anteninin kablosunu MID soketine tak','Antenin FEED soketi → MID (2 m).'],['70 cm anteninin kablosunu HIGH soketine tak','Antenin FEED soketi → HIGH (70 cm).'],
    ['HF\\'de kısa yayın yap','Bant çiplerinden 20 m, sonra PTT.'],['2 m\\'de kısa yayın yap','Bant çiplerinden 2 m, sonra PTT.'],['70 cm\\'de kısa yayın yap','Bant çiplerinden 70 cm, sonra PTT: üç bant, üç anten, tek çıkış.']],
   win:o=>`Oldu! ${o.r} tek çıkıştan üç antene gitti: ${o.m} HF'yi ${o.a} antenine, 2 m'yi ${o.b} antenine, 70 cm'yi ${o.c} antenine yolladı.`},
"""
en="""  m11:{name:'Three antennas',lv:'Mission 11 · Three antennas through a triplexer',h1:'One radio, three antennas',goal:()=>`Three antennas hang outside: a vertical for HF, a vertical for 2 m and a vertical for 70 cm. The radio still has a single antenna socket. The triplexer splits it three ways: LOW passes HF, MID passes 2 m, HIGH passes 70 cm. A duplexer is not enough here: it has two sockets and 2 m and 70 cm go through the same one. Pick the band with the band chips; make a short transmission on all three bands.`,
   how:['Put the three antennas and the triplexer in place','Radio → triplexer ANT socket (the shared end)','Each antenna on the socket that passes its band'],
   steps:()=>[['Hang the three antennas outside','Slot 1: HF (6BTV or CP-VU8). Slot 2: 2 m. Slot 3: 70 cm.'],['Put the triplexer on the bench','Accessory slot: the MX-2000 (ANT, LOW, MID, HIGH).'],['Connect the radio to the triplexer ANT socket','A short coax. ANT is the end all three bands share.'],
    ['Plug the HF antenna line into LOW','Antenna FEED socket → LOW (HF).'],['Plug the 2 m antenna line into MID','Antenna FEED socket → MID (2 m).'],['Plug the 70 cm antenna line into HIGH','Antenna FEED socket → HIGH (70 cm).'],
    ['Make a short transmission on HF','Band chips: 20 m, then PTT.'],['Make a short transmission on 2 m','Band chips: 2 m, then PTT.'],['Make a short transmission on 70 cm','Band chips: 70 cm, then PTT: three bands, three antennas, one output.']],
   win:o=>`Done! The ${o.r} went out of one output to three antennas: the ${o.m} sent HF to the ${o.a}, 2 m to the ${o.b} and 70 cm to the ${o.c}.`},
"""
rep(" m9:{name:'Tuner',lv:'Görev 9",tr+" m9:{name:'Tuner',lv:'Görev 9")
rep(" m9:{name:'Tuner',lv:'Mission 9",en+" m9:{name:'Tuner',lv:'Mission 9")
# m10 win: next step note
rep(" Üç anten gerekirse üçlü bölücü (triplexer) lazım: bir sonraki adım.`"," Üç anten gerekirse üçlü bölücü (triplexer) lazım: Görev 11.`")
rep(" For three antennas you need a triplexer: the next step.`"," For three antennas you need a triplexer: Mission 11.`")
for a,b in R:t=t.replace(a,b,1)
open(p,'w').write(t)
b=open('../qsoready/build.py').read()
assert "'generic-coax-rg213-pl259-pl259-10m'" in b
b=b.replace("'generic-coax-rg213-pl259-pl259-10m'","'generic-coax-rg213-pl259-pl259-10m', 'generic-vertical-2m', 'generic-vertical-70cm'",1)
open('../qsoready/build.py','w').write(b)
print('ok')
