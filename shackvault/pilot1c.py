import json, sys
out = sys.argv[1]
D = json.load(open(out + '/ShackVault.json')); T = json.load(open(out + '/ShackVault.taxonomy.json'))

# taxonomy additions needed by the pilots
add = [
 {"code":"dc-oem","family":"DC (maker-specific)","gender":"female","mates":"dc-oem-m","en":"Maker-specific DC socket (use the supplied cable)","tr":"Üreticiye özel DC soket (kutudan çıkan kablo)","shape":"square-2","signal":"dc"},
 {"code":"dc-oem-m","family":"DC (maker-specific)","gender":"male","mates":"dc-oem","en":"Maker-specific DC plug","tr":"Üreticiye özel DC fiş","shape":"square-2","signal":"dc"},
 {"code":"moto-acc16","family":"Motorola accessory","gender":"female","mates":"moto-acc16-m","en":"Motorola 16-pin rear accessory connector","tr":"Motorola 16 pinli arka aksesuar soketi","shape":"trapezoid","signal":"aud"},
 {"code":"wlan","family":"Wireless","gender":"genderless","mates":"wlan","en":"Wi-Fi (wireless)","tr":"Wi-Fi (kablosuz)","shape":"wave","signal":"net"},
 {"code":"bt","family":"Wireless","gender":"genderless","mates":"bt","en":"Bluetooth (wireless)","tr":"Bluetooth (kablosuz)","shape":"wave","signal":"aud"}]
have = {c['code'] for c in T['connectors']['items']}
T['connectors']['items'] += [c for c in add if c['code'] not in have]
T['signals']['key'] = {"en": "Morse key / keyer", "tr": "Mors anahtarı / keyer"}
T['schema_2_1']['ports'] = T['schema_2_1']['ports'].replace('face (front|rear|top|side)', 'face (front|rear|top|bottom|left|right|internal = wireless, no socket)')
T['schema_2_1']['look'] = "Drawing data. {dims_mm [w,h,d], weight_g, verified, src, layout {template, color, display {kind, size_in, rect [x,y,w,h] 0-1 of the front}, knobs [{role, pos [x,y], d}], keys, speaker, verified, src}}. dims/weight come from spec sheets; layout is drawn from manufacturer images and is approximate unless verified."

S_ICOM = "Icom IC-705 Basic Manual (specifications; side panels p.18; connector information p.87) / Icom America product page"
S_ICOMCUR = "Icom America IC-705 specifications (current drain table)"
S_YA = "Yaesu FT-891 specifications (Yaesu UK / dealer listings of the maker's spec) and FT-891 Operating Manual"
S_MOTO = "Motorola GM660 Specification Sheet GM660-RE(09/06)"
APPROX = "approximate, drawn from the manufacturer's product image"
def P(id, label, conn, sig, face, verified, src, **kw):
    p = {"id": id, "label": label, "conn": conn, "sig": sig, "face": face}
    p.update({k: v for k, v in kw.items() if k not in ('verify',)})
    p["verified"] = verified; p["src"] = src
    if kw.get('verify'): p["verify"] = kw['verify']
    return p

pilots = {
 'icom-ic-705': {
  "ports": [
   P("ant","ANT","bnc-f","rf","left",True,S_ICOM,bands=["HF","6m","2m","70cm"]),
   P("sp","SP","jack35","aud","left",True,S_ICOM),
   P("mic","MIC","jack25","aud","left",True,S_ICOM),
   P("send","SEND/ALC","jack35","ctl","right",False,S_ICOM,verify="Plug size not confirmed in the sources read."),
   P("tuner","TUNER","jack35","ctl","right",True,S_ICOM+" ('3.5 mm stereo plug')"),
   P("key","KEY","jack35","key","right",True,S_ICOM+" ('3.5 mm stereo plug')"),
   P("usb","USB","usb-micro","usb","right",True,S_ICOM),
   P("dc","DC 13.8V","dc-oem","dc","right",True,S_ICOM+" ('accepts 13.8 V DC through the supplied DC power cable')"),
   P("wlan","WLAN","wlan","net","internal",True,"Icom (built-in wireless LAN)"),
   P("bt","Bluetooth","bt","aud","internal",True,"Icom (built-in Bluetooth)")],
  "power_in": {"v_nom":13.8,"v_min":11.73,"v_max":15.87,"tol_text":"13.8 V DC ±15% (external supply)","tx_a_max":3,"rx_a":0.5,
   "battery":{"model":"BP-272","v_nom":7.4,"w_out":5},"verified":True,"src":S_ICOMCUR,
   "notes":"TX 'less than 3 A' at 10 W; RX 0.5 A typical at 13.8 V (an older Icom sheet gives 320 mA). On BP-272 (7.4 V): TX < 2.5 A at 5 W."},
  "look": {"dims_mm":[200,83.5,82],"weight_g":1100,"verified":True,"src":"Icom specifications (projections not included; weight with BP-272)",
   "layout":{"template":"portable-box","color":"black","display":{"kind":"tft-touch","size_in":4.3,"rect":[0.2,0.14,0.5,0.66]},
    "knobs":[{"role":"main","pos":[0.85,0.56],"d":0.32},{"role":"af-rf","pos":[0.09,0.3],"d":0.12}],"verified":False,"src":APPROX}}},
 'yaesu-ft-891': {
  "ports": [
   P("ant","ANT","uhf-f","rf","rear",True,"ShackVault 2.0 + "+S_YA,bands=["HF","6m"]),
   P("dc","DC IN 13.8V","dc-oem","dc","rear",True,S_YA+" ('at least 25 A @ 13.8 VDC'; 25 A blade fuse)",verify="Exact plug type not confirmed; the supplied cable is used."),
   P("ext-sp","EXT SPKR","jack35","aud","rear",True,S_YA+" ('3.5-mm, 2-pin jack')"),
   P("key","KEY","jack35","key","rear",False,S_YA+" (rear-panel KEY jack)",verify="Plug size not confirmed."),
   P("usb","USB","usb-b","usb","rear",False,"FT-891 CAT Reference (rear-panel USB, UART bridge)",verify="USB socket type not confirmed."),
   P("data","DATA","mdin6","aud","rear",False,"Digirig DR-891 cable fits this jack (station catalog)",verify="Pin count not confirmed from Yaesu."),
   P("tuner","TUNER","mdin8","ctl","rear",False,"ShackVault 2.0 accessory_socket ('Mini-DIN 8-pin')",verify="Which jack is the 8-pin mini-DIN not confirmed."),
   P("mic","MIC","rj45","aud","front",False,"ShackVault 2.0 accessory_socket ('RJ45')",verify="Not confirmed from Yaesu.")],
  "power_in": {"v_nom":13.8,"v_min":11.73,"v_max":15.87,"tol_text":"13.8 V DC ±15%, negative ground","tx_a_max":23,"rx_a":2.0,
   "verified":True,"src":S_YA,"notes":"RX 2.0 A is the maker's figure with signal present; owners report 0.9-1.1 A in practice. Requires a 25 A fuse."},
  "look": {"dims_mm":[155,52,218],"weight_g":1900,"verified":True,"src":S_YA,
   "layout":{"template":"mobile-flat","color":"black","display":{"kind":"lcd-mono","rect":[0.26,0.18,0.42,0.5]},
    "knobs":[{"role":"main","pos":[0.83,0.5],"d":0.5},{"role":"af-rf","pos":[0.1,0.42],"d":0.22}],"verified":False,"src":APPROX}}}}

gm = {
 "id":"motorola-gm660","brand":"Motorola","model":"GM660","type":"transceiver","category":"TRX-VUS-MOBILE","segment":"professional",
 "form_factor":"mobile","status":"discontinued","bands":["70cm"],"modes":["FM"],"digital_modes":[],
 "tx_power_max_w":25,"tx_power_text":"1-25W","accessory_socket":"Front microphone socket / 16-pin rear accessory connector",
 "antenna_connectors":[{"port":"ANT","type":"BNC","bands":["70cm"],"mating_plug":"BNC-Male"}],
 "wires_x":"none","aprs":{"supported":False},"kiss_tnc":{"supported":False},"chirp":{"supported":False},
 "hamlib":{"supported":False,"verified_release":"4.7.1"},
 "ports":[
  P("ant","ANT","bnc-f","rf","rear",True,"Owner's radio (station cable UHF female / BNC male) + OARC wiki GM350 (same family, rear BNC)",bands=["70cm"]),
  P("dc","DC","dc-oem","dc","rear",True,S_MOTO+" (battery power cable included)",verify="Plug type not confirmed."),
  P("acc","ACC","moto-acc16","aud","rear",False,"OARC wiki GM350 (16-pin accessory port, same family)",verify="Not confirmed for GM660 from Motorola."),
  P("mic","MIC","rj45","aud","front",False,"Spec sheet image (socket at lower left of the front panel)",verify="Connector type not confirmed.")],
 "tx_power":[{"bands":["70cm"],"w_max":25,"levels":[25,1],"cond":"adjustable 1-25 W","verified":True,"src":S_MOTO}],
 "power_in":{"v_nom":13.2,"v_min":10.8,"v_max":15.6,"tol_text":"13.2 Vdc (10.8-15.6 Vdc) negative vehicle ground","verified":True,"src":S_MOTO,
  "estimates":{"tx_a_max":8,"note":"No transmit current in the spec sheet; 8 A is an estimate for 25 W UHF. Replace with the label or service-manual figure."}},
 "look":{"dims_mm":[180,59,186],"weight_g":1450,"verified":True,"src":S_MOTO+" (L x W x H 186 x 180 x 59 mm, add 9 mm for the volume knob)",
  "layout":{"template":"mobile-flat","color":"black","display":{"kind":"lcd-alnum","rect":[0.22,0.12,0.5,0.34]},
   "knobs":[{"role":"volume","pos":[0.08,0.32],"d":0.13}],"keys":8,"speaker":"right","verified":False,"src":"spec sheet front-panel image, approximate"}},
 "links":{"official_page":"https://www.motorolasolutions.com/en_xu/products/two-way-radios-licensed/analog-business-radios/discontinued/gm660.html","scope":"product","verified":False,
  "datasheet":"https://s3-eu-west-1.amazonaws.com/radiotrade/Downloads/Brochures/Motorola/Spec-Sheets/GM660-Spec-Sheet.pdf","datasheet_verified":True},
 "features":{"ip_rating":"IP54","display":"alphanumeric LCD with menu keys"},"features_verified":["ip_rating"],
 "data_confidence":"partial",
 "data_notes":"UHF version 403-470 MHz (a VHF version covers 136-174 MHz). Professional MPT1327 trunking mobile; programmed with Motorola's own software, not CHIRP or Hamlib. Spec sheet conforms to EN 300 086 / EN 300 113. Release year not found."}

for r in D:
    if r['id'] in pilots:
        p = pilots[r['id']]; r['ports'] = p['ports']
        # keep key order: insert power_in/look before links
        new = {}
        for k, v in r.items():
            if k == 'links':
                new['power_in'] = p['power_in']; new['look'] = p['look']
            if k not in ('power_in', 'look'): new[k] = v
        r.clear(); r.update(new)
# insert GM660 in category/brand/model order
cat = {c['code']: c['order'] for c in T['categories']}
key = lambda r: (cat[r['category']], r['brand'].lower(), r['model'].lower())
D = [r for r in D if r['id'] != gm['id']] + [gm]
D.sort(key=key)
blob = json.dumps(D, ensure_ascii=False)
codes = {c['code'] for c in T['connectors']['items']}
for r in D:
    for p in r.get('ports', []): assert p['conn'] in codes, (r['id'], p)
    for p in r.get('ports', []): assert p['sig'] in T['signals'], (r['id'], p)
assert ': null' not in blob
json.dump(D, open(out + '/ShackVault.json', 'w'), ensure_ascii=False, indent=2)
json.dump(T, open(out + '/ShackVault.taxonomy.json', 'w'), ensure_ascii=False, indent=2)
print(len(D), [r['id'] for r in D].index('motorola-gm660'))
