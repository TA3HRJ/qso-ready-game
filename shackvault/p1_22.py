import json, sys
out = sys.argv[1]
D = json.load(open(out + '/ShackVault.json')); T = json.load(open(out + '/ShackVault.taxonomy.json'))
T['schema_version'] = '2.2'
T['signals']['ac'] = {'en': 'Mains AC', 'tr': 'Şebeke AC'}

# ---------- taxonomy: connectors ----------
NEWC = [
 ("dc-lead","Bare lead","male","dc-term","Bare lead (stripped wire end)","Çıplak uç (soyulmuş tel)","lead","dc"),
 ("dc-cig-f","Cigarette lighter","female","dc-cig-m","Cigarette-lighter socket","Çakmak soketi","round","dc"),
 ("dc-cig-m","Cigarette lighter","male","dc-cig-f","Cigarette-lighter plug","Çakmak fişi","round","dc"),
 ("banana-f","Banana","female","banana-m","Banana jack (4 mm)","Banana soket (4 mm)","round","dc"),
 ("banana-m","Banana","male","banana-f","Banana plug (4 mm)","Banana fiş (4 mm)","round","dc"),
 ("schuko-f","Schuko","female","schuko-m","Mains outlet (Schuko, CEE 7/3)","Şebeke prizi (Schuko, CEE 7/3)","round-2","ac"),
 ("schuko-m","Schuko","male","schuko-f","Mains plug (Schuko, CEE 7/4)","Şebeke fişi (Schuko, CEE 7/4)","round-2","ac"),
]
items = T['connectors']['items']; have = {c['code'] for c in items}
for c in NEWC:
    if c[0] not in have: items.append(dict(zip(("code","family","gender","mates","en","tr","shape","signal"), c)))
for c in items:
    if c['code'] == 'dc-term':   # a terminal takes a lead, not another terminal
        c['mates'] = 'dc-lead'; c['en'] = 'Screw / binding-post terminal (takes a bare lead)'; c['tr'] = 'Vidalı / bağlama terminali (çıplak uç takılır)'

# ---------- taxonomy: schema text ----------
T['schema_2_2'] = {
 "note": "Optional blocks and fields added in 2.2, on top of 2.1. Unknown values are omitted, never null.",
 "faces": "Port and control positions use the face they sit on. Face sizes come from look.dims_mm [w,h,d]: front and rear are w×h, left and right are d×h, top and bottom are w×d. pos [x,y] is 0-1 on that face as seen when looking straight at it; x=0 is the left edge (on a side face, x=0 is the edge nearest the front panel), y=0 is the top.",
 "ports": "New optional fields: pol ('+' or '-') for one pole of a split DC output; dir ('in' or 'out') where the direction is not obvious (power supply outputs are 'out'); a_max (A) the rating of that output; captive (true) when the port is a fixed cable ending in that plug (for example a mains cord).",
 "look.port_layout": "Object {verified, src, verify}: where the port positions (pos) came from. Positions are approximate unless verified.",
 "controls": "Array. Switches and keys a player operates. {id, label, kind (rocker|push|hold|rotary), action (power|tx|tune), face, pos [x,y], note, verified, src}.",
 "power_in.psu_min_a": "Smallest supply current the maker asks for (A).",
 "output": "Power supplies, extended: meter (none|analog-va|digital-va), protection [overcurrent|overvoltage|thermal|short] where documented.",
 "cable": "Extended: ends may list more than two plugs (a split lead). legs [{end, pol, color}] marks the polarity of DC ends by their index in ends. mm2 is the conductor cross-section (DC). fuse_a is an inline fuse rating (A)."
}

# ---------- helpers ----------
def rec(i): return next(r for r in D if r['id'] == i)
def setpos(rid, pos, src, verify, ctl=None):
    r = rec(rid)
    for p in r['ports']:
        if p['id'] in pos: p['pos'] = pos[p['id']]
    r.setdefault('look', {})['port_layout'] = {"verified": False, "src": src, "verify": verify}
    if ctl: r['controls'] = ctl
def P(id, label, conn, sig, face, verified, src, **kw):
    return {"id": id, "label": label, "conn": conn, "sig": sig, "face": face, **kw, "verified": verified, "src": src}

S705 = "Icom IC-705 Basic Manual, panel description (side panels), read through search excerpts"
S891 = "Yaesu FT-891 Operating Manual, rear panel section, read through search excerpts"
APX = "Side and order from the manual text; positions on the face are drawn approximately."

# ---------- IC-705 ----------
r = rec('icom-ic-705')
if not any(p['id'] == 'gnd' for p in r['ports']):
    r['ports'].append(P('gnd','GND','gnd-post','dc','left',False,S705,verify="Listed on the left panel in one excerpt only."))
setpos('icom-ic-705',
 {'ant':[0.5,0.18],'sp':[0.3,0.5],'mic':[0.3,0.72],'gnd':[0.75,0.82],'send':[0.3,0.22],'tuner':[0.7,0.22],'key':[0.3,0.5],'usb':[0.7,0.5],'dc':[0.5,0.8]},
 S705, APX+" Check against the side-panel figure.",
 [{"id":"power","label":"POWER","kind":"push","action":"power","face":"front","pos":[0.09,0.12],"note":"Push to switch on.","verified":False,"src":"approximate, drawn from the manufacturer's product image"}])
r['power_in']['psu_min_a'] = 5
r['power_in']['src'] += "; IC-705 Basic Manual p. 87 (external supply: 13.8 V DC, at least 5 A; never reverse polarity)"

# ---------- FT-891 ----------
r = rec('yaesu-ft-891')
for p in r['ports']:
    if p['id'] == 'tuner': p['label'] = 'TUN/LIN'
if not any(p['id'] == 'gnd' for p in r['ports']):
    r['ports'].append(P('gnd','GND','gnd-post','dc','rear',True,S891))
setpos('yaesu-ft-891',
 {'gnd':[0.05,0.75],'ant':[0.14,0.4],'usb':[0.3,0.45],'key':[0.42,0.3],'ext-sp':[0.42,0.7],'data':[0.53,0.3],'tuner':[0.53,0.7],'dc':[0.8,0.5],'mic':[0.07,0.72]},
 S891, APX+" The rear fan and fins (layout.rear_fins) are kept clear.",
 [{"id":"power","label":"POWER","kind":"hold","action":"power","face":"front","pos":[0.05,0.18],"verified":False,"src":"approximate, drawn from the manufacturer's product image"}])
r['power_in']['psu_min_a'] = 25
r['power_in']['src'] += "; FT-891 Operating Manual (DC source 13.8 V ±15%, at least 25 A; red lead to +)"

# ---------- GM660, VX-2000V, AH-705 (rear, approximate) ----------
SAPX = "approximate, drawn from the manufacturer's product image"
setpos('motorola-gm660', {'ant':[0.12,0.5],'acc':[0.33,0.5],'dc':[0.5,0.6],'mic':[0.08,0.8]}, SAPX, "Not checked against a Motorola rear-panel figure.")
setpos('vertex-standard-vx-2000v', {'ant':[0.2,0.5],'dc':[0.75,0.5],'mic':[0.08,0.75]}, SAPX, "Not checked against a Vertex rear-panel figure.")
setpos('icom-ah-705', {'trx':[0.15,0.5],'ctl':[0.33,0.5],'dc':[0.5,0.5],'ant':[0.72,0.5],'wire':[0.9,0.35]}, SAPX, "Not checked against the AH-705 manual figure.")

# ---------- power supplies: outputs from the 2.0 accessory_socket text ----------
SACC = "v2.0 accessory_socket text"
PSU = {
 'alinco-dm-330mv': [P('out-main','Rear main terminal','dc-term','dc','rear',False,SACC,dir='out',a_max=32),
                     P('out-term','Terminal block','dc-term','dc','front',False,SACC,dir='out',a_max=5),
                     P('out-cig','Cigarette-lighter socket','dc-cig-f','dc','front',False,SACC,dir='out',a_max=10)],
 'diamond-gzv4000': [P('out-main','Rear high-current terminal','dc-term','dc','rear',False,SACC,dir='out',a_max=40),
                     P('out-ban','Banana jacks','banana-f','dc','front',False,SACC,dir='out',a_max=6)],
 'samlex-sec-1235m': [P('out-main','Rear terminal block','dc-term','dc','rear',False,SACC,dir='out',a_max=30)],
 'astron-rs-35m': [P('out-main','Binding posts','dc-term','dc','rear',False,SACC,dir='out',a_max=25,verify="Front or rear not confirmed.")],
}
for i, ports in PSU.items():
    r = rec(i); r['ports'] = ports
    if i in ('samlex-sec-1235m','astron-rs-35m'): r['output']['meter'] = 'analog-va'

# generic desk supplies used by the game (type records, not a product)
SG = "Game type record: a typical desk supply layout, not a specific product"
def gpsu(a):
    return {"id":f"generic-psu-13v8-{a}a","brand":"Generic","model":f"Desk power supply 13.8 V {a} A","type":"power_supply","category":"PSU-SWITCHING",
     "segment":"amateur","status":"active","bands":[],
     "output":{"v_nom":13.8,"a_cont":a,"a_peak":a+2,"meter":"digital-va","protection":["overcurrent","short"],"verified":False,"src":SG},
     "ports":[P('pos','+','dc-term','dc','front',False,SG,pol='+',dir='out',a_max=a,pos=[0.66,0.35]),
              P('neg','−','dc-term','dc','front',False,SG,pol='-',dir='out',a_max=a,pos=[0.8,0.35]),
              P('pp1','Powerpole 1','dc-pp','dc','front',False,SG,dir='out',a_max=min(a,15),pos=[0.66,0.75]),
              P('pp2','Powerpole 2','dc-pp','dc','front',False,SG,dir='out',a_max=min(a,15),pos=[0.8,0.75]),
              P('ac','Mains cord','schuko-m','ac','rear',False,SG,dir='in',captive=True,pos=[0.85,0.5])],
     "controls":[{"id":"power","label":"POWER","kind":"rocker","action":"power","face":"front","pos":[0.07,0.5],"verified":False,"src":SG}],
     "look":{"dims_mm":[220,90,230] if a<=10 else [250,100,250],"verified":False,"src":SG,
             "layout":{"template":"psu-desk","color":"grey","display":{"kind":"lcd-seg","rect":[0.17,0.2,0.32,0.6]},"verified":False,"src":SG},
             "port_layout":{"verified":False,"src":SG}}}
NEW = [gpsu(10), gpsu(25)]

# ---------- cables ----------
def cable(id, brand, model, kind, ends, src, verified, **kw):
    return {"id":id,"brand":brand,"model":model,"type":"cable","category":"CBL-DC","segment":"amateur","status":"active",
            "cable":{"kind":kind,"ends":ends,**kw,"verified":verified,"src":src}}
RED, BLK = {"pol":"+","color":"red"}, {"pol":"-","color":"black"}
NEW += [
 cable("icom-opc-2421","Icom","OPC-2421 DC power cable (supplied with IC-705)","dc",["dc-oem-m","dc-lead","dc-lead"],
       "Retailer product pages (WiMo, Moonraker): 1.5 m, L plug, open other end, 4 A fuses; IC-705 Basic Manual p. 87 (fuse holder, polarity)",False,
       legs=[dict(end=1,**RED),dict(end=2,**BLK)],len_m=1.5,fuse_a=4,verify="Length and fuse rating from retailers, not from Icom."),
 cable("yaesu-ft-891-dc","Yaesu","FT-891 DC power cable (supplied)","dc",["dc-oem-m","dc-lead","dc-lead"],
       "FT-891 Operating Manual (red lead to the + terminal)",True,legs=[dict(end=1,**RED),dict(end=2,**BLK)],
       verify="Part number, length and fuse rating not found yet."),
]
for mm2 in (0.75, 2.5, 6):
    NEW.append(cable(f"generic-dc-pp-{str(mm2).replace('.','')}","Generic",f"DC cable Powerpole–Powerpole {str(mm2).replace('.',',')} mm²","dc",["dc-pp","dc-pp"],
                     "Game type record: red/black twin lead with Anderson Powerpole on both ends",False,legs=[dict(end=0,**RED),dict(end=0,**BLK)] if False else [],mm2=mm2))
for r in NEW:
    if r['type']=='cable' and not r['cable'].get('legs'): r['cable'].pop('legs', None)

ids = {r['id'] for r in D}
D += [r for r in NEW if r['id'] not in ids]
cat = {c['code']: c['order'] for c in T['categories']}
D.sort(key=lambda r: (cat[r['category']], r['brand'].lower(), r['model'].lower()))

# ---------- checks ----------
codes = {c['code']: c for c in items}
for c in items: assert c['mates'] in codes and codes[c['mates']]['mates'] == c['code'] or c['gender']=='genderless', c['code']
for r in D:
    for p in r.get('ports', []):
        assert p['conn'] in codes and p['sig'] in T['signals'], (r['id'], p)
        if 'pos' in p: assert p['face'] in ('front','rear','left','right','top','bottom') and all(0<=v<=1 for v in p['pos']), (r['id'], p['id'])
    for k in r.get('controls', []): assert all(0<=v<=1 for v in k['pos'])
    for e in r.get('cable', {}).get('ends', []): assert e in codes, (r['id'], e)
assert ': null' not in json.dumps(D)
json.dump(D, open(out + '/ShackVault.json', 'w'), ensure_ascii=False, indent=2)
json.dump(T, open(out + '/ShackVault.taxonomy.json', 'w'), ensure_ascii=False, indent=2)
print(len(D), 'records;', len(NEW), 'new;', sum(1 for r in D for p in r.get('ports',[]) if 'pos' in p), 'ports with pos')
