import json, sys
out = sys.argv[1]
D = json.load(open(out + '/ShackVault.json')); T = json.load(open(out + '/ShackVault.taxonomy.json'))

# --- taxonomy: male counterparts used by cables/adapters, plus a few new codes
add = [
 ("mdin6-m","Mini-DIN","male","mdin6","6-pin mini-DIN plug","6 pinli mini-DIN fiş","round-pins","aud"),
 ("mdin8-m","Mini-DIN","male","mdin8","8-pin mini-DIN plug","8 pinli mini-DIN fiş","round-pins","ctl"),
 ("jack35-m","Jack","male","jack35","3.5 mm jack plug","3,5 mm jak fiş","round","aud"),
 ("jack25-m","Jack","male","jack25","2.5 mm jack plug","2,5 mm jak fiş","round","aud"),
 ("ctl-tuner-m","Tuner control","male","ctl-tuner","Tuner control plug","Tuner kontrol fişi","round-pins","ctl"),
 ("usb-b-m","USB","male","usb-b","USB-B plug","USB-B fiş","rect","usb"),
 ("usb-c-m","USB","male","usb-c","USB-C plug","USB-C fiş","rect","usb"),
 ("usb-a-m","USB","male","usb-a","USB-A plug","USB-A fiş","rect","usb"),
 ("usb-a","USB","female","usb-a-m","USB-A socket (computer, charger)","USB-A soket (bilgisayar, şarj aleti)","rect","usb"),
 ("usb-micro-m","USB","male","usb-micro","Micro-USB plug","Micro-USB fiş","rect","usb"),
 ("wire-post","Terminal","genderless","wire-post","Binding post / wire terminal","Bağlantı vidası / tel terminali","post","rf"),
 ("gnd-post","Terminal","genderless","gnd-post","Ground terminal","Topraklama terminali","post","dc"),
]
have = {c['code'] for c in T['connectors']['items']}
for c in add:
    if c[0] not in have:
        T['connectors']['items'].append(dict(zip(("code","family","gender","mates","en","tr","shape","signal"), c)))
T['schema_2_1']['ports'] += " Optional range_mhz [[lo,hi],...] for non-amateur ranges (professional radios, filters, meters)."
T['schema_2_1']['rf'] = "Antennas, tuners, meters, filters. {bands, range_mhz [[lo,hi]], max_w, max_w_cw, max_w_fm, gain_dbi {band: dBi}, impedance_ohm, insertion_loss_db, isolation_db, tune_w [min,max], verified, src}"
T['schema_2_1']['cable'] = "Cables and adapters. {kind (coax|control|audio|usb|dc|adapter), ends [conn, conn], len_m, od_mm, loss_db_100m [[MHz, dB]], verified, src}. A cable type without len_m is a type, not a specific cut."
T['schema_2_1']['power_in'] = T['schema_2_1']['power_in'].replace("battery {model, w_out}", "battery {model, cells, v_nom, w_out}, standby_a, tune_a, estimates {...}")

def P(id, label, conn, sig, face, verified, src, verify=None, **kw):
    p = {"id": id, "label": label, "conn": conn, "sig": sig, "face": face, **kw, "verified": verified, "src": src}
    if verify: p["verify"] = verify
    return p

S_AH = "Icom AH-705 brochure and instruction manual (Icom Japan / Icom UK PDFs), Icom America product page"
S_MX = "Diamond MX-2000 specifications as listed by DX Engineering, WiMo and Passion Radio"
S_CP = "Diamond CP-VU8 technical data (Diamond PDF / installation instructions) as listed by Ham Radio UK, WiMo, Freebytes"
S_SW = "Surecom SW-102 user manual (DARC / Scribd copies)"
S_SWHF = "Surecom SW-102HF listings (BuyTwoWayRadios, Techoman manual)"
S_VX = "Vertex Standard VX-2000 series brochure (2002) and VX-2000V service manual"
S_DG = "Digirig Mobile product page and Digirig DR-891 setup manual (digirig.net)"
APPROX = "approximate, drawn from the manufacturer's product image"

N = []
N.append({"id":"icom-ah-705","brand":"Icom","model":"AH-705","type":"tuner","category":"TUN-AUTO-EXT","segment":"amateur","status":"active",
 "bands":["HF","6m"],"accessory_socket":"Control cable to the IC-705 TUNER jack",
 "ports":[
  P("trx","TRX","bnc-f","rf","rear",True,S_AH+" (2 m BNC coax supplied)",bands=["HF","6m"]),
  P("ant","ANT","uhf-f","rf","rear",True,S_AH+" ('SO-239 antenna connector for 50 Ω antennas')",bands=["HF","6m"]),
  P("wire","Terminal","wire-post","rf","rear",True,S_AH+" (terminal adapter for a long wire; not supplied in every region)",
    verify="Some units (UK) shipped without the terminal adapter."),
  P("ctl","CONTROL","ctl-tuner","ctl","rear",True,S_AH+" (2 m control cable supplied; IC-705 side is the 3.5 mm TUNER jack)",
    verify="Plug type on the tuner side not confirmed."),
  P("dc","DC 13.8V","dc-oem","dc","rear",True,S_AH,verify="Plug type not confirmed.")],
 "rf":{"bands":["HF","6m"],"range_mhz":[[1.8,54]],"max_w":10,"tune_w":[5,10],"impedance_ohm":50,"verified":True,"src":S_AH,
   "notes":"1.8 MHz needs a wire of about 30 m or longer; 3.5-54 MHz needs about 7 m or longer. Tuning 2-3 s typical, 15 s max."},
 "power_in":{"v_nom":13.8,"v_min":11.73,"v_max":15.87,"tol_text":"13.8 V DC ±15% (external) or 2 × AA (LR6), 3.0 V",
   "tune_a":0.3,"standby_a":0.001,"battery":{"model":"2 × AA (LR6) alkaline","cells":2,"v_nom":3.0},"verified":True,"src":S_AH,
   "notes":"Tuning < 300 mA, standby < 1 mA. Feed external DC from the supply, not through the IC-705. The tuner switches off when the cells are nearly flat."},
 "look":{"dims_mm":[190,40,105],"weight_g":450,"verified":True,"src":S_AH+" (190 × 105 × 40 mm without projections; weight without batteries)",
   "layout":{"template":"tuner-box","color":"black","verified":False,"src":APPROX,"verify":"Which 105/40 mm side is height vs depth was read from product images."}},
 "features":{"ip_rating":"IP54 (with jack covers fitted)"},"features_verified":["ip_rating"],
 "links":{"official_page":"https://www.icomjapan.com/lineup/options/AH-705/","scope":"product","verified":True,
   "datasheet":"https://www.icomjapan.com/data/AH-705.pdf","datasheet_verified":True}})

N.append({"id":"diamond-mx-2000","brand":"Diamond","model":"MX-2000","type":"multiplexer","category":"MUX-TRIPLEXER","segment":"amateur","status":"active",
 "bands":["HF","6m","2m","70cm"],
 "ports":[
  P("ant","ANT","uhf-f","rf","side",True,S_MX,range_mhz=[[1.6,950]]),
  P("low","LOW","uhf-m","rf","side",True,S_MX,range_mhz=[[1.6,60]],max_w=400),
  P("mid","MID","uhf-m","rf","side",True,S_MX,range_mhz=[[110,170]],max_w=400),
  P("high","HIGH","uhf-m","rf","side",True,S_MX+" (MX-2000N variant has N on this port)",range_mhz=[[300,950]],max_w=250)],
 "rf":{"bands":["HF","6m","2m","70cm"],"range_mhz":[[1.6,60],[110,170],[300,950]],"max_w":400,"max_w_cw":400,
   "insertion_loss_db":{"low":0.15,"mid":0.2,"high":0.25},"isolation_db":60,"impedance_ohm":50,"verified":True,"src":S_MX,
   "notes":"Power per port: LOW and MID 400 W CW / 800 W PEP, HIGH 250 W CW / 500 W PEP. VSWR < 1.2."},
 "look":{"weight_g":360,"verified":True,"src":S_MX,"layout":{"template":"mux-small","color":"grey","verified":False,"src":APPROX}},
 "links":{"official_page":"https://www.dxengineering.com/parts/dmn-mx2000","scope":"dealer","verified":True},
 "data_notes":"Dimensions found only for the MX-2000N (86 × 25 × 64 mm, one listing); not copied."})

N.append({"id":"diamond-cp-vu8","brand":"Diamond","model":"CP-VU8","type":"antenna","category":"ANT-HF-VERT","segment":"amateur","status":"discontinued",
 "bands":["80m","40m","20m","15m","10m","6m","2m","70cm"],"max_input_power_w":200,"tx_power_text":"200W SSB / 50W CW (HF, 6m); 150W FM (2m, 70cm)",
 "antenna_connectors":[{"port":"FEED","type":"SO-239","bands":["80m","40m","20m","15m","10m","6m","2m","70cm"],"mating_plug":"PL-259"}],
 "ports":[P("feed","FEED","uhf-f","rf","bottom",True,S_CP+" ('M-J' in Diamond's notation = SO-239)",
   bands=["80m","40m","20m","15m","10m","6m","2m","70cm"])],
 "rf":{"bands":["80m","40m","20m","15m","10m","6m","2m","70cm"],
   "range_mhz":[[3.5,3.575],[7.0,7.1],[14.0,14.35],[21.0,21.45],[28.0,29.7],[50,54],[144,148],[430,450]],
   "max_w":200,"max_w_cw":50,"max_w_fm":150,"gain_dbi":{"2m":2.15,"70cm":5.5},"impedance_ohm":50,"verified":True,"src":S_CP,
   "notes":"Shortened vertical: narrow bandwidth on 80/40 m; Diamond says a tuner is needed. HF gain not given. 5 lower radials about 1.5 m; no extra radials needed. Mount at least 1.5 m above ground.",
   "verify":"Band-edge ranges come from the station catalog's reading of Diamond's sheet; recheck 80 m and 40 m bandwidth."},
 "look":{"height_m":2.7,"weight_g":2400,"verified":True,"src":S_CP,"layout":{"template":"antenna-vertical","color":"white","verified":False,"src":APPROX}},
 "links":{"official_page":"https://diamond-ant.co.jp/","scope":"brand","verified":False,"datasheet":"https://diamond-ant.co.jp/pdf/cp/cpvu8.pdf","datasheet_verified":False}})

def meter(id, model, rng, conn, dims, wt, src, extra):
    return {"id":id,"brand":"Surecom","model":model,"type":"meter","category":"MTR-SWR","segment":"amateur","status":"active",
     "ports":[P(x,x.upper(),conn,"rf","top",model=="SW-102",src,range_mhz=[rng],verify="N and SO-239 versions exist; check which one you have.") for x in ("tx","ant")]+[
              P("usb","5V","usb-micro","dc","side",True,src+" (charging and power)")],
     "rf":{"range_mhz":[rng],"max_w":120,"impedance_ohm":50,**extra,"verified":True,"src":src},
     "power_in":{"v_nom":5,"tol_text":"5 V via micro-USB, or internal 14500 Li-ion 3.7 V 900 mAh","battery":{"model":"14500 Li-ion 900 mAh","cells":1,"v_nom":3.7},
       "verified":model=="SW-102","src":src},
     "look":{"dims_mm":dims,**({"weight_g":wt} if wt else {}),"verified":True,"src":src,"layout":{"template":"meter-box","color":"black","display":{"kind":"lcd-mono","rect":[0.12,0.12,0.76,0.6]},"verified":False,"src":APPROX}}}
N.append(meter("surecom-sw-102","SW-102",[125,525],"n-f",[70,75,35],None,S_SW,
   {"insertion_loss_db":{"vhf":0.15,"uhf":0.25},"notes":"Analog FM only; readings are not meant for DMR bursts."}))
N[-1]["data_notes"]="Sold as SW-102 (N sockets) and with SO-239 sockets; the station catalog uses SO-239."
N.append(meter("surecom-sw-102hf","SW-102HF",[1.5,70],"uhf-f",[76,77,35],220,S_SWHF,
   {"notes":"Only retailer data found; no Surecom sheet. Kit includes SO-239/SO-239 and SO-239/BNC adapters."}))
N[-1]["data_confidence"]="partial"

N.append({"id":"vertex-standard-vx-2000v","brand":"Vertex Standard","model":"VX-2000V","type":"transceiver","category":"TRX-VUS-MOBILE","segment":"professional",
 "form_factor":"mobile","status":"discontinued","bands":["2m"],"modes":["FM"],"digital_modes":[],"tx_power_max_w":25,"tx_power_text":"25W / 5W",
 "memory_channels":40,"antenna_connectors":[{"port":"ANT","type":"SO-239","bands":["2m"],"mating_plug":"PL-259"}],
 "wires_x":"none","aprs":{"supported":False},"kiss_tnc":{"supported":False},"chirp":{"supported":False},"hamlib":{"supported":False,"verified_release":"4.7.1"},
 "ports":[
  P("ant","ANT","uhf-f","rf","rear",False,"Station catalog",range_mhz=[[134,160]],verify="Connector type not confirmed from Vertex."),
  P("dc","DC","dc-oem","dc","rear",True,S_VX,verify="Plug type not confirmed."),
  P("mic","MIC","rj45","aud","front",False,"none",verify="Connector type not confirmed.")],
 "tx_power":[{"bands":["2m"],"w_max":25,"levels":[25,5],"cond":"high/low, programmable","verified":True,"src":S_VX}],
 "power_in":{"v_min":10.8,"v_max":15.6,"tol_text":"10.8-15.6 V DC, negative ground (another listing: 11.8-15.6 V)","tx_a_max":6.5,"rx_a":0.2,"standby_a":0.25,
   "verified":True,"src":S_VX,"estimates":{"v_nom":13.6,"note":"Nominal not stated in the sources read; 13.6 V is the usual Vertex nominal."}},
 "look":{"dims_mm":[160,40,105],"weight_g":850,"verified":False,"src":"Radiomuseum listing (may be chassis only)",
   "layout":{"template":"mobile-flat","color":"black","display":{"kind":"lcd-alnum","rect":[0.3,0.2,0.4,0.4]},"verified":False,"src":APPROX}},
 "data_confidence":"partial",
 "data_notes":"A version 134-160 MHz, C version 148-174 MHz. 4 or 40 channels, 25/12.5 kHz spacing. Programmed with Vertex software."})

N.append({"id":"digirig-mobile","brand":"Digirig","model":"Digirig Mobile","type":"interface","category":"IFC-AUDIO-CAT","segment":"amateur","status":"active",
 "ports":[
  P("usb","USB-C","usb-c","usb","side",True,S_DG+" (computer side; cable must carry data)"),
  P("audio","AUDIO","jack35","aud","side",True,S_DG+" (TRRS: audio and PTT)"),
  P("cat","CAT","jack35","cat","side",True,S_DG+" (TRRS: serial CAT, 3.3 V logic by default)")],
 "specs":{"codec":"CM108-family USB audio","serial":"CP2102 USB-UART","cat_levels":"Logic level (default), RS-232, CI-V, TX-500 via jumpers","ptt":"CM108 GPIO, RTS/DTR or VOX"},
 "power_in":{"v_nom":5,"tol_text":"USB bus powered","verified":True,"src":S_DG},
 "look":{"dims_mm":[38,25,25],"weight_g":45,"verified":True,"src":S_DG+" (1.5 × 1 × 1 in, 0.1 lb)","layout":{"template":"modem-small","color":"black","verified":False,"src":APPROX}},
 "links":{"official_page":"https://digirig.net/product/digirig-mobile/","scope":"product","verified":True},
 "data_notes":"Radio-specific cables sold separately. For the FT-891 the DR-891 kit pairs a mini-DIN-6 audio/PTT cable with a USB-B pass-through to the radio's own USB (CAT)."})

def cable(id, brand, model, cat, kind, ends, src, verified=True, **kw):
    return {"id":id,"brand":brand,"model":model,"type":"cable","category":cat,"segment":"amateur","status":"active",
            "cable":{"kind":kind,"ends":ends,**kw,"verified":verified,"src":src}}
S_COAX = "Typical loss tables (Raveon coax table, VK5BAR/OARC lists); converted to dB/100 m"
N += [
 cable("times-lmr-400","Times Microwave","LMR-400","CBL-COAX","coax",[],"Vendor metric chart via Raveon / Times data",od_mm=10.3,
       loss_db_100m=[[10,1.2],[30,2.2],[50,2.9],[150,4.8],[450,8.6]],notes="Ends are fitted per cut; typical PL-259 or N."),
 cable("generic-rg-213","Generic","RG-213/U","CBL-COAX","coax",[],S_COAX,od_mm=10.3,
       loss_db_100m=[[10,1.8],[30,3.3],[50,4.5],[145,8.0],[435,16.0]]),
 cable("generic-rg-58","Generic","RG-58C/U","CBL-COAX","coax",[],S_COAX,od_mm=5.0,
       loss_db_100m=[[10,5.0],[30,9.5],[50,12.5],[145,21.5],[435,45.0]]),
 cable("icom-ah705-coax","Icom","AH-705 coax (supplied)","CBL-COAX","coax",["bnc-m","bnc-m"],S_AH,len_m=2),
 cable("icom-opc-2475","Icom","OPC-2475","CBL-COAX","coax",["bnc-m","bnc-m"],"Station catalog (Icom option)",verified=False,len_m=5,
       verify="Check part number and ends against Icom."),
 cable("icom-ah705-ctl","Icom","AH-705 control cable (supplied)","CBL-CTL","control",["ctl-tuner-m","jack35-m"],S_AH,len_m=2),
 cable("icom-opc-2474","Icom","OPC-2474","CBL-CTL","control",["ctl-tuner-m","jack35-m"],"Station catalog (Icom option, longest control cable)",verified=False,len_m=5,
       verify="Check part number against Icom."),
 cable("digirig-dr-891-audio","Digirig","DR-891 mini-DIN-6 audio/PTT cable","CBL-CTL","audio",["jack35-m","mdin6-m"],S_DG),
 cable("digirig-dr-891-usb","Digirig","DR-891 USB-B pass-through cable","CBL-CTL","usb",["usb-c-m","usb-b-m"],S_DG,
       verify="Digirig-side plug of the USB-B cable not confirmed."),
]
for r in N[-9:]:
    if r['cable'].get('verify'): r['cable']['verify'] = r['cable'].pop('verify')

S_ADP = "Connector standards (IEC 61169 family; MIL-STD-348 for UHF)"
ADP = [("pl259-bnc-f","PL-259 → BNC female","uhf-m","bnc-f"),("so239-bnc-m","SO-239 → BNC male","uhf-f","bnc-m"),
       ("so239-so239","SO-239 barrel (PL-258)","uhf-f","uhf-f"),("pl259-pl259","PL-259 double male","uhf-m","uhf-m"),
       ("n-m-so239","N male → SO-239","n-m","uhf-f"),("n-f-pl259","N female → PL-259","n-f","uhf-m"),
       ("bnc-f-bnc-f","BNC barrel","bnc-f","bnc-f"),("sma-f-bnc-f","SMA female → BNC female (Baofeng type)","sma-f","bnc-f"),
       ("sma-m-bnc-f","SMA male → BNC female (Yaesu/Icom/Kenwood HT)","sma-m","bnc-f")]
for code, name, a, b in ADP:
    N.append({"id":"adapter-"+code,"brand":"Generic","model":name,"type":"adapter","category":"ADP-RF","segment":"amateur","status":"active",
              "cable":{"kind":"adapter","ends":[a,b],"verified":True,"src":S_ADP},
              "notes":"Each adapter adds a small loss and a weak point outdoors; prefer the right cable end."})

# FT-891 port updates confirmed by Digirig DR-891 docs
for r in D:
    if r['id'] == 'yaesu-ft-891':
        for p in r['ports']:
            if p['id'] == 'usb':
                p.update(conn='usb-b', verified=True, src=S_DG+" ('USB-B cable ... pass-through to the USB-to-serial bridge inside FT-891')"); p.pop('verify', None)
            if p['id'] == 'data':
                p.update(conn='mdin6', verified=True, src=S_DG+" ('Mini-DIN-6 audio/PTT cable')"); p.pop('verify', None)

ids = {r['id'] for r in D}
D += [r for r in N if r['id'] not in ids]
cat = {c['code']: c['order'] for c in T['categories']}
D.sort(key=lambda r: (cat[r['category']], r['brand'].lower(), r['model'].lower()))
codes = {c['code'] for c in T['connectors']['items']}
auto = []
for c in list(T['connectors']['items']):
    if c['mates'] not in codes:
        m = dict(c, code=c['mates'], gender='male' if c['gender']=='female' else 'female', mates=c['code'],
                 en=c['en'].replace('socket','plug').replace('Socket','Plug').replace('connector','plug'),
                 tr=c['tr'].replace('soketi','fişi').replace('soket','fiş'))
        T['connectors']['items'].append(m); codes.add(m['code']); auto.append(m['code'])
print('auto mates:', auto)
for r in D:
    for p in r.get('ports', []): assert p['conn'] in codes and p['sig'] in T['signals'], (r['id'], p)
    for e in r.get('cable', {}).get('ends', []): assert e in codes, (r['id'], e)
assert ': null' not in json.dumps(D)
json.dump(D, open(out + '/ShackVault.json', 'w'), ensure_ascii=False, indent=2)
json.dump(T, open(out + '/ShackVault.taxonomy.json', 'w'), ensure_ascii=False, indent=2)
print(len(D), len(N))
