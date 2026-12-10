# P5 / serbest kurulum modu ("sandbox") + küçük düzeltme
p='../qsoready/src/head.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
rep(" {id:'gun',daily:1,",""" {id:'sb',free:1,hrd:1,items:Object.keys(IT),open:['r1','pw','ant','acc','pc','ifc'],
  start:()=>({}),
  steps:[{ok:()=>!!R1()&&!!S.on[R1()],h:()=>({})},{ok:E=>E.rf.ok,h:()=>({})},{ok:E=>S.pc.cat==='ok'&&!!E.pc&&E.pc.cat,h:()=>({})},{ok:E=>!!E.pc&&E.pc.rx,h:()=>({})},{ok:()=>!!S.flags.tune,h:()=>({})},{ok:()=>!!S.flags.swr,h:()=>({})}],
  winO:E=>({})},
 {id:'gun',daily:1,""")
# a free mode never "wins"
rep(" if(!S.won&&curStep(ev())<0){"," if(!S.won&&!M().free&&curStep(ev())<0){")
# the sandbox sits after the daily in the bar: move the daily before it (order m1..m6, gun, sb) is already so; texts
rep("  m6:{name:'Log akışı',","""  sb:{name:'Serbest kurulum',lv:'Serbest mod',h1:'Kendi istasyonunu kur',goal:'Çekmecedeki her şey senin: telsizler, kaynaklar, antenler, kablolar, bilgisayar. Hedef yok, süre yok. Aşağıdaki liste istasyonunun neresine kadar geldiğini gösterir. İstediğin kadar dene; Görevi baştan başlat masayı boşaltır.',
   how:['Çekmeceden istediğini al','Fişleri Soketler görünümünde tak','Bilgisayar paneli: sürücü, WSJT-X, HRD, telsiz menüsü'],
   steps:()=>[['Telsiz açık','Güç, kablo, şalter, güç tuşu.'],['Anten zinciri tamam','Telsizden antene koaks.'],['Test CAT yeşil','WSJT-X › Radio.'],['Şelalede sinyal','WSJT-X › Audio › Input.'],['Tune: telsiz yayında','WSJT-X › Tune.'],['SWR metre okuyor','Zincirde doğru banda uygun metre.']],
   win:o=>''},
  m6:{name:'Log akışı',""")
rep("  m6:{name:'Log flow',","""  sb:{name:'Sandbox',lv:'Free mode',h1:'Build your own station',goal:'Everything in the drawer is yours: radios, supplies, antennas, cables, the computer. No goal, no clock. The list below shows how far your station has come. Try whatever you like; Restart the mission clears the bench.',
   how:['Take anything from the drawer','Plug cables in the Sockets view','Computer panel: drivers, WSJT-X, HRD, radio menu'],
   steps:()=>[['Radio on','Power, cable, switch, power key.'],['Antenna chain complete','Coax from the radio to the antenna.'],['Test CAT green','WSJT-X › Radio.'],['Signals in the waterfall','WSJT-X › Audio › Input.'],['Tune: radio on air','WSJT-X › Tune.'],['SWR meter reads','A meter in the chain that fits the band.']],
   win:o=>''},
  m6:{name:'Log flow',""")
# log panel: result chip on its own line
rep("h+=`<button class=\"btn sm\" data-lga=\"u\">${esc(LL.testU)}</button>${g.tested.up?`<span class=\"lgc ok\">✓</span>`:''}`;","h+=`<div class=\"lgu\"><button class=\"btn sm\" data-lga=\"u\">${esc(LL.testU)}</button>${g.tested.up?`<span class=\"lgc ok\">✓</span>`:''}</div>`;")
open(p,'w').write(s)
