#!/usr/bin/env python3
"""patch25: USB/CAT for IC-7300, IC-7610, IC-9700 (missions 4-6 and the daily mission). Every anchor must occur exactly once (unless counted)."""
import os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = R + '/qsoready/src/head.js'
def sub(old, new, cnt=1, path=J):
    s = open(path, encoding='utf-8').read(); n = s.count(old)
    assert n == cnt, f'anchor x{n} (want {cnt}): {old[:90]!r}'
    open(path, 'w', encoding='utf-8').write(s.replace(old, new))

sub("const COM0={ic705:3,ft891:5,dgr:7};", "const COM0={ic705:3,ft891:5,dgr:7,ic7300:8,ic7610:9,ic9700:10},BIG=['ft891','ic7300','ic7610','ic9700'];// BIG: radios that need the 25 A supply")
sub("const LINK={'icom-ic-705'", "const ICL={baud:'civ_baud',key:(P,m,mn)=>mn.usb_send===m,txUsb:mn=>mn.data_mod==='USB'};// IC-7300/7610/9700: one CI-V port, USB SEND with DTR/RTS, DATA MOD must be USB\nconst LINK={'icom-ic-705'")
sub("dataIn:mn=>mn.data_in==='REAR'}};", "dataIn:mn=>mn.data_in==='REAR'},\n 'icom-ic-7300':ICL,'icom-ic-7610':ICL,'icom-ic-9700':ICL};")
sub("(!bd||bd===HR.baud)", "(!bd||bd==='Auto'||bd===HR.baud)")
sub("bd&&bd!==pc.baud?'catBaud'", "bd&&bd!=='Auto'&&bd!==pc.baud?'catBaud'")
sub("const RIGS=['Icom IC-705','Icom IC-7300','Yaesu FT-891','Yaesu FT-991']", "const RIGS=['Icom IC-705','Icom IC-7300','Icom IC-7610','Icom IC-9700','Yaesu FT-891','Yaesu FT-991']")
sub("DCN=[...DCI,", "DCU=[...DCI,'ic7300','dc7300','ic7610','dc7610','ic9700','dc9700'],DCN=[...DCI,")
sub("items:[...DCI,'cpvu8','sw102','sw102hf','jpp','jbp','feed','pc','dgr','umb','umc','ub','uc','dr891']", "items:[...DCU,'cpvu8','sw102','sw102hf','jpp','jbp','feed','pc','dgr','umb','umc','ub','uc','dr891']", 4)
sub("function gunBench(rk){const ft=rk==='ft891',pw=ft?'psu25':'psu10',", "function menuOk(rk){const m=(IT[rk].d.menu||[]).find(x=>x.id==='data_mod');return m&&m.default!=='USB'&&(LINK[IT[rk].d.id]||{}).txUsb?{[rk]:{data_mod:'USB'}}:{}}// a working bench has the radio's data input on USB\nfunction gunBench(rk){const ft=!IT[rk].d.usb.audio,pw=BIG.includes(rk)?'psu25':'psu10',")
sub("u=ft?'ub':'umb';", "u=port(IT[rk].d,'usb').conn==='usb-micro'?'umb':'ub';")
sub("on:{[pw]:true,[rk]:true,sw102hf:true},menu:{},", "on:{[pw]:true,[rk]:true,sw102hf:true},menu:menuOk(rk),")
sub("small:{g:'pw',r:rk=>rk==='ft891',", "small:{g:'pw',r:rk=>BIG.includes(rk),")
sub("b.pc.rig=rk==='ic705'?'Icom IC-7300':'Yaesu FT-991'", "b.pc.rig=rk==='ft891'?'Yaesu FT-991':RIGS.find(x=>x.startsWith('Icom')&&x!==rFull(rk))")
sub("baud:{g:'pc',k:'cat',r:rk=>rk==='ft891',a:b=>{b.menu.ft891={...b.menu.ft891,cat_rate:'9600'}},", "baud:{g:'pc',k:'cat',r:rk=>!!(LINK[REC[rk]]||{}).baud,a:(b,rk)=>{b.menu[rk]={...b.menu[rk],[LINK[REC[rk]].baud]:'9600'}},")
sub("dmod:{g:'pc',k:'tx',r:rk=>rk==='ic705',a:b=>{b.menu.ic705={...b.menu.ic705,data_mod:'MIC'}},", "dmod:{g:'pc',k:'tx',r:rk=>!!(LINK[REC[rk]]||{}).txUsb,a:(b,rk)=>{b.menu[rk]={...b.menu[rk],data_mod:'MIC'}},")
sub("rk=rnd()<.5?'ic705':'ft891',b=gunBench(rk)", "rk=['ic705','ft891','ic7300','ic7610','ic9700'][Math.floor(rnd()*5)],b=gunBench(rk)")
sub("if(!P.txAud)return say('tNoAud',{...o,d:audName(pc.aout,'out')},'bad');",
    "if(!P.txAud){const l=(LINK[IT[rk].d.id]||{}).txUsb&&pc.aout===rk&&(IT[rk].d.menu||[]).find(m=>m.id==='data_mod');return say(l?'tNoAudM':'tNoAud',{...o,d:audName(pc.aout,'out'),l:l?l.label:'',u:l?l.path:''},'bad')}")
sub("tNoAud:'{r} yayında ama metre 0 W gösteriyor: ses {d} aygıtına gidiyor, telsizin vericisine ulaşmıyor.',",
    "tNoAud:'{r} yayında ama metre 0 W gösteriyor: ses {d} aygıtına gidiyor, telsizin vericisine ulaşmıyor.',tNoAudM:'{r} yayında ama metre 0 W gösteriyor: ses {d} aygıtına gidiyor ama telsiz USB sesini vericiye almıyor. Menü sekmesinde {l} ({u}) değerini USB yap.',")
sub("tNoAud:'The {r} is on air but the meter reads 0 W: the audio goes to {d} and does not reach the transmitter.',",
    "tNoAud:'The {r} is on air but the meter reads 0 W: the audio goes to {d} and does not reach the transmitter.',tNoAudM:'The {r} is on air but the meter reads 0 W: the audio goes to {d}, but the radio does not take USB audio into its transmitter. In the Menu tab set {l} ({u}) to USB.',")
sub("(IC-705 COM3-4, FT-891 COM5-6, Digirig COM7); Windows sırayla verir. IC-705 kılavuzunda USB hız ayarı yok: oyunda her hız kabul edilir.",
    "(IC-705 COM3-4, FT-891 COM5-6, Digirig COM7, IC-7300 COM8, IC-7610 COM9, IC-9700 COM10); Windows sırayla verir. IC-705 kılavuzunda USB hız ayarı yok: oyunda her hız kabul edilir. IC-7300/7610/9700: CI-V USB Baud Rate \"Auto\" iken her hız kabul edilir, sabit bir hıza ayarlarsan WSJT-X ile aynı olmalı. Bu üç telsizin USB ayrıntıları (COM adı, seçenek listeleri) doğrulanmadı.")
sub("(IC-705 COM3-4, FT-891 COM5-6, Digirig COM7); Windows numbers them as they appear. The IC-705 manual has no USB speed setting: the game accepts any speed.",
    "(IC-705 COM3-4, FT-891 COM5-6, Digirig COM7, IC-7300 COM8, IC-7610 COM9, IC-9700 COM10); Windows numbers them as they appear. The IC-705 manual has no USB speed setting: the game accepts any speed. IC-7300/7610/9700: with CI-V USB Baud Rate on \"Auto\" any speed is accepted; set to a fixed speed it must match WSJT-X. The USB details of these three radios (COM name, option lists) are unverified.")
print('patch25 ok')
