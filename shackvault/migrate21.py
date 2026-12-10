import json, re, copy, sys
src, tax_src, out = sys.argv[1], sys.argv[2], sys.argv[3]
D = json.load(open(src)); T = json.load(open(tax_src))
LOG = []

# ---------- 1a: taxonomy v2.1 ----------
T['schema_version'] = '2.1'
T['types'] += [
 {"order":6,"code":"tuner","en":"Antenna Tuner","tr":"Anten Tuner'ı"},
 {"order":7,"code":"meter","en":"SWR / Power Meter","tr":"SWR / Güç Metresi"},
 {"order":8,"code":"multiplexer","en":"Diplexer / Triplexer","tr":"Diplexer / Triplexer"},
 {"order":9,"code":"interface","en":"Radio Interface (audio / CAT)","tr":"Telsiz Arayüzü (ses / CAT)"},
 {"order":10,"code":"amplifier","en":"RF Amplifier","tr":"RF Amplifikatör"},
 {"order":11,"code":"switch","en":"Coax Switch","tr":"Koaksiyel Anahtar"},
 {"order":12,"code":"cable","en":"Cable","tr":"Kablo"},
 {"order":13,"code":"adapter","en":"Adapter","tr":"Adaptör"}]
T['categories'] += [
 {"order":18,"code":"TUN-AUTO-EXT","type":"tuner","en":"External Automatic Tuner","tr":"Harici Otomatik Tuner"},
 {"order":19,"code":"TUN-MANUAL","type":"tuner","en":"Manual Tuner","tr":"Manuel Tuner"},
 {"order":20,"code":"MTR-SWR","type":"meter","en":"SWR / Power Meter","tr":"SWR / Güç Metresi"},
 {"order":21,"code":"MUX-DIPLEXER","type":"multiplexer","en":"Diplexer","tr":"Diplexer"},
 {"order":22,"code":"MUX-TRIPLEXER","type":"multiplexer","en":"Triplexer","tr":"Triplexer"},
 {"order":23,"code":"IFC-AUDIO-CAT","type":"interface","en":"Audio / CAT Interface","tr":"Ses / CAT Arayüzü"},
 {"order":24,"code":"AMP-HF","type":"amplifier","en":"HF Amplifier","tr":"HF Amplifikatör"},
 {"order":25,"code":"AMP-VUS","type":"amplifier","en":"VHF/UHF Amplifier","tr":"VHF/UHF Amplifikatör"},
 {"order":26,"code":"SW-COAX","type":"switch","en":"Coax Antenna Switch","tr":"Koaksiyel Anten Anahtarı"},
 {"order":27,"code":"CBL-COAX","type":"cable","en":"Coaxial Cable","tr":"Koaksiyel Kablo"},
 {"order":28,"code":"CBL-DC","type":"cable","en":"DC Power Cable","tr":"DC Güç Kablosu"},
 {"order":29,"code":"CBL-CTL","type":"cable","en":"Control / Data Cable","tr":"Kontrol / Veri Kablosu"},
 {"order":30,"code":"ADP-RF","type":"adapter","en":"RF Adapter","tr":"RF Adaptör"}]
C = lambda code,fam,g,mate,en,tr,shape,sig: {"code":code,"family":fam,"gender":g,"mates":mate,"en":en,"tr":tr,"shape":shape,"signal":sig}
T['connectors'] = {
 "note":"Gender follows the centre contact: male = pin, female = socket. 'conn' in a record's ports is the connector ON THAT DEVICE; a cable or antenna that fits carries the 'mates' code.",
 "items":[
 C("uhf-f","UHF","female","uhf-m","SO-239 (UHF female)","SO-239 (UHF dişi)","hex","rf"),
 C("uhf-m","UHF","male","uhf-f","PL-259 (UHF male)","PL-259 (UHF erkek)","hex","rf"),
 C("bnc-f","BNC","female","bnc-m","BNC female","BNC dişi","bayonet","rf"),
 C("bnc-m","BNC","male","bnc-f","BNC male","BNC erkek","bayonet","rf"),
 C("n-f","N","female","n-m","N female","N dişi","threaded-slim","rf"),
 C("n-m","N","male","n-f","N male","N erkek","threaded-slim","rf"),
 C("sma-f","SMA","female","sma-m","SMA female","SMA dişi","sma","rf"),
 C("sma-m","SMA","male","sma-f","SMA male","SMA erkek","sma","rf"),
 C("moto-sma-m","Motorola SMA","male","moto-sma-f","Motorola SMA male (pin in centre)","Motorola SMA erkek (ortada pin)","sma","rf"),
 C("moto-sma-f","Motorola SMA","female","moto-sma-m","Motorola SMA female","Motorola SMA dişi","sma","rf"),
 C("moto-mx-m","Motorola MX","male","moto-mx-f","Motorola MX threaded (radio side)","Motorola MX dişli (telsiz tarafı)","threaded-slim","rf"),
 C("moto-mx-f","Motorola MX","female","moto-mx-m","Motorola MX female","Motorola MX dişi","threaded-slim","rf"),
 C("rca-f","RCA","female","rca-m","RCA female","RCA dişi","round","rf"),
 C("rca-m","RCA","male","rca-f","RCA male","RCA erkek","round","rf"),
 C("dc-pp","Powerpole","genderless","dc-pp","Anderson Powerpole","Anderson Powerpole","square-2","dc"),
 C("dc-2pin","DC 2-pin","female","dc-2pin-m","2-pin DC socket (radio side)","2 pinli DC soket (telsiz tarafı)","square-2","dc"),
 C("dc-2pin-m","DC 2-pin","male","dc-2pin","2-pin DC plug","2 pinli DC fiş","square-2","dc"),
 C("dc-4pin","DC 4-pin","female","dc-4pin-m","4-pin DC socket (radio side)","4 pinli DC soket (telsiz tarafı)","square-4","dc"),
 C("dc-4pin-m","DC 4-pin","male","dc-4pin","4-pin DC plug","4 pinli DC fiş","square-4","dc"),
 C("dc-barrel","DC barrel","female","dc-barrel-m","DC barrel socket","DC jak soket","round","dc"),
 C("dc-barrel-m","DC barrel","male","dc-barrel","DC barrel plug","DC jak fiş","round","dc"),
 C("dc-term","Terminal","genderless","dc-term","Screw / binding-post terminal","Vidalı / bağlama terminali","post","dc"),
 C("usb-b","USB","female","usb-b-m","USB-B socket","USB-B soket","rect","usb"),
 C("usb-c","USB","female","usb-c-m","USB-C socket","USB-C soket","rect","usb"),
 C("usb-micro","USB","female","usb-micro-m","Micro-USB socket","Micro-USB soket","rect","usb"),
 C("mdin6","Mini-DIN","female","mdin6-m","6-pin mini-DIN socket","6 pinli mini-DIN soket","round-pins","aud"),
 C("mdin8","Mini-DIN","female","mdin8-m","8-pin mini-DIN socket","8 pinli mini-DIN soket","round-pins","cat"),
 C("din13","DIN","female","din13-m","13-pin DIN socket","13 pinli DIN soket","round-pins","aud"),
 C("rj45","Modular","female","rj45-m","8-pin modular (RJ45) socket","8 pinli modüler (RJ45) soket","rect","aud"),
 C("db15","D-sub","female","db15-m","DB-15 socket","DB-15 soket","trapezoid","aud"),
 C("jack35","Jack","female","jack35-m","3.5 mm jack socket","3,5 mm jak soket","round","aud"),
 C("jack25","Jack","female","jack25-m","2.5 mm jack socket","2,5 mm jak soket","round","aud"),
 C("ctl-tuner","Tuner control","female","ctl-tuner-m","Tuner control socket","Tuner kontrol soketi","round-pins","ctl"),
 C("rj45-lan","Ethernet","female","rj45-lan-m","Ethernet (RJ45) socket","Ethernet (RJ45) soket","rect","net")]}
T['bands'] = {
 "note":"IARU Region 1 edges in MHz. National allocations differ; region notes mark bands that are not available everywhere. 'HF' is the 1.8-30 MHz group.",
 "items":[
 {"code":"160m","lo":1.81,"hi":2.0},{"code":"80m","lo":3.5,"hi":3.8},{"code":"60m","lo":5.3515,"hi":5.3665},
 {"code":"40m","lo":7.0,"hi":7.2},{"code":"30m","lo":10.1,"hi":10.15},{"code":"20m","lo":14.0,"hi":14.35},
 {"code":"17m","lo":18.068,"hi":18.168},{"code":"15m","lo":21.0,"hi":21.45},{"code":"12m","lo":24.89,"hi":24.99},
 {"code":"10m","lo":28.0,"hi":29.7},{"code":"HF","lo":1.8,"hi":30.0,"group":True},
 {"code":"6m","lo":50.0,"hi":52.0,"note":"Region 1 typical; some countries 50-54"},
 {"code":"4m","lo":70.0,"hi":70.5,"note":"Some European countries only"},
 {"code":"2m","lo":144.0,"hi":146.0},{"code":"1.25m","lo":222.0,"hi":225.0,"note":"Region 2 only"},
 {"code":"70cm","lo":430.0,"hi":440.0},{"code":"23cm","lo":1240.0,"hi":1300.0},
 {"code":"GPS","lo":1575.42,"hi":1575.42,"note":"GPS L1 receive only"}]}
T['signals'] = {k:{"en":en,"tr":tr} for k,en,tr in [
 ("rf","RF (coax)","RF (koaksiyel)"),("dc","DC power","DC güç"),("ctl","Tuner / accessory control","Tuner / aksesuar kontrolü"),
 ("usb","USB","USB"),("aud","Audio / data","Ses / veri"),("cat","Radio control (CAT)","Telsiz kontrolü (CAT)"),("net","Network","Ağ")]}
T['look_templates'] = {k:{"en":en,"tr":tr} for k,en,tr in [
 ("base-wide","Base, wide front","Sabit, geniş ön panel"),("base-square","Base, compact","Sabit, kompakt"),
 ("mobile-flat","Mobile, flat body","Mobil, yassı gövde"),("mobile-detach","Mobile, detachable head","Mobil, ayrılabilir panel"),
 ("portable-box","Portable box","Portatif kutu"),("handheld","Handheld","El telsizi"),("psu-box","Power supply box","Güç kaynağı kutusu"),
 ("tuner-box","Tuner box","Tuner kutusu"),("meter-box","Meter box","Metre kutusu"),("mux-small","Small filter box","Küçük filtre kutusu"),
 ("modem-small","Small modem","Küçük modem"),("antenna-vertical","Vertical antenna","Dikey anten"),("antenna-whip","Handheld whip","El telsizi anteni"),
 ("antenna-yagi","Yagi","Yagi"),("rotator","Rotator","Rotatör")]}
T['schema_2_1'] = {
 "note":"Optional blocks added in 2.1. Every block or entry carries 'verified' (bool) and 'src' (where the value came from). Unknown values are omitted, never null.",
 "ports":"Array. {id, label, conn (connectors.items.code), sig (signals), bands (band codes), face (front|rear|top|side), pos [x,y] 0-1 on that face, max_w, verified, src, verify (open question)}",
 "power_in":"Object. {v_nom, v_min, v_max, tol_text, tx_a_max, rx_a, conn, battery {model, w_out}, verified, src}",
 "tx_power":"Array. {bands, w_max, levels [W...], cond, verified, src}. Parsed from tx_power_text, which is kept.",
 "output":"Power supplies. {v_nom, v_adj [min,max], a_cont, a_peak, verified, src}",
 "rf":"Antennas, tuners, meters, filters. {bands, max_w, max_w_cw, gain_dbi {band: dBi}, impedance_ohm, pattern, verified, src}",
 "look":"Drawing data. {template (look_templates), dims_mm [w,h,d], weight_g, color, display {kind, size_in, rect [x,y,w,h]}, knobs [{role,pos,d}], verified, src}",
 "cable":"Cables. {kind, ends [conn, conn], len_m, loss_db_100m [[MHz, dB]], verified, src}"}
T['features']['keys']['ip_rating'] = T['features']['keys'].get('ip_rating','Ingress protection rating')

# ---------- 1b: records ----------
MAP = {'SO-239':'uhf-f','PL-259':'uhf-m','BNC':'bnc-f','BNC-Female':'bnc-f','BNC-Male':'bnc-m','N-Type':'n-f','N-Female':'n-f','N-Male':'n-m',
 'SMA-Female':'sma-f','SMA-Male':'sma-m','RCA':'rca-f','RCA-Male':'rca-m','Motorola SMA-Male (Pin-in-center)':'moto-sma-m','Motorola-SMA-Female':'moto-sma-f',
 'Motorola MX (Threaded)':'moto-mx-m','MX-Female':'moto-mx-f'}
LEG = {'sma-f':('SMA-Female','SMA-Male'),'sma-m':('SMA-Male','SMA-Female')}
SMA_SRC = "Ham Radio School, 'What's That Connector on My HT?' (Yaesu/Icom/Kenwood HTs: SMA female on radio; Baofeng/Wouxun-type: SMA male) + Signal Stuff connector guide"
SMA_FIX = {'baofeng-uv-5r':'sma-m','baofeng-uv-82':'sma-m','baofeng-dm-1701':'sma-m',
 'yaesu-ft-4vr':'sma-f','yaesu-ft-5dr':'sma-f','yaesu-ft-60r':'sma-f','yaesu-ft-70dr':'sma-f','kenwood-th-d74a':'sma-f','kenwood-th-d75a':'sma-f'}
SMA_OPEN = {'tyt-md-uv380','tyt-md-uv390','btech-uv-pro','anytone-at-d878uv-ii-plus','alinco-dj-md5xeg','picoaprs-v4','sainsonic-ap510','motorola-dp4801e','motorola-gp340'}
BANDTOK = {'HF','6m','2m','70cm','10m','1.25m','23cm','4m','VHF','UHF'}
def slug(lbl):
    s = lbl.split('(')[0].strip().lower(); s = re.sub(r'[^a-z0-9]+','-',s).strip('-')
    if lbl.startswith('FRONT'): s='ant-front'
    if lbl.startswith('REAR'): s='ant-rear'
    if lbl.startswith('2M / 70CM'): s='ant'
    if re.match(r'^\d',s): s='ant-'+s.replace('mhz','')
    if s=='rx-ant-in-out': s='rx-ant'
    return s or 'ant'
def bandsfrom(tag, rbands):
    toks=[t.strip() for t in tag.replace(' optional','').split('/')]
    if all(t in BANDTOK for t in toks):
        out=[]
        for t in toks:
            if t=='VHF': out+=[b for b in rbands if b in ('2m','1.25m','6m','4m')] or ['2m']
            elif t=='UHF': out+=[b for b in rbands if b in ('70cm',)] or ['70cm']
            else: out.append(t)
        return out, ('optional' if 'optional' in tag else None)
    return None, tag
def parse_tx(r):
    txt=r['tx_power_text']; rb=r['bands']; res=[]; cond_all=None
    m=re.search(r'\)\s*(with .*)$',txt)
    if m: cond_all=m.group(1); txt=txt[:m.start()+1]
    for grp in txt.split(' - '):
        items=re.findall(r'([\d.]+)\s*W(?:\s*\(([^)]*)\))?',grp)
        tags=[t for _,t in items]
        if len(items)>1 and all(not t for t in tags[:-1]) and tags[-1]:
            b,c=bandsfrom(tags[-1],rb); lv=[float(w) for w,_ in items]
            e={"bands":b or rb,"w_max":max(lv),"levels":lv}
            if c and not b: e['cond']=c
            if c=='optional': e['cond']='optional'
            res.append(e)
        elif any(tags):
            for w,t in items:
                b,c=bandsfrom(t,rb) if t else (rb,None)
                e={"bands":b or rb,"w_max":float(w)}
                if c and (not b or c=='optional'): e['cond']=c
                res.append(e)
        else:
            lv=[float(w) for w,_ in items]; e={"bands":rb,"w_max":max(lv)}
            if len(lv)>1: e['levels']=lv
            res.append(e)
    for e in res:
        if cond_all: e['cond']=cond_all
        e['w_max']=int(e['w_max']) if e['w_max']==int(e['w_max']) else e['w_max']
        if 'levels' in e: e['levels']=[int(x) if x==int(x) else x for x in e['levels']]
        e['verified']=False; e['src']='v2.0 tx_power_text'
    return res
TX_OVR = {
 'icom-ic-705':[{"bands":["HF","6m","2m","70cm"],"w_max":10,"cond":"external power"},{"bands":["HF","6m","2m","70cm"],"w_max":5,"cond":"battery"}],
 'yaesu-ftx-1-field':[{"bands":["HF","6m","2m","70cm"],"w_max":10,"cond":"external power"},{"bands":["HF","6m","2m","70cm"],"w_max":6,"cond":"battery"}],
 'anytone-at-6666':[{"bands":["10m"],"w_max":60,"cond":"SSB / FM / AM"}],
 'tyt-md-uv390':[{"bands":["2m","70cm"],"w_max":5,"levels":[5,1],"cond":"10 W 'Plus' version exists"}]}
ANT = {'comet-gp-9':{"2m":8.5,"70cm":11.9},'diamond-x50n':{"2m":4.5,"70cm":7.2},'diamond-x510n':{"2m":8.3,"70cm":11.7},
 'diamond-rh770':{"2m":3.0,"70cm":5.5},'nagoya-na-771':{"2m":2.15,"70cm":3.0}}
PSU = {'alinco-dm-330mv':({"v_nom":13.8,"v_adj":[5,15],"a_cont":30,"a_peak":32},"5-15 V adjustable (13.8 V fixed position)"),
 'diamond-gzv4000':({"v_adj":[5,15],"a_cont":40,"a_peak":42},"5-15 V adjustable"),
 'samlex-sec-1235m':({"v_nom":13.8,"a_cont":30,"a_peak":35},None),'astron-rs-35m':({"v_nom":13.8,"a_cont":25,"a_peak":35},None)}
nports=ntx=0
for r in D:
    rid=r['id']
    if rid=='elecraft-kx3':
        for c in r['antenna_connectors']:
            if c['port']=='2M (Opsiyonel)': c['port']='2M (optional)'; LOG.append('elecraft-kx3: port label "2M (Opsiyonel)" -> "2M (optional)"')
    if rid in SMA_FIX:
        for c in r['antenna_connectors']:
            if c['type'].startswith('SMA'):
                old=c['type']; c['type'],c['mating_plug']=LEG[SMA_FIX[rid]]
                LOG.append(f'{rid}: antenna connector {old} -> {c["type"]} (mating {c["mating_plug"]})')
    if r.get('antenna_connectors'):
        ps=[];seen=set()
        for c in r['antenna_connectors']:
            pid=slug(c['port']);
            while pid in seen: pid+='-2'
            seen.add(pid)
            p={"id":pid,"label":c['port'],"conn":MAP[c['type']],"sig":"rf","bands":c['bands'],"verified":False,"src":"v2.0 antenna_connectors"}
            if rid in SMA_FIX and c['type'].startswith('SMA'): p['src']=SMA_SRC
            if (rid in SMA_OPEN and c['port'] in ('ANT',)) or (rid=='elecraft-kx3' and c['port'].startswith('2M')):
                p['verify']='Connector gender not confirmed; check the manual (brand convention unclear).'
            ps.append(p)
        r['ports']=ps; nports+=1
    if r['type'] in ('transceiver','data_modem') and r.get('tx_power_text'):
        tx=TX_OVR.get(rid)
        if tx: tx=[dict(e,verified=False,src='v2.0 tx_power_text (hand-parsed)') for e in tx]
        else: tx=parse_tx(r)
        r['tx_power']=tx; ntx+=1
    if r['type']=='antenna':
        rf={"bands":r['bands'],"verified":False,"src":"v2.0 max_input_power_w / specs"}
        if r.get('max_input_power_w'): rf['max_w']=r['max_input_power_w']
        if rid in ANT: rf['gain_dbi']=ANT[rid]
        sp=r.get('specs',{})
        if 'impedance_ohm' in sp: rf['impedance_ohm']=sp['impedance_ohm']
        if rid=='hustler-6btv':
            rf['max_w']=1000; rf['max_w_cw']=500; rf['pattern']='omnidirectional'
            if sp.get('gain_dbi')=='Omnidirectional Vertical':
                del sp['gain_dbi']; sp['pattern']='omnidirectional vertical'; LOG.append('hustler-6btv: specs.gain_dbi "Omnidirectional Vertical" is not a gain value -> moved to specs.pattern')
        if rid=='arrow-ii-146-437-10wbp': rf['max_w']=150; rf['note']='10 W through the built-in duplexer, 150 W on direct feed'
        r['rf']=rf
    if rid in PSU:
        o,txt=PSU[rid]; r['output']=dict(o,verified=False,src='v2.0 specs')
        if txt: LOG.append(f'{rid}: specs.output_voltage_vdc "{r["specs"]["output_voltage_vdc"]}" -> "{txt}"'); r['specs']['output_voltage_vdc']=txt
# key order: put new blocks after antenna_connectors / before links
ORDER_AFTER = ['antenna_connectors','tx_power_text','max_input_power_w','specs']
def reorder(r):
    new={k:v for k,v in r.items() if k not in ('ports','tx_power','rf','output')}
    out={}
    for k,v in new.items():
        if k=='links':
            for nk in ('ports','tx_power','rf','output'):
                if nk in r: out[nk]=r[nk]
        out[k]=v
    return out
D=[reorder(r) for r in D]
# checks
blob=json.dumps(D,ensure_ascii=False)
assert 'null' not in blob.replace('"supported": false','')
tr=re.findall(r'[çğışöüÇĞİŞÖÜ]|Opsiyonel|Ayarlanabilir|Sabit',blob); assert not tr, tr
codes={c['code'] for c in T['connectors']['items']}
for r in D:
    for p in r.get('ports',[]): assert p['conn'] in codes,p
json.dump(D,open(out+'/ShackVault.json','w'),ensure_ascii=False,indent=2)
json.dump(T,open(out+'/ShackVault.taxonomy.json','w'),ensure_ascii=False,indent=2)
json.dump({"ports":nports,"tx_power":ntx,"log":LOG},open(out+'/_stats.json','w'),ensure_ascii=False,indent=1)
print(nports,ntx,len(LOG))
