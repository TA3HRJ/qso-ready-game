P='./qsoready/src/head.js'
s=open(P).read()
def R(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:80]); s=s.replace(a,b)

# slot names, item texts
R("slot:{radio:'Telsiz yeri',power:'Güç rafı',ant:'Anten yeri',acc:'Aksesuar yeri'},",
  "slot:{radio:'Telsiz yeri',power:'Güç rafı',ant:'Anten yeri',acc:'Aksesuar yeri',pc:'Bilgisayar yeri',ifc:'Arayüz yeri'},pcN:'Bilgisayar',pcName:'Dizüstü bilgisayar · Windows',\n itemPC:'Windows · {n} USB-A · WSJT-X kurulu.',itemIfc:'USB ses kartı ve seri port, tek USB-C ile. PTT: {p}. Jaklar: {j}.',usbYes:' USB: CAT ve ses kartı.',usbNo:' USB: CAT; ses kartı yok.',\n usbName:'USB kablo · {x} ↔ {y}',chgName:'USB şarj kablosu · {x} ↔ {y}',itemUsb:'Veri ve güç · {m} m.',itemChg:'Yalnız şarj: veri hattı yok · {m} m.',chgS:'şarj',audName:'Ses/PTT kablosu · {b} {m}',itemAud:'{x} ↔ {y}: Digirig AUDIO ↔ FT-891 RTTY/DATA; ses giriş-çıkış ve PTT.',")
R("slot:{radio:'Radio slot',power:'Power shelf',ant:'Antenna slot',acc:'Accessory slot'},",
  "slot:{radio:'Radio slot',power:'Power shelf',ant:'Antenna slot',acc:'Accessory slot',pc:'Computer slot',ifc:'Interface slot'},pcN:'Laptop',pcName:'Laptop · Windows',\n itemPC:'Windows · {n} USB-A · WSJT-X installed.',itemIfc:'USB sound card and serial port on one USB-C. PTT: {p}. Jacks: {j}.',usbYes:' USB: CAT and a sound card.',usbNo:' USB: CAT; no sound card.',\n usbName:'USB cable · {x} ↔ {y}',chgName:'USB charge cable · {x} ↔ {y}',itemUsb:'Data and power · {m} m.',itemChg:'Charge only: no data lines · {m} m.',chgS:'charge',audName:'Audio/PTT cable · {b} {m}',itemAud:'{x} ↔ {y}: Digirig AUDIO ↔ FT-891 RTTY/DATA; audio in/out and PTT.',")

# mission 4 texts
R("  m4:{name:'Bağlantı yuvası'}},",
r"""  m4:{name:'Bağlantı yuvası',lv:'Görev 4 · Bilgisayar bağlantısı',h1:'Telsizi bilgisayara bağla',goal:()=>`Görev 3'teki istasyon kurulu${R1()?': '+IT[R1()].d.model+' antene bağlı':''}. Şimdi bilgisayardaki WSJT-X telsizi yönetsin: frekansı okusun, sesi alsın, Tune ile yayına geçirsin. Bilgisayarın ekranı sahnenin altındaki panelde.`,
   how:['Bilgisayarı masaya koy, kabloları Soketler görünümünde tak','Aygıt Yöneticisi, WSJT-X ve telsiz menüsü','Önce Test CAT, sonra Tune'],
   steps:()=>{const r=R1(),d=r&&IT[r].d,u=d&&d.ports.find(p=>p.sig==='usb');return[['Bilgisayarı masaya koy','Çekmeceden Bilgisayar yerine.'],['Telsizi bilgisayara bağla',u?`${d.model} ${fname(u.face).toLowerCase()} · ${u.label} soketinden bilgisayara bir USB kablo.`:'Telsizin USB soketinden bilgisayara bir USB kablo.'],
    ['Telsizin portlarını görünür yap','Aygıt Yöneticisi: telsizin portları "Bağlantı noktaları" altında görünmeli.'],['Test CAT yeşil yansın','WSJT-X › Radio: telsiz, port ve hız. WSJT-X frekansı okuyabilmeli.'],
    ['Alış sesini bilgisayara al','WSJT-X › Audio › Input: şelalede sinyaller görünmeli.'],['Tune ile yayına geç','WSJT-X Tune: telsiz yayına geçmeli, metre gücü göstermeli.']]},
   win:o=>`Bağlantı kuruldu! WSJT-X ${o.r} ile ${o.p} üzerinden ${o.b} bps konuşuyor, PTT ${o.t}, ses ${o.o} aygıtına gidiyor. Tune ile ${o.w} W çıktı. QSO Ready panelinin üç lambası yanıyor.`}},""")
R("  m4:{name:'Link slot'}},",
r"""  m4:{name:'Link slot',lv:'Mission 4 · Computer link',h1:'Connect the radio to the computer',goal:()=>`The station from Mission 3 is set up${R1()?': the '+IT[R1()].d.model+' is on the antenna':''}. Now let WSJT-X on the computer run the radio: read the frequency, take the audio and key up with Tune. The computer's screen is in the panel below the scene.`,
   how:['Put the computer on the bench, plug cables in the Sockets view','Device Manager, WSJT-X and the radio menu','Test CAT first, then Tune'],
   steps:()=>{const r=R1(),d=r&&IT[r].d,u=d&&d.ports.find(p=>p.sig==='usb');return[['Put the computer on the bench','From the drawer to the Computer slot.'],['Connect the radio to the computer',u?`A USB cable from the ${d.model} ${fname(u.face).toLowerCase()} · ${u.label} socket to the computer.`:'A USB cable from the radio\'s USB socket to the computer.'],
    ['Make the radio\'s ports show up','Device Manager: the radio\'s ports should appear under "Ports".'],['Get a green Test CAT','WSJT-X › Radio: radio, port and speed. WSJT-X should read the frequency.'],
    ['Bring the receive audio in','WSJT-X › Audio › Input: signals should show on the waterfall.'],['Key up with Tune','WSJT-X Tune: the radio should transmit and the meter show power.']]},
   win:o=>`Link up! WSJT-X talks to the ${o.r} on ${o.p} at ${o.b} bps, PTT ${o.t}, audio goes to ${o.o}. Tune gave ${o.w} W. All three lamps on the QSO Ready board are lit.`}},""")

# messages
R("swrOk:'{m}: {w} W, SWR {s}.'},\n srch:['Değer'",
r"""swrOk:'{m}: {w} W, SWR {s}.',
  drvOk:'{n} kuruldu.',catOk:'Test CAT yeşil: WSJT-X {p} üzerinden {r} ile konuşuyor, {f} MHz okundu.',catNoRig:'Test CAT kırmızı: Rig seçilmedi.',catNoPort:'Test CAT kırmızı: Serial Port seçilmedi.',catNoBaud:'Test CAT kırmızı: Baud Rate seçilmedi.',
  catGone:'Test CAT kırmızı: {p} listede yok. Port listesi bağlı aygıtlara göre değişir.',catPort:'Test CAT kırmızı: {p} = {n}. Bu porttan yanıt gelmedi.',catOff:'Test CAT kırmızı: {r} kapalı, yanıt yok.',
  catRig:'Test CAT kırmızı: WSJT-X {g} diliyle soruyor, masadaki telsiz {r}. Yanıt anlaşılmadı.',catBaud:'Test CAT kırmızı: {p} doğru telsize gidiyor ama yanıt yok. WSJT-X {b} bps ile konuşuyor; telsizin CAT hızı aynı mı?',
  menuSet:'{r} menüsü: {l} = {v}.',rxOk:'Şelalede FT8 sinyalleri akıyor: {d} telsizin sesini getiriyor.',rxNo:'Şelale boş: {d} telsizin sesini getirmiyor.',rxOff:'Şelale boş: {r} kapalı.',
  tuneOff:'Tune kapandı; {r} alışa döndü.',tNoR:'Masada telsiz yok.',tCat:'Tune çalışmadı: WSJT-X {g} ile CAT bağlantısı kuramadı (Rig control error).',tNoOut:'Tune çalışmadı: ses çıkışı (Output) seçilmedi.',tNoPtt:'Tune çalışmadı: PTT Method seçilmedi.',
  tCatPtt:'Tune düğmesi kırmızı ama {r} yayına geçmedi: PTT CAT ile, oysa CAT bağlantısı yok.',tVox:'Tune düğmesi kırmızı ama {r} yayına geçmedi: VOX seçili, telsizde VOX açık değil.',tNoPport:'Tune düğmesi kırmızı ama {r} yayına geçmedi: {m} için port seçilmedi.',
  tNoKey:'Tune düğmesi kırmızı ama {r} yayına geçmedi: {p} portunun {m} hattı telsizi anahtarlamadı.',tNoAud:'{r} yayında ama metre 0 W gösteriyor: ses {d} aygıtına gidiyor, telsizin vericisine ulaşmıyor.',
  tOk:'Tune: {r} yayında. {m}: {w} W, SWR {s}.',tOkN:'Tune: {r} {w} W ile yayında.',tuneLost:'Tune kesildi: {r} artık anahtarlanmıyor.'},
 pcp:{t:'Bilgisayar',dev:'Aygıt Yöneticisi',wsjt:'WSJT-X',menu:'{r} menüsü',menu0:'Telsiz menüsü',ports:'Bağlantı noktaları (COM ve LPT)',audio:'Ses girişleri ve çıkışları',other:'Diğer aygıtlar',drv:'Sürücüler',inst:'{n} kur',none:'yok',mic:'Mikrofon',spk:'Hoparlör',noDrv:'sürücü yok',noR:'Masada telsiz yok.',menuNote:'Telsiz DATA modunda sayılır (WSJT-X Mode: Data/Pkt).',wf:'Şelale',noIn:'Input seçilmedi'},
 rowUsb:'{r} USB',rowUsbV:'Sürücü: {d}. Portlar: {p}. Ses kartı: {a}.',noAud:'yok',rowMenuV:'{p} · {o} · varsayılan {d}',rowPCV:'Windows dizüstü; sağ yanda 3 USB-A; ses aygıtı {a}.',rowDgV:'Ses kartı "{a}", seri port "{s}", PTT {p} ile.',rowDgS:'USB-C bir uçta, AUDIO ve CAT öbür uçta.',
 rowWs:'WSJT-X Radio',rowWsV:'Rig, Serial Port, Baud Rate ({b}), PTT Method ({m}) ve port. Test CAT: yeşil bağlantı var, kırmızı yok.',rowWa:'WSJT-X Audio ve Tune',rowWaV:'Input ve Output ses aygıtı. Tune: modülasyonsuz taşıyıcıyla yayın; düğme kırmızı olur.',
 rowGame4V:'COM numaraları oyunda sabittir (IC-705 COM3-4, FT-891 COM5-6, Digirig COM7); Windows sırayla verir. IC-705 kılavuzunda USB hız ayarı yok: oyunda her hız kabul edilir. Telsiz DATA modunda sayılır. Sürücüsüz aygıt adları varsayımdır. Rig listesinde yalnız birkaç model var.',
 srch:['Değer'""")
R("swrOk:'{m}: {w} W, SWR {s}.'},\n srch:['Value'",
r"""swrOk:'{m}: {w} W, SWR {s}.',
  drvOk:'{n} installed.',catOk:'Test CAT green: WSJT-X talks to the {r} on {p} and read {f} MHz.',catNoRig:'Test CAT red: no Rig selected.',catNoPort:'Test CAT red: no Serial Port selected.',catNoBaud:'Test CAT red: no Baud Rate selected.',
  catGone:'Test CAT red: {p} is not in the list. The port list follows the connected devices.',catPort:'Test CAT red: {p} = {n}. No answer came from this port.',catOff:'Test CAT red: the {r} is off, no answer.',
  catRig:'Test CAT red: WSJT-X asks in the {g}\'s language and the radio on the bench is the {r}. The answer was not understood.',catBaud:'Test CAT red: {p} goes to the right radio but no answer comes back. WSJT-X talks at {b} bps; is the radio\'s CAT rate the same?',
  menuSet:'{r} menu: {l} = {v}.',rxOk:'FT8 signals are flowing down the waterfall: {d} brings in the radio\'s audio.',rxNo:'The waterfall is empty: {d} does not bring in the radio\'s audio.',rxOff:'The waterfall is empty: the {r} is off.',
  tuneOff:'Tune off; the {r} is back on receive.',tNoR:'There is no radio on the bench.',tCat:'Tune did not start: WSJT-X has no CAT link to the {g} (Rig control error).',tNoOut:'Tune did not start: no audio Output selected.',tNoPtt:'Tune did not start: no PTT Method selected.',
  tCatPtt:'The Tune button is red but the {r} did not key up: PTT is by CAT, and there is no CAT link.',tVox:'The Tune button is red but the {r} did not key up: VOX is selected and VOX is not on in the radio.',tNoPport:'The Tune button is red but the {r} did not key up: no port selected for {m}.',
  tNoKey:'The Tune button is red but the {r} did not key up: the {m} line of {p} did not key the radio.',tNoAud:'The {r} is on air but the meter reads 0 W: the audio goes to {d} and does not reach the transmitter.',
  tOk:'Tune: the {r} is on air. {m}: {w} W, SWR {s}.',tOkN:'Tune: the {r} is on air with {w} W.',tuneLost:'Tune stopped: the {r} is no longer keyed.'},
 pcp:{t:'Computer',dev:'Device Manager',wsjt:'WSJT-X',menu:'{r} menu',menu0:'Radio menu',ports:'Ports (COM & LPT)',audio:'Audio inputs and outputs',other:'Other devices',drv:'Drivers',inst:'Install {n}',none:'none',mic:'Microphone',spk:'Speakers',noDrv:'no driver',noR:'There is no radio on the bench.',menuNote:'The radio counts as in DATA mode (WSJT-X Mode: Data/Pkt).',wf:'Waterfall',noIn:'No Input selected'},
 rowUsb:'{r} USB',rowUsbV:'Driver: {d}. Ports: {p}. Sound card: {a}.',noAud:'none',rowMenuV:'{p} · {o} · default {d}',rowPCV:'Windows laptop; 3 USB-A on the right side; sound device {a}.',rowDgV:'Sound card "{a}", serial port "{s}", PTT by {p}.',rowDgS:'USB-C at one end, AUDIO and CAT at the other.',
 rowWs:'WSJT-X Radio',rowWsV:'Rig, Serial Port, Baud Rate ({b}), PTT Method ({m}) and port. Test CAT: green means a link, red none.',rowWa:'WSJT-X Audio and Tune',rowWaV:'Input and Output sound device. Tune: transmits an unmodulated carrier; the button turns red.',
 rowGame4V:'COM numbers are fixed in the game (IC-705 COM3-4, FT-891 COM5-6, Digirig COM7); Windows numbers them as they appear. The IC-705 manual has no USB speed setting: the game accepts any speed. The radio counts as in DATA mode. Device names before a driver is installed are assumed. The Rig list holds only a few models.',
 srch:['Value'""")
open(P,'w').write(s);print('ok')
