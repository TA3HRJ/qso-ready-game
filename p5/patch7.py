P='./qsoready/src/head.js'
s=open(P).read()
def R(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:80]); s=s.replace(a,b)
TR=r"""  gun:{name:'Arızayı bul',lv:()=>`Günlük · #${dayNo(S.meta.day||today())} · ${S.meta.day||today()}`,h1:'Arızayı bul',goal:()=>`Bu istasyon dün sorunsuz çalışıyordu: ${R1()?IT[R1()].d.model:'telsiz'}, dikey anten, SWR metre ve WSJT-X. Bugün ${(S.meta.f||[]).length||4} yerde arıza var. İpucu yok: dene, mesajları oku, düzelt. Tune ile metre SWR okuyunca biter. Her gün yeni arızalar.`,
   how:['Parçaları, kabloları ve ayarları kontrol et','Hamleler sayılır: fiş, tuş, ayar','Bitince sonucu paylaş'],
   steps:()=>[['Telsiz açık','Ekranı yanmalı.'],['Test CAT yeşil','WSJT-X › Radio › Test CAT.'],['Şelalede sinyal','WSJT-X › Audio › Input.'],['Tune: metre güç ve SWR okusun','WSJT-X › Tune.']],
   win:o=>`Hepsi bulundu! ${o.n} arıza, ${o.mv} hamle, ${o.tm}. ${o.r} ${o.w} W ile yayında, SWR ${o.s}. Yarın yeni arızalar.`},
"""
EN=r"""  gun:{name:'Find the fault',lv:()=>`Daily · #${dayNo(S.meta.day||today())} · ${S.meta.day||today()}`,h1:'Find the fault',goal:()=>`This station worked fine yesterday: ${R1()?'the '+IT[R1()].d.model:'a radio'}, a vertical, an SWR meter and WSJT-X. Today it is broken in ${(S.meta.f||[]).length||4} places. No hints: try things, read the messages, fix them. It ends when Tune makes the meter read the SWR. New faults every day.`,
   how:['Check the parts, cables and settings','Moves count: plugs, keys, settings','Share your result at the end'],
   steps:()=>[['Radio on','Its screen should light up.'],['Test CAT green','WSJT-X › Radio › Test CAT.'],['Signals on the waterfall','WSJT-X › Audio › Input.'],['Tune: the meter reads power and SWR','WSJT-X › Tune.']],
   win:o=>`All found! ${o.n} faults, ${o.mv} moves, ${o.tm}. The ${o.r} is on air with ${o.w} W, SWR ${o.s}. New faults tomorrow.`},
"""
R("   win:o=>`Bağlantı kuruldu!","@@TRWIN@@")
s=s.replace("@@TRWIN@@","   win:o=>`Bağlantı kuruldu!")
# insert after the m4 text block of each language (the m4 block ends with "lambası yanıyor.`}},")
R("QSO Ready panelinin üç lambası yanıyor.`}},","QSO Ready panelinin üç lambası yanıyor.`},\n"+TR+" },")
R("All three lamps on the QSO Ready board are lit.`}},","All three lamps on the QSO Ready board are lit.`},\n"+EN+" },")
R("tuneLost:'Tune kesildi: {r} artık anahtarlanmıyor.'},",
r"""tuneLost:'Tune kesildi: {r} artık anahtarlanmıyor.',gunIntro:'Bugün {n} arıza var. Nereden başlayacağın sende.',copied:'Paylaşım metni kopyalandı.',noCopy:'Kopyalanamadı: kutudaki metni seçip kopyala.',saved:'Kart kaydedildi.',noSave:'Kart kaydedilmedi.'},
 fault:{mains:'Güç kaynağının fişi prizde değildi.',rev:'DC uçları ters bağlıydı.',small:'10 A kaynak FT-891\'in yayınına yetmiyordu.',dc:'DC fişi telsize takılı değildi.',feed:'Besleme kablosu antene takılı değildi.',mrev:'SWR metre ters bağlıydı.',mvu:'Masadaki SWR metre V/U modeliydi: 14 MHz\'i ölçmez.',moff:'SWR metre kapalıydı.',
  chg:'USB kablo yalnız şarj kablosuydu.',drv:'USB sürücüsü kurulu değildi.',port:'WSJT-X yanlış COM portundaydı.',rig:'WSJT-X\'te yanlış telsiz modeli seçiliydi.',baud:'Telsizin CAT RATE ayarı WSJT-X\'in hızıyla uyuşmuyordu.',ain:'WSJT-X bilgisayarın mikrofonunu dinliyordu.',jack:'DR-891 kablosu Digirig\'in CAT jakındaydı.',aout:'WSJT-X sesi bilgisayarın hoparlörüne gönderiyordu.',dmod:'IC-705\'te DATA MOD = MIC idi.',din:'FT-891\'de DATA IN SELECT = MIC idi.',ptt:'PTT, telsizin CAT portunun RTS hattındaydı.'},
 sh:{t:'Paylaşım kartı',copy:'Metni kopyala',save:'Kartı kaydet (PNG)',found:'Bugünün arızaları',ar:'arıza',mv:'hamle',st:'{r} istasyonu · {f} MHz',g:{pw:'GÜÇ',ant:'ANTEN',pc:'BİLGİSAYAR'}},""")
R("tuneLost:'Tune stopped: the {r} is no longer keyed.'},",
r"""tuneLost:'Tune stopped: the {r} is no longer keyed.',gunIntro:'Today there are {n} faults. Where you start is up to you.',copied:'Share text copied.',noCopy:'Could not copy: select the text in the box and copy it.',saved:'Card saved.',noSave:'Card not saved.'},
 fault:{mains:'The supply\'s plug was not in the outlet.',rev:'The DC leads were reversed.',small:'The 10 A supply could not carry the FT-891 on transmit.',dc:'The DC plug was not in the radio.',feed:'The feed line was not plugged into the antenna.',mrev:'The SWR meter was connected backwards.',mvu:'The meter on the bench was the V/U model: it does not read 14 MHz.',moff:'The SWR meter was off.',
  chg:'The USB cable was a charge-only cable.',drv:'The USB driver was not installed.',port:'WSJT-X was on the wrong COM port.',rig:'The wrong radio model was selected in WSJT-X.',baud:'The radio\'s CAT RATE did not match WSJT-X\'s speed.',ain:'WSJT-X was listening to the computer\'s microphone.',jack:'The DR-891 cable was in the Digirig\'s CAT jack.',aout:'WSJT-X was sending audio to the computer\'s speakers.',dmod:'DATA MOD on the IC-705 was MIC.',din:'DATA IN SELECT on the FT-891 was MIC.',ptt:'PTT was on the RTS line of the radio\'s CAT port.'},
 sh:{t:'Share card',copy:'Copy text',save:'Save card (PNG)',found:'Today\'s faults',ar:'faults',mv:'moves',st:'{r} station · {f} MHz',g:{pw:'POWER',ant:'ANTENNA',pc:'COMPUTER'}},""")

R("// the computer's screen: Device Manager,",
r"""// daily result: a spoiler-free card and text to share, and the list of today's faults
let DL=null;try{const u=window.claude&&window.claude.use;if(u)u('downloads').then(d=>{DL=d;if(M().daily&&S.won)render()}).catch(()=>{})}catch(e){}
const GCOL={pw:'#d4232c',ant:'#1f6fd1',pc:'#16181c'};
function shareText(L){const o=S.winO,m=S.meta;return`QSO Ready · ${L.ms.gun.name} #${o.no}\n${m.fx.map(id=>GICON[FAULTS[id].g]).join('')} ${o.n}/${o.n} · ${o.mv} ${L.sh.mv} · ${o.tm}`}
function shareSVG(L){const o=S.winO,m=S.meta,F='Arial, Helvetica, sans-serif';let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630"><rect width="1200" height="630" fill="#ffc800"/><rect x="40" y="40" width="1120" height="550" rx="36" fill="#ffffff" stroke="#16181c" stroke-width="8"/>`;
 s+=`<text x="90" y="150" font-family="${F}" font-weight="900" font-size="84" fill="#16181c">QSO READY</text><text x="92" y="212" font-family="${F}" font-weight="700" font-size="38" fill="#4d535c">${esc(L.ms.gun.name)} #${o.no} · ${esc(m.day)}</text>`;
 [0,1,2].forEach(i=>s+=`<circle cx="${960+i*62}" cy="122" r="22" fill="#3ad15a" stroke="#16181c" stroke-width="4"/>`);
 m.fx.forEach((id,i)=>{const g=FAULTS[id].g,x=90+i*262;s+=`<rect x="${x}" y="262" width="240" height="120" rx="22" fill="${GCOL[g]}"/><text x="${x+22}" y="312" font-family="${F}" font-weight="900" font-size="34" fill="#ffc800">${i+1}</text><text x="${x+22}" y="358" font-family="${F}" font-weight="800" font-size="28" fill="#ffffff">${esc(L.sh.g[g])}</text>`});
 s+=`<text x="90" y="488" font-family="${F}" font-weight="900" font-size="58" fill="#16181c">${o.n}/${o.n} ${esc(L.sh.ar)} · ${o.mv} ${esc(L.sh.mv)} · ${o.tm}</text><text x="92" y="548" font-family="${F}" font-weight="600" font-size="30" fill="#4d535c">${esc(fill(L.sh.st,{r:o.r,f:nf(GAME.mhz)}))}</text></svg>`;return s}
function renderShare(L){const box=document.getElementById('share'),on=!!M().daily&&S.won&&!!S.winO;box.hidden=!on;if(!on)return;
 box.innerHTML=`<h3>${esc(L.sh.t)}</h3><div class="shc">${shareSVG(L)}</div><textarea id="shtxt" readonly rows="2">${esc(shareText(L))}</textarea><div><button class="btn go" data-sh="copy">${esc(L.sh.copy)}</button>${DL?` <button class="btn" data-sh="save">${esc(L.sh.save)}</button>`:''}</div><h3>${esc(L.sh.found)}</h3><ol class="fl">${S.meta.fx.map(id=>`<li><span>${GICON[FAULTS[id].g]}</span>${esc(L.fault[id])}</li>`).join('')}</ol>`}
async function shareAct(k){const L=t();
 if(k==='copy'){const tx=shareText(L);try{await navigator.clipboard.writeText(tx);say('copied',null,'ok')}catch(e){const a=document.getElementById('shtxt');if(a){a.focus();a.select()}let ok=false;try{ok=document.execCommand('copy')}catch(e2){}say(ok?'copied':'noCopy',null,ok?'ok':'bad')}}
 if(k==='save'&&DL){try{const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(shareSVG(L));await img.decode();const c=document.createElement('canvas');c.width=1200;c.height=630;c.getContext('2d').drawImage(img,0,0);
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));await DL.save({filename:`qso-ready-${S.meta.day}.png`,data:blob});say('saved',null,'ok')}catch(e){say('noSave',null,'bad')}}
 render()}
// the computer's screen: Device Manager,""")
open(P,'w').write(s);print('ok')

T='./qsoready/src/tail.js'
t=open(T).read();a="const ro=new ResizeObserver";assert t.count(a)==1
t=t.replace(a,"document.getElementById('share').addEventListener('click',e=>{const b=e.target.closest('button[data-sh]');if(b)shareAct(b.dataset.sh)});\n"+a);open(T,'w').write(t)
H='./qsoready/src/head.html'
h=open(H).read();a='<div class="msg" id="msg" role="status" aria-live="polite"></div>';assert h.count(a)==1
h=h.replace(a,a+'<div class="share" id="share" hidden></div>')
a='.note{font-size:13px;color:var(--mute);margin:10px 0 0}\n';assert h.count(a)==1
h=h.replace(a,a+""".share h3{font:800 14px Inter,sans-serif;margin:14px 0 6px;color:var(--mute)}
.shc svg{display:block;width:100%;height:auto;border-radius:12px}
.share textarea{width:100%;margin-top:8px;font:600 14px Inter,sans-serif;border:2px solid var(--ink);border-radius:10px;background:var(--bg);color:var(--ink);padding:6px 8px;resize:none}
.share .btn{margin-top:6px}.fl{margin:0;padding-left:22px;font-size:14px}.fl li{margin:3px 0}.fl span{margin-right:6px}
""");open(H,'w').write(h);print('html ok')
